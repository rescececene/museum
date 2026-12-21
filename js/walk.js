// 걷기 · 앉기 · 카메라 계산(three.js 없이) — main.js · walkers.js 가 같이 씀. 배치는 plan.js 그대로.
import { SEATS, SPACES, DOORS, heightAt, walkable, CAM_DIST, MAX_RISE } from './plan.js';

// 앞에 선 사람이 잡는 앉는 자리: 이 거리 안에서 가장 가까운 것
export const SEAT_REACH = 2.2;

export function seatNear(x, z, maxD = SEAT_REACH) {
  let best = null;
  let bd = maxD;
  for (const s of SEATS) {
    const d = Math.hypot(s.x - x, s.z - z);
    if (d <= bd) {
      bd = d;
      best = s;
    }
  }
  return best;
}

// 앉은 몸 자리: 의자 · 계단 · 소파 면 위(top), 그 자리가 보는 쪽. 의자가 없으면 그 자리 바닥에 앉음
export function sitPose(me, seat) {
  if (seat) return { x: seat.x, z: seat.z, a: seat.a, y: seat.top, kind: seat.kind };
  return { x: me.x, z: me.z, a: me.a, y: heightAt(me.x, me.z), kind: 'floor' };
}

// 계단 · 비탈: 보이는 높이를 목표 높이로 부드럽게(한 단 0.45m 를 0.3초쯤에) — 넘치지 않음
export function followY(cur, target, dt) {
  const d = target - cur;
  if (Math.abs(d) < 1e-4) return target;
  const k = 1 - Math.exp(-dt * 9);
  const step = d * k;
  const minStep = Math.sign(d) * Math.min(Math.abs(d), dt * 0.35); // 끝에서 늘어지지 않게
  return cur + (Math.abs(step) > Math.abs(minStep) ? step : minStep);
}

// 공간마다 기본 시선(값이 클수록 위에서 내려다봄). 1000일 방은 별 천장이 보이게 거의 수평
export const PITCH = { garden: 0.3, story: 0.28, wall: 0.17, room1000: 0.12, lounge: 0.3 };
// 공간마다 시선을 드는 정도(m) — 1000일 방은 천장 별 쪽으로, 빛의 벽은 높은 격자 벽 쪽으로
export const GAZE = { garden: 0, story: 0, wall: 0.9, room1000: 1.5, lounge: 0.4 }; // 안원잘부관: 서벽 큰 화면 쪽으로 조금
export const EYE = 1.45; // 카메라가 따라가는 높이(머리쯤)

// 카메라가 있고 싶은 자리: 사람(target) 뒤로 dist, 위로 — 보는 곳은 사람 앞쪽 조금 아래
export function camWant(me, y, yaw, pitch, dist = CAM_DIST, gaze = 0) {
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const target = { x: me.x, y: y + EYE, z: me.z };
  const want = {
    x: me.x - fx * dist * Math.cos(pitch),
    y: y + EYE + 0.35 + dist * Math.sin(pitch),
    z: me.z - fz * dist * Math.cos(pitch),
  };
  const ahead = 3.2;
  const look = { x: me.x + fx * ahead, y: y + 1.25 - Math.sin(pitch) * 1.2 + gaze, z: me.z + fz * ahead };
  if (!gaze && look.y >= want.y) look.y = want.y - 0.05; // 늘 조금은 내려다봄(낮은 시선에서도 바닥이 보이게)
  return { target, want, look };
}

// 카메라가 벽에 막혀 사람 가까이 끌려오면(좁은 곳) 그만큼 위로 올려 머리 위에서 내려다봄 — 사람이 화면을 가리지 않게
export function liftCam(target, cam, wantDist) {
  const hd = Math.hypot(cam.x - target.x, cam.z - target.z);
  const short = Math.max(0, 1 - hd / Math.max(0.01, wantDist));
  return { x: cam.x, y: cam.y + short * 2.6, z: cam.z };
}

