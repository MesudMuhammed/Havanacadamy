import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Page } from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const reg = mode === "register";
  return (
    <Page>
      <div className="mx-auto max-w-md px-4 py-14">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMsg("");
            if (reg) {
              const cleanEmail = email.trim().toLowerCase();
              const full_name = name.trim();
              const cleanPhone = phone.trim();
              const { data, error } = await supabase.auth.signUp({
                email: cleanEmail, password,
                options: { emailRedirectTo: window.location.origin, data: { full_name, phone: cleanPhone } },
              });
              if (error) { setBusy(false); return setMsg(error.message); }
              if (data.session && data.user) {
                await supabase.from("profiles").upsert({ id: data.user.id, full_name, email: cleanEmail, phone: cleanPhone });
              }
              setBusy(false);
              if (!data.session) return setMsg("Account created and saved! Check your email and click the confirmation link, then sign in.");
              nav({ to: "/dashboard" });
            } else {
              const { error } = await supabase.auth.signInWithPassword({ email, password });
              setBusy(false);
              if (error) return setMsg(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
              const back = new URLSearchParams(window.location.search).get("redirect");
              if (back === "/admin") nav({ to: "/admin" });
              else nav({ to: "/dashboard" });
            }
          }}
          className="space-y-4 rounded-xl border bg-card p-6 shadow-sm"
        >
          <h1 className="font-display text-2xl font-bold">{reg ? "Create your account" : "Sign In"}</h1>
          {reg && <input required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="input" />}
          {reg && <input required type="tel" placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" />}
          <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          <input required type="password" minLength={6} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
          {msg && <p className="text-sm font-medium text-primary">{msg}</p>}
          <button disabled={busy} className="btn-primary w-full py-2.5">{busy ? "Please wait…" : reg ? "Register" : "Sign In"}</button>
          {!reg && <Link to="/forgot-password" className="text-center text-sm font-semibold text-primary">Forgot password?</Link>}
          <p className="text-center text-sm text-muted-foreground">
            {reg ? "Already have an account? " : "New here? "}
            <Link to={reg ? "/login" : "/register"} className="font-semibold text-primary">{reg ? "Sign In" : "Register"}</Link>
          </p>
        </form>
      </div>
    </Page>
  );
}
