// 박물관 바닥 평면(다시 만들기) — 걸을 수 있는 곳 · 높이(계단 · 비탈) · 전시물 자리 · 카메라가 벽에 안 박히게. three.js 없이 계산만.
// 좌표(미터): x 오른쪽(동), z 아래(남), y 위. 각도 a: 앞 방향 = (sin a, cos a) — three.js rotation.y 와 같음.
// 벽에 거는 물건의 a = 물건이 보는 쪽(방 안쪽). 북쪽 벽 물건 a=0(+z), 동쪽 벽 −π/2, 남쪽 벽 π, 서쪽 벽 π/2.
// 벽을 마주 본 사람의 오른쪽 = (cos a, −sin a).
import { ERAS } from './content.js';

export const BODY = 0.35; // 사람 반지름
const CAM = 0.25; // 카메라와 벽 사이
export const WALL_T = 0.3; // 벽 · 칸막이 두께(경계선이 벽 한가운데)
export const INSET = WALL_T / 2 + 0.02; // 벽에 거는 것: 벽 면 바로 앞
export const CAM_DIST = 6.2; // 카메라가 사람 뒤로 떨어진 거리(천장이 높아져 첫 판 4.4 보다 멀리)
export const DOOR_H = 4.2;
export const BENCH_H = 0.45; // 벤치 · 소파 앉는 면(사람 키 1.65m 기준)

// 공간: 정원(가운데 · 모이는 곳) — 북 이야기(네 줄) · 동 빛의 벽 · 남 1000일 방 · 서 쉼터
export const SPACES = [
  { id: 'garden', name: '빛의 정원', shape: 'rect', x0: -16, x1: 16, z0: -12, z1: 12, ceil: 12, mood: 'bright' },
  { id: 'story', name: '1000일의 이야기', shape: 'rect', x0: -24, x1: 24, z0: -36, z1: -14, ceil: 6.5, mood: 'dark' },
  { id: 'wall', name: '빛의 벽', shape: 'rect', x0: 18, x1: 36, z0: -12, z1: 12, ceil: 12, mood: 'glow' },
  { id: 'room1000', name: '1000일 방', shape: 'circle', x: 0, z: 26, r: 10, ceil: 9, mood: 'dark' },
  { id: 'lounge', name: '안원잘부관', shape: 'rect', x0: -42, x1: -18, z0: -10, z1: 14, ceil: 6, mood: 'studio' }, // 12-21 공사 중 → 서사관(사용자 '맛있게 · 하나도 빠짐없이')
];
export const SPACE_NAME = Object.fromEntries(SPACES.map((s) => [s.id, s.name]));

// 문(통로): 양쪽 공간에 넉넉히 겹침. a = 앞 공간(대개 정원), b = 들어가는 공간
export const DOORS = [
  { a: 'garden', b: 'story', x0: -15.5, x1: -12.5, z0: -15, z1: -11, h: DOOR_H },
  { a: 'story', b: 'wall', x0: 18.5, x1: 22.5, z0: -15, z1: -11, h: DOOR_H },
  { a: 'garden', b: 'wall', x0: 15, x1: 19, z0: -2, z1: 2, h: DOOR_H },
  { a: 'garden', b: 'room1000', x0: -2, x1: 2, z0: 11, z1: 17, h: DOOR_H },
  { a: 'garden', b: 'lounge', x0: -19, x1: -15, z0: 7, z1: 11, h: 3.2 }, // 안원잘부관 문(12-21 공사 중이던 것을 엶)
];

// 이야기: 남북 칸막이 셋으로 뱀처럼 네 줄(서 → 동). 돌아 나가는 빈 곳은 4m
export const WALLS = [
  { id: 'p1', x0: -12 - WALL_T / 2, x1: -12 + WALL_T / 2, z0: -32, z1: -14, h: 4.6 },
  { id: 'p2', x0: -WALL_T / 2, x1: WALL_T / 2, z0: -36, z1: -18, h: 4.6 },
  { id: 'p3', x0: 12 - WALL_T / 2, x1: 12 + WALL_T / 2, z0: -32, z1: -14, h: 4.6 },
  { id: 'aw-island', x0: -27 - WALL_T / 2, x1: -27 + WALL_T / 2, z0: -7, z1: -1, h: 3.2 }, // 안원잘부관 가운데 섬 벽(구석 판 넷)
];

