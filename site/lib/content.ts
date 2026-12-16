// Reads the Hugo content (../content, ../data) at build time, so the Markdown
// stays the single source while the site migrates.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import yaml from "js-yaml";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";

const ROOT = path.resolve(process.cwd(), "..");
const PROJECTS = path.join(ROOT, "content", "projects");

export type Heading = { id: string; text: string };
export type CaseMeta = { slug: string; title: string; summary: string; weight: number; thumb: string | null; years: string };
export type CaseDoc = CaseMeta & { html: string; headings: Heading[] };
export type Photo = { path: string; caption: string; city: string; country: string; year: number };
const CTF = "https://images.ctfassets.net/kuqpmtu87g1u/";
export type Frame = Photo & { thumb: string; full: string };
export type DataProject = { title: string; description: string; url: string; github?: string; thumbnail: string; badge?: string; tags: string[]; built?: string; data?: string };

async function render(markdown: string, imageBase: string) {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSlug)
    .use(rehypeStringify)
    .process(markdown);
  // Hugo resolved "images/x.png" relative to the page bundle; make it absolute.
  const html = String(file).replace(/(src|href)="(?:\.\/)?images\//g, `$1="${imageBase}/images/`);
  const headings: Heading[] = [];
  for (const m of html.matchAll(/<h3 id="([^"]+)">([\s\S]*?)<\/h3>/g)) {
    headings.push({ id: m[1], text: m[2].replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() });
  }
  return { html, headings };
}

function meta(slug: string): CaseMeta & { body: string } {
  const { data, content } = matter(fs.readFileSync(path.join(PROJECTS, slug, "index.md"), "utf8"));
  const cover = data.cover?.image as string | undefined;
  return {
    slug,
    title: data.title,
    summary: data.summary ?? "",
    weight: data.weight ?? 99,
    years: data.years ? String(data.years) : "",
    thumb: cover ? `/${slug}/${cover.replace(/^\.?\//, "")}` : null,
    body: content,
  };
}

export function listCases(): CaseMeta[] {
  return fs.readdirSync(PROJECTS)
    .filter((d) => fs.existsSync(path.join(PROJECTS, d, "index.md")))
    .map((slug) => { const { body: _b, ...m } = meta(slug); return m; })
    .sort((a, b) => a.weight - b.weight);
}

// Images in the markdown that the new site draws as HTML instead (components/visuals).
// The markdown stays untouched so the Hugo site keeps showing the image until the switch.
const VISUALS: Record<string, string> = {
  "skoove-flow-before.png": "skoove-flow",
  "skoove-references.png": "skoove-references",
  "mondly-lto-process.png": "mondly-lto",
  "seasonal-campaigns-user-flow.png": "mondly-flow",
  "seasonal-campaigns-test-result.png": "mondly-test",
  "eyeem-user-flow.png": "eyeem-flow",
  // Intro images: the same HTML drawing as the case card thumbnail.
  "skoove-intro.png": "skoove-thumb",
  "mondly-intro.png": "mondly-thumb",
  "eyeem-intro.png": "eyeem-thumb",
  "basecase-intro.png": "basecase-thumb",
};
function swapVisuals(html: string) {
  return html.replace(/<a [^>]*class="lightbox"[^>]*>\s*<img [^>]*src="[^"]*\/([^"/]+)"[^>]*>\s*<\/a>/g,
    (m, file: string) => VISUALS[file] ? `<div data-visual="${VISUALS[file]}"></div>` : m)
    // plain markdown images (the intro ones aren't wrapped in a lightbox)
    .replace(/(?:<p>)?\s*<img [^>]*src="[^"]*\/([^"/]+)"[^>]*>\s*(?:<\/p>)?/g,
      (m, file: string) => VISUALS[file] ? `<div data-visual="${VISUALS[file]}"></div>` : m);
}

export async function getCase(slug: string): Promise<CaseDoc> {
  const { body, ...m } = meta(slug);
  const r = await render(body, `/${slug}`);
  return { ...m, ...r, html: swapVisuals(r.html) };
}

export async function getAbout() {
  const { content } = matter(fs.readFileSync(path.join(ROOT, "content", "about", "index.md"), "utf8"));
  return render(content, "/about");
}

export function listDataProjects(): DataProject[] {
  const doc = yaml.load(fs.readFileSync(path.join(ROOT, "data", "personal_projects.yaml"), "utf8")) as { projects: DataProject[] };
  return doc.projects;
}

export function listPhotos(): { source: string; frames: Frame[] } {
  const doc = yaml.load(fs.readFileSync(path.join(ROOT, "data", "analog_photos.yaml"), "utf8")) as { source: string; photos: Photo[] };
  return {
    source: doc.source,
    frames: doc.photos.map((p) => ({
      ...p,
      thumb: `${CTF}${p.path}?h=360&fm=webp&q=70`,
      full: `${CTF}${p.path}?w=2000&fm=webp&q=80`,
    })),
  };
}

export type AboutData = {
  headline: string; lede: string; bio: string[];
  email: string; contact: { title: string; text: string }; name: string;
  links: { label: string; href: string; contact?: boolean }[]; cv: string;
  path: { intro: string; work: Entry[]; education: Entry[] };
};
export type Entry = { years: string; role: string; org: string; href?: string };
export function getAboutData(): AboutData {
  return yaml.load(fs.readFileSync(path.join(ROOT, "data", "about.yaml"), "utf8")) as AboutData;
}
