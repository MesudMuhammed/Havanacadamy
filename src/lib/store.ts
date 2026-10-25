// App state. Accounts, orders, payment proofs, prices, lesson media and admin-created chapters
// live in the backend. Lesson progress and personal notes stay on the device.
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getCourse, type Course, type Lesson } from "@/data/courses";

const KEY = "havan-state-v1";
export type OrderStatus = "pending" | "approved" | "rejected";
export type Order = {
  id: string;
  item: string; // "course:<id>" | "pkg:<id>"
  label: string;
  amount: number;
  method: string;
  ref: string;
  file: string; // storage path of the payment screenshot
  courseIds: string[];
  university?: string;
  program?: string;
  status: OrderStatus;
  at: number;
  userId?: string;
  buyer?: { name: string; email: string; phone: string };
};
export type Overrides = {
  prices: Record<string, number>;
  videos: Record<string, string>;
  pdfs: Record<string, string>;
  titles: Record<string, string>;
  /** Ids of courses/packages the admin made free (price shown as Free, no payment needed). */
  free: Record<string, 1>;
};
export type ExtraLesson = { id: string; title: string; description: string; video_url: string | null; pdf_url: string | null; sort: number };
export type ExtraChapter = { id: string; course_id: string; title: string; sort: number; lessons: ExtraLesson[] };
export type State = {
  ready: boolean;
  user: { id: string; name: string; email: string } | null;
  admin: boolean;
  completed: string[];
  activity: { text: string; at: number }[];
  notes: Record<string, string>;
  orders: Order[];
  overrides: Overrides;
  chapters: ExtraChapter[];
};
type Local = Pick<State, "completed" | "activity" | "notes">;
const emptyLocal: Local = { completed: [], activity: [], notes: {} };
let cloud: Omit<State, keyof Local> = {
  ready: false,
  user: null,
  admin: false,
  orders: [],
  overrides: { prices: {}, videos: {}, pdfs: {}, titles: {}, free: {} },
  chapters: [],
};

function readLocal(): Local {
  if (typeof window === "undefined") return emptyLocal;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { completed: raw.completed ?? [], activity: raw.activity ?? [], notes: raw.notes ?? {} };
  } catch {
    return emptyLocal;
  }
}
const snapshot = (): State => ({ ...cloud, ...readLocal() });
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function updateLocal(fn: (s: Local) => Local) {
  localStorage.setItem(KEY, JSON.stringify(fn(readLocal())));
  emit();
}
const log = (s: Local, text: string) => ({ ...s, activity: [{ text, at: Date.now() }, ...s.activity].slice(0, 30) });

// ---- Cloud sync ----
type OrderRow = {
  id: string; user_id: string; item: string; label: string; amount: number; method: string; ref: string;
  proof_path: string | null; course_ids: string[]; university: string | null; program: string | null; status: string; created_at: string;
};
const toOrder = (r: OrderRow, profiles: Map<string, { full_name: string; email: string; phone: string }>): Order => {
  const p = profiles.get(r.user_id);
    return {
      id: r.id, item: r.item, label: r.label, amount: Number(r.amount), method: r.method, ref: r.ref,
      file: r.proof_path ?? "", courseIds: r.course_ids,
      ...(r.university ? { university: r.university } : {}),
      ...(r.program ? { program: r.program } : {}),
      status: r.status as OrderStatus, at: new Date(r.created_at).getTime(), userId: r.user_id,
      ...(p ? { buyer: { name: p.full_name, email: p.email, phone: p.phone } } : {}),
    };
};

export async function refreshCloud() {
  const [{ data: auth }, ov, ch, ls] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("content_overrides").select("*"),
    supabase.from("custom_chapters").select("*").order("sort").order("created_at"),
    supabase.from("custom_lessons").select("*").order("sort").order("created_at"),
  ]);
  const overrides: Overrides = { prices: {}, videos: {}, pdfs: {}, titles: {}, free: {} };
  for (const r of ov.data ?? []) {
    if (r.kind === "price") overrides.prices[r.key.slice(6)] = Number(r.value);
    if (r.kind === "video") overrides.videos[r.key.slice(6)] = r.value;
    if (r.kind === "pdf") overrides.pdfs[r.key.slice(4)] = r.value;
    if (r.kind === "title") overrides.titles[r.key.slice(6)] = r.value;
    if (r.kind === "free") overrides.free[r.key.slice(5)] = 1;
  }
  const chapters: ExtraChapter[] = (ch.data ?? []).map((c) => ({
    id: c.id, course_id: c.course_id, title: c.title, sort: c.sort,
    lessons: (ls.data ?? []).filter((l) => l.chapter_id === c.id),
  }));
  const u = auth.user;
  let user: State["user"] = null, admin = false, orders: Order[] = [];
  if (u) {
    const [prof, roles, ord] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", u.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", u.id),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
    ]);
    admin = (roles.data ?? []).some((r) => r.role === "admin");
    user = { id: u.id, name: prof.data?.full_name || u.email?.split("@")[0] || "Student", email: u.email ?? "" };
    const rows = (ord.data ?? []) as OrderRow[];
    const profiles = new Map<string, { full_name: string; email: string; phone: string }>();
    if (admin) {
      const ids = Array.from(new Set(rows.map((r) => r.user_id)));
      if (ids.length) {
        const { data } = await supabase.from("profiles").select("*").in("id", ids);
        for (const p of data ?? []) profiles.set(p.id, p);
      }
    }
    // Students see only their own orders on their dashboard; admins load everyone's for review.
    orders = rows.map((r) => toOrder(r, profiles));
  }
  cloud = { ready: true, user, admin, orders, overrides, chapters };
  emit();
}

