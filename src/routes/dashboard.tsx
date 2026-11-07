import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, CheckCircle2, LockKeyhole, Play } from "lucide-react";
import { Page, CourseCard, PackageCard } from "@/components/Layout";
import { DashboardShell } from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import { COVERS } from "@/data/covers";
import { COURSES, flatLessons, formatETB } from "@/data/courses";
import { PACKAGES, SIMULATION_URL } from "@/data/site";
import { useStore, ownedCourses, type OrderStatus } from "@/lib/store";

export const Route = createFileRoute("/dashboard")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "My Dashboard — Havan Academy" },
      { name: "description", content: "Your courses, packages, exams and order history." },
      { property: "og:title", content: "My Dashboard — Havan Academy" },
      { property: "og:description", content: "Your courses, packages, exams and order history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const TABS = ["My Courses", "My Packages", "History"] as const;
const BADGE: Record<OrderStatus, string> = {
  pending: "bg-accent/20 text-accent-foreground",
  approved: "bg-primary/15 text-primary",
  rejected: "bg-destructive/15 text-destructive",
};
const LABEL: Record<OrderStatus, string> = { pending: "Pending verification", approved: "Approved", rejected: "Rejected" };

function Dashboard() {
  const { user, orders, completed, activity } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>("My Courses");
  const owned = ownedCourses(orders);
  const mine = COURSES.filter((c) => owned.includes(c.id));
  const pendingIds = new Set(orders.filter((o) => o.status === "pending").flatMap((o) => o.courseIds));
  const pending = COURSES.filter((c) => pendingIds.has(c.id) && !owned.includes(c.id));
  const others = COURSES.filter((c) => !owned.includes(c.id) && !pendingIds.has(c.id));
  const pkgOrders = orders.filter((o) => o.item.startsWith("pkg:"));
  const otherPkgs = PACKAGES.filter((p) => !pkgOrders.some((o) => o.item === `pkg:${p.id}` && o.status !== "rejected"));

  if (!user)
    return (
      <Page>
        <div className="py-20 text-center">
          <p>Please sign in to view your dashboard.</p>
          <Link to="/login" className="btn-primary mt-4">Sign In</Link>
        </div>
      </Page>
    );
  return (
    <DashboardShell name={user.name} tab={tab} onTab={setTab}>
      <div>
        <h1 className="font-display text-2xl font-bold">Welcome, {user.name}</h1>
        <div className="mt-6 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Dashboard sections">
          {TABS.map((t) => (
            <Button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} variant={tab === t ? "default" : "outline"} className="h-11 px-5">{t}</Button>
          ))}
        </div>

        {tab === "My Courses" && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {mine.map((c) => {
              const all = flatLessons(c);
              const d = all.filter((x) => completed.includes(x.lesson.id)).length;
               const next = all.find((x) => !completed.includes(x.lesson.id)) ?? all[0];
               const pct = all.length ? Math.round((d / all.length) * 100) : 0;
              return (
                 <article key={c.id} className="flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card shadow-sm">
                   <Link to="/courses/$courseId" params={{ courseId: c.id }} aria-label={`${c.title} details`}><img src={COVERS[c.id]} alt={c.title} className="aspect-video w-full object-cover" /></Link>
                   <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary"><BookOpen className="h-4 w-4" /> Video course</div>
                   <div className="flex flex-1 flex-col p-4">
                     <div className="flex items-center justify-between gap-2 text-xs"><span className="text-muted-foreground">{c.category}</span><span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 font-semibold text-primary"><CheckCircle2 className="h-3 w-3" />{pct === 100 ? "Completed" : "Active"}</span></div>
                     <h2 className="mt-3 min-h-12 font-display text-base font-semibold">{c.title}</h2>
                     <p className="mt-2 text-xs text-muted-foreground">{d}/{all.length} lessons completed</p>
                     <div className="mt-2 flex items-center gap-3"><progress aria-label={`${c.title} progress`} value={pct} max={100} className="dashboard-progress h-1.5 w-full" /><span className="text-xs text-muted-foreground">{pct}%</span></div>
                     <div className="mt-auto flex gap-2 pt-5">
                       <Button asChild variant="outline" className="flex-1"><Link to="/courses/$courseId" params={{ courseId: c.id }}>Details</Link></Button>
                       {next && <Button asChild className="flex-[2] px-2 text-xs"><Link to="/learn/$courseId/$lessonId" params={{ courseId: c.id, lessonId: next.lesson.id }}><Play />Continue learning</Link></Button>}
                     </div>
                   </div>
                 </article>
              );
            })}
            {pending.map((c) => (
              <div key={c.id} className="overflow-hidden rounded-lg border bg-card shadow-sm">
                <img src={COVERS[c.id]} alt={c.title} className="aspect-video w-full object-cover" />
                <div className="p-4"><p className="font-semibold">{c.title}</p>
                <span className={`mt-3 inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs font-semibold ${BADGE.pending}`}><LockKeyhole className="h-3 w-3" />Pending verification</span>
                <Button asChild variant="outline" className="mt-4 w-full"><Link to="/courses/$courseId" params={{ courseId: c.id }}>Details</Link></Button></div>
              </div>
            ))}
          </div>
        )}

        {tab === "My Courses" && others.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-bold">{mine.length || pending.length ? "More courses" : "Our courses"}</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {others.map((c) => <CourseCard key={c.id} course={c} />)}
            </div>
          </section>
        )}

        {tab === "My Packages" && (
          <div className="mt-5 space-y-3">

            {pkgOrders.map((o) => {
              const p = PACKAGES.find((x) => `pkg:${x.id}` === o.item);
              return (
                <div key={o.id} className="rounded-xl border bg-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{o.label}</p>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE[o.status]}`}>{LABEL[o.status]}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">Includes: {p?.features.join(", ")}</p>
                </div>
              );
            })}
          </div>
        )}

        {tab === "My Packages" && otherPkgs.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-bold">{pkgOrders.length ? "More packages" : "Our packages"}</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {otherPkgs.map((p) => <PackageCard key={p.id} pkg={p} />)}
            </div>
          </section>
        )}

        {tab === "History" && (
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <section>
              <h2 className="mb-2 font-semibold">Orders</h2>
              <ul className="space-y-2">
                {orders.length === 0 && <li className="text-sm text-muted-foreground">No orders yet.</li>}
                {orders.map((o) => (
                  <li key={o.id} className="rounded-xl border bg-card p-3 text-sm">
                    <div className="flex justify-between gap-2"><b>{o.label}</b><span className={`rounded-full px-2 text-xs font-semibold ${BADGE[o.status]}`}>{LABEL[o.status]}</span></div>
                    <p className="text-xs text-muted-foreground">{formatETB(o.amount)} · {o.method} · ref {o.ref} · {new Date(o.at).toLocaleDateString()}</p>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="mb-2 font-semibold">Recent Activity</h2>
              <ul className="space-y-2 rounded-xl border bg-card p-4 text-sm">
                {activity.length === 0 && <li className="text-muted-foreground">No activity yet.</li>}
                {activity.map((a, i) => (
                  <li key={i} className="border-b pb-2 last:border-0">
                    {a.text}
                    <span className="block text-xs text-muted-foreground">{new Date(a.at).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
