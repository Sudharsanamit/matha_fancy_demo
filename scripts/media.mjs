// Turns the raw media in /media-src into the web assets in /public.
// Usage: node scripts/media.mjs [film] [spin] [hero] [products] [brand]   (no args = everything)
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, readdirSync, statSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import ffmpeg from "ffmpeg-static";
import sharp from "sharp";

const SRC = "media-src";
const OUT = "public";
const TMP = path.join(SRC, "_tmp");
const want = process.argv.slice(2);
const run = (name) => want.length === 0 || want.includes(name);
const ff = (args, opts = {}) => execFileSync(ffmpeg, ["-loglevel", "error", "-y", ...args], { maxBuffer: 1 << 28, ...opts });
const fresh = (dir) => { rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); };
const pad = (n) => String(n).padStart(3, "0");
const sizeOf = (dir) => (readdirSync(dir).reduce((s, f) => s + statSync(path.join(dir, f)).size, 0) / 1e6).toFixed(2) + " MB";

async function pool(items, worker, size = 8) {
  const queue = [...items.entries()];
  await Promise.all(Array.from({ length: size }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) await worker(next[1], next[0]);
  }));
}

/** Mean change between neighbouring frames, so frames can be spent where the motion is. */
function motionOf(file) {
  const raw = ff(["-i", file, "-vf", "scale=320:-1,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-f", "null", "-"]).toString();
  return [...raw.matchAll(/YAVG=([\d.]+)/g)].map((m) => Number(m[1]));
}

/** Pick `count` source frames spaced evenly by visual change, not by time. */
function pickFrames(file, count, floor = 0.35) {
  const motion = motionOf(file);
  const cumulative = [0];
  for (const m of motion) cumulative.push(cumulative.at(-1) + m + floor);
  const total = cumulative.at(-1);
  return Array.from({ length: count }, (_, i) => {
    const target = (i / (count - 1)) * total;
    return cumulative.findIndex((c) => c >= target - 1e-6);
  });
}

/** Story beats per clip: [first source frame, last source frame, stills to spend]. */
const BEATS = [
  [[0, 76, 31], [76, 191, 9]], // the drop hangs, bursts, settles as a mandala
  [[0, 112, 32], [112, 191, 8]], // thread becomes the haram
  [[0, 100, 30], [100, 191, 10]], // the haram finds its bride
];
const pickBeats = (beats) => beats.flatMap(([from, to, n], i) => Array.from({ length: n }, (_, k) => Math.round(from + ((to - from) * (k + (i ? 1 : 0))) / (i ? n : n - 1))));

async function film() {
  const clips = [1, 2, 3].map((n) => path.join(SRC, `film-${n}.mp4`));
  fresh(TMP);
  const list = [];
  clips.forEach((clip, c) => {
    const dir = path.join(TMP, `c${c}`);
    mkdirSync(dir);
    ff(["-i", clip, path.join(dir, "%04d.png")]);
    // the clips share their join frame, so skip the repeated first one
    pickBeats(BEATS[c]).forEach((f, i) => { if (c === 0 || i > 0) list.push(path.join(dir, String(f + 1).padStart(4, "0") + ".png")); });
  });
  const wide = path.join(OUT, "film/wide"), tall = path.join(OUT, "film/tall");
  fresh(wide); fresh(tall);
  await pool(list, (file, i) => sharp(file).resize(1600).avif({ quality: 42, effort: 4 }).toFile(path.join(wide, pad(i) + ".avif")));
  // phones: centre square crop, every other frame
  const half = list.filter((_, i) => i % 2 === 0);
  await pool(half, (file, i) => sharp(file).extract({ left: 420, top: 0, width: 1080, height: 1080 }).resize(760).avif({ quality: 42, effort: 4 }).toFile(path.join(tall, pad(i) + ".avif")));
  writeFileSync("src/models/film.frames.json", JSON.stringify({ wide: { count: list.length, width: 1600, height: 900 }, tall: { count: half.length, width: 760, height: 760 } }) + "\n");
  rmSync(TMP, { recursive: true, force: true });
  console.log("film wide", list.length, sizeOf(wide), "| tall", half.length, sizeOf(tall));
}

async function spin() {
  const file = path.join(SRC, "spin.mp4");
  if (!existsSync(file)) return console.log("spin: no source yet");
  const count = 60;
  fresh(TMP);
  ff(["-i", file, path.join(TMP, "%04d.png")]);
  const out = path.join(OUT, "spin");
  fresh(out);
  // evenly spaced by rotation; the last pick equals the first, so it is left out of the loop
  await pool(pickFrames(file, count + 1, 0.02).slice(0, count).map((f) => f + 1), (n, i) =>
    sharp(path.join(TMP, String(n).padStart(4, "0") + ".png")).extract({ left: 420, top: 0, width: 1080, height: 1080 }).resize(900).avif({ quality: 46, effort: 5 }).toFile(path.join(out, pad(i) + ".avif")));
  rmSync(TMP, { recursive: true, force: true });
  console.log("spin", count, sizeOf(out));
}