let started = false;
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  void refreshCloud();
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") void refreshCloud();
  });
}

export function useStore() {
  const [s, setS] = useState<State>({ ...cloud, ...emptyLocal });
  useEffect(() => {
    start();
    const l = () => setS(snapshot());
    l();
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return s;
}

/** Course with admin-created chapters appended. */
export function withExtras(base: Course, chapters: ExtraChapter[], titles: Record<string, string> = {}): Course {
  const course: Course = {
    ...base,
    subjects: base.subjects.map((s) => ({
      ...s,
      chapters: s.chapters.map((c) => ({
        ...c,
        title: titles[c.id] ?? c.title,
        lessons: c.lessons.map((l) => ({ ...l, title: titles[l.id] ?? l.title })),
      })),
    })),
  };
  const extra = chapters.filter((c) => c.course_id === course.id);
  if (!extra.length) return course;
  const [first, ...rest] = course.subjects;
  return {
    ...course,
    subjects: [
      {
        ...first!,
        chapters: [
          ...first!.chapters,
          ...extra.map((c) => ({
            id: c.id,
            title: c.title,
            lessons: c.lessons.map<Lesson>((l) => ({
              id: l.id, title: l.title, description: l.description, duration: l.video_url ? "Video" : "PDF",
              ...(l.video_url ? { videoUrl: l.video_url } : {}),
              ...(l.pdf_url ? { pdfUrl: l.pdf_url } : {}),
            })),
          })),
        ],
      },
      ...rest,
    ],
  };
}
export function useCourse(id: string) {
  const { chapters, overrides } = useStore();
  const c = getCourse(id);
  return c ? withExtras(c, chapters, overrides.titles) : undefined;
}

/** Turns "storage:<path>" values into a temporary download link; other links pass through. */
export function useFileUrl(value?: string) {
  const [url, setUrl] = useState<string | undefined>(value?.startsWith("storage:") ? undefined : value);
  useEffect(() => {
    if (!value?.startsWith("storage:")) return setUrl(value);
    setUrl(undefined);
    supabase.storage.from("course-files").createSignedUrl(value.slice(8), 60 * 60 * 3).then(({ data }) => setUrl(data?.signedUrl));
  }, [value]);
  return url;
}

// ---- Pure rules (tested) ----
/** Only approved orders unlock courses. */
export const ownedCourses = (orders: Order[]) =>
  Array.from(new Set(orders.filter((o) => o.status === "approved").flatMap((o) => o.courseIds)));

/** Returns a reason the order must be blocked (duplicate charge / reused reference), else null. */
export function orderBlocker(orders: Order[], courseIds: string[], ref: string): string | null {
  if (orders.some((o) => o.status !== "rejected" && o.ref.trim().toLowerCase() === ref.trim().toLowerCase()))
    return "This transaction reference was already submitted.";
  const covered = new Set(orders.filter((o) => o.status !== "rejected").flatMap((o) => o.courseIds));
  if (courseIds.length > 0 && courseIds.every((id) => covered.has(id)))
    return "You already own or have a pending order for everything in this item.";
  return null;
}

// ---- Actions ----
export const signOut = async () => {
  await supabase.auth.signOut();
};
export const toggleComplete = (id: string, title: string) =>
  updateLocal((s) =>
    s.completed.includes(id)
      ? { ...s, completed: s.completed.filter((x) => x !== id) }
      : log({ ...s, completed: [...s.completed, id] }, `Completed “${title}”`),
  );
export const saveNote = (id: string, text: string) => updateLocal((s) => ({ ...s, notes: { ...s.notes, [id]: text } }));

export async function placeOrder(o: Omit<Order, "id" | "status" | "at" | "file">, proof: File) {
  const u = cloud.user;
  if (!u) throw new Error("Please log in first.");
  const path = `${u.id}/${Date.now()}-${proof.name.replace(/[^\w.-]/g, "_")}`;
  const up = await supabase.storage.from("payment-proofs").upload(path, proof);
  if (up.error) throw new Error("Could not upload the screenshot. Please try again.");
  const { error } = await supabase.from("orders").insert({
    user_id: u.id, item: o.item, label: o.label, amount: o.amount, method: o.method, ref: o.ref,
    proof_path: path, course_ids: o.courseIds, university: o.university ?? null, program: o.program ?? null,
  });
  if (error) throw new Error(error.code === "23505" ? "This transaction reference was already submitted." : "Could not submit the order. Please try again.");
  updateLocal((s) => log(s, `Order submitted for ${o.label} (ref ${o.ref}) — pending verification`));
  await refreshCloud();
}
/** Free course/package request: no payment proof, still goes through admin approval. */
export async function placeFreeOrder(o: Omit<Order, "id" | "status" | "at" | "file">) {
  const u = cloud.user;
  if (!u) throw new Error("Please log in first.");
  const { error } = await supabase.from("orders").insert({
    user_id: u.id, item: o.item, label: o.label, amount: 0, method: "Free", ref: o.ref,
    proof_path: null, course_ids: o.courseIds, university: o.university ?? null, program: o.program ?? null,
  });
  if (error) throw new Error("Could not submit the request. Please try again.");
  updateLocal((s) => log(s, `Free access requested for ${o.label} — pending approval`));
  await refreshCloud();
}
export async function setOrderStatus(id: string, status: OrderStatus) {
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(error.code === "23505" ? "Another active order already uses this reference." : error.message);
  await refreshCloud();
}
export async function proofUrl(path: string) {
  const { data } = await supabase.storage.from("payment-proofs").createSignedUrl(path, 600);
  return data?.signedUrl;
}
export async function setOverride(kind: keyof Overrides, id: string, value: string) {
  const k = kind === "prices" ? "price" : kind === "videos" ? "video" : kind === "titles" ? "title" : kind === "free" ? "free" : "pdf";
  const key = `${k}:${id}`;
  const res = value === ""
    ? await supabase.from("content_overrides").delete().eq("key", key)
    : await supabase.from("content_overrides").upsert({ key, kind: k, value });
  if (res.error) throw new Error(res.error.message);
  await refreshCloud();
}
/** True when the admin made this course or package free. */
export const isFree = (overrides: Overrides, id: string) => overrides.free[id] === 1;
/** Price shown for an item: 0 when free, else the admin override or the base price. */
export const itemPrice = (overrides: Overrides, id: string, base: number) =>
  isFree(overrides, id) ? 0 : (overrides.prices[id] ?? base);
/** Admin upload of a video or PDF to private course storage; returns a "storage:<path>" value. */
export async function uploadCourseFile(file: File) {
  const path = `${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
  const { error } = await supabase.storage.from("course-files").upload(path, file);
  if (error) throw new Error(error.message);
  return `storage:${path}`;
}
export async function addChapter(courseId: string, title: string) {
  const { error } = await supabase.from("custom_chapters").insert({ course_id: courseId, title, sort: Date.now() % 1e9 });
  if (error) throw new Error(error.message);
  await refreshCloud();
}
export async function updateChapter(id: string, title: string) {
  const { error } = await supabase.from("custom_chapters").update({ title }).eq("id", id);
  if (error) throw new Error(error.message);
  await refreshCloud();
}
export async function updateLesson(id: string, l: Partial<{ title: string; description: string; video_url: string | null; pdf_url: string | null }>) {
  const { error } = await supabase.from("custom_lessons").update(l).eq("id", id);
  if (error) throw new Error(error.message);
  await refreshCloud();
}
export async function deleteChapter(id: string) {
  await supabase.from("custom_chapters").delete().eq("id", id);
  await refreshCloud();
}
export async function addLesson(chapterId: string, l: { title: string; description: string; video_url: string | null; pdf_url: string | null }) {
  const { error } = await supabase.from("custom_lessons").insert({ chapter_id: chapterId, ...l, sort: Date.now() % 1e9 });
  if (error) throw new Error(error.message);
  await refreshCloud();
}
export async function deleteLesson(id: string) {
  await supabase.from("custom_lessons").delete().eq("id", id);
  await refreshCloud();
}

// Payment dialog open state (shared across pages).
let payOpen: { open: boolean; item?: string | undefined } = { open: false };
const payListeners = new Set<() => void>();
export const openPayment = (item?: string) => {
  payOpen = { open: true, item };
  payListeners.forEach((l) => l());
};
export const closePayment = () => {
  payOpen = { open: false };
  payListeners.forEach((l) => l());
};
export function usePayment() {
  const [s, setS] = useState(payOpen);
  useEffect(() => {
    const l = () => setS(payOpen);
    payListeners.add(l);
    return () => void payListeners.delete(l);
  }, []);
  return s;
}
