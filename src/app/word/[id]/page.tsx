"use client";

import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, PenLine, Brain } from "lucide-react";
import { useEffect } from "react";
import { usePracticeStore } from "@/store/practiceStore";
import HanziDisplay from "@/components/HanziDisplay";

export default function WordDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { vocabulary, hydrateVocabulary } = usePracticeStore();
  
  useEffect(() => {
    hydrateVocabulary();
  }, [hydrateVocabulary]);

  const word = vocabulary.find(w => w.id === id);

  if (!word) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <p style={{ color: "var(--color-text-faint)" }}>Слово не найдено</p>
        <button className="btn btn-ghost" onClick={() => router.back()} style={{ marginTop: 16 }}>Назад</button>
      </div>
    );
  }

  return (
    <div style={{ padding: "0 16px 32px" }}>
      {/* Back */}
      <button onClick={() => router.back()} className="tap-target btn-ghost"
        style={{ border: "none", background: "none", cursor: "pointer", color: "var(--color-text-muted)", marginBottom: "16px" }}>
        <ArrowLeft size={20} />
      </button>

      {/* Character display */}
      <div className="glass-card" style={{
        padding: "28px 20px", textAlign: "center", marginBottom: "20px",
        background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.08))",
      }}>
        <p style={{ fontSize: "72px", fontWeight: 800, color: "var(--color-primary-light)", lineHeight: 1, marginBottom: "8px" }}>
          {word.hanzi}
        </p>
        <p style={{ fontSize: "22px", color: "var(--color-accent-light)", fontWeight: 600, marginBottom: "4px" }}>{word.pinyin}</p>
        <p style={{ fontSize: "16px", color: "var(--color-text-muted)" }}>{word.translation}</p>
        <span className="hsk-badge" style={{
          marginTop: "12px", display: "inline-block",
          background: "rgba(124,58,237,0.18)", color: "var(--color-primary-light)",
          border: "1px solid rgba(124,58,237,0.3)",
        }}>HSK {word.hsk_level}</span>
      </div>

      {/* Stroke animation preview */}
      <div className="glass-card" style={{ padding: "20px", marginBottom: "20px" }}>
        <p style={{ fontSize: "13px", fontWeight: 700, color: "var(--color-text-muted)", marginBottom: "14px", letterSpacing: "0.05em" }}>
          ПОРЯДОК ЧЕРТ
        </p>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <HanziDisplay character={word.hanzi} size={200} animate />
        </div>
        <p style={{ textAlign: "center", fontSize: "12px", color: "var(--color-text-faint)", marginTop: "10px" }}>
          Анимация показывает порядок черт
        </p>
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <button
          id="btn-drill"
          className="btn btn-primary"
          onClick={() => router.push(`/drill/${word.id}`)}
          style={{ width: "100%", height: "56px", fontSize: "17px", borderRadius: "var(--radius-lg)" }}
        >
          <PenLine size={20} /> Прописать иероглиф
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => router.push("/quiz")}
          style={{ width: "100%", height: "52px", fontSize: "15px", borderRadius: "var(--radius-lg)" }}
        >
          <Brain size={18} /> Проверить знания (тест)
        </button>
      </div>

      <style>{`@keyframes hz-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
