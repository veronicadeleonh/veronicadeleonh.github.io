"use client";
// The five hero pieces. Each keeps its product's own tokens (scoped on .p-dl,
// .p-ve, .p-to in hero.css) and declares what the redline shows via data-spec.
import { useEffect, useRef, useState } from "react";
import { DIVERSITY, PERIODS, VOLCANO_TYPES } from "./data";

type PieceProps = {
  name: string; spec: string; textToken?: string; contrastOn?: string;
  className: string; children: React.ReactNode;
};

/** One specimen. Position and caption come from the board (Hero.tsx). */
export function Piece({ name, spec, textToken, contrastOn, className, children }: PieceProps) {
  return (
    <div className={`pc ${className}`} data-name={name} data-spec={spec} data-c={textToken} data-cel={contrastOn}>
      {children}
    </div>
  );
}

// ---------- Deep Lineages · a simple excerpt of "When did they live?" (light theme)
const FAMILIES: [string, "carn" | "herb", number, number][] = [
  ["Coelophysidae", "carn", 237, 174.7], ["Stegosauridae", "herb", 174.7, 100.5],
  ["Spinosauridae", "carn", 143.1, 72.2], ["Tyrannosauridae", "carn", 89.8, 66],
];
const BANDS: [string, number, number][] = [["Triassic", 252, 201.4], ["Jurassic", 201.4, 143.1], ["Cretaceous", 143.1, 66]];
/** PhyloPic silhouettes, copied from Deep Lineages (data/processed/silhouettes), with their credit. */
const SIL: Record<string, [string, string]> = {
  Coelophysidae: ["Emily Willoughby", "CC BY-SA 3.0"], Stegosauridae: ["Scott Hartman", "CC BY-NC-SA 3.0"],
  Spinosauridae: ["Scott Hartman", "CC BY-NC-SA 3.0"], Tyrannosauridae: ["Craig Dylke", "CC0"],
};

export function TimeMachine() {
  const [ma, setMa] = useState(68);
  const track = useRef<HTMLDivElement>(null);
  const down = useRef(false);
  const pct = (m: number) => ((252 - m) / 186) * 100;
  const period = (PERIODS.find(([, a, b]) => ma <= a && ma >= b) ?? PERIODS[7])[0];
  const set = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    setMa(Math.round(252 - Math.min(Math.max((clientX - r.left) / r.width, 0), 1) * 186));
  };
  // The followed family: the one alive now that appeared most recently (Tyrannosauridae at 68 Ma).
  // Diversity area in a 186 × 40 box, stretched to the track's width.
  const max = Math.max(...DIVERSITY);
  const area = `0,40 ${DIVERSITY.map((v, i) => `${i},${(40 - (v / max) * 38).toFixed(1)}`).join(" ")} 186,40`;
  const alive = FAMILIES.filter(([, , a, b]) => ma <= a && ma >= b);
  const pick = alive.length ? [...alive].sort((p, q) => p[2] - q[2])[0][0] : null;

  return (
    <Piece className="p-dl dl"
      name="Deep Lineages · When did they live?" textToken="--text-2"
      spec="surface:--surface|cursor:--cursor|area:--area|period:--period-*|carnivore:--diet-carn|herbivore:--diet-herb-fill|radius:--radius-lg">
      <div className="top">
        <p className="now"><b>{ma} Ma</b><br />{period}</p>
        <figure className="pick" aria-live="polite">
          {pick ? <i className="sil" style={{ ["--src" as string]: `url(/images/dl-sil/${pick}.svg)` }} role="img" aria-label={`${pick} silhouette`} /> : <i className="sil none" aria-hidden="true" />}
          <figcaption>{pick ?? "no dinosaurs yet"}</figcaption>
        </figure>
      </div>
      <div className="when no-drag" ref={track} role="slider" tabIndex={0} aria-label="Time, millions of years ago"
        aria-valuemin={66} aria-valuemax={252} aria-valuenow={ma}
        aria-valuetext={`${ma} million years ago, ${period}${pick ? `, ${pick}` : ""}`}
        onPointerDown={(e) => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX); }}
        onPointerMove={(e) => down.current && set(e.clientX)}
        onPointerUp={() => (down.current = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") { setMa((m) => Math.min(252, m + 1)); e.preventDefault(); }
          if (e.key === "ArrowRight") { setMa((m) => Math.max(66, m - 1)); e.preventDefault(); }
        }}>
        <svg className="area-svg" viewBox="0 0 186 40" preserveAspectRatio="none" aria-hidden="true">
          <polygon className="area" points={area} vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="bands" aria-hidden="true">
          {BANDS.map(([n, a2, b2], i) => <span key={n} className={`band p${i}`} style={{ left: `${pct(a2)}%`, width: `${pct(b2) - pct(a2)}%` }}>{n}</span>)}
        </div>
        <div className="bars" aria-hidden="true">
          {FAMILIES.map(([n, diet, a2, b2]) => (
            <i key={n} className={`bar ${diet}${n === pick ? " on" : ""}`} style={{ left: `${pct(a2)}%`, width: `${pct(b2) - pct(a2)}%` }} />
          ))}
        </div>
        <span className="cur" aria-hidden="true" style={{ left: `${pct(ma)}%` }} />
      </div>
      <p className="credit"><b>{DIVERSITY[252 - ma]}</b> genera on record · drag the timeline · Data: Paleobiology Database{pick && <> · Silhouette: {SIL[pick][0]}, PhyloPic ({SIL[pick][1]})</>}</p>
    </Piece>
  );
}

