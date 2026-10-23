import { useEffect, useState } from "react";
import { FileText, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatETB } from "@/data/courses";
import { proofUrl, type Order } from "@/lib/store";

type Profile = { id: string; full_name: string; email: string; phone: string; created_at: string };

/** Opens a student's uploaded payment document (signed link, admin-only by storage rules). */
export function ProofButton({ path }: { path: string }) {
  const [url, setUrl] = useState<string>();
  const [busy, setBusy] = useState(false);
  if (!path) return <span className="text-xs text-muted-foreground">No document</span>;
  const isImg = /\.(png|jpe?g|webp|gif)$/i.test(path);
  return (
    <div className="mt-2">
      {!url ? (
        <button disabled={busy} onClick={async () => { setBusy(true); setUrl(await proofUrl(path)); setBusy(false); }} className="btn-outline inline-flex items-center gap-1">
          <FileText className="h-4 w-4" /> {busy ? "Loading…" : "View document"}
        </button>
      ) : (
        <div className="space-y-2">
          {isImg && <img src={url} alt="Uploaded payment document" className="max-h-80 rounded-lg border" />}
          <a href={url} target="_blank" rel="noreferrer" className="btn-outline inline-flex items-center gap-1"><FileText className="h-4 w-4" /> Open full document</a>
        </div>
      )}
    </div>
  );
}

const Row = ({ k, v }: { k: string; v?: string | undefined }) => (
  <div className="flex gap-2 text-sm"><span className="w-32 shrink-0 text-muted-foreground">{k}</span><span className="min-w-0 break-words font-medium">{v || "—"}</span></div>
);

export function OrderDetails({ o }: { o: Order }) {
  return (
    <div className="space-y-1">
      <Row k="Item" v={o.label} />
      <Row k="Amount" v={formatETB(o.amount)} />
      <Row k="Payment method" v={o.method} />
      <Row k="Reference no." v={o.ref} />
      <Row k="University" v={o.university} />
      <Row k="Program" v={o.program} />
      <Row k="Submitted" v={new Date(o.at).toLocaleString()} />
      <Row k="Status" v={o.status} />
      <ProofButton path={o.file} />
    </div>
  );
}

export function AdminStudents({ orders }: { orders: Order[] }) {
  const [list, setList] = useState<Profile[] | null>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    supabase.from("profiles").select("*").order("created_at", { ascending: false }).then(({ data }) => setList(data ?? []));
  }, []);
  if (!list) return <p className="mt-5 text-sm text-muted-foreground">Loading students…</p>;
  const f = q.toLowerCase();
  const shown = list.filter((p) => [p.full_name, p.email, p.phone].some((x) => x.toLowerCase().includes(f)));
  return (
    <div className="mt-5 space-y-3">
      <label className="relative block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or phone" className="input pl-9" />
      </label>
      <p className="text-xs text-muted-foreground">{shown.length} of {list.length} students</p>
      {shown.map((p) => {
        const mine = orders.filter((o) => o.userId === p.id);
        return (
          <details key={p.id} className="group rounded-xl border bg-card">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 p-4 [&::-webkit-details-marker]:hidden">
              <span><b>{p.full_name || "(no name)"}</b> <span className="text-sm text-muted-foreground">· {p.email}</span></span>
              <span className="text-xs text-muted-foreground">{mine.length} purchase{mine.length === 1 ? "" : "s"}</span>
            </summary>
            <div className="space-y-4 border-t p-4">
              <div className="space-y-1">
                <h3 className="mb-1 text-sm font-semibold text-primary">Signup details</h3>
                <Row k="Full name" v={p.full_name} />
                <Row k="Email" v={p.email} />
                <Row k="Phone" v={p.phone} />
                <Row k="Joined" v={new Date(p.created_at).toLocaleString()} />
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold text-primary">Purchases</h3>
                {mine.length === 0 && <p className="text-sm text-muted-foreground">No purchases yet.</p>}
                <div className="space-y-3">{mine.map((o) => <div key={o.id} className="rounded-lg border bg-background p-3"><OrderDetails o={o} /></div>)}</div>
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );
}
