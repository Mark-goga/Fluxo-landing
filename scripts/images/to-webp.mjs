// Makes the site's pictures light. The settings are those of the monorepo's `repo-scripts
// optimize-images`: artwork (PNG) quality 90 with lossless alpha, photos (JPEG) quality 85.
//
//   node scripts/images/to-webp.mjs public/assets/card-1.png …   writes card-1.webp next to it
//   node scripts/images/to-webp.mjs --in-place --width=1720 public/assets/blog/card-12.webp …
//       re-encodes under the same name, for files the backend's articles name. A PNG stays a PNG
//       with a palette: fine for a social preview, but look at skies and gradients, they can band
import { readFileSync, statSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const inPlace = process.argv.includes("--in-place");
const width = Number(process.argv.find((arg) => arg.startsWith("--width="))?.split("=")[1]) || undefined;
const files = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

const ARTWORK = { quality: 90, alphaQuality: 100, effort: 6 };
const PHOTO = { quality: 85, effort: 6 };
// A picture that is already a lossy WebP and only gets smaller.
const RESIZED = { quality: 80, effort: 6 };

const encode = (file) => {
  const image = sharp(readFileSync(file)).resize({ width, withoutEnlargement: true });
  if (inPlace && file.endsWith(".png")) return image.png({ palette: true, quality: 95, effort: 10, dither: 1 });
  if (file.endsWith(".webp")) return image.webp(RESIZED);
  return image.webp(/\.jpe?g$/.test(file) ? PHOTO : ARTWORK);
};

await Promise.all(
  files.map(async (file) => {
    const target = inPlace ? file : file.replace(/\.(png|jpe?g)$/, ".webp");
    const before = statSync(file).size;
    const data = await encode(file).toBuffer();
    if (inPlace && data.length >= before) return console.log(`${file}  ${kb(before)}, already light`);
    writeFileSync(target, data);
    console.log(`${file}  ${kb(before)} -> ${kb(data.length)}  ${target === file ? "" : target}`);
  }),
);
