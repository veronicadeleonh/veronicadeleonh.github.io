import ContactBand from "@/components/ContactBand";
import { minContrast } from "@/lib/contrast";
import { designTokens } from "@/lib/designTokens";
import "./design.css";

export const metadata = { title: "Design system · Verónica De León Hernández" };

const GROUP_NAMES: Record<string, string> = { base: "Base roles", grid: "Hero mesh", highlight: "Headline highlights" };

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="ds-row" aria-labelledby={id}>
      <div className="ds-label"><h2 id={id}>{title}</h2>{intro && <p>{intro}</p>}</div>
      <div className="ds-body">{children}</div>
    </section>
  );
}

export default function Design() {
  const { roles, primitives, scales } = designTokens();
  const groups = [...new Set(roles.map((r) => r.group))];
  const sizes = scales["font-size"] ?? [], weights = scales["font-weight"] ?? [], fams = scales["font-family"] ?? [];
  return (
    <>
      <header className="ds-head">
        <p className="eb">Design system</p>
        <h1>The tokens behind this site.</h1>
        <p className="ds-lede">
          Everything here is generated from one file, <code>tokens/tokens.json</code>: primitives, semantic roles with their contrast in
          light and dark, and the scales. Switch <b>◐</b> to see the dark theme, or turn on <b>{"{}"} Spec</b> to inspect any element on the site.
        </p>
      </header>

      <Section id="ds-roles" title="Colour roles" intro="What components use. Text roles show their contrast against the surface they sit on, in both themes.">
        {groups.map((g) => (
          <div key={g} className="ds-group">
            <h3>{GROUP_NAMES[g] ?? g}</h3>
            <table className="ds-table">
              <thead><tr><th>Token</th><th>Light</th><th>Dark</th><th>Contrast</th></tr></thead>
              <tbody>
                {roles.filter((r) => r.group === g).map((r) => (
                  <tr key={r.name}>
                    <td><code>{r.name}</code>{r.description && <span className="ds-desc">{r.description}</span>}</td>
                    <td><span className="ds-sw" style={{ background: r.light }} /> <span className="ds-val">{r.ref}</span></td>
                    <td><span className="ds-sw" style={{ background: r.dark }} /> <span className="ds-val">{r.darkRef}</span></td>
                    <td className="ds-val">{r.contrast ? (
                      <>
                        <span className={r.contrast.light >= minContrast(r.name) ? "ok" : "no"}>{r.contrast.light.toFixed(1)} {r.contrast.gradeLight}</span>
                        {" / "}
                        <span className={r.contrast.dark >= minContrast(r.name) ? "ok" : "no"}>{r.contrast.dark.toFixed(1)} {r.contrast.gradeDark}</span>
                      </>
                    ) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </Section>

      <Section id="ds-prims" title="Primitives" intro="Raw values. Components never use these directly; roles point to them.">
        <ul className="ds-prims">
          {primitives.map((p) => (
            <li key={p.name}><span className="ds-chip" style={{ background: p.value }} /><code>{p.name}</code><span className="ds-val">{p.value}</span></li>
          ))}
        </ul>
      </Section>

      <Section id="ds-type" title="Typography" intro="IBM Plex Sans for reading, IBM Plex Mono for labels, data and specs.">
        <div className="ds-fams">
          {fams.map((f) => (
            <div key={f.name} style={{ fontFamily: `var(${f.name})` }}>
              <span className="ds-big">Aa</span><code>{f.name}</code><span className="ds-val">{f.value.split(",")[0].replace(/"/g, "")}</span>
            </div>
          ))}
        </div>
        <ul className="ds-sizes">
          {[...sizes].reverse().map((s) => (
            <li key={s.name}>
              <span className="ds-meta"><code>{s.name}</code><span className="ds-val">{s.value}</span></span>
              <span className="ds-sample" style={{ fontSize: `var(${s.name})` }}>Product designer with technical curiosity</span>
            </li>
          ))}
        </ul>
        <ul className="ds-weights">
          {weights.map((w) => (
            <li key={w.name} style={{ fontWeight: `var(${w.name})` as never }}><span>Systems thinking</span><code>{w.name}</code><span className="ds-val">{w.value}</span></li>
          ))}
        </ul>
      </Section>

      <Section id="ds-space" title="Spacing" intro="A 4px base that doubles from 16px on.">
        <ul className="ds-space">
          {(scales.space ?? []).map((s) => (
            <li key={s.name}><code>{s.name}</code><span className="ds-val">{s.value}</span><i style={{ width: `var(${s.name})` }} /></li>
          ))}
        </ul>
      </Section>

      <Section id="ds-layout" title="Layout, radius and motion">
        <table className="ds-table">
          <tbody>
            {[...(scales.layout ?? []), ...(scales.radius ?? []), ...(scales.duration ?? [])].map((s) => (
              <tr key={s.name}><td><code>{s.name}</code>{s.description && <span className="ds-desc">{s.description}</span>}</td><td className="ds-val">{s.value}</td></tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="ds-comp" title="Components" intro="The real pieces, with the classes the pages use. Turn on Spec to see their tokens.">
        <div className="ds-demo post-content">
          <div className="ds-item"><h3>Button</h3><a className="ab-cv" href="#ds-comp">Download CV ↓</a></div>
          <div className="ds-item"><h3>Tags</h3>
            <div className="ds-flex"><span className="tag green text-green">e-commerce</span><span className="tag orange text-orange">SaaS</span><span className="tag blue text-blue">e-learning</span></div>
          </div>
          <div className="ds-item"><h3>Role · place · year</h3>
            <div className="intro-details-wrapper"><p className="intro-details">Senior Product Designer</p><p className="intro-details"> Fully remote</p><p className="intro-details"> 2023 - 2024</p></div>
          </div>
          <div className="ds-item"><h3>Note box</h3>
            <div className="box-notes yellow-background"><b>Project status:</b> a callout for context that changes how the rest reads.</div>
          </div>
          <div className="ds-item"><h3>Numbered step</h3>
            <div className="numbering"><div className="numbers">1</div><span className="numbers-label">Diagnose drop-offs with funnel data</span></div>
          </div>
          <div className="ds-item"><h3>Spec lines</h3>
            <dl className="spec ds-spec"><dt className="sr-only">Built with</dt><dd>React, TypeScript, D3</dd><dt className="sr-only">Data</dt><dd>Paleobiology Database, PhyloPic, PALEOMAP</dd></dl>
          </div>
        </div>
      </Section>
      <ContactBand />
    </>
  );
}
