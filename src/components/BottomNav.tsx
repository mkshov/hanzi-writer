"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Brain, User } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

const navItems = [
  { href: "/", icon: Home, label: "Главная" },
  { href: "/dictionary", icon: BookOpen, label: "Словарь" },
  { href: "/quiz", icon: Brain, label: "Тест" },
  { href: "/profile", icon: User, label: "Профиль" },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { user, loading } = useAuthStore();
  const isGuest = !loading && !user;

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Навигация">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", height: "var(--nav-height)", alignItems: "center" }}>
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          const isProfile = href === "/profile";

          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex", flexDirection: "column", alignItems: "center",
                justifyContent: "center", gap: "4px", textDecoration: "none",
                color: active ? "var(--color-primary-light)" : "var(--color-text-faint)",
                transition: "color 0.2s", position: "relative", minHeight: "44px",
              }}
              aria-current={active ? "page" : undefined}
            >
              {active && (
                <span style={{
                  position: "absolute", top: "4px", left: "50%", transform: "translateX(-50%)",
                  width: "4px", height: "4px", borderRadius: "99px",
                  background: "var(--color-primary-light)", boxShadow: "0 0 6px var(--color-primary-light)",
                }} />
              )}

              {/* Icon wrapper with optional badge */}
              <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", marginTop: active ? "10px" : "6px" }}>
                <Icon size={21} strokeWidth={active ? 2.5 : 1.8} />
                {/* Guest badge on profile icon */}
                {isProfile && isGuest && (
                  <span style={{
                    position: "absolute", top: -3, right: -5,
                    width: 8, height: 8, borderRadius: "50%",
                    background: "var(--color-warning)",
                    boxShadow: "0 0 6px rgba(245,158,11,0.7)",
                    border: "1.5px solid var(--color-bg)",
                  }} />
                )}
              </span>

              <span style={{ fontSize: "10px", fontWeight: active ? 700 : 500 }}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
