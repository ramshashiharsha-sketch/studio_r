/**
 * Enquiry model, validation and submission adapter.
 *
 * Frontend only: no data is stored anywhere yet. To connect a backend later,
 * set NEXT_PUBLIC_ENQUIRY_ENDPOINT to a URL that accepts multipart/form-data
 * and returns 2xx on success. Until then submitEnquiry() reports
 * { status: "not-configured" } and the UI says so honestly.
 */

export interface EnquiryData {
  name: string;
  phone: string;
  email: string;
  category: string;
  services: string[];
  location: string;
  area: string;
  areaUnit: "sq ft" | "sq m" | "acres";
  budget: string;
  timeline: string;
  description: string;
  files: File[];
  consent: boolean;
}

export const emptyEnquiry: EnquiryData = {
  name: "",
  phone: "",
  email: "",
  category: "",
  services: [],
  location: "",
  area: "",
  areaUnit: "sq ft",
  budget: "",
  timeline: "",
  description: "",
  files: [],
  consent: false,
};

export const BUDGETS = ["Under ₹50 L", "₹50 L – ₹1 Cr", "₹1 – 3 Cr", "₹3 – 10 Cr", "₹10 Cr +", "Not sure yet"];
export const TIMELINES = ["Immediately", "Within 3 months", "3 – 6 months", "6 – 12 months", "Exploring"];

export const FILE_RULES = {
  maxFiles: 3,
  maxBytes: 10 * 1024 * 1024,
  accept: [".pdf", ".jpg", ".jpeg", ".png", ".webp", ".dwg", ".zip"],
};

export type Errors = Partial<Record<keyof EnquiryData, string>>;

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validatePhone(v: string) {
  const digits = v.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export function validateFile(f: File): string | null {
  const ext = "." + (f.name.split(".").pop() ?? "").toLowerCase();
  if (!FILE_RULES.accept.includes(ext)) return `${f.name}: unsupported type`;
  if (f.size > FILE_RULES.maxBytes) return `${f.name}: larger than 10 MB`;
  return null;
}

/** Field groups validated per step. */
export const STEP_FIELDS: (keyof EnquiryData)[][] = [
  ["name", "phone", "email"],
  ["category", "services", "location", "area"],
  ["budget", "timeline"],
  ["description", "files", "consent"],
  [],
];

export function validate(d: EnquiryData, fields: (keyof EnquiryData)[]): Errors {
  const e: Errors = {};
  for (const f of fields) {
    switch (f) {
      case "name":
        if (d.name.trim().length < 2) e.name = "Please enter your full name.";
        break;
      case "phone":
        if (!validatePhone(d.phone)) e.phone = "Enter a valid phone / WhatsApp number (10–15 digits).";
        break;
      case "email":
        if (!emailRe.test(d.email.trim())) e.email = "Enter a valid email address.";
        break;
      case "category":
        if (!d.category) e.category = "Choose a project category.";
        break;
      case "services":
        if (d.services.length === 0) e.services = "Select at least one service.";
        break;
      case "location":
        if (d.location.trim().length < 2) e.location = "Where is the site?";
        break;
      case "area":
        if (d.area && !(Number(d.area) > 0)) e.area = "Area should be a positive number.";
        break;
      case "budget":
        if (!d.budget) e.budget = "Choose a budget range.";
        break;
      case "timeline":
        if (!d.timeline) e.timeline = "Choose a timeline.";
        break;
      case "description":
        if (d.description.trim().length < 20) e.description = "Tell us a little more (at least 20 characters).";
        break;
      case "files": {
        if (d.files.length > FILE_RULES.maxFiles) e.files = `Attach up to ${FILE_RULES.maxFiles} files.`;
        const bad = d.files.map(validateFile).find(Boolean);
        if (bad) e.files = bad;
        break;
      }
      case "consent":
        if (!d.consent) e.consent = "Please confirm consent so we can contact you.";
        break;
    }
  }
  return e;
}

export type SubmitResult = { status: "success" } | { status: "error"; message: string } | { status: "not-configured" };

export async function submitEnquiry(d: EnquiryData): Promise<SubmitResult> {
  const endpoint = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT;
  if (!endpoint) return { status: "not-configured" };
  try {
    const body = new FormData();
    (Object.keys(d) as (keyof EnquiryData)[]).forEach((k) => {
      if (k === "files") d.files.forEach((f) => body.append("files", f));
      else if (k === "services") body.append("services", d.services.join(", "));
      else body.append(k, String(d[k]));
    });
    const res = await fetch(endpoint, { method: "POST", body });
    if (!res.ok) return { status: "error", message: `The server responded with ${res.status}.` };
    return { status: "success" };
  } catch {
    return { status: "error", message: "We couldn't reach the server. Check your connection and try again." };
  }
}

/** Plain-text summary used for the email / WhatsApp fallback. */
export function summarise(d: EnquiryData) {
  return [
    `Project enquiry — ${d.name}`,
    `Phone/WhatsApp: ${d.phone}`,
    `Email: ${d.email}`,
    `Category: ${d.category}`,
    `Services: ${d.services.join(", ")}`,
    `Location: ${d.location}`,
    d.area ? `Area: ${d.area} ${d.areaUnit}` : "",
    `Budget: ${d.budget}`,
    `Timeline: ${d.timeline}`,
    "",
    d.description,
    d.files.length ? `\n(${d.files.length} file(s) to share separately)` : "",
  ]
    .filter((l) => l !== "")
    .join("\n");
}
