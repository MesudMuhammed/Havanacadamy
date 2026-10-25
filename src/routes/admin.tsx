import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Page } from "@/components/Layout";
import { COURSES, flatLessons, formatETB } from "@/data/courses";
import { PACKAGES } from "@/data/site";
import { useStore, setOrderStatus, setOverride, addChapter, updateChapter, deleteChapter, addLesson, updateLesson, deleteLesson, uploadCourseFile, useFileUrl } from "@/lib/store";
import { AdminStudents, OrderDetails } from "@/components/AdminStudents";

export const Route = createFileRoute("/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Admin — Havan Academy" },
      { name: "description", content: "Review orders, edit prices and attach lesson videos and notes." },
      { property: "og:title", content: "Admin — Havan Academy" },
      { property: "og:description", content: "Havan Academy admin tools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

const TABS = ["Orders", "Students", "Prices", "Chapters", "Videos & Notes"] as const;

function Admin() {
  const s = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Orders");
  const avail = COURSES.filter((c) => c.status === "available");
  const [cid, setCid] = useState(avail[0]!.id);

  if (!s.ready)
    return (
      <Page>
        <div className="py-20 text-center text-sm text-muted-foreground">Checking admin access…</div>
      </Page>
    );

  if (!s.admin)
    return (
      <Page>
        <div className="mx-auto max-w-sm px-4 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Admin</h1>
          <p className="mt-3 text-sm text-muted-foreground">This area is for admins only. Sign in with an admin account to review orders and edit course content.</p>
          <a href="/login?redirect=/admin" className="btn-primary mt-4 inline-block w-full">Sign in</a>
        </div>
      </Page>
    );

  const course = COURSES.find((c) => c.id === cid)!;
  return (
    <Page>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl font-bold">Admin</h1>
          <Link to="/" className="btn-outline">Exit admin</Link>
        </div>
        <p className="mt-2 rounded-md bg-accent/15 p-3 text-xs">Changes here are saved to the cloud and appear for every student immediately.</p>
        <div className="mt-5 flex gap-2 overflow-x-auto border-b">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>{t}</button>
          ))}
        </div>

        {tab === "Orders" && (
          <ul className="mt-5 space-y-3">
            {s.orders.length === 0 && <li className="text-sm text-muted-foreground">No orders yet.</li>}
            {s.orders.map((o) => (
              <li key={o.id} className="rounded-xl border bg-card p-4 text-sm">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <b>{o.buyer?.name || "Student"} <span className="font-normal text-muted-foreground">· {o.buyer?.email} · {o.buyer?.phone}</span></b>
                  <span className="text-xs font-semibold uppercase">{o.status}</span>
                </div>
                <OrderDetails o={o} />
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setOrderStatus(o.id, "approved")} disabled={o.status === "approved"} className="btn-primary disabled:opacity-50">Approve</button>
                  <button onClick={() => setOrderStatus(o.id, "rejected")} disabled={o.status === "rejected"} className="btn-outline disabled:opacity-50">Reject</button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {tab === "Students" && <AdminStudents orders={s.orders} />}

        {tab === "Prices" && (
          <div className="mt-5 space-y-2">
            <p className="text-xs text-muted-foreground">Tick <b>Free</b> to give a course or package away at no cost — students request access and you approve it in Orders. Untick to make it paid again.</p>
            {[...PACKAGES.filter((p) => p.status === "available").map((p) => ({ id: p.id, title: `${p.title} (package)`, base: p.priceETB })), ...avail.map((c) => ({ id: c.id, title: c.title, base: c.priceETB }))].map((x) => {
              const free = s.overrides.free[x.id] === 1;
              return (
                <div key={x.id} className="flex items-center gap-3 rounded-xl border bg-card p-3 text-sm">
                  <span className="flex-1">{x.title}</span>
                  <label className="flex items-center gap-1.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={free}
                      onChange={(e) => run(setOverride("free", x.id, e.target.checked ? "1" : ""))}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    Free
                  </label>
                  <input type="number" min={0} disabled={free} defaultValue={s.overrides.prices[x.id] ?? x.base} onBlur={(e) => setOverride("prices", x.id, e.target.value === String(x.base) ? "" : e.target.value)} className="input w-28 disabled:opacity-40" />
                  <span>{free ? <b className="text-primary">Free</b> : "ETB"}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === "Chapters" && <ChaptersEditor />}

        {tab === "Videos & Notes" && (
          <div className="mt-5">
            <select value={cid} onChange={(e) => setCid(e.target.value)} className="input">
              {avail.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <CourseNoteEditor courseId={course.id} title={course.title} value={s.overrides.pdfs[course.id]} />
            <p className="mt-4 text-xs text-muted-foreground">Paste an unlisted YouTube link for each video. Leave empty to clear.</p>
            <div className="mt-3 space-y-2">
              {flatLessons(course).map(({ lesson, chapter }) => (
                <div key={lesson.id} className="rounded-xl border bg-card p-3 text-sm">
                  <p className="font-medium">{lesson.title} <span className="text-xs text-muted-foreground">· {chapter.title}</span></p>
                  <div className="mt-2">
                    <input key={`v${lesson.id}`} defaultValue={s.overrides.videos[lesson.id] ?? lesson.videoUrl ?? ""} onBlur={(e) => setOverride("videos", lesson.id, e.target.value.trim())} placeholder="Video link" className="input" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Page>
  );
}

const run = (p: Promise<unknown>) => p.catch((e: Error) => alert(e.message));

function CourseNoteEditor({ courseId, title, value }: { courseId: string; title: string; value: string | undefined }) {
  const [busy, setBusy] = useState(false);
  const url = useFileUrl(value);
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try { await setOverride("pdfs", courseId, await uploadCourseFile(f)); }
    catch (e) { alert((e as Error).message); }
    finally { setBusy(false); }
  };
  return (
    <div className="mt-4 rounded-xl border-2 border-primary/30 bg-card p-4 text-sm">
      <p className="font-semibold">{title} Note</p>
      <p className="mt-1 text-xs text-muted-foreground">{value ? "A notes file is attached." : "No notes file yet."} Students see this as the course's only note.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className={`btn-primary cursor-pointer ${busy ? "opacity-50" : ""}`}>
          {busy ? "Uploading…" : value ? "Replace PDF" : "Upload PDF"}
          <input type="file" accept="application/pdf" className="hidden" disabled={busy} onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {value && url && <a href={url} target="_blank" rel="noreferrer" className="btn-outline">View</a>}
        {value && <button onClick={() => confirm("Remove this course note?") && run(setOverride("pdfs", courseId, ""))} className="btn-outline">Remove</button>}
      </div>
    </div>
  );
}

function ChaptersEditor() {
  const s = useStore();
  const avail = COURSES.filter((c) => c.status === "available");
  const [cid, setCid] = useState(avail[0]!.id);
  const [newCh, setNewCh] = useState("");
  const course = COURSES.find((c) => c.id === cid)!;
  const builtIn = course.subjects.flatMap((x) => x.chapters);
  const extra = s.chapters.filter((c) => c.course_id === cid);
  const t = s.overrides.titles;

  return (
    <div className="mt-5 space-y-4">
      <select value={cid} onChange={(e) => setCid(e.target.value)} className="input">
        {avail.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>
      <p className="text-xs text-muted-foreground">Edit a name and click outside the box to save. Leave a built-in name empty to restore the original.</p>

      {builtIn.map((ch) => (
        <div key={ch.id} className="rounded-xl border bg-card p-4">
          <input key={`t${ch.id}`} defaultValue={t[ch.id] ?? ch.title} onBlur={(e) => run(setOverride("titles", ch.id, e.target.value.trim() === ch.title ? "" : e.target.value.trim()))} className="input font-semibold" />
          <ul className="mt-3 space-y-2 pl-3">
            {ch.lessons.map((l) => (
              <li key={l.id}>
                <input key={`t${l.id}`} defaultValue={t[l.id] ?? l.title} onBlur={(e) => run(setOverride("titles", l.id, e.target.value.trim() === l.title ? "" : e.target.value.trim()))} className="input text-sm" />
              </li>
            ))}
          </ul>
        </div>
      ))}

      {extra.map((ch) => (
        <div key={ch.id} className="rounded-xl border-2 border-primary/30 bg-card p-4">
          <div className="flex gap-2">
            <input key={`t${ch.id}${ch.title}`} defaultValue={ch.title} onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== ch.title && run(updateChapter(ch.id, e.target.value.trim()))} className="input font-semibold" />
            <button onClick={() => confirm(`Delete "${ch.title}" and all its parts?`) && run(deleteChapter(ch.id))} className="btn-outline">Delete</button>
          </div>
          <ul className="mt-3 space-y-3 pl-3">
            {ch.lessons.map((l) => (
              <li key={l.id} className="space-y-2 rounded-lg border p-3">
                <div className="flex gap-2">
                  <input key={`t${l.id}${l.title}`} defaultValue={l.title} onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== l.title && run(updateLesson(l.id, { title: e.target.value.trim() }))} placeholder="Part name" className="input text-sm" />
                  <button onClick={() => confirm(`Delete "${l.title}"?`) && run(deleteLesson(l.id))} className="btn-outline">Delete</button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input key={`v${l.id}${l.video_url}`} defaultValue={l.video_url ?? ""} onBlur={(e) => e.target.value.trim() !== (l.video_url ?? "") && run(updateLesson(l.id, { video_url: e.target.value.trim() || null }))} placeholder="Video link" className="input text-sm" />
                  <input key={`p${l.id}${l.pdf_url}`} defaultValue={l.pdf_url ?? ""} onBlur={(e) => e.target.value.trim() !== (l.pdf_url ?? "") && run(updateLesson(l.id, { pdf_url: e.target.value.trim() || null }))} placeholder="PDF link" className="input text-sm" />
                </div>
              </li>
            ))}
            <li><AddPart chapterId={ch.id} /></li>
          </ul>
        </div>
      ))}

      <form onSubmit={(e) => { e.preventDefault(); if (newCh.trim()) run(addChapter(cid, newCh.trim()).then(() => setNewCh(""))); }} className="flex gap-2 rounded-xl border border-dashed p-4">
        <input value={newCh} onChange={(e) => setNewCh(e.target.value)} placeholder="New chapter name, e.g. Chapter 7: Waves" className="input" />
        <button className="btn-primary whitespace-nowrap">Add chapter</button>
      </form>
    </div>
  );
}

function AddPart({ chapterId }: { chapterId: string }) {
  const [title, setTitle] = useState("");
  const [video, setVideo] = useState("");
  const [pdf, setPdf] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; run(addLesson(chapterId, { title: title.trim(), description: "", video_url: video.trim() || null, pdf_url: pdf.trim() || null }).then(() => { setTitle(""); setVideo(""); setPdf(""); })); }} className="grid gap-2 rounded-lg border border-dashed p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New part name" className="input text-sm" />
      <input value={video} onChange={(e) => setVideo(e.target.value)} placeholder="Video link (optional)" className="input text-sm" />
      <input value={pdf} onChange={(e) => setPdf(e.target.value)} placeholder="PDF link (optional)" className="input text-sm" />
      <button className="btn-primary">Add part</button>
    </form>
  );
}