// 정원 서쪽 돌계단: 세 단(단마다 0.45m), 동쪽(물)으로 내려감. 맨 윗단은 서쪽 벽 면까지(뒤에 골이 생기지 않게)
export const STEPS = { x0: -16 + WALL_T / 2, x1: -8, z0: -8, z1: 4, n: 3, rise: 0.45 };
// 1000일 방: 바깥(r ≥ 8) 0 → 안쪽(r ≤ 3) 0.45 로 높아지는 바닥
export const RAMP = { x: 0, z: 26, r0: 8, r1: 3, h: 0.45 };
// 정원 물은 없앰(사용자 12-21 "로비에 물 있는 거 별로야") → 그 자리에 쉼터: 가운데 밝은 원(차양을 열어 햇빛이 고임) 둘레 벤치 고리
export const POOL = null;
export const REST = { x: 5, z: -4, r: 3.6 };
export const PEDESTAL = { x: 0, z: 26, r: 0.9, h: 1.1 }; // 응원봉 받침(안쪽 단 위)
export const SPAWN = { x: 0, z: 8, a: Math.PI }; // 정원 남쪽, 북쪽(물 · 계단 · 이야기 문)을 봄

export function heightAt(x, z) {
  const s = STEPS;
  if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) {
    const w = (s.x1 - s.x0) / s.n;
    const i = Math.min(s.n, Math.floor((s.x1 - x) / w) + 1); // 동쪽 끝 단 = 1
    return +(i * s.rise).toFixed(4);
  }
  const r = Math.hypot(x - RAMP.x, z - RAMP.z);
  if (r <= 10) {
    if (r <= RAMP.r1) return RAMP.h;
    if (r >= RAMP.r0) return 0;
    return (RAMP.h * (RAMP.r0 - r)) / (RAMP.r0 - RAMP.r1);
  }
  return 0;
}

// ── 막는 것: 원(받침 · 벤치 · 시대 받침) · 네모(물 · 소파 · 칸막이) ──
const OBST_C = []; // {x, z, r}
const OBST_R = []; // {x0, x1, z0, z1}
for (const w of WALLS) OBST_R.push(w);
OBST_C.push({ x: PEDESTAL.x, z: PEDESTAL.z, r: PEDESTAL.r });

