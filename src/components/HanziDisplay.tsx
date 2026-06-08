"use client";

import { useEffect, useRef } from "react";

interface SingleProps {
  char: string;
  size: number;
  animate: boolean;
  delay: number;
}

function SingleHanzi({ char, size, animate, delay }: SingleProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    el.innerHTML = "";

    let cancelled = false;
    import("hanzi-writer").then(({ default: HW }) => {
      if (cancelled || !el) return;
      // Filter out non-Chinese characters (like punctuation or spaces) from being rendered by HanziWriter
      if (!/[\u3400-\u9FBF]/.test(char)) {
        el.innerText = char;
        el.style.fontSize = `${size * 0.6}px`;
        el.style.display = "flex";
        el.style.alignItems = "center";
        el.style.justifyContent = "center";
        el.style.color = "var(--color-primary-light)";
        el.style.fontWeight = "800";
        return;
      }

      const w = HW.create(el, char, {
        width: size, height: size, padding: 12,
        showOutline: false, showCharacter: false,
        strokeColor: "#a78bfa",
        strokeAnimationSpeed: 3,
        delayBetweenStrokes: 100,
      });
      if (animate) {
        setTimeout(() => w.animateCharacter(), delay);
      } else {
        w.showCharacter();
      }
    });

    return () => { cancelled = true; };
  }, [char, size, animate, delay]);

  return (
    <div
      ref={containerRef}
      style={{
        width: size, height: size,
        borderRadius: "var(--radius-xl)",
        overflow: "hidden",
        flexShrink: 0,
        background: "var(--color-bg-elevated)",
      }}
    />
  );
}

interface Props {
  character: string;
  size?: number;
  animate?: boolean;
}

export default function HanziDisplay({ character, size = 160, animate = true }: Props) {
  const chars = Array.from(character || "");
  
  // Dynamically shrink size if there are many characters
  const actualSize = chars.length > 1 ? Math.max(60, size * (1.5 / Math.max(2, chars.length))) : size;

  return (
    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center" }}>
      {chars.map((c, i) => (
        <SingleHanzi key={`${i}-${c}`} char={c} size={actualSize} animate={animate} delay={150 + i * 1000} />
      ))}
    </div>
  );
}
