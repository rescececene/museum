// 박물관 바닥 평면 — 걸을 수 있는 곳 · 벽 미끄러짐 · 전시물 자리 · 카메라가 벽에 안 박히게. three.js 없이 계산만.
// 좌표(미터): x 오른쪽(동), z 아래(남). 각도 a: 앞 방향 = (sin a, cos a) — three.js rotation.y 와 같음.
const BODY = 0.35; // 사람 반지름
const CAM = 0.2; // 카메라와 벽 사이
export const WALL_T = 0.3; // 벽 두께(방 경계선이 벽 한가운데)
export const CAM_DIST = 4.4; // 카메라가 사람 뒤로 떨어진 거리
const INSET = WALL_T / 2 + 0.02; // 벽에 거는 것: 벽 안쪽 면 바로 앞

export const ROOMS = [
  { id: 'hall', shape: 'circle', x: 0, z: 0, r: 10 },
  { id: 'lobby', shape: 'rect', x0: -7, x1: 7, z0: 12.5, z1: 22 },
  { id: '2024', shape: 'rect', x0: -24, x1: -12, z0: -6, z1: 6 },
  { id: '2025', shape: 'rect', x0: -6, x1: 6, z0: -24, z1: -12 },
  { id: '2026', shape: 'rect', x0: 12, x1: 28, z0: -8, z1: 8 },
];
// 문(통로): 양쪽 방에 넉넉히 겹침
export const DOORS = [
  { to: 'lobby', x0: -2, x1: 2, z0: 8, z1: 13.5 },
  { to: '2024', x0: -13, x1: -8, z0: -2, z1: 2 },
  { to: '2025', x0: -2, x1: 2, z0: -13, z1: -8 },
  { to: '2026', x0: 8, x1: 13, z0: -2, z1: 2 },
];
export const SPAWN = { x: 0, z: 17.2, a: Math.PI }; // 로비 가운데, 홀(북쪽)을 봄 — 뒤에 카메라 자리가 남게
export const HALL = { x: 0, z: 0, r: 10 };
export const CEIL = 5;
export const DOME = 9;
export const DOOR_H = 3.3;

let OBST = []; // 막는 전시물(원): slots() 가 채움

const inRect = (s, x, z, m) => x >= s.x0 + m && x <= s.x1 - m && z >= s.z0 + m && z <= s.z1 - m;
const inShape = (s, x, z, m) => (s.shape === 'circle' ? Math.hypot(x - s.x, z - s.z) <= s.r - m : inRect(s, x, z, m));

function insideFloor(x, z, m) {
  for (const s of ROOMS) if (inShape(s, x, z, m)) return true;
  for (const d of DOORS) if (inRect(d, x, z, m)) return true;
  return false;
}

// 바닥(방 · 문 통로) 위인지 — m 만큼 벽에서 떨어져야 함
export const onFloor = (x, z, m = 0) => insideFloor(x, z, m);

export function walkable(x, z) {
  if (!insideFloor(x, z, BODY)) return false;
  for (const o of OBST) if (Math.hypot(x - o.x, z - o.z) < o.r + BODY) return false;
  return true;
}

export function roomAt(x, z) {
  for (const s of ROOMS) if (inShape(s, x, z, 0)) return s.id;
  for (const d of DOORS) if (inRect(d, x, z, 0)) return d.to;
  return null;
}

// p 에서 (x, z)로 한 걸음 갈 수 있나: 바닥 안 + 전시물 · 의자에 안 들어감.
// 이미 원 안(앉았던 자리)이면 바깥쪽으로 멀어지는 걸음은 됨 — 앉았다 일어나 갇히지 않게
function canStep(p, x, z) {
  if (!insideFloor(x, z, BODY)) return false;
  for (const o of OBST) {
    const nd = Math.hypot(x - o.x, z - o.z);
    if (nd >= o.r + BODY) continue;
    const od = Math.hypot(p.x - o.x, p.z - o.z);
    if (od < o.r + BODY && nd > od) continue;
    return false;
  }
  return true;
}

