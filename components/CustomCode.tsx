import { createElement } from "react";
import { HEAD_TAGS, parseCustomCode } from "@/lib/customCode";

// HTML attribute names that React spells differently.
const REACT_PROPS: Record<string, string> = {
  class: "className",
  charset: "charSet",
  crossorigin: "crossOrigin",
  "http-equiv": "httpEquiv",
  nomodule: "noModule",
  referrerpolicy: "referrerPolicy",
  fetchpriority: "fetchPriority",
  hreflang: "hrefLang",
  imagesizes: "imageSizes",
  imagesrcset: "imageSrcSet",
};
const BOOLEAN_ATTRS = new Set(["async", "defer", "nomodule", "disabled"]);

/**
 * Renders custom code from the CMS as real elements, so scripts run in the place they were meant for.
 * `placement="head"` must be rendered inside <head> and keeps only head-safe tags; `placement="body"`
 * renders everything (e.g. a widget's <div>) at the point it is placed.
 */
export default function CustomCode({
  html,
  placement,
}: {
  html: string | null | undefined;
  placement: "head" | "body";
}) {
  const tags = parseCustomCode(html).filter(
    (t) => placement === "body" || HEAD_TAGS.has(t.tag),
  );
  if (!tags.length) return null;

  return tags.map(({ tag, attrs, content }, i) => {
    const key = `${placement}-${i}`;
    if (tag === "html")
      return (
        <div
          key={key}
          style={{ display: "contents" }}
          dangerouslySetInnerHTML={{ __html: content }}
        />
      );

    const props: Record<string, unknown> = { key };
    for (const [name, value] of Object.entries(attrs)) {
      // A bare attribute (`async`, `data-cfasync`) is a boolean only where React treats it as one
      props[REACT_PROPS[name] ?? name] =
        value === true && !BOOLEAN_ATTRS.has(name) ? "" : value;
    }
    if (content) props.dangerouslySetInnerHTML = { __html: content };
    return createElement(tag, props);
  });
}
