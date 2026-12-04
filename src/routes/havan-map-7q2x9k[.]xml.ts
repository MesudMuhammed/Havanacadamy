import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import {
  isSitemapRouteIncluded,
  sitemapPathForLocation,
  sitemapStaticPaths,
  sitemapXML,
  type SitemapEntry,
} from "@/lib/sitemap";
import { COURSES } from "@/data/courses";
import { PACKAGES } from "@/data/site";

// Unlisted sitemap URL: submitted only in Google Search Console, not linked in robots.txt.
const BASE_URL = "https://havanacadamy.vercel.app";

export const Route = createFileRoute("/havan-map-7q2x9k.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));

        const courseRoute = "/courses/$courseId";
        if (isSitemapRouteIncluded(router.routesById[courseRoute])) {
          for (const c of COURSES) {
            const loc = router.buildLocation({ to: courseRoute, params: { courseId: c.id }, search: () => ({}), hash: "" });
            const path = sitemapPathForLocation(router, loc, courseRoute);
            if (path) entries.push({ path });
          }
        }
        const pkgRoute = "/packages/$packageId";
        if (isSitemapRouteIncluded(router.routesById[pkgRoute])) {
          for (const p of PACKAGES) {
            const loc = router.buildLocation({ to: pkgRoute, params: { packageId: p.id }, search: () => ({}), hash: "" });
            const path = sitemapPathForLocation(router, loc, pkgRoute);
            if (path) entries.push({ path });
          }
        }

        return new Response(sitemapXML(BASE_URL, entries), {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
            "X-Robots-Tag": "noindex",
          },
        });
      },
    },
  },
});
