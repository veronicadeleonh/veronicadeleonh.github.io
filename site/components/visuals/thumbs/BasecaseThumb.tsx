// Basecase: from the Confluence brief (back) to the interactive demo app on a tablet (front).
import Slab from "./Slab";

// Stacked bars, bottom to top: orange, dark blue, mid blue (as in the demo app).
const BARS = [[6, 44, 14], [6, 50, 16], [7, 56, 18], [7, 62, 20]];

export default function BasecaseThumb({ lit }: { lit?: boolean } = {}) {
  return (
    <div className={lit ? "ct ct-basecase is-lit" : "ct ct-basecase"} aria-hidden="true" data-name="Case thumbnail" data-spec="face:--color-bg|rest:--color-text|hover:--color-annotation">
      <div className="ct-stage">
        <Slab w={104} h={86} d={9} x={44} y={14} far>
          <div className="bc-conf" />
          <i className="ct-line bc-link" style={{ width: "50%" }} />
          <i className="ct-line is-strong" style={{ width: "70%" }} />
          <div className="ct-row" style={{ marginTop: "calc(var(--u) * 5)" }}>
            <div style={{ flex: 1.4 }}>
              {["60%", "100%", "90%", "40%", "70%", "55%"].map((w, i) => <i key={i} className="ct-line" style={{ width: w }} />)}
            </div>
            <div className="bc-sketch"><i /><i /></div>
          </div>
        </Slab>
        <Slab w={180} h={112} d={14} x={116} y={20} r={7} front="bc-tablet">
          <div className="bc-screen">
            <div className="bc-side">
              <i className="ct-line" style={{ width: "70%" }} />
              {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className={i === 3 ? "bc-nav is-on" : "bc-nav"} />)}
            </div>
            <div className="bc-main">
              <i className="ct-line is-strong" style={{ width: "40%" }} />
              {[0, 1, 2].map((i) => <i key={i} className="ct-line" style={{ width: "100%" }} />)}
              <div className="bc-chart">
                {BARS.map(([a, b, c], i) => (
                  <span key={i}><i style={{ height: `${a}%` }} /><i style={{ height: `${b}%` }} /><i style={{ height: `${c}%` }} /></span>
                ))}
                <span className="bc-legend"><i /><i /><i /></span>
              </div>
            </div>
          </div>
        </Slab>
        <svg className="ct-arrow" viewBox="0 0 330 142" aria-hidden="true">
          <path d="M78 106 Q 80 126 108 126" />
          <path d="M103 121.5 L108 126 L103 130.5" />
        </svg>
      </div>
    </div>
  );
}
