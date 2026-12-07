// scripts/train-pattern-model.mjs
// Offline TF.js trainer: lib/data.ts + pattern-dataset.mjs -> public/ai-model/

import fs from "node:fs";
import path from "node:path";
import * as tf from "@tensorflow/tfjs-core";
import "@tensorflow/tfjs-backend-cpu";
import * as tfl from "@tensorflow/tfjs-layers";
import { PATTERN_DATASET } from "./pattern-dataset.mjs";

const STOPWORDS = new Set([
  "the", "a", "an", "of", "to", "is", "are", "was", "were", "be", "for",
  "and", "or", "with", "given", "return", "find", "that", "this", "it",
  "you", "your", "can", "will", "from", "by", "on", "as", "if", "all",
  "each", "every", "into", "using", "where", "whose", "have", "has", "do"
]);

// 1. Text ko clean tokens (single words + 2-word pairs) mein todna
function tokenize(text) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => (w.length >= 2 || w === "k" || w === "n") && !STOPWORDS.has(w));

  const tokens = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(`${words[i]} ${words[i + 1]}`); // bigram
  }
  return tokens;
}

// 2. lib/data.ts se existing 276 questions aur unke exact URL slugs nikalna
function loadAlgoArenaData() {
  const filePath = path.join(process.cwd(), "lib", "data.ts");
  const raw = fs.readFileSync(filePath, "utf-8");
  const match = raw.match(/export const questionsData[\s\S]*?=\s*(\{[\s\S]*\})\s*;?\s*$/);

  if (!match) {
    throw new Error("lib/data.ts mein questionsData object nahi mila!");
  }

  try {
    return JSON.parse(match[1]);
  } catch {
    return new Function(`return (${match[1]})`)();
  }
}

// 3. TF-IDF vector banana (L2 normalized)
function vectorize(text, vocabIndex, idf) {
  const vec = new Float32Array(vocabIndex.size);
  const tokens = tokenize(text);
  const counts = new Map();

  for (const t of tokens) {
    const idx = vocabIndex.get(t);
    if (idx !== undefined) {
      counts.set(idx, (counts.get(idx) || 0) + 1);
    }
  }

  let normSq = 0;
  for (const [idx, count] of counts.entries()) {
    const val = (1 + Math.log(count)) * idf[idx];
    vec[idx] = val;
    normSq += val * val;
  }

  if (normSq > 0) {
    const norm = Math.sqrt(normSq);
    for (const idx of counts.keys()) {
      vec[idx] /= norm;
    }
  }
  return vec;
}

