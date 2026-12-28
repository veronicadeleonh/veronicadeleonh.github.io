// WCAG contrast helpers shared by the hero's redline overlay and the tokens panel.
export type RGBA = [number, number, number, number];

export const parse = (c: string): RGBA => {
  const m = c.match(/[\d.]+/g);
  if (!m) return [0, 0, 0, 1];
  return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]];
};
const lum = ([r, g, b]: number[]) => {
  const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
export const over = (fg: RGBA, bg: number[]) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
export const ratio = (a: number[], b: number[]) => {
  const A = lum(a), B = lum(b);
  return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05);
};
export const hex = (c: string) => {
  const v = parse(c);
  return "#" + v.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, "0")).join("") + (v[3] < 1 ? ` ${Math.round(v[3] * 100)}%` : "");
};
/** Resolved colour of a custom property, read inside `scope` so product-scoped tokens resolve. */
export function tokenColor(token: string, scope: Element): string {
  const p = document.createElement("i");
  p.style.cssText = `display:none;color:var(${token})`;
  scope.append(p);
  const c = getComputedStyle(p).color;
  p.remove();
  return c;
}
/** The opaque background behind `el`, compositing translucent layers. */
export function solidBg(el: Element): number[] {
  let e: Element | null = el;
  const stack: RGBA[] = [];
  while (e) {
    const c = parse(getComputedStyle(e).backgroundColor);
    if (c[3] > 0) stack.push(c);
    if (c[3] === 1) break;
    e = e.parentElement;
  }
  let base = stack.length && stack[stack.length - 1][3] === 1 ? stack.pop()!.slice(0, 3) : [255, 255, 255];
  while (stack.length) base = over(stack.pop()!, base);
  return base;
}
export const grade = (c: number) => (c >= 4.5 ? "AA" : c >= 3 ? "AA large" : "fail");
/** Tokens only used as large text (the 34-48px headline), so WCAG asks 3:1 instead of 4.5:1. */
const LARGE_TEXT_ONLY = ["--color-highlight-curiosity", "--color-highlight-systems"];
/** The AA threshold for a token where it is actually used. */
export const minContrast = (name: string) => (LARGE_TEXT_ONLY.includes(name) ? 3 : 4.5);
/** Why a token passes or fails, for a tooltip. */
export const contrastNote = (name: string, on: string) =>
  `against ${on} · ${minContrast(name) === 3 ? "used as large text only (headline), needs 3:1" : "used as body-size text, needs 4.5:1"}`;
