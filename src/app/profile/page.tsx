"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User, Settings, ChevronRight, LogOut, LogIn,
  Flame, Target, Trophy, BookOpen, Zap, Eye, EyeOff,
} from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import { useAuthStore } from "@/store/authStore";
import { loadSettings, saveSettings } from "@/lib/settings";

export default function ProfilePage() {
  const router = useRouter();
  const { getStats } = usePracticeStore();
  const { user, loading, signOut } = useAuthStore();

  const [stats, setStats] = useState({
    totalSessions: 0,
    totalWordsAnswered: 0,
    totalCorrect: 0,
    bestStreak: 0,
    currentDayStreak: 0,
    lastPracticeDate: "",
  });

  // Hydrate from localStorage on client
  useEffect(() => {
    setStats(getStats());
  }, [getStats]);

  // Refresh stats when page regains focus (after practice)
  useEffect(() => {
    const refresh = () => setStats(getStats());
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refresh();
    });
    return () => window.removeEventListener("focus", refresh);
  }, [getStats]);

  const accuracy =
    stats.totalWordsAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalWordsAnswered) * 100)
      : null;

  // Settings
  const [showOutline, setShowOutline] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setShowOutline(loadSettings().showOutline);
  }, []);

  const handleToggleOutline = () => {
    const next = !showOutline;
    setShowOutline(next);
    saveSettings({ showOutline: next });
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
  };

  // Derive display name and avatar URL from user metadata
  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Студент";
  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  return (
    <div style={{ padding: "0 16px 24px" }}>
      <h1 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "20px" }}>Профиль</h1>

      {/* Avatar / auth card */}
      <div
        className="glass-card"
        style={{
          padding: "20px", marginBottom: "16px",
          background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.1))",
          borderColor: "rgba(124,58,237,0.3)",
        }}
      >
        {loading ? (
          <div style={{ height: 62, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 62, height: 62, borderRadius: "50%", background: "rgba(255,255,255,0.06)", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ height: 18, width: 120, background: "rgba(255,255,255,0.06)", borderRadius: 8, marginBottom: 8 }} />
              <div style={{ height: 13, width: 80, background: "rgba(255,255,255,0.04)", borderRadius: 6 }} />
            </div>
          </div>
        ) : user ? (
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            {/* Avatar */}
            <div style={{
              width: 62, height: 62, borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg, #7c3aed, #06b6d4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 20px rgba(124,58,237,0.4)",
              overflow: "hidden",
            }}>
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <User size={28} color="white" />
              )}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: "19px", fontWeight: 800, marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {displayName}
              </p>
              <p style={{ fontSize: "12px", color: "var(--color-text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.email}
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "6px" }}>
                <Flame size={14} color="#f59e0b" />
                <span style={{ fontSize: "12px", fontWeight: 700, color: "#f59e0b" }}>
                  {stats.currentDayStreak}{" "}
                  {stats.currentDayStreak === 1
                    ? "день подряд"
                    : stats.currentDayStreak >= 2 && stats.currentDayStreak <= 4
                    ? "дня подряд"
                    : "дней подряд"}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* Guest state */
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{
              width: 62, height: 62, borderRadius: "50%", flexShrink: 0,
              background: "rgba(255,255,255,0.06)",
              display: "flex", alignItems: "center", justifyContent: "center",
              border: "2px dashed var(--color-border)",
            }}>
              <User size={26} color="var(--color-text-faint)" />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: "17px", fontWeight: 700, marginBottom: "4px", color: "var(--color-text-muted)" }}>
                Гость
              </p>
              <p style={{ fontSize: "12px", color: "var(--color-text-faint)", marginBottom: "10px" }}>
                Войдите чтобы сохранять прогресс и добавлять слова
              </p>
              <button
                id="btn-goto-login"
                onClick={() => router.push("/auth")}
                className="btn btn-primary"
                style={{ height: "38px", fontSize: "13px", padding: "0 16px" }}
              >
                <LogIn size={14} /> Войти / Зарегистрироваться
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
        {[
          { label: "Изучено слов", value: stats.totalWordsAnswered > 0 ? stats.totalCorrect : "0", emoji: "📚", icon: BookOpen, color: "var(--color-primary-light)" },
          { label: "Тренировок", value: stats.totalSessions, emoji: "🏋️", icon: Zap, color: "var(--color-accent-light)" },
          { label: "Лучший стрик", value: stats.bestStreak, emoji: "🔥", icon: Trophy, color: "#f59e0b" },
          {
            label: "Точность",
            value: accuracy !== null ? `${accuracy}%` : "—",
            emoji: "🎯",
            icon: Target,
            color: accuracy !== null
              ? accuracy >= 70 ? "var(--color-success)" : "var(--color-warning)"
              : "var(--color-text-faint)",
          },
        ].map(({ label, value, emoji, color }) => (
          <div key={label} className="glass-card" style={{ padding: "16px", textAlign: "center" }}>
            <p style={{ fontSize: "22px", marginBottom: "6px" }}>{emoji}</p>
            <p style={{ fontSize: "24px", fontWeight: 800, color, lineHeight: 1 }}>{value}</p>
            <p style={{ fontSize: "11px", color: "var(--color-text-faint)", fontWeight: 600, marginTop: "4px" }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Total words answered */}
      {stats.totalWordsAnswered > 0 && (
        <div className="glass-card" style={{ padding: "16px", marginBottom: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Всего ответов</span>
            <span style={{ fontWeight: 700 }}>{stats.totalWordsAnswered}</span>
          </div>
          <div className="progress-bar" style={{ marginTop: "10px" }}>
            <div className="progress-fill" style={{ width: `${accuracy ?? 0}%` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px", fontSize: "11px", color: "var(--color-text-faint)" }}>
            <span>✓ {stats.totalCorrect} верно</span>
            <span>✗ {stats.totalWordsAnswered - stats.totalCorrect} ошибок</span>
          </div>
        </div>
      )}

      {/* Settings card */}
      <div className="glass-card" style={{ overflow: "hidden", marginBottom: "12px", padding: 0 }}>
        {/* Outline toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "16px 20px", borderBottom: "1px solid var(--color-border-subtle)" }}>
          <div style={{ width: 38, height: 38, borderRadius: "10px", background: "rgba(124,58,237,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            {showOutline ? <Eye size={18} color="var(--color-primary-light)" /> : <EyeOff size={18} color="var(--color-primary-light)" />}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: "15px", fontWeight: 600 }}>Контур иероглифа</p>
            <p style={{ fontSize: "12px", color: "var(--color-text-faint)" }}>
              {showOutline ? "Виден прозрачный контур (подсказка)" : "Рисование без подсказки"}
            </p>
          </div>
          <button
            id="toggle-outline"
            onClick={handleToggleOutline}
            style={{ width: 48, height: 28, borderRadius: "99px", border: "none", background: showOutline ? "var(--color-primary)" : "rgba(255,255,255,0.12)", cursor: "pointer", position: "relative", transition: "background 0.25s", flexShrink: 0 }}
            aria-label="Переключить контур"
          >
            <span style={{ position: "absolute", top: 3, left: showOutline ? 23 : 3, width: 22, height: 22, borderRadius: "50%", background: "white", transition: "left 0.25s", boxShadow: "0 1px 4px rgba(0,0,0,0.3)" }} />
          </button>
        </div>

        {/* Settings expandable */}
        <button
          id="menu-settings"
          onClick={() => setSettingsOpen((o) => !o)}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: "14px", padding: "16px 20px", background: "none", border: "none", borderBottom: "1px solid var(--color-border-subtle)", textAlign: "left", minHeight: "64px", color: "var(--color-text)", cursor: "pointer" }}
        >
          <div style={{ width: 38, height: 38, borderRadius: "10px", background: "rgba(124,58,237,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Settings size={18} color="var(--color-primary-light)" />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: "15px", fontWeight: 600 }}>Настройки</p>
            <p style={{ fontSize: "12px", color: "var(--color-text-faint)" }}>Supabase, уведомления</p>
          </div>
          <ChevronRight size={16} color="var(--color-text-faint)" style={{ transform: settingsOpen ? "rotate(90deg)" : "none", transition: "transform 0.2s" }} />
        </button>

        {/* Auth status row */}
        <button
          id="menu-account"
          onClick={() => !user && router.push("/auth")}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: "14px", padding: "16px 20px", background: "none", border: "none", textAlign: "left", minHeight: "64px", color: "var(--color-text)", cursor: user ? "default" : "pointer" }}
        >
          <div style={{ width: 38, height: 38, borderRadius: "10px", background: user ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <LogIn size={18} color={user ? "var(--color-success)" : "var(--color-text-faint)"} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: "15px", fontWeight: 600 }}>Аккаунт</p>
            <p style={{ fontSize: "12px", color: "var(--color-text-faint)" }}>
              {user ? `Вы вошли как ${user.email}` : "Нажмите чтобы войти"}
            </p>
          </div>
          {!user && <ChevronRight size={16} color="var(--color-text-faint)" />}
        </button>
      </div>

      {/* Logout / Login button */}
      {user ? (
        <button
          id="btn-logout"
          className="btn btn-ghost"
          onClick={handleSignOut}
          disabled={signingOut}
          style={{ width: "100%", color: "var(--color-error)", borderColor: "rgba(239,68,68,0.2)", height: "52px", opacity: signingOut ? 0.6 : 1 }}
        >
          <LogOut size={18} />
          {signingOut ? "Выход..." : "Выйти из аккаунта"}
        </button>
      ) : (
        <button
          id="btn-login"
          className="btn btn-primary"
          onClick={() => router.push("/auth")}
          style={{ width: "100%", height: "52px" }}
        >
          <LogIn size={18} /> Войти в аккаунт
        </button>
      )}
    </div>
  );
}
