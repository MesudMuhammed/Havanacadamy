import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";

export const Route = createFileRoute("/register")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Register — Havan Academy" },
      { name: "description", content: "Create a free Havan Academy account." },
      { property: "og:title", content: "Register — Havan Academy" },
      { property: "og:description", content: "Create a free Havan Academy account." },
    ],
  }),
  component: () => <AuthForm mode="register" />,
});
