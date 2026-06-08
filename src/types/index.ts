// Supabase Database Types

export interface Vocabulary {
  id: string;
  hanzi: string;
  pinyin: string;
  translation: string;
  hsk_level: number;
  created_at: string;
}

export interface UserProgress {
  id: string;
  word_id: string;
  correct_streak: number;
  last_tested_at: string;
}

export interface VocabularyWithProgress extends Vocabulary {
  progress?: UserProgress;
}

// Practice session types
export interface PracticeSession {
  words: Vocabulary[];
  currentIndex: number;
  score: number;
  totalAnswered: number;
  sessionComplete: boolean;
}
