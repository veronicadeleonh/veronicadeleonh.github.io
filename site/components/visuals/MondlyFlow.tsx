// Mondly: in-app conversion flow for seasonal campaigns, drawn as wireframes.
function Bars({ n, short }: { n: number; short?: boolean }) {
  return <>{Array.from({ length: n }, (_, i) => <i key={i} className={short && i % 2 ? "wf-bar is-short" : "wf-bar"} />)}</>;
}

export default function MondlyFlow() {
  return (
    <figure className="vm" aria-label="Seasonal campaign flow: campaign pop-up, then subscription pop-up, then the App Store drawer">
      <ol className="vm-steps">
        <li className="vm-step">
          <div className="wf-phone" aria-hidden="true">
            <span className="wf-x">×</span>
            <div className="wf-center">
              <i className="wf-bar is-pill" />
              <b className="wf-big">60% OFF</b>
              <i className="wf-bar is-pill" />
              <b className="wf-timer">03:46:12</b>
            </div>
            <div className="wf-bottom"><Bars n={2} short /><span className="wf-btn is-hot">Activate</span></div>
          </div>
          <p className="vm-name">Seasonal campaign pop-up</p>
        </li>
        <li className="vm-step">
          <div className="wf-phone" aria-hidden="true">
            <span className="wf-x">×</span>
            <b className="wf-head">Learn faster with Premium</b>
            <Bars n={2} short />
            <div className="wf-list">{[0, 1, 2].map((i) => <div key={i} className="wf-row"><i className="wf-sq" /><span><Bars n={2} short /></span></div>)}</div>
            <b className="wf-small">Limited offer. 60% off on all plans</b>
            {[0, 1, 2].map((i) => <div key={i} className={i === 2 ? "wf-plan is-hot" : "wf-plan"}><span><Bars n={2} short /></span><span className="wf-chev">›</span></div>)}
          </div>
          <p className="vm-name">Subscription pop-up</p>
        </li>
        <li className="vm-step">
          <div className="wf-phone is-dim" aria-hidden="true">
            <span className="wf-x">×</span>
            <div className="wf-sheet">
              <div className="wf-sheet-head"><b>App Store</b><span>×</span></div>
              <div className="wf-card"><i className="wf-icon" /><span><b>Mondly Premium</b><Bars n={1} /></span></div>
              <div className="wf-card"><b>€9.99 / month</b></div>
              <div className="wf-card"><Bars n={3} short /></div>
              <span className="wf-btn is-pill">Subscribe</span>
            </div>
          </div>
          <p className="vm-name">App Store drawer</p>
        </li>
      </ol>
    </figure>
  );
}
