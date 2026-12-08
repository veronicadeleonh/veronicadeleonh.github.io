// Mondly: Spring campaign A/B/C test. No chart, because we only know the
// result, not every bar's value: the variants, their share of users and the
// winner's two outcomes.
const VARIANTS = [
  { name: "Control", img: "mondly-campaign-control.png", share: 30, alt: "Original campaign: purple background with a gift box" },
  { name: "Variant A", img: "mondly-campaign-variant-a.png", share: 30, alt: "New layout with a tulip field background" },
  { name: "Variant B", img: "mondly-campaign-variant-b.png", share: 30, alt: "New layout with a green garden background", best: ["+7% Activate taps vs. the original", "~2% reached the App Store Drawer"] },
  { name: "Default", img: "mondly-campaign-default.png", share: 10, alt: "Original campaign: purple background with a gift box" },
];

export default function MondlyTest() {
  return (
    <figure className="vt" aria-label="Spring campaign A/B/C test: Control, Variant A, Variant B and Default. Variant B performed best.">
      <p className="vt-title">Spring campaign · A/B/C test</p>
      <ol className="vt-grid">
        {VARIANTS.map((v) => (
          <li key={v.name} className={v.best ? "vt-col is-best" : "vt-col"} data-name={v.best ? "Winning variant" : "Variant"} data-spec={v.best ? "outline:--color-annotation|label:--color-annotation" : "text:--color-text|label:--color-text-tertiary"}>
            {v.best && <span className="vt-badge">Best performer</span>}
            <a href={`/mondly/images/${v.img}`} className="lightbox" data-title={v.name}>
              <img src={`/mondly/images/${v.img}`} alt={v.alt} loading="lazy" />
            </a>
            <p className="vt-name">{v.name}</p>
            <div className="vt-share" aria-label={`${v.share}% of users`}>
              <i style={{ width: `${v.share}%` }} />
              <span>{v.share}% of users</span>
            </div>
            {v.best && <ul className="vt-result">{v.best.map((r) => <li key={r}>{r}</li>)}</ul>}
          </li>
        ))}
      </ol>
    </figure>
  );
}
