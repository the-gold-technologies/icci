// Splits the HTML pasted into SEO › Global (custom header / footer scripts) into its top-level tags,
// so each <script>, <meta>, <link>, <style> and <noscript> can be rendered as a real element in the
// right place (<head> or the end of <body>). Any number of tags can be pasted one after another.

export type CodeTag = {
  tag: string;
  attrs: Record<string, string | true>;
  /** Raw inner content (script/style/noscript body), or raw HTML for `tag: "html"`. */
  content: string;
};

/** Tags that are valid inside <head>. Anything else is only rendered in <body>. */
export const HEAD_TAGS = new Set([
  "script",
  "noscript",
  "style",
  "meta",
  "link",
  "base",
]);

const VOID_TAGS = new Set(["meta", "link", "base"]);
const RAW_TAGS = new Set(["script", "style", "noscript"]);

function parseAttrs(source: string): Record<string, string | true> {
  const attrs: Record<string, string | true> = {};
  const re = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const m of source.matchAll(re)) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? true;
  }
  return attrs;
}

export function parseCustomCode(html: string | null | undefined): CodeTag[] {
  if (!html?.trim()) return [];
  const out: CodeTag[] = [];
  // Comments are dropped; script/style/noscript keep everything up to their closing tag;
  // meta/link/base are void; anything else (e.g. a widget <div>) is kept as raw HTML.
  const re =
    /<!--[\s\S]*?-->|<(script|style|noscript)\b([^>]*)>([\s\S]*?)<\/\1\s*>|<(meta|link|base)\b([^>]*?)\/?>|([^<]+|<(?!!--|(?:script|style|noscript|meta|link|base)\b)[^<]*)/gi;
  let raw = "";
  const flush = () => {
    if (raw.trim()) out.push({ tag: "html", attrs: {}, content: raw.trim() });
    raw = "";
  };
  for (const m of html.matchAll(re)) {
    if (m[0].startsWith("<!--")) continue;
    if (m[1] && RAW_TAGS.has(m[1].toLowerCase())) {
      flush();
      out.push({
        tag: m[1].toLowerCase(),
        attrs: parseAttrs(m[2]),
        content: m[3],
      });
    } else if (m[4] && VOID_TAGS.has(m[4].toLowerCase())) {
      flush();
      out.push({
        tag: m[4].toLowerCase(),
        attrs: parseAttrs(m[5]),
        content: "",
      });
    } else {
      raw += m[0];
    }
  }
  flush();
  return out;
}
