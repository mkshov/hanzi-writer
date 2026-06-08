"use client";

import { useState } from "react";
import { X, Plus, CheckCircle } from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";

interface AddWordModalProps {
  onClose: () => void;
}

export default function AddWordModal({ onClose }: AddWordModalProps) {
  const { addWord } = usePracticeStore();

  const [hanzi, setHanzi] = useState("");
  const [pinyin, setPinyin] = useState("");
  const [translation, setTranslation] = useState("");
  const [hskLevel, setHskLevel] = useState(1);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hanzi.trim() || !pinyin.trim() || !translation.trim()) {
      setError("Заполните все поля");
      return;
    }
    setError("");
    
    try {
      await addWord({
        hanzi: hanzi.trim(),
        pinyin: pinyin.trim(),
        translation: translation.trim(),
        hsk_level: hskLevel,
      });
      setSaved(true);
      setTimeout(() => onClose(), 900);
    } catch (err) {
      setError("Не удалось добавить слово (ошибка сети/базы)");
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", height: "52px", padding: "0 16px",
    borderRadius: "var(--radius-md)",
    background: "var(--color-bg)",
    border: "1px solid var(--color-border-subtle)",
    color: "var(--color-text)", fontSize: "16px", outline: "none",
  };

  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
        zIndex: 200, backdropFilter: "blur(4px)",
      }} />

      {/* Bottom sheet */}
      <div className="animate-scale-in" style={{
        position: "fixed", left: 0, right: 0, bottom: 0,
        zIndex: 201,
        background: "var(--color-bg-card)",
        borderRadius: "var(--radius-xl) var(--radius-xl) 0 0",
        padding: "20px 20px",
        paddingBottom: "calc(20px + env(safe-area-inset-bottom, 0px))",
        maxHeight: "92dvh", overflowY: "auto",
        border: "1px solid var(--color-border-subtle)",
        borderBottom: "none",
      }}>
        {/* Handle */}
        <div style={{
          width: 40, height: 4, borderRadius: "99px",
          background: "var(--color-border)", margin: "0 auto 20px",
        }} />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 800 }}>Новый иероглиф</h2>
          <button onClick={onClose} className="tap-target" style={{
            background: "rgba(255,255,255,0.06)", border: "none",
            borderRadius: "50%", cursor: "pointer", color: "var(--color-text-muted)",
          }}>
            <X size={18} />
          </button>
        </div>

        {saved ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <CheckCircle size={48} color="var(--color-success)" style={{ margin: "0 auto 12px" }} />
            <p style={{ fontSize: "16px", fontWeight: 700, color: "var(--color-success)" }}>
              Иероглиф «{hanzi}» добавлен!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {/* Hanzi */}
            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--color-text-muted)", marginBottom: "6px", letterSpacing: "0.06em" }}>
                ИЕРОГЛИФ
              </label>
              <input
                id="input-hanzi"
                type="text"
                placeholder="汉字"
                value={hanzi}
                onChange={e => setHanzi(e.target.value)}
                style={{ ...inputStyle, fontSize: "32px", textAlign: "center", fontWeight: 700, color: "var(--color-primary-light)" }}
                autoComplete="off"
                autoFocus
              />
            </div>

            {/* Pinyin */}
            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--color-text-muted)", marginBottom: "6px", letterSpacing: "0.06em" }}>
                ПИНЬИНЬ
              </label>
              <input
                id="input-pinyin"
                type="text"
                placeholder="pīnyīn"
                value={pinyin}
                onChange={e => setPinyin(e.target.value)}
                style={inputStyle}
                autoComplete="off"
              />
            </div>

            {/* Translation */}
            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--color-text-muted)", marginBottom: "6px", letterSpacing: "0.06em" }}>
                ПЕРЕВОД
              </label>
              <input
                id="input-translation"
                type="text"
                placeholder="значение на русском"
                value={translation}
                onChange={e => setTranslation(e.target.value)}
                style={inputStyle}
                autoComplete="off"
              />
            </div>

            {/* HSK Level */}
            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--color-text-muted)", marginBottom: "6px", letterSpacing: "0.06em" }}>
                УРОВЕНЬ HSK
              </label>
              <div style={{ display: "flex", gap: "6px" }}>
                {[1, 2, 3, 4, 5, 6].map(lvl => (
                  <button key={lvl} type="button" onClick={() => setHskLevel(lvl)} style={{
                    flex: 1, height: "44px", borderRadius: "var(--radius-md)", border: "none",
                    cursor: "pointer", fontWeight: 700, fontSize: "14px",
                    background: hskLevel === lvl ? "var(--color-primary)" : "var(--color-bg)",
                    color: hskLevel === lvl ? "white" : "var(--color-text-faint)",
                    transition: "all 0.15s",
                  }}>{lvl}</button>
                ))}
              </div>
            </div>

            {error && (
              <p style={{ color: "var(--color-error)", fontSize: "13px", textAlign: "center" }}>{error}</p>
            )}

            <button id="btn-save-word" type="submit" className="btn btn-primary"
              style={{ width: "100%", marginTop: "4px", height: "52px", fontSize: "16px" }}>
              <Plus size={18} /> Сохранить
            </button>
          </form>
        )}
      </div>
    </>
  );
}