// ── 앉는 자리 ──
export const SEATS = [];
// 계단: 단마다 앞 끝(동쪽 모서리)에서 0.35m 안쪽, 1.5m 간격, 동쪽(물)을 봄
for (let i = 1; i <= STEPS.n; i++) {
  const w = (STEPS.x1 - STEPS.x0) / STEPS.n;
  const edge = STEPS.x1 - w * (i - 1); // 이 단의 동쪽 끝
  for (let z = STEPS.z0 + 0.9; z <= STEPS.z1 - 0.9 + 1e-9; z += 1.5) {
    const x = edge - 0.35;
    SEATS.push({ kind: 'step', x, z: +z.toFixed(3), a: Math.PI / 2, top: heightAt(x, z) });
  }
}
// 1000일 방 벤치: r 6 고리에 다섯(문 쪽 북은 비움), 가운데를 봄. 벤치 하나 = 앉는 자리 둘
const BENCH_R = 6;
export const BENCHES = [];
for (const deg of [0, 60, -60, 120, -120]) {
  const t = (deg * Math.PI) / 180;
  const x = RAMP.x + BENCH_R * Math.sin(t);
  const z = RAMP.z + BENCH_R * Math.cos(t);
  const a = t + Math.PI; // 가운데를 봄
  const tx = Math.cos(t); // 고리를 따라가는 방향
  const tz = -Math.sin(t);
  BENCHES.push({ x, z, a, len: 1.9, depth: 0.5, top: +(heightAt(x, z) + BENCH_H).toFixed(4) });
  for (const off of [-0.45, 0.45]) {
    const sx = x + tx * off;
    const sz = z + tz * off;
    OBST_C.push({ x: sx, z: sz, r: 0.42 });
    SEATS.push({ kind: 'bench', x: sx, z: sz, a, top: +(heightAt(sx, sz) + BENCH_H).toFixed(4) });
  }
}
// 정원 쉼터 ① 가운데 밝은 원 둘레 벤치 여섯(가운데를 봄, 리센느 분홍 방석)
export const GARDEN_BENCHES = [];
for (let k = 0; k < 6; k++) {
  const t = (k * Math.PI) / 3;
  const x = REST.x + REST.r * Math.sin(t);
  const z = REST.z + REST.r * Math.cos(t);
  const a = t + Math.PI;
  const tx = Math.cos(t);
  const tz = -Math.sin(t);
  GARDEN_BENCHES.push({ x, z, a, len: 1.6, depth: 0.5, top: BENCH_H });
  for (const off of [-0.4, 0.4]) {
    const sx = x + tx * off;
    const sz = z + tz * off;
    OBST_C.push({ x: sx, z: sz, r: 0.4 });
    SEATS.push({ kind: 'bench', x: sx, z: sz, a, top: BENCH_H });
  }
}
// 정원 쉼터 ② 동남쪽 안락의자 셋: 가운데 밝은 원을 봄(리센느 분홍)
export const CHAIRS = [];
{
  const B = { x: 10.8, z: 6.2 };
  const dx = REST.x - B.x;
  const dz = REST.z - B.z;
  const a = Math.atan2(dx, dz); // (sin a, cos a) = 가운데 쪽
  const tx = Math.cos(a);
  const tz = -Math.sin(a);
  for (const k of [-1, 0, 1]) {
    const x = B.x + tx * k * 1.6;
    const z = B.z + tz * k * 1.6;
    CHAIRS.push({ x, z, a, w: 0.9, depth: 0.85, top: 0.42 });
    OBST_C.push({ x, z, r: 0.45 });
    SEATS.push({ kind: 'sofa', x, z, a, top: 0.42 });
  }
}
// 쉼터 소파 둘: 서쪽 벽 화면을 봄
export const SOFAS = [ // 안원잘부관 큰 화면(서벽) 앞 소파 둘
  { x0: -34.5, x1: -33.5, z0: -1.6, z1: 1.4 },
  { x0: -34.5, x1: -33.5, z0: 2.6, z1: 5.6 },
];
for (const s of SOFAS) {
  OBST_R.push(s);
  for (const z of [s.z0 + 0.75, s.z1 - 0.75]) SEATS.push({ kind: 'sofa', x: (s.x0 + s.x1) / 2, z, a: -Math.PI / 2, top: BENCH_H });
}

// ── 바닥 판단 ──
const inRect = (s, x, z, m) => x >= s.x0 + m && x <= s.x1 - m && z >= s.z0 + m && z <= s.z1 - m;
const inShape = (s, x, z, m) => (s.shape === 'circle' ? Math.hypot(x - s.x, z - s.z) <= s.r - m : inRect(s, x, z, m));
function insideFloor(x, z, m) {
  for (const s of SPACES) if (inShape(s, x, z, m)) return true;
  for (const d of DOORS) if (!d.closed && inRect(d, x, z, m)) return true;
  return false;
}
const inWall = (x, z, m) => WALLS.some((w) => x > w.x0 - m && x < w.x1 + m && z > w.z0 - m && z < w.z1 + m);

// 바닥(공간 · 문 통로) 위인지 — 칸막이 속은 아님. m 만큼 벽에서 떨어져야 함
export const onFloor = (x, z, m = 0) => insideFloor(x, z, m) && !inWall(x, z, m);
// 벽 · 칸막이 속이 아닌 빈 곳(사람 크기 무시) — 벽에 거는 것의 뒤가 벽인지 볼 때
export const openAt = (x, z) => insideFloor(x, z, 0) && !inWall(x, z, 0);

function blocked(x, z) {
  for (const o of OBST_C) if (Math.hypot(x - o.x, z - o.z) < o.r + BODY) return true;
  for (const o of OBST_R) if (x > o.x0 - BODY && x < o.x1 + BODY && z > o.z0 - BODY && z < o.z1 + BODY) return true;
  return false;
}
export function walkable(x, z) {
  return insideFloor(x, z, BODY) && !blocked(x, z);
}

