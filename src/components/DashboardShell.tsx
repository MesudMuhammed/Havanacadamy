import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { BookOpen, Home, Package, History, Menu, X, LogOut, GraduationCap, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LOGO_URL } from "@/data/covers";
import { signOut } from "@/lib/store";

export function DashboardShell({ children, name, tab, onTab }: { children: ReactNode; name: string; tab: string; onTab: (tab: "My Courses" | "My Exams" | "My Packages" | "History") => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      {open && <div className="fixed inset-0 z-40 bg-foreground/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`${open ? "flex" : "hidden"} fixed inset-y-0 left-0 z-50 w-60 flex-col bg-primary text-primary-foreground lg:sticky lg:top-0 lg:flex lg:h-screen`}>
        <Link to="/" className="mx-5 flex min-h-20 items-center gap-3 border-b border-primary-foreground/20">
          <img src={LOGO_URL} alt="" className="h-12 w-12 rounded-full bg-card object-contain p-1" />
          <span className="font-display text-sm font-semibold">Havan Academy</span>
        </Link>
        <nav aria-label="Student navigation" className="flex-1 space-y-2 px-3 py-6">
          <Button asChild variant="ghost" className="h-11 w-full justify-start hover:bg-primary-foreground/15 hover:text-primary-foreground"><Link to="/"><Home /> Home</Link></Button>
          <Button variant="ghost" onClick={() => { onTab("My Courses"); setOpen(false); }} className={`h-11 w-full justify-start hover:bg-primary-foreground/15 hover:text-primary-foreground ${tab === "My Courses" ? "bg-primary-foreground/15" : ""}`}><LayoutDashboard /> My Learning</Button>
          <Button variant="ghost" onClick={() => { onTab("History"); setOpen(false); }} className={`h-11 w-full justify-start hover:bg-primary-foreground/15 hover:text-primary-foreground ${tab === "History" ? "bg-primary-foreground/15" : ""}`}><History /> History</Button>
          <p className="px-3 pb-2 pt-6 text-xs font-semibold uppercase opacity-70">Browse</p>
          <Button asChild variant="ghost" className="h-11 w-full justify-start hover:bg-primary-foreground/15 hover:text-primary-foreground"><Link to="/courses"><BookOpen /> Courses</Link></Button>
          <Button variant="ghost" onClick={() => { onTab("My Exams"); setOpen(false); }} className="h-11 w-full justify-start hover:bg-primary-foreground/15 hover:text-primary-foreground"><GraduationCap /> My Exams</Button>
          <Button asChild variant="ghost" className="h-11 w-full justify-start hover:bg-primary-foreground/15 hover:text-primary-foreground"><Link to="/packages"><Package /> Packages</Link></Button>
        </nav>
        <div className="m-3 flex items-center gap-3 rounded-lg border border-primary-foreground/20 p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card text-sm font-bold text-primary">{name.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span>
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{name}</p><p className="text-xs opacity-70">Student account</p></div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex h-20 items-center justify-between gap-3 border-b bg-card px-4 sm:px-8">
          <div className="flex items-center gap-3"><Button variant="ghost" size="icon" className="lg:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button><span className="font-display font-semibold">My Dashboard</span></div>
          <Button variant="outline" onClick={() => void signOut()}><LogOut /> Sign Out</Button>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}