// lib/patternDetector.ts
// Client-only, lazy-loaded TensorFlow.js pattern detector engine

import type * as TFLayers from "@tensorflow/tfjs-layers";

export interface PatternMeta {
  name: string;
  slug: string;
  clues: string[];
  hint: string;
}

interface VocabFile {
  vocab: string[];
  idf: number[];
  stopwords: string[];
  patterns: PatternMeta[];
}

export interface PatternPrediction {
  name: string;
  slug: string;
  confidence: number; // 0 to 100
  hint: string;
  matchedClues: string[];
}

export interface DetectionResult {
  predictions: PatternPrediction[];
  inferenceMs: number;
  knownTokensCount: number;
}

// Singleton cache: poori session mein model sirf 1 baar load hoga
let cachedModel: TFLayers.LayersModel | null = null;
let cachedVocab: VocabFile | null = null;
let cachedVocabIndex: Map<string, number> | null = null;
let cachedStopwords: Set<string> | null = null;
let loadPromise: Promise<void> | null = null;

function tokenize(text: string, stopwords: Set<string>): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => (w.length >= 2 || w === "k" || w === "n") && !stopwords.has(w));

  const tokens = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(`${words[i]} ${words[i + 1]}`);
  }
  return tokens;
}

function vectorize(
  tokens: string[],
  vocabIndex: Map<string, number>,
  idf: number[]
): { vector: Float32Array; knownTokens: string[] } {
  const vector = new Float32Array(vocabIndex.size);
  const counts = new Map<number, number>();
  const knownSet = new Set<string>();

  for (const tok of tokens) {
    const idx = vocabIndex.get(tok);
    if (idx !== undefined) {
      counts.set(idx, (counts.get(idx) || 0) + 1);
      knownSet.add(tok);
    }
  }

  let normSq = 0;
  for (const [idx, count] of counts.entries()) {
    const val = (1 + Math.log(count)) * idf[idx];
    vector[idx] = val;
    normSq += val * val;
  }

  if (normSq > 0) {
    const norm = Math.sqrt(normSq);
    for (const idx of counts.keys()) {
      vector[idx] /= norm;
    }
  }

  return { vector, knownTokens: Array.from(knownSet) };
}

// Page open hote hi background mein model warm-up karne ke liye
export async function preloadPatternModel(): Promise<void> {
  if (cachedModel && cachedVocab) return;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const [tf, tfl, vocabRes] = await Promise.all([
      import("@tensorflow/tfjs-core"),
      import("@tensorflow/tfjs-layers"),
      fetch("/ai-model/vocab.json"),
    ]);

    await import("@tensorflow/tfjs-backend-cpu");
    await tf.setBackend("cpu");
    await tf.ready();

    if (!vocabRes.ok) {
      throw new Error("Failed to load AI vocabulary file.");
    }

    const vocabData = (await vocabRes.json()) as VocabFile;
    const model = await tfl.loadLayersModel("/ai-model/model.json");

    cachedVocab = vocabData;
    cachedVocabIndex = new Map(vocabData.vocab.map((tok, i) => [tok, i]));
    cachedStopwords = new Set(vocabData.stopwords);
    cachedModel = model;
  })().catch((err) => {
    loadPromise = null; // Retry allow karne ke liye reset
    throw err;
  });

  return loadPromise;
}

// Main function: Problem text -> Top 3 DSA Pattern Predictions
export async function detectPattern(problemText: string): Promise<DetectionResult> {
  await preloadPatternModel();

  if (!cachedModel || !cachedVocab || !cachedVocabIndex || !cachedStopwords) {
    throw new Error("AI model is not initialized.");
  }

  const tf = await import("@tensorflow/tfjs-core");
  const startTime = performance.now();

  const tokens = tokenize(problemText, cachedStopwords);
  const { vector, knownTokens } = vectorize(tokens, cachedVocabIndex, cachedVocab.idf);

  // tf.tidy() prediction ke baad temporary tensors ko automatically clean kar deta hai
  const probs: number[] = tf.tidy(() => {
    const input = tf.tensor2d(vector, [1, cachedVocab!.vocab.length]);
    const rawOutput = cachedModel!.predict(input);
    const outputTensor = Array.isArray(rawOutput) ? rawOutput[0] : rawOutput;
    return Array.from(outputTensor.dataSync());
  });

  const inferenceMs = Math.max(1, Math.round(performance.now() - startTime));
  const lowerText = problemText.toLowerCase();

  // Top 3 predictions nikalna aur matched clues dhundhna
  const ranked = probs
    .map((prob, index) => {
      const meta = cachedVocab!.patterns[index];
      const directClues = meta.clues.filter((clue) => lowerText.includes(clue));
      const matchedClues =
        directClues.length > 0 ? directClues.slice(0, 4) : knownTokens.slice(0, 4);

      return {
        name: meta.name,
        slug: meta.slug,
        confidence: Math.round(prob * 1000) / 10, // e.g. 94.6
        hint: meta.hint,
        matchedClues,
      };
    })
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);

  return {
    predictions: ranked,
    inferenceMs,
    knownTokensCount: knownTokens.length,
  };
}