// 원 · 네모 막이에 얼마나 깊이 들어갔나(앉았던 자리에서 나오는 걸음은 허락)
function depthIn(x, z) {
  let d = 0;
  for (const o of OBST_C) d = Math.max(d, o.r + BODY - Math.hypot(x - o.x, z - o.z));
  for (const o of OBST_R) {
    const dx = Math.min(x - (o.x0 - BODY), o.x1 + BODY - x);
    const dz = Math.min(z - (o.z0 - BODY), o.z1 + BODY - z);
    if (dx > 0 && dz > 0) d = Math.max(d, Math.min(dx, dz));
  }
  return d;
}
export const MAX_RISE = 0.5; // 한 걸음에 오르내릴 수 있는 높이(계단 한 단 0.45) — 계단 옆면 · 낭떠러지는 못 넘음
function canStep(p, x, z) {
  if (!insideFloor(x, z, BODY)) return false;
  if (Math.abs(heightAt(x, z) - heightAt(p.x, p.z)) > MAX_RISE) return false;
  if (!blocked(x, z)) return true;
  // 이미 막이 안(벤치 · 소파에 앉았던 자리)이면 덜 깊어지는 걸음은 됨
  return depthIn(x, z) < depthIn(p.x, p.z) - 1e-9;
}

// 한 번 움직임: 막히면 x 만 · z 만 따로 해 봐서 벽을 따라 미끄러짐
export function move(p, dx, dz) {
  if (canStep(p, p.x + dx, p.z + dz)) return { x: p.x + dx, z: p.z + dz };
  if (dx && canStep(p, p.x + dx, p.z)) return { x: p.x + dx, z: p.z };
  if (dz && canStep(p, p.x, p.z + dz)) return { x: p.x, z: p.z + dz };
  return { x: p.x, z: p.z };
}

export function spaceAt(x, z) {
  for (const s of SPACES) if (inShape(s, x, z, 0)) return s.id;
  for (const d of DOORS) {
    if (!inRect(d, x, z, 0)) continue;
    // 문 통로: 더 가까운 쪽 공간(같으면 a)
    const dist = (id) => {
      const s = SPACES.find((q) => q.id === id);
      if (s.shape === 'circle') return Math.max(0, Math.hypot(x - s.x, z - s.z) - s.r);
      return Math.hypot(Math.max(s.x0 - x, 0, x - s.x1), Math.max(s.z0 - z, 0, z - s.z1));
    };
    return dist(d.a) <= dist(d.b) ? d.a : d.b;
  }
  return null;
}

// 카메라: 사람(target)에서 카메라 쪽으로 가다 벽 · 칸막이에 닿으면 멈춤. 높이는 그 자리 천장 아래
function ceilAt(x, z) {
  for (const s of SPACES) if (inShape(s, x, z, 0)) return s.ceil;
  for (const d of DOORS) if (inRect(d, x, z, 0)) return d.h;
  return DOOR_H;
}
export function cameraClamp(target, cam) {
  const at = (t) => ({ x: target.x + (cam.x - target.x) * t, y: target.y + (cam.y - target.y) * t, z: target.z + (cam.z - target.z) * t });
  const ok = (t) => {
    const q = at(t);
    return insideFloor(q.x, q.z, CAM) && !inWall(q.x, q.z, CAM);
  };
  const steps = Math.max(1, Math.ceil(Math.hypot(cam.x - target.x, cam.z - target.z) / 0.1));
  let lo = 0;
  let out = null;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (ok(t)) {
      lo = t;
      continue;
    }
    let hi = t;
    for (let k = 0; k < 12; k++) {
      const m = (lo + hi) / 2;
      if (ok(m)) lo = m;
      else hi = m;
    }
    out = at(lo);
    break;
  }
  if (!out) out = { x: cam.x, y: cam.y, z: cam.z };
  out.y = Math.min(out.y, ceilAt(out.x, out.z) - 0.3);
  return out;
}

// ── 전시물 자리 ──
// 벽의 경계선(벽 가운데) 좌표 + 물건이 보는 쪽 → 벽 면 바로 앞(INSET) 자리
const A = { E: Math.PI / 2, W: -Math.PI / 2, S: 0, N: Math.PI }; // 동(+x) · 서(−x) · 남(+z) · 북(−z)
const onX = (cx, z, look) => ({ x: cx + Math.sin(A[look]) * INSET, z, a: A[look] }); // 세로 벽(x 고정)
const onZ = (x, cz, look) => ({ x, z: cz + Math.cos(A[look]) * INSET, a: A[look] }); // 가로 벽(z 고정)

