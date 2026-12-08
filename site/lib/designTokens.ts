// Reads tokens/tokens.json at build time for the /design page: resolves
// references to hex for both themes and computes contrast for text roles.
import fs from "node:fs";
import path from "node:path";
import { ratio, grade } from "./contrast";

type Node = { $value?: string; $description?: string; $extensions?: { dark?: string }; [k: string]: unknown };
const src = () => JSON.parse(fs.readFileSync(path.join(process.cwd(), "tokens", "tokens.json"), "utf8")) as Record<string, Node>;

const get = (root: Record<string, Node>, p: string) => p.split(".").reduce<any>((o, k) => o?.[k], root) as Node;
function resolve(root: Record<string, Node>, v: string): string {
  const m = v.match(/^\{([^}]+)\}$/);
  return m ? resolve(root, get(root, m[1]).$value!) : v;
}
const varName = (p: string[]) => p[0] === "color" && p[1] === "primitive" ? `--${p.slice(2).join("-")}` : `--${p.join("-")}`;
const rgb = (h: string) => { const x = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); };
const alpha = (h: string) => (h.replace("#", "").length === 8 ? parseInt(h.slice(7, 9), 16) / 255 : 1);
const mix = (fg: string, bg: string) => { const a = alpha(fg), f = rgb(fg), b = rgb(bg); return f.map((c, i) => c * a + b[i] * (1 - a)); };

export type ColorRole = { name: string; group: string; description: string; light: string; dark: string; ref: string; darkRef: string;
  contrast?: { light: number; dark: number; on: string; gradeLight: string; gradeDark: string } };
export type ScaleToken = { name: string; value: string; description: string };

const TEXT = /^--color-(text|accent|on-accent|redline|tag-.*-text|highlight)/;

export function designTokens() {
  const root = src();
  const roles: ColorRole[] = [], primitives: { name: string; value: string }[] = [];
  const scales: Record<string, ScaleToken[]> = {};
  const walk = (node: Record<string, Node>, p: string[]) => {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith("$") || p[0] === "legacy" || k === "legacy") continue;
      const q = [...p, k];
      if (v && typeof v === "object" && "$value" in v) {
        const name = varName(q);
        if (q[0] === "color" && q[1] === "primitive") primitives.push({ name, value: v.$value! });
        else if (q[0] === "color") {
          const lightV = resolve(root, v.$value!), darkV = resolve(root, v.$extensions?.dark ?? v.$value!);
          roles.push({ name, group: q.length > 3 ? q[1] : "base", description: v.$description || "", light: lightV, dark: darkV,
            ref: v.$value!.replace(/[{}]/g, "").replace("color.primitive.", ""), darkRef: (v.$extensions?.dark ?? v.$value!).replace(/[{}]/g, "").replace("color.primitive.", "") });
        } else (scales[q[0] === "font" ? `font-${q[1]}` : q[0]] ||= []).push({ name, value: String(v.$value), description: v.$description || "" });
      } else if (v && typeof v === "object") walk(v as Record<string, Node>, q);
    }
  };
  walk(root, []);
  const by = (n: string) => roles.find((r) => r.name === n)!;
  for (const r of roles) if (TEXT.test(r.name)) {
    const on = r.name === "--color-on-accent" ? "--color-accent" : r.name.includes("-tag-") ? r.name.replace("-text", "-bg") : r.name === "--color-note-dot" ? "--color-bg" : "--color-bg";
    const bg = by(on), base = by("--color-bg");
    const bgL = mix(bg.light, base.light), bgD = mix(bg.dark, base.dark);
    const l = ratio(mix(r.light, base.light), bgL), d = ratio(mix(r.dark, base.dark), bgD);
    r.contrast = { light: l, dark: d, on, gradeLight: grade(l), gradeDark: grade(d) };
  }
  return { roles, primitives, scales };
}