// ---------- Volcano Explorer · filters
export function VolcanoFilters() {
  const [types, setTypes] = useState(VOLCANO_TYPES.map(() => true));
  const [recency, setRecency] = useState(0);
  const shown = VOLCANO_TYPES.reduce((s, [, n], i) => s + (types[i] ? n : 0), 0);
  return (
    <Piece className="p-ve ve"
      name="Volcano Explorer · filters" textToken="--color-text-subtle"
      spec="surface:--color-surface-overlay-soft|accent:--color-accent-default|on-accent:--color-text-on-accent|active:--color-status-active|dormant:--color-status-dormant|radius:--radius-sm|pad:--space-12">
      <p className="gl">VOLCANOES</p>
      <div className="row"><span className="st a"><i />Active</span><span className="st d"><i />Dormant</span></div>
      <p className="gl">LAST ERUPTION</p>
      <div className="row row3 no-drag">
        {["ALL", "6 MONTHS", "1 YEAR"].map((l, i) => (
          <button key={l} className="seg" aria-pressed={recency === i} onClick={() => setRecency(i)}>{l}</button>
        ))}
      </div>
      <p className="gl">VOLCANO TYPE</p>
      <div className="chips no-drag">
        {VOLCANO_TYPES.map(([t, n], i) => (
          <button key={t} className="chip" aria-pressed={types[i]}
            onClick={() => setTypes(types.map((v, j) => (j === i ? !v : v)))}>{t} {n}</button>
        ))}
      </div>
      <p className="sh" role="status">Showing {shown} of 83 volcanoes</p>
    </Piece>
  );
}

// ---------- Volcano Explorer · map layer cards (legend = how the globe's marks stay readable)
const BOUNDARIES = [
  { label: "Subduction", color: "#b56cf0", width: 2.5 },
  { label: "Divergent", color: "#4da8da", width: 2, dash: "5 3.5" },
  { label: "Transform", color: "#a0a0c0", width: 2.5, dash: "0.1 4.4" },
];
function Line({ color, width, dash, glow }: { color: string; width: number; dash?: string; glow?: boolean }) {
  return (
    <svg width="24" height="8" viewBox="0 0 24 8" aria-hidden="true">
      {glow && <line x1="2" y1="4" x2="22" y2="4" stroke={color} strokeWidth={7} strokeOpacity={0.25} strokeLinecap="round" />}
      <line x1="2" y1="4" x2="22" y2="4" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} />
    </svg>
  );
}
function LayerCard({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  const [on, setOn] = useState(true);
  return (
    <div className={`lc-item${on ? " active" : ""}`}>
      <button className="lc-btn" aria-pressed={on} onClick={() => setOn(!on)}>
        <span aria-hidden="true">{icon}</span><span className="lc-label">{label}</span><span className={`lc-toggle${on ? " on" : ""}`} />
      </button>
      {on && <div className="lc-legend">{children}</div>}
    </div>
  );
}
export function VolcanoLayers() {
  return (
    <Piece className="p-ve lc"
      name="Volcano Explorer · map layers" textToken="--color-text-subtle" contrastOn=".lc-item"
      spec="surface:--color-surface-overlay-soft|subduction:--color-boundary-subduction|divergent:--color-boundary-divergent|transform:--color-boundary-transform|ring-of-fire:--color-boundary-ring-of-fire|toggle-on:--color-ember-60|radius:--radius-sm">
      <LayerCard icon="🌐" label="Tectonic Plates">
        {BOUNDARIES.map((b) => <span className="lc-li" key={b.label}><Line {...b} />{b.label}</span>)}
      </LayerCard>
      <LayerCard icon="🔥" label="Ring of Fire">
        <span className="lc-li"><Line color="#ff6432" width={2.5} glow />Pacific Ring of Fire</span>
      </LayerCard>
    </Piece>
  );
}

// ---------- Tracing Origins · an object's journey (ObjectDetail timeline)
export function Journey() {
  return (
    <Piece className="p-to od"
      name="Tracing Origins · object journey" textToken="--color-text-muted"
      spec="paper:--color-paper|museum-dot:--bm|flag-bg:--flag-bg|muted:--color-text-muted|ink:--color-ink">
      <div className="od-title">Benin plaque</div>
      <div className="od-sub">British Museum · Benin City</div>
      <div className="tl">
        <div className="tn"><span className="td muted" /><div className="tdt">16th–17th century</div><div className="tlb">Made in Benin City</div></div>
        <div className="flags"><span>Military seizure</span><span>Institutional transfer</span></div>
        <div className="tn"><span className="td" /><div className="tdt">1897</div><div className="tlb">Transfer</div>
          <div className="tds">Taken from the royal palace during the British Punitive Expedition; shipped to London by Sir Ralph Moor.</div></div>
        <div className="tn"><span className="td" /><div className="tdt">1898</div><div className="tlb">Gift</div>
          <div className="tds">Donated to the British Museum by the Foreign Office, in its second batch of plaques.</div></div>
        <div className="tn"><span className="td" /><div className="tdt">Today</div><div className="tlb">British Museum, London</div></div>
      </div>
    </Piece>
  );
}
