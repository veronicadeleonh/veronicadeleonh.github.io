// Tracing Origins: its globe with the routes from each object's place of origin to the
// museum that holds it today, one color per museum. Geometry and colors from the
// colonial-museum-routes repo (objects.json, colors.ts, Natural Earth countries).
import { LAND, MUSEUM_POINTS, ORIGINS, PIECES, ROUTES } from "./tracingGlobe";

const MUSEUMS: [string, string, string][] = [
  ["met", "The Met", "#c9a227"], ["louvre", "Louvre", "#3d7a8c"], ["qb", "Quai Branly", "#2c5763"], ["bm", "British Museum", "#b23a48"],
];

export default function TracingThumb() {
  return (
    <div className="dt dt-tracing" aria-hidden="true" data-name="Data project thumbnail" data-spec="source:tracing-origins|museum colors:colors.ts">
      <svg viewBox="-160 -100 320 200" className="dt-tr-svg" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="tr-glow"><stop offset="78%" stopColor="#fff" stopOpacity=".9" /><stop offset="100%" stopColor="#fff" stopOpacity="0" /></radialGradient>
        </defs>
        <g transform="translate(30 2) scale(.8)">
          <circle r="128" fill="url(#tr-glow)" />
          <circle r="100" className="dt-tr-water" />
          <path d={LAND} className="dt-tr-land" />
          {MUSEUMS.map(([k, , c]) => <path key={k} d={ROUTES[k]} stroke={c} className="dt-tr-route" />)}
          {MUSEUMS.map(([k, , c]) => ORIGINS[k]?.map((p, i) => { const [x, y] = p.split(","); return <circle key={k + i} cx={x} cy={y} r="1.8" fill={c} className="dt-tr-origin" />; }))}
          {MUSEUMS.map(([k, , c]) => <circle key={k} cx={MUSEUM_POINTS[k][0]} cy={MUSEUM_POINTS[k][1]} r="3.4" fill={c} className="dt-tr-museum" />)}
        </g>
      </svg>
      <div className="dt-tr-chips">{MUSEUMS.map(([k, name, c]) => <span key={k}><i style={{ background: c }} />{name}</span>)}</div>
      <span className="dt-tr-count">{PIECES} pieces</span>
    </div>
  );
}
