// Motion graphics built only from newly generated campaign posters.
import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { once } from "node:events";
import { event, fights, fighters } from "../api/dist/event.js";
const root = resolve(import.meta.dirname, "..");
const output = resolve(root, "web/public/videos");
await mkdir(output, { recursive: true });
const ffmpeg = process.env.FFMPEG_PATH || "ffmpeg";
GlobalFonts.registerFromPath(
  resolve(root, "web/public/fonts/anton-latin.woff2"),
  "Anton",
);
GlobalFonts.registerFromPath(
  resolve(root, "web/public/fonts/barlow-bold-latin.woff2"),
  "Barlow",
);
const W = 1280,
  H = 720,
  FPS = 24,
  duration = 7,
  frames = FPS * duration;
const canvas = createCanvas(W, H),
  ctx = canvas.getContext("2d");
const posters = Object.fromEntries(
  await Promise.all(
    fights.map(async (f) => [
      f.id,
      await loadImage(resolve(root, "web/public" + f.poster)),
    ]),
  ),
);
const byId = Object.fromEntries(fighters.map((f) => [f.id, f]));
function photo(img, x, y, w, h, zoom, cx = 0.5, cy = 0.42) {
  const scale = Math.max(w / img.width, h / img.height) * zoom;
  ctx.drawImage(
    img,
    x + w / 2 - img.width * scale * cx,
    y + h * 0.4 - img.height * scale * cy,
    img.width * scale,
    img.height * scale,
  );
}
function label(text, x, y, size, color = "#f0ede5", font = "Anton") {
  ctx.font = `${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.fillText(text, x, y);
}
for (const fight of fights) {
  if (process.env.FIGHT_ID && process.env.FIGHT_ID !== fight.id) continue;
  const path = resolve(output, `${fight.id}.webm`);
  const proc = spawn(
    ffmpeg,
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-c:v",
      "mjpeg",
      "-r",
      String(FPS),
      "-i",
      "pipe:0",
      "-an",
      "-c:v",
      "libvpx-vp9",
      "-crf",
      "36",
      "-b:v",
      "0",
      "-threads",
      "4",
      "-deadline",
      "realtime",
      "-cpu-used",
      "6",
      path,
    ],
    { windowsHide: true },
  );
  let error = "";
  proc.stderr.on("data", (data) => (error += data));
  const done = new Promise((resolveDone, reject) => {
    proc.on("error", reject);
    proc.on("exit", (code) =>
      code === 0 ? resolveDone() : reject(new Error(error)),
    );
  });
  for (let frame = 0; frame < frames; frame++) {
    const t = frame / (frames - 1),
      ease = 1 - (1 - t) ** 3;
    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.min(1, t * 6);
    photo(posters[fight.id], 0, 0, W, H, 1.14 - ease * 0.14, 0.5, 0.45);
    ctx.globalAlpha = 1;
    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "#0007");
    shade.addColorStop(0.35, "#0000");
    shade.addColorStop(0.65, "#0007");
    shade.addColorStop(1, "#000");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
    const red = ctx.createLinearGradient(0, 0, W, 0);
    red.addColorStop(0, "#d3122533");
    red.addColorStop(0.5, "#0000");
    red.addColorStop(1, "#a7f5f00b");
    ctx.fillStyle = red;
    ctx.fillRect(0, 0, W, H);
    // Stable, subtle dust; deterministic across renders.
    for (let j = 0; j < 28; j++) {
      const x = (j * 173.71 + t * 22) % W,
        y = (j * 97.31 - t * 45 + H) % H;
      ctx.globalAlpha = 0.1 + ((j * 3) % 5) / 30;
      ctx.fillStyle = j % 3 === 0 ? "#e93232" : "#d9d2ba";
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    ctx.globalAlpha = 1;
    label("PFC", 70, 66, 44);
    ctx.fillStyle = "#ed282d";
    ctx.fillRect(30, 76, 79, 3);
    label("NO GAYS SAPI PRESENTA", W / 2, 54, 16, "#d6cbb5", "Barlow");
    ctx.globalAlpha = Math.min(1, Math.max(0, (t - 0.15) * 5));
    label(fight.label, W / 2, 466, 14, "#dbceba", "Barlow");
    const nameSize = fight.id.startsWith("pepechuy") ? 67 : 80;
    label(byId[fight.red].name.toUpperCase(), W * 0.265, 560, nameSize);
    label("VS", W * 0.5, 553, 42, "#ed282d");
    label(byId[fight.blue].name.toUpperCase(), W * 0.735, 560, nameSize);
    label(`${event.date} ${event.year}  /  POSADA FIGHT CLUB`, W / 2, 617, 19, "#b8ac98", "Barlow");
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ec282d";
    ctx.fillRect(0, H - 5, W * t, 5);
    label(
      "INTRO DE CAMPAÑA · IMAGEN GENERADA CON IA",
      W / 2,
      686,
      11,
      "#867a69",
      "Barlow",
    );
    if (frame === Math.floor(FPS * 2))
      await writeFile(
        resolve(root, `artifacts/teaser-${fight.id}.jpg`),
        canvas.toBuffer("image/jpeg", 85),
      );
    if (!proc.stdin.write(canvas.toBuffer("image/jpeg", 82)))
      await once(proc.stdin, "drain");
  }
  proc.stdin.end();
  await done;
  console.log(`Rendered ${fight.id}: ${duration}s / 1280x720 / VP9 WebM`);
}
