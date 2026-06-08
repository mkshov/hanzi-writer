"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { CheckCircle, AlertCircle, RefreshCw, Eye, ChevronRight } from "lucide-react";
import { Vocabulary } from "@/types";
import { loadSettings } from "@/lib/settings";

type HanziWriterInstance = {
  quiz: (opts?: { onMistake?: () => void; onComplete?: () => void }) => void;
  animateCharacter: (opts?: { onComplete?: () => void }) => void;
  showCharacter: () => void;
  hideCharacter: () => void;
  cancelQuiz: () => void;
};

interface Props {
  word: Vocabulary;
  onComplete: (wasCorrect: boolean, mistakes: number) => void;
  showHint?: boolean;
}

type State = "quiz" | "animating" | "reviewed" | "correct" | "wrong";

const MISTAKE_THRESHOLD = 3;

export default function HanziPracticeCard({ word, onComplete, showHint = false }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const writerRef = useRef<HanziWriterInstance | null>(null);
  const mistakesRef = useRef(0);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);

  const [state, setState] = useState<State>("quiz");
  const [loaded, setLoaded] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  const size = typeof window !== "undefined" ? Math.min(window.innerWidth - 64, 320) : 300;
  
  const chars = Array.from(word.hanzi).filter(c => /[\u3400-\u9FBF]/.test(c));
  const currentChar = chars[charIndex] || "";

  const initWriter = useCallback(async () => {
    if (!containerRef.current || !currentChar) return;
    containerRef.current.innerHTML = "";
    if (charIndex === 0) {
      mistakesRef.current = 0;
      setMistakes(0);
    }
    setState("quiz");
    setLoaded(false);

    const HanziWriter = (await import("hanzi-writer")).default;
    const settings = loadSettings();

    const w = HanziWriter.create(containerRef.current, currentChar, {
      width: size,
      height: size,
      padding: 20,
      showOutline: settings.showOutline,
      strokeColor: "#a78bfa",
      outlineColor: "rgba(167,139,250,0.15)",
      drawingColor: "#06b6d4",
      drawingWidth: 6,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 180,
      showCharacter: false,
    }) as HanziWriterInstance;

    writerRef.current = w;
    setLoaded(true);

    w.quiz({
      onMistake: () => {
        mistakesRef.current += 1;
        setMistakes(m => m + 1);
      },
      onComplete: () => {
        const isCorrect = mistakesRef.current < MISTAKE_THRESHOLD;
        
        if (charIndex + 1 < chars.length) {
          // Move to next character automatically after a brief pause
          setTimeout(() => setCharIndex(i => i + 1), 400);
        } else {
          // Finished the whole word
          setState(isCorrect ? "correct" : "wrong");
          setTimeout(() => onCompleteRef.current(isCorrect, mistakesRef.current), 1300);
        }
      },
    });
  }, [currentChar, size, charIndex, chars.length]);

  useEffect(() => { initWriter(); }, [initWriter]);

  // Block touch scroll on canvas only
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !loaded) return;
    const block = (e: TouchEvent) => e.preventDefault();
    el.addEventListener("touchmove", block, { passive: false });
    el.addEventListener("touchstart", block, { passive: false });
    return () => {
      el.removeEventListener("touchmove", block);
      el.removeEventListener("touchstart", block);
    };
  }, [loaded]);

  // "Показать" — cancel quiz → animate strokes → wait for user to proceed
  const handleShow = async () => {
    const w = writerRef.current;
    if (!w) return;
    w.cancelQuiz();
    // Hide any partial strokes, then animate from scratch
    w.hideCharacter();
    setState("animating");
    await new Promise(r => setTimeout(r, 80));
    w.animateCharacter({
      onComplete: () => {
        w.showCharacter();
        setState("reviewed");
      },
    });
  };

  const handleNext = () => {
    onCompleteRef.current(false, mistakesRef.current + MISTAKE_THRESHOLD);
  };

  const borderColor = {
    quiz: "var(--color-border)",
    animating: "rgba(6,182,212,0.5)",
    reviewed: "var(--color-warning)",
    correct: "var(--color-success)",
    wrong: "var(--color-warning)",
  }[state];

  const glowColor = {
    quiz: "var(--shadow-card)",
    animating: "0 0 24px rgba(6,182,212,0.3)",
    reviewed: "0 0 24px rgba(245,158,11,0.25)",
    correct: "0 0 30px rgba(16,185,129,0.35)",
    wrong: "0 0 24px rgba(245,158,11,0.3)",
  }[state];

  return (
    <div className="animate-scale-in" style={{ width: "100%" }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <p style={{ color: "var(--color-accent-light)", fontSize: "20px", fontWeight: 700, letterSpacing: "0.04em", marginBottom: "4px" }}>
          {word.pinyin}
        </p>
        <p style={{ color: "var(--color-text-muted)", fontSize: "15px", marginBottom: "4px" }}>{word.translation}</p>
        {chars.length > 1 && (
          <p style={{ color: "var(--color-primary-light)", fontSize: "12px", fontWeight: 700 }}>Иероглиф {charIndex + 1} из {chars.length}</p>
        )}
        {word.hsk_level > 0 && (
          <span className="hsk-badge" style={{
            marginTop: "8px", display: "inline-block",
            background: "rgba(124,58,237,0.18)", color: "var(--color-primary-light)",
            border: "1px solid rgba(124,58,237,0.3)",
          }}>HSK {word.hsk_level}</span>
        )}
      </div>

      {/* Canvas */}
      <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
        {!loaded && (
          <div style={{
            width: size, height: size, borderRadius: "var(--radius-xl)",
            background: "var(--color-bg-elevated)", display: "flex",
            alignItems: "center", justifyContent: "center",
          }}>
            <div style={{
              width: 32, height: 32, border: "3px solid var(--color-border)",
              borderTopColor: "var(--color-primary)", borderRadius: "50%",
              animation: "hz-spin 0.8s linear infinite",
            }} />
          </div>
        )}

        <div
          ref={containerRef}
          id="hanzi-canvas"
          className="hanzi-canvas-wrapper"
          style={{
            width: size, height: size, borderRadius: "var(--radius-xl)",
            background: "var(--color-bg-elevated)",
            border: `2px solid ${borderColor}`,
            boxShadow: glowColor,
            transition: "border-color 0.3s, box-shadow 0.3s",
            display: loaded ? "block" : "none",
            overflow: "hidden",
          }}
        />

        {(state === "correct" || state === "wrong") && (
          <div className="animate-scale-in" style={{
            position: "absolute", inset: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            pointerEvents: "none",
          }}>
            <div style={{
              background: state === "correct" ? "rgba(16,185,129,0.15)" : "rgba(245,158,11,0.15)",
              borderRadius: "50%", padding: "16px", backdropFilter: "blur(8px)",
            }}>
              {state === "correct"
                ? <CheckCircle size={56} color="var(--color-success)" strokeWidth={1.5} />
                : <AlertCircle size={56} color="var(--color-warning)" strokeWidth={1.5} />}
            </div>
          </div>
        )}
      </div>

      {/* Mistake counter */}
      {mistakes > 0 && state === "quiz" && (
        <div style={{
          textAlign: "center", marginTop: "12px",
          color: mistakes >= MISTAKE_THRESHOLD ? "var(--color-error)" : "var(--color-warning)",
          fontSize: "13px", fontWeight: 700,
        }}>
          ⚡ Ошибок: {mistakes}{mistakes >= MISTAKE_THRESHOLD && " · засчитается как неверно"}
        </div>
      )}

      {state === "animating" && (
        <p style={{ textAlign: "center", color: "var(--color-accent-light)", fontSize: "13px", marginTop: "12px", fontWeight: 600 }}>
          ▶ Смотрите как пишется иероглиф...
        </p>
      )}

      {showHint && state === "quiz" && mistakes === 0 && (
        <p style={{ textAlign: "center", color: "var(--color-text-faint)", fontSize: "12px", marginTop: "10px" }}>
          Рисуйте иероглиф пальцем по контуру
        </p>
      )}

      {/* Buttons */}
      <div style={{ display: "flex", gap: "12px", marginTop: "20px", justifyContent: "center" }}>
        {state === "quiz" && loaded && (
          <>
            <button className="btn btn-ghost" onClick={handleShow} id="btn-show">
              <Eye size={16} /> Показать
            </button>
            <button className="btn btn-ghost" onClick={initWriter} id="btn-retry">
              <RefreshCw size={16} /> Заново
            </button>
          </>
        )}
        {state === "reviewed" && (
          <button className="btn btn-primary" onClick={handleNext} id="btn-next" style={{ minWidth: "180px" }}>
            Следующее <ChevronRight size={16} />
          </button>
        )}
      </div>

      <style>{`@keyframes hz-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
