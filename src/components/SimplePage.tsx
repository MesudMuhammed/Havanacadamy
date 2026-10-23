import { Link } from "@tanstack/react-router";
import { Page } from "@/components/Layout";

export function SimplePage({ title, text, items }: { title: string; text: string; items: [string, string][] }) {
  return (
    <Page>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-muted-foreground">{text}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([t, d]) => (
            <div key={t} className="rounded-xl border bg-card p-5">
              <h3 className="font-semibold text-primary">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              <Link to="/courses" className="mt-3 inline-block text-sm font-semibold text-accent-foreground">Learn more →</Link>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}
