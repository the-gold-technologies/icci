// Legal pages. Their content (title, "last updated" date and the policy text as HTML) is edited in the
// CMS under Pages › Privacy Policy / Terms & Conditions / Cookie Policy (section "LegalContentSection").

export const LEGAL_PAGES = [
  { slug: "privacy-policy", path: "/privacy-policy", label: "Privacy Policy" },
  { slug: "terms-and-conditions", path: "/terms-and-conditions", label: "Terms & Conditions" },
  { slug: "cookie-policy", path: "/cookie-policy", label: "Cookie Policy" },
] as const;

export type LegalPageInfo = (typeof LEGAL_PAGES)[number];

/** localStorage key holding the visitor's cookie choice (also listed in the Cookie Policy). */
export const CONSENT_KEY = "icci-cookie-consent";

/** Removes anything that could run script from CMS rich text (the editor itself only produces safe tags). */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|form)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<(script|style|iframe|object|embed|form|meta|link|base)\b[^>]*>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["']?)\s*(javascript|vbscript|data):[^"'\s>]*\2/gi, '$1="#"');
}

const anchor = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();

/** Prepares rich text for display: gives every <h2> an id (returned for the "On this page" list) and wraps tables. */
export function withHeadingAnchors(html: string): {
  html: string;
  headings: { id: string; text: string }[];
} {
  const headings: { id: string; text: string }[] = [];
  const used = new Set<string>(["contact-us"]);
  const out = html.replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, (_m, inner: string) => {
    const text = decode(inner);
    if (!text) return "";
    let id = anchor(inner) || "section";
    for (let n = 2; used.has(id); n++) id = `${anchor(inner)}-${n}`;
    used.add(id);
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  // Wide tables scroll sideways inside their own box on small screens
  const scrollable = out.replace(
    /<table\b[\s\S]*?<\/table>/gi,
    (t) => `<div class="table-scroll" tabindex="0">${t}</div>`,
  );
  return { html: scrollable, headings };
}
