// Copies the Hugo site's assets into the Next app so content keeps one source
// during the migration: ../static -> public/, case and About images ->
// public/<slug>/images (About too). Styles no longer come from Hugo: every
// rule lives in app/globals.css on tokens from tokens/tokens.json.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..");
const site = path.resolve(import.meta.dirname, "..");
const pub = path.join(site, "public");

fs.rmSync(pub, { recursive: true, force: true });
fs.cpSync(path.join(root, "static"), pub, { recursive: true });

const projects = path.join(root, "content", "projects");
for (const slug of fs.readdirSync(projects)) {
  const img = path.join(projects, slug, "images");
  if (fs.existsSync(img)) fs.cpSync(img, path.join(pub, slug, "images"), { recursive: true });
}
fs.cpSync(path.join(root, "content", "about", "images"), path.join(pub, "about", "images"), { recursive: true });

console.log("content: static, case images and about images copied");
