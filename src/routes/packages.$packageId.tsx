import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Page } from "@/components/Layout";
import { formatETB } from "@/data/courses";
import { PACKAGES, PACKAGE_DETAIL, PAY_ACCOUNTS } from "@/data/site";
import { openPayment, useStore, isFree } from "@/lib/store";

export const Route = createFileRoute("/packages/$packageId")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    const p = PACKAGES.find((x) => x.id === params.packageId);
    if (!p) throw notFound();
    return { title: p.title, summary: p.summary };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Package"} — Havan Academy` },
      { name: "description", content: loaderData?.summary ?? "Havan Academy package" },
      { property: "og:title", content: loaderData?.title ?? "Package" },
      { property: "og:description", content: loaderData?.summary ?? "Havan Academy package" },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  notFoundComponent: () => <Page><p className="py-20 text-center">Package not found. <Link to="/packages" className="text-primary">All packages</Link></p></Page>,
  component: PackageDetail,
});

function PackageDetail() {
  const { packageId } = Route.useParams();
  const pkg = PACKAGES.find((x) => x.id === packageId)!;
  const detail = PACKAGE_DETAIL[pkg.id];
  const { overrides } = useStore();
  const free = isFree(overrides, pkg.id);
  const price = overrides.prices[pkg.id] ?? pkg.priceETB;
  const up = pkg.status === "upcoming";
  return (
    <Page>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <p className="text-sm opacity-80">Category › {pkg.tags}</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{pkg.title}</h1>
          {pkg.id === "natural-freshman-first-semester" && <p className="mt-2 text-sm opacity-80">Contains 6 to 9 courses depends on your university</p>}
        </div>
      </section>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="font-display text-2xl font-bold">Description</h2>
          <div className="mt-3 space-y-2">
            {(detail?.description ?? [pkg.summary]).map((t) => <p key={t}>{t}</p>)}
          </div>
          {detail && (
            <>
              <h2 className="mt-8 font-display text-2xl font-bold">What You Will Learn ?</h2>
              <ul className="mt-3 space-y-2">
                {detail.learn.map((t) => <li key={t} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" /> {t}</li>)}
              </ul>
            </>
          )}
        </div>
        <aside className="h-fit rounded-xl border bg-card p-5 lg:sticky lg:top-20">
          <p className="font-display text-3xl font-bold text-primary">{free ? "Free" : formatETB(price)}</p>
          <button disabled={up} onClick={() => openPayment(`pkg:${pkg.id}`)} className="btn-accent mt-4 w-full py-2.5 disabled:opacity-50">
            {up ? "Coming soon" : free ? "Get free access" : "Buy package"}
          </button>
          <div className="mt-4 space-y-1 text-sm">
            {PAY_ACCOUNTS.map((a) => <p key={a.method}><b>{a.method}:</b> {a.number}</p>)}
            <p><b>Owner:</b> {PAY_ACCOUNTS[0]!.name}</p>
          </div>
        </aside>
      </div>
    </Page>
  );
}