export const SLOTS = [];
const add = (s) => SLOTS.push(s);

// 이야기: 줄 넷(걷는 방향), 줄마다 시대 둘
const LANES = [
  { x0: -24, x1: -12, dir: -1 }, // 1줄: 북으로
  { x0: -12, x1: 0, dir: 1 }, // 2줄: 남으로
  { x0: 0, x1: 12, dir: -1 }, // 3줄: 북으로
  { x0: 12, x1: 24, dir: 1 }, // 4줄: 남으로
];
const Z_S = -14;
const Z_N = -36;
const Z_MID = -25;
// 시대마다: 사진 묶음 벽(cl, 긴 면) · 빛 상자 벽(lb, 맞은편) · 빛 상자 놓을 z 구간(칸막이 빈 곳을 피함)
const ERA_WALLS = [
  { cl: -24, clLook: 'E', lb: -12, lbLook: 'W', lbZ: [-14.8, -24.6] }, // 1줄 앞(남쪽 반)
  { cl: -24, clLook: 'E', lb: -12, lbLook: 'W', lbZ: [-25.4, -31.4] }, // 1줄 뒤(북쪽 반) — 칸막이는 −32 까지
  { cl: 0, clLook: 'W', lb: -12, lbLook: 'E', lbZ: [-31.4, -25.4] }, // 2줄 앞(북쪽 반)
  { cl: -12, clLook: 'E', lb: 0, lbLook: 'W', lbZ: [-24.6, -18.6] }, // 2줄 뒤(남쪽 반) — 칸막이는 −18 까지
  { cl: 12, clLook: 'W', lb: 0, lbLook: 'E', lbZ: [-18.6, -24.6] }, // 3줄 앞(남쪽 반)
  { cl: 0, clLook: 'E', lb: 12, lbLook: 'W', lbZ: [-25.4, -31.4] }, // 3줄 뒤(북쪽 반)
  { cl: 24, clLook: 'W', lb: 12, lbLook: 'E', lbZ: [-31.4, -25.4] }, // 4줄 앞(북쪽 반)
  { cl: 24, clLook: 'W', lb: 12, lbLook: 'E', lbZ: [-24.6, -15.6] }, // 4줄 뒤(남쪽 반)
];
const CL_Y0 = 1.05;
const CL_Y1 = 3.75;
ERAS.forEach((era, i) => {
  const lane = LANES[Math.floor(i / 2)];
  const first = i % 2 === 0;
  const w = ERA_WALLS[i];
  // 이 시대 구간(걷는 방향): 앞 반 = 줄 입구 쪽
  const zIn = lane.dir < 0 ? (first ? Z_S : Z_MID) : first ? Z_N : Z_MID;
  const zOut = lane.dir < 0 ? (first ? Z_MID : Z_N) : first ? Z_MID : Z_S;
  const dz = Math.sign(zOut - zIn);
  // 한 줄 판: 구간 들어서자마자 묶음 벽에(폭 1.6)
  add({ id: `line-${era.id}`, kind: 'eraline', space: 'story', era: era.id, ...onX(w.cl, zIn + dz * 1.7, w.clLook), w: 1.6, h: 1.4, y: 2.6 });
  // 사진 묶음: 판 다음부터 구간 끝 0.8m 전까지
  const c0 = zIn + dz * 2.9;
  const c1 = zOut - dz * 0.8;
  add({ id: `cluster-${era.id}`, kind: 'cluster', space: 'story', era: era.id, ...onX(w.cl, (c0 + c1) / 2, w.clLook), len: Math.abs(c1 - c0), y0: CL_Y0, y1: CL_Y1 });
  // 빛 상자 둘: 맞은편 벽, 정한 구간의 1/4 · 3/4 자리
  const [b0, b1] = w.lbZ;
  for (const k of [1, 2]) {
    const z = b0 + (b1 - b0) * (k === 1 ? 0.25 : 0.75);
    add({ id: `lb-${era.id}-${k}`, kind: 'lightbox', space: 'story', era: era.id, ...onX(w.lb, z, w.lbLook), w: 1.9, h: 2.6, y: 1.85 });
  }
  // 향수병 받침: 줄 가운데에서 빛 상자 쪽으로 2.5m(가운데 길을 비움), 구간 들어서서 3.2m, 들어오는 사람을 봄
  const px = (lane.x0 + lane.x1) / 2 + Math.sign(w.lb - w.cl) * 2.5;
  const pz = zIn + dz * 3.2;
  add({ id: `plinth-${era.id}`, kind: 'plinth', space: 'story', era: era.id, x: px, z: pz, a: lane.dir < 0 ? 0 : Math.PI, r: 0.45, h: 1.0 });
  OBST_C.push({ x: px, z: pz, r: 0.45 });
});

