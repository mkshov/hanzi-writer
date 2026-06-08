"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { BookOpen, Zap, Trophy, Target, ChevronRight, Star } from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import { useRouter } from "next/navigation";

const HSK_COLORS: Record<number, string> = {
  1: "#10b981",
  2: "#06b6d4",
  3: "#7c3aed",
  4: "#f59e0b",
  5: "#ef4444",
  6: "#ec4899",
};

export default function DashboardPage() {
  const router = useRouter();
  const { startSession, vocabulary, hydrateVocabulary } = usePracticeStore();
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    hydrateVocabulary();
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Доброе утро");
    else if (hour < 18) setGreeting("Добрый день");
    else setGreeting("Добрый вечер");
  }, [hydrateVocabulary]);

  const totalWords = vocabulary.length;
  const hskGroups = vocabulary.reduce(
    (acc, w) => {
      acc[w.hsk_level] = (acc[w.hsk_level] || 0) + 1;
      return acc;
    },
    {} as Record<number, number>
  );

  const handleQuickPractice = () => {
    if (vocabulary.length === 0) return;
    // Pick 5 random words
    const shuffled = [...vocabulary].sort(() => Math.random() - 0.5).slice(0, 5);
    startSession(shuffled);
    router.push("/practice");
  };

  return (
    <div style={{ padding: "0 16px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <p style={{ color: "var(--color-text-muted)", fontSize: "14px", marginBottom: "4px" }}>
          {greeting} 👋
        </p>
        <h1
          style={{
            fontSize: "26px",
            fontWeight: 800,
            lineHeight: 1.2,
          }}
        >
          <span className="gradient-text">汉字</span> Практика
        </h1>
      </div>

      {/* Quick Practice CTA */}
      <button
        id="btn-quick-practice"
        onClick={handleQuickPractice}
        style={{
          width: "100%",
          padding: "20px 24px",
          borderRadius: "var(--radius-xl)",
          background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 50%, #06b6d4 100%)",
          border: "none",
          cursor: "pointer",
          color: "white",
          textAlign: "left",
          marginBottom: "20px",
          boxShadow: "0 8px 32px rgba(124, 58, 237, 0.4)",
          position: "relative",
          overflow: "hidden",
          WebkitTapHighlightColor: "transparent",
        }}
      >
        {/* Shimmer overlay */}
        <div
          className="shimmer"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "var(--radius-xl)",
          }}
        />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
            <Zap size={20} color="white" fill="white" />
            <span style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", opacity: 0.9 }}>
              БЫСТРАЯ ТРЕНИРОВКА
            </span>
          </div>
          <p style={{ fontSize: "22px", fontWeight: 800, marginBottom: "4px" }}>
            Начать сейчас
          </p>
          <p style={{ fontSize: "13px", opacity: 0.8 }}>5 случайных иероглифов</p>
        </div>
        <ChevronRight
          size={24}
          style={{ position: "absolute", right: "20px", top: "50%", transform: "translateY(-50%)", opacity: 0.7 }}
        />
      </button>

      {/* Stats row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "10px",
          marginBottom: "24px",
        }}
      >
        {[
          { icon: BookOpen, value: totalWords, label: "Слов", color: "var(--color-primary-light)" },
          { icon: Trophy, value: 0, label: "Серия", color: "#f59e0b" },
          { icon: Star, value: 0, label: "Очков", color: "var(--color-accent-light)" },
        ].map(({ icon: Icon, value, label, color }) => (
          <div
            key={label}
            className="glass-card"
            style={{
              padding: "16px 12px",
              textAlign: "center",
              borderRadius: "var(--radius-lg)",
            }}
          >
            <Icon size={20} color={color} style={{ margin: "0 auto 6px" }} />
            <p style={{ fontSize: "22px", fontWeight: 800, color }}>{value}</p>
            <p style={{ fontSize: "11px", color: "var(--color-text-faint)", fontWeight: 600 }}>
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* HSK Levels */}
      <div className="glass-card" style={{ padding: "20px", marginBottom: "20px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ fontSize: "16px", fontWeight: 700 }}>Уровни HSK</h2>
          <Link
            href="/dictionary"
            style={{
              color: "var(--color-primary-light)",
              fontSize: "13px",
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            Все слова →
          </Link>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {Object.entries(hskGroups).map(([level, count]) => (
            <div
              key={level}
              style={{ display: "flex", alignItems: "center", gap: "12px" }}
            >
              <span
                className="hsk-badge"
                style={{
                  background: `${HSK_COLORS[Number(level)]}22`,
                  color: HSK_COLORS[Number(level)],
                  border: `1px solid ${HSK_COLORS[Number(level)]}44`,
                  minWidth: "56px",
                  textAlign: "center",
                }}
              >
                HSK {level}
              </span>
              <div className="progress-bar" style={{ flex: 1 }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${(count / totalWords) * 100}%`,
                    background: HSK_COLORS[Number(level)],
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: "13px",
                  color: "var(--color-text-muted)",
                  fontWeight: 600,
                  minWidth: "24px",
                  textAlign: "right",
                }}
              >
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent words preview */}
      <div className="glass-card" style={{ padding: "20px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ fontSize: "16px", fontWeight: 700 }}>Последние слова</h2>
          <Target size={16} color="var(--color-text-faint)" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {vocabulary.slice(0, 4).map((word) => (
            <div
              key={word.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                padding: "12px",
                borderRadius: "var(--radius-md)",
                background: "rgba(255,255,255,0.03)",
              }}
            >
              <span
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "var(--color-primary-light)",
                  minWidth: "40px",
                  textAlign: "center",
                  lineHeight: 1,
                }}
              >
                {word.hanzi}
              </span>
              <div>
                <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--color-text)" }}>
                  {word.pinyin}
                </p>
                <p style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
                  {word.translation}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
