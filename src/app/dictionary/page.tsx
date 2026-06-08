"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Search, Zap, Check, X, ChevronRight, Trash2 } from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import AddWordModal from "@/components/AddWordModal";

const HSK_COLORS: Record<number, string> = {
  1: "#10b981", 2: "#06b6d4", 3: "#7c3aed",
  4: "#f59e0b", 5: "#ef4444", 6: "#ec4899",
};

export default function DictionaryPage() {
  const router = useRouter();
  const {
    vocabulary, hydrateVocabulary, deleteWord,
    selectedWordIds, toggleWordSelection, selectAll, clearSelection, startSession,
  } = usePracticeStore();

  const [query, setQuery] = useState("");
  const [filterHsk, setFilterHsk] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null); // confirm state

  // Load from localStorage on mount
  useEffect(() => { hydrateVocabulary(); }, [hydrateVocabulary]);

  const filteredWords = useMemo(() => {
    return vocabulary.filter(w => {
      const matchQuery =
        !query ||
        w.hanzi.includes(query) ||
        w.pinyin.toLowerCase().includes(query.toLowerCase()) ||
        w.translation.toLowerCase().includes(query.toLowerCase());
      const matchHsk = filterHsk === null || w.hsk_level === filterHsk;
      return matchQuery && matchHsk;
    });
  }, [vocabulary, query, filterHsk]);

  const allSelected =
    filteredWords.length > 0 && filteredWords.every(w => selectedWordIds.has(w.id));

  const handleToggleAll = () => {
    if (allSelected) clearSelection();
    else selectAll(filteredWords.map(w => w.id));
  };

  const handleStartPractice = () => {
    const selected = vocabulary.filter(w => selectedWordIds.has(w.id));
    if (selected.length === 0) return;
    startSession(selected);
    router.push("/practice");
  };

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deletingId === id) {
      // Second click = confirm delete
      deleteWord(id);
      setDeletingId(null);
    } else {
      setDeletingId(id);
      // Auto-cancel confirm after 2.5s
      setTimeout(() => setDeletingId(prev => prev === id ? null : prev), 2500);
    }
  };

  const hskLevels = [...new Set(vocabulary.map(w => w.hsk_level))].sort();

  return (
    <div style={{ padding: "0 16px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
        <h1 style={{ fontSize: "22px", fontWeight: 800 }}>Словарь</h1>
        <button id="btn-add-word" className="btn btn-primary" onClick={() => setShowAddModal(true)}
          style={{ padding: "10px 16px", borderRadius: "var(--radius-md)" }}>
          <Plus size={18} /> Добавить
        </button>
      </div>

      {/* Search */}
      <div style={{ position: "relative", marginBottom: "14px" }}>
        <Search size={16} style={{
          position: "absolute", left: "14px", top: "50%",
          transform: "translateY(-50%)", color: "var(--color-text-faint)", pointerEvents: "none",
        }} />
        <input
          id="search-input" type="text" placeholder="Поиск иероглифов..."
          value={query} onChange={e => setQuery(e.target.value)}
          style={{
            width: "100%", height: "48px", paddingLeft: "42px", paddingRight: "40px",
            borderRadius: "var(--radius-md)", background: "var(--color-bg-elevated)",
            border: "1px solid var(--color-border-subtle)", color: "var(--color-text)",
            fontSize: "15px", outline: "none",
          }}
        />
        {query && (
          <button onClick={() => setQuery("")} style={{
            position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
            background: "none", border: "none", color: "var(--color-text-faint)", cursor: "pointer", padding: "4px",
          }}><X size={16} /></button>
        )}
      </div>

      {/* HSK filters */}
      <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "8px", marginBottom: "14px", scrollbarWidth: "none" }}>
        <button onClick={() => setFilterHsk(null)} style={{
          padding: "7px 14px", borderRadius: "99px", border: "none", cursor: "pointer",
          fontWeight: 700, fontSize: "12px", whiteSpace: "nowrap",
          background: filterHsk === null ? "var(--color-primary)" : "rgba(255,255,255,0.06)",
          color: filterHsk === null ? "white" : "var(--color-text-muted)", transition: "all 0.2s",
        }}>Все уровни</button>
        {hskLevels.map(lvl => (
          <button key={lvl} onClick={() => setFilterHsk(filterHsk === lvl ? null : lvl)} style={{
            padding: "7px 14px", borderRadius: "99px", border: "none", cursor: "pointer",
            fontWeight: 700, fontSize: "12px", whiteSpace: "nowrap",
            background: filterHsk === lvl ? HSK_COLORS[lvl] : `${HSK_COLORS[lvl]}22`,
            color: filterHsk === lvl ? "white" : HSK_COLORS[lvl], transition: "all 0.2s",
          }}>HSK {lvl}</button>
        ))}
      </div>

      {/* Select-all row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px", padding: "0 2px" }}>
        <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
          {filteredWords.length} слов
          {selectedWordIds.size > 0 && (
            <span style={{ color: "var(--color-primary-light)", marginLeft: "8px" }}>· {selectedWordIds.size} выбрано</span>
          )}
        </span>
        <button onClick={handleToggleAll} style={{
          display: "flex", alignItems: "center", gap: "6px",
          background: "none", border: "none", cursor: "pointer",
          color: "var(--color-primary-light)", fontSize: "13px", fontWeight: 600, padding: "4px 8px",
        }}>
          <div className={`custom-checkbox ${allSelected ? "checked" : ""}`} style={{ width: "18px", height: "18px" }}>
            {allSelected && <Check size={11} color="white" strokeWidth={3} />}
          </div>
          Выбрать все
        </button>
      </div>

      {/* Word list */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingBottom: "120px" }}>
        {filteredWords.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 24px", color: "var(--color-text-faint)" }}>
            <p style={{ fontSize: "40px", marginBottom: "8px" }}>🔍</p>
            <p>Ничего не найдено</p>
          </div>
        ) : (
          filteredWords.map(word => {
            const isSelected = selectedWordIds.has(word.id);
            const isDeleting = deletingId === word.id;
            return (
              <div
                key={word.id}
                className="animate-fade-in"
                onClick={() => toggleWordSelection(word.id)}
                role="button"
                tabIndex={0}
                style={{
                  display: "flex", alignItems: "center", gap: "12px",
                  padding: "12px 14px", borderRadius: "var(--radius-lg)",
                  background: isDeleting
                    ? "rgba(239,68,68,0.1)"
                    : isSelected ? "rgba(124,58,237,0.12)" : "var(--color-bg-card)",
                  border: `1px solid ${isDeleting ? "rgba(239,68,68,0.4)" : isSelected ? "rgba(124,58,237,0.4)" : "var(--color-border-subtle)"}`,
                  cursor: "pointer", transition: "all 0.2s",
                  WebkitTapHighlightColor: "transparent", minHeight: "68px",
                  width: "100%", textAlign: "left",
                }}
              >
                {/* Checkbox */}
                <div className={`custom-checkbox ${isSelected ? "checked" : ""}`}
                  style={{ flexShrink: 0, pointerEvents: "none", width: 20, height: 20 }}>
                  {isSelected && <Check size={11} color="white" strokeWidth={3} />}
                </div>

                {/* Hanzi */}
                <span style={{
                  fontSize: "34px", fontWeight: 700, lineHeight: 1,
                  color: isSelected ? "var(--color-primary-light)" : "var(--color-text)",
                  minWidth: "42px", textAlign: "center", transition: "color 0.2s", flexShrink: 0,
                }}>{word.hanzi}</span>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                    <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--color-accent-light)" }}>{word.pinyin}</span>
                    <span className="hsk-badge" style={{
                      background: `${HSK_COLORS[word.hsk_level] ?? "#7c3aed"}22`,
                      color: HSK_COLORS[word.hsk_level] ?? "var(--color-primary-light)",
                    }}>HSK {word.hsk_level}</span>
                  </div>
                  <p style={{ fontSize: "12px", color: "var(--color-text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {word.translation}
                  </p>
                </div>

                {/* Delete button */}
                <button
                  onClick={e => handleDeleteClick(word.id, e)}
                  title={isDeleting ? "Нажмите ещё раз для удаления" : "Удалить"}
                  style={{
                    width: 34, height: 34, borderRadius: "50%", border: "none",
                    background: isDeleting ? "var(--color-error)" : "rgba(255,255,255,0.06)",
                    color: isDeleting ? "white" : "var(--color-text-faint)",
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0, transition: "all 0.2s",
                  }}
                >
                  <Trash2 size={15} />
                </button>

                {/* Detail link */}
                <Link
                  href={`/word/${word.id}`}
                  onClick={e => e.stopPropagation()}
                  style={{
                    width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
                    background: "rgba(255,255,255,0.06)",
                    color: "var(--color-text-faint)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                  aria-label={`Детали ${word.hanzi}`}
                >
                  <ChevronRight size={15} />
                </Link>
              </div>
            );
          })
        )}
      </div>

      {/* FAB */}
      {selectedWordIds.size > 0 && (
        <button id="fab-start-practice" className="btn btn-primary fab" onClick={handleStartPractice}>
          <Zap size={18} fill="white" />
          Тренировать {selectedWordIds.size}{" "}
          {selectedWordIds.size === 1 ? "слово" : selectedWordIds.size < 5 ? "слова" : "слов"}
        </button>
      )}

      {showAddModal && <AddWordModal onClose={() => setShowAddModal(false)} />}
    </div>
  );
}
