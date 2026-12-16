// Deep Lineages: the radial family tree of its Tree view. 531 genera on the rim, the
// families around them in their diet color, then the three lineages. Colors are the
// app's own (data/diet tokens from deep-lineages app/src/global.css), not the portfolio's.
import { FAMILY_ARCS, LINEAGE_ARCS, TREE_LINKS } from "./deepLineagesTree";
import { TYRANNOSAURID_PATH } from "../hero/data";

const pt = (a: number, r: number) => [r * Math.sin(a), -r * Math.cos(a)];
function arc(a0: number, a1: number, r: number, reverse = false) {
  const [x0, y0] = pt(reverse ? a1 : a0, r), [x1, y1] = pt(reverse ? a0 : a1, r);
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} ${reverse ? 0 : 1} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
function band(a0: number, a1: number, r0: number, r1: number) {
  const [ax, ay] = pt(a0, r1), [bx, by] = pt(a1, r1), [cx, cy] = pt(a1, r0), [dx, dy] = pt(a0, r0);
  const big = a1 - a0 > Math.PI ? 1 : 0;
  return `M${ax.toFixed(1)} ${ay.toFixed(1)}A${r1} ${r1} 0 ${big} 1 ${bx.toFixed(1)} ${by.toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}A${r0} ${r0} 0 ${big} 0 ${dx.toFixed(1)} ${dy.toFixed(1)}Z`;
}

export default function DeepLineagesThumb() {
  return (
    <div className="dt dt-deep" aria-hidden="true" data-name="Data project thumbnail" data-spec="source:deep-lineages|diet:--diet-herb,--diet-carn,--diet-other">
      <div className="dt-deep-legend">
        <span><i className="is-herb" />Herbivore</span>
        <span><i className="is-carn" />Carnivore</span>
        <span><i className="is-other" />No data</span>
      </div>
      <svg viewBox="-160 -100 320 200" className="dt-deep-svg">
        <circle r="96" className="dt-deep-lin-bg" />
        {LINEAGE_ARCS.map(([a0, a1, label]) => {
          const mid = (a0 + a1) / 2, flip = mid > Math.PI / 2 && mid < (3 * Math.PI) / 2;
          return (
            <g key={label}>
              <path id={`dl-${label}`} d={arc(a0 + 0.02, a1 - 0.02, flip ? 94.2 : 90.6, flip)} fill="none" />
              <text className="dt-deep-lin-label"><textPath href={`#dl-${label}`} startOffset="50%" textAnchor="middle">{label.toUpperCase()}</textPath></text>
            </g>
          );
        })}
        {FAMILY_ARCS.map(([a0, a1, diet], i) => <path key={i} d={band(a0, a1, 73, 84)} className={`dt-deep-fam is-${diet}`} />)}
        <path d={TREE_LINKS} className="dt-deep-links" />
        <circle r="13" className="dt-deep-center" />
        <svg x="-10" y="-5" width="20" height="8" viewBox="0 0 974 392">
          <g transform="translate(0,392) scale(0.1,-0.1)"><path d={TYRANNOSAURID_PATH} className="dt-deep-sil" /></g>
        </svg>
      </svg>
    </div>
  );
}
