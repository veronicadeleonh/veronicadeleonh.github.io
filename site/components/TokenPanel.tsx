"use client";
// Floating design-system panel, bottom-right.
// Inspect: Spec mode (outlines + redline on hover) and every colour token with its contrast.
// Tokens: change a token and the whole site follows. Edits live in this browser only
// (localStorage), per theme, and never touch tokens.json.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { semanticColorTokens } from "@/lib/tokens.generated";
import { contrastNote, grade, hex, minContrast, parse, ratio, tokenColor } from "@/lib/contrast";
import { annotate } from "@/lib/redline";
import { autospec } from "@/lib/autospec";

const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  del: (k: string) => { try { localStorage.removeItem(k); } catch { /* private mode */ } },
};

/** Colour roles you can edit, and what each one is checked against. */
const EDITABLE: { name: string; label: string; on: string | null }[] = [
  { name: "--color-text", label: "body copy", on: "--color-bg" },
  { name: "--color-text-secondary", label: "supporting copy", on: "--color-bg" },
  { name: "--color-bg", label: "page", on: null },
  { name: "--color-accent", label: "buttons, badges", on: "--color-bg" },
  { name: "--color-highlight-curiosity", label: "headline hover", on: "--color-bg" },
  { name: "--color-highlight-systems", label: "headline hover", on: "--color-bg" },
  { name: "--color-annotation", label: "diagram callouts", on: "--color-bg" },
  { name: "--color-redline", label: "inspect annotations", on: "--color-bg" },
];
const FONT_SIZES = ["xs", "sm", "tag", "base", "md", "lg", "hero", "display"];
const SPACES = [1, 2, 3, 4, 5, 6, 7];
const KEY = "token-lab";

type Theme = "light" | "dark";
type Grid = { pattern: "dots" | "grid" | "none"; size: number; strength: number };
type Lab = { light: Record<string, string>; dark: Record<string, string>; type: number; space: number; grid?: Grid };
const EMPTY: Lab = { light: {}, dark: {}, type: 1, space: 1 };
/** The hero's background as shipped: dots every 16px at the strength of --color-grid-major (about 10% of the text colour). */
const GRID_DEFAULT: Grid = { pattern: "dots", size: 16, strength: 10 };
/** CSS for the hero stage background, read by hero.css through --stage-pattern and --stage-size. */
function gridCss(g: Grid) {
  const c = `color-mix(in srgb,var(--color-text) ${g.strength}%,transparent)`;
  const image = g.pattern === "none" ? "none"
    : g.pattern === "dots" ? `radial-gradient(circle,${c} 1px,transparent 1.2px)`
    : `linear-gradient(${c} 1px,transparent 1px),linear-gradient(90deg,${c} 1px,transparent 1px)`;
  const size = g.pattern === "grid" ? `${g.size}px ${g.size}px,${g.size}px ${g.size}px` : `${g.size}px ${g.size}px`;
  return `--stage-pattern:${image};--stage-size:${size};--stage-dot:${c};--stage-kind:${g.pattern};--stage-lens:${g.pattern === "none" ? 0 : 1}`;
}
type Row = { name: string; value: string; contrast: number | null; pair: string };

const theme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
const readLab = (): Lab => { try { return { ...EMPTY, ...JSON.parse(store.get(KEY) || "{}") }; } catch { return EMPTY; } };

/** One <style> tag carries every override, so removing it restores the system. */
function applyLab(lab: Lab) {
  let el = document.getElementById("token-lab") as HTMLStyleElement | null;
  const base = getComputedStyle(document.documentElement);
  const scaled: string[] = [];
  if (lab.type !== 1) {
    // Read the system value from a probe without the override, then scale it.
    el && (el.textContent = "");
    FONT_SIZES.forEach((s) => {
      const v = parseFloat(base.getPropertyValue(`--font-size-${s}`));
      if (v) scaled.push(`--font-size-${s}:${Math.round(v * lab.type)}px`);
    });
  }
  if (lab.space !== 1) {
    el && (el.textContent = "");
    SPACES.forEach((s) => {
      const v = parseFloat(base.getPropertyValue(`--space-${s}`));
      if (v) scaled.push(`--space-${s}:${Math.round(v * lab.space)}px`);
    });
  }
  const block = (t: Theme) => Object.entries(lab[t]).map(([k, v]) => `${k}:${v}`).join(";");
  if (lab.grid) scaled.push(gridCss(lab.grid));
  const css = [
    scaled.length ? `:root{${scaled.join(";")}}` : "",
    Object.keys(lab.light).length ? `:root:not([data-theme="dark"]){${block("light")}}` : "",
    Object.keys(lab.dark).length ? `:root[data-theme="dark"]{${block("dark")}}` : "",
  ].join("\n").trim();
  if (!css) { el?.remove(); return; }
  if (!el) { el = document.createElement("style"); el.id = "token-lab"; document.head.append(el); }
  el.textContent = css;
}

