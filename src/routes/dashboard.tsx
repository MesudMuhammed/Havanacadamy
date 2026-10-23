import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Page } from "@/components/Layout";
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

const TABS = ["My Courses", "My Exams", "My Packages", "History"] as const;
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
  const pkgOrders = orders.filter((o) => o.item.startsWith("pkg:"));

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
    <Page>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Welcome, {user.name}</h1>
        <div className="mt-6 flex gap-2 overflow-x-auto border-b">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>{t}</button>
          ))}
        </div>

        {tab === "My Courses" && (
          <div className="mt-5 space-y-3">
            {mine.length === 0 && pending.length === 0 && (
              <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                No courses yet. <Link to="/courses" className="font-semibold text-primary">Browse courses</Link>
              </p>
            )}
            {mine.map((c) => {
              const all = flatLessons(c);
              const d = all.filter((x) => completed.includes(x.lesson.id)).length;
              const next = all.find((x) => !completed.includes(x.lesson.id)) ?? all[0]!;
              const pct = Math.round((d / all.length) * 100);
              return (
                <div key={c.id} className="rounded-xl border bg-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{c.title} {pct === 100 && <span className="ml-1 rounded-full bg-primary/15 px-2 text-xs text-primary">Completed</span>}</p>
                    <Link to="/learn/$courseId/$lessonId" params={{ courseId: c.id, lessonId: next.lesson.id }} className="btn-primary">Continue Learning</Link>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-accent" style={{ width: `${pct}%` }} /></div>
                  <p className="mt-1 text-xs text-muted-foreground">{d}/{all.length} lessons · {pct}%</p>
                </div>
              );
            })}
            {pending.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border bg-card p-4">
                <p className="font-semibold">{c.title}</p>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE.pending}`}>Locked · Pending verification</span>
              </div>
            ))}
          </div>
        )}

        {tab === "My Exams" && (
          <div className="mt-5 rounded-xl border bg-card p-6 text-sm">
            <p className="text-muted-foreground">No exams taken yet.</p>
            <div className="mt-3 flex gap-2">
            </div>
          </div>
        )}

        {tab === "My Packages" && (
          <div className="mt-5 space-y-3">
            {pkgOrders.length === 0 && (
              <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                No packages yet. <Link to="/packages" className="font-semibold text-primary">See packages</Link>
              </p>
            )}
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
    </Page>
  );
}