// 한 번 움직임: 막히면 x 만 · z 만 따로 해 봐서 벽을 따라 미끄러짐
export function move(p, dx, dz) {
  if (canStep(p, p.x + dx, p.z + dz)) return { x: p.x + dx, z: p.z + dz };
  if (dx && canStep(p, p.x + dx, p.z)) return { x: p.x + dx, z: p.z };
  if (dz && canStep(p, p.x, p.z + dz)) return { x: p.x, z: p.z + dz };
  return { x: p.x, z: p.z };
}

// 카메라가 벽 밖이면 사람 쪽으로 당김 · 문 통로에선 통로 천장 아래로, 방에선 천장 아래로
function ceilAt(x, z) {
  for (const s of ROOMS) if (inShape(s, x, z, 0)) return s.shape === 'circle' ? CEIL + 3 : CEIL - 0.35;
  return CEIL - 0.35; // 문은 천장까지 트임
}
export function cameraClamp(target, cam) {
  const out = clampXZ(target, cam);
  out.y = Math.min(out.y, ceilAt(out.x, out.z));
  return out;
}
function clampXZ(target, cam) {
  const at = (t) => ({ x: target.x + (cam.x - target.x) * t, y: target.y + (cam.y - target.y) * t, z: target.z + (cam.z - target.z) * t });
  const ok = (t) => {
    const q = at(t);
    return insideFloor(q.x, q.z, CAM);
  };
  const steps = Math.max(1, Math.ceil(Math.hypot(cam.x - target.x, cam.z - target.z) / 0.1));
  let lo = 0;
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
    return at(lo);
  }
  return { x: cam.x, y: cam.y, z: cam.z };
}

// 방 벽을 문 한쪽에서 시작해 한 바퀴 도는 선(안쪽을 보는 방향 a 포함)
function wallPath(room) {
  const r = ROOMS.find((s) => s.id === room);
  const door = DOORS.find((d) => d.to === room);
  const { x0, x1, z0, z1 } = r;
  // 모서리를 시계 방향으로: 북서 → 북동 → 남동 → 남서
  const edges = [
    { ax: x0, az: z0, bx: x1, bz: z0, a: 0 }, // 북쪽 벽(안쪽 = +z)
    { ax: x1, az: z0, bx: x1, bz: z1, a: -Math.PI / 2 }, // 동쪽 벽(안쪽 = −x)
    { ax: x1, az: z1, bx: x0, bz: z1, a: Math.PI }, // 남쪽 벽(안쪽 = −z)
    { ax: x0, az: z1, bx: x0, bz: z0, a: Math.PI / 2 }, // 서쪽 벽(안쪽 = +x)
  ];
  // 문이 있는 벽을 찾아 둘로 자르고, 문 오른쪽부터 시작
  const segs = [];
  let start = 0;
  edges.forEach((e, i) => {
    const onDoor =
      door &&
      ((e.az === e.bz && door.z0 <= e.az && door.z1 >= e.az) || (e.ax === e.bx && door.x0 <= e.ax && door.x1 >= e.ax));
    if (!onDoor) {
      segs.push({ ...e, i });
      return;
    }
    // 문 구간 [g0, g1] 을 뺀 두 조각
    const horiz = e.az === e.bz;
    const g0 = horiz ? Math.max(door.x0, Math.min(e.ax, e.bx)) : Math.max(door.z0, Math.min(e.az, e.bz));
    const g1 = horiz ? Math.min(door.x1, Math.max(e.ax, e.bx)) : Math.min(door.z1, Math.max(e.az, e.bz));
    const a0 = horiz ? e.ax : e.az;
    const b0 = horiz ? e.bx : e.bz;
    const dir = Math.sign(b0 - a0);
    const first = dir > 0 ? [a0, g0] : [a0, g1];
    const second = dir > 0 ? [g1, b0] : [g0, b0];
    const mk = ([p, q]) => (horiz ? { ax: p, az: e.az, bx: q, bz: e.bz, a: e.a, i } : { ax: e.ax, az: p, bx: e.bx, bz: q, a: e.a, i });
    segs.push(mk(first));
    start = segs.length; // 문 바로 다음 조각부터 돈다
    segs.push(mk(second));
  });
  return segs.slice(start).concat(segs.slice(0, start)).filter((s) => Math.hypot(s.bx - s.ax, s.bz - s.az) > 0.5);
}

