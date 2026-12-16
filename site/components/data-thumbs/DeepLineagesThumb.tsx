// Deep Lineages: its "Relatives" circle — every genus from Dinosauria at the centre out
// through lineages, groups and families; dots by the period of the first fossil, the outer
// ring by the family's diet. Colors from deep-lineages app/src/global.css. The centre uses the
// CC0 tyrannosaurid of the hero (the app's own Eoraptor silhouette is CC BY-SA).
import { FAMILY_ARCS, GENERA, GENUS_LINKS, LINEAGE_LABELS, LINKS, RIM } from "./deepLineagesTree";
import { TYRANNOSAURID_PATH } from "../hero/data";

const pt = (a: number, r: number) => [r * Math.sin(a), -r * Math.cos(a)];
function band(a0: number, a1: number, r0: number, r1: number) {
  const [ax, ay] = pt(a0, r1), [bx, by] = pt(a1, r1), [cx, cy] = pt(a1, r0), [dx, dy] = pt(a0, r0);
  const big = a1 - a0 > Math.PI ? 1 : 0;
  return `M${ax.toFixed(1)} ${ay.toFixed(1)}A${r1} ${r1} 0 ${big} 1 ${bx.toFixed(1)} ${by.toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}A${r0} ${r0} 0 ${big} 0 ${dx.toFixed(1)} ${dy.toFixed(1)}Z`;
}
const CR = RIM * 0.26; // centre disc, as in Relatives.tsx

export default function DeepLineagesThumb() {
  return (
    <div className="dt dt-deep" aria-hidden="true" data-name="Data project thumbnail" data-spec="source:deep-lineages|period:--period-tri,--period-jur,--period-cre|diet:--diet-herb,--diet-carn,--diet-other">
      <div className="dt-deep-legend">
        <span className="dt-deep-key-title">First fossil</span>
        <span><i className="is-tri" />Triassic</span><span><i className="is-jur" />Jurassic</span><span><i className="is-cre" />Cretaceous</span>
        <span className="dt-deep-key-title">Ring, diet</span>
        <span><i className="is-herb" />herbivore</span><span><i className="is-carn" />carnivore</span><span><i className="is-other" />no data</span>
      </div>
      <svg viewBox="-160 -100 320 200" className="dt-deep-svg">
        <g transform="translate(30 0)">
          {FAMILY_ARCS.map(([a0, a1, diet], i) => <path key={i} d={band(a0, a1, RIM + 6, RIM + 12)} className={`dt-deep-ring is-${diet}`} />)}
          <path d={LINKS} className="dt-deep-line" />
          <path d={GENUS_LINKS} className="dt-deep-genline" />
          {(Object.keys(GENERA) as (keyof typeof GENERA)[]).map((p) => GENERA[p].map((xy, i) => { const [x, y] = xy.split(","); return <circle key={p + i} cx={x} cy={y} r=".9" className={`dt-deep-dot is-${p}`} />; }))}
          {LINEAGE_LABELS.map(([x, y, label]) => <text key={label} x={x} y={y} textAnchor="middle" className="dt-deep-lin">{label.toUpperCase()}</text>)}
          <circle r={CR} className="dt-deep-centre" />
          <svg x={-CR * .72} y={-CR * .62} width={CR * 1.44} height={CR * .8} viewBox="0 0 974 392">
            <g transform="translate(0,392) scale(0.1,-0.1)"><path d={TYRANNOSAURID_PATH} className="dt-deep-sil" /></g>
          </svg>
          <text y={CR * .5} textAnchor="middle" className="dt-deep-centre-name">Dinosauria</text>
        </g>
      </svg>
    </div>
  );
}
