// Content manifest: Course → Subject → Chapter → Lesson.
// To plug in media later, set `videoUrl` (embed URL, e.g. YouTube/Vimeo/Bunny)
// and `pdfUrl` (hosted file link) on any lesson. Leave undefined until ready.

export type Lesson = {
  id: string;
  title: string;
  description: string;
  duration: string;
  videoUrl?: string;
  pdfUrl?: string;
};
export type Chapter = { id: string; title: string; lessons: Lesson[] };
export type Subject = { id: string; title: string; chapters: Chapter[] };
export type Category = "Freshman" | "G11" | "G12" | "COC" | "Soluzion" | "UAT";
export type Course = {
  id: string;
  title: string;
  category: Category;
  priceETB: number;
  instructor: string;
  summary: string;
  /** "available" = sold now (Natural Freshman 1st semester); "upcoming" = listed but not for sale yet. */
  status: "available" | "upcoming";
  subjects: Subject[];
};

// The 7 Natural Freshman First-Semester subjects currently sold (individually or in the package).
export const NATURAL_SEM1_IDS = [
  "history-ethiopia-horn",
  "geography-ethiopia-horn",
  "communicative-english",
  "general-physics",
  "logic-critical-thinking",
  "general-psychology",
  "math-natural-science",
];

export const CATEGORIES: Category[] = ["Freshman", "G11", "G12", "COC", "Soluzion", "UAT"];

// Lessons are video parts only; each part's notes PDF lives on the same lesson (pdfUrl) and is shown in a separate Notes section.
function buildChapters(prefix: string, titles: string[]): Chapter[] {
  return titles.map((t, i) => {
    const id = `${prefix}-c${i + 1}`;
    return {
      id,
      title: `Chapter ${i + 1}: ${t}`,
      lessons: [{ id: `${id}-l1`, title: `Chapter ${i + 1} — Part 1`, description: `${t}, part 1.`, duration: "Video" }],
    };
  });
}

// Courses without a published chapter list use numbered chapter slots.
const GENERIC = ["Chapter One", "Chapter Two", "Chapter Three", "Chapter Four"];

function course(
  id: string,
  title: string,
  category: Category,
  price: number,
  chapters: string[] = GENERIC,
  subjects?: { title: string; chapters?: string[] }[],
): Course {
  const subs = subjects ?? [{ title, chapters }];
  return {
    id,
    title,
    category,
    priceETB: price,
    status: NATURAL_SEM1_IDS.includes(id) ? "available" : "upcoming",
    instructor: "Havan Academy Instructors",
    summary: `${title} — clear video lectures, exam-oriented Havan Notes and practice questions with solutions.`,
    subjects: subs.map((s, si) => {
      const sid = `${id}-s${si + 1}`;
      return { id: sid, title: s.title, chapters: buildChapters(sid, s.chapters ?? GENERIC) };
    }),
  };
}

// General Physics — real YouTube lectures per chapter (parts in order).
const PHYSICS_VIDEOS: string[][] = [
  ["https://youtu.be/poHShIBKBnw"],
  ["https://youtu.be/eorgxh0zhqU", "https://youtu.be/CEdQMTs6b_A"],
  ["https://youtu.be/ubhp37YUNC8"],
  ["https://youtu.be/RtOc0B6MHRk", "https://youtu.be/VaeQorvHQ48"],
  ["https://youtu.be/oS-jFBoC5HU", "https://youtu.be/yBCarFhY9Tw"],
  ["https://youtu.be/-q_3hR2qwrc", "https://youtu.be/KKV0XL2OksI"],
];

// Video list per course: a number = "Chapter N" with that many parts; a string = a named single video.
type Spec = (number | string)[];
const ch = (...parts: number[]): Spec => parts;

const VIDEO_SPECS: Record<string, Spec> = {
  "geography-ethiopia-horn": ch(1, 2, 1, 1, 2, 2, 2, 1),
  "history-ethiopia-horn": ch(1, 2, 2, 2, 2, 2),
  "communicative-english": [
    "Introduction", "Modal with Infinitive & Present Perfect Tense", "Tense Part 1", "Tense Part 2", "Denotation and Connotation",
  ],
  "logic-critical-thinking": ["Introduction to Logic", 1, 2, 2, 2, 6, 2],
  "general-psychology": ch(2, 3, 2, 2, 1, 2, 2, 1, 2, 1, 2),
  "math-natural-science": ch(4, 3, 3, 3),
  "general-physics": ch(1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1),
};

