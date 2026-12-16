/**
 * Motor de planos: convierte una lista de cuartos (rectángulos en metros, múltiplos de 0.5)
 * en una rejilla caminable con paredes, puertas y ventanas.
 */
import type { T } from "./i18n";

export type RoomKind = "living" | "kitchen" | "dining" | "bed" | "bath" | "hall" | "laundry";
export type Side = "n" | "s" | "e" | "w";

export type Room = { id: string; name: T; kind: RoomKind; x: number; z: number; w: number; d: number };
export type Layout = {
  rooms: Room[];
  doors: [string, string][];
  /** Puerta principal: cuarto y lado que da al exterior (n = z mínimo). */
  entry: { room: string; side: Side };
};

export const CELL = 0.5;
export const WALL_H = 2.6;

export type Built = {
  cols: number;
  rows: number;
  width: number;
  depth: number;
  grid: (number | -1)[]; // índice de cuarto o -1 (afuera)
  /** aristas con pared: "v:i:j" separa (i-1,j) y (i,j); "h:i:j" separa (i,j-1) y (i,j) */
  walls: Set<string>;
  exterior: Set<string>;
  windows: Set<string>;
  entryEdges: Set<string>;
  doorEdges: Set<string>;
  start: { x: number; z: number; yaw: number };
  layout: Layout;
};

const key = (t: "v" | "h", i: number, j: number) => `${t}:${i}:${j}`;

export function build(layout: Layout): Built {
  const width = Math.max(...layout.rooms.map((r) => r.x + r.w));
  const depth = Math.max(...layout.rooms.map((r) => r.z + r.d));
  const cols = Math.round(width / CELL);
  const rows = Math.round(depth / CELL);
  const grid: (number | -1)[] = new Array(cols * rows).fill(-1);
  layout.rooms.forEach((r, idx) => {
    for (let i = Math.round(r.x / CELL); i < Math.round((r.x + r.w) / CELL); i++)
      for (let j = Math.round(r.z / CELL); j < Math.round((r.z + r.d) / CELL); j++) grid[j * cols + i] = idx;
  });
  const at = (i: number, j: number) => (i < 0 || j < 0 || i >= cols || j >= rows ? -1 : grid[j * cols + i]);

  const walls = new Set<string>();
  const exterior = new Set<string>();
  for (let j = 0; j < rows; j++)
    for (let i = 0; i <= cols; i++) {
      const a = at(i - 1, j);
      const b = at(i, j);
      if (a !== b) {
        walls.add(key("v", i, j));
        if (a === -1 || b === -1) exterior.add(key("v", i, j));
      }
    }
  for (let i = 0; i < cols; i++)
    for (let j = 0; j <= rows; j++) {
      const a = at(i, j - 1);
      const b = at(i, j);
      if (a !== b) {
        walls.add(key("h", i, j));
        if (a === -1 || b === -1) exterior.add(key("h", i, j));
      }
    }

  // Puertas interiores: centradas en el tramo compartido, 1 m (2 celdas) o lo que quepa.
  const doorEdges = new Set<string>();
  const idx = (id: string) => layout.rooms.findIndex((r) => r.id === id);
  for (const [ra, rb] of layout.doors) {
    const a = idx(ra);
    const b = idx(rb);
    const shared: string[] = [];
    for (let j = 0; j < rows; j++)
      for (let i = 1; i < cols; i++) {
        const p = at(i - 1, j);
        const q = at(i, j);
        if ((p === a && q === b) || (p === b && q === a)) shared.push(key("v", i, j));
      }
    for (let i = 0; i < cols; i++)
      for (let j = 1; j < rows; j++) {
        const p = at(i, j - 1);
        const q = at(i, j);
        if ((p === a && q === b) || (p === b && q === a)) shared.push(key("h", i, j));
      }
    if (!shared.length) continue;
    shared.sort((x, y) => {
      const [, xi, xj] = x.split(":").map(Number);
      const [, yi, yj] = y.split(":").map(Number);
      return xi + xj - (yi + yj);
    });
    const n = Math.min(2, shared.length);
    const s0 = Math.floor((shared.length - n) / 2);
    for (let k = s0; k < s0 + n; k++) {
      walls.delete(shared[k]);
      doorEdges.add(shared[k]);
    }
  }

  // Puerta principal
  const entryEdges = new Set<string>();
  const er = layout.rooms[idx(layout.entry.room)];
  const side = layout.entry.side;
  const ci = Math.round(er.x / CELL);
  const cj = Math.round(er.z / CELL);
  const cw = Math.round(er.w / CELL);
  const cd = Math.round(er.d / CELL);
  const along = side === "n" || side === "s" ? cw : cd;
  const s0 = Math.floor(along / 2) - 1;
  for (let k = s0; k < s0 + 2; k++) {
    const e =
      side === "n" ? key("h", ci + k, cj) : side === "s" ? key("h", ci + k, cj + cd) : side === "w" ? key("v", ci, cj + k) : key("v", ci + cw, cj + k);
    walls.delete(e);
    exterior.delete(e);
    entryEdges.add(e);
  }

  // Ventanas en paredes exteriores: un tramo de 1 m cada ~3 m, lejos de esquinas y de la puerta.
  const windows = new Set<string>();
  const ext = [...exterior];
  for (const e of ext) {
    const [t, si, sj] = e.split(":");
    const i = +si;
    const j = +sj;
    const along = t === "h" ? i : j;
    if (along % 6 === 2 || along % 6 === 3) {
      const nb = t === "h" ? [key("h", i - 1, j), key("h", i + 1, j)] : [key("v", i, j - 1), key("v", i, j + 1)];
      if (nb.every((x) => exterior.has(x) && !entryEdges.has(x))) windows.add(e);
    }
  }

  // Punto de partida: dentro de la entrada, mirando hacia adentro.
  const cx = er.x + er.w / 2;
  const cz = er.z + er.d / 2;
  const off = 1.1;
  const start =
    side === "n"
      ? { x: cx, z: er.z + off, yaw: Math.PI }
      : side === "s"
        ? { x: cx, z: er.z + er.d - off, yaw: 0 }
        : side === "w"
          ? { x: er.x + off, z: cz, yaw: -Math.PI / 2 }
          : { x: er.x + er.w - off, z: cz, yaw: Math.PI / 2 };

  return { cols, rows, width, depth, grid, walls, exterior, windows, entryEdges, doorEdges, start, layout };
}

