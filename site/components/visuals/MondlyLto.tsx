// Mondly: from a Temu sale banner to Mondly's Limited Time Offer card.
// The two screenshots stay images; the mapping between them is HTML.
const MAP = [
  ["Urgency", "Countdown timer"],
  ["Aggressive promotions", "Clear discount"],
  ["Visually dense interfaces", "Clean, on-brand card"],
];

export default function MondlyLto() {
  return (
    <figure className="vl" aria-label="From inspiration to adaptation">
      <div className="vl-col">
        <p className="vl-label">Inspiration · Temu</p>
        <a href="/mondly/images/mondly-lto-inspiration.png" className="lightbox" data-title="Inspiration: Temu Valentine's sale banner">
          <img src="/mondly/images/mondly-lto-inspiration.png" alt="Temu Valentine's sale banner: Up to 60% off, sale ends Feb 17" />
        </a>
        <table className="vl-map" data-name="Pattern mapping" data-spec="text:--color-text|label:--color-text-tertiary|rule:--color-border">
          <thead><tr><th scope="col">What converts there</th><th scope="col">How Mondly keeps it</th></tr></thead>
          <tbody>
            {MAP.map(([from, to]) => (
              <tr key={from}><td>{from}</td><td><span className="vl-arrow" aria-hidden="true">→</span>{to}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="vl-col">
        <p className="vl-label">Adaptation · Mondly</p>
        <a href="/mondly/images/mondly-lto-adaptation.png" className="lightbox" data-title="Adaptation: Mondly Limited Time Offer card">
          <img src="/mondly/images/mondly-lto-adaptation.png" alt="Mondly's Valentine's offer card on the lesson map: 60% off, a countdown and an Activate button" />
        </a>
      </div>
    </figure>
  );
}
