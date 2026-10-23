import { createFileRoute } from "@tanstack/react-router";
import { Page, PackageCard } from "@/components/Layout";
import { PACKAGES } from "@/data/site";

export const Route = createFileRoute("/packages/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Packages — Havan Academy" },
      { name: "description", content: "Freshman, COC and Havan Soluzion packages priced in ETB." },
      { property: "og:title", content: "Packages — Havan Academy" },
      { property: "og:description", content: "Freshman, COC and Havan Soluzion packages priced in ETB." },
    ],
  }),
  component: () => (
    <Page>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Packages</h1>
        <p className="mt-2 text-muted-foreground">Save more with bundled courses.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PACKAGES.map((p) => <PackageCard key={p.id} pkg={p} />)}
        </div>
      </div>
    </Page>
  ),
});