// 벽을 따라 n 개 자리(모서리 · 문 끝에서 0.9m 떨어짐)
function wallSpots(room, n) {
  if (n <= 0) return [];
  const segs = wallPath(room);
  const cands = [];
  for (const s of segs) {
    const len = Math.hypot(s.bx - s.ax, s.bz - s.az);
    for (let d = 0.9; d <= len - 0.9; d += 0.1) {
      const t = d / len;
      const nx = Math.sin(s.a);
      const nz = Math.cos(s.a);
      cands.push({ x: s.ax + (s.bx - s.ax) * t + nx * INSET, z: s.az + (s.bz - s.az) * t + nz * INSET, a: s.a });
    }
  }
  const out = [];
  for (let i = 0; i < n; i++) out.push(cands[Math.floor(((i + 0.5) / n) * cands.length)]);
  return out;
}

// '보기' 버튼에 걸 전시물: 손 닿는 거리 안에서, 바라보는 쪽일수록 먼저(옆 · 뒤는 멀게 침)
export const REACH = { scene: 2.6, photo: 2.6, trophy: 1.9, bottle: 1.9 };
export function pickNear(list, me) {
  const fx = Math.sin(me.a);
  const fz = Math.cos(me.a);
  let best = null;
  let bs = 1e9;
  for (const s of list) {
    const reach = s.kind === 'scene' && s.room === 'hall' ? 2.4 : REACH[s.kind];
    if (!reach || !s.ref) continue;
    const dx = s.x - me.x;
    const dz = s.z - me.z;
    const d = Math.hypot(dx, dz);
    if (d > reach) continue;
    if ((s.kind === 'scene' && s.room !== 'hall') || s.kind === 'photo') {
      if (-dx * Math.sin(s.a) - dz * Math.cos(s.a) < 0.4) continue; // 벽 액자는 앞에서만
    }
    const facing = d > 1e-6 ? (dx * fx + dz * fz) / d : 1;
    const score = d * (1.6 - 0.6 * facing);
    if (score < bs) {
      bs = score;
      best = s;
    }
  }
  return best;
}

const AWARD = /상$|관왕|AWARDS|라이징스타|초이스|음악방송 1위/;
const yearOf = (iso) => iso.slice(0, 4);

