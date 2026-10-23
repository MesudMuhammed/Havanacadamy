import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ChevronDown, ChevronRight } from "lucide-react";
import { Page, PackageCard, CourseCard } from "@/components/Layout";
import { COURSES } from "@/data/courses";
import { PACKAGES, FAQS } from "@/data/site";
import heroImg from "@/assets/hero.png.asset.json";
import amanAudio from "@/assets/aman-testimonial.mp3.asset.json";
import blalAudio from "@/assets/blal-testimonial.mp3.asset.json";
import hayatAudio from "@/assets/hayat-testimonial.mp3.asset.json";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Havan Academy — Your Ultimate Source for Educational Needs" },
      { name: "description", content: "Freshman, COC, Havan Soluzion and UAT learning for Ethiopian university students. Learn from industry experts." },
      { property: "og:title", content: "Havan Academy — Your Ultimate Source for Educational Needs" },
      { property: "og:description", content: "We bring schools in to the hand of students! Learn from industry Experts and Enhance your skills." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const STATS = [["544", "Courses"], ["110", "Exams"], ["3.1K", "Schools"], ["60", "Instructors"]];
const STUDENT_AUDIO = [
  { name: "Aman from Lideta Campus, AA University", url: amanAudio.url },
  { name: "Blal from Arsi University", url: blalAudio.url },
  { name: "Hayat from AASTU", url: hayatAudio.url },
];
const JOIN = [
  "Your GPA Matters!",
  "40+ Ethiopian Universities & 30+ Private Colleges",
  "30+ Subject experts & Instructors",
  "1000+ Questions with solutions in each Course",
  "Clear video lectures & exam-oriented Havan Notes",
  "Trusted Pathway to Your Dream Department",
];
const CHOOSE = [
  ["Interactive Learning", "Engage with fellow learners through chat and share insights while learning, with an AI chat tutor for real-time help."],
  ["Expertise in Industry", "Learn from industry experts who provide insights and skills tailored to real-world applications."],
  ["Reliable Partner", "Count on us as your trusted ally, delivering consistent support that fosters growth and success."],
];

function Home() {
  return (
    <Page>
      {/* Hero */}
      <section
        className="relative overflow-hidden bg-primary bg-cover bg-right text-primary-foreground"
        style={{ backgroundImage: `url(${heroImg.url})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/70 to-transparent" />
        <div className="relative mx-auto flex min-h-[460px] max-w-6xl items-center px-4 py-16 md:min-h-[560px]">
          <div className="max-w-xl">
            <h1 className="font-display text-3xl font-bold leading-tight md:text-5xl">
              <span className="text-destructive">Havan Your</span> Ultimate Source for Educational Needs.
            </h1>
            <p className="mt-4 text-lg">We bring schools in to the hand of students!</p>
            <p className="mt-1 text-sm opacity-90">Learn from industry Experts and Enhance your skills</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/courses" className="rounded-md border border-primary-foreground px-5 py-3 text-sm font-medium">Explore Exams</Link>
              <Link to="/packages" className="rounded-md bg-destructive px-5 py-3 text-sm font-medium text-destructive-foreground">Explore Packages</Link>
              <Link to="/courses" className="rounded-md bg-background px-5 py-3 text-sm font-medium text-primary">Explore Courses</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-secondary">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="font-display text-4xl leading-tight text-primary md:text-5xl">
              We Connected Over <span className="text-destructive">60+</span> Universities and Colleges
            </h2>
            <svg viewBox="0 0 300 50" className="mt-8 h-16 w-full text-primary" aria-hidden>
              <polyline fill="none" stroke="currentColor" strokeWidth="2" points="0,45 60,42 100,30 140,34 180,18 220,22 260,10 300,8" />
            </svg>
          </div>
          <div>
            <p className="font-display text-6xl font-bold text-primary md:text-7xl">11073K<span className="text-3xl">+</span></p>
            <p className="text-sm text-muted-foreground">Students</p>
            <div className="mt-6 grid grid-cols-2 gap-6">
              {STATS.map(([n, l]) => (
                <div key={l}>
                  <p className="font-display text-3xl font-bold text-primary">{n}<span className="text-lg">+</span></p>
                  <p className="text-sm text-muted-foreground">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Courses */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl text-primary">Our Courses</h2>
          <Link to="/courses" className="flex items-center gap-1 rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary">
            Browse all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COURSES.map((c) => <CourseCard key={c.id} course={c} />)}
        </div>
      </section>

      {/* Packages */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl text-primary">Featured Packages</h2>
          <Link to="/packages" className="flex items-center gap-1 rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary">
            Browse all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PACKAGES.slice(0, 8).map((p) => <PackageCard key={p.id} pkg={p} />)}
        </div>
      </section>

      {/* Why join */}
      <section className="bg-secondary">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-center font-display text-3xl text-primary">Why You Must Join Havan Academy</h2>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {JOIN.map((t) => (
              <li key={t} className="flex gap-3 rounded-lg bg-background p-4">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-destructive" /> <span className="font-medium">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why choose */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="font-display text-3xl font-bold md:text-4xl">Why Choose Havan Academy?</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed opacity-90">
            At Havan Academy, we enhance online learning with interactive engagement and expert guidance. With
            experienced instructors and dedicated support, you'll gain the skills needed to excel.
          </p>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {CHOOSE.map(([t, d], i) => (
              <div key={t}>
                <p className="text-sm font-semibold">0{i + 1}</p>
                <h3 className="mt-2 text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm opacity-85">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-secondary">
        <div className="mx-auto max-w-4xl px-4 py-16">
          <h2 className="text-center font-display text-3xl text-primary">Frequently Asked Questions</h2>
          <div className="mt-8 divide-y rounded-lg bg-background">
            {FAQS.map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between p-5">
                  {q} <ChevronDown className="h-4 w-4 text-primary transition group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 text-sm text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      {/* Student audio testimonials */}
      <section aria-labelledby="student-testimonials-heading" className="bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
          <h2 id="student-testimonials-heading" className="text-center text-3xl font-normal text-primary md:text-4xl">
            What Our Students Are Saying.
          </h2>
          <p className="mt-5 text-center text-lg font-light text-primary">
            It is not us. Hear what our students say about us
          </p>
          <div aria-hidden="true" className="mx-auto mt-8 flex h-1 w-56 items-center justify-center gap-2 text-primary">
            <span className="h-1 w-1 rounded-full bg-current" />
            <span className="h-1 w-3 rounded-full bg-current" />
            <span className="h-1 flex-1 rounded-full bg-current" />
            <span className="h-1 w-3 rounded-full bg-current" />
            <span className="h-1 w-1 rounded-full bg-current" />
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {STUDENT_AUDIO.map((student) => (
              <figure key={student.name} className="min-w-0 rounded-lg border bg-card px-5 py-5">
                <figcaption className="mb-4 min-h-10 px-3 text-sm font-bold uppercase leading-5 text-muted-foreground">
                  {student.name}
                </figcaption>
                <audio
                  controls
                  preload="metadata"
                  aria-label={`Testimonial: ${student.name}`}
                  className="block h-[54px] w-full min-w-0"
                  onPlay={(event) => {
                    const current = event.currentTarget;
                    current.closest("section")?.querySelectorAll("audio").forEach((audio) => {
                      if (audio !== current) audio.pause();
                    });
                  }}
                >
                  <source src={student.url} type="audio/mpeg" />
                  <a href={student.url}>Listen to {student.name}'s testimonial</a>
                </audio>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </Page>
  );
}
