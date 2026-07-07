"use client";

import { FormEvent, useState } from "react";
import { Lock, Mail, Sparkles } from "lucide-react";
import { useSupabaseAuth } from "@/lib/supabase/use-supabase-auth";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { enabled, loading, session, signInWithEmail } = useSupabaseAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (!enabled) {
    return children;
  }

  if (loading) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <Sparkles size={24} aria-hidden="true" />
          <h1>JoyNet נטען</h1>
          <p>בודקת חיבור פרטי.</p>
        </div>
      </div>
    );
  }

  if (session) {
    return children;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSending(true);

    try {
      await signInWithEmail(email);
      setMessage("שלחתי לינק כניסה לאימייל. פתחי אותו ואז חזרי ל-JoyNet.");
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : "לא הצלחתי לשלוח לינק.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="auth-screen">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand-sigil">
          <Lock size={22} aria-hidden="true" />
        </div>
        <p className="page-kicker">Private JoyNet</p>
        <h1>כניסה למוח הפרטי</h1>
        <p>הזיכרונות נשמרים בענן הפרטי שלך ומסתנכרנים בין מחשב ומובייל.</p>

        <div className="quick-form" style={{ maxWidth: "100%" }}>
          <input
            className="input"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="האימייל שלך"
            required
            type="email"
            value={email}
          />
          <button className="button button-primary" disabled={sending} type="submit">
            <Mail size={17} aria-hidden="true" />
            שליחה
          </button>
        </div>

        {message ? <span className="tag-pill" data-tone="jade">{message}</span> : null}
        {error ? <span className="tag-pill">{error}</span> : null}
      </form>
    </div>
  );
}
