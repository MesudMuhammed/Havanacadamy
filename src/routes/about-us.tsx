import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/Layout";

export const Route = createFileRoute("/about-us")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "About Us — Havan Academy" },
      { name: "description", content: "Havan Academy the Universe Of Students! Who we are, our story, mission, vision and values." },
      { property: "og:title", content: "About Us — Havan Academy" },
      { property: "og:description", content: "Havan Academy the Universe Of Students!" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: About,
});

const SECTIONS: [string, string[]][] = [
  ["Who We Are ?", [
    "This is Havan Academy, Trusted and Top Ranked online Learning Center. We Have built countries Largest National Exams Preparation center.",
    "The lack of quality education and unequal access to educational resources in Ethiopia has been a significant challenge for students. To address this pressing challenge, we introduced an integrated curriculum at Havan Academy.",
    "We created a platform where students can access highly educated instructors and standardized education from anywhere, at any time, using just their smartphones or devices. This eliminates the barrier of distance.",
    "By bringing schools to the hands of students, we have democratized access to education and leveled the playing field for all learners.",
  ]],
  ["Our Story", [
    "Years ago, after completing the Ethiopian University Entrance Exam (EUEE) and entering university as Freshman students, we stepped into campus life with big dreams and open hearts. However, reality hit us hard.",
    "We saw a broken pattern; effort wasn’t translating into results. Students were trying hard, sacrificing time and energy, but the outcomes didn’t reflect their dedication.",
    "That’s why Havan Academy was born.",
    "We created Havan Academy to be the very support system we wished we had, a place where every student gets access to personalized learning, exam-focused preparation, and proven strategies that lead to results.",
  ]],
  ["Mission", ["To drive excellence in education through innovative teaching methods, with a clear focus on delivering measurable student outcomes and high quality learning."]],
  ["Vision", ["At Havan Academy, our vision is to become the most trusted and top ranked educational destination, empowering millions of learners to achieve academic excellence and realize their full potential."]],
  ["Values", ["At Havan Academy, we hold dear a set of values that guide our commitment to education. We are dedicated to creating a supportive and inclusive learning environment, nurturing the unique talents and abilities of each student."]],
];

function About() {
  return (
    <Page>
      <section className="bg-primary py-12 text-center text-primary-foreground">
        <h1 className="font-display text-3xl font-bold">ABOUT US</h1>
        <p className="mt-2 opacity-90">Havan Academy the Universe Of Students!</p>
      </section>
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
        {SECTIONS.map(([t, ps]) => (
          <section key={t}>
            <h2 className="font-display text-2xl font-bold text-primary">{t}</h2>
            {ps.map((p) => <p key={p} className="mt-2">{p}</p>)}
          </section>
        ))}
      </div>
    </Page>
  );
}
