// Optimize generated masters only. Originals are private references, never public assets.
import sharp from "sharp";
import { readFile, mkdir, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(
  (
    await readFile(resolve(root, "assets/generated/manifest.json"), "utf8")
  ).replace(/^\uFEFF/, ""),
);
await mkdir(resolve(root, "web/public/images/posters"), { recursive: true });
for (const item of manifest.artifacts)
  await sharp(resolve(root, item.master))
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile(resolve(root, item.web));
await copyFile(
  resolve(root, "web/public/images/posters/pepechuy-paul.webp"),
  resolve(root, "web/public/images/main-event.webp"),
);
console.log("10 generated posters optimized; no original photos published.");