function applySpec(c: Course, spec: Spec, videos: string[][] = []): Course {
  const sid = `${c.id}-s1`;
  let n = 0;
  c.subjects[0]!.chapters = spec.map((entry, i) => {
    const id = `${sid}-c${i + 1}`;
    if (typeof entry === "string") {
      return { id, title: entry, lessons: [{ id: `${id}-l1`, title: entry, description: `${c.title}: ${entry}.`, duration: "Video" }] };
    }
    n++;
    const num = n;
    const lessons: Lesson[] = Array.from({ length: entry }, (_, j) => ({
      id: `${id}-l${j + 1}`,
      title: entry === 1 ? `Chapter ${num}` : `Chapter ${num} — Part ${j + 1}`,
      description: `${c.title} chapter ${num}${entry === 1 ? "" : `, part ${j + 1}`}.`,
      duration: "Video",
      ...(videos[num - 1]?.[j] ? { videoUrl: videos[num - 1]![j]! } : {}),
    }));
    return { id, title: `Chapter ${num}`, lessons };
  });
  return c;
}

function physicsCourse(): Course {
  return course("general-physics", "General Physics", "Freshman", 100);
}

// Accepts youtu.be / watch?v= / shorts / embed links or a raw ID; returns an embed URL, else the input.
export function toEmbedUrl(url: string): string {
  const m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) ?? url.match(/^([\w-]{11})$/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1&playsinline=1&vq=hd720` : url;
}

export const COURSES: Course[] = [
  course("general-psychology", "General Psychology", "Freshman", 100, [
    "Essence of Psychology", "Biological Basis of Behavior", "Sensation & Perception", "Learning Theories",
    "Memory & Forgetting", "Motivation & Emotion", "Personality", "Psychological Disorders",
  ]),
  course("logic-critical-thinking", "Logic and Critical Thinking", "Freshman", 100, [
    "Introducing Philosophy & Logic", "Basic Concepts of Arguments", "Informal Fallacies", "Categorical Propositions", "Syllogisms",
  ]),
  course("computer-programming", "Computer Programming (Python / C++)", "Freshman", 100, [
    "Problem Solving", "Data Types & Variables", "Control Structures", "Functions", "Object-Oriented Concepts", "File Handling",
  ]),
  course("general-biology", "General Biology", "Freshman", 100),
  course("organic-chemistry", "Organic Chemistry", "Freshman", 150),
  course("communicative-english", "Communicative English Skills 1", "Freshman", 100),
  course("geography-ethiopia-horn", "Geography of Ethiopia and the Horn", "Freshman", 100),
  course("math-natural-science", "Mathematics for Natural Science", "Freshman", 100),
  course("general-chemistry", "General Chemistry", "Freshman", 100),
  course("entrepreneurship", "Entrepreneurship", "Freshman", 100),
  course("moral-citizenship", "Moral and Citizenship Education", "Freshman", 100),
  course("history-ethiopia-horn", "History of Ethiopia and the Horn", "Freshman", 100),
  course("inclusiveness", "Inclusiveness", "Freshman", 100),
  course("math-social-science", "Mathematics for Social Science", "Freshman", 100),
  course("applied-math-1", "Applied Mathematics 1", "Freshman", 100),
  course("anthropology", "Anthropology", "Freshman", 100),
  course("global-trends", "Global Trends", "Freshman", 100),
  course("economics", "Economics", "Freshman", 100),
  course("emerging-technology", "Emerging Technology", "Freshman", 100),
  physicsCourse(),
  course("g11-national-prep", "Grade 11 National Exam Prep", "G11", 100, GENERIC, [
    { title: "Biology" }, { title: "Chemistry" }, { title: "Physics" }, { title: "History" }, { title: "Economics" },
  ]),
  course("g12-national-prep", "Grade 12 National Exam Prep", "G12", 100, GENERIC, [
    { title: "Biology" }, { title: "Chemistry" }, { title: "Physics" }, { title: "History" }, { title: "Economics" },
  ]),
  course("uat-tutorial", "UAT Tutorial Preparation", "UAT", 100),
  course("coc-exam", "COC Exam Modules", "COC", 100),
  course("havan-soluzion", "Havan Soluzion — Questions with Solutions", "Soluzion", 100),
];

// Only the 7 Natural Freshman first-semester subjects are offered.
for (let i = COURSES.length - 1; i >= 0; i--) if (!NATURAL_SEM1_IDS.includes(COURSES[i]!.id)) COURSES.splice(i, 1);
for (const c of COURSES) {
  const spec = VIDEO_SPECS[c.id];
  if (spec) applySpec(c, spec, c.id === "general-physics" ? PHYSICS_VIDEOS : []);
}

export const getCourse = (id: string) => COURSES.find((c) => c.id === id);

export function flatLessons(course: Course) {
  return course.subjects.flatMap((s) =>
    s.chapters.flatMap((c) => c.lessons.map((l) => ({ lesson: l, chapter: c, subject: s }))),
  );
}

export const formatETB = (n: number) => `${n.toLocaleString()} ETB`;
