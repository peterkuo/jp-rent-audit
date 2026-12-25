// Custom geometric receipt + audit check mark icon for jp-rent-audit.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x345747;
  const fg = 0xf5f3ec;
  const stroke = n * 0.042;
  const left = n * 0.27;
  const right = n * 0.73;
  const top = n * 0.20;
  const bottom = n * 0.80;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      const inBoxX = u >= left && u <= right;
      const inBoxY = v >= top && v <= bottom;
      const border =
        (inBoxY && (Math.abs(u - left) < stroke || Math.abs(u - right) < stroke)) ||
        (inBoxX && (Math.abs(v - top) < stroke || Math.abs(v - bottom) < stroke));

      // Top receipt line + check mark inside the document
      const line1 = Math.abs(v - n * 0.35) < stroke * 0.75 && u >= n * 0.36 && u <= n * 0.64;
      const chk1 = distToSegment(u, v, n * 0.37, n * 0.56, n * 0.46, n * 0.65) < stroke * 0.85;
      const chk2 = distToSegment(u, v, n * 0.46, n * 0.65, n * 0.64, n * 0.46) < stroke * 0.85;

      const ink = border || line1 || chk1 || chk2;
      data.writeUIntBE(ink ? fg : bg, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
