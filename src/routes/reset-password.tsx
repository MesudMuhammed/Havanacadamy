import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Page } from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Reset Password — Havan Academy" },
      { name: "description", content: "Set a new password for your Havan Academy account." },
      { property: "og:title", content: "Reset Password — Havan Academy" },
      { property: "og:description", content: "Set a new password for your Havan Academy account." },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const [valid, setValid] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const url = window.location.href;
    if (url.includes("type=recovery") || url.includes("code=")) setValid(true);
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) setValid(true);
    });
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
        if (error) setValid(false);
      });
    }
    const t = setTimeout(async () => {
      const { data } = await supabase.auth.getSession();
      setValid((v) => (v === true || data.session ? true : false));
    }, 2500);
    return () => {
      sub.subscription.unsubscribe();
      clearTimeout(t);
    };
  }, []);

  return (
    <Page>
      <div className="mx-auto max-w-md px-4 py-14">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (password !== confirm) return setMsg("Passwords do not match.");
            setBusy(true);
            setMsg("");
            // Recovery sessions are exempt from the current-password requirement.
            const { error } = await supabase.auth.updateUser({ password });
            setBusy(false);
            if (error) return setMsg(error.message);
            setDone(true);
            setMsg("Password updated! You can now sign in with your new password.");
          }}
          className="space-y-4 rounded-xl border bg-card p-6 shadow-sm"
        >
          <h1 className="font-display text-2xl font-bold">Set a new password</h1>
          {valid === false && (
            <p className="text-sm font-medium text-primary">
              This link isn't valid or has expired. Request a new one below.
            </p>
          )}
          {valid !== false && (
            <>
              <input
                required
                type="password"
                minLength={6}
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
              />
              <input
                required
                type="password"
                minLength={6}
                placeholder="Confirm new password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="input"
              />
            </>
          )}
          {msg && <p className="text-sm font-medium text-primary">{msg}</p>}
          {done ? (
            <Link to="/login" className="btn-primary block w-full py-2.5 text-center">
              Sign In
            </Link>
          ) : valid !== false ? (
            <button disabled={busy} className="btn-primary w-full py-2.5">
              {busy ? "Please wait…" : "Update password"}
            </button>
          ) : (
            <Link to="/forgot-password" className="btn-primary block w-full py-2.5 text-center">
              Request new link
            </Link>
          )}
        </form>
      </div>
    </Page>
  );
}
