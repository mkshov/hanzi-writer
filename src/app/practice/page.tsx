"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import HanziPracticeCard from "@/components/HanziPracticeCard";

export default function PracticePage() {
  const router = useRouter();
  const {
    sessionWords,
    currentIndex,
    score,
    totalAnswered,
    sessionActive,
    nextWord,
    resetSession,
    startSession,
  } = usePracticeStore();

  useEffect(() => {
    if (sessionWords.length === 0) {
      router.replace("/dictionary");
    }
  }, [sessionWords, router]);

  const currentWord = sessionWords[currentIndex];
  const progress = sessionWords.length > 0 ? (currentIndex / sessionWords.length) * 100 : 0;
  const sessionDone = !sessionActive && totalAnswered > 0;

  const handleComplete = (wasCorrect: boolean, _mistakes: number) => {
    nextWord(wasCorrect);
  };

  const handleExit = () => {
    resetSession();
    router.push("/");
  };

  const handleRetry = () => {
    // Replay same words (startSession will shuffle them)
    startSession([...sessionWords]);
  };

  if (sessionWords.length === 0) return null;

  // ── Session complete screen ─────────────────────────────────────────────────
  if (sessionDone) {
    const accuracy = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0;
    const emoji = accuracy >= 80 ? "🎉" : accuracy >= 50 ? "👍" : "💪";

    return (
      <div style={{
        minHeight: "60dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 24px 48px",
        textAlign: "center",
      }}>
        <div className="animate-scale-in" style={{ width: "100%", maxWidth: "360px" }}>
          <div style={{ fontSize: "72px", marginBottom: "16px" }}>{emoji}</div>
          <h1 style={{ fontSize: "26px", fontWeight: 800, marginBottom: "6px" }}>
            Тренировка завершена!
          </h1>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "28px" }}>
            Статистика сохранена в профиле
          </p>

          {/* Score card */}
          <div className="glass-card" style={{ padding: "24px", marginBottom: "24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
              {[
                { label: "Правильно", value: score, color: "var(--color-success)" },
                { label: "Ошибок", value: totalAnswered - score, color: "var(--color-error)" },
                { label: "Точность", value: `${accuracy}%`, color: "var(--color-primary-light)" },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <p style={{ fontSize: "28px", fontWeight: 800, color }}>{value}</p>
                  <p style={{ fontSize: "11px", color: "var(--color-text-faint)", fontWeight: 600, marginTop: "2px" }}>
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <button
              id="btn-practice-again"
              className="btn btn-primary"
              onClick={handleRetry}
              style={{ width: "100%", height: "52px", fontSize: "16px", borderRadius: "var(--radius-lg)" }}
            >
              Ещё раз
            </button>
            <button
              id="btn-go-home"
              className="btn btn-ghost"
              onClick={handleExit}
              style={{ width: "100%", height: "52px", fontSize: "16px", borderRadius: "var(--radius-lg)" }}
            >
              На главную
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentWord) return null;

  // ── Active quiz ─────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: "0 16px 24px" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <button
          id="btn-exit-practice"
          onClick={handleExit}
          className="tap-target"
          style={{
            borderRadius: "50%",
            background: "rgba(255,255,255,0.06)",
            border: "none",
            cursor: "pointer",
            color: "var(--color-text-muted)",
          }}
          aria-label="Выйти из тренировки"
        >
          <X size={20} />
        </button>

        <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--color-text-muted)" }}>
          {currentIndex + 1} / {sessionWords.length}
        </span>

        <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--color-success)", minWidth: "44px", textAlign: "right" }}>
          ✓ {score}
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar" style={{ marginBottom: "24px" }}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <HanziPracticeCard
        key={`${currentWord.id}-${currentIndex}`}
        word={currentWord}
        onComplete={handleComplete}
        showHint={currentIndex === 0}
      />
    </div>
  );
}