// 빛의 벽: 동쪽 벽 전체가 빛나는 격자(12칸 × 7줄, 칸 1.4m)
add({ id: 'cellwall', kind: 'cellwall', space: 'wall', ...onX(36, 0, 'W'), cols: 12, rows: 7, cell: 1.4, gap: 0.08, y0: 0.6, w: 12 * 1.4, h: 7 * 1.4, y: 0.6 + (7 * 1.4) / 2 });
// 시상식 사진 빛 상자: 북벽 셋(이야기 문을 피해 x 24 ~ 35) · 남벽 셋
for (const [k, x] of [24.8, 29.2, 33.6].entries()) add({ id: `lb-wall-n${k + 1}`, kind: 'lightbox', space: 'wall', ...onZ(x, -12, 'S'), w: 2.4, h: 2.6, y: 2.0 });
for (const [k, x] of [22.4, 27.2, 32.0].entries()) add({ id: `lb-wall-s${k + 1}`, kind: 'lightbox', space: 'wall', ...onZ(x, 12, 'N'), w: 2.4, h: 2.6, y: 2.0 });
// 1위 진열장(12-22 사용자 '음악방송 트로피는 너무 위에 있어서 보기 어려운데'): 방 가운데쯤 허리 높이(윗면 1.05m) 낮은 유리 진열장 —
// 칸 벽과 나란히 남북으로 길게, 트로피는 칸 벽처럼 서쪽(정원 문 쪽)을 봄. 둘레로 걸을 수 있고, 문 · 빛 상자 · 바닥 합계 판 · 칸 벽 아래 줄 시선을 안 막음
export const WINCASE = { x: 26, z: 0, a: -Math.PI / 2, len: 4.2, depth: 0.62, h: 1.05, deck: 0.72 };
add({ id: 'wincase', kind: 'wincase', space: 'wall', ...WINCASE });
OBST_R.push({ x0: WINCASE.x - WINCASE.depth / 2, x1: WINCASE.x + WINCASE.depth / 2, z0: WINCASE.z - WINCASE.len / 2, z1: WINCASE.z + WINCASE.len / 2 });
// 1000일 방: 가운데 받침 위 응원봉
add({ id: 'stick', kind: 'pedestal', space: 'room1000', x: PEDESTAL.x, z: PEDESTAL.z, a: Math.PI, r: PEDESTAL.r, h: PEDESTAL.h, base: RAMP.h });
// 쉼터: 서쪽 벽 화면(안원잘부 영상)
// 안원잘부관(서사관): 서벽 큰 화면 + 위 채널 이름 · 양옆 1000만 명예의 전당 TV 16 · 북벽 이야기 6장 · 남벽 본편 묶음 · 동벽 쇼츠 묶음 · 섬 벽 구석 4 · 바닥 구독자의 길 25 · 기념패 2
add({ id: 'aw-screen', kind: 'screen', space: 'lounge', ...onX(-42, 2, 'E'), w: 6.0, h: 3.375, y: 2.75 });
add({ id: 'aw-sign', kind: 'aw-sign', space: 'lounge', ...onX(-42, 2, 'E'), w: 6.0, h: 0.7, y: 5.15 });
for (const [blk, zs] of [['n', [-8.4, -6.8, -5.2, -3.6]], ['s', [7.6, 9.2, 10.8, 12.4]]]) {
  zs.forEach((z, c) => {
    for (const [r, y] of [1.75, 2.65].entries()) add({ id: `aw-tv-${blk}${c}${r}`, kind: 'aw-tv', space: 'lounge', ...onX(-42, z, 'E'), w: 1.4, h: 0.79, y });
  });
}
[-20.5, -24.2, -27.9, -31.6, -35.3, -39.0].forEach((x, i) => add({ id: `aw-chapter-${i + 1}`, kind: 'aw-chapter', space: 'lounge', order: i, ...onZ(x, -10, 'S'), w: 2.6, h: 2.0, y: 2.4 }));
add({ id: 'aw-mains', kind: 'cluster', space: 'lounge', ...onZ(-30, 14, 'N'), len: 22.4, y0: 1.0, y1: 3.6 });
add({ id: 'aw-shorts', kind: 'cluster', space: 'lounge', ...onX(-18, -1.5, 'W'), len: 15.2, y0: 0.9, y1: 4.3 });
[['outing', -5.4, 'E'], ['tips', -2.6, 'E'], ['members', -2.6, 'W'], ['trivia', -5.4, 'W']].forEach(([what, z, look]) => add({ id: `aw-corner-${what}`, kind: 'aw-corner', space: 'lounge', what, ...onX(-27, z, look), w: 2.4, h: 1.8, y: 1.9 }));
export const AW_PATH = { x0: -20.5, x1: -37.0, z: 9, n: 25 };
for (let i = 0; i < AW_PATH.n; i++) add({ id: `aw-ring-${i}`, kind: 'aw-ring', space: 'lounge', i, x: AW_PATH.x0 + ((AW_PATH.x1 - AW_PATH.x0) * i) / (AW_PATH.n - 1), z: AW_PATH.z, a: -Math.PI / 2 });
for (const i of [0, 10, 20]) { // 기념패 셋: 10만 · 100만 · 200만(12-22 사용자 요청 — 유튜브 버튼 모양)
  const x = AW_PATH.x0 + ((AW_PATH.x1 - AW_PATH.x0) * i) / (AW_PATH.n - 1);
  add({ id: `aw-plaque-${i}`, kind: 'aw-plaque', space: 'lounge', ring: i, x, z: AW_PATH.z + 1.6, a: Math.PI, r: 0.4, h: 1.1 });
  OBST_C.push({ x, z: AW_PATH.z + 1.6, r: 0.4 });
}
add({ id: 'aw-onair', kind: 'aw-onair', space: 'garden', ...onX(-16, 9, 'E'), w: 1.6, h: 0.6, y: 3.75 }); // 정원 쪽 문 위 ON AIR
// 공간 이름 판: 정원에서 각 문 옆(작게)
add({ id: 'sign-story', kind: 'sign', space: 'garden', to: 'story', ...onZ(-10.6, -12, 'S'), w: 1.6, h: 0.5, y: 2.6 });
add({ id: 'sign-wall', kind: 'sign', space: 'garden', to: 'wall', ...onX(16, -3.9, 'W'), w: 1.6, h: 0.5, y: 2.6 });
add({ id: 'sign-room1000', kind: 'sign', space: 'garden', to: 'room1000', ...onZ(3.9, 12, 'N'), w: 1.6, h: 0.5, y: 2.6 });
if (!DOORS.find((d) => d.b === 'lounge').closed) add({ id: 'sign-lounge', kind: 'sign', space: 'garden', to: 'lounge', ...onX(-16, 5.1, 'E'), w: 1.6, h: 0.5, y: 2.6 }); // 공사 중이면 이름판 없음(가림벽 글씨가 대신)