async function hero() {
  const out = path.join(OUT, "hero");
  fresh(out);
  for (const name of ["ruby", "empty"]) {
    const img = sharp(path.join(SRC, `pendant-${name}.png`));
    await img.clone().resize(2048).webp({ quality: 80, effort: 6 }).toFile(path.join(out, `pendant-${name}.webp`));
    // portrait phones: crop around the pendant
    await img.clone().extract({ left: 1130, top: 0, width: 1500, height: 1530 }).resize(1100).webp({ quality: 76, effort: 6 }).toFile(path.join(out, `pendant-${name}-tall.webp`));
  }
  await sharp(path.join(SRC, "bride.png")).resize(2000).webp({ quality: 78, effort: 6 }).toFile(path.join(out, "bride.webp")).catch(() => console.log("no bride still"));
  console.log("hero", sizeOf(out));
}

async function products() {
  const out = path.join(OUT, "products");
  fresh(out);
  const files = readdirSync(path.join(SRC, "products")).filter((f) => f.endsWith(".png"));
  await pool(files, (f) => sharp(path.join(SRC, "products", f)).resize(1600).webp({ quality: 82, effort: 6 }).toFile(path.join(out, f.replace(".png", ".webp"))), 4);
  console.log("products", files.length, sizeOf(out));
}

/** Connected regions where test(index) is true. */
function regions(w, h, test) {
  const seen = new Uint8Array(w * h), found = [];
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || !test(start)) continue;
    const cells = [start];
    let edge = false;
    seen[start] = 1;
    for (let k = 0; k < cells.length; k++) {
      const c = cells[k], x = c % w, y = (c / w) | 0;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = true;
      for (const [n, ok] of [[c - 1, x > 0], [c + 1, x < w - 1], [c - w, y > 0], [c + w, y < h - 1]])
        if (ok && !seen[n] && test(n)) { seen[n] = 1; cells.push(n); }
    }
    found.push({ cells, edge });
  }
  return found;
}

/** Lift artwork off its white ground so it also sits on the dark sections. */
async function cutout(region, width, file, { dropEdges = false, speck = 60 } = {}) {
  const { data, info } = await sharp(path.join(SRC, "logo.jpg")).extract(region).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const alpha = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const raw = 1 - Math.min(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]) / 255;
    const t = Math.min(1, Math.max(0, (raw - 0.24) / 0.2));
    alpha[i] = t * t * (3 - 2 * t);
  }
  // polished highlights read as holes: fill the small ones
  for (const r of regions(w, h, (i) => alpha[i] < 0.6)) if (!r.edge && r.cells.length < 420) for (const c of r.cells) alpha[c] = 1;
  // drop dust, and neighbours cut by the crop
  for (const r of regions(w, h, (i) => alpha[i] > 0.02)) if (r.cells.length < speck || (dropEdges && r.edge)) for (const c of r.cells) alpha[c] = 0;
  const px = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = alpha[i];
    const inner = Math.max(a, 0.35);
    for (let k = 0; k < 3; k++) px[i * 4 + k] = Math.max(0, Math.min(255, (data[i * 3 + k] - 255 * (1 - inner)) / inner));
    px[i * 4 + 3] = Math.round(a * 255);
  }
  return sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(width).webp({ quality: 90, alphaQuality: 95, effort: 6 }).toFile(file);
}

async function brand() {
  const out = path.join(OUT, "brand");
  fresh(out);
  await cutout({ left: 95, top: 970, width: 1420, height: 365 }, 900, path.join(out, "wordmark.webp"), { dropEdges: true });
  await cutout({ left: 215, top: 70, width: 1170, height: 921 }, 900, path.join(out, "crest.webp"), { dropEdges: true });
  await cutout({ left: 445, top: 275, width: 690, height: 655 }, 512, path.join(out, "monogram.webp"), { dropEdges: true, speck: 1500 });
  const mono = await sharp(path.join(out, "monogram.webp")).resize(420).png().toBuffer();
  await sharp({ create: { width: 512, height: 512, channels: 4, background: "#2a0612" } }).composite([{ input: mono, gravity: "centre" }]).png().toFile("src/app/icon.png");
  const word = await sharp(path.join(out, "wordmark.webp")).resize(560).png().toBuffer();
  await sharp(path.join(SRC, "pendant-ruby.png")).resize(1200, 630, { fit: "cover", position: "right" }).composite([{ input: word, left: 60, top: 240 }]).jpeg({ quality: 84 }).toFile("src/app/opengraph-image.jpg");
  rmSync("src/app/favicon.ico", { force: true });
  console.log("brand", sizeOf(out));
}

const jobs = { film, spin, hero, products, brand };
for (const [name, job] of Object.entries(jobs)) if (run(name)) await job();
