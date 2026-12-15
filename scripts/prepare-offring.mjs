import {readFile, mkdir} from 'node:fs/promises';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const manifest=JSON.parse(await readFile(new URL('../assets/generated/offring-manifest.json',import.meta.url),'utf8'));
await mkdir(new URL('../web/public/images/offring/',import.meta.url),{recursive:true});
for(const asset of manifest.artifacts) {
  await sharp(fileURLToPath(new URL('../'+asset.master,import.meta.url))).resize({width:900,withoutEnlargement:true}).webp({quality:85}).toFile(fileURLToPath(new URL('../'+asset.web,import.meta.url)));
  console.log('Prepared '+asset.id);
}
