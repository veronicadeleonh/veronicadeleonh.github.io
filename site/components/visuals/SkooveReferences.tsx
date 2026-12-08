// Skoove: the three pricing pages I benchmarked and the patterns taken from each.
// Screenshots stay images; the patterns are HTML (chips per page + a summary matrix).
const PATTERNS = [
  "Cards fully visible in the hero",
  "Label on the highlighted plan",
  "Soft background dividing the card",
  "CTA before the list of benefits",
  "Stacked cards on mobile",
];
const REFS = [
  { name: "ChatGPT", img: "skoove-ref-chatgpt.png", took: [0, 3, 4] },
  { name: "Miro", img: "skoove-ref-miro.png", took: [1, 3, 4] },
  { name: "DocuSign", img: "skoove-ref-docusign.png", took: [2, 3, 4] },
];

export default function SkooveReferences() {
  return (
    <div className="vr">
      {REFS.map((r) => (
        <figure key={r.name} className="vr-ref">
          <figcaption className="vr-name">{r.name}</figcaption>
          <a href={`/skoove/images/${r.img}`} className="lightbox" data-title={r.name}>
            <img src={`/skoove/images/${r.img}`} alt={`${r.name} pricing page on desktop and mobile`} loading="lazy" />
          </a>
          <ul className="vr-chips" aria-label={`Patterns taken from ${r.name}`}>
            {r.took.map((i) => <li key={i}>{PATTERNS[i]}</li>)}
          </ul>
        </figure>
      ))}
      <table className="vr-matrix" data-name="Benchmark matrix" data-spec="text:--color-text|rule:--color-border|mark:--color-annotation">
        <caption>Patterns across the three pages</caption>
        <thead><tr><th scope="col">Pattern</th>{REFS.map((r) => <th key={r.name} scope="col">{r.name}</th>)}</tr></thead>
        <tbody>
          {PATTERNS.map((p, i) => {
            const all = REFS.every((r) => r.took.includes(i));
            return (
              <tr key={p} className={all ? "is-shared" : undefined}>
                <th scope="row">{p}{all && <span className="vr-all">all three</span>}</th>
                {REFS.map((r) => <td key={r.name}>{r.took.includes(i) ? <span className="vr-dot" aria-label="yes" /> : <span className="vr-no" aria-label="no">–</span>}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
