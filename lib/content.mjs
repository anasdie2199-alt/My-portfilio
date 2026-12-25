// The site's starting content, the shape of every editable field, and the checks run before saving.
export const DEFAULT_CONTENT = {
  profile: {
    name: "Anisur Rahman", initials: "AR", role: "AI Engineer",
    tagline: "Computer engineer · AI engineer", location: "Cumilla, Bangladesh",
    email: "itsanasrahman@yahoo.com", phone: "01613738181", whatsapp: "8801613738181",
    languages: "Bangla · English", photo: "",
    hero_line_1: "Curious by nature.", hero_line_2: "Building with AI.",
    intro: "I’m Anisur Rahman, a computer engineer exploring how Python and AI can turn thoughtful ideas into useful applications.",
    highlight_label: "Education", highlight_text: "Diploma in Computer Engineering · In progress",
    about_heading: "Technology makes sense to me when it helps someone do something better.",
    about_text: "I am studying for my Diploma in Computer Engineering at CCN Polytechnic Institute. I enjoy learning how AI models work, building with Python, and bringing ideas to life through design.\n\nAlongside my technical work, I bring six years of graphic design practice and eight years of experience with Microsoft Office.",
  },
  focus: [
    { title: "AI & machine learning", text: "Learning to develop and test AI models, and exploring the engineering behind useful AI applications.", tags: "AI models, AI applications", icon: "✳", featured: true },
    { title: "Python development", text: "Using Python as my main tool for AI-related projects and practical experiments.", tags: "Python, Problem solving", icon: "</>", featured: false },
    { title: "Graphic Design", text: "Six years of graphic design experience help me think about clarity, composition and the people using a product.", tags: "Graphic design, 6 years", icon: "◈", featured: false },
  ],
  experience: [
    { title: "AI Engineer", company: "AIT", date_label: "PRESENT", duration: "6 MONTHS", summary: "Contributing to AI-related projects with Python, supporting model creation and testing, and helping develop applications that use AI.", points: "Work with Python on AI projects\nHelp create and test AI models\nSupport AI application development" },
  ],
  projects: [],
  education: [
    { title: "Diploma in Computer Engineering", school: "CCN Polytechnic Institute", year: "", status: "IN PROGRESS" },
    { title: "Secondary School Certificate", school: "Ibn Taimiya School and College", year: "2022", status: "COMPLETED" },
    { title: "Junior School Certificate", school: "Ibn Taimiya School and College", year: "2019", status: "COMPLETED" },
  ],
  skills: [
    { name: "Python", detail: "" }, { name: "AI model development", detail: "" },
    { name: "AI application development", detail: "" }, { name: "Graphic design", detail: "6 years" },
    { name: "Microsoft Office", detail: "8 years" }, { name: "AI engineering", detail: "6 months" },
  ],
};

const t = (key, label, max, extra = {}) => ({ key, label, max, type: "text", ...extra });
const area = (key, label, max, extra = {}) => ({ key, label, max, type: "area", ...extra });

