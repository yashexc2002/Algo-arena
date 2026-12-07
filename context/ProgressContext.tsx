"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { deleteField, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { getLocalStreakDates } from "@/lib/utils";

export type UserProgress = {
  completed: Record<number, boolean>;
  currentStreak: number;
  maxStreak: number;
  lastSolvedDate?: string;
  revisionIds: Array<number | string>;
  notes: Record<string, string>;
  activityLog: Record<string, number>;
};

const EMPTY_PROGRESS: UserProgress = {
  completed: {},
  currentStreak: 0,
  maxStreak: 0,
  revisionIds: [],
  notes: {},
  activityLog: {},
};

const pendingProgressReads = new Map<string, Promise<UserProgress>>();

type ProgressContextValue = UserProgress & {
  loading: boolean;
  setQuestionCompleted: (questionId: number, solved: boolean) => Promise<boolean>;
  toggleRevision: (questionId: number) => Promise<boolean>;
  saveNote: (questionId: number, note: string) => Promise<boolean>;
  deleteNote: (questionId: number) => Promise<boolean>;
};

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function readProgress(value: unknown): UserProgress {
  const data = asRecord(value);
  const completed: Record<number, boolean> = {};
  for (const [key, isCompleted] of Object.entries(asRecord(data.completed))) {
    const id = Number(key);
    if (Number.isFinite(id) && typeof isCompleted === "boolean") {
      completed[id] = isCompleted;
    }
  }

  const activityLog: Record<string, number> = {};
  for (const [date, count] of Object.entries(asRecord(data.activityLog))) {
    if (typeof count === "number" && Number.isFinite(count) && count > 0) {
      activityLog[date] = count;
    }
  }

  const notes: Record<string, string> = {};
  for (const [questionId, note] of Object.entries(asRecord(data.notes))) {
    if (typeof note === "string") notes[questionId] = note.slice(0, 500);
  }

  const revisionIds = Array.isArray(data.revisionIds)
    ? data.revisionIds.filter(
        (id): id is number | string =>
          (typeof id === "number" && Number.isFinite(id)) || typeof id === "string",
      )
    : [];

  return {
    completed,
    currentStreak:
      typeof data.currentStreak === "number" && Number.isFinite(data.currentStreak)
        ? data.currentStreak
        : 0,
    maxStreak:
      typeof data.maxStreak === "number" && Number.isFinite(data.maxStreak)
        ? data.maxStreak
        : 0,
    lastSolvedDate:
      typeof data.lastSolvedDate === "string" ? data.lastSolvedDate : undefined,
    revisionIds,
    notes,
    activityLog,
  };
}

