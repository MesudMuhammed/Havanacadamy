import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, Send, MapPin } from "lucide-react";
import { Page } from "@/components/Layout";
import { PHONES, SUPPORT_EMAIL, TELEGRAM } from "@/data/site";

export const Route = createFileRoute("/contact-us")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Contact Us — Havan Academy" },
      { name: "description", content: "Call 0959233402 or message @havan_academy_student_support on Telegram." },
      { property: "og:title", content: "Contact Us — Havan Academy" },
      { property: "og:description", content: "Reach Havan Academy student support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  return (
    <Page>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-2">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Message from ${f.name}`)}&body=${encodeURIComponent(`${f.message}\n\n${f.email}`)}`;
          }}
        >
          <h1 className="font-display text-3xl font-bold">Contact Us</h1>
          <input required placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="input" />
          <input required type="email" placeholder="Email address" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="input" />
          <textarea required rows={5} placeholder="Message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className="input" />
          <button className="btn-primary">Send Message</button>
        </form>
        <div className="space-y-4">
          <a href={`tel:${PHONES[0]}`} className="flex gap-3 rounded-xl border bg-card p-4"><Phone className="text-primary" /><span><b>Mobile</b><br />{PHONES[0]}</span></a>
          <a href={`https://t.me/${TELEGRAM}`} target="_blank" rel="noreferrer" className="flex gap-3 rounded-xl border bg-card p-4"><Send className="text-primary" /><span><b>Student Support Center</b><br />@{TELEGRAM}</span></a>
          <a href="https://www.google.com/maps?q=Addis%20Ababa%2C%20Ethiopia" target="_blank" rel="noreferrer" className="flex gap-3 rounded-xl border bg-card p-4"><MapPin className="text-primary" /><span><b>Address</b><br />1000 Addis Ababa, Ethiopia</span></a>
        </div>
      </div>
    </Page>
  );
}
