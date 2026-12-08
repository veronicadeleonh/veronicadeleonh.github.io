// Skoove: how non-premium users reached pricing before the redesign.
// Drawn in HTML so it follows the theme, reads as text and works with Spec.
const STEPS = [
  { title: "Homepage", items: ["Navigation"] },
  { title: "Authentication", items: ["Log in", "Sign up"], friction: true },
  { title: "Logged-in experience", items: ["User menu", "Account settings"], strong: "User menu", friction: true },
  { title: "Pricing page", items: ["Pricing plans"] },
];

export default function SkooveFlow() {
  return (
    <figure className="vf" aria-label="Flow before the redesign: homepage, authentication, logged-in experience, pricing page. Pricing was only reachable after signing in.">
      <ol className="vf-steps">
        {STEPS.map((s) => (
          <li key={s.title} className={s.friction ? "vf-step is-friction" : "vf-step"} data-name="Flow step" data-spec="border:--color-text|chip:--color-surface|title:--color-text">
            <p className="vf-title">{s.title}</p>
            <div className="vf-box">
              {s.items.map((it) => <span key={it} className={it === s.strong ? "vf-chip is-strong" : "vf-chip"}>{it}</span>)}
            </div>
          </li>
        ))}
      </ol>
      <aside className="vf-note" data-name="Annotation" data-spec="label:--color-annotation|rule:--color-annotation|font:--font-family-mono">
        <span className="vf-note-label">+2 steps before pricing</span>
        <p>Pricing was only accessible <b>after authentication</b> and <b>through the user menu</b>.</p>
        <p>These additional steps created friction between discovering Skoove and evaluating its plans.</p>
      </aside>
    </figure>
  );
}
