"use client";

import * as THREE from "three";

const cache = new Map<string, THREE.Texture>();

function canvasTex(key: string, size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat: [number, number] = [1, 1]) {
  const k = `${key}:${repeat.join("x")}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  cache.set(k, t);
  return t;
}

/** Pseudoaleatorio determinista. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export const woodTex = (rx: number, rz: number) =>
  canvasTex(
    "wood",
    512,
    (g, s) => {
      const r = rng(7);
      const rows = 8;
      const h = s / rows;
      for (let i = 0; i < rows; i++) {
        let x = -r() * 200;
        while (x < s) {
          const len = 160 + r() * 220;
          const l = 58 + r() * 10;
          g.fillStyle = `hsl(30 ${32 + r() * 10}% ${l}%)`;
          g.fillRect(x, i * h, len, h);
          g.globalAlpha = 0.08;
          for (let k = 0; k < 6; k++) {
            g.fillStyle = r() > 0.5 ? "#3b2414" : "#ffffff";
            g.fillRect(x, i * h + r() * h, len, 1 + r() * 2);
          }
          g.globalAlpha = 1;
          g.fillStyle = "rgba(40,24,12,0.35)";
          g.fillRect(x, i * h, 2, h);
          x += len;
        }
        g.fillStyle = "rgba(40,24,12,0.3)";
        g.fillRect(0, i * h, s, 1.5);
      }
    },
    [rx, rz],
  );

export const tileTex = (rx: number, rz: number) =>
  canvasTex(
    "tile",
    256,
    (g, s) => {
      const r = rng(3);
      const n = 4;
      const t = s / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          g.fillStyle = `hsl(36 12% ${88 + r() * 4}%)`;
          g.fillRect(i * t, j * t, t, t);
        }
      g.strokeStyle = "rgba(120,110,100,0.45)";
      g.lineWidth = 2;
      for (let i = 0; i <= n; i++) {
        g.beginPath();
        g.moveTo(i * t, 0);
        g.lineTo(i * t, s);
        g.moveTo(0, i * t);
        g.lineTo(s, i * t);
        g.stroke();
      }
    },
    [rx, rz],
  );

export const grassTex = (rep: number) =>
  canvasTex(
    "grass",
    512,
    (g, s) => {
      g.fillStyle = "#7d9161";
      g.fillRect(0, 0, s, s);
      const r = rng(11);
      for (let i = 0; i < 9000; i++) {
        const l = 32 + r() * 22;
        g.fillStyle = `hsla(${78 + r() * 22} ${20 + r() * 16}% ${l}% / 0.55)`;
        g.fillRect(r() * s, r() * s, 1.5, 2 + r() * 4);
      }
    },
    [rep, rep],
  );

export const asphaltTex = (rx: number, rz: number) =>
  canvasTex(
    "asphalt",
    256,
    (g, s) => {
      g.fillStyle = "#4a4c50";
      g.fillRect(0, 0, s, s);
      const r = rng(5);
      for (let i = 0; i < 5000; i++) {
        const l = 22 + r() * 30;
        g.fillStyle = `hsla(220 4% ${l}% / 0.6)`;
        g.fillRect(r() * s, r() * s, 1.2, 1.2);
      }
    },
    [rx, rz],
  );

export const sidingTex = (rx: number, ry: number) =>
  canvasTex(
    "siding",
    256,
    (g, s) => {
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, s, s);
      const rows = 12;
      const h = s / rows;
      for (let i = 0; i < rows; i++) {
        const grd = g.createLinearGradient(0, i * h, 0, (i + 1) * h);
        grd.addColorStop(0, "rgba(0,0,0,0.13)");
        grd.addColorStop(0.18, "rgba(0,0,0,0)");
        grd.addColorStop(1, "rgba(0,0,0,0.03)");
        g.fillStyle = grd;
        g.fillRect(0, i * h, s, h);
      }
    },
    [rx, ry],
  );

export const gravelTex = (rx: number, rz: number) =>
  canvasTex(
    "gravel",
    256,
    (g, s) => {
      g.fillStyle = "#cdc3b2";
      g.fillRect(0, 0, s, s);
      const r = rng(9);
      for (let i = 0; i < 6000; i++) {
        const l = 55 + r() * 30;
        g.fillStyle = `hsla(${30 + r() * 15} ${8 + r() * 10}% ${l}% / 0.7)`;
        const d = 1 + r() * 2.2;
        g.fillRect(r() * s, r() * s, d, d);
      }
    },
    [rx, rz],
  );

/** Césped de campo de golf: verde profundo con franjas de corte. */
export const lawnTex = (rep: number) =>
  canvasTex(
    "lawn",
    1024,
    (g, s) => {
      const bands = 8;
      for (let i = 0; i < bands; i++) {
        g.fillStyle = i % 2 ? "#4f7834" : "#58823a";
        g.fillRect(0, (i * s) / bands, s, s / bands);
      }
      const r = rng(21);
      for (let i = 0; i < 60000; i++) {
        const y = r() * s;
        const band = Math.floor((y / s) * bands) % 2;
        const l = (band ? 24 : 28) + r() * 14;
        g.fillStyle = `hsla(${88 + r() * 18} ${30 + r() * 16}% ${l}% / 0.55)`;
        g.fillRect(r() * s, y, 1.2, 2 + r() * 3);
      }
    },
    [rep, rep],
  );

/** Adoquín travertino en hilera, con junta fina. */
export const paverTex = (rx: number, rz: number) =>
  canvasTex(
    "paver",
    512,
    (g, s) => {
      const r = rng(33);
      g.fillStyle = "#b9ad98";
      g.fillRect(0, 0, s, s);
      const rows = 8;
      const h = s / rows;
      for (let i = 0; i < rows; i++) {
        let x = i % 2 ? -h : 0;
        while (x < s) {
          const w = h * 2;
          const l = 78 + r() * 8;
          g.fillStyle = `hsl(${34 + r() * 8} ${18 + r() * 10}% ${l}%)`;
          g.fillRect(x + 2, i * h + 2, w - 4, h - 4);
          g.globalAlpha = 0.08;
          for (let k = 0; k < 40; k++) {
            g.fillStyle = r() > 0.5 ? "#6b5a44" : "#ffffff";
            g.fillRect(x + r() * w, i * h + r() * h, 2, 2);
          }
          g.globalAlpha = 1;
          x += w;
        }
      }
    },
    [rx, rz],
  );

export const mulchTex = (rx: number, rz: number) =>
  canvasTex(
    "mulch",
    256,
    (g, s) => {
      g.fillStyle = "#3a2618";
      g.fillRect(0, 0, s, s);
      const r = rng(41);
      for (let i = 0; i < 5000; i++) {
        g.fillStyle = `hsla(${18 + r() * 14} ${35 + r() * 20}% ${12 + r() * 18}% / 0.8)`;
        g.fillRect(r() * s, r() * s, 1 + r() * 4, 1 + r() * 1.5);
      }
    },
    [rx, rz],
  );

export const stoneTex = (rx: number, ry: number) =>
  canvasTex(
    "stone",
    256,
    (g, s) => {
      const r = rng(55);
      g.fillStyle = "#cfc4b2";
      g.fillRect(0, 0, s, s);
      const rows = 6;
      const h = s / rows;
      for (let i = 0; i < rows; i++) {
        let x = -r() * 40;
        while (x < s) {
          const w = 40 + r() * 60;
          g.fillStyle = `hsl(${32 + r() * 10} ${12 + r() * 10}% ${70 + r() * 14}%)`;
          g.fillRect(x + 2, i * h + 2, w - 4, h - 4);
          x += w;
        }
      }
    },
    [rx, ry],
  );
