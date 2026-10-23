import logic from "@/assets/logic.webp";
import psychology from "@/assets/psychology.webp";
import mathNatural from "@/assets/math-natural.webp";
import physics from "@/assets/physics.webp";
import english from "@/assets/english.webp";
import geography from "@/assets/geography.webp";
import history from "@/assets/history.webp";
import pkgNatural from "@/assets/package-natural.webp";
import logo from "@/assets/logo.png";

export const LOGO_URL = logo;

// Cover image per course/package id.
export const COVERS: Record<string, string> = {
  "logic-critical-thinking": logic,
  "general-psychology": psychology,
  "math-natural-science": mathNatural,
  "general-physics": physics,
  "communicative-english": english,
  "geography-ethiopia-horn": geography,
  "history-ethiopia-horn": history,
  "natural-freshman-first-semester": pkgNatural,
};