// 문으로 이어진 공간(보이게 둘 것 · 미리 받을 것)
export function neighbors(space) {
  const out = [];
  for (const d of DOORS) {
    if (d.a === space && !out.includes(d.b)) out.push(d.b);
    if (d.b === space && !out.includes(d.a)) out.push(d.a);
  }
  return out;
}

// 지금 공간(space)에서 r 안에 있는 문 → 그 너머 공간(없으면 null)
export function doorAhead(x, z, space, r = 5) {
  let best = null;
  let bd = r;
  for (const d of DOORS) {
    if (d.a !== space && d.b !== space) continue;
    const cx = Math.max(d.x0, Math.min(d.x1, x));
    const cz = Math.max(d.z0, Math.min(d.z1, z));
    const dist = Math.hypot(cx - x, cz - z);
    if (dist <= bd) {
      bd = dist;
      best = d.a === space ? d.b : d.a;
    }
  }
  return best;
}

export const SPACE_IDS = SPACES.map((s) => s.id);

// ── 휴대폰 조작 ───────────────────────────────────────────────
// 조이스틱: 살짝 밀면 천천히, 끝까지 밀면 빠르게(걷는 빠르기의 배수, 가운데 조금은 안 움직임)
export function stickSpeed(m) {
  const DEAD = 0.12;
  if (!(m > DEAD)) return 0;
  const s = Math.min(1, (m - DEAD) / (1 - DEAD));
  return 0.22 + 1.38 * s ** 1.6;
}

// 두 점 사이를 걸을 수 있나(0.15m 마다 봄, 출발점은 앉았던 자리일 수 있어 안 봄)
// 한 걸음 높이 차가 이보다 크면 못 감(계단 옆면 · 낭떠러지 — 계단은 앞면으로 한 단씩)
const RISE = MAX_RISE ?? 0.5;
export function segmentClear(a, b, ok = walkable) {
  const L = Math.hypot(b.x - a.x, b.z - a.z);
  const n = Math.max(1, Math.ceil(L / 0.1));
  let h0 = heightAt(a.x, a.z);
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    if (!ok(x, z)) return false;
    const h = heightAt(x, z);
    if (Math.abs(h - h0) > RISE) return false;
    h0 = h;
  }
  return true;
}
// 공간 안쪽으로 m 만큼 들어와 있나(문 가운데에서 공간이 깜빡이지 않게)
export function insideSpace(id, x, z, m = 0.6) {
  const s = SPACES.find((q) => q.id === id);
  if (!s) return false;
  if (s.shape === 'circle') return Math.hypot(x - s.x, z - s.z) <= s.r - m;
  return x >= s.x0 + m && x <= s.x1 - m && z >= s.z0 + m && z <= s.z1 - m;
}
// 길 찾기용: 둘레 0.15m 까지 걸을 수 있는 곳(길이 벽 · 받침에 바짝 붙지 않게 — 걷다 모서리에 걸리지 않음)
const ROOM = 0.15;
export const roomy = (x, z) => walkable(x, z) && walkable(x + ROOM, z) && walkable(x - ROOM, z) && walkable(x, z + ROOM) && walkable(x, z - ROOM);

