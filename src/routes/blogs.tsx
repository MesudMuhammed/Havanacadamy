import { createFileRoute, Link } from "@tanstack/react-router";
import { Page } from "@/components/Layout";
import uat from "@/assets/blog-12.png.asset.json";
import faq from "@/assets/blog-13.png.asset.json";
import gpa from "@/assets/blog-14.png.asset.json";
import trust from "@/assets/blog-15.png.asset.json";

const posts = [
  { img: uat.url, tag: "UAT", date: "Oct 2026", title: "How to apply for the UAT easily (2019 Batch)", text: "A step-by-step guide to creating your applicant account, saving your academic profile and choosing your program." },
  { img: faq.url, tag: "UAT", date: "Oct 2026", title: "UAT: Frequently asked questions", text: "Answers to the questions students ask most about the University Aptitude Test, registration and preparation." },
  { img: gpa.url, tag: "Study tips", date: "Sep 2026", title: "Your GPA matters!", text: "Why your freshman GPA shapes your department choice, and simple habits that help you keep it high." },
  { img: trust.url, tag: "Community", date: "Sep 2026", title: "Thousands of happy students trust us", text: "Stories from Havan Academy students who studied with clear, easy and well understandable lessons." },
];

export const Route = createFileRoute("/blogs")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Blog — Havan Academy" },
      { name: "description", content: "UAT guides, GPA tips and student stories from Havan Academy." },
      { property: "og:title", content: "Blog — Havan Academy" },
      { property: "og:description", content: "UAT guides, GPA tips and student stories from Havan Academy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BlogPage,
});

function BlogPage() {
  return (
    <Page>
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <Link to="/" className="text-sm font-medium text-primary hover:underline">← Back to Home</Link>
      </div>
      <section className="bg-primary py-14 text-center text-primary-foreground">
        <h1 className="text-3xl font-bold md:text-5xl">Our <span className="text-accent">Blog</span></h1>
        <p className="mx-auto mt-3 max-w-xl px-4 opacity-90">Guides, tips and news to help you succeed in university.</p>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <article key={p.title} className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <img src={p.img} alt={p.title} loading="lazy" className="aspect-video w-full object-cover" />
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-full bg-accent px-2 py-0.5 font-semibold text-accent-foreground">{p.tag}</span>
                <span className="text-muted-foreground">{p.date}</span>
              </div>
              <h2 className="mt-3 text-lg font-bold">{p.title}</h2>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{p.text}</p>
            </div>
          </article>
        ))}
      </section>
    </Page>
  );
}
