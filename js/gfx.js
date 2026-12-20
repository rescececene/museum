// 3D 공통 도구 — 난수, 모양 합치기, 색 칠하기, 부드러운 점 그림, 표지판 글씨 한 장(아틀라스)
import * as THREE from 'three';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// 한 가지 색을 꼭짓점 색으로
export function paint(geom, color) {
  const g = geom.index ? geom.toNonIndexed() : geom;
  const c = new THREE.Color(color);
  const n = g.getAttribute('position').count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

// 여러 모양을 한 모양으로(같은 속성을 가진 것끼리) — draw call 줄이기
export function merge(geoms) {
  const parts = geoms.map((g) => (g.index ? g.toNonIndexed() : g));
  const names = ['position', 'normal', 'uv', 'color'].filter((n) => parts.every((p) => p.getAttribute(n)));
  const out = new THREE.BufferGeometry();
  for (const n of names) {
    const size = parts[0].getAttribute(n).itemSize;
    const total = parts.reduce((s, p) => s + p.getAttribute(n).count, 0);
    const arr = new Float32Array(total * size);
    let o = 0;
    for (const p of parts) {
      const a = p.getAttribute(n).array;
      arr.set(a, o);
      o += a.length;
    }
    out.setAttribute(n, new THREE.BufferAttribute(arr, size));
  }
  return out;
}

// 가운데가 밝고 가장자리가 사라지는 동그란 점
export function dotTexture(size = 64, soft = 0.0) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(Math.min(0.9, 0.25 + soft), 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// 표지판 글씨를 한 장에 모음 → 모든 표지판이 한 번에 그려짐
// labels: [{big, small}] — 나무판 위에 새긴 글씨
export async function signAtlas(labels) {
  try {
    await Promise.all([
      document.fonts.load('700 60px "Gowun Batang"'),
      document.fonts.load('400 28px "Gowun Batang"'),
    ]);
  } catch {
    /* 글꼴이 늦으면 기본 글꼴로 */
  }
  const cols = 8;
  const cw = 256;
  const ch = 128;
  const rows = Math.max(1, Math.ceil(labels.length / cols));
  let H = 128;
  while (H < rows * ch) H *= 2;
  const c = document.createElement('canvas');
  c.width = cols * cw;
  c.height = H;
  const g = c.getContext('2d');
  const R = rng(77);
  labels.forEach((lb, i) => {
    const x = (i % cols) * cw;
    const y = Math.floor(i / cols) * ch;
    // 나무판: 결이 있는 짙은 갈색
    g.fillStyle = '#5e4128';
    g.fillRect(x, y, cw, ch);
    for (let k = 0; k < 26; k++) {
      g.strokeStyle = `rgba(${40 + R() * 30},${22 + R() * 16},${10},${0.18 + R() * 0.22})`;
      g.lineWidth = 1 + R() * 2;
      const yy = y + R() * ch;
      g.beginPath();
      g.moveTo(x, yy);
      g.bezierCurveTo(x + cw * 0.3, yy + (R() - 0.5) * 10, x + cw * 0.7, yy + (R() - 0.5) * 10, x + cw, yy + (R() - 0.5) * 6);
      g.stroke();
    }
    g.strokeStyle = 'rgba(40,24,12,0.55)';
    g.lineWidth = 6;
    g.strokeRect(x + 3, y + 3, cw - 6, ch - 6);
    const carve = (text, size, weight, cy) => {
      let s = size;
      g.font = `${weight} ${s}px "Gowun Batang", serif`;
      while (g.measureText(text).width > cw - 34 && s > 16) {
        s -= 2;
        g.font = `${weight} ${s}px "Gowun Batang", serif`;
      }
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      // 짙은 나무판에 크림색 페인트 글씨(등산로 안내판처럼) — 멀리서도 읽히게
      g.fillStyle = 'rgba(20,10,4,0.6)';
      g.fillText(text, x + cw / 2 + 2, y + cy + 2);
      g.fillStyle = '#f4e8d2';
      g.fillText(text, x + cw / 2, y + cy);
    };
    if (lb.small) {
      carve(lb.big, 46, 700, 52);
      carve(lb.small, 24, 400, 98);
    } else {
      carve(lb.big, 58, 700, 66);
    }
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const uv = (i) => {
    const x = (i % cols) * cw;
    const y = Math.floor(i / cols) * ch;
    return [x / c.width, 1 - (y + ch) / H, (x + cw) / c.width, 1 - y / H];
  };
  return { texture: tex, uv };
}