// 0.5m 격자 길 찾기(A*) — 문을 지나 다른 공간까지. 끝이 못 가는 곳(물 · 받침)이면 가장 가까운 설 자리로.
// 격자 범위는 공간들(plan.SPACES)을 다 덮게 — 공간이 넓어져도(12-21 안원잘부관) 따라감
const G = (() => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const s of SPACES) {
    const b = s.shape === 'circle' ? [s.x - s.r, s.x + s.r, s.z - s.r, s.z + s.r] : [s.x0, s.x1, s.z0, s.z1];
    x0 = Math.min(x0, b[0]); x1 = Math.max(x1, b[1]); z0 = Math.min(z0, b[2]); z1 = Math.max(z1, b[3]);
  }
  const c = 0.5;
  const gx0 = Math.floor(x0) - 1;
  const gz0 = Math.floor(z0) - 1;
  return { x0: gx0, z0: gz0, nx: Math.ceil((x1 + 1 - gx0) / c), nz: Math.ceil((z1 + 1 - gz0) / c), c };
})();
let gridCache = null;
let gridH = null; // 칸 높이(한 걸음 높이 차 검사)
function grid() {
  if (gridCache) return gridCache;
  gridCache = new Uint8Array(G.nx * G.nz);
  gridH = new Float32Array(G.nx * G.nz);
  for (let j = 0; j < G.nz; j++)
    for (let i = 0; i < G.nx; i++) {
      const x = G.x0 + (i + 0.5) * G.c;
      const z = G.z0 + (j + 0.5) * G.c;
      gridCache[j * G.nx + i] = roomy(x, z) ? 1 : 0;
      gridH[j * G.nx + i] = heightAt(x, z);
    }
  return gridCache;
}
const cellX = (i) => G.x0 + (i + 0.5) * G.c;
const cellZ = (j) => G.z0 + (j + 0.5) * G.c;
// p 에서 가장 가까운 걸을 수 있는 칸(r 안), 이어지는 곧은 길이 있어야(want)
function nearestCell(p, r, want) {
  const g = grid();
  const ci = Math.floor((p.x - G.x0) / G.c);
  const cj = Math.floor((p.z - G.z0) / G.c);
  const R = Math.ceil(r / G.c);
  const cand = [];
  for (let dj = -R; dj <= R; dj++)
    for (let di = -R; di <= R; di++) {
      const i = ci + di;
      const j = cj + dj;
      if (i < 0 || j < 0 || i >= G.nx || j >= G.nz || !g[j * G.nx + i]) continue;
      const d = Math.hypot(cellX(i) - p.x, cellZ(j) - p.z);
      if (d <= r) cand.push([d, i, j]);
    }
  cand.sort((a, b) => a[0] - b[0]);
  for (const [, i, j] of cand) if (!want || want({ x: cellX(i), z: cellZ(j) })) return [i, j];
  return null;
}

export function findPath(from, to, maxSnap = 7) {
  const g = grid();
  const toOk = walkable(to.x, to.z);
  const start = nearestCell(from, 2, (c) => segmentClear(from, c)) || nearestCell(from, 2);
  const goal = toOk ? nearestCell(to, 2, (c) => segmentClear(c, to)) || nearestCell(to, 2) : nearestCell(to, maxSnap);
  if (!start || !goal) return null;
  const end = toOk ? { x: to.x, z: to.z } : { x: cellX(goal[0]), z: cellZ(goal[1]) };
  if (segmentClear(from, end, roomy) || (segmentClear(from, end) && Math.hypot(end.x - from.x, end.z - from.z) < 1.2)) return [end];
  // A*(8방향, 모서리 자르기 없음)
  const N = G.nx * G.nz;
  const gs = new Float32Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const si = start[1] * G.nx + start[0];
  const gi = goal[1] * G.nx + goal[0];
  const h = (k) => {
    const dx = Math.abs((k % G.nx) - goal[0]);
    const dz = Math.abs(Math.floor(k / G.nx) - goal[1]);
    return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz);
  };
  const heap = [[h(si), si]];
  const push = (f, k) => {
    heap.push([f, k]);
    let c = heap.length - 1;
    while (c > 0) {
      const p = (c - 1) >> 1;
      if (heap[p][0] <= heap[c][0]) break;
      [heap[p], heap[c]] = [heap[c], heap[p]];
      c = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let c = 0;
      for (;;) {
        const l = c * 2 + 1;
        const r = l + 1;
        let m = c;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === c) break;
        [heap[m], heap[c]] = [heap[c], heap[m]];
        c = m;
      }
    }
    return top;
  };
  gs[si] = 0;
  let found = false;
  while (heap.length) {
    const [, k] = pop();
    if (closed[k]) continue;
    closed[k] = 1;
    if (k === gi) {
      found = true;
      break;
    }
    const i = k % G.nx;
    const j = (k / G.nx) | 0;
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di;
        const nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= G.nx || nj >= G.nz) continue;
        const nk = nj * G.nx + ni;
        if (!g[nk] || closed[nk]) continue;
        if (di && dj && (!g[j * G.nx + ni] || !g[nj * G.nx + i])) continue;
        if (Math.abs(gridH[nk] - gridH[k]) > RISE) continue; // 계단 옆면은 못 오름
        const ng = gs[k] + (di && dj ? Math.SQRT2 : 1);
        if (ng < gs[nk]) {
          gs[nk] = ng;
          came[nk] = k;
          push(ng + h(nk), nk);
        }
      }
  }
  if (!found) return null;
  const cellsPath = [];
  for (let k = gi; k !== -1; k = came[k]) cellsPath.push({ x: cellX(k % G.nx), z: cellZ((k / G.nx) | 0) });
  cellsPath.reverse();
  // 줄 당기기: 곧게 갈 수 있는 가장 먼 점으로 건너뜀
  const pts = [from, ...cellsPath, end];
  const out = [];
  let i = 0;
  while (i < pts.length - 1) {
    let best = i + 1;
    let misses = 0;
    for (let j = i + 1; j < pts.length; j++) {
      // 끝 구간(설 자리 · 누른 곳)은 보통 걷기로, 나머지는 넉넉한 길로
      if (j === pts.length - 1 ? segmentClear(pts[i], pts[j]) && (i === 0 || segmentClear(pts[i], pts[j], roomy) || j - i === 1) : segmentClear(pts[i], pts[j], roomy)) {
        best = j;
        misses = 0;
      } else if (++misses > 4) break;
    }
    out.push(pts[best]);
    i = best;
  }
  return out;
}