export function roomAt(b: Built, x: number, z: number) {
  const i = Math.floor(x / CELL);
  const j = Math.floor(z / CELL);
  if (i < 0 || j < 0 || i >= b.cols || j >= b.rows) return -1;
  return b.grid[j * b.cols + i];
}

/** ¿Se puede ir de (x0,z0) a (x1,z1) sin cruzar paredes? Pasos pequeños (< 1 celda). */
export function blocked(b: Built, x0: number, z0: number, x1: number, z1: number) {
  const i0 = Math.floor(x0 / CELL);
  const j0 = Math.floor(z0 / CELL);
  const i1 = Math.floor(x1 / CELL);
  const j1 = Math.floor(z1 / CELL);
  if (i1 < 0 || j1 < 0 || i1 >= b.cols || j1 >= b.rows) return true;
  if (b.grid[j1 * b.cols + i1] === -1) return true;
  if (i1 !== i0 && b.walls.has(key("v", Math.max(i0, i1), j0))) return true;
  if (j1 !== j0 && b.walls.has(key("h", i0, Math.max(j0, j1)))) return true;
  if (i1 !== i0 && j1 !== j0) {
    if (b.walls.has(key("v", Math.max(i0, i1), j1)) || b.walls.has(key("h", i1, Math.max(j0, j1)))) return true;
  }
  return false;
}

/** Movimiento con radio y deslizamiento por paredes. */
export function move(b: Built, x: number, z: number, dx: number, dz: number, r = 0.22) {
  let nx = x;
  let nz = z;
  const sx = Math.sign(dx) * r;
  if (dx && !blocked(b, nx + sx, nz, nx + dx + sx, nz) && !blocked(b, nx + sx, nz - r * 0.7, nx + dx + sx, nz - r * 0.7) && !blocked(b, nx + sx, nz + r * 0.7, nx + dx + sx, nz + r * 0.7)) nx += dx;
  const sz = Math.sign(dz) * r;
  if (dz && !blocked(b, nx, nz + sz, nx, nz + dz + sz) && !blocked(b, nx - r * 0.7, nz + sz, nx - r * 0.7, nz + dz + sz) && !blocked(b, nx + r * 0.7, nz + sz, nx + r * 0.7, nz + dz + sz)) nz += dz;
  return { x: nx, z: nz };
}

/** Lados de un cuarto que tienen puerta (para colocar muebles contra paredes libres). */
export function doorSides(b: Built, roomIdx: number): Set<Side> {
  const r = b.layout.rooms[roomIdx];
  const out = new Set<Side>();
  const ci = Math.round(r.x / CELL);
  const cj = Math.round(r.z / CELL);
  const cw = Math.round(r.w / CELL);
  const cd = Math.round(r.d / CELL);
  const open = (e: string) => b.doorEdges.has(e) || b.entryEdges.has(e);
  for (let k = 0; k < cw; k++) {
    if (open(key("h", ci + k, cj))) out.add("n");
    if (open(key("h", ci + k, cj + cd))) out.add("s");
  }
  for (let k = 0; k < cd; k++) {
    if (open(key("v", ci, cj + k))) out.add("w");
    if (open(key("v", ci + cw, cj + k))) out.add("e");
  }
  return out;
}
