import logic from "@/assets/logic.png";
import psychology from "@/assets/psychology.png";
import mathNatural from "@/assets/math-natural.png";
import physics from "@/assets/physics.png";
import english from "@/assets/english.png";
import geography from "@/assets/geography.png";
import history from "@/assets/history.jpg";
import pkgNatural from "@/assets/package-natural.png";
import logo from "@/assets/logo.png";

export const LOGO_URL = logo.url;

// Cover image per course/package id.
export const COVERS: Record<string, string> = {
  "logic-critical-thinking": logic.url,
  "general-psychology": psychology.url,
  "math-natural-science": mathNatural.url,
  "general-physics": physics.url,
  "communicative-english": english.url,
  "geography-ethiopia-horn": geography.url,
  "history-ethiopia-horn": history.url,
  "natural-freshman-first-semester": pkgNatural.url,
};
