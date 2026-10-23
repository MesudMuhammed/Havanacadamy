import logic from "@/assets/logic.png";
import psychology from "@/assets/psychology.png";
import mathNatural from "@/assets/math-natural.png";
import physics from "@/assets/physics.png";
import english from "@/assets/english.png";
import geography from "@/assets/geography.png";
import history from "@/assets/history.jpg";
import pkgNatural from "@/assets/package-natural.png";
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
