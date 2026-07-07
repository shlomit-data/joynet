"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  Bell,
  Brain,
  Grid2X2,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  Sparkles,
  Tags
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "דשבורד", icon: LayoutDashboard },
  { href: "/add", label: "הוספה", icon: Plus },
  { href: "/search", label: "חיפוש", icon: Search },
  { href: "/boards", label: "לוחות", icon: Grid2X2 },
  { href: "/tags", label: "תגיות", icon: Tags },
  { href: "/important", label: "חשוב", icon: Bell },
  { href: "/settings", label: "הגדרות", icon: Settings }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-frame">
      <aside className="sidebar" aria-label="ניווט ראשי">
        <Link className="brand-mark" href="/dashboard">
          <div className="brand-sigil">
            <Brain size={23} aria-hidden="true" />
          </div>
          <div>
            <h1 className="brand-title">Shlomit Brain</h1>
            <p className="brand-subtitle">JoyNet פרטי</p>
          </div>
        </Link>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                className="nav-link"
                data-active={active}
                href={item.href}
              >
                <Icon className="nav-icon" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="panel" style={{ marginTop: 22 }}>
          <div className="panel-body">
            <div className="tag-row" aria-label="מצב המערכת">
              <span className="tag-pill" data-tone="cyan">
                <Sparkles size={14} aria-hidden="true" />
                Phase 1
              </span>
              <span className="tag-pill" data-tone="jade">
                <Archive size={14} aria-hidden="true" />
                פרטי
              </span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-shell">{children}</main>
    </div>
  );
}
