"use client";

import { RefreshCcw, Settings } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useMemoryStore } from "@/lib/use-memory-store";
import { useSupabaseAuth } from "@/lib/supabase/use-supabase-auth";

export function SettingsClient() {
  const { items, boards, resetDemoData, mode, loading, error } = useMemoryStore();
  const { enabled, user, signOut } = useSupabaseAuth();

  return (
    <>
      <PageHeader
        copy="מצב מערכת, ארבל, Supabase ואיפוס נתוני הדגמה."
        kicker="Settings"
        title="הגדרות"
      />

      <section className="content-grid">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">סטטוס</h3>
            <Settings size={18} aria-hidden="true" />
          </div>
          <div className="panel-body list-stack">
            <div className="list-row">
              <span>מצב נתונים</span>
              <span className="tag-pill" data-tone="cyan">
                {mode === "cloud" ? "Supabase Cloud" : "Local Phase 1"}
              </span>
            </div>
            {enabled ? (
              <div className="list-row">
                <span>משתמשת</span>
                <span className="tag-pill" data-tone="jade">
                  {user?.email ?? "לא מחוברת"}
                </span>
              </div>
            ) : null}
            {loading ? (
              <div className="list-row">
                <span>סנכרון</span>
                <span className="tag-pill">טוען</span>
              </div>
            ) : null}
            {error ? (
              <div className="list-row">
                <span>שגיאה</span>
                <span className="tag-pill">{error}</span>
              </div>
            ) : null}
            <div className="list-row">
              <span>פריטים</span>
              <span className="tag-pill">{items.length}</span>
            </div>
            <div className="list-row">
              <span>לוחות</span>
              <span className="tag-pill" data-tone="jade">
                {boards.length}
              </span>
            </div>
            <div className="list-row">
              <span>פונט ראשי</span>
              <span className="tag-pill">Arbel</span>
            </div>
          </div>
        </div>

        <aside className="panel">
          <div className="panel-header">
            <h3 className="panel-title">נתוני הדגמה</h3>
          </div>
          <div className="panel-body form-grid">
            <button className="button button-secondary" onClick={resetDemoData} type="button">
              <RefreshCcw size={18} aria-hidden="true" />
              איפוס
            </button>
            {enabled && user ? (
              <button className="button button-ghost" onClick={signOut} type="button">
                יציאה
              </button>
            ) : null}
          </div>
        </aside>
      </section>
    </>
  );
}