// 전시물 앞 설 자리(보기 거리 안, 정면) — 벽 물건은 보는 쪽으로 d, 받침은 그 앞쪽. 못 서면 조금씩 옮겨 봄
const STAND = { photo: 1.5, lightbox: 1.7, eraline: 1.8, cell: 2.0, screen: 2.2, plinth: 1.25, pedestal: 1.9 };
export function standSpot(p) {
  const d0 = STAND[p.kind] ?? 1.6;
  const fx = Math.sin(p.a);
  const fz = Math.cos(p.a);
  const rx = Math.cos(p.a);
  const rz = -Math.sin(p.a);
  for (const dd of [0, 0.2, -0.2, 0.4, 0.6, -0.4, 0.8]) {
    for (const side of [0, 0.4, -0.4, 0.8, -0.8]) {
      const d = d0 + dd;
      const x = p.x + fx * d + rx * side;
      const z = p.z + fz * d + rz * side;
      if (walkable(x, z)) return { x, z, a: p.a + Math.PI };
    }
  }
  return { x: p.x + fx * d0, z: p.z + fz * d0, a: p.a + Math.PI };
}

// 앉는 자리 앞(발 놓는 쪽): 그 자리를 보고 서는 곳 — 거기서 seatNear 가 바로 그 자리를 고름
const FRONT = { step: 0.8, bench: 0.85, sofa: 1.0 };
export function seatFront(seat) {
  for (const d of [FRONT[seat.kind] ?? 0.9, 1.1, 1.3, 1.5]) {
    const x = seat.x + Math.sin(seat.a) * d;
    const z = seat.z + Math.cos(seat.a) * d;
    if (walkable(x, z)) return { x, z, a: seat.a + Math.PI };
  }
  return { x: seat.x + Math.sin(seat.a), z: seat.z + Math.cos(seat.a), a: seat.a + Math.PI };
}

// 점프: 위로 0.55m 포물선 0.65초(처음 · 끝 0, 가운데가 가장 높음)
export const JUMP = { h: 0.55, dur: 0.65 };
export function jumpY(t, J = JUMP) {
  if (!(t > 0) || t >= J.dur) return 0;
  const u = t / J.dur;
  return 4 * J.h * u * (1 - u);
}
