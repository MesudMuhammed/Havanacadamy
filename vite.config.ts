// Vite + TanStack Start configuration. The preset below bundles the TanStack Start,
// React, Tailwind and path-alias plugins — do not add them again here.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
