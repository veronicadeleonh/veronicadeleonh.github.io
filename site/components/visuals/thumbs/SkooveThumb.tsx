// Skoove: from the Help Center article (back) to the pricing page (front).
import Slab from "./Slab";

export default function SkooveThumb({ lit }: { lit?: boolean } = {}) {
  return (
    <div className={lit ? "ct ct-skoove is-lit" : "ct ct-skoove"} aria-hidden="true" data-name="Case thumbnail" data-spec="face:--color-bg|rest:--color-text|hover:--color-annotation">
      <div className="ct-stage">
        <Slab w={70} h={90} d={9} x={54} y={14} far>
          <div className="sk-help"><i /></div>
          {["70%", "100%", "100%", "60%", "100%", "80%"].map((w, i) => <i key={i} className={i === 0 ? "ct-line is-strong" : "ct-line"} style={{ width: w }} />)}
        </Slab>
        <Slab w={176} h={108} d={14} x={108} y={24}>
          <div className="sk-nav"><i className="sk-logo" /><span><i className="sk-ghost" /><i className="sk-cta" /></span></div>
          <i className="ct-line is-strong" style={{ width: "38%", margin: "calc(var(--u) * 5) auto calc(var(--u) * 2)" }} />
          <i className="ct-line" style={{ width: "56%", margin: "0 auto calc(var(--u) * 7)" }} />
          <div className="ct-row">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="sk-card">
                {i === 0 && <i className="sk-trial" />}
                <i className="sk-head" />
                <i className="ct-line is-strong" style={{ width: "60%", margin: "calc(var(--u) * 4) auto" }} />
                <i className={i === 3 ? "sk-btn is-ghost" : "sk-btn"} />
                {(i === 3 ? ["70%"] : ["80%", "65%", "75%"]).map((w, j) => <i key={j} className="ct-line sk-perk" style={{ width: w }} />)}
              </div>
            ))}
          </div>
        </Slab>
        <svg className="ct-arrow" viewBox="0 0 330 142" aria-hidden="true">
          <path d="M80 108 Q 82 126 101 126" />
          <path d="M96 121.5 L101 126 L96 130.5" />
        </svg>
      </div>
    </div>
  );
}
