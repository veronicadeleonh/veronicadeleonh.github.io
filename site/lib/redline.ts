// Spec annotations ("redline") for any element with data-spec="role:--token|…".
// data-name labels it, data-c names the text token for the contrast check,
// data-cel points the contrast check at a child (when the element itself is transparent).
import { grade, hex, over, parse, ratio, solidBg, tokenColor } from "./contrast";

const DIMENSIONS = /^(pad|gap|radius|font|size|width)$/;

/** Draws the redline for `el` into `ov`, an absolutely positioned overlay. */
export function annotate(el: HTMLElement, ov: HTMLElement) {
  const hr = ov.getBoundingClientRect(), r = el.getBoundingClientRect();
  const L = r.left - hr.left, T = r.top - hr.top, W = r.width, H = r.height, cs = getComputedStyle(el);
  let h = `<div class="rl-box" style="left:${L}px;top:${T}px;width:${W}px;height:${H}px;border-radius:${cs.borderRadius}"></div>`;
  const p = parseFloat(cs.paddingLeft);
  if (p > 0) h += `<div class="rl-pad" style="left:${L}px;top:${T}px;width:${p}px;height:${H}px"></div>`;
  const specs = (el.dataset.spec || "").split("|").filter(Boolean);
  const tags = specs.map((sp) => {
    const [k, t] = sp.split(":");
    // Values without a token (set by autospec on legacy content) are shown raw and flagged.
    if (!t.startsWith("--")) {
      const sw = k === "size" || k === "font" ? "" : `<i style="background:${t}"></i>`;
      return `<div class="rl-tag rl-raw">${sw}${k} ${t} · no token</div>`;
    }
    const dim = DIMENSIONS.test(k);
    const v = dim ? cs.getPropertyValue(t).trim().split(",")[0].replace(/"/g, "") : hex(tokenColor(t, el));
    return `<div class="rl-tag">${dim ? "" : `<i style="background:var(${t})"></i>`}${k} ${t} ${v}</div>`;
  }).join("");
  const tw = Math.max(W, 340), tl = Math.max(0, Math.min(L, hr.width - tw));
  const above = T > Math.ceil(specs.length / 2) * 22 + 8;
  h += above
    ? `<div class="rl-tags" style="left:${tl}px;bottom:${hr.height - T + 6}px;width:${tw}px;align-content:flex-end">${tags}</div>`
    : `<div class="rl-tags" style="left:${tl}px;top:${T + H + 6}px;width:${tw}px">${tags}</div>`;
  const ce = (el.dataset.cel ? el.querySelector(el.dataset.cel) : el) as HTMLElement;
  const fg = parse(el.dataset.c ? tokenColor(el.dataset.c, ce) : getComputedStyle(ce).color);
  const bg = solidBg(ce);
  const c = ratio(fg[3] < 1 ? over(fg, bg) : fg.slice(0, 3), bg);
  const name = el.dataset.name || "Element";
  h += `<div class="rl-tag rl-lite" style="left:${Math.max(0, L + W - 220)}px;top:${above ? T + H + 6 : T - 24}px">${name} · ${c.toFixed(1)}:1 ${grade(c)}</div>`;
  ov.innerHTML = h;
}
