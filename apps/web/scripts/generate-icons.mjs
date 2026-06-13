// Generates the LifeOS gradient-ring PWA/Apple icons as PNGs without any image
// dependencies (raw PNG chunks + zlib + per-pixel math). Mirrors the SVG mark
// in components/brand/Logo.tsx and app/icon.svg — a thick indigo→pink→coral
// ring with soft glossy highlights on a white rounded tile.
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

const lerp = (a, b, t) => a + (b - a) * t;
// diagonal indigo-violet -> pink -> coral
function ringColor(t) {
  if (t < 0.5) {
    const u = t / 0.5;
    return [lerp(0x8b, 0xec, u), lerp(0x5c, 0x48, u), lerp(0xf6, 0x99, u)];
  }
  const u = (t - 0.5) / 0.5;
  return [lerp(0xec, 0xfb, u), lerp(0x48, 0x77, u), lerp(0x99, 0x47, u)];
}

function makePng(size, { maskable = false } = {}) {
  const S = size;
  const pad = maskable ? S * 0.14 : 0; // safe-zone padding for maskable
  const inner = S - pad * 2;
  const corner = S * 0.22;
  const cx = S / 2;
  const cy = S / 2;
  const rMid = 0.31 * inner; // ring centerline radius
  const half = 0.075 * inner; // half ring thickness (stroke-width ~15/100)
  const rOuter = rMid + half;
  const rInner = rMid - half;

  // glossy highlight centers (normalized → padded box)
  const N = (v) => pad + v * inner;
  const gloss = [
    { x: N(0.72), y: N(0.29), r: 0.1 * inner, a: 0.5 },
    { x: N(0.29), y: N(0.72), r: 0.085 * inner, a: 0.42 },
  ];

  const rows = [];
  for (let y = 0; y < S; y++) {
    const row = Buffer.alloc(1 + S * 4);
    row[0] = 0;
    for (let x = 0; x < S; x++) {
      const off = 1 + x * 4;

      // rounded-rect white tile (full-bleed for maskable)
      let onTile = true;
      if (!maskable) {
        const rx = Math.min(x, S - 1 - x);
        const ry = Math.min(y, S - 1 - y);
        if (rx < corner && ry < corner) {
          const dx = corner - rx;
          const dy = corner - ry;
          onTile = dx * dx + dy * dy <= corner * corner;
        }
      }
      if (!onTile) {
        row[off] = row[off + 1] = row[off + 2] = row[off + 3] = 0;
        continue;
      }

      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist >= rInner && dist <= rOuter) {
        let [r, g, b] = ringColor((x + y) / (2 * S));
        // blend glossy highlights toward white
        for (const h of gloss) {
          const hd = Math.hypot(x - h.x, y - h.y);
          if (hd < h.r) {
            const k = (1 - hd / h.r) * h.a;
            r = lerp(r, 255, k);
            g = lerp(g, 255, k);
            b = lerp(b, 255, k);
          }
        }
        row[off] = Math.round(r);
        row[off + 1] = Math.round(g);
        row[off + 2] = Math.round(b);
        row[off + 3] = 255;
      } else {
        // white tile background
        row[off] = row[off + 1] = row[off + 2] = 255;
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
console.log("LifeOS ring icons written to", outDir);
