// 박물관 3D — 바닥 · 벽 · 문 · 1000일 홀 둥근 천장(별 = 관람객) · 액자 · 사진 · 향수병 · 트로피 · 의자 · 나
import * as THREE from 'three';
import { rng, paint, merge, dotTexture } from './gfx.js';
import { createAvatar, LANTERN, GLOW } from './avatar.js';
import { ROOMS, DOORS, CEIL, WALL_T, CAM_DIST, ROOM_NAME, SEAT_TOP, slots as planSlots, cameraClamp } from './plan.js';
import { dateOf } from './days.js';
import { scentName } from './ui.js';
import { boardText, fmtViews } from './boards.js';

const col = (h) => new THREE.Color(h);
export const LOOK_COL = {
  floral: '#f2b6c8', sea: '#8fd0d3', bubbles: '#dceefa', rain: '#a9d3b4', forest: '#c4d6a0', incense: '#dcc7a8', night: '#ffd38f',
};
const STYLE = {
  lobby: { wall: '#f1e8db', floor: '#cdbfae', ceil: '#efe6d8', trim: '#9a7a55' },
  hall: { wall: '#262d47', floor: '#2b2e3c', ceil: '#141a30', trim: '#c9a45c' },
  history: { wall: '#f3e6d6', floor: '#b48f70', ceil: '#f4ebe0', trim: '#a8805f' }, // 역사관: 따뜻한 크림 · 나무
  album: { wall: '#f8e9ee', floor: '#cdb7b3', ceil: '#fbf1f4', trim: '#c58a9c' }, // 음반관: 향수 가게 분홍
  awards: { wall: '#2e3550', floor: '#4a3a2e', ceil: '#232945', trim: '#c9a45c' }, // 수상관: 남색 · 금빛
  photo: { wall: '#f6f4f0', floor: '#a8927a', ceil: '#fbfaf7', trim: '#8d8478' }, // 사진관: 흰 전시벽
  aw: { wall: '#eef0f4', floor: '#9aa3b0', ceil: '#f6f7fa', trim: '#e8497a' }, // 안원잘부관: 밝은 촬영장 · 분홍 띠
};
const STAR_CAP = 30000;
const DOOR_H = CEIL; // 문은 천장까지 트인 큰 출입구(낮은 통로 천장이 카메라를 가리지 않게)