// ── 사진 묶음 채우기: 줄마다 높이를 같게 맞춰 벽 구간 폭에 꽉(늘이기 없음, 비율 그대로) ──
const GAP = 0.12;
export function packCluster(slot, photos) {
  if (!photos.length) return [];
  const L = slot.len;
  const Y = slot.y1 - slot.y0;
  const ars = photos.map((p) => p.w / p.h);
  const S = ars.reduce((s, r) => s + r, 0);
  // 줄 수: 줄 높이로 다 깔았을 때 폭 합이 (줄 수 × L) 에 가장 가까운 것
  let best = 1;
  let bestErr = Infinity;
  for (let R = 1; R <= Math.min(5, photos.length); R++) {
    const h = (Y - (R - 1) * GAP) / R;
    const err = Math.abs(S * h - R * L) / (R * L);
    if (err < bestErr) {
      bestErr = err;
      best = R;
    }
  }
  // 차례대로 best 줄로 자르기: 줄마다 비율 합이 비슷하게
  const rows = [];
  let cur = [];
  let acc = 0;
  const target = S / best;
  photos.forEach((p, i) => {
    cur.push(i);
    acc += ars[i];
    const left = photos.length - i - 1; // 뒤에 남은 사진
    const rowsLeft = best - rows.length - 1; // 이 줄 다음에 남은 줄
    if (rowsLeft > 0 && ((acc >= target * 0.98 && left >= rowsLeft) || left === rowsLeft)) {
      rows.push(cur);
      cur = [];
      acc = 0;
    }
  });
  if (cur.length) rows.push(cur);
  // 줄 높이: 폭에 꽉 맞추는 높이(칸 높이 넘지 않게), 합이 칸 높이를 넘으면 함께 줄임
  let hs = rows.map((r) => Math.min(Y, (L - (r.length - 1) * GAP) / r.reduce((s, i) => s + ars[i], 0)));
  const sumH = hs.reduce((s, h) => s + h, 0);
  if (sumH + (rows.length - 1) * GAP > Y) {
    const k = (Y - (rows.length - 1) * GAP) / sumH;
    hs = hs.map((h) => h * k);
  }
  const usedH = hs.reduce((s, h) => s + h, 0) + (rows.length - 1) * GAP;
  const rx = Math.cos(slot.a); // 벽을 마주 본 사람의 오른쪽
  const rz = -Math.sin(slot.a);
  const out = [];
  let top = slot.y0 + (Y + usedH) / 2; // 세로 가운데 맞춤
  rows.forEach((r, k) => {
    const h = hs[k];
    const rowW = r.reduce((s, i) => s + ars[i] * h, 0) + (r.length - 1) * GAP;
    let u = -rowW / 2; // 가로 가운데 맞춤
    const y = top - h / 2;
    for (const i of r) {
      const w = ars[i] * h;
      const c = u + w / 2;
      out.push({ x: slot.x + rx * c, y, z: slot.z + rz * c, a: slot.a, w, h, photo: photos[i] });
      u += w + GAP;
    }
    top -= h + GAP;
  });
  return out;
}

