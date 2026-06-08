"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X, Check, Brain } from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import { Vocabulary } from "@/types";
import HanziDisplay from "@/components/HanziDisplay";

type Phase = "setup" | "quiz" | "result";
type AnswerState = "idle" | "correct" | "wrong";

interface Question {
  word: Vocabulary;
  options: Vocabulary[];
}

const HSK_COLORS: Record<number, string> = {
  1:"#10b981",2:"#06b6d4",3:"#7c3aed",4:"#f59e0b",5:"#ef4444",6:"#ec4899",
};

function buildQuestions(words: Vocabulary[], all: Vocabulary[]): Question[] {
  return words.map(word => {
    const wrong = all
      .filter(w => w.id !== word.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return { word, options: [word, ...wrong].sort(() => Math.random() - 0.5) };
  });
}

export default function QuizPage() {
  const router = useRouter();
  const { vocabulary, hydrateVocabulary, selectedWordIds, saveSessionStats } = usePracticeStore();

  useEffect(() => { hydrateVocabulary(); }, [hydrateVocabulary]);

  const [phase, setPhase] = useState<Phase>("setup");
  const [scope, setScope] = useState<"selected" | number | "all">("all");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answerState, setAnswerState] = useState<AnswerState>("idle");
  const [chosenId, setChosenId] = useState<string | null>(null);

  const hskLevels = [...new Set(vocabulary.map(w => w.hsk_level))].sort();
  const selectedWords = vocabulary.filter(w => selectedWordIds.has(w.id));

  const startQuiz = () => {
    let pool: Vocabulary[];
    if (scope === "selected") pool = selectedWords;
    else if (scope === "all") pool = vocabulary;
    else pool = vocabulary.filter(w => w.hsk_level === scope);
    if (pool.length < 2) return;
    const qs = buildQuestions([...pool].sort(() => Math.random() - 0.5), vocabulary);
    setQuestions(qs);
    setIdx(0);
    setScore(0);
    setAnswerState("idle");
    setChosenId(null);
    setPhase("quiz");
  };

  const handleAnswer = (opt: Vocabulary) => {
    if (answerState !== "idle") return;
    const correct = opt.id === questions[idx].word.id;
    setChosenId(opt.id);
    setAnswerState(correct ? "correct" : "wrong");
    if (correct) setScore(s => s + 1);

    setTimeout(() => {
      if (idx + 1 < questions.length) {
        setIdx(i => i + 1);
        setAnswerState("idle");
        setChosenId(null);
      } else {
        const finalScore = correct ? score + 1 : score;
        saveSessionStats(finalScore, questions.length);
        setPhase("result");
      }
    }, 1100);
  };

  const q = questions[idx];
  const total = questions.length;
  const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

  // ─── Setup ──────────────────────────────────────────────────────────────────
  if (phase === "setup") {
    const poolSize =
      scope === "selected" ? selectedWords.length
      : scope === "all" ? vocabulary.length
      : vocabulary.filter(w => w.hsk_level === scope).length;
    const canStart = poolSize >= 2;

    return (
      <div style={{ padding: "0 16px 24px" }}>
        <h1 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "6px" }}>
          <Brain size={20} style={{ marginRight: 8, verticalAlign: "middle", color: "var(--color-primary-light)" }} />
          Тест
        </h1>
        <p style={{ color: "var(--color-text-muted)", fontSize: "13px", marginBottom: "24px" }}>
          Иероглиф → выберите правильный ответ из 4 вариантов
        </p>

        <div className="glass-card" style={{ padding: "20px", marginBottom: "16px" }}>
          <p style={{ fontSize: "13px", fontWeight: 700, color: "var(--color-text-muted)", marginBottom: "12px", letterSpacing: "0.05em" }}>
            НАБОР СЛОВ
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {[
              { key: "all", label: "Все слова", count: vocabulary.length, color: "var(--color-primary)" },
              ...(selectedWords.length > 0 ? [{ key: "selected", label: "Выбранные слова", count: selectedWords.length, color: "#06b6d4" }] : []),
              ...hskLevels.map(l => ({ key: l, label: `Уровень HSK ${l}`, count: vocabulary.filter(w => w.hsk_level === l).length, color: HSK_COLORS[l] })),
            ].map(({ key, label, count, color }) => {
              const active = scope === key;
              return (
                <button
                  key={String(key)}
                  onClick={() => setScope(key as typeof scope)}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "14px 16px", borderRadius: "var(--radius-md)",
                    border: `1px solid ${active ? color : "var(--color-border-subtle)"}`,
                    background: active ? `${color}18` : "transparent",
                    cursor: "pointer", color: "var(--color-text)",
                    transition: "all 0.2s", minHeight: "52px",
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: "15px" }}>{label}</span>
                  <span style={{
                    fontSize: "12px", fontWeight: 700, padding: "3px 10px",
                    borderRadius: "99px", background: active ? color : "rgba(255,255,255,0.06)",
                    color: active ? "white" : "var(--color-text-muted)",
                  }}>{count} сл.</span>
                </button>
              );
            })}
          </div>
        </div>

        {!canStart && (
          <p style={{ color: "var(--color-warning)", fontSize: "13px", textAlign: "center", marginBottom: "12px" }}>
            ⚠ Нужно минимум 2 слова
          </p>
        )}

        <button
          className="btn btn-primary"
          onClick={startQuiz}
          disabled={!canStart}
          style={{ width: "100%", height: "54px", fontSize: "17px", borderRadius: "var(--radius-lg)", opacity: canStart ? 1 : 0.5 }}
        >
          <Brain size={18} /> Начать тест ({poolSize} слов)
        </button>
      </div>
    );
  }

  // ─── Result ──────────────────────────────────────────────────────────────────
  if (phase === "result") {
    const emoji = accuracy >= 80 ? "🎉" : accuracy >= 50 ? "👍" : "💪";
    return (
      <div style={{ minHeight: "60dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", textAlign: "center" }}>
        <div className="animate-scale-in" style={{ width: "100%", maxWidth: "360px" }}>
          <div style={{ fontSize: "64px", marginBottom: "12px" }}>{emoji}</div>
          <h1 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "4px" }}>Тест завершён!</h1>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "24px", fontSize: "13px" }}>Результат сохранён в профиле</p>
          <div className="glass-card" style={{ padding: "24px", marginBottom: "20px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
              {[
                { label: "Верно", value: score, color: "var(--color-success)" },
                { label: "Ошибок", value: total - score, color: "var(--color-error)" },
                { label: "Точность", value: `${accuracy}%`, color: "var(--color-primary-light)" },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <p style={{ fontSize: "26px", fontWeight: 800, color }}>{value}</p>
                  <p style={{ fontSize: "11px", color: "var(--color-text-faint)", fontWeight: 600, marginTop: "2px" }}>{label}</p>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <button className="btn btn-primary" onClick={() => { setPhase("setup"); }}
              style={{ width: "100%", height: "52px", fontSize: "16px", borderRadius: "var(--radius-lg)" }}>
              Ещё раз
            </button>
            <button className="btn btn-ghost" onClick={() => router.push("/")}
              style={{ width: "100%", height: "52px", fontSize: "16px", borderRadius: "var(--radius-lg)" }}>
              На главную
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Quiz question ────────────────────────────────────────────────────────────
  const progress = (idx / total) * 100;
  return (
    <div style={{ padding: "0 16px 24px" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
        <button onClick={() => setPhase("setup")} className="tap-target"
          style={{ borderRadius: "50%", background: "rgba(255,255,255,0.06)", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}>
          <X size={20} />
        </button>
        <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--color-text-muted)" }}>{idx + 1} / {total}</span>
        <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--color-success)" }}>✓ {score}</div>
      </div>

      <div className="progress-bar" style={{ marginBottom: "28px" }}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Character display — rendered via hanzi-writer */}
      <div className="glass-card animate-scale-in" style={{
        padding: "24px 20px", textAlign: "center", marginBottom: "24px",
        background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.08))",
        display: "flex", flexDirection: "column", alignItems: "center", gap: "12px",
      }}>
        <HanziDisplay key={q.word.hanzi} character={q.word.hanzi} size={180} animate />
        <p style={{ color: "var(--color-text-faint)", fontSize: "13px" }}>Выберите правильный перевод</p>
      </div>

      {/* Answer options */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {q.options.map(opt => {
          const isCorrect = opt.id === q.word.id;
          const isChosen = opt.id === chosenId;
          let bg = "var(--color-bg-card)";
          let border = "var(--color-border-subtle)";
          let color = "var(--color-text)";
          if (answerState !== "idle") {
            if (isCorrect) { bg = "rgba(16,185,129,0.15)"; border = "var(--color-success)"; color = "var(--color-success)"; }
            else if (isChosen) { bg = "rgba(239,68,68,0.12)"; border = "var(--color-error)"; color = "var(--color-error)"; }
          }
          return (
            <button
              key={opt.id}
              onClick={() => handleAnswer(opt)}
              style={{
                display: "flex", alignItems: "center", gap: "14px",
                padding: "16px 18px", borderRadius: "var(--radius-lg)",
                border: `1.5px solid ${border}`, background: bg,
                cursor: answerState !== "idle" ? "default" : "pointer",
                color, transition: "all 0.25s", minHeight: "60px", textAlign: "left",
              }}
            >
              <div style={{
                width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                border: `1.5px solid ${answerState !== "idle" && isCorrect ? "var(--color-success)" : "var(--color-border)"}`,
                background: answerState !== "idle" && isCorrect ? "var(--color-success)" : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {answerState !== "idle" && isCorrect && <Check size={14} color="white" strokeWidth={3} />}
                {answerState !== "idle" && isChosen && !isCorrect && <X size={14} color="var(--color-error)" strokeWidth={3} />}
              </div>
              <div>
                <p style={{ fontSize: "15px", fontWeight: 700, marginBottom: "2px" }}>{opt.pinyin}</p>
                <p style={{ fontSize: "13px", opacity: 0.8 }}>{opt.translation}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
