import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle, ChevronLeft, ChevronRight, FileText, Video, Lock } from "lucide-react";
import { Header } from "@/components/Layout";
import { PaymentDialog } from "@/components/PaymentDialog";
import { getCourse, flatLessons, toEmbedUrl } from "@/data/courses";
import { useStore, toggleComplete, saveNote, openPayment, ownedCourses, useCourse } from "@/lib/store";

export const Route = createFileRoute("/learn/$courseId/$lessonId")({
  staticData: { sitemap: false },
  loader: ({ params }) => {
    const c = getCourse(params.courseId);
    if (!c) throw notFound();
    const l = flatLessons(c).find((x) => x.lesson.id === params.lessonId);
    return { title: l ? `${l.lesson.title} · ${c.title}` : c.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Lesson"} — Havan Academy` },
      { name: "description", content: "Havan Academy lesson" },
      { property: "og:title", content: loaderData?.title ?? "Lesson" },
      { property: "og:description", content: "Havan Academy lesson" },
    ],
  }),
  component: LessonView,
});

function LessonView() {
  const { courseId, lessonId } = Route.useParams();
  const course = useCourse(courseId)!;
  const all = flatLessons(course);
  const idx = all.findIndex((x) => x.lesson.id === lessonId);
  const { completed, orders, overrides, notes, user, ready } = useStore();
  const [tab, setTab] = useState<"videos" | "resources" | "notes" | "quiz">("videos");
  const [note, setNote] = useState("");
  const cur = all[idx];
  useEffect(() => { if (cur) setNote(notes[cur.lesson.id] ?? ""); }, [cur?.lesson.id, notes]);
  if (!cur) return <div className="p-10 text-center text-sm text-muted-foreground">{ready ? "This lesson was not found." : "Loading…"}</div>;
  const { lesson } = cur;
  const prev = all[idx - 1], next = all[idx + 1];
  const owned = ownedCourses(orders).includes(courseId);
  const videoUrl = overrides.videos[lesson.id] ?? lesson.videoUrl;
  const pdfUrl = overrides.pdfs[lesson.id] ?? lesson.pdfUrl;
  const done = completed.includes(lesson.id);
  const pct = Math.round((all.filter((x) => completed.includes(x.lesson.id)).length / all.length) * 100);
  const tabs = [["videos", "Videos"], ["resources", "Notes"], ["notes", "My Notes"], ["quiz", "Quiz"]] as const;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PaymentDialog />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 lg:border-r">
          <div className="bg-card px-4 py-2 text-center font-display text-lg text-primary sm:text-2xl">Havan Academy Freshman Tutorial</div>
          <div className="aspect-video bg-foreground">
            {!owned ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center text-background/80">
                <Lock className="h-10 w-10" />
                <p className="text-sm">{course.status === "upcoming" ? "This course is coming soon." : "Buy this subject or the package to unlock lessons."}</p>
                {course.status === "available" && <button onClick={() => openPayment(`course:${courseId}`)} className="btn-accent">{user ? "Buy this subject" : "Log in to buy"}</button>}
              </div>
            ) : videoUrl ? (
              /\.(mp4|webm)(\?|$)/i.test(videoUrl) ? (
                <video src={videoUrl} controls playsInline className="h-full w-full" />
              ) : (
                <iframe src={toEmbedUrl(videoUrl)} title={lesson.title} className="h-full w-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
              )
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-background/70">
                <Video className="h-10 w-10" />
                <p className="mt-2 text-sm">Lecture video is scheduled for upload. Check back soon.</p>
              </div>
            )}
          </div>
          <div className="hidden px-4 py-4 lg:block">
            <h1 className="font-display text-lg font-bold text-primary">{course.title}</h1>
            <p className="text-sm text-muted-foreground">Lecture {idx + 1} of {all.length} · {lesson.title}</p>
            <Controls />
          </div>
        </div>

        <div className="min-w-0">
          <div className="sticky top-0 z-10 grid grid-cols-4 border-b bg-background">
            {tabs.map(([k, label]) => (
              <button key={k} onClick={() => setTab(k)} className={`-mb-px border-b-2 py-3 text-sm font-semibold ${tab === k ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>{label}</button>
            ))}
          </div>
          {tab === "videos" && (
            <ul>
              {all.map((x, i) => {
                const active = x.lesson.id === lessonId;
                const c = completed.includes(x.lesson.id);
                return (
                  <li key={x.lesson.id}>
                    <Link to="/learn/$courseId/$lessonId" params={{ courseId, lessonId: x.lesson.id }} className={`grid grid-cols-[2.5rem_minmax(0,1fr)] border-b px-4 py-4 hover:bg-muted ${active ? "bg-primary/10" : ""}`}>
                      <span className="text-sm text-muted-foreground">{i + 1}</span>
                      <span className="min-w-0">
                        <span className="block font-semibold">{x.lesson.title}</span>
                        <span className="text-sm text-muted-foreground">{c ? "Completed" : active ? `Progress: ${pct}%` : "Not started"}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {tab === "resources" && (
            <ul>
              {all.map((x) => {
                const url = overrides.pdfs[x.lesson.id] ?? x.lesson.pdfUrl;
                const name = x.lesson.title.replace(/^(.*?)\s+—\s+(Part \d+).*$/, "$1 — $2");
                return (
                  <li key={x.lesson.id} className={`flex items-center gap-3 border-b px-4 py-4 ${x.lesson.id === lessonId ? "bg-primary/10" : ""}`}>
                    <FileText className="h-5 w-5 shrink-0 text-accent" />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-semibold">{name} Notes</p>
                      <p className="text-muted-foreground">{!owned ? "Unlocks after purchase." : url ? "PDF notes" : "Coming soon"}</p>
                    </div>
                    {owned && url && <a href={url} target="_blank" rel="noreferrer" className="btn-outline">Open</a>}
                  </li>
                );
              })}
            </ul>
          )}
          {tab === "notes" && (
            <div className="p-4">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={6} placeholder="Write your own notes for this lesson…" className="input" />
              <button onClick={() => saveNote(lesson.id, note)} className="btn-primary mt-2">Save note</button>
            </div>
          )}
          {tab === "quiz" && <p className="p-6 text-center text-sm text-muted-foreground">Quiz for this lesson will be added soon.</p>}
          <div className="px-4 py-4 lg:hidden">
            <h1 className="font-display text-lg font-bold text-primary">{course.title}</h1>
            <p className="text-sm text-muted-foreground">Lecture {idx + 1} of {all.length} · {lesson.title}</p>
            <Controls />
          </div>
        </div>
      </div>
    </div>
  );

  function Controls() {
    return (
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button disabled={!owned} onClick={() => toggleComplete(lesson.id, lesson.title)} className={done ? "btn-outline" : "btn-primary"}>
          {done ? <><CheckCircle2 className="mr-1 h-4 w-4" /> Completed</> : "Mark as complete"}
        </button>
        <div className="ml-auto flex gap-2">
          {prev && <Link to="/learn/$courseId/$lessonId" params={{ courseId, lessonId: prev.lesson.id }} className="btn-outline"><ChevronLeft className="h-4 w-4" /> Prev</Link>}
          {next && <Link to="/learn/$courseId/$lessonId" params={{ courseId, lessonId: next.lesson.id }} className="btn-primary">Next <ChevronRight className="h-4 w-4" /></Link>}
        </div>
      </div>
    );
  }
}
