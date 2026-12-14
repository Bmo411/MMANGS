import sharp from "sharp";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";
const id = process.argv[2];
if (!id || !/^[a-z]+-[a-z]+$/.test(id)) throw new Error("Invalid poster ID");
const root = resolve(import.meta.dirname, "..");
await mkdir(resolve(root, "web/public/images/posters"), { recursive: true });
await sharp(resolve(root, "assets/generated", `${id}.png`))
  .resize({ width: 1600, withoutEnlargement: true })
  .webp({ quality: 90 })
  .toFile(resolve(root, "web/public/images/posters", `${id}.webp`));
console.log(`Ready: ${id}`);
