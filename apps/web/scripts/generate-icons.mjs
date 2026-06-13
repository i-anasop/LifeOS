// Generates the LifeOS star-and-crescent PWA/Apple icons as PNGs without any
// image dependencies (raw PNG chunks + zlib + per-pixel math). Mirrors the
// SVG mark in components/brand/Logo.tsx and app/icon.svg.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "public", "icons");
mkdirSync(outDir, { recursive: true });

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

const lerp = (a, b, t) => Math.round(a + (b - a) * t);
function gradient(t) {
  // indigo #6366F1 -> violet #8B5CF6 -> pink #EC4899
  if (t < 0.55) {
    const u = t / 0.55;
    return [lerp(0x63, 0x8b, u), lerp(0x66, 0x5c, u), lerp(0xf1, 0xf6, u)];
  }
  const u = (t - 0.55) / 0.45;
  return [lerp(0x8b, 0xec, u), lerp(0x5c, 0x48, u), lerp(0xf6, 0x99, u)];
}

function inCircle(x, y, cx, cy, r) {
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

// 4-point star (astroid): |dx|^(2/3) + |dy|^(2/3) <= 1 in normalized space
function inStar(x, y, cx, cy, r) {
  const ax = Math.abs(x - cx) / r;
  const ay = Math.abs(y - cy) / r;
  return Math.pow(ax, 2 / 3) + Math.pow(ay, 2 / 3) <= 1;
}

function makePng(size, { maskable = false } = {}) {
  // normalized geometry (0..1) mirrors the SVG (viewBox 100)
  const S = size;
  const pad = maskable ? S * 0.12 : 0; // safe-zone padding for maskable
  const inner = S - pad * 2;
  const radius = S * 0.22; // rounded corners (skip for maskable full-bleed)
  const N = (v) => pad + v * inner; // map 0..1 → padded box

  const c1 = { x: N(0.54), y: N(0.52), r: 0.3 * inner };
  const c2 = { x: N(0.67), y: N(0.44), r: 0.255 * inner };
  const star = { x: N(0.71), y: N(0.45), r: 0.115 * inner };

  const rows = [];
  for (let y = 0; y < S; y++) {
    const row = Buffer.alloc(1 + S * 4);
    row[0] = 0;
    for (let x = 0; x < S; x++) {
      // rounded-rect background (full-bleed for maskable)
      let bg = true;
      if (!maskable) {
        const rx = Math.min(x, S - 1 - x);
        const ry = Math.min(y, S - 1 - y);
        if (rx < radius && ry < radius) {
          const dx = radius - rx;
          const dy = radius - ry;
          bg = dx * dx + dy * dy <= radius * radius;
        }
      }
      const off = 1 + x * 4;
      if (!bg) {
        row[off] = row[off + 1] = row[off + 2] = row[off + 3] = 0; // transparent
        continue;
      }
      const isCrescent = inCircle(x, y, c1.x, c1.y, c1.r) && !inCircle(x, y, c2.x, c2.y, c2.r);
      const isStar = inStar(x, y, star.x, star.y, star.r);
      if (isCrescent || isStar) {
        row[off] = row[off + 1] = row[off + 2] = 255;
        row[off + 3] = 255;
      } else {
        const [r, g, b] = gradient((x + y) / (2 * S));
        row[off] = r;
        row[off + 1] = g;
        row[off + 2] = b;
        row[off + 3] = 255;
      }
    }
    rows.push(row);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

writeFileSync(join(outDir, "icon-192.png"), makePng(192));
writeFileSync(join(outDir, "icon-512.png"), makePng(512));
writeFileSync(join(outDir, "icon-512-maskable.png"), makePng(512, { maskable: true }));
writeFileSync(join(outDir, "apple-icon.png"), makePng(180));
console.log("LifeOS icons written to", outDir);
