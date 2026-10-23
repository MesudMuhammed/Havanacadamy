// Site content: packages, testimonials, FAQs, contacts.
// NOTE: package prices/features and testimonial quotes are placeholders until real ones are supplied.

import { NATURAL_SEM1_IDS } from "@/data/courses";

export type Package = {
  id: string;
  title: string;
  priceETB: number;
  features: string[];
  tags: string;
  summary: string;
  /** Courses unlocked once an order for this package is approved. */
  courseIds: string[];
  status: "available" | "upcoming";
};

const upcoming = (id: string, title: string, priceETB: number, tags: string, summary: string): Package => ({
  id, title, priceETB, tags, summary, features: [], courseIds: [], status: "upcoming",
});

const NF1_SUMMARY = "Achieve a high GPA and secure your dream department with our First semster Freshman Natural Science Package, a complete bundle that gives you full access to all first semster courses of your freshman year in one powerful package.";

export const PACKAGES: Package[] = [
  {
    id: "natural-freshman-first-semester",
    title: "Natural Freshman First Semester",
    priceETB: 390,
    tags: "freshman",
    summary: NF1_SUMMARY,
    courseIds: NATURAL_SEM1_IDS,
    status: "available",
    features: [
      "Logic and Critical Thinking",
      "General Psychology",
      "General Physics",
      "Mathematics for Natural Science",
      "English Skills 1",
      "Geography of Ethiopia and the Horn",
      "Introduction to History",
    ],
  },
];

export const PACKAGE_DETAIL: Record<string, { description: string[]; learn: string[] }> = {
  "natural-freshman-first-semester": {
    description: [
      NF1_SUMMARY,
      "When you purchase the full package, you’ll enjoy a special discount and gain unlimited access to every course, each carefully prepared with:",
      "High quality video lectures that make complex concepts simple and engaging.",
      "Comprehensive notes and hundreds of previous year questions for deeper understanding.",
      "A Smart Learning Space where you can: Take your own digital notes, Chat and collaborate with other students, and Get instant AI-powered academic support anytime you need help.",
      "This package is more than a course, it’s your complete academic partner for mastering your freshman year in Natural Sciences.",
    ],
    learn: [
      "First Semester Natural Science Package",
      "Get everything you need to succeed in your first semester of university with our Natural Science Freshman Package designed specifically for Ethiopian university students.",
      "🎓 What’s Included? Full Course Coverage: All core first semester courses, including: Logic and Critical Thinking, General Psychology, General Physics, Mathematics for Natural Science, English Skills 1, Geography of Ethiopia and the Horn, Introduction to History.",
      "Emerging Technology and Anthropology, python, App maths 1 for some Universities.",
      "Clear, Easy and well Understandable Video Lectures — well explained and exam-oriented, designed to help you truly understand each topic, not just memorize.",
      "High Yield Summary Notes — short, clear, and exam focused notes tailored for midterm and final exam preparation.",
      "Thousands of Solved Questions — step-by-step solutions to past exam questions, practice tests, and quiz-style exercises.",
      "💻 Smart Learning Environment: Take notes directly while watching videos · Track your progress · Access anytime, anywhere",
      "💬 Community & AI Support: Instantly chat with fellow learners · Get real-time answers from our built-in AI tutor",
      "This package is built to help you understand deeply, prepare effectively, and perform confidently. Join now and take the stress out of your first semester!",
      "Your GPA Matters !",
    ],
  },
};

export const EXAMS = [
  { id: "7", title: "Freshman Natural 1st Semester Exams", tag: "freshman", priceETB: 250 },
  { id: "8", title: "Freshman Social 1st Semester Exams", tag: "freshman", priceETB: 250 },
  { id: "17", title: "Freshman Natural 2nd Semester Exam", tag: "freshman", priceETB: 250 },
  { id: "16", title: "Freshman Social 2nd Semester Exam", tag: "freshman", priceETB: 250 },
  { id: "10", title: "Social · EUEE", tag: "euee", priceETB: 300 },
  { id: "9", title: "Natural · EUEE", tag: "euee", priceETB: 300 },
  { id: "d17", title: "Medicine", tag: "coc", priceETB: 249 },
  { id: "d18", title: "Architecture", tag: "coc", priceETB: 249 },
  { id: "d19", title: "Pharmacy", tag: "coc", priceETB: 249 },
  { id: "d21", title: "Other Health", tag: "coc", priceETB: 249 },
];

export const UNIVERSITIES = [
  "Not placed yet", "Other", "Addis Ababa Science and Technology University (AASTU)", "Addis Ababa University",
  "Adama Science and Technology University (ASTU)", "Adigrat University", "Aksum University", "Ambo University",
  "Arba Minch University", "Arsi University", "Bahir Dar University", "Debre Berhan University", "Debre Markos University",
  "Dilla University", "Dire Dawa University", "Gondar University", "Haramaya University", "Hawassa University",
  "Jigjiga University", "Jimma University", "Mekelle University", "Mettu University", "Mizan-Tepi University",
  "Wachemo University", "Wolaita Sodo University", "Wolkite University", "Wollega University", "Wollo University",
];

// Real payment account: Telebirr only.
export const PAY_ACCOUNTS = [
  { method: "Telebirr", label: "Telebirr", number: "0959233402", name: "Msud" },
];

export const TESTIMONIALS = [
  { name: "Aman", school: "Lideta Campus, Addis Ababa University" },
  { name: "Daniel", school: "School of Commerce (SSC), Addis Ababa University" },
  { name: "Blal", school: "Arsi University" },
  { name: "Bruk", school: "Haramaya University" },
  { name: "Eyob", school: "Jimma University" },
  { name: "Hayat", school: "AASTU" },
];

export const TELEBIRR = ["0959233402"];
// Single contact number: Telebirr line 0959233402.
export const PHONES = ["0959233402"];
export const SUPPORT_EMAIL = "havanacademy111@gmail.com";
export const TELEGRAM = "havan_academy_student_support";
export const SIMULATION_URL = "https://modelexam.et";

export const FAQS = [
  ["How do I pay with Telebirr?", `Send the course or package price to ${TELEBIRR.join(" or ")} (Account Name: Msud), then log in and submit your transaction reference ID and a screenshot via "Submit Payment Proof".`],
  ["How long until my course is activated?", "Your order shows as “Pending verification” until our team checks the payment. Access opens only after it is approved."],
  ["Can I use my account on multiple devices?", "You can log in from your phone or computer, but only one person may use each account."],
  ["Can I share my account?", "No. Accounts are personal; sharing may lead to suspension of access."],
  ["Are there discounts?", "Packages bundle several courses at a lower price than buying each course separately."],
  ["When is support available?", `Contact us on Telegram @${TELEGRAM}, by phone, or by email at ${SUPPORT_EMAIL}.`],
];
