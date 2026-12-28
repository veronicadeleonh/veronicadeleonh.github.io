"use client";
// Home hero: a stage on a cutting-mat mesh with real pieces of three data
// projects. Pieces can be dragged around the stage; hovering one shows its redline. The headline
// sits under the stage. Spec mode (nav) extends the redline to the whole page.
import { useEffect, useRef, useState } from "react";
import { annotate } from "@/lib/redline";
import { Journey, TimeMachine, VolcanoFilters, VolcanoLayers } from "./pieces";
// @ts-ignore -- CSS side-effect import (Next.js handles this stylesheet)
import "./hero.css";

// Positions are for the 1200px stage (>= 1280px viewports); below that the
// specimens flow in a wrap and can't be dragged.
const SPECIMENS = [
  { piece: <TimeMachine />, part: "time machine", left: "4%", top: 48, width: 340 },
  { piece: <VolcanoLayers />, part: "map layers", left: "33%", top: 48, width: 240 },
  { piece: <VolcanoFilters />, part: "filters", left: "55%", top: 250, width: 270 },
  { piece: <Journey />, part: "an object's journey", left: "76%", top: 40, width: 250 },
];

export default function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const ov = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const st = stage.current!, layer = ov.current!;
    let hovered: HTMLElement | null = null;
    let drag: { el: HTMLElement; dx: number; dy: number } | null = null;
    const narrow = () => matchMedia("(max-width: 1279px)").matches;
    const pieces = [...st.querySelectorAll<HTMLElement>(".pc")];
    const enter = (e: Event) => { if (drag || narrow()) return; hovered = e.currentTarget as HTMLElement; annotate(hovered, layer); };
    const leave = () => { if (drag) return; hovered = null; layer.innerHTML = ""; };
    const refresh = () => { if (hovered) annotate(hovered, layer); };

    const down = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".specimen");
      if (!el || narrow() || (e.target as HTMLElement).closest(".no-drag,button,a,[role=slider],.stage-hint")) return;
      const r = el.getBoundingClientRect();
      drag = { el, dx: e.clientX - r.left, dy: e.clientY - r.top };
      el.classList.add("drag"); el.setPointerCapture(e.pointerId);
      st.insertBefore(el, layer); // last moved on top, overlay stays above
      layer.innerHTML = "";
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const sr = st.getBoundingClientRect(), el = drag.el;
      const l = Math.min(Math.max(e.clientX - sr.left - drag.dx, 0), sr.width - el.offsetWidth);
      const t = Math.min(Math.max(e.clientY - sr.top - drag.dy, 0), sr.height - el.offsetHeight);
      el.style.left = l + "px"; el.style.top = t + "px";
      annotate(el.querySelector<HTMLElement>(".pc")!, layer);
    };
    const up = () => { if (drag) { drag.el.classList.remove("drag"); drag = null; } };
    // Dot field: near the cursor the dots are pushed outwards and grow, following the mouse with a little
    // inertia. The canvas only paints that circle over the CSS dots, and only while something moves.
    // Mouse only, motion allowed, and the Customize panel's "dots" pattern (--stage-lens).
    const cv = dots.current!, ctx = cv.getContext("2d")!;
    const probe = document.createElement("i");
    probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;color:var(--stage-dot,var(--color-grid-major));background-color:var(--color-bg);border-top:1px solid color-mix(in srgb,var(--color-text) 45%,transparent)";
    st.append(probe);
    const R = 90, PUSH = 4, TAU = Math.PI * 2;
    let tx = 0, ty = 0, cx = 0, cy = 0, on = 0, target = 0, raf = 0;
    const fieldOk = () => matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches
      && getComputedStyle(st).getPropertyValue("--stage-lens").trim() !== "0";
    const fit = () => {
      const r = st.getBoundingClientRect(), d = devicePixelRatio || 1;
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const frame = () => {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12; on += (target - on) * 0.08;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (on > 0.005) {
        const cs = getComputedStyle(probe), S = parseFloat(getComputedStyle(st).getPropertyValue("--stage-size")) || 16;
        const cover = R + S;
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, cover, 0, TAU); ctx.clip();
        ctx.fillStyle = cs.backgroundColor; ctx.fill();
        const x0 = S / 2 + Math.floor((cx - cover) / S) * S, y0 = S / 2 + Math.floor((cy - cover) / S) * S;
        for (let y = y0; y <= cy + cover + S; y += S) for (let x = x0; x <= cx + cover + S; x += S) {
          const dx = x - cx, dy = y - cy, dist = Math.hypot(dx, dy);
          let f = dist < R ? 1 - dist / R : 0; f = f * f * (3 - 2 * f) * on;
          const k = dist ? (PUSH * f) / dist : 0, px = x + dx * k, py = y + dy * k, rad = 1 + f * 0.7;
          ctx.globalAlpha = 1; ctx.fillStyle = cs.color; ctx.beginPath(); ctx.arc(px, py, rad, 0, TAU); ctx.fill();
          if (f > 0.01) { ctx.globalAlpha = f * 0.5; ctx.fillStyle = cs.borderTopColor; ctx.fill(); }
        }
        ctx.restore();
      }
      const settled = Math.abs(tx - cx) < 0.3 && Math.abs(ty - cy) < 0.3 && Math.abs(target - on) < 0.005;
      raf = settled ? 0 : requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const lens = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fieldOk()) return;
      const r = st.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (on < 0.01) { cx = tx; cy = ty; }
      target = 1; kick();
    };
    const lensOff = () => { target = 0; kick(); };
    const ro = new ResizeObserver(() => { fit(); kick(); });
    ro.observe(st);

    pieces.forEach((t) => { t.addEventListener("pointerenter", enter); t.addEventListener("pointerleave", leave); });
    st.addEventListener("pointerdown", down); st.addEventListener("pointermove", move); st.addEventListener("pointerup", up);
    st.addEventListener("pointermove", lens); st.addEventListener("pointerleave", lensOff);
    window.addEventListener("themechange", refresh);
    return () => {
      pieces.forEach((t) => { t.removeEventListener("pointerenter", enter); t.removeEventListener("pointerleave", leave); });
      st.removeEventListener("pointerdown", down); st.removeEventListener("pointermove", move); st.removeEventListener("pointerup", up);
      st.removeEventListener("pointermove", lens); st.removeEventListener("pointerleave", lensOff);
      window.removeEventListener("themechange", refresh);
      ro.disconnect(); cancelAnimationFrame(raf); probe.remove();
    };
  }, []);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className={`stage${paused ? " paused" : ""}`} ref={stage} role="list" aria-label="Specimens from my data projects">
        <canvas className="stage-dots" ref={dots} aria-hidden="true" />
        {SPECIMENS.map((s, i) => (
          <figure className="specimen" role="listitem" key={s.part}
            style={{ left: s.left, top: s.top, width: s.width }}>
            {s.piece}
          </figure>
        ))}
        <div className="stage-hint">
          <span aria-hidden="true">Drag the specimens · hover to inspect</span>
          <button onClick={() => setPaused(!paused)}>{paused ? "Resume motion" : "Pause motion"}</button>
        </div>
        <div className="ov" ref={ov} />
      </div>
      <div className="hero-text">
        <p className="eb" data-name="Eyebrow" data-spec="font:--font-family-mono|text:--color-text-tertiary|size:--font-size-sm">Product Designer · Berlin</p>
        <h1 id="hero-title" data-name="Headline" data-spec="text:--color-text|font:--font-family-sans|size:--font-size-display">
          Product designer with <span className="hl hl-curiosity">technical curiosity</span> and <span className="hl hl-systems">systems thinking</span>.
        </h1>
        <p className="sub" data-name="Intro" data-c="--color-text-secondary" data-spec="text:--color-text-secondary|size:--font-size-base|gap:--space-4">
          I design B2C products, from conversion and growth to design systems, and build my own projects in code, turning messy datasets into apps people can explore and learn from. Above, real pieces of three of my personal projects, each with its own design system: hover one to see what it&apos;s made of.
        </p>
        <p className="away" data-name="Aside" data-c="--color-text-secondary" data-spec="text:--color-text-secondary|size:--font-size-md">
          🌿 When I am away from the screen I like to travel, write on paper and bring an analog camera with me.
        </p>
      </div>
    </section>
  );
}
