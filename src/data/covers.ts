import logic from "@/assets/logic.png.asset.json";
import psychology from "@/assets/psychology.png.asset.json";
import mathNatural from "@/assets/math-natural.png.asset.json";
import physics from "@/assets/physics.png.asset.json";
import english from "@/assets/english.png.asset.json";
import geography from "@/assets/geography.png.asset.json";
import history from "@/assets/history.jpg.asset.json";
import pkgNatural from "@/assets/package-natural.png.asset.json";
import logo from "@/assets/logo.png.asset.json";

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