/** A random colour that still passes AA (4.5:1) against `bg`. */
/** A colour that passes `min` contrast against `bg`; random hue and saturation unless given. */
function accessibleRandom(bg: number[], sat?: number, hue?: number, min = 4.6): string {
  const h = hue ?? Math.floor(Math.random() * 360), s = sat ?? 55 + Math.random() * 35;
  const dark = ratio([0, 0, 0], bg) > ratio([255, 255, 255], bg); // light background → darken
  for (let l = dark ? 50 : 55; l >= 2 && l <= 98; l += dark ? -2 : 2) {
    const rgb = hslToRgb(h, s, l);
    if (ratio(rgb, bg) >= min) return "#" + rgb.map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  return dark ? "#000000" : "#ffffff";
}
/** The colour closest to `bg` (same hue, low saturation) that just reaches `min` contrast: for borders and quiet text. */
function nearest(bg: number[], h: number, min: number): string {
  const bl = rgbToHsl(bg)[2];
  const dark = ratio([0, 0, 0], bg) > ratio([255, 255, 255], bg);
  for (let l = bl; l >= 0 && l <= 100; l += dark ? -1 : 1) {
    const rgb = hslToRgb(h, 10, l);
    if (ratio(rgb, bg) >= min) return "#" + rgb.map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  return dark ? "#000000" : "#ffffff";
}
function hslToRgb(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((x) => Math.round(x * 255));
}

export default function TokenPanel() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"inspect" | "tokens">("tokens");
  const [spec, setSpec] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [lab, setLab] = useState<Lab>(EMPTY);
  const [values, setValues] = useState<Record<string, string>>({});
  const [mounted, setMounted] = useState(false);
  const [picking, setPicking] = useState<string | null>(null);
  const pickingRef = useRef<string | null>(null);
  pickingRef.current = picking;
  const ov = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Restore saved edits on first load.
  useEffect(() => { const l = readLab(); setLab(l); applyLab(l); setMounted(true); }, []);

  const read = () => {
    const b = document.body;
    const bg = parse(tokenColor("--color-bg", b)).slice(0, 3);
    setValues(Object.fromEntries(EDITABLE.map(({ name }) => [name, hex(tokenColor(name, b)).slice(0, 7)])));
    setRows(semanticColorTokens.map(({ name }) => {
      const value = tokenColor(name, b);
      const isText = /^--color-(text|accent|on-accent|redline|highlight|annotation)/.test(name);
      const onAccent = name === "--color-on-accent";
      const pair = onAccent ? parse(tokenColor("--color-accent", b)).slice(0, 3) : bg;
      return { name, value: hex(value), contrast: isText ? ratio(parse(value).slice(0, 3), pair) : null, pair: onAccent ? "--color-accent" : "--color-bg" };
    }));
  };

  // Re-read values whenever the panel opens, the theme flips or edits change.
  useEffect(() => {
    if (!open) return;
    read();
    const onTheme = () => requestAnimationFrame(read);
    window.addEventListener("themechange", onTheme);
    return () => window.removeEventListener("themechange", onTheme);
  }, [open, lab]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (next: Lab) => {
    setLab(next); applyLab(next);
    if (JSON.stringify(next) === JSON.stringify(EMPTY)) store.del(KEY); else store.set(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("themechange")); // hero redlines and charts re-read colours
  };
  const setColor = (name: string, v: string) => { const t = theme(); update({ ...lab, [t]: { ...lab[t], [name]: v } }); };
  // Shuffle a whole palette: a tinted page and its text, then accents. Every text role keeps AA (4.5:1) on the new page.
  const shuffle = () => {
    const t = theme();
    const h = Math.floor(Math.random() * 360);
    // Either a deep tinted page or a light one, whatever the current theme: text and accents follow.
    const darkPage = Math.random() < 0.5;
    const bgRgb = darkPage ? hslToRgb(h, 18 + Math.random() * 25, 7 + Math.random() * 7) : hslToRgb(h, 35 + Math.random() * 45, 93 + Math.random() * 4);
    const toHex = (rgb: number[]) => "#" + rgb.map((x) => x.toString(16).padStart(2, "0")).join("");
    const picks: Record<string, string> = {
      "--color-bg": toHex(bgRgb),
      "--color-text": accessibleRandom(bgRgb, 12, h, 7),
      "--color-text-secondary": accessibleRandom(bgRgb, 12, h, 4.6),
      "--color-text-tertiary": nearest(bgRgb, h, 3.2),
      "--color-border": nearest(bgRgb, h, 1.25),
      "--color-border-strong": nearest(bgRgb, h, 1.9),
      "--color-surface": nearest(bgRgb, h, 1.06),
      "--color-surface-hover": nearest(bgRgb, h, 1.14),
      "--color-surface-active": nearest(bgRgb, h, 1.25),
      "--color-grid-minor": darkPage ? "#ffffff0d" : "#0000000d",
      "--color-grid-major": darkPage ? "#ffffff1a" : "#0000001a",
    };
    ["--color-accent", "--color-highlight-curiosity", "--color-highlight-systems", "--color-annotation", "--color-redline"].forEach((n) => { picks[n] = accessibleRandom(bgRgb); });
    picks["--color-on-accent"] = picks["--color-bg"]; // text on the accent: the page colour, so it keeps the same AA ratio
    update({ ...lab, [t]: { ...lab[t], ...picks } });
  };
  const reset = () => update(EMPTY);
  const edited = JSON.stringify(lab) !== JSON.stringify(EMPTY);

  // Spec mode: outline everything with a spec and draw its redline on hover.
  useEffect(() => {
    document.documentElement.dataset.specMode = spec ? "on" : "off";
    window.dispatchEvent(new Event("specchange"));
    if (!spec) { if (ov.current) ov.current.innerHTML = ""; return; }
    const layer = ov.current!;
    autospec();
    const size = () => { layer.style.height = document.documentElement.scrollHeight + "px"; };
    size();
    let current: HTMLElement | null = null;
    const onOver = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-spec]");
      if (!el || el.closest(".stage") || el.closest(".tp")) { if (current && !el) { current = null; layer.innerHTML = ""; } return; }
      if (el === current) return;
      current = el; size(); annotate(el, layer);
    };
    const onOut = (e: PointerEvent) => { if (!(e.relatedTarget as HTMLElement | null)?.closest?.("[data-spec]")) { current = null; layer.innerHTML = ""; } };
    const redraw = () => { if (current) annotate(current, layer); };
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    window.addEventListener("themechange", redraw);
    window.addEventListener("resize", size);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("themechange", redraw);
      window.removeEventListener("resize", size);
      layer.innerHTML = "";
    };
  }, [spec]);
  useEffect(() => { if (spec) requestAnimationFrame(() => autospec()); }, [pathname, spec]);

  // Click outside the open colour editor (and its swatch) closes it.
  useEffect(() => {
    if (!picking) return;
    const onDown = (e: PointerEvent) => { if (!(e.target as Element).closest?.(".tp-row-wrap.open")) setPicking(null); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [picking]);
  useEffect(() => { if (!open) setPicking(null); }, [open]);

  // Open: focus into the panel; Esc closes; Tab stays inside; focus returns to the button.
  useEffect(() => {
    if (!open) return;
    const p = panel.current!;
    p.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { if (pickingRef.current) { setPicking(null); return; } setOpen(false); return; }
      if (e.key !== "Tab") return;
      const f = [...p.querySelectorAll<HTMLElement>("button, input, a[href]")].filter((x) => !x.hasAttribute("disabled"));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, tab]);

  const wasOpen = useRef(false);
  useEffect(() => { if (!open && wasOpen.current) btn.current?.focus(); wasOpen.current = open; }, [open]);
  const close = () => setOpen(false);
  // Opening Inspect switches Spec mode on; the switch can still turn it off.
  const go = (t: "inspect" | "tokens") => { setTab(t); if (t === "inspect" && tab !== "inspect") setSpec(true); };
  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tab === "tokens" ? "inspect" : "tokens";
    go(next);
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>(`#tp-tab-${next}`)?.focus());
  };

  if (!mounted) return null;
  return createPortal(
    <>
      <div className="spec-layer" ref={ov} aria-hidden="true" />
      {!open && (
        <button ref={btn} type="button" className="tp-fab" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <svg className="tp-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h7M13 4h1M2 12h3M9 12h5M11 2v4M7 10v4" /></svg> Customize this site
          {(spec || edited) && <i className="tp-dot" aria-label={spec ? "Inspect is on" : "Tokens edited"} />}
        </button>
      )}
      {open && (
        <div ref={panel} className="tp" role="dialog" aria-modal="false" aria-labelledby="tp-title">
          <div className="tp-head">
            <p id="tp-title" className="tp-title">Design system · live</p>
            <button type="button" className="tp-x" onClick={close}>Close <span aria-hidden="true">· esc</span></button>
          </div>
          <div className="tp-tabs" role="tablist" aria-label="Panel">
            {(["tokens", "inspect"] as const).map((t) => (
              <button key={t} id={`tp-tab-${t}`} type="button" role="tab" aria-selected={tab === t} aria-controls={`tp-${t}`}
                tabIndex={tab === t ? 0 : -1} onClick={() => go(t)} onKeyDown={onTabKey}>
                {t === "tokens" ? "Tokens" : "Inspect"}
              </button>
            ))}
          </div>

          {tab === "tokens" && (
            <div id="tp-tokens" role="tabpanel" aria-labelledby="tp-tab-tokens" className="tp-body">
              <p className="tp-note">Change a token and the whole site follows. Only in your browser, {theme()} theme.</p>
              <p className="tp-group">colour</p>
              {EDITABLE.map(({ name, label, on }) => {
                const v = values[name] || "#000000";
                const c = on && values[on] ? ratio(parse(hexToRgb(v)), parse(hexToRgb(values[on]))) : null;
                const isOpen = picking === name;
                return (
                  <div key={name} className={isOpen ? "tp-row-wrap open" : "tp-row-wrap"}>
                    <div className="tp-row">
                      <button type="button" className="tp-swatch" style={{ background: v }} aria-expanded={isOpen} aria-controls={`tp-pick-${name}`}
                        aria-label={`Edit ${label} colour, ${v}`} onClick={() => setPicking(isOpen ? null : name)} />
                      <span className="tp-name">{name.replace("--color-", "")}<small>{label}</small></span>
                      <span className="tp-val">{v}</span>
                      {c === null ? <span /> : <b className={c >= minContrast(name) ? "ok" : "no"} title={contrastNote(name, on!)}>{c.toFixed(1)} {grade(c)}</b>}
                    </div>
                    {isOpen && <ColorEditor id={`tp-pick-${name}`} label={label} value={v} onChange={(x) => setColor(name, x)} />}
                  </div>
                );
              })}
              <p className="tp-group">hero background</p>
              {(() => {
                const g = lab.grid ?? GRID_DEFAULT;
                const setGrid = (patch: Partial<Grid>) => update({ ...lab, grid: { ...g, ...patch } });
                return (
                  <>
                    <div className="tp-range">
                      <span className="tp-name" id="tp-pattern">pattern<small>the canvas behind the hero</small></span>
                      <div className="tp-seg" role="radiogroup" aria-labelledby="tp-pattern">
                        {(["dots", "grid", "none"] as const).map((p) => (
                          <button key={p} type="button" role="radio" aria-checked={g.pattern === p} onClick={() => setGrid({ pattern: p })}>{p}</button>
                        ))}
                      </div>
                    </div>
                    <label className="tp-range">
                      <span className="tp-name">spacing<small>{g.size}px</small></span>
                      <input type="range" min={12} max={32} step={2} value={g.size} disabled={g.pattern === "none"} onChange={(e) => setGrid({ size: +e.target.value })} />
                    </label>
                    <label className="tp-range">
                      <span className="tp-name">strength<small>{g.strength}% of the text colour</small></span>
                      <input type="range" min={4} max={40} step={2} value={g.strength} disabled={g.pattern === "none"} onChange={(e) => setGrid({ strength: +e.target.value })} />
                    </label>
                  </>
                );
              })()}
              <p className="tp-group">scale</p>
              <label className="tp-range">
                <span className="tp-name">font-size<small>×{lab.type.toFixed(2)} · base {Math.round(17 * lab.type)}px</small></span>
                <input type="range" min={0.85} max={1.25} step={0.05} value={lab.type} onChange={(e) => update({ ...lab, type: +e.target.value })} />
              </label>
              <label className="tp-range">
                <span className="tp-name">space<small>×{lab.space.toFixed(2)} · space-3 {Math.round(16 * lab.space)}px</small></span>
                <input type="range" min={0.5} max={1.5} step={0.125} value={lab.space} onChange={(e) => update({ ...lab, space: +e.target.value })} />
              </label>
              <div className="tp-actions">
                <button type="button" className="ib tp-shuffle" onClick={shuffle}>
                  <svg className="tp-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 4.5h3c2 0 3 1 4 3.5s2 3.5 4 3.5h2M12.5 9.5l2 2-2 2M1.5 11.5h3c1 0 1.8-.3 2.4-1M9.1 5.5c.6-.7 1.4-1 2.4-1h3M12.5 2.5l2 2-2 2" /></svg>
                  Shuffle, still AA
                </button>
                <button type="button" className="ib" onClick={reset} disabled={!edited}>Reset</button>
                <a href="/design/" className="tp-link">Full system →</a>
              </div>
            </div>
          )}

          {tab === "inspect" && (
            <div id="tp-inspect" role="tabpanel" aria-labelledby="tp-tab-inspect" className="tp-body">
              <button type="button" className="tp-toggle" role="switch" aria-checked={spec} onClick={() => setSpec(!spec)}>
                <span className="tp-switch" aria-hidden="true"><i /></span> Spec mode
              </button>
              <p className="tp-note">{spec ? "Hover anything outlined to see its tokens and contrast." : "Outline every element and show which token it uses."}</p>
              <p className="tp-group">colour tokens · contrast on {rows[0]?.pair ?? "--color-bg"}</p>
              <div className="token-list">
                {rows.map((r) => (
                  <div className="r" key={r.name}>
                    <i style={{ background: `var(${r.name})` }} />
                    <span>{r.name}</span>
                    <span>{r.value}</span>
                    {r.contrast === null ? <span /> : (
                      <b className={r.contrast >= minContrast(r.name) ? "ok" : "no"} title={contrastNote(r.name, r.pair)}>{r.contrast.toFixed(1)} {grade(r.contrast)}</b>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>,
    document.body,
  );
}

function rgbToHsl([r, g, b]: number[]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, Math.round(l * 100)];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round((h * 60 + 360) % 360), Math.round(s * 100), Math.round(l * 100)];
}

/** In-panel colour editor: hue, saturation and lightness sliders plus a hex field. Replaces the native picker,
    which on macOS opens a system window that only closes with its own X. */
function ColorEditor({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (hex: string) => void }) {
  const [hsl, setHsl] = useState(() => rgbToHsl(parse(hexToRgb(value)).slice(0, 3)));
  const [text, setText] = useState(value);
  const toHex = (h: number, s: number, l: number) => "#" + hslToRgb(h, s, l).map((x) => x.toString(16).padStart(2, "0")).join("");
  // Follow outside changes (Shuffle, Reset) without fighting the sliders' own rounding.
  useEffect(() => {
    setText(value);
    if (toHex(hsl[0], hsl[1], hsl[2]) !== value) setHsl(rgbToHsl(parse(hexToRgb(value)).slice(0, 3)));
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (i: number, n: number) => { const next = [...hsl]; next[i] = n; setHsl(next); onChange(toHex(next[0], next[1], next[2])); };
  const commit = () => {
    const m = text.trim().match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i);
    if (!m) { setText(value); return; }
    const h6 = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
    const hex = "#" + h6.toLowerCase();
    setHsl(rgbToHsl(parse(hexToRgb(hex)).slice(0, 3))); onChange(hex);
  };
  const [h, s, l] = hsl;
  return (
    <div id={id} className="tp-pick" role="group" aria-label={`${label} colour`}>
      <label><span>hue</span><input type="range" min={0} max={360} value={h} onChange={(e) => set(0, +e.target.value)}
        style={{ ["--track" as string]: "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }} /></label>
      <label><span>saturation</span><input type="range" min={0} max={100} value={s} onChange={(e) => set(1, +e.target.value)}
        style={{ ["--track" as string]: `linear-gradient(90deg,${toHex(h, 0, l)},${toHex(h, 100, l)})` }} /></label>
      <label><span>lightness</span><input type="range" min={0} max={100} value={l} onChange={(e) => set(2, +e.target.value)}
        style={{ ["--track" as string]: `linear-gradient(90deg,#000,${toHex(h, s, 50)},#fff)` }} /></label>
      <label><span>hex</span><input type="text" value={text} spellCheck={false} maxLength={7} onChange={(e) => setText(e.target.value)}
        onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }} /></label>
    </div>
  );
}

function hexToRgb(h: string) {
  const m = h.replace("#", "");
  return `rgb(${parseInt(m.slice(0, 2), 16)},${parseInt(m.slice(2, 4), 16)},${parseInt(m.slice(4, 6), 16)})`;
}
