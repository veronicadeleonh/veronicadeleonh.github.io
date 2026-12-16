// Mondly: the design system she documented to scale to marketing (back),
// feeding an offer screen and the in-app offer banners (front).
import Slab from "./Slab";

function Banner({ x, y, alt, m }: { x: number; y: number; alt?: boolean; m: [number, number] }) {
  return (
    <Slab w={96} h={26} d={6} x={x} y={y} m={m} front={alt ? "mo-banner is-alt" : "mo-banner"}>
      <i className="mo-icon" />
      <span><i className="mo-ink" style={{ width: "80%" }} /><i className={alt ? "mo-pill" : "mo-ink"} style={{ width: "55%" }} /></span>
    </Slab>
  );
}

export default function MondlyThumb({ lit }: { lit?: boolean } = {}) {
  return (
    <div className={lit ? "ct ct-mondly is-lit" : "ct ct-mondly"} aria-hidden="true" data-name="Case thumbnail" data-spec="face:--color-bg|rest:--color-text|hover:--color-annotation">
      <div className="ct-stage">
        <Slab w={112} h={86} d={8} x={40} y={14} far front="mo-ds">
          <div className="mo-sw"><i /><i /><i /><i /></div>
          <div className="mo-type"><b /><span><i className="ct-line is-strong" style={{ width: "70%" }} /><i className="ct-line" /><i className="ct-line" style={{ width: "60%" }} /></span></div>
          <div className="mo-comp"><i /><i /><i /></div>
        </Slab>
        <Slab w={56} h={106} d={8} x={124} y={20} r={6} front="mo-phone">
          <i className="mo-ink" style={{ width: "46%", margin: "calc(var(--u) * 8) auto calc(var(--u) * 5)" }} />
          <i className="mo-big" />
          <span className="mo-timer"><i /><i /><i /></span>
          <i className="mo-plan is-on" /><i className="mo-plan" />
          <i className="mo-cta" />
        </Slab>
        <Banner x={168} y={38} m={[6, -4]} />
        <Banner x={188} y={72} m={[9, 4]} alt />
      </div>
    </div>
  );
}
