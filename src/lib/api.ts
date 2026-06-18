import { Vocabulary } from "@/types";
import { supabase } from "./supabase";

export async function fetchVocabulary(): Promise<Vocabulary[]> {
  const { data, error } = await supabase
    .from("vocabulary")
    .select("*")
    .order("hsk_level", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function addVocabularyWord(
  word: Omit<Vocabulary, "id" | "created_at">
): Promise<Vocabulary> {
  // Attach the current user's ID so RLS can scope it to their account
  const { data: { user } } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("vocabulary")
    .insert([{ ...word, user_id: user?.id ?? null }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteVocabularyWord(id: string): Promise<void> {
  const { error } = await supabase.from("vocabulary").delete().eq("id", id);
  if (error) throw error;
}

export async function recordCorrectAnswer(wordId: string): Promise<void> {
  const { data: existing } = await supabase
    .from("user_progress")
    .select("*")
    .eq("word_id", wordId)
    .single();

  if (existing) {
    await supabase
      .from("user_progress")
      .update({
        correct_streak: existing.correct_streak + 1,
        last_tested_at: new Date().toISOString(),
      })
      .eq("word_id", wordId);
  } else {
    await supabase.from("user_progress").insert([
      {
        word_id: wordId,
        correct_streak: 1,
        last_tested_at: new Date().toISOString(),
      },
    ]);
  }
}

export async function fetchUserProgress() {
  const { data, error } = await supabase
    .from("user_progress")
    .select("*, vocabulary(*)");
  if (error) throw error;
  return data ?? [];
}