const hash = (n) => {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// 둥근 천장의 i 번째 별 자리: 테두리 가까이부터 꼭대기 쪽으로 차오름
export function domePos(i) {
  const t = Math.sqrt((i + 0.5) / STAR_CAP);
  const polar = (84 - 78 * t) * (Math.PI / 180) + (hash(i * 3 + 1) - 0.5) * 0.04;
  const az = i * 2.399963229728653 + (hash(i * 3 + 2) - 0.5) * 0.08;
  const r = 9.75;
  return new THREE.Vector3(Math.sin(polar) * Math.sin(az) * r, CEIL + Math.cos(polar) * r, Math.sin(polar) * Math.cos(az) * r);
}

// 글자판 한 장(아틀라스): 장면 명판 · 향수병 이름 · 트로피 명패
async function labelAtlas(cells) {
  try {
    await Promise.all([document.fonts.load('700 52px "Gowun Batang"'), document.fonts.load('500 26px "Walk Sans"')]);
  } catch {
    /* 늦으면 기본 글꼴 */
  }
  const cw = 512;
  const ch = 256;
  const cols = 4;
  const rows = Math.ceil(cells.length / cols);
  const H = Math.max(ch, rows * ch); // WebGL2 라 2의 거듭제곱이 아니어도 됨 — 휴대폰 메모리 아끼기
  const c = document.createElement('canvas');
  c.width = cols * cw;
  c.height = H;
  const g = c.getContext('2d');
  cells.forEach((cell, i) => {
    const x = (i % cols) * cw;
    const y = Math.floor(i / cols) * ch;
    g.fillStyle = cell.dark ? '#1f2335' : '#f4f0e7';
    g.fillRect(x, y, cw, ch);
    g.fillStyle = cell.dark ? '#c9a45c' : '#b9a27c';
    g.fillRect(x + 24, y + 22, 48, 3);
    const ink = cell.dark ? '#f6ecd9' : '#2a2419';
    const sub = cell.dark ? 'rgba(246,236,217,0.72)' : '#6d604b';
    const fit = (text, weight, size, family, maxW) => {
      let s = size;
      g.font = `${weight} ${s}px ${family}`;
      while (g.measureText(text).width > maxW && s > 14) {
        s -= 2;
        g.font = `${weight} ${s}px ${family}`;
      }
    };
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    if (cell.top) {
      fit(cell.top, 500, 24, '"Walk Sans", sans-serif', cw - 48);
      g.fillStyle = sub;
      g.fillText(cell.top, x + 24, y + 62);
    }
    fit(cell.title, 700, 54, '"Gowun Batang", serif', cw - 48);
    g.fillStyle = ink;
    g.fillText(cell.title, x + 24, y + 128);
    if (cell.line) {
      // 두 줄까지 줄바꿈
      g.font = '500 22px "Walk Sans", sans-serif';
      g.fillStyle = sub;
      const words = cell.line.split(' ');
      let line = '';
      let yy = y + 176;
      let n = 0;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (g.measureText(test).width > cw - 48 && line) {
          g.fillText(line, x + 24, yy);
          yy += 32;
          line = w;
          if (++n >= 2) break;
        } else line = test;
      }
      if (n < 2 && line) g.fillText(line, x + 24, yy);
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
  return { tex, uv };
}

// 큰 글판(로비 제목 · 연표)
async function bigPanel(draw, w = 1024, h = 512) {
  try {
    await document.fonts.load('700 96px "Gowun Batang"');
  } catch {
    /* 기본 글꼴 */
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function loadImage(src) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
}

// 사진 텍스처(긴 변 512 로 줄여 GPU 메모리 아끼기). credit 이 있으면 아래에 흰 띠 + 출처 줄(띠 높이 = 사진 폭의 stripK)
export const STRIP = 0.12; // 출처 띠 높이(m)
async function photoTexture(src, credit = '', stripK = 0) {
  const im = await loadImage(src);
  if (!im) return null;
  const s = Math.min(1, 512 / Math.max(im.naturalWidth, im.naturalHeight));
  const W = Math.max(1, Math.round(im.naturalWidth * s));
  const H = Math.max(1, Math.round(im.naturalHeight * s));
  const SH = credit ? Math.max(18, Math.round(W * stripK)) : 0;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H + SH;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0, W, H);
  if (SH) {
    g.fillStyle = '#f4f0e7';
    g.fillRect(0, H, W, SH);
    let size = Math.round(SH * 0.52);
    g.font = `500 ${size}px "Walk Sans", sans-serif`;
    while (g.measureText(credit).width > W - 16 && size > 9) {
      size -= 1;
      g.font = `500 ${size}px "Walk Sans", sans-serif`;
    }
    g.fillStyle = '#5a4e3c';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(credit, W / 2, H + SH / 2 + 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return { tex: t, w: im.naturalWidth, h: im.naturalHeight };
}

// 글자를 maxW 안에 맞춤(글꼴 크기를 줄임)
function fitFont(g, text, weight, size, family, maxW, min = 14) {
  let sz = size;
  g.font = `${weight} ${sz}px ${family}`;
  while (g.measureText(text).width > maxW && sz > min) {
    sz -= 2;
    g.font = `${weight} ${sz}px ${family}`;
  }
  return sz;
}

// 영상 화면: 썸네일 + 가운데 ▶ + 아래 띠(제목 · 조회수)
async function screenTexture(src, title, sub) {
  const im = await loadImage(src);
  if (!im) return null;
  const W = 512;
  const H = Math.round((W * im.naturalHeight) / im.naturalWidth);
  const SH = 112;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H + SH;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath();
  g.arc(W / 2, H / 2, 38, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath();
  g.moveTo(W / 2 - 12, H / 2 - 20);
  g.lineTo(W / 2 + 22, H / 2);
  g.lineTo(W / 2 - 12, H / 2 + 20);
  g.closePath();
  g.fill();
  g.fillStyle = '#16171d';
  g.fillRect(0, H, W, SH);
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  fitFont(g, title, 700, 34, '"Walk Sans", sans-serif', W - 40);
  g.fillStyle = '#f5f1ea';
  g.fillText(title, 20, H + 48);
  g.font = '500 26px "Walk Sans", sans-serif';
  g.fillStyle = '#f39ab7';
  g.fillText(sub, 20, H + 90);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return { tex: t, aspect: (H + SH) / W };
}

// 글판(제목 · 안내도 · 채널 간판 · 명대사 월드컵 · 홍보대사 · 수상 기록 · 사실): 제목 + 작은 글 + 줄들
const BOARD_LOOK = {
  title: { bg: '#2a2335', ink: '#f6ecd9', sub: 'rgba(246,236,217,0.75)', bar: '#c9a45c' },
  map: { bg: '#f4f0e7', ink: '#2a2419', sub: '#7b6d58', bar: '#b9a27c' },
  channel: { bg: '#e8497a', ink: '#ffffff', sub: 'rgba(255,255,255,0.85)', bar: '#ffe066' },
  worldcup: { bg: '#1f2335', ink: '#f6ecd9', sub: '#c9a45c', bar: '#c9a45c' },
  cities: { bg: '#f4f0e7', ink: '#2a2419', sub: '#7b6d58', bar: '#e8497a' },
  awards: { bg: '#1f2335', ink: '#f6ecd9', sub: '#c9a45c', bar: '#c9a45c' },
  fact: { bg: '#fbf8f2', ink: '#2a2419', sub: '#8a7a60', bar: '#e8497a' },
};
function wrapLines(g, text, maxW) {
  const out = [];
  let line = '';
  for (const w of String(text).split(' ')) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > maxW && line) {
      out.push(line);
      line = w;
    } else line = t;
  }
  if (line) out.push(line);
  return out;
}
function boardCanvas(ref, wM, hM, drawMap, img = null, credit = '') {
  const W = 1024;
  const H = Math.round((W * hM) / wM);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const look = BOARD_LOOK[ref.id.startsWith('fact') ? 'fact' : ref.id] || BOARD_LOOK.fact;
  const bt = boardText(ref);
  g.fillStyle = look.bg;
  g.fillRect(0, 0, W, H);
  const pad = Math.round(W * 0.06);
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  let top = pad * 0.8;
  if (img) {
    // 위쪽 절반에 그림(자르지 않고 맞춤) + 오른쪽 아래 출처
    const bw = W - pad * 2;
    const bh = H * 0.5;
    const k = Math.min(bw / img.naturalWidth, bh / img.naturalHeight);
    const iw = img.naturalWidth * k;
    const ih = img.naturalHeight * k;
    g.drawImage(img, pad + (bw - iw) / 2, pad * 0.6, iw, ih);
    if (credit) {
      g.font = '500 28px "Walk Sans", sans-serif';
      g.fillStyle = look.sub;
      g.textAlign = 'right';
      g.fillText(credit, pad + (bw + iw) / 2, pad * 0.6 + ih + 36);
      g.textAlign = 'left';
    }
    top = pad * 0.6 + ih + 50;
  } else {
    g.fillStyle = look.bar;
    g.fillRect(pad, top, 80, 5);
  }
  const small = wM < 2;
  const tSize = fitFont(g, bt.title, 700, small ? (img ? 72 : 92) : ref.id === 'title' ? 120 : 78, '"Gowun Batang", serif', W - pad * 2, 30);
  let y = top + 30 + tSize;
  g.fillStyle = look.ink;
  g.fillText(bt.title, pad, y);
  if (bt.sub) {
    g.font = `500 ${small ? 44 : 36}px "Walk Sans", sans-serif`;
    g.fillStyle = look.sub;
    y += small ? 64 : 56;
    g.fillText(bt.sub, pad, y);
  }
  if (drawMap) {
    drawMap(g, pad, y + 30, W - pad * 2, H - y - 30 - pad * 0.7);
  } else {
    const lsz = small ? 46 : 38;
    g.font = `500 ${lsz}px "Walk Sans", sans-serif`;
    g.fillStyle = look.ink;
    y += lsz * 0.6;
    for (const l of bt.lines) {
      for (const part of wrapLines(g, l, W - pad * 2)) {
        y += lsz * 1.45;
        if (y > H - pad * 0.5) break;
        g.fillText(part, pad, y);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// 한 줄 글 아틀라스(문 간판 · 사진 출처 줄): 같은 글은 한 칸
function lineAtlas(texts, { w = 512, h = 128, font, bg, ink }) {
  const list = [...new Set(texts)];
  let H = 128;
  while (H < list.length * h) H *= 2;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = H;
  const g = c.getContext('2d');
  list.forEach((t, i) => {
    if (bg) {
      g.fillStyle = bg;
      g.fillRect(0, i * h, w, h);
    }
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    fitFont(g, t, font[0], font[1], font[2], w - 24, 10);
    g.fillText(t, w / 2, i * h + h / 2 + 2);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const uv = (t) => {
    const i = list.indexOf(t);
    return [0, 1 - ((i + 1) * h) / H, 1, 1 - (i * h) / H];
  };
  return { tex, uv };
}
const uvQuad = (w, h, [u0, v0, u1, v1]) => {
  const q = new THREE.PlaneGeometry(w, h);
  const uv = q.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0);
  return q;
};

const placeAt = (geom, s, y, out = 0) => {
  const m = new THREE.Matrix4().makeRotationY(s.a).setPosition(s.x + Math.sin(s.a) * out, y, s.z + Math.cos(s.a) * out);
  return geom.applyMatrix4(m);
};

export async function createMuseum({ canvas, content, photos = [], posters = {}, atlases = [], aw = null, isMobile, camDist = CAM_DIST }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  const scene = new THREE.Scene();
  scene.background = col('#0e1222');
  const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.1, 200);
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  const restoredCbs = [];
  canvas.addEventListener('webglcontextrestored', () => restoredCbs.forEach((f) => f()));
  const dot = dotTexture(64);

  scene.add(new THREE.HemisphereLight('#fff4e6', '#6a5a4a', 1.0));
  scene.add(new THREE.AmbientLight('#fff1e0', 0.75));
  const sunish = new THREE.DirectionalLight('#fff0dc', 0.6);
  sunish.position.set(10, 30, 14);
  scene.add(sunish);
  const hallLamp = new THREE.PointLight('#ffd9a0', 22, 16, 1.6);
  hallLamp.position.set(0, 4.2, 0);
  scene.add(hallLamp);

  // ── 바닥 · 천장 ─────────────────────────────────────────────
  {
    const floors = [];
    const ceils = [];
    for (const r of ROOMS) {
      const st = STYLE[r.id];
      if (r.shape === 'circle') {
        floors.push(paint(new THREE.CircleGeometry(r.r, 64).rotateX(-Math.PI / 2), st.floor));
        continue;
      }
      const w = r.x1 - r.x0;
      const d = r.z1 - r.z0;
      const cx = (r.x0 + r.x1) / 2;
      const cz = (r.z0 + r.z1) / 2;
      floors.push(paint(new THREE.PlaneGeometry(w, d, 1, 1).rotateX(-Math.PI / 2).translate(cx, 0, cz), st.floor));
      ceils.push(paint(new THREE.PlaneGeometry(w, d).rotateX(Math.PI / 2).translate(cx, CEIL, cz), st.ceil));
    }
    for (const d of DOORS) {
      const w = d.x1 - d.x0;
      const dd = d.z1 - d.z0;
      floors.push(paint(new THREE.PlaneGeometry(w, dd).rotateX(-Math.PI / 2).translate((d.x0 + d.x1) / 2, 0.005, (d.z0 + d.z1) / 2), '#8b7660'));
      ceils.push(paint(new THREE.PlaneGeometry(w, dd).rotateX(Math.PI / 2).translate((d.x0 + d.x1) / 2, CEIL, (d.z0 + d.z1) / 2), '#e9e0d2'));
    }
    // 바닥 결: 아주 옅은 판자 줄(캔버스 한 장을 반복)
    const fc = document.createElement('canvas');
    fc.width = fc.height = 256;
    const fg = fc.getContext('2d');
    const R = rng(4);
    fg.fillStyle = '#ffffff';
    fg.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      fg.fillStyle = `rgba(0,0,0,${0.05 + R() * 0.06})`;
      fg.fillRect(0, i * 32, 256, 1.5);
      for (let k = 0; k < 40; k++) {
        fg.fillStyle = `rgba(0,0,0,${R() * 0.035})`;
        fg.fillRect(R() * 256, i * 32 + R() * 30, 20 + R() * 60, 1);
      }
    }
    const ftex = new THREE.CanvasTexture(fc);
    ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping;
    const fg2 = merge(floors);
    // 월드 좌표로 uv(2m 마다 반복)
    const pos = fg2.getAttribute('position');
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = pos.getX(i) / 2.4;
      uv[i * 2 + 1] = pos.getZ(i) / 2.4;
    }
    fg2.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    scene.add(new THREE.Mesh(fg2, new THREE.MeshLambertMaterial({ vertexColors: true, map: ftex })));
    scene.add(new THREE.Mesh(merge(ceils), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  }

  // ── 벽(문 자리는 비우고 위에 상인방) ─────────────────────────
  {
    const walls = [];
    const T = WALL_T;
    const wallBox = (ax, az, bx, bz, y0, y1, color) => wallBoxT(ax, az, bx, bz, y0, y1, color, T);
    function wallBoxT(ax, az, bx, bz, y0, y1, color, t) {
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.05) return;
      const g = new THREE.BoxGeometry(len, y1 - y0, t);
      g.rotateY(-Math.atan2(bz - az, bx - ax));
      g.translate((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2);
      walls.push(paint(g, color));
    }
    for (const r of ROOMS) {
      if (r.shape !== 'rect') continue;
      const c = STYLE[r.id].wall;
      const edges = [
        [r.x0, r.z0, r.x1, r.z0],
        [r.x1, r.z0, r.x1, r.z1],
        [r.x1, r.z1, r.x0, r.z1],
        [r.x0, r.z1, r.x0, r.z0],
      ];
      for (const [ax, az, bx, bz] of edges) {
        const horiz = az === bz;
        // 이 벽을 지나는 문
        const gaps = DOORS.filter((d) => (horiz ? d.z0 <= az && d.z1 >= az : d.x0 <= ax && d.x1 >= ax)).map((d) => (horiz ? [d.x0, d.x1] : [d.z0, d.z1]));
        const lo = horiz ? Math.min(ax, bx) : Math.min(az, bz);
        const hi = horiz ? Math.max(ax, bx) : Math.max(az, bz);
        let cur = lo;
        const pieces = [];
        for (const [g0, g1] of gaps.sort((p, q) => p[0] - q[0])) {
          if (g0 > cur) pieces.push([cur, g0]);
          pieces.push([Math.max(cur, g0), Math.min(hi, g1), 'door']);
          cur = Math.max(cur, g1);
        }
        if (cur < hi) pieces.push([cur, hi]);
        for (const [p, q, door] of pieces) {
          const A = horiz ? [p, az] : [ax, p];
          const B = horiz ? [q, az] : [ax, q];
          if (door) continue;
          else {
            wallBox(A[0], A[1], B[0], B[1], 0, CEIL, c);
            // 아래 판벽(조금 어둡게) · 판벽 위 몰딩 · 천장 몰딩
            const dark = new THREE.Color(c).multiplyScalar(0.78).getStyle();
            wallBoxT(A[0], A[1], B[0], B[1], 0, 1.05, dark, 0.34);
            wallBoxT(A[0], A[1], B[0], B[1], 1.05, 1.11, STYLE[r.id].trim || '#8a6a4a', 0.38);
            wallBoxT(A[0], A[1], B[0], B[1], CEIL - 0.16, CEIL, STYLE[r.id].trim || '#8a6a4a', 0.38);
          }
        }
      }
    }
    // 문 통로 옆벽(로비 · 방과 홀 사이 짧은 복도)
    for (const d of DOORS) {
      const horiz = d.x1 - d.x0 < d.z1 - d.z0; // 남북으로 긴 통로
      if (horiz) {
        wallBox(d.x0, d.z0, d.x0, d.z1, 0, DOOR_H, '#d8ccbb');
        wallBox(d.x1, d.z0, d.x1, d.z1, 0, DOOR_H, '#d8ccbb');
      } else {
        wallBox(d.x0, d.z0, d.x1, d.z0, 0, DOOR_H, '#d8ccbb');
        wallBox(d.x0, d.z1, d.x1, d.z1, 0, DOOR_H, '#d8ccbb');
      }
    }
    // 홀 둥근 벽: 문 넷 사이 호 넷 + 문 위 상인방
    const half = Math.asin(2.15 / 10);
    const doorsA = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    for (let i = 0; i < 4; i++) {
      const a0 = doorsA[i] + half;
      const len = Math.PI / 2 - 2 * half;
      walls.push(paint(new THREE.CylinderGeometry(10.15, 10.15, CEIL, 24, 1, true, a0, len).translate(0, CEIL / 2, 0), STYLE.hall.wall));
    }
    // 걸레받이 · 벽 위 띠(금빛) — 홀
    walls.push(paint(new THREE.CylinderGeometry(10.05, 10.05, 0.12, 64, 1, true).translate(0, CEIL - 0.1, 0), '#c9a45c'));
    scene.add(new THREE.Mesh(merge(walls), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  }

  // ── 1000일 홀 둥근 천장 + 별(관람객) ─────────────────────────
  const domeMat = new THREE.ShaderMaterial({
    uniforms: { top: { value: col('#0b1030') }, rim: { value: col('#2a3158') } },
    vertexShader: `varying float vY; void main(){ vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 rim; varying float vY;
      void main(){ vec3 c = mix(rim, top, smoothstep(0.0, 0.85, vY)); gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
  });
  {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(10.15, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    dome.position.y = CEIL;
    scene.add(dome);
  }
  const starPos = new Float32Array(STAR_CAP * 3);
  const starPh = new Float32Array(STAR_CAP);
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPh, 1));
  starGeo.setDrawRange(0, 0);
  const pr = renderer.getPixelRatio();
  const starMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: pr }, uTex: { value: dot }, uSize: { value: 0.16 } },
    vertexShader: `attribute float aPhase; uniform float uTime; uniform float uPR; uniform float uSize; varying float vT;
      void main(){ vT = 0.7 + 0.3 * sin(uTime * (0.6 + aPhase) + aPhase * 40.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = max(2.0 * uPR, uSize * uPR * (300.0 / max(0.5, -mv.z))); }`,
    fragmentShader: `uniform sampler2D uTex; varying float vT;
      void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = texture2D(uTex, gl_PointCoord).a * vT + smoothstep(0.3, 0.0, r) * 0.6;
        if (a < 0.01) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.86, 0.6), vec3(1.0), smoothstep(0.35, 0.0, r)), a);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);
  let builtStars = 0;
  let totalStars = 0;
  function setStars(n) {
    totalStars = Math.max(0, n | 0);
    const want = Math.min(STAR_CAP, totalStars);
    for (; builtStars < want; builtStars++) {
      const v = domePos(builtStars);
      starPos[builtStars * 3] = v.x;
      starPos[builtStars * 3 + 1] = v.y;
      starPos[builtStars * 3 + 2] = v.z;
      starPh[builtStars] = hash(builtStars) * 1.6;
    }
    starGeo.getAttribute('position').needsUpdate = true;
    starGeo.getAttribute('aPhase').needsUpdate = true;
    starGeo.setDrawRange(0, want);
  }
  // 내 별 · 날아가는 불빛
  const one = (size) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, -99, 0], 3));
    const m = new THREE.PointsMaterial({ color: '#fff1c8', map: dot, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const p = new THREE.Points(g, m);
    p.frustumCulled = false;
    p.visible = false;
    scene.add(p);
    return p;
  };
  const mine = one(0.9);
  const flyer = one(0.7);
  let fly = null;
  let mineN = 0;

  // ── 전시물 ───────────────────────────────────────────────────
  const S = planSlots(content, photos, { aw });
  const eraById = new Map(content.ERAS.map((e) => [e.id, e]));
  const cells = [];
  const cellOf = new Map();
  const addCell = (key, cell) => {
    cellOf.set(key, cells.length);
    cells.push(cell);
  };
  for (const s of S) {
    if (s.kind === 'scene' || s.kind === 'trophy') {
      const e = eraById.get(s.ref.era);
      const line = s.room === 'hall' && !posters[s.ref.yt] ? s.ref.line : ''; // 역사관 · 트로피는 날짜 · 제목만(설명은 카드)
      addCell(s, { top: `${dateOf(s.ref.day)} · ${s.ref.day.toLocaleString('ko-KR')}일째`, title: s.ref.title, line, dark: s.room === 'awards' || s.room === 'hall' || s.kind === 'trophy', era: e });
    } else if (s.kind === 'bottle') {
      addCell(s, { top: s.ref.album, title: s.ref.scent || s.ref.album, dark: true });
    }
  }
  const atlas = await labelAtlas(cells);
  const borders = [];
  const labels = [];
  const pedestals = [];
  const golds = [];
  const glass = [];
  const pools = [];
  const imgMeshes = [];
  const labelQuad = (s, w, h, y, out, key) => {
    const q = new THREE.PlaneGeometry(w, h);
    const [u0, v0, u1, v1] = atlas.uv(cellOf.get(key));
    const uv = q.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0);
    labels.push(placeAt(paint(q, '#ffffff'), s, y, out));
  };
  const texJobs = [];
  const galleryJobs = [];
  const boardJobs = [];
  const signJobs = [];
  for (const s of S) {
    if (s.kind === 'scene') {
      const poster = posters[s.ref.yt];
      if (s.room === 'hall') {
        // 홀 가운데 받침 + 앞뒤 명판
        pedestals.push(paint(new THREE.CylinderGeometry(0.7, 0.8, 1.0, 24).translate(s.x, 0.5, s.z), '#e9e3d8'));
        for (const a of [0, Math.PI]) {
          const ss = { ...s, a };
          const q = new THREE.PlaneGeometry(1.2, 0.6).rotateX(-0.5);
          const [u0, v0, u1, v1] = atlas.uv(cellOf.get(s));
          const uv = q.getAttribute('uv');
          for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0);
          labels.push(placeAt(paint(q, '#ffffff'), ss, 1.12, 0.45));
        }
        continue;
      }
      if (poster) {
        borders.push(placeAt(paint(new THREE.BoxGeometry(1.86, 1.1 + STRIP, 0.05), '#6b5034'), s, 1.95, 0.02));
        texJobs.push({ s, src: poster, w: 1.7, h: 0.956, y: 1.95, credit: '공식 뮤직비디오 화면' });
        labelQuad(s, 1.0, 0.5, 1.05, 0.04, s);
      } else if (s.pic) {
        // 그날 사진(갤 사진 · 같은 날 안원잘부 영상 화면) + 아래 날짜 · 제목 명패
        const ar = s.pic.w && s.pic.h ? s.pic.w / s.pic.h : 1.5;
        const w = ar >= 1 ? Math.min(1.7, 1.3 * ar) : 1.3 * ar;
        const h = w / ar;
        const y = Math.max(1.95, 1.35 + (h + STRIP + 0.14) / 2);
        borders.push(placeAt(paint(new THREE.BoxGeometry(w + 0.16, h + STRIP + 0.14, 0.05), '#6b5034'), s, y, 0.02));
        texJobs.push({ s, src: s.pic.src, w, h, y, credit: s.pic.credit });
        labelQuad(s, 1.0, 0.5, 1.05, 0.04, s);
      } else {
        borders.push(placeAt(paint(new THREE.BoxGeometry(1.42, 0.78, 0.05), '#6b5034'), s, 1.7, 0.02));
        labelQuad(s, 1.3, 0.65, 1.7, 0.05, s);
      }
    } else if (s.kind === 'photo' && s.ref.atlas >= 0) {
      galleryJobs.push(s); // 사진관 벽: 아래에서 아틀라스로 한꺼번에
    } else if (s.kind === 'screen') {
      borders.push(placeAt(paint(new THREE.BoxGeometry(2.34, 1.86, 0.07), '#1d1f26'), s, 2.1, 0.02));
      texJobs.push({ s, screen: true, w: 2.2, y: 2.1 });
    } else if (s.kind === 'board') {
      boardJobs.push(s);
    } else if (s.kind === 'sign') {
      signJobs.push(s);
    } else if (s.kind === 'photo') {
      const p = s.ref;
      const big = s.bay ? 1.6 : 1.35; // 음반관 앨범 표지는 크게
      const ar = p.w && p.h ? p.w / p.h : 1.4;
      const h = ar >= 1 ? big / ar : big * 1.07;
      const w = ar >= 1 ? big : big * 1.07 * ar;
      const sh = p.credit ? STRIP : 0; // 출처 띠(텍스처 쪽과 같은 규칙)
      const y = Math.max(1.8, 1.2 + (h + sh + 0.12) / 2);
      borders.push(placeAt(paint(new THREE.BoxGeometry(w + 0.12, h + sh + 0.12, 0.05), '#2b2520'), s, y, 0.02));
      texJobs.push({ s, src: p.src, w, h, y, credit: p.credit || '' });
    } else if (s.kind === 'trophy') {
      pedestals.push(paint(new THREE.BoxGeometry(0.62, 1.0, 0.62).translate(s.x, 0.5, s.z), '#ece7de'));
      const cup = new THREE.LatheGeometry(
        [[0.0, 0], [0.12, 0], [0.12, 0.03], [0.04, 0.06], [0.035, 0.2], [0.09, 0.26], [0.16, 0.42], [0.17, 0.5], [0.15, 0.5], [0.0, 0.3]].map(([x, y]) => new THREE.Vector2(x, y)),
        16,
      );
      golds.push(paint(cup.translate(s.x, 1.0, s.z), '#d8b25f'));
      labelQuad(s, 0.56, 0.28, 0.72, 0.32, s);
    } else if (s.kind === 'bottle') {
      const e = s.ref;
      const c = LOOK_COL[e.look] || '#eeeeee';
      pedestals.push(paint(new THREE.BoxGeometry(0.62, 1.05, 0.62).translate(s.x, 0.525, s.z), '#f1eee8'));
      glass.push(paint(new THREE.CylinderGeometry(0.13, 0.15, 0.3, 18).translate(s.x, 1.2, s.z), c));
      glass.push(paint(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12).translate(s.x, 1.39, s.z), c));
      golds.push(paint(new THREE.CylinderGeometry(0.065, 0.065, 0.07, 12).translate(s.x, 1.46, s.z), '#d8b25f'));
      for (const a of [0, Math.PI]) labelQuad({ ...s, a }, 0.56, 0.28, 0.72, 0.32, s);
      // 받침 아래 그 향의 색이 옅게 번진 바닥 빛
      pools.push(paint(new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2).translate(s.x, 0.012, s.z), c));
    } else if (s.kind === 'bench') {
      const g = [
        paint(new THREE.BoxGeometry(1.5, 0.06, 0.5).translate(0, SEAT_TOP.bench - 0.03, 0), '#8a6a4a'), // 앉는 판(윗면 = SEAT_TOP.bench)
        paint(new THREE.BoxGeometry(0.08, SEAT_TOP.bench - 0.06, 0.45).translate(-0.65, (SEAT_TOP.bench - 0.06) / 2, 0), '#5c4430'),
        paint(new THREE.BoxGeometry(0.08, SEAT_TOP.bench - 0.06, 0.45).translate(0.65, (SEAT_TOP.bench - 0.06) / 2, 0), '#5c4430'),
      ];
      const m = new THREE.Matrix4().makeRotationY(s.a + Math.PI / 2).setPosition(s.x, 0, s.z);
      g.forEach((x) => pedestals.push(x.applyMatrix4(m)));
    } else if (s.kind === 'cushion') {
      pedestals.push(paint(new THREE.CylinderGeometry(0.32, 0.34, 0.12, 16).translate(s.x, 0.06, s.z), '#b86a5a'));
    }
  }
  // 글판: 테두리 + 캔버스 그림(안내도는 평면도)
  try {
    await Promise.all([document.fonts.load('700 96px "Gowun Batang"'), document.fonts.load('500 36px "Walk Sans"')]);
  } catch {
    /* 기본 글꼴 */
  }
  const drawMap = (g, x, y, w, h) => {
    // 관 배치를 위에서 본 그림 — 로비(지금 계신 곳)에 점
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const r of ROOMS) {
      const b = r.shape === 'circle' ? [r.x - r.r, r.x + r.r, r.z - r.r, r.z + r.r] : [r.x0, r.x1, r.z0, r.z1];
      minX = Math.min(minX, b[0]);
      maxX = Math.max(maxX, b[1]);
      minZ = Math.min(minZ, b[2]);
      maxZ = Math.max(maxZ, b[3]);
    }
    const k = Math.min(w / (maxX - minX), h / (maxZ - minZ));
    const ox = x + (w - (maxX - minX) * k) / 2;
    const oz = y + (h - (maxZ - minZ) * k) / 2;
    const X = (v) => ox + (v - minX) * k;
    const Z = (v) => oz + (v - minZ) * k;
    g.fillStyle = '#d9cdb8';
    for (const d of DOORS) g.fillRect(X(d.x0), Z(d.z0), (d.x1 - d.x0) * k, (d.z1 - d.z0) * k);
    for (const r of ROOMS) {
      g.fillStyle = STYLE[r.id].wall;
      g.strokeStyle = '#7b6d58';
      g.lineWidth = 3;
      g.beginPath();
      if (r.shape === 'circle') g.arc(X(r.x), Z(r.z), r.r * k, 0, Math.PI * 2);
      else g.rect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * k, (r.z1 - r.z0) * k);
      g.fill();
      g.stroke();
      const cx = r.shape === 'circle' ? r.x : (r.x0 + r.x1) / 2;
      const cz = r.shape === 'circle' ? r.z : (r.z0 + r.z1) / 2;
      const dark = r.id === 'hall' || r.id === 'awards';
      g.fillStyle = dark ? '#f6ecd9' : '#2a2419';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      fitFont(g, ROOM_NAME[r.id], 700, 40, '"Gowun Batang", serif', (r.shape === 'circle' ? r.r * 1.6 : r.x1 - r.x0) * k - 10, 16);
      g.fillText(ROOM_NAME[r.id], X(cx), Z(cz));
    }
    // 지금 계신 곳
    const L = ROOMS.find((r) => r.id === 'lobby');
    g.fillStyle = '#e8497a';
    g.beginPath();
    g.arc(X((L.x0 + L.x1) / 2), Z(L.z1 - 2.2), 10, 0, Math.PI * 2);
    g.fill();
    g.font = '700 26px "Walk Sans", sans-serif';
    g.textBaseline = 'top';
    g.fillText('지금 계신 곳', X((L.x0 + L.x1) / 2), Z(L.z1) + 8);
  };
  const boardPics = [];
  for (const s of boardJobs) {
    const w = s.w || 3.4;
    const h = s.h || 2.2;
    const y = s.id.startsWith('fact') ? 1.85 + (h - 1.2) / 2 : 2.45;
    borders.push(placeAt(paint(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.06), s.room === 'aw' ? '#2b2b33' : '#6b5034'), s, y, 0.02));
    const show = (tex) => scene.add(new THREE.Mesh(placeAt(new THREE.PlaneGeometry(w, h), s, y, 0.06), new THREE.MeshBasicMaterial({ map: tex })));
    if (s.pic) {
      const src = s.pic.src || posters[s.pic.yt];
      boardPics.push((async () => {
        const im = src ? await loadImage(src) : null;
        show(boardCanvas(s.ref, w, h, null, im, im ? s.pic.credit : ''));
      })());
    } else show(boardCanvas(s.ref || { id: s.id }, w, h, s.id === 'map' ? drawMap : null));
  }
  // 문 간판: 통로에 매달린 판(앞뒤 두 장) — 그쪽에서 보면 건너편 관 이름
  if (signJobs.length) {
    const sa = lineAtlas(signJobs.map((s) => s.text), { w: 512, h: 128, font: [700, 64, '"Gowun Batang", serif'], bg: '#1f2335', ink: '#f4e8d2' });
    const q = signJobs.map((s) => placeAt(paint(uvQuad(2.1, 0.52, sa.uv(s.text)), '#ffffff'), s, 3.95, 0));
    scene.add(new THREE.Mesh(merge(q), new THREE.MeshBasicMaterial({ map: sa.tex, vertexColors: true })));
  }

  // 앨범 이름 벽 글씨: 그 앨범의 첫 벽 액자 위(투명 바탕 글자 — 벽에 쓴 것처럼)
  {
    const firsts = [];
    for (const e of content.ERAS) {
      const s = S.find((x) => x.kind === 'scene' && x.room === 'history' && x.ref.era === e.id);
      if (s) firsts.push({ s, e });
      const b = S.find((x) => x.kind === 'bottle' && x.bay === e.id);
      if (b) firsts.push({ s: { x: b.wallX, z: b.wallZ, a: b.a, room: 'album' }, e });
    }
    if (firsts.length) {
      const cw = 1024;
      const ch = 256;
      const H2 = (() => {
        let h = 256;
        while (h < firsts.length * ch) h *= 2;
        return h;
      })();
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = H2;
      const g = c.getContext('2d');
      firsts.forEach(({ s, e }, i) => {
        const y = i * ch;
        const darkWall = s.room === 'awards';
        g.fillStyle = darkWall ? '#f3e7cf' : '#3a2f24';
        g.textAlign = 'center';
        g.font = '700 110px "Gowun Batang", serif';
        g.fillText(e.album, cw / 2, y + 140);
        g.font = '500 44px "Walk Sans", sans-serif';
        g.fillStyle = darkWall ? 'rgba(243,231,207,0.75)' : 'rgba(58,47,36,0.7)';
        g.fillText(scentName(e.scent), cw / 2, y + 214);
      });
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const quads = firsts.map(({ s }, i) => {
        const q = new THREE.PlaneGeometry(2.9, 0.72);
        const uv = q.getAttribute('uv');
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k), 1 - (i * ch + (1 - uv.getY(k)) * ch) / H2);
        return placeAt(paint(q, '#ffffff'), s, 3.72, 0.06);
      });
      scene.add(new THREE.Mesh(merge(quads), new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false })));
    }
  }
  const lambert = (geoms, opts = {}) => {
    if (!geoms.length) return;
    scene.add(new THREE.Mesh(merge(geoms), new THREE.MeshLambertMaterial({ vertexColors: true, ...opts })));
  };
  lambert(borders);
  lambert(pedestals, { flatShading: true });
  if (labels.length) scene.add(new THREE.Mesh(merge(labels), new THREE.MeshBasicMaterial({ map: atlas.tex, vertexColors: true })));
  if (golds.length) scene.add(new THREE.Mesh(merge(golds), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 80, specular: '#fff2c4', flatShading: true })));
  if (glass.length) scene.add(new THREE.Mesh(merge(glass), new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: 0.78, shininess: 110, specular: '#ffffff', emissive: '#2a2a2a' })));
  if (pools.length) {
    scene.add(new THREE.Mesh(merge(pools), new THREE.MeshBasicMaterial({ vertexColors: true, map: dot, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })));
  }
  // 사진 · 영상 포스터(각자 텍스처, 늦게 와도 됨)
  let photosDone = false;
  const creditsDrawn = [];
  // 사진관: 액자 테두리 · 출처 줄은 지금, 사진은 아틀라스가 오면
  const GMAX = 0.78; // 사진관 액자 긴 변(m)
  const gSize = (p) => {
    const ar = p.w && p.h ? p.w / p.h : 1;
    return ar >= 1 ? [GMAX, GMAX / ar] : [GMAX * ar, GMAX];
  };
  if (galleryJobs.length) {
    const gb = [];
    const cl = lineAtlas(galleryJobs.map((s) => s.ref.credit || ''), { w: 1024, h: 64, font: [500, 34, '"Walk Sans", sans-serif'], ink: '#5a4e3c' });
    const cq = [];
    for (const s of galleryJobs) {
      const [w, h] = gSize(s.ref);
      gb.push(placeAt(paint(new THREE.BoxGeometry(w + 0.07, h + 0.07, 0.04), '#2b2520'), s, s.y, 0.02));
      if (s.ref.credit) {
        cq.push(placeAt(paint(uvQuad(0.9, 0.056, cl.uv(s.ref.credit)), '#ffffff'), s, s.y - h / 2 - 0.075, 0.03));
        creditsDrawn.push(s.ref.credit);
      }
    }
    lambert(gb);
    scene.add(new THREE.Mesh(merge(cq), new THREE.MeshBasicMaterial({ map: cl.tex, vertexColors: true, transparent: true, depthWrite: false })));
  }
  const atlasJobs = atlases.map(async (src, k) => {
    const im = await loadImage(src);
    if (!im) return;
    const tex = new THREE.Texture(im);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    const q = galleryJobs.filter((s) => s.ref.atlas === k).map((s) => {
      const [w, h] = gSize(s.ref);
      return placeAt(paint(uvQuad(w, h, s.ref.uv), '#ffffff'), s, s.y, 0.045);
    });
    if (q.length) {
      const m = new THREE.Mesh(merge(q), new THREE.MeshBasicMaterial({ map: tex, vertexColors: true }));
      imgMeshes.push(m);
      scene.add(m);
    }
  });
  Promise.all([
    ...boardPics,
    ...atlasJobs,
    ...texJobs.map(async (j) => {
      if (j.screen) {
        const v = j.s.ref;
        const t = await screenTexture(v.thumb, v.title, `조회수 ${fmtViews(v.views)} 회 · ${v.date}`);
        if (!t) return;
        const m = new THREE.Mesh(placeAt(new THREE.PlaneGeometry(j.w, j.w * t.aspect), j.s, j.y, 0.06), new THREE.MeshBasicMaterial({ map: t.tex }));
        imgMeshes.push(m);
        scene.add(m);
        return;
      }
      const sh = j.credit ? STRIP : 0;
      const t = await photoTexture(j.src, j.credit, sh / j.w);
      if (!t) return;
      const m = new THREE.Mesh(placeAt(new THREE.PlaneGeometry(j.w, j.h + sh), j.s, j.y, 0.05), new THREE.MeshBasicMaterial({ map: t.tex }));
      imgMeshes.push(m);
      scene.add(m);
      if (j.credit) creditsDrawn.push(j.credit);
    }),
  ]).then(() => {
    photosDone = true;
  });

  // 방마다 떠다니는 점(꽃잎 · 방울 · 연기 · 반딧불)
  const driftMats = [];
  {
    const R = rng(8);
    const sets = { history: ['#f6c4d2', 0.08, 0.3, 0.55], album: ['#f7d3e0', 0.09, 0.25, 0.45], awards: ['#ffe2a8', 0.06, 0.6, 0.85], hall: ['#ffe9b8', 0.05, 0.4, 0.9] };
    for (const [room, [c, size, speed, op]] of Object.entries(sets)) {
      const r = ROOMS.find((x) => x.id === room);
      const arr = [];
      for (let i = 0; i < 90; i++) {
        const x = r.shape === 'circle' ? (R() - 0.5) * 16 : r.x0 + 1 + R() * (r.x1 - r.x0 - 2);
        const z = r.shape === 'circle' ? (R() - 0.5) * 16 : r.z0 + 1 + R() * (r.z1 - r.z0 - 2);
        arr.push(x, 0.4 + R() * 3.6, z);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      const ph = new Float32Array(90);
      for (let i = 0; i < 90; i++) ph[i] = R();
      g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
      const m = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uColor: { value: col(c) }, uSize: { value: size }, uSpeed: { value: speed }, uOp: { value: op }, uPR: { value: pr }, uTex: { value: dot } },
        vertexShader: `attribute float aPhase; uniform float uTime; uniform float uSize; uniform float uSpeed; uniform float uPR; varying float vA;
          void main(){ vec3 p = position; float t = uTime * uSpeed + aPhase * 9.0;
            p.x += sin(t * 0.7) * 0.6; p.z += cos(t * 0.5) * 0.6; p.y += sin(t * 0.33) * 0.4;
            vA = 0.5 + 0.5 * sin(t * 1.3);
            vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
            gl_PointSize = max(1.5, uSize * uPR * (300.0 / max(0.5, -mv.z))); }`,
        fragmentShader: `uniform vec3 uColor; uniform float uOp; uniform sampler2D uTex; varying float vA;
          void main(){ float a = texture2D(uTex, gl_PointCoord).a * uOp * vA; if (a < 0.01) discard; gl_FragColor = vec4(uColor, a);
          #include <colorspace_fragment>
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pts = new THREE.Points(g, m);
      pts.frustumCulled = false;
      scene.add(pts);
      driftMats.push(m);
    }
  }

  // ── 나 ───────────────────────────────────────────────────────
  const me = createAvatar(0);
  scene.add(me);
  const myLight = new THREE.PointLight(GLOW, 3, 7, 1.7); // 응원봉 빛
  scene.add(myLight);
  const lanternPos = new THREE.Vector3();
  let stepPhase = 0;
  let emoteT = 0;
  let emoteK = -1;

  // ── 카메라(내 뒤 3인칭, 끌어서 둘러보기, 벽 앞에서 멈춤) ─────────
  let yaw = Math.PI;
  let pitch = 0.18;
  const camPos = new THREE.Vector3();
  let camReady = false;
  function setView(y, p) {
    yaw = y;
    pitch = Math.min(0.75, Math.max(-0.5, p));
  }

  function setPlayer(st, dt) {
    if (st.moving) stepPhase += dt * 8;
    me.position.set(st.x, st.sitting ? st.seatY || 0 : 0, st.z); // 엉덩이 = 앉는 면(윗몸은 내려오고 다리는 접힘)
    me.userData.setSitting(st.sitting, st.seatKind);
    me.rotation.y = st.a;
    me.userData.step(stepPhase, st.moving);
    if (st.emote != null) {
      emoteK = st.emote;
      emoteT = 0;
    }
    emoteT += dt;
    me.userData.pose(emoteK, emoteT, stepPhase, st.moving && !st.sitting); // 박수 = 손뼉 · 인사 = 손 흔들기(몸은 안 뜀)
    me.updateMatrixWorld();
    lanternPos.copy(LANTERN).applyMatrix4(me.userData.stick.matrixWorld); // 응원봉은 오른손을 따라 옮겨 다님
    myLight.position.copy(lanternPos);
    // 카메라
    const dist = camDist;
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const target = { x: st.x, y: 1.3, z: st.z };
    const want = {
      x: st.x - fx * dist * Math.cos(pitch),
      y: Math.max(0.35, 1.6 + dist * Math.sin(pitch)),
      z: st.z - fz * dist * Math.cos(pitch),
    };
    const c = cameraClamp(target, want);
    const k = camReady ? 1 - Math.exp(-dt * 8) : 1;
    camPos.lerp(new THREE.Vector3(c.x, c.y, c.z), k);
    camReady = true;
    camera.position.copy(camPos);
    // 카메라가 낮을수록(pitch < 0) 위를 올려다봄 — 홀의 별 천장
    camera.lookAt(st.x + fx * 1.6, 1.4 - Math.sin(pitch) * 2.6, st.z + fz * 1.6);
  }

  let time = 0;
  function render(dt) {
    time += dt;
    starMat.uniforms.uTime.value = time;
    for (const m of driftMats) m.uniforms.uTime.value = time;
    if (fly) {
      fly.t = Math.min(1, fly.t + dt / 2.4);
      const t = fly.t;
      const e = t * t * (3 - 2 * t);
      const a = fly.from.clone().lerp(fly.ctrl, e);
      const b = fly.ctrl.clone().lerp(fly.to, e);
      const p = a.lerp(b, e);
      flyer.geometry.getAttribute('position').setXYZ(0, p.x, p.y, p.z);
      flyer.geometry.getAttribute('position').needsUpdate = true;
      if (t >= 1) {
        flyer.visible = false;
        setMine(fly.n);
        setStars(Math.max(totalStars, fly.n));
        const r = fly.resolve;
        fly = null;
        r();
      }
    }
    mine.material.size = 0.9 + Math.sin(time * 3) * 0.2;
    renderer.render(scene, camera);
  }

  function setMine(n) {
    if (!n) return;
    mineN = n;
    const v = domePos(n - 1);
    mine.geometry.getAttribute('position').setXYZ(0, v.x, v.y, v.z);
    mine.geometry.getAttribute('position').needsUpdate = true;
    mine.visible = true;
  }

  function lightMine(n) {
    mineN = n;
    return new Promise((resolve) => {
      const to = domePos(n - 1);
      const from = lanternPos.clone();
      const ctrl = from.clone().lerp(to, 0.5);
      ctrl.y = Math.max(from.y, to.y) + 2;
      fly = { from, to, ctrl, t: 0, n, resolve };
      flyer.visible = true;
    });
  }

  // 결과 그림: 홀 가장자리에서 가운데 명판과 별 천장을 올려다봄
  function snapshot(w, h) {
    const prr = renderer.getPixelRatio();
    const size = renderer.getSize(new THREE.Vector2());
    const cam = new THREE.PerspectiveCamera(70, w / h, 0.1, 200);
    cam.position.set(me.position.x * 0.2 + 0, 1.7, 8.6);
    cam.lookAt(0, 6.2, -2);
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    renderer.render(scene, cam);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(renderer.domElement, 0, 0, w, h);
    renderer.setPixelRatio(prr);
    renderer.setSize(size.x, size.y, false);
    return c;
  }

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  return {
    renderer,
    scene,
    camera,
    slots: S,
    setPlayer,
    setView,
    view: () => ({ yaw, pitch }),
    render,
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
    snapshot,
    setStars,
    stars: () => totalStars,
    setMine,
    lightMine,
    minePos: () => (mineN ? domePos(mineN - 1) : null),
    lanternPos: () => lanternPos.clone(),
    myColor: (c) => me.userData.setColor(c),
    onContextRestored: (cb) => restoredCbs.push(cb),
    photosReady: () => photosDone,
    credits: () => creditsDrawn.slice(),
    emoting: () => (emoteK === 0 || emoteK === 2) && emoteT < 1.2,
    hands: () => me.userData.hands(),
    meY: () => me.position.y,
    headY: () => me.position.y + me.userData.headLocalY(),
    legs: () => me.userData.legsShown(),
  };
}
