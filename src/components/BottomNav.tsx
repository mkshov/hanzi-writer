"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Brain, User } from "lucide-react";

const navItems = [
  { href: "/", icon: Home, label: "Главная" },
  { href: "/dictionary", icon: BookOpen, label: "Словарь" },
  { href: "/quiz", icon: Brain, label: "Тест" },
  { href: "/profile", icon: User, label: "Профиль" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Навигация">
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        height: "var(--nav-height)",
        alignItems: "center",
      }}>
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link key={href} href={href} style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              justifyContent: "center", gap: "4px", textDecoration: "none",
              color: active ? "var(--color-primary-light)" : "var(--color-text-faint)",
              transition: "color 0.2s", position: "relative", minHeight: "44px",
            }} aria-current={active ? "page" : undefined}>
              {active && (
                <span style={{
                  position: "absolute", top: "4px", left: "50%", transform: "translateX(-50%)",
                  width: "4px", height: "4px", borderRadius: "99px",
                  background: "var(--color-primary-light)", boxShadow: "0 0 6px var(--color-primary-light)",
                }} />
              )}
              <Icon size={21} strokeWidth={active ? 2.5 : 1.8} style={{ marginTop: active ? "10px" : "6px" }} />
              <span style={{ fontSize: "10px", fontWeight: active ? 700 : 500 }}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
