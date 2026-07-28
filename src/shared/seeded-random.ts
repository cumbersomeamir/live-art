export function hashSeed(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function mulberry32(a: number) {
  return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export interface PaintMark { x: number; y: number; rx: number; ry: number; rotation: number; alpha: number; kind: number }
export function generatePaintMarks(seed: string, count = 520): PaintMark[] {
  const rand = mulberry32(hashSeed(seed));
  const cols = 10, rows = 8, cells = Array.from({ length: cols * rows }, (_, i) => i);
  for (let i = cells.length - 1; i; i--) { const j = Math.floor(rand() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const marks: PaintMark[] = [];
  for (let i = 0; i < count; i++) {
    const cell = cells[i % cells.length], col = cell % cols, row = Math.floor(cell / cols), detail = i / count;
    const size = (1 - detail * .72) * (.055 + rand() * .09);
    marks.push({ x: (col + .08 + rand() * .84) / cols, y: (row + .08 + rand() * .84) / rows,
      rx: size * (.65 + rand() * 1.5), ry: size * (.18 + rand() * .7), rotation: (rand() - .5) * Math.PI,
      alpha: .45 + rand() * .55, kind: Math.floor(rand() * 4) });
  }
  return marks;
}
