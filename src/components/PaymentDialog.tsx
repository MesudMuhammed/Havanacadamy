import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { X, Clock } from "lucide-react";
import { COURSES, formatETB } from "@/data/courses";
import { PACKAGES, PAY_ACCOUNTS, UNIVERSITIES } from "@/data/site";
import { closePayment, placeOrder, placeFreeOrder, usePayment, useStore, orderBlocker, itemPrice } from "@/lib/store";

export function PaymentDialog() {
  const { open, item } = usePayment();
  const { user, orders, overrides } = useStore();
  const [sel, setSel] = useState("");
  const [method, setMethod] = useState("Telebirr");
  const [ref, setRef] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [uni, setUni] = useState("");
  const [program, setProgram] = useState("");

  useEffect(() => {
    if (open) {
      setSel(item ?? "");
      setRef("");
      setFile(null);
      setDone(false);
      setErr("");
    }
  }, [open, item]);

  if (!open) return null;
  const pkgs = PACKAGES.filter((p) => p.status === "available");
  const courses = COURSES.filter((c) => c.status === "available");
  const pkg = pkgs.find((p) => `pkg:${p.id}` === sel);
  const crs = courses.find((c) => `course:${c.id}` === sel);
  const label = pkg?.title ?? crs?.title ?? "";
  const id = pkg?.id ?? crs?.id;
  const price = id ? itemPrice(overrides, id, pkg?.priceETB ?? crs?.priceETB ?? 0) : undefined;
  const free = price === 0;
  const acct = PAY_ACCOUNTS.find((a) => a.method === method)!;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 sm:items-center" onClick={closePayment}>
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-card p-5 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Submit Payment Proof</h2>
          <button onClick={closePayment} aria-label="Close"><X /></button>
        </div>

        {!user ? (
          <div className="py-8 text-center">
            <p className="text-sm text-muted-foreground">Log in to submit your payment proof.</p>
            <div className="mt-4 flex justify-center gap-2" onClick={closePayment}>
              <Link to="/login" className="btn-primary">Login</Link>
              <Link to="/register" className="btn-accent">Register</Link>
            </div>
          </div>
        ) : done ? (
          <div className="py-8 text-center">
            <Clock className="mx-auto h-12 w-12 text-accent" />
            <p className="mt-3 font-semibold">Order received — Pending verification</p>
            <p className="mt-1 text-sm text-muted-foreground">
              We will check your payment for {label}. Access opens after it is approved.
            </p>
            <Link to="/dashboard" onClick={closePayment} className="btn-primary mt-4">View my orders</Link>
          </div>
        ) : (
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const ids = pkg ? pkg.courseIds : crs ? [crs.id] : [];
              if (free) {
                const b = orderBlocker(orders, ids, `FREE-${Date.now()}`);
                if (b) return setErr(b);
                placeFreeOrder({ item: sel, label, amount: 0, method: "Free", ref: `FREE-${Date.now()}`, courseIds: ids, university: uni, program });
                setDone(true);
                return;
              }
              const b = orderBlocker(orders, ids, ref);
              if (b) return setErr(b);
              if (!file) return setErr("Please attach the payment screenshot.");
              placeOrder({ item: sel, label, amount: price ?? 0, method, ref: ref.trim(), courseIds: ids, university: uni, program }, file);
              setDone(true);
            }}
          >
            <label className="block text-sm font-medium">Course or package
              <select required value={sel} onChange={(e) => setSel(e.target.value)} className="input mt-1">
                <option value="">Select…</option>
                <optgroup label="Packages">
                  {pkgs.map((p) => <option key={p.id} value={`pkg:${p.id}`}>{p.title}</option>)}
                </optgroup>
                <optgroup label="Subjects">
                  {courses.map((c) => <option key={c.id} value={`course:${c.id}`}>{c.title}</option>)}
                </optgroup>
              </select>
            </label>
            <label className="block text-sm font-medium">University *
              <select required value={uni} onChange={(e) => setUni(e.target.value)} className="input mt-1">
                <option value="">Select your university</option>
                {UNIVERSITIES.map((u) => <option key={u}>{u}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">Program (optional)
              <select value={program} onChange={(e) => setProgram(e.target.value)} className="input mt-1">
                <option value="">Not set</option>
                {["Natural", "Social", "Not placed yet"].map((u) => <option key={u}>{u}</option>)}
              </select>
            </label>
            {pkg && <p className="text-xs text-muted-foreground">Includes: {pkg.features.join(", ")}</p>}
            {price !== undefined && <p className="text-sm">Amount to pay: <b className="text-primary">{free ? "Free" : formatETB(price)}</b></p>}
            {!free && (
              <>
                <div className="flex gap-2">
                  {PAY_ACCOUNTS.map((a) => (
                    <button type="button" key={a.method} onClick={() => setMethod(a.method)} className={`flex-1 rounded-md border py-2 text-sm font-semibold ${method === a.method ? "border-primary bg-primary text-primary-foreground" : ""}`}>{a.method}</button>
                  ))}
                </div>
                <div className="rounded-xl bg-muted p-4 text-sm">
                  <p className="font-semibold text-primary">Send payment to</p>
                  <p className="mt-1">{acct.label}: <b>{acct.number}</b></p>
                  <p>Account name: <b>{acct.name}</b></p>
                  <p className="mt-1 text-xs text-muted-foreground">Then enter the transaction reference and attach the screenshot below.</p>
                </div>
                <label className="block text-sm font-medium">Transaction Reference ID
                  <input required value={ref} onChange={(e) => { setRef(e.target.value); setErr(""); }} placeholder="e.g. CHK7XXXXXX" className="input mt-1" />
                </label>
                <label className="block text-sm font-medium">Payment screenshot
                  <input required type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="input mt-1" />
                </label>
              </>
            )}
            {free && <p className="rounded-xl bg-muted p-4 text-sm">This {pkg ? "package" : "course"} is free right now. Submit your request and access opens once an admin approves it.</p>}
            {err && <p className="text-sm font-medium text-destructive">{err}</p>}
            <button className="btn-accent w-full py-2.5">{free ? "Request free access" : "Submit for verification"}</button>
          </form>
        )}
      </div>
    </div>
  );
}