// 전시물 자리: {kind:'scene'|'trophy'|'photo'|'bottle'|'bench'|'title'|'timeline', room, x, z, a, r(막는 반지름, 0 이면 안 막음), ref}
export function slots(content, photos = []) {
  const out = [];
  const add = (o) => out.push({ r: 0, ref: null, ...o });
  const scenes = content.SCENES;
  const byRoom = { '2024': [], '2025': [], '2026': [] };
  const trophies = [];
  for (const s of scenes) {
    if (s.day === 1000) {
      add({ kind: 'scene', room: 'hall', x: 0, z: 0, a: Math.PI, r: 0.9, ref: s }); // 홀 가운데 명판
      continue;
    }
    if (AWARD.test(s.title)) trophies.push(s);
    else (byRoom[yearOf(s.date)] || byRoom['2026']).push(s);
  }
  // 방마다: 장면과 사진을 섞어 벽에 걸기(장면은 날짜 순, 사진은 사이사이)
  for (const room of ['2024', '2025', '2026']) {
    const sc = byRoom[room];
    const ph = photos.filter((p) => p.room === room);
    const items = [];
    const per = sc.length ? ph.length / sc.length : ph.length;
    let k = 0;
    sc.forEach((s, i) => {
      items.push({ kind: 'scene', ref: s });
      const until = Math.round((i + 1) * per);
      for (; k < until && k < ph.length; k++) items.push({ kind: 'photo', ref: ph[k] });
    });
    for (; k < ph.length; k++) items.push({ kind: 'photo', ref: ph[k] });
    wallSpots(room, items.length).forEach((p, i) => add({ ...items[i], room, ...p }));
  }
  // 2026 방 가운데 수상 진열(트로피)
  trophies.forEach((s, i) => {
    const t = trophies.length > 1 ? i / (trophies.length - 1) : 0.5;
    add({ kind: 'trophy', room: '2026', x: 15.5 + t * 10, z: -3, a: 0, r: 0.45, ref: s }); // 명패가 가운데 길(z=0)을 봄
  });
  // 향수병 받침: 앨범마다(그 앨범이 나온 해의 방 가운데 줄)
  const eras = content.ERAS;
  const perRoom = {};
  for (const e of eras) {
    const sc = scenes.find((s) => s.era === e.id);
    const room = sc ? yearOf(sc.date) : '2026';
    (perRoom[room] = perRoom[room] || []).push(e);
  }
  // 받침 줄: 문에서 들어오는 길(2024 · 2026 은 z=0, 2025 는 x=0)을 비켜서 놓음
  const ROW = {
    '2024': (t) => ({ x: -18 + t * 6, z: 3 }),
    '2025': (t) => ({ x: t * 7, z: -20.5 }),
    '2026': (t) => ({ x: 20 + t * 9, z: 3.6 }),
  };
  for (const [room, list] of Object.entries(perRoom)) {
    if (!ROW[room]) continue;
    list.forEach((e, i) => {
      const t = list.length > 1 ? i / (list.length - 1) - 0.5 : 0;
      const p = ROW[room](t);
      add({ kind: 'bottle', room, x: p.x, z: p.z, a: 0, r: 0.5, ref: e });
    });
  }
  // 앉을 곳(모두 가운데 명판을 봄): 홀 대각선 의자 4 · 가운데 둘레 방석 8 — 문으로 가는 십자 길은 비워 둠
  for (let i = 0; i < 4; i++) {
    const ang = Math.PI / 4 + (i * Math.PI) / 2;
    const x = Math.sin(ang) * 7.2;
    const z = Math.cos(ang) * 7.2;
    add({ kind: 'bench', room: 'hall', x, z, a: Math.atan2(-x, -z), r: 0.7 });
  }
  for (let i = 0; i < 8; i++) {
    const ang = Math.PI / 8 + (i * Math.PI) / 4;
    const x = Math.sin(ang) * 3.3;
    const z = Math.cos(ang) * 3.3;
    add({ kind: 'cushion', room: 'hall', x, z, a: Math.atan2(-x, -z), r: 0.3 });
  }
  add({ kind: 'bench', room: 'lobby', x: -4.6, z: 17.3, a: Math.PI / 2, r: 0.7 });
  add({ kind: 'bench', room: 'lobby', x: 4.6, z: 17.3, a: -Math.PI / 2, r: 0.7 });
  // 로비: 제목 벽(서쪽) · 연표 벽(동쪽) · 사진(남쪽 벽에 고르게)
  const L = ROOMS.find((r) => r.id === 'lobby');
  add({ kind: 'title', room: 'lobby', x: L.x0 + INSET, z: 17.25, a: Math.PI / 2 });
  add({ kind: 'timeline', room: 'lobby', x: L.x1 - INSET, z: 17.25, a: -Math.PI / 2 });
  const lp = photos.filter((p) => p.room === 'lobby');
  lp.forEach((p, i) => {
    const t = lp.length > 1 ? i / (lp.length - 1) : 0.5;
    const x = -5 + t * 10;
    add({ kind: 'photo', room: 'lobby', x, z: L.z1 - INSET, a: Math.PI, ref: p });
  });
  OBST = out.filter((o) => o.r > 0).map((o) => ({ x: o.x, z: o.z, r: o.r }));
  return out;
}