function loadUserProgress(uid: string): Promise<UserProgress> {
  const pending = pendingProgressReads.get(uid);
  if (pending) return pending;

  const request = getDoc(doc(db, "userProgress", uid)).then((snapshot) =>
    snapshot.exists() ? readProgress(snapshot.data()) : EMPTY_PROGRESS,
  );
  pendingProgressReads.set(uid, request);
  void request.then(
    () => {
      if (pendingProgressReads.get(uid) === request) pendingProgressReads.delete(uid);
    },
    () => {
      if (pendingProgressReads.get(uid) === request) pendingProgressReads.delete(uid);
    },
  );
  return request;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [progress, setProgress] = useState<UserProgress>(EMPTY_PROGRESS);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const progressRef = useRef(progress);
  const loading = authLoading || (!!user && loadedUid !== user.uid);
  const visibleProgress =
    user && loadedUid === user.uid ? progress : EMPTY_PROGRESS;

  useEffect(() => {
    if (authLoading || !user) return;

    let active = true;
    const loadProgress = async () => {
      try {
        const next = await loadUserProgress(user.uid);
        if (active) {
          progressRef.current = next;
          setProgress(next);
        }
      } catch (error) {
        console.error("Could not load user progress.", error);
        if (active) {
          progressRef.current = EMPTY_PROGRESS;
          setProgress(EMPTY_PROGRESS);
        }
      } finally {
        if (active) setLoadedUid(user.uid);
      }
    };

    void loadProgress();
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const persistPatch = useCallback(
    async (patch: Partial<UserProgress>): Promise<boolean> => {
      if (!user || loading) return false;

      const previous = progressRef.current;
      const next = { ...previous, ...patch };
      progressRef.current = next;
      setProgress(next);

      try {
        await setDoc(doc(db, "userProgress", user.uid), patch, { merge: true });
        return true;
      } catch (error) {
        console.error("Could not save user progress.", error);
        if (progressRef.current === next) {
          progressRef.current = previous;
          setProgress(previous);
        }
        window.alert("Your change could not be saved. Please try again.");
        return false;
      }
    },
    [loading, user],
  );

  const setQuestionCompleted = useCallback(
    async (questionId: number, solved: boolean): Promise<boolean> => {
      if (!user) {
        window.alert("Sign in to save your progress.");
        return false;
      }
      if (loading) return false;

      const current = progressRef.current;
      const patch: Partial<UserProgress> = {
        completed: { ...current.completed, [questionId]: solved },
      };

      if (solved) {
        const { today, yesterday } = getLocalStreakDates();
        const currentStreak =
          current.lastSolvedDate === today
            ? current.currentStreak
            : current.lastSolvedDate === yesterday
              ? current.currentStreak + 1
              : 1;
        patch.currentStreak = currentStreak;
        patch.maxStreak = Math.max(current.maxStreak, currentStreak);
        patch.lastSolvedDate = today;
        patch.activityLog = {
          ...current.activityLog,
          [today]: (current.activityLog[today] ?? 0) + 1,
        };
      }

      return persistPatch(patch);
    },
    [loading, persistPatch, user],
  );

  const toggleRevision = useCallback(
    async (questionId: number): Promise<boolean> => {
      if (!user) {
        window.alert("Sign in to save your revision list.");
        return false;
      }
      if (loading) return false;

      const current = progressRef.current.revisionIds;
      const exists = current.some((id) => String(id) === String(questionId));
      const revisionIds = exists
        ? current.filter((id) => String(id) !== String(questionId))
        : [...current, questionId];
      return persistPatch({ revisionIds });
    },
    [loading, persistPatch, user],
  );

  const saveNote = useCallback(
    async (questionId: number, note: string): Promise<boolean> => {
      if (!user) {
        window.alert("Sign in to save notes.");
        return false;
      }
      if (loading) return false;
      const key = String(questionId);
      return persistPatch({
        notes: { ...progressRef.current.notes, [key]: note.slice(0, 500) },
      });
    },
    [loading, persistPatch, user],
  );

  const deleteNote = useCallback(
    async (questionId: number): Promise<boolean> => {
      if (!user) {
        window.alert("Sign in to manage saved notes.");
        return false;
      }
      if (loading) return false;

      const previous = progressRef.current;
      const notes = { ...previous.notes };
      delete notes[String(questionId)];
      const next = { ...previous, notes };
      progressRef.current = next;
      setProgress(next);

      try {
        await updateDoc(doc(db, "userProgress", user.uid), {
          [`notes.${questionId}`]: deleteField(),
        });
        return true;
      } catch (error) {
        console.error("Could not delete the saved note.", error);
        if (progressRef.current === next) {
          progressRef.current = previous;
          setProgress(previous);
        }
        window.alert("Your note could not be deleted. Please try again.");
        return false;
      }
    },
    [loading, user],
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      ...visibleProgress,
      loading,
      setQuestionCompleted,
      toggleRevision,
      saveNote,
      deleteNote,
    }),
    [
      deleteNote,
      loading,
      saveNote,
      setQuestionCompleted,
      toggleRevision,
      visibleProgress,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress must be used within a ProgressProvider");
  return context;
}