export const SCHEMA = {
  profile: {
    label: "Profile",
    groups: [
      ["Personal details", "How people see and contact you.", ["name", "initials", "role", "location", "email", "phone", "whatsapp", "languages", "photo"]],
      ["Top of the website", "The big headline and intro visitors see first.", ["hero_line_1", "hero_line_2", "intro", "highlight_label", "highlight_text"]],
      ["About section", "The “A little about me” part.", ["about_heading", "about_text", "tagline"]],
    ],
    fields: [
      t("name", "Name", 100, { required: true }), t("initials", "Initials", 4, { required: true }),
      t("role", "Job title", 100, { required: true, help: "Shown at the top of the page, e.g. “AI Engineer”." }), t("location", "Location", 100, { required: true }),
      t("email", "Email", 150, { type: "email", required: true }), t("phone", "Phone number", 30, { required: true, help: "Local format, e.g. 01613738181." }),
      t("whatsapp", "WhatsApp number", 30, { help: "With country code, no + or spaces, e.g. 8801613738181. Leave empty to hide the WhatsApp button." }),
      t("languages", "Languages", 100, { required: true }),
      { key: "photo", label: "Photo", type: "image", wide: true, help: "Square photos look best. Leave empty to keep the original photo." },
      t("hero_line_1", "Headline (line 1)", 80, { required: true }), t("hero_line_2", "Headline (line 2, green)", 80, { required: true }),
      area("intro", "Intro text", 400, { required: true, rows: 3 }), t("highlight_label", "Highlight label", 40, { required: true }), t("highlight_text", "Highlight text", 100, { required: true }),
      t("about_heading", "About heading", 150, { required: true, wide: true }), area("about_text", "About text", 3000, { required: true, rows: 6, help: "Leave an empty line between paragraphs." }),
      t("tagline", "Footer line", 150, { required: true }),
    ],
  },
  focus: {
    label: "Focus areas", singular: "focus area", icon: "✳", nav: "◎", intro: "The cards in the “My areas of focus” part of your website.", max: 12, titleKey: "title", list: true, fields: [
      t("title", "Title", 80, { required: true }), area("text", "Description", 300, { required: true }), t("tags", "Tags", 150, { help: "Separate with commas, e.g. Python, Problem solving" }),
      { key: "icon", label: "Icon", type: "choice", options: [["✳", "✳ Spark"], ["</>", "</> Code"], ["◈", "◈ Design"], ["◎", "◎ Target"], ["△", "△ Shape"]] },
      { key: "featured", label: "Highlight this card", type: "check" },
    ],
  },
  experience: {
    label: "Experience", singular: "role", icon: "▤", nav: "▤", intro: "Jobs and roles shown under “Learning by doing”.", max: 20, titleKey: "title", list: true, fields: [
      t("title", "Job title", 100, { required: true }), t("company", "Company", 100, { required: true }),
      t("date_label", "When", 40, { required: true, initial: "PRESENT", help: "e.g. PRESENT or 2025 – 2026" }), t("duration", "Duration", 40, { help: "e.g. 6 MONTHS" }),
      area("summary", "Summary", 500, { required: true }), area("points", "Key points", 1000, { help: "One point per line." }),
    ],
  },
  education: {
    label: "Education", singular: "education record", icon: "▣", nav: "▣", intro: "Your degrees and certificates.", max: 20, titleKey: "title", list: true, fields: [
      t("title", "Degree / certificate", 120, { required: true }), t("school", "Institute", 120, { required: true }), t("year", "Year", 40, { help: "e.g. 2022" }),
      { key: "status", label: "Status", type: "choice", options: [["COMPLETED", "Completed"], ["IN PROGRESS", "In progress"]] },
    ],
  },
  skills: {
    label: "Skills", singular: "skill", icon: "✳", nav: "✳", intro: "The tags under “Tools and skills I bring”.", max: 40, titleKey: "name", list: true, fields: [
      t("name", "Name", 60, { required: true }), t("detail", "Experience", 30, { help: "e.g. 6 years" }),
    ],
  },
  projects: {
    label: "Projects", singular: "project", icon: "◇", nav: "◇", intro: "Your work. The Projects section appears on the website once you add one.", max: 30, titleKey: "title", list: true, fields: [
      t("title", "Title", 100, { required: true }), area("description", "Description", 600, { required: true }),
      t("link", "Project link", 300, { type: "url", help: "Live site, GitHub, etc." }), { key: "image", label: "Screenshot", type: "image", wide: true },
      t("tags", "Tags", 150, { help: "Separate with commas, e.g. Python, AI" }), { key: "published", label: "Show on website", type: "check", initial: true },
    ],
  },
};

export const MEDIA_URL = /^\/media\/[0-9a-f-]{36}\.(jpg|png|webp)$/;

function cleanItem(fields, raw, where) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error(`${where}: not valid.`);
  const out = {};
  for (const f of fields) {
    const v = raw[f.key];
    if (f.type === "check") { out[f.key] = v === true; continue; }
    const s = typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim() : "";
    const name = `${where}: ${f.label}`;
    if (f.type === "choice") { out[f.key] = f.options.some(([o]) => o === s) ? s : f.options[0][0]; continue; }
    if (f.type === "image") {
      if (s && !MEDIA_URL.test(s)) throw new Error(`${name} is not a valid upload.`);
      out[f.key] = s; continue;
    }
    if (f.required && !s) throw new Error(`${name} is needed.`);
    if (s.length > f.max) throw new Error(`${name} is too long (${s.length} of ${f.max} characters).`);
    if (f.type === "url" && s && !/^https?:\/\/[^\s]+$/i.test(s)) throw new Error(`${name} must start with https://`);
    if (f.type === "email" && s && !/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(s)) throw new Error(`${name} is not a valid email.`);
    out[f.key] = s;
  }
  return out;
}

export function cleanSection(key, raw) {
  const s = Object.hasOwn(SCHEMA, key) ? SCHEMA[key] : null;
  if (!s) throw new Error("Unknown section.");
  if (!s.list) return cleanItem(s.fields, raw, s.label);
  if (!Array.isArray(raw)) throw new Error(`${s.label}: not valid.`);
  if (raw.length > s.max) throw new Error(`${s.label}: at most ${s.max}.`);
  return raw.map((r, i) => cleanItem(s.fields, r, `${s.label} ${i + 1}`));
}
