// EyeEm: from the dark marketplace cart (back) to the redesigned checkout (front).
import Slab from "./Slab";

export default function EyeemThumb({ lit }: { lit?: boolean } = {}) {
  return (
    <div className={lit ? "ct ct-eyeem is-lit" : "ct ct-eyeem"} aria-hidden="true" data-name="Case thumbnail" data-spec="face:--color-bg|rest:--color-text|hover:--color-annotation">
      <div className="ct-stage">
        <Slab w={130} h={84} d={9} x={160} y={14} m={[3, -2]} far front="ey-cart">
          <i className="ey-nav" />
          <i className="ct-line is-strong ey-ink" style={{ width: "22%" }} />
          <div className="ct-row">
            <div className="ey-box" style={{ flex: 1.6 }}>
              {[0, 1].map((i) => <div key={i} className="ey-item"><b /><span><i className="ct-line ey-ink" /><i className="ct-line ey-ink" style={{ width: "60%" }} /></span></div>)}
            </div>
            <div className="ey-box" style={{ flex: 1 }}>
              <i className="ct-line ey-ink" /><i className="ct-line ey-ink" style={{ width: "70%" }} />
              <i className="ey-btn" />
            </div>
          </div>
        </Slab>
        <Slab w={150} h={106} d={14} x={44} y={24} m={[-3, 3]}>
          <i className="ct-line is-strong" style={{ width: "14%" }} />
          <i className="ct-line is-strong" style={{ width: "28%", margin: "calc(var(--u) * 6) 0" }} />
          <div className="ct-row">
            <div style={{ flex: 1.5 }}>
              <div className="ey-sec"><i className="ct-line" style={{ width: "40%" }} /></div>
              <div className="ey-sec is-tall"><i className="ct-line" style={{ width: "45%" }} /><span className="ey-fields"><i /><i /><i /></span></div>
              <div className="ey-sec"><i className="ct-line" style={{ width: "50%" }} /></div>
            </div>
            <div className="ey-sec" style={{ flex: 1 }}>
              <i className="ct-line is-strong" style={{ width: "60%" }} />
              <i className="ct-line" /><i className="ct-line" style={{ width: "70%" }} /><i className="ct-line" />
              <i className="ey-btn" /><i className="ey-pay" />
            </div>
          </div>
        </Slab>
        <svg className="ct-arrow" viewBox="0 0 330 142" aria-hidden="true">
          <path d="M238 104 Q 238 126 206 126" />
          <path d="M211 121.5 L206 126 L211 130.5" />
        </svg>
      </div>
    </div>
  );
}
