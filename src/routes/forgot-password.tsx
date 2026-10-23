import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Page } from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Forgot Password — Havan Academy" },
      { name: "description", content: "Reset your Havan Academy account password." },
      { property: "og:title", content: "Forgot Password — Havan Academy" },
      { property: "og:description", content: "Reset your Havan Academy account password." },
    ],
  }),
  component: ForgotPassword,
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <Page>
      <div className="mx-auto max-w-md px-4 py-14">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMsg("");
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
              redirectTo: `${window.location.origin}/reset-password`,
            });
            setBusy(false);
            if (error) return setMsg(error.message);
            setMsg("Check your email — we sent you a link to set a new password.");
          }}
          className="space-y-4 rounded-xl border bg-card p-6 shadow-sm"
        >
          <h1 className="font-display text-2xl font-bold">Forgot password</h1>
          <p className="text-sm text-muted-foreground">
            Enter your email and we'll send you a link to set a new password.
          </p>
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
          />
          {msg && <p className="text-sm font-medium text-primary">{msg}</p>}
          <button disabled={busy} className="btn-primary w-full py-2.5">
            {busy ? "Please wait…" : "Send reset link"}
          </button>
          <p className="text-center text-sm text-muted-foreground">
            Remembered it?{" "}
            <Link to="/login" className="font-semibold text-primary">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </Page>
  );
}
