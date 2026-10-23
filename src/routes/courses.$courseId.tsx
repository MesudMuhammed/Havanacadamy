import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { FileText, PlayCircle, CheckCircle2, Check, ChevronDown, Lock } from "lucide-react";
import { Page } from "@/components/Layout";
import { getCourse, flatLessons, formatETB } from "@/data/courses";
import { COURSE_DETAIL } from "@/data/course-details";
import { useStore, openPayment, ownedCourses , useCourse } from "@/lib/store";

export const Route = createFileRoute("/courses/$courseId")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    const c = getCourse(params.courseId);
    if (!c) throw notFound();
    return { title: c.title, summary: c.summary };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Course"} — Havan Academy` },
      { name: "description", content: loaderData?.summary ?? "Course details" },
      { property: "og:title", content: loaderData?.title ?? "Course" },
      { property: "og:description", content: loaderData?.summary ?? "Course details" },
    ],
  }),
  component: CourseDetail,
});

function CourseDetail() {
  const { courseId } = Route.useParams();
  const course = useCourse(courseId)!;
  const { orders, completed, overrides } = useStore();
  const pending = orders.some((o) => o.status === "pending" && o.courseIds.includes(course.id));
  const up = course.status === "upcoming";
  const all = flatLessons(course);
  const first = all[0]!.lesson.id;
  const isEnrolled = ownedCourses(orders).includes(course.id);
  const next = all.find((x) => !completed.includes(x.lesson.id))?.lesson.id ?? first;
  const done = all.filter((x) => completed.includes(x.lesson.id)).length;

  return (
    <Page>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">{course.category}</span>
          <h1 className="mt-3 font-display text-3xl font-bold">{course.title}</h1>
          <p className="mt-2 max-w-2xl opacity-90">{course.summary}</p>
          <p className="mt-2 text-sm opacity-80">{course.instructor} · {all.length} lessons</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span className="text-2xl font-bold">{up ? "Upcoming" : formatETB(overrides.prices[course.id] ?? course.priceETB)}</span>
            {isEnrolled ? (
              <Link to="/learn/$courseId/$lessonId" params={{ courseId, lessonId: next }} className="btn-accent px-6 py-3">
                Continue Learning ({done}/{all.length})
              </Link>
            ) : (
              up ? (
              <span className="rounded-md bg-primary-foreground/15 px-4 py-2 text-sm">Materials are being prepared</span>
            ) : pending ? (
              <span className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">Payment pending verification</span>
            ) : (
              <button onClick={() => openPayment(`course:${course.id}`)} className="btn-accent px-6 py-3">Buy this subject</button>
            )
            )}
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h2 className="font-display text-2xl font-bold">Description</h2>
        <div className="mt-3 space-y-3">
          {(COURSE_DETAIL[course.id]?.description ?? [course.summary]).map((t) => <p key={t}>{t}</p>)}
        </div>
        {COURSE_DETAIL[course.id] && (
          <>
            <h2 className="mt-8 font-display text-2xl font-bold">What You Will Learn ?</h2>
            <ul className="mt-3 space-y-2">
              {COURSE_DETAIL[course.id]!.learn.map((t) => <li key={t} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" /> {t}</li>)}
            </ul>
          </>
        )}
        <h2 className="mt-10 font-display text-2xl font-bold">Course Content</h2>
        <div className="mt-5 space-y-6">
          {course.subjects.map((s) => (
            <div key={s.id}>
              {course.subjects.length > 1 && <h3 className="mb-3 font-semibold text-primary">{s.title}</h3>}
              <div className="overflow-hidden rounded-lg border bg-card">
                {s.chapters.map((ch) => (
                  <details key={ch.id} className="group border-b last:border-0">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-medium hover:bg-muted [&::-webkit-details-marker]:hidden">
                      <span>{ch.title}</span>
                      <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>
                    <ul className="border-t bg-background">
                      {ch.lessons.map((l) => (
                        <li key={l.id} className="border-b last:border-0">
                          <Link to="/learn/$courseId/$lessonId" params={{ courseId, lessonId: l.id }} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-muted">
                            {completed.includes(l.id) ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> : <PlayCircle className="h-4 w-4 shrink-0 text-muted-foreground" />}
                            <span className="flex-1">{l.title}</span>
                            {!isEnrolled && <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />}
                          </Link>
                        </li>
                      ))}
                      {ch.lessons.map((l) => (
                        <li key={`n${l.id}`} className="flex items-center gap-3 border-b px-5 py-3 text-sm text-muted-foreground last:border-0">
                          <FileText className="h-4 w-4 shrink-0 text-accent" />
                          <span className="flex-1">{l.title} Notes</span>
                          {!isEnrolled && <Lock className="h-4 w-4 shrink-0" />}
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}
