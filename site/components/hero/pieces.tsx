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

// ---------- Deep Lineages · "When did they live?" (an excerpt of the light theme)
const FAMILIES: [string, "carn" | "herb", number, number][] = [
  ["Coelophysidae", "carn", 237, 174.7], ["Plateosauridae", "herb", 237, 201.4], ["Stegosauridae", "herb", 174.7, 100.5],
  ["Brachiosauridae", "herb", 161.5, 110.1], ["Spinosauridae", "carn", 143.1, 72.2], ["Tyrannosauridae", "carn", 89.8, 66],
  ["Hadrosauridae", "herb", 100.5, 66],
];
const BANDS: [string, number, number][] = [["Triassic", 252, 201.4], ["Jurassic", 201.4, 143.1], ["Cretaceous", 143.1, 66]];
/** PhyloPic silhouettes, copied from Deep Lineages (data/processed/silhouettes), with their credit. */
const SIL: Record<string, [string, string]> = {
  Coelophysidae: ["Emily Willoughby", "CC BY-SA 3.0"], Plateosauridae: ["Scott Hartman", "CC BY-NC-SA 3.0"],
  Stegosauridae: ["Scott Hartman", "CC BY-NC-SA 3.0"], Brachiosauridae: ["Scott Hartman", "CC BY-NC-SA 3.0"],
  Spinosauridae: ["Scott Hartman", "CC BY-NC-SA 3.0"], Tyrannosauridae: ["Craig Dylke", "CC0"], Hadrosauridae: ["Will Toosey", "CC BY 4.0"],
};

export function TimeMachine() {
  const [ma, setMa] = useState(68);
  const track = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(220);
  const down = useRef(false);
  const H = 46;

  useEffect(() => {
    const el = track.current!;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const max = Math.max(...DIVERSITY);
  const X = (m: number) => ((252 - m) / 186) * w;
  const Y = (v: number) => H - 1 - (v / max) * (H - 4);
  const pts = DIVERSITY.map((v, i) => `${X(252 - i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const period = (PERIODS.find(([, a, b]) => ma <= a && ma >= b) ?? PERIODS[7])[0];
  const set = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    setMa(Math.round(252 - Math.min(Math.max((clientX - r.left) / r.width, 0), 1) * 186));
  };
  const aliveFams = FAMILIES.filter(([, , a, b]) => ma <= a && ma >= b);
  const alive = aliveFams.length;
  // The followed family: the one alive now that appeared most recently (Tyrannosauridae at 68 Ma).
  const pick = aliveFams.length ? [...aliveFams].sort((p, q) => p[2] - q[2])[0][0] : null;

  return (
    <Piece className="p-dl dl"
      name="Deep Lineages · When did they live?" textToken="--text-2"
      spec="surface:--surface|cursor:--cursor|area:--area|period:--period-*|carnivore:--diet-carn|herbivore:--diet-herb-fill|radius:--radius-lg">
      <div className="top">
        <div>
          <p className="now"><b>{ma} Ma</b> · {period}</p>
          <p className="gen"><b>{DIVERSITY[252 - ma]}</b> genera on record</p>
        </div>
        <figure className="pick" aria-live="polite">
          {pick ? <i className="sil" style={{ ["--src" as string]: `url(/images/dl-sil/${pick}.svg)` }} role="img" aria-label={`${pick} silhouette`} /> : <i className="sil none" aria-hidden="true" />}
          <figcaption>{pick ?? "none of these yet"}</figcaption>
        </figure>
      </div>
      <div className="when no-drag" role="slider" tabIndex={0} aria-label="Time, millions of years ago"
        aria-valuemin={66} aria-valuemax={252} aria-valuenow={ma}
        aria-valuetext={`${ma} million years ago, ${period}: ${alive} of these ${FAMILIES.length} families alive`}
        onPointerDown={(e) => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); set(e.clientX); }}
        onPointerMove={(e) => down.current && set(e.clientX)}
        onPointerUp={() => (down.current = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") { setMa((m) => Math.min(252, m + 1)); e.preventDefault(); }
          if (e.key === "ArrowRight") { setMa((m) => Math.max(66, m - 1)); e.preventDefault(); }
        }}>
        <div className="row head"><span />
          <div className="tr" ref={track}>
            <svg className="area-svg" aria-hidden="true"><polygon className="area" points={`0,${H - 1} ${pts} ${w},${H - 1}`} /></svg>
            <div className="bands" aria-hidden="true">
              {BANDS.map(([n, a2, b2], i) => <span key={n} className={`band p${i}`} style={{ left: X(a2), width: X(b2) - X(a2) }}>{n}</span>)}
            </div>
          </div>
        </div>
        {FAMILIES.map(([n, diet, a2, b2]) => {
          const on = ma <= a2 && ma >= b2;
          return (
            <div key={n} className={`row${on ? " on" : ""}${n === pick ? " pick" : ""}`} aria-hidden="true">
              <span className="fam">{n}</span>
              <div className="tr"><i className={`bar ${diet}`} style={{ left: X(a2), width: Math.max(X(b2) - X(a2), 3) }} /></div>
            </div>
          );
        })}
        <div className="cur-wrap" aria-hidden="true"><span className="cur" style={{ left: X(ma) }} /></div>
      </div>
      <p className="legend"><i className="k carn" /> carnivore <i className="k herb" /> herbivore <span>drag the chart</span></p>
      <p className="credit">Data: Paleobiology Database{pick && <> · Silhouette: {SIL[pick][0]}, PhyloPic ({SIL[pick][1]})</>}</p>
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