// ── 빛의 벽 칸: 아래 줄 왼쪽부터(벽을 마주 본 사람 기준) ──
export function cells(slot, items) {
  const rx = Math.cos(slot.a);
  const rz = -Math.sin(slot.a);
  const out = [];
  for (let row = 0; row < slot.rows; row++) {
    for (let col = 0; col < slot.cols; col++) {
      const k = row * slot.cols + col;
      const u = (col - (slot.cols - 1) / 2) * slot.cell;
      out.push({ x: slot.x + rx * u, y: slot.y0 + slot.cell * (row + 0.5), z: slot.z + rz * u, a: slot.a, size: slot.cell - slot.gap, row, col, item: items[k] ?? null });
    }
  }
  return out;
}

// '보기' 버튼에 걸 전시물: 손 닿는 거리 안에서, 바라보는 쪽일수록 먼저(옆 · 뒤는 멀게 침)
export const REACH = { photo: 2.8, lightbox: 3.0, plinth: 2.0, eraline: 3.0, cell: 3.2, pedestal: 2.6, screen: 3.4 };
const WALL_KINDS = new Set(['photo', 'lightbox', 'eraline', 'cell', 'screen']);
export function pickNear(list, me) {
  const fx = Math.sin(me.a);
  const fz = Math.cos(me.a);
  let best = null;
  let bs = 1e9;
  for (const s of list) {
    const reach = REACH[s.kind];
    if (!reach || !s.ref || s.pick === false) continue;
    const dx = s.x - me.x;
    const dz = s.z - me.z;
    const d = Math.hypot(dx, dz);
    if (d > reach) continue;
    if (WALL_KINDS.has(s.kind) && -dx * Math.sin(s.a) - dz * Math.cos(s.a) < 0.4) continue; // 벽 물건은 앞에서만
    const facing = d > 1e-6 ? (dx * fx + dz * fz) / d : 1;
    if (facing < -0.3 && d > 0.6) continue; // 등 뒤 것은 안 잡음(바로 발밑만 예외)
    const score = d * (1.6 - 0.6 * facing);
    if (score < bs) {
      bs = score;
      best = s;
    }
  }
  return best;
}

// 덤프(블렌더 · 시험용): 막는 것 목록
export const OBSTACLES = { circles: OBST_C, rects: OBST_R };