async function main() {
  await tf.setBackend("cpu");
  await tf.ready();
  console.log("TF.js backend ready:", tf.getBackend());

  const questionsData = loadAlgoArenaData();

  // Topic title -> slug & questions ka lookup map
  const topicLookup = new Map();
  for (const [slug, topic] of Object.entries(questionsData)) {
    const cleanTitle = topic.title.replace(/^\d+\.\s*/, "").trim().toLowerCase();
    topicLookup.set(cleanTitle, { slug, title: topic.title, questions: topic.questions });
  }

  // Training examples aur metadata tayyar karna
  const trainingDocs = [];
  const patternsMeta = [];
  const forcedTerms = new Set();

  PATTERN_DATASET.forEach((pattern, labelIndex) => {
    const matched = topicLookup.get(pattern.name.toLowerCase());
    if (!matched) {
      console.warn(`Warning: "${pattern.name}" lib/data.ts mein match nahi hua`);
    }

    patternsMeta.push({
      name: pattern.name,
      slug: matched ? matched.slug : "",
      clues: pattern.clues,
      hint: pattern.hint
    });

    // Pattern ke clues ko vocab mein guarantee rakhna
    for (const clue of pattern.clues) {
      for (const tok of tokenize(clue)) forcedTerms.add(tok);
    }

    // 1) Rich problem descriptions (2x weight taaki detailed prompts strong rahein)
    for (const sample of pattern.samples) {
      trainingDocs.push({ text: sample, label: labelIndex });
      trainingDocs.push({ text: sample, label: labelIndex });
    }

    // 2) Pattern name + clues ka booster sample
    const clueDoc = `${pattern.name} ${pattern.clues.join(" ")}`;
    trainingDocs.push({ text: clueDoc, label: labelIndex });
    trainingDocs.push({ text: clueDoc, label: labelIndex });

    // 3) Algo Arena ke real LeetCode titles
    if (matched) {
      for (const q of matched.questions) {
        trainingDocs.push({ text: q.title, label: labelIndex });
      }
    }
  });

  console.log(`Total training examples: ${trainingDocs.length} across ${patternsMeta.length} topics`);

  // Vocabulary & IDF calculate karna
  const docFreq = new Map();
  for (const doc of trainingDocs) {
    const uniqueTokens = new Set(tokenize(doc.text));
    for (const tok of uniqueTokens) {
      docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
    }
  }

  // Sirf useful terms rakho (kam se kam 2 baar aaye hon ya clue word hon)
  const vocab = Array.from(docFreq.entries())
    .filter(([tok, df]) => df >= 2 || forcedTerms.has(tok))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 600)
    .map(([tok]) => tok);

  const vocabIndex = new Map(vocab.map((tok, i) => [tok, i]));
  const totalDocs = trainingDocs.length;
  const idf = vocab.map((tok) =>
    Number((Math.log((totalDocs + 1) / ((docFreq.get(tok) || 1) + 1)) + 1).toFixed(4))
  );

  console.log(`Vocabulary size: ${vocab.length} features`);

  // Training data shuffle karna
  for (let i = trainingDocs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [trainingDocs[i], trainingDocs[j]] = [trainingDocs[j], trainingDocs[i]];
  }

  // Tensors banana (X = input vectors, Y = one-hot labels)
  const numClasses = patternsMeta.length;
  const xData = new Float32Array(trainingDocs.length * vocab.length);
  const yData = new Float32Array(trainingDocs.length * numClasses);

  trainingDocs.forEach((doc, i) => {
    const vec = vectorize(doc.text, vocabIndex, idf);
    xData.set(vec, i * vocab.length);
    yData[i * numClasses + doc.label] = 1;
  });

  const xs = tf.tensor2d(xData, [trainingDocs.length, vocab.length]);
  const ys = tf.tensor2d(yData, [trainingDocs.length, numClasses]);

  // Chhota aur ultra-fast 2-layer Neural Network
  const model = tfl.sequential();
  model.add(tfl.layers.dense({ units: 48, activation: "relu", inputShape: [vocab.length] }));
  model.add(tfl.layers.dropout({ rate: 0.25 }));
  model.add(tfl.layers.dense({ units: numClasses, activation: "softmax" }));

  model.compile({
    optimizer: tf.train.adam(0.01),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"]
  });

  console.log("Training model...");
  await model.fit(xs, ys, {
    epochs: 55,
    batchSize: 32,
    shuffle: true,
    verbose: 0,
    callbacks: {
      onEpochEnd: (epoch, logs) => {
        if ((epoch + 1) % 11 === 0) {
          console.log(
            `Epoch ${epoch + 1}/55 -> loss: ${logs.loss.toFixed(4)}, acc: ${(logs.acc * 100).toFixed(1)}%`
          );
        }
      }
    }
  });

  // Model + weights + vocab ko public/ai-model/ mein save karna
  const outDir = path.join(process.cwd(), "public", "ai-model");
  fs.mkdirSync(outDir, { recursive: true });

  await model.save(
    tf.io.withSaveHandler(async (artifacts) => {
      const weightBuffers = Array.isArray(artifacts.weightData)
        ? artifacts.weightData.map((buf) => Buffer.from(buf))
        : [Buffer.from(artifacts.weightData)];
      const mergedWeights = Buffer.concat(weightBuffers);

      fs.writeFileSync(path.join(outDir, "weights.bin"), mergedWeights);

      const modelJson = {
        format: "layers-model",
        generatedBy: "TensorFlow.js Algo-Arena Trainer",
        convertedBy: null,
        modelTopology: artifacts.modelTopology,
        weightsManifest: [
          {
            paths: ["weights.bin"],
            weights: artifacts.weightSpecs
          }
        ]
      };
      fs.writeFileSync(path.join(outDir, "model.json"), JSON.stringify(modelJson));

      return {
        modelArtifactsInfo: {
          dateSaved: new Date(),
          modelTopologyType: "JSON"
        }
      };
    })
  );

  fs.writeFileSync(
    path.join(outDir, "vocab.json"),
    JSON.stringify({
      vocab,
      idf,
      stopwords: Array.from(STOPWORDS),
      patterns: patternsMeta
    })
  );

  // File sizes check karna
  const sizeKB = (f) => (fs.statSync(path.join(outDir, f)).size / 1024).toFixed(1);
  console.log("\nSaved to public/ai-model/:");
  console.log(`- model.json : ${sizeKB("model.json")} KB`);
  console.log(`- weights.bin: ${sizeKB("weights.bin")} KB`);
  console.log(`- vocab.json : ${sizeKB("vocab.json")} KB`);

  // Quick unseen test prompts se accuracy check
  console.log("\nQuick Sanity Test (Unseen Prompts):");
  const testPrompts = [
    "Find the longest contiguous subarray with at most 2 distinct integers",
    "Search a target number inside a sorted rotated array in O(log n)",
    "Find the minimum number of coins required to reach target sum",
    "Find the kth largest integer in a stream of incoming numbers"
  ];

  for (const prompt of testPrompts) {
    const probs = tf.tidy(() => {
      const input = tf.tensor2d(vectorize(prompt, vocabIndex, idf), [1, vocab.length]);
      return model.predict(input).dataSync();
    });
    const bestIdx = probs.indexOf(Math.max(...probs));
    console.log(`"${prompt}"\n  -> ${patternsMeta[bestIdx].name} (${(probs[bestIdx] * 100).toFixed(1)}%)`);
  }

  xs.dispose();
  ys.dispose();
}

main().catch((err) => {
  console.error("Training failed:", err);
  process.exit(1);
});