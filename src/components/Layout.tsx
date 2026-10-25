import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X, GraduationCap, BookOpen, Clock, Phone, Mail, Send, MapPin, Check } from "lucide-react";
import { useStore, signOut, openPayment, isFree } from "@/lib/store";
import { formatETB, flatLessons, type Course } from "@/data/courses";
import { PHONES, SUPPORT_EMAIL, TELEGRAM, SIMULATION_URL, type Package } from "@/data/site";
import { PaymentDialog } from "@/components/PaymentDialog";
import { COVERS, LOGO_URL } from "@/data/covers";

const NAV = [
  { to: "/courses", label: "Courses" },
  { to: "/packages", label: "Packages" },
  { to: "/blogs", label: "Blogs" },
  { to: "/about-us", label: "About Us" },
  { to: "/contact-us", label: "Contact Us" },
] as const;

function AuthButtons({ mobile }: { mobile?: boolean }) {
  const { user } = useStore();
  const cls = mobile ? "flex-1" : "";
  return user ? (
    <>
      <Link to="/dashboard" className={`btn-outline ${cls}`}>Dashboard</Link>
      <button onClick={signOut} className={`btn-primary ${cls}`}>Sign Out</button>
    </>
  ) : (
    <>
      <Link to="/login" className={`btn-outline ${cls}`}>Login</Link>
      <Link to="/register" className={`btn-accent ${cls}`}>Register</Link>
    </>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useStore();
  const payLabel = user ? "Submit Payment Proof" : "Log in to Submit Payment Proof";
  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex shrink-0 items-center" aria-label="Havan Academy home">
          <img src={LOGO_URL} alt="Havan Academy" className="h-12 w-auto" />
        </Link>
        <nav className="hidden items-center gap-5 lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="text-sm font-medium text-foreground/80 hover:text-primary" activeProps={{ className: "text-primary" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <button onClick={() => openPayment()} className="text-sm font-semibold text-accent-foreground underline-offset-4 hover:underline">{payLabel}</button>
          <AuthButtons />
        </div>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="border-t bg-card px-4 py-3 lg:hidden" onClick={() => setOpen(false)}>
          {NAV.map((n) => <Link key={n.to} to={n.to} className="block py-2 font-medium">{n.label}</Link>)}
          <button onClick={() => openPayment()} className="block py-2 font-semibold text-primary">{payLabel}</button>
          <div className="mt-2 flex gap-2"><AuthButtons mobile /></div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-lg font-bold">Havan Academy</p>
          <p className="mt-2 text-sm opacity-80">Your Ultimate Source for Educational Needs. We bring schools in to the hand of students!</p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold">Explore</p>
          {NAV.map((n) => <Link key={n.to} to={n.to} className="block py-1 opacity-80 hover:opacity-100">{n.label}</Link>)}
        </div>
        <div className="space-y-2 text-sm">
          <p className="mb-2 font-semibold">Contact</p>
          {PHONES.map((p) => (
            <a key={p} href={`tel:${p}`} className="flex items-center gap-2 opacity-80 hover:opacity-100"><Phone className="h-4 w-4" /> {p}</a>
          ))}
          <p className="flex items-center gap-2 opacity-80"><MapPin className="h-4 w-4" /> Addis Ababa, Ethiopia</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="mb-2 font-semibold">Support</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="flex items-center gap-2 break-all opacity-80 hover:opacity-100"><Mail className="h-4 w-4 shrink-0" /> {SUPPORT_EMAIL}</a>
          <a href={`https://t.me/${TELEGRAM}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 break-all opacity-80 hover:opacity-100"><Send className="h-4 w-4 shrink-0" /> @{TELEGRAM}</a>
        </div>
      </div>
      <p className="border-t border-primary-foreground/20 py-4 text-center text-xs opacity-70">© {new Date().getFullYear()} Havan Academy. All rights reserved.</p>
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <PaymentDialog />
    </div>
  );
}

export function CourseCard({ course }: { course: Course }) {
  const count = flatLessons(course).length;
  const { overrides } = useStore();
  const up = course.status === "upcoming";
  return (
    <Link to="/courses/$courseId" params={{ courseId: course.id }} className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      {COVERS[course.id] ? (
        <img src={COVERS[course.id]} alt={course.title} loading="lazy" className="aspect-video w-full object-cover" />
      ) : (
        <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-primary to-primary/70 text-primary-foreground">
          <BookOpen className="h-9 w-9 opacity-90" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-4">
        <span className="w-fit rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent-foreground">{course.category}</span>
        <h3 className="mt-2 font-semibold group-hover:text-primary">{course.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" /> {count} lessons · {course.subjects.reduce((n, s) => n + s.chapters.length, 0)} chapters
        </p>
        <p className="mt-auto pt-3 font-bold text-primary">{up ? <span className="text-muted-foreground">Upcoming</span> : isFree(overrides, course.id) ? <span className="text-accent-foreground">Free</span> : formatETB(overrides.prices[course.id] ?? course.priceETB)}</p>
      </div>
    </Link>
  );
}

export function PackageCard({ pkg }: { pkg: Package }) {
  const [info, setInfo] = useState(false);
  const { overrides } = useStore();
  const up = pkg.status === "upcoming";
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
      {COVERS[pkg.id] && <img src={COVERS[pkg.id]} alt={pkg.title} loading="lazy" className="aspect-video w-full object-cover" />}
      <div className="flex flex-1 flex-col p-5">
      <span className="w-fit rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold">Package · {pkg.tags}</span>
      <h3 className="mt-2 font-semibold">{pkg.title}</h3>
      <p className="mt-2 font-display text-2xl font-bold text-primary">{isFree(overrides, pkg.id) ? <span className="text-accent-foreground">Free</span> : formatETB(overrides.prices[pkg.id] ?? pkg.priceETB)}</p>
      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{pkg.summary}</p>
      {info && pkg.features.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm">
          {pkg.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {f}</li>)}
        </ul>
      )}
      <div className="mt-auto flex gap-2 pt-4">
        <Link to="/packages/$packageId" params={{ packageId: pkg.id }} className="btn-outline flex-1">Package info</Link>
        <button disabled={up} onClick={() => openPayment(`pkg:${pkg.id}`)} className="btn-accent flex-1 disabled:opacity-50">{up ? "Soon" : "Buy package"}</button>
      </div>
      </div>
    </div>
  );
}
