import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";

export const Route = createFileRoute("/login")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Sign In — Havan Academy" },
      { name: "description", content: "Sign in to continue learning." },
      { property: "og:title", content: "Sign In — Havan Academy" },
      { property: "og:description", content: "Sign in to continue learning." },
    ],
  }),
  component: () => <AuthForm mode="login" />,
});
