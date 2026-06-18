"use client";

import { create } from "zustand";
import { Vocabulary } from "@/types";
import { DEMO_VOCABULARY } from "@/lib/demoData";
import { fetchVocabulary, addVocabularyWord, deleteVocabularyWord, recordCorrectAnswer } from "@/lib/api";

// ─── Stats localStorage (Global stats) ───────────────────────────────────────
const STATS_KEY = "hanzi_stats";

interface Stats {
  totalSessions: number;
  totalWordsAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  currentDayStreak: number;
  lastPracticeDate: string;
}

function defaultStats(): Stats {
  return { totalSessions: 0, totalWordsAnswered: 0, totalCorrect: 0, bestStreak: 0, currentDayStreak: 0, lastPracticeDate: "" };
}

function loadStats(): Stats {
  if (typeof window === "undefined") return defaultStats();
  try {
    const raw = localStorage.getItem(STATS_KEY);
    return raw ? JSON.parse(raw) : defaultStats();
  } catch { return defaultStats(); }
}

function saveStats(s: Stats) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STATS_KEY, JSON.stringify(s));
}

// ─── Store ───────────────────────────────────────────────────────────────────
interface PracticeStore {
  // Vocabulary (Supabase)
  vocabulary: Vocabulary[];
  hydrateVocabulary: () => Promise<void>;
  clearVocabulary: () => void;
  addWord: (word: Omit<Vocabulary, "id" | "created_at">) => Promise<Vocabulary>;
  deleteWord: (id: string) => Promise<void>;

  // Selection
  selectedWordIds: Set<string>;
  toggleWordSelection: (id: string) => void;
  selectAll: (ids: string[]) => void;
  clearSelection: () => void;

  // Session
  sessionWords: Vocabulary[];
  currentIndex: number;
  score: number;
  totalAnswered: number;
  sessionActive: boolean;

  startSession: (words: Vocabulary[]) => void;
  nextWord: (wasCorrect: boolean) => void;
  resetSession: () => void;

  // Stats
  stats: Stats;
  getStats: () => Stats;
  saveSessionStats: (score: number, total: number) => void;
}

export const usePracticeStore = create<PracticeStore>((set, get) => ({
  // ── Vocabulary ─────────────────────────────────────────────────────────────
  // Start empty (or demo) until hydration
  vocabulary: [], 

  hydrateVocabulary: async () => {
    try {
      const data = await fetchVocabulary();
      // If DB is totally empty, we can optionally insert demo data or just show empty state
      // For now, let's just use what's in the DB
      set({ vocabulary: data });
    } catch (err) {
      console.error("Failed to load vocabulary from Supabase:", err);
    }
  },

  clearVocabulary: () => set({ vocabulary: [] }),

  addWord: async (wordData) => {
    try {
      const newWord = await addVocabularyWord(wordData);
      set({ vocabulary: [newWord, ...get().vocabulary] });
      return newWord;
    } catch (err) {
      console.error("Failed to add word to Supabase:", err);
      throw err;
    }
  },

  deleteWord: async (id) => {
    try {
      await deleteVocabularyWord(id);
      const next = get().vocabulary.filter(w => w.id !== id);
      // Also deselect if selected
      const sel = new Set(get().selectedWordIds);
      sel.delete(id);
      set({ vocabulary: next, selectedWordIds: sel });
    } catch (err) {
      console.error("Failed to delete word from Supabase:", err);
    }
  },

  // ── Selection ──────────────────────────────────────────────────────────────
  selectedWordIds: new Set(),
  toggleWordSelection: (id) =>
    set((state) => {
      const next = new Set(state.selectedWordIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { selectedWordIds: next };
    }),
  selectAll: (ids) => set({ selectedWordIds: new Set(ids) }),
  clearSelection: () => set({ selectedWordIds: new Set() }),

  // ── Session ────────────────────────────────────────────────────────────────
  sessionWords: [],
  currentIndex: 0,
  score: 0,
  totalAnswered: 0,
  sessionActive: false,

  startSession: (words) =>
    set({
      sessionWords: [...words].sort(() => Math.random() - 0.5),
      currentIndex: 0, score: 0, totalAnswered: 0, sessionActive: true,
    }),

  nextWord: (wasCorrect) => {
    const { currentIndex, sessionWords, score, totalAnswered } = get();
    const currentWord = sessionWords[currentIndex];
    
    // Save per-word correct streak to Supabase if correct
    if (wasCorrect && currentWord) {
      recordCorrectAnswer(currentWord.id).catch(err => {
        console.error("Failed to record correct answer in Supabase:", err);
      });
    }

    const nextIdx = currentIndex + 1;
    const done = nextIdx >= sessionWords.length;
    const newScore = wasCorrect ? score + 1 : score;
    const newTotal = totalAnswered + 1;
    
    set({ currentIndex: nextIdx, score: newScore, totalAnswered: newTotal, sessionActive: !done });
    if (done) get().saveSessionStats(newScore, newTotal);
  },

  resetSession: () =>
    set({ sessionWords: [], currentIndex: 0, score: 0, totalAnswered: 0, sessionActive: false }),

  // ── Stats ──────────────────────────────────────────────────────────────────
  stats: defaultStats(),
  getStats: () => loadStats(),

  saveSessionStats: (score, total) => {
    const current = loadStats();
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    let dayStreak = current.currentDayStreak;
    if (current.lastPracticeDate === today) { /* same day */ }
    else if (current.lastPracticeDate === yesterday) dayStreak += 1;
    else dayStreak = 1;
    const updated: Stats = {
      totalSessions: current.totalSessions + 1,
      totalWordsAnswered: current.totalWordsAnswered + total,
      totalCorrect: current.totalCorrect + score,
      bestStreak: Math.max(current.bestStreak, score),
      currentDayStreak: dayStreak,
      lastPracticeDate: today,
    };
    saveStats(updated);
    set({ stats: updated });
  },
}));
