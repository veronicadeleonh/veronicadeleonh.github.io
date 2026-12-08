// Spec mode for content we don't hand-annotate (case studies from markdown,
// About, footer): reads each element's computed styles and writes data-spec
// with the matching token, or the raw value when no token matches.
import { semanticColorTokens, typeTokens } from "./tokens.generated";
import { hex, parse, tokenColor } from "./contrast";

const SELECTOR = [
  "h1", "h2", "h3", "h4", "h5", "p", "li", "a", "img", "figcaption", "dt", "dd", "button", "blockquote", "table", "hr",
  ".tag", ".box-notes", ".intro-details-wrapper", ".cap", ".edge", ".strip",
].map((s) => `main ${s}, footer ${s}`).join(",");

const NAMES: Record<string, string> = {
  H1: "Page title", H2: "Section title", H3: "Heading", H4: "Subheading", H5: "Subheading", P: "Paragraph", LI: "List item",
  A: "Link", IMG: "Image", FIGCAPTION: "Caption", DT: "Label", DD: "Value", BUTTON: "Button", BLOCKQUOTE: "Quote",
  TABLE: "Table", HR: "Divider",
};
const CLASS_NAMES: [string, string][] = [
  ["box-notes", "Note box"], ["tag", "Tag"], ["intro-details-wrapper", "Role · place · year"], ["photo-footnote", "Image caption"],
  ["intro-description", "Intro"], ["cap", "Frame caption"], ["edge", "Frame number"], ["strip", "Film strip"],
];

const key = (c: string) => { const [r, g, b, a] = parse(c); return a === 0 ? "transparent" : `${r},${g},${b},${Math.round(a * 100)}`; };

/** Annotates every candidate element under `root` that has no data-spec yet. */
export function autospec(root: ParentNode = document) {
  const b = document.body;
  const colors = new Map<string, string>();
  for (const { name } of semanticColorTokens) if (!colors.has(key(tokenColor(name, b)))) colors.set(key(tokenColor(name, b)), name);
  const sizes = new Map<string, string>(), families = new Map<string, string>();
  const cs0 = getComputedStyle(document.documentElement);
  for (const t of typeTokens) {
    const v = cs0.getPropertyValue(t).trim();
    if (t.startsWith("--font-size")) sizes.set(v, t); else families.set(v.split(",")[0].replace(/"/g, "").trim(), t);
  }
  const color = (c: string) => colors.get(key(c)) ?? hex(c);

  root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
    if (el.dataset.spec || el.closest(".stage, .spec-bar, .spec-layer")) return;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || el.getBoundingClientRect().width === 0) return;
    const spec: string[] = [];
    const isImg = el.tagName === "IMG" || el.tagName === "HR";
    if (!isImg) {
      const text = color(cs.color);
      spec.push(`text:${text}`);
      if (text.startsWith("--")) el.dataset.c = text;
      const size = cs.fontSize;
      spec.push(`size:${sizes.get(size) ?? size}`);
      const fam = cs.fontFamily.split(",")[0].replace(/"/g, "").trim();
      spec.push(`font:${families.get(fam) ?? fam}`);
    }
    if (key(cs.backgroundColor) !== "transparent") spec.push(`bg:${color(cs.backgroundColor)}`);
    const bw = parseFloat(cs.borderTopWidth) || parseFloat(cs.borderLeftWidth);
    const bc = parseFloat(cs.borderTopWidth) ? cs.borderTopColor : cs.borderLeftColor;
    if (bw > 0 && key(bc) !== "transparent") spec.push(`border:${color(bc)}`);
    el.dataset.spec = spec.join("|");
    el.dataset.auto = "";
    if (!el.dataset.name) el.dataset.name = CLASS_NAMES.find(([c]) => el.classList.contains(c))?.[1] ?? NAMES[el.tagName] ?? "Element";
  });
}
