import { createFileRoute } from "@tanstack/react-router";
import { Page, CourseCard } from "@/components/Layout";
import { COURSES } from "@/data/courses";

export const Route = createFileRoute("/courses/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Courses — Havan Academy" },
      { name: "description", content: "Browse Freshman, G11, G12, COC, Soluzion and UAT courses priced in ETB." },
      { property: "og:title", content: "Courses — Havan Academy" },
      { property: "og:description", content: "Browse all Havan Academy courses." },
    ],
  }),
  component: Catalog,
});

function Catalog() {
  return (
    <Page>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Courses</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COURSES.map((c) => <CourseCard key={c.id} course={c} />)}
        </div>
      </div>
    </Page>
  );
}
