"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useCallback, useState } from "react";
import { ArrowLeft, CheckCircle, PenLine, BookOpen, Trash2 } from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";

type DrillState = "writing" | "success";
type Mode = "guided" | "free"; 

export default function DrillPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { vocabulary, hydrateVocabulary } = usePracticeStore();
  
  useEffect(() => { hydrateVocabulary(); }, [hydrateVocabulary]);

  const word = vocabulary.find(w => w.id === id);

  const containerRef = useRef<HTMLDivElement>(null);
  const freeCanvasRef = useRef<HTMLCanvasElement>(null);
  const writerRef = useRef<any>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  const [mode, setMode] = useState<Mode>("guided");
  const [drillState, setDrillState] = useState<DrillState>("writing");
  const [loaded, setLoaded] = useState(false);
  const [count, setCount] = useState(0);
  const [charIndex, setCharIndex] = useState(0); // Track which char we are drawing

  const size = typeof window !== "undefined" ? Math.min(window.innerWidth - 64, 320) : 300;

  // Filter out non-Chinese chars (punctuation, spaces)
  const chars = word ? Array.from(word.hanzi).filter(c => /[\u3400-\u9FBF]/.test(c)) : [];
  const currentChar = chars[charIndex] || "";

  const startGuidedRound = useCallback(async () => {
    if (!containerRef.current || !currentChar) return;
    containerRef.current.innerHTML = "";
    setLoaded(false);
    setDrillState("writing");

    const HW = (await import("hanzi-writer")).default;
    const w = HW.create(containerRef.current, currentChar, {
      width: size, height: size, padding: 20,
      showOutline: true,
      strokeColor: "#a78bfa",
      outlineColor: "rgba(167,139,250,0.2)",
      drawingColor: "#06b6d4",
      drawingWidth: 7,
      showCharacter: false,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 100,
    });
    writerRef.current = w;
    setLoaded(true);

    w.quiz({
      onMistake: () => {},
      onComplete: () => {
        setDrillState("success");
        setTimeout(() => {
          if (charIndex + 1 < chars.length) {
            setCharIndex(i => i + 1); // Next character in the word
          } else {
            setCount(c => c + 1);
            setCharIndex(0); // Restart word
          }
        }, 150);
      },
    });
  }, [currentChar, size, charIndex, chars.length]);

  useEffect(() => {
    if (chars.length === 0) return;
    if (mode === "guided") {
      startGuidedRound();
    } else {
      initFreeMode();
    }
  }, [mode, charIndex, chars.length, startGuidedRound, count]);

  const initFreeMode = useCallback(async () => {
    if (!containerRef.current || !currentChar) return;
    containerRef.current.innerHTML = "";
    setLoaded(false);

    const HW = (await import("hanzi-writer")).default;
    HW.create(containerRef.current, currentChar, {
      width: size, height: size, padding: 20,
      showOutline: true, showCharacter: false,
      strokeColor: "transparent",
      outlineColor: "rgba(167,139,250,0.25)",
    });
    setLoaded(true);

    setTimeout(() => setupFreeCanvas(), 200);
  }, [currentChar, size]);

  const setupFreeCanvas = () => {
    const canvas = freeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const getPos = (e: React.TouchEvent | React.MouseEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) return { x: (e.touches[0].clientX - rect.left) * scaleX, y: (e.touches[0].clientY - rect.top) * scaleY };
    return { x: ((e as React.MouseEvent).clientX - rect.left) * scaleX, y: ((e as React.MouseEvent).clientY - rect.top) * scaleY };
  };

  const handleFreeStart = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (!freeCanvasRef.current) return;
    isDrawingRef.current = true;
    const pos = getPos(e, freeCanvasRef.current);
    lastPosRef.current = pos;
    const ctx = freeCanvasRef.current.getContext("2d")!;
    ctx.beginPath(); ctx.moveTo(pos.x, pos.y);
  };

  const handleFreeMove = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (!isDrawingRef.current || !freeCanvasRef.current) return;
    const pos = getPos(e, freeCanvasRef.current);
    const ctx = freeCanvasRef.current.getContext("2d")!;
    ctx.lineTo(pos.x, pos.y); ctx.stroke();
    lastPosRef.current = pos;
  };

  const handleFreeEnd = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    isDrawingRef.current = false;
  };

  const clearFreeCanvas = () => {
    const canvas = freeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Move to next character in free mode
    if (charIndex + 1 < chars.length) {
      setCharIndex(i => i + 1);
    } else {
      setCount(c => c + 1);
      setCharIndex(0);
    }
  };

  useEffect(() => {
    if (mode !== "guided") return;
    const el = containerRef.current;
    if (!el || !loaded) return;
    const block = (e: TouchEvent) => e.preventDefault();
    el.addEventListener("touchmove", block, { passive: false });
    el.addEventListener("touchstart", block, { passive: false });
    return () => { el.removeEventListener("touchmove", block); el.removeEventListener("touchstart", block); };
  }, [loaded, mode]);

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
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <button onClick={() => router.back()} className="tap-target"
          style={{ border: "none", background: "rgba(255,255,255,0.06)", borderRadius: "50%", cursor: "pointer", color: "var(--color-text-muted)" }}>
          <ArrowLeft size={20} />
        </button>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: "28px", fontWeight: 800, color: "var(--color-primary-light)", lineHeight: 1 }}>{word.hanzi}</p>
          <p style={{ fontSize: "12px", color: "var(--color-accent-light)", marginTop: "2px" }}>{word.pinyin} · {word.translation}</p>
        </div>
        <div style={{
          textAlign: "center", minWidth: "44px", padding: "8px",
          borderRadius: "var(--radius-md)", background: "rgba(124,58,237,0.15)",
        }}>
          <p style={{ fontSize: "18px", fontWeight: 800, color: "var(--color-primary-light)", lineHeight: 1 }}>{count}</p>
          <p style={{ fontSize: "10px", color: "var(--color-text-faint)", fontWeight: 600 }}>слов</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", background: "var(--color-bg-elevated)", borderRadius: "var(--radius-md)", padding: "4px" }}>
        {([
          { key: "guided", icon: BookOpen, label: "По порядку черт" },
          { key: "free", icon: PenLine, label: "Свободно" },
        ] as const).map(({ key, icon: Icon, label }) => (
          <button key={key} onClick={() => { setMode(key); setCharIndex(0); }}
            style={{
              flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", height: "40px", borderRadius: "var(--radius-sm)",
              border: "none", cursor: "pointer", fontSize: "13px", fontWeight: 600,
              background: mode === key ? "var(--color-primary)" : "transparent",
              color: mode === key ? "white" : "var(--color-text-muted)", transition: "all 0.2s",
            }}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      <p style={{ textAlign: "center", color: "var(--color-text-faint)", fontSize: "12px", marginBottom: "14px" }}>
        {chars.length > 1 && <span style={{ color: "var(--color-primary-light)", fontWeight: 700 }}>Иероглиф {charIndex + 1} из {chars.length} — </span>}
        {mode === "guided" ? "Рисуйте по контуру — автосброс" : "Рисуйте свободно, нажмите 🗑 для сброса"}
      </p>

      {/* Canvas */}
      <div style={{ position: "relative", display: "flex", justifyContent: "center", marginBottom: "16px" }}>
        {!loaded && (
          <div style={{ width: size, height: size, borderRadius: "var(--radius-xl)", background: "var(--color-bg-elevated)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 28, height: 28, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "hz-spin 0.8s linear infinite" }} />
          </div>
        )}

        <div
          ref={containerRef}
          className={mode === "guided" ? "hanzi-canvas-wrapper" : ""}
          style={{
            width: size, height: size, borderRadius: "var(--radius-xl)", background: "var(--color-bg-elevated)",
            border: `2px solid ${drillState === "success" && mode === "guided" ? "var(--color-success)" : "var(--color-border)"}`,
            boxShadow: drillState === "success" && mode === "guided" ? "0 0 30px rgba(16,185,129,0.4)" : "var(--shadow-card)",
            transition: "border-color 0.2s, box-shadow 0.2s",
            display: loaded ? "block" : "none", overflow: "hidden",
          }}
        />

        {mode === "free" && loaded && (
          <canvas ref={freeCanvasRef} width={size} height={size}
            onTouchStart={handleFreeStart} onTouchMove={handleFreeMove} onTouchEnd={handleFreeEnd}
            onMouseDown={handleFreeStart} onMouseMove={handleFreeMove} onMouseUp={handleFreeEnd}
            style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: size, height: size, borderRadius: "var(--radius-xl)", touchAction: "none", cursor: "crosshair" }}
          />
        )}

        {drillState === "success" && mode === "guided" && (
          <div className="animate-scale-in" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
            <CheckCircle size={56} color="var(--color-success)" strokeWidth={1.5} />
          </div>
        )}
      </div>

      {mode === "free" && loaded && (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <button className="btn btn-ghost" onClick={clearFreeCanvas} style={{ gap: "8px", paddingLeft: "24px", paddingRight: "24px" }}>
            <Trash2 size={16} /> Очистить / Следующий
          </button>
        </div>
      )}
      <style>{`@keyframes hz-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
