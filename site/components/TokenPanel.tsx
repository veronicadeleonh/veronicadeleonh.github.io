"use client";
// Floating design-system panel, bottom-right.
// Inspect: Spec mode (outlines + redline on hover) and every colour token with its contrast.
// Tokens: change a token and the whole site follows. Edits live in this browser only
// (localStorage), per theme, and never touch tokens.json.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { semanticColorTokens } from "@/lib/tokens.generated";
import { grade, hex, parse, ratio, tokenColor } from "@/lib/contrast";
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
];
const FONT_SIZES = ["xs", "sm", "tag", "base", "md", "lg", "hero", "display"];
const SPACES = [1, 2, 3, 4, 5, 6, 7];
const KEY = "token-lab";

type Theme = "light" | "dark";
type Lab = { light: Record<string, string>; dark: Record<string, string>; type: number; space: number };
const EMPTY: Lab = { light: {}, dark: {}, type: 1, space: 1 };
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
    const bgRgb = t === "dark" ? hslToRgb(h, 18 + Math.random() * 20, 7 + Math.random() * 6) : hslToRgb(h, 35 + Math.random() * 45, 93 + Math.random() * 4);
    const toHex = (rgb: number[]) => "#" + rgb.map((x) => x.toString(16).padStart(2, "0")).join("");
    const picks: Record<string, string> = {
      "--color-bg": toHex(bgRgb),
      "--color-text": accessibleRandom(bgRgb, 12, h, 7),
      "--color-text-secondary": accessibleRandom(bgRgb, 12, h, 4.6),
    };
    ["--color-accent", "--color-highlight-curiosity", "--color-highlight-systems", "--color-annotation"].forEach((n) => { picks[n] = accessibleRandom(bgRgb); });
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

  // Open: focus into the panel; Esc closes; Tab stays inside; focus returns to the button.
  useEffect(() => {
    if (!open) return;
    const p = panel.current!;
    p.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); return; }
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
          <span aria-hidden="true">{"{ }"}</span> Design tokens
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
                return (
                  <label key={name} className="tp-row">
                    <input type="color" value={v} onChange={(e) => setColor(name, e.target.value)} aria-label={`${label} colour`} />
                    <span className="tp-name">{name.replace("--color-", "")}<small>{label}</small></span>
                    <span className="tp-val">{v}</span>
                    {c === null ? <span /> : <b className={c >= 4.5 ? "ok" : "no"} title={`against ${on}`}>{c.toFixed(1)} {grade(c)}</b>}
                  </label>
                );
              })}
              <p className="tp-group">scale</p>
              <label className="tp-range">
                <span className="tp-name">font-size<small>×{lab.type.toFixed(2)} · base {Math.round(15 * lab.type)}px</small></span>
                <input type="range" min={0.85} max={1.25} step={0.05} value={lab.type} onChange={(e) => update({ ...lab, type: +e.target.value })} />
              </label>
              <label className="tp-range">
                <span className="tp-name">space<small>×{lab.space.toFixed(2)} · space-3 {Math.round(16 * lab.space)}px</small></span>
                <input type="range" min={0.5} max={1.5} step={0.125} value={lab.space} onChange={(e) => update({ ...lab, space: +e.target.value })} />
              </label>
              <div className="tp-actions">
                <button type="button" className="ib" onClick={shuffle}>Shuffle, still AA</button>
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
                      <b className={r.contrast >= 4.5 ? "ok" : "no"} title={`against ${r.pair}`}>{r.contrast.toFixed(1)} {grade(r.contrast)}</b>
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

function hexToRgb(h: string) {
  const m = h.replace("#", "");
  return `rgb(${parseInt(m.slice(0, 2), 16)},${parseInt(m.slice(2, 4), 16)},${parseInt(m.slice(4, 6), 16)})`;
}
