# veronicadeleonh.de — Next.js redesign (branch `redesign`)

Lives in `site/` while the Hugo site at the repo root stays live. Content is still read from the Hugo folders (`../content`, `../data`, `../static`), so there is one copy of every case study during the migration. Styles are all here: Hugo's `custom.css` is no longer used.

```bash
cd site
npm install
npm run dev     # content copy, tokens (rebuilt on every tokens.json change), next dev
npm run build   # static export to site/out/
```

## Tokens

- `tokens/tokens.json` (W3C format) is the single source of truth: primitives → semantic roles (`color-bg`, `color-text*`, `color-surface*`, `color-border`, `color-accent`, `color-on-accent`, `color-border-strong`, `color-note-bg`, `color-redline`) → scales (font size/weight/family, space, radius, layout, duration).
- `npm run tokens` writes `app/tokens.css` (light + `[data-theme="dark"]`) and `lib/tokens.generated.ts` (accent options, semantic list for the tokens panel). Never edit those by hand.
- Hero pieces keep their products' own tokens, scoped on `.p-dl`, `.p-ve`, `.p-to` in `components/hero/hero.css` (copied from each repo; not part of this system).
- Not tokenized on purpose: the tokens panel's pass/fail chip colours, the Hero headline's 17px body, the redline pink is a token but its white text is literal.

## Not done yet

- Deploy: the GitHub Pages workflow still builds Hugo from `main`. Switch it when the redesign is ready.
- Not ported on purpose: `how-i-build` and the `contact` page (replaced by the contact band at the end of every page).
- Tokens Studio export for Figma.
- Redline pink is 3.4:1 on white (Spec annotations only).
