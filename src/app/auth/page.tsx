"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

type Tab = "login" | "register";

export default function AuthPage() {
  const router = useRouter();
  const { user, loading, signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuthStore();

  const [tab, setTab] = useState<Tab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Redirect if already authenticated
  useEffect(() => {
    if (!loading && user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Заполните все поля");
      return;
    }
    if (password.length < 6) {
      setError("Пароль должен быть не менее 6 символов");
      return;
    }

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      if (tab === "login") {
        await signInWithEmail(email, password);
        router.replace("/");
      } else {
        await signUpWithEmail(email, password);
        setSuccess("Письмо с подтверждением отправлено на вашу почту! Проверьте входящие.");
        setEmail("");
        setPassword("");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      if (msg.includes("Invalid login credentials")) {
        setError("Неверный email или пароль");
      } else if (msg.includes("User already registered")) {
        setError("Пользователь с таким email уже существует. Войдите.");
      } else if (msg.includes("Email not confirmed")) {
        setError("Подтвердите email перед входом (проверьте почту)");
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      setError(msg);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    height: "52px",
    padding: "0 16px 0 48px",
    borderRadius: "var(--radius-md)",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid var(--color-border-subtle)",
    color: "var(--color-text)",
    fontSize: "16px",
    outline: "none",
    transition: "border-color 0.2s",
  };

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", padding: "0 24px 24px" }}>
      {/* Back button */}
      <button
        onClick={() => router.back()}
        style={{
          display: "flex", alignItems: "center", gap: "6px",
          background: "none", border: "none", color: "var(--color-text-muted)",
          fontSize: "14px", cursor: "pointer", padding: "8px 0", alignSelf: "flex-start",
        }}
      >
        <ArrowLeft size={16} /> Назад
      </button>

      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: "36px", marginTop: "12px" }}>
        <div style={{
          width: 80, height: 80, borderRadius: "24px",
          background: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 16px",
          boxShadow: "0 8px 32px rgba(124,58,237,0.5)",
          fontSize: "36px", lineHeight: 1,
        }}>
          汉
        </div>
        <h1 style={{ fontSize: "26px", fontWeight: 800 }}>
          <span className="gradient-text">汉字</span> Практика
        </h1>
        <p style={{ color: "var(--color-text-muted)", fontSize: "14px", marginTop: "4px" }}>
          {tab === "login" ? "Войдите в аккаунт" : "Создайте аккаунт"}
        </p>
      </div>

      {/* Tabs */}
      <div style={{
        display: "flex", background: "rgba(255,255,255,0.04)",
        borderRadius: "var(--radius-md)", padding: "4px", marginBottom: "24px",
        border: "1px solid var(--color-border-subtle)",
      }}>
        {(["login", "register"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setError(""); setSuccess(""); }}
            style={{
              flex: 1, height: "40px", border: "none", cursor: "pointer",
              borderRadius: "10px", fontWeight: 600, fontSize: "14px",
              transition: "all 0.2s",
              background: tab === t ? "var(--color-primary)" : "transparent",
              color: tab === t ? "white" : "var(--color-text-muted)",
              boxShadow: tab === t ? "0 2px 12px rgba(124,58,237,0.4)" : "none",
            }}
          >
            {t === "login" ? "Войти" : "Регистрация"}
          </button>
        ))}
      </div>

      {/* Google button */}
      <button
        id="btn-google-signin"
        onClick={handleGoogle}
        style={{
          width: "100%", height: "52px",
          display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
          background: "rgba(255,255,255,0.06)",
          border: "1px solid var(--color-border-subtle)",
          borderRadius: "var(--radius-md)", cursor: "pointer",
          color: "var(--color-text)", fontWeight: 600, fontSize: "15px",
          transition: "all 0.2s", marginBottom: "20px",
        }}
        onMouseOver={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
        onMouseOut={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
      >
        <GoogleIcon />
        Продолжить через Google
      </button>

      {/* Divider */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
        <div style={{ flex: 1, height: "1px", background: "var(--color-border-subtle)" }} />
        <span style={{ fontSize: "12px", color: "var(--color-text-faint)", fontWeight: 600 }}>ИЛИ</span>
        <div style={{ flex: 1, height: "1px", background: "var(--color-border-subtle)" }} />
      </div>

      {/* Email / Password form */}
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {/* Email */}
        <div style={{ position: "relative" }}>
          <Mail
            size={16}
            style={{
              position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)",
              color: "var(--color-text-faint)", pointerEvents: "none",
            }}
          />
          <input
            id="input-email"
            type="email"
            placeholder="Ваш email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
            autoComplete="email"
            required
          />
        </div>

        {/* Password */}
        <div style={{ position: "relative" }}>
          <Lock
            size={16}
            style={{
              position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)",
              color: "var(--color-text-faint)", pointerEvents: "none",
            }}
          />
          <input
            id="input-password"
            type={showPass ? "text" : "password"}
            placeholder={tab === "register" ? "Пароль (мин. 6 символов)" : "Пароль"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ ...inputStyle, paddingRight: "48px" }}
            autoComplete={tab === "login" ? "current-password" : "new-password"}
            required
          />
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            style={{
              position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer", color: "var(--color-text-faint)",
              display: "flex", alignItems: "center",
            }}
            aria-label="Показать/скрыть пароль"
          >
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            display: "flex", alignItems: "center", gap: "8px",
            padding: "12px 14px", borderRadius: "var(--radius-md)",
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)",
          }}>
            <AlertCircle size={16} color="var(--color-error)" style={{ flexShrink: 0 }} />
            <p style={{ fontSize: "13px", color: "var(--color-error)" }}>{error}</p>
          </div>
        )}

        {/* Success */}
        {success && (
          <div style={{
            display: "flex", alignItems: "flex-start", gap: "8px",
            padding: "12px 14px", borderRadius: "var(--radius-md)",
            background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)",
          }}>
            <CheckCircle size={16} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: "13px", color: "var(--color-success)" }}>{success}</p>
          </div>
        )}

        {/* Submit */}
        <button
          id="btn-auth-submit"
          type="submit"
          disabled={submitting}
          className="btn btn-primary"
          style={{ width: "100%", height: "52px", fontSize: "16px", marginTop: "4px", opacity: submitting ? 0.7 : 1 }}
        >
          {submitting
            ? "Загрузка..."
            : tab === "login"
            ? "Войти"
            : "Создать аккаунт"}
        </button>
      </form>

      {/* Switch tab hint */}
      <p style={{ textAlign: "center", fontSize: "13px", color: "var(--color-text-faint)", marginTop: "20px" }}>
        {tab === "login" ? "Нет аккаунта? " : "Уже есть аккаунт? "}
        <button
          onClick={() => { setTab(tab === "login" ? "register" : "login"); setError(""); setSuccess(""); }}
          style={{ background: "none", border: "none", color: "var(--color-primary-light)", fontWeight: 600, cursor: "pointer", fontSize: "13px" }}
        >
          {tab === "login" ? "Зарегистрироваться" : "Войти"}
        </button>
      </p>

      {/* Guest note */}
      <p style={{ textAlign: "center", fontSize: "12px", color: "var(--color-text-faint)", marginTop: "12px" }}>
        Или{" "}
        <button
          onClick={() => router.replace("/")}
          style={{ background: "none", border: "none", color: "var(--color-text-muted)", cursor: "pointer", fontSize: "12px", textDecoration: "underline" }}
        >
          продолжить без аккаунта
        </button>
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  );
}
