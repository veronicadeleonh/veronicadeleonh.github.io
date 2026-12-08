"use client";
// Dark mode + Spec mode. Spec mode outlines every element that has a spec
// (hand-written data-spec, or computed by lib/autospec for markdown content),
// shows its redline on hover anywhere on the page, and lists the semantic
// tokens with their contrast. Both persist per browser (localStorage, optional).
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { semanticColorTokens } from "@/lib/tokens.generated";
import { grade, hex, parse, ratio, tokenColor } from "@/lib/contrast";
import { annotate } from "@/lib/redline";
import { autospec } from "@/lib/autospec";
import { usePathname } from "next/navigation";

const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
type Row = { name: string; value: string; contrast: number | null; pair: string };

export default function SpecControls() {
  const [dark, setDark] = useState(false);
  const [spec, setSpec] = useState(false);
  const [list, setList] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const ov = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => { setDark(store.get("theme") === "dark"); setMounted(true); }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    store.set("theme", dark ? "dark" : "light");
    if (list) measure();
    window.dispatchEvent(new Event("themechange"));
  }, [dark]); // eslint-disable-line react-hooks/exhaustive-deps

  // Page-wide redline while Spec mode is on. The hero stage handles its own pieces.
  useEffect(() => {
    document.documentElement.dataset.specMode = spec ? "on" : "off";
    window.dispatchEvent(new Event("specchange"));
    if (!spec) { if (ov.current) ov.current.innerHTML = ""; setList(false); return; }
    const layer = ov.current!;
    autospec();
    const size = () => { layer.style.height = document.documentElement.scrollHeight + "px"; };
    size();
    let current: HTMLElement | null = null;
    const onOver = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-spec]");
      if (!el || el.closest(".stage")) { if (current && !el) { current = null; layer.innerHTML = ""; } return; }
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

  // New page while Spec mode is on: annotate its content too (after it renders).
  useEffect(() => { if (spec) requestAnimationFrame(() => autospec()); }, [pathname, spec]);

  function measure() {
    const b = document.body;
    const bg = parse(tokenColor("--color-bg", b)).slice(0, 3);
    setRows(semanticColorTokens.map(({ name }) => {
      const value = tokenColor(name, b);
      const isText = /^--color-(text|accent|on-accent|redline|tag-.*-text|note-dot|highlight)/.test(name);
      const onAccent = name === "--color-on-accent";
      const pair = onAccent ? parse(tokenColor("--color-accent", b)).slice(0, 3) : bg;
      return { name, value: hex(value), contrast: isText ? ratio(parse(value).slice(0, 3), pair) : null, pair: onAccent ? "--color-accent" : "--color-bg" };
    }));
  }

  return (
    <>
      <div className="nav-controls">
        <button className="ib" aria-pressed={dark} aria-label="Dark mode" onClick={() => setDark(!dark)}
          data-name="Dark mode toggle" data-spec="border:--color-border|text:--color-text|radius:--radius-base">◐</button>
        <button className="ib spec-btn" aria-pressed={spec} onClick={() => setSpec(!spec)}
          data-name="Spec mode toggle" data-spec="border:--color-border|text:--color-text|radius:--radius-base">
          <span aria-hidden="true">{"{}"}</span> Spec
        </button>
      </div>
      {mounted && createPortal(<div className="spec-layer" ref={ov} aria-hidden="true" />, document.body)}
      {spec && (
        <div className="spec-bar" role="region" aria-label="Spec mode">
          <p><b>Spec mode</b> · hover anything outlined to see its tokens and contrast.</p>
          <button className="ib" aria-expanded={list} onClick={() => { const n = !list; setList(n); if (n) measure(); }}>
            {list ? "Hide tokens" : "All colour tokens"}
          </button>
          {list && (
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
          )}
        </div>
      )}
    </>
  );
}
