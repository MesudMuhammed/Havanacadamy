// Central place to report errors caught by React error boundaries.
// Hook a monitoring service (e.g. Sentry) in here if needed.
export function reportError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  console.error("[Havan Academy] Unhandled error", { route: window.location.pathname, ...context }, error);
}
