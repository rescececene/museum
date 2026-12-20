// 박물관 바닥 평면 — 걸을 수 있는 곳 · 벽 미끄러짐 · 전시물 자리 · 카메라가 벽에 안 박히게. three.js 없이 계산만.
// 좌표(미터): x 오른쪽(동), z 아래(남). 각도 a: 앞 방향 = (sin a, cos a) — three.js rotation.y 와 같음.
const BODY = 0.35; // 사람 반지름
const CAM = 0.2; // 카메라와 벽 사이
export const WALL_T = 0.3; // 벽 두께(방 경계선이 벽 한가운데)
export const CAM_DIST = 4.4; // 카메라가 사람 뒤로 떨어진 거리
const INSET = WALL_T / 2 + 0.02; // 벽에 거는 것: 벽 안쪽 면 바로 앞

// 관: 가운데 1000일 홀 — 서 역사관 · 북 음반관 · 동 수상관 · 남 로비, 로비 동쪽 안원잘부관(사진관은 사용자 요청으로 없앰)
export const ROOMS = [
  { id: 'hall', shape: 'circle', x: 0, z: 0, r: 10 },
  { id: 'lobby', shape: 'rect', x0: -8, x1: 8, z0: 12.5, z1: 26 },
  { id: 'history', shape: 'rect', x0: -36, x1: -12, z0: -6, z1: 6 },
  { id: 'album', shape: 'rect', x0: -10, x1: 10, z0: -28, z1: -12 },
  { id: 'awards', shape: 'rect', x0: 12, x1: 28, z0: -8, z1: 8 },
  { id: 'aw', shape: 'rect', x0: 10, x1: 28, z0: 12, z1: 28 },
];
export const ROOM_NAME = { lobby: '로비', hall: '1000일 홀', history: '역사관', album: '음반관', awards: '수상관', aw: '안원잘부관' };
// 문(통로): 양쪽 방에 넉넉히 겹침. from = 통로 건너편 방
export const DOORS = [
  { to: 'lobby', from: 'hall', x0: -2, x1: 2, z0: 8, z1: 13.5 },
  { to: 'history', from: 'hall', x0: -13, x1: -8, z0: -2, z1: 2 },
  { to: 'album', from: 'hall', x0: -2, x1: 2, z0: -13, z1: -8 },
  { to: 'awards', from: 'hall', x0: 8, x1: 13, z0: -2, z1: 2 },
  { to: 'aw', from: 'lobby', x0: 7, x1: 11, z0: 17.5, z1: 21.5 },
];
export const SPAWN = { x: 0, z: 21.2, a: Math.PI }; // 로비 남쪽, 홀(북쪽)을 봄 — 뒤에 카메라 자리가 남게
export const HALL = { x: 0, z: 0, r: 10 };
export const CEIL = 5;
export const SEAT_TOP = { bench: 0.26, cushion: 0.12 }; // 앉는 면 높이(m) — 사람 크기에 맞춘 낮은 의자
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

// 벽을 따라 n 개 자리(모서리 · 문 끝에서 0.9m 떨어짐). skip: 건너뛸 벽('N'|'S'|'W'|'E' — 입구 벽은 소개판 자리)
const SIDE_A = { N: 0, E: -Math.PI / 2, S: Math.PI, W: Math.PI / 2 };
function wallSpots(room, n, skip = []) {
  if (n <= 0) return [];
  const skipA = skip.map((k) => SIDE_A[k]);
  const segs = wallPath(room).filter((s) => !skipA.some((a) => Math.abs(Math.atan2(Math.sin(s.a - a), Math.cos(s.a - a))) < 1e-6));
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
export const REACH = { scene: 2.6, photo: 2.6, trophy: 1.9, bottle: 1.9, screen: 2.9, board: 2.8, intro: 3.0 };
export function pickNear(list, me) {
  const fx = Math.sin(me.a);
  const fz = Math.cos(me.a);
  let best = null;
  let bs = 1e9;
  for (const s of list) {
    const reach = s.kind === 'scene' && s.room === 'hall' ? 2.4 : REACH[s.kind];
    if (!reach || !s.ref || s.pick === false) continue;
    const dx = s.x - me.x;
    const dz = s.z - me.z;
    const d = Math.hypot(dx, dz);
    if (d > reach) continue;
    if ((s.kind === 'scene' && s.room !== 'hall') || s.kind === 'photo' || s.kind === 'screen' || ((s.kind === 'board' || s.kind === 'intro') && s.wall)) {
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

export const AWARD = /상$|관왕|AWARDS|라이징스타|초이스|음악방송 1위/;
const room = (id) => ROOMS.find((r) => r.id === id);
// 벽 한 면에서 (가운데 c, 벽을 따라 off) 자리 — side: 'N'|'S'|'W'|'E'
function onWall(id, side, c) {
  const r = room(id);
  if (side === 'N') return { x: c, z: r.z0 + INSET, a: 0 };
  if (side === 'S') return { x: c, z: r.z1 - INSET, a: Math.PI };
  if (side === 'W') return { x: r.x0 + INSET, z: c, a: Math.PI / 2 };
  return { x: r.x1 - INSET, z: c, a: -Math.PI / 2 };
}
// 0 ≤ i < n 을 a..b 사이에 고르게
const spread = (a, b, i, n) => (n <= 1 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1));

/**
 * 전시물 자리: {kind, room, x, z, a, y?, r(막는 반지름, 0 이면 안 막음), ref, …}
 * kind: scene(액자) · photo · trophy · bottle · screen(영상) · board(글판: id) · sign(문 간판: text) · bench · cushion
 * photos: photos.js 의 PHOTOS(room 'photo' = 사진관 · 'album:<era>' = 음반관), extra.aw: annwj.js 의 AW(없으면 안원잘부관은 간판만)
 */
export function slots(content, photos = [], extra = {}) {
  const out = [];
  const add = (o) => out.push({ r: 0, ref: null, ...o });
  const scenes = content.SCENES;
  const aw = extra.aw || null;

  // ── 1000일 홀: 가운데 명판 · 대각선 의자 4 · 둘레 방석 8(문으로 가는 십자 길은 비움) ──
  const k1000 = scenes.find((s) => s.day === 1000);
  if (k1000) add({ kind: 'scene', room: 'hall', x: 0, z: 0, a: Math.PI, r: 0.9, ref: k1000 });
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

  // ── 역사관: 데뷔부터 999일까지 큰 날을 벽을 따라 날짜 순서로(들어가서 한 바퀴 돌아 나옴) ──
  // 그날 그림: 날짜가 같은 갤 사진 → 같은 날 올라온 안원잘부 영상 화면(뮤비가 있는 날은 museum 이 뮤비 화면을 먼저 씀)
  const vids = (aw && aw.videos) || [];
  const dayPics = extra.dayPics || {};
  const datePic = (date) => {
    const p = photos.find((q) => q.room === 'photo' && q.caption && q.caption.endsWith(date));
    if (p) return { src: p.src, w: p.w, h: p.h, credit: p.credit };
    const d = dayPics[date];
    if (d) return { src: d.src, w: d.w, h: d.h, credit: d.credit };
    const v = vids.find((x) => x.date === date);
    if (v) return { src: v.thumb, w: v.w, h: v.h, credit: '안원잘부 영상 화면' };
    return null;
  };
  const hist = scenes.filter((s) => s.day !== 1000).sort((p, q) => p.day - q.day);
  wallSpots('history', hist.length, ['E']).forEach((p, i) => add({ kind: 'scene', room: 'history', ...p, ref: hist[i], pic: datePic(hist[i].date) }));
  add({ kind: 'intro', id: 'history', room: 'history', wall: true, w: 3.0, h: 1.7, ...onWall('history', 'E', 4) });

  // ── 음반관: 앨범마다 칸 하나(벽에 표지 + 위에 앨범 이름 · 향, 앞에 향수병) — 서 2 · 북 4 · 동 2, 뮤비 화면은 남쪽 벽 ──
  const A = room('album');
  const bays = [
    ['W', -16], ['W', -24],
    ['N', -7.5], ['N', -2.5], ['N', 2.5], ['N', 7.5],
    ['E', -24], ['E', -16],
  ];
  content.ERAS.forEach((e, i) => {
    const [side, c] = bays[i % bays.length];
    const w = onWall('album', side, c);
    const n = { x: Math.sin(w.a), z: Math.cos(w.a) };
    const cover = photos.find((p) => p.room === `album:${e.id}` && p.credit === '앨범 표지');
    if (cover) add({ kind: 'photo', room: 'album', ...w, ref: cover, bay: e.id });
    add({ kind: 'bottle', room: 'album', x: w.x + n.x * 1.5, z: w.z + n.z * 1.5, a: w.a, r: 0.5, ref: e, bay: e.id, wallX: w.x, wallZ: w.z });
  });
  const stills = photos.filter((p) => p.room && p.room.startsWith('album:') && p.credit !== '앨범 표지');
  stills.slice(0, 5).forEach((p, i, list) => add({ kind: 'photo', room: 'album', ...onWall('album', 'S', spread(3.3, 8.7, i, list.length)), ref: p }));
  add({ kind: 'intro', id: 'album', room: 'album', wall: true, w: 3.0, h: 1.7, ...onWall('album', 'S', -6) });
  add({ kind: 'bench', room: 'album', x: -3, z: (A.z0 + A.z1) / 2, a: Math.PI / 2, r: 0.7 });
  add({ kind: 'bench', room: 'album', x: 3, z: (A.z0 + A.z1) / 2, a: -Math.PI / 2, r: 0.7 });

  // ── 수상관: 상 받은 날마다 트로피(가운데 길을 봄) + 안쪽 벽에 수상 기록 판 ──
  const trophies = scenes.filter((s) => s.day !== 1000 && AWARD.test(s.title));
  trophies.forEach((s, i) => add({ kind: 'trophy', room: 'awards', x: spread(15.5, 25.5, i, trophies.length), z: -3, a: 0, r: 0.45, ref: s }));
  add({ kind: 'intro', id: 'awards', room: 'awards', wall: true, w: 3.6, h: 2.0, ...onWall('awards', 'E', 0), ref: { id: 'awards', list: trophies } });
  const CEREMONY = /KGMA|MMA|MAMA|AAA|어워즈|AWARDS|시상/;
  const ceremony = photos.filter((p) => p.room === 'photo' && p.caption && CEREMONY.test(p.caption)).slice(0, 8);
  ceremony.forEach((p, i, list) => {
    const half = Math.ceil(list.length / 2);
    const side = i < half ? 'N' : 'S';
    const k = i < half ? i : i - half;
    add({ kind: 'photo', room: 'awards', ...onWall('awards', side, spread(15, 25, k, i < half ? half : list.length - half)), ref: p });
  });
  add({ kind: 'bench', room: 'awards', x: 20.5, z: 3.4, a: Math.PI, r: 0.7 });

  // ── 안원잘부관: 안쪽 벽에 채널 간판 · 명대사 월드컵 · 홍보대사 지도, 남북 벽에 영상 화면, 문 쪽 벽에 사실 판 ──
  add({ kind: 'board', id: 'channel', room: 'aw', wall: true, w: 5, h: 2.6, ...onWall('aw', 'E', 20), ref: aw ? { id: 'channel', aw } : null });
  if (aw) {
    if (aw.worldcup) add({ kind: 'board', id: 'worldcup', room: 'aw', wall: true, w: 3.4, h: 2.4, ...onWall('aw', 'E', 15), ref: { id: 'worldcup', aw } });
    if (aw.cities && aw.cities.length) add({ kind: 'board', id: 'cities', room: 'aw', wall: true, w: 3.4, h: 2.4, ...onWall('aw', 'E', 25), ref: { id: 'cities', aw } });
    const vids = aw.videos || [];
    const perWall = Math.ceil(vids.length / 2);
    vids.forEach((v, i) => {
      const side = i % 2 ? 'S' : 'N';
      const c = spread(12.6, 26.6, Math.floor(i / 2), perWall);
      add({ kind: 'screen', room: 'aw', ...onWall('aw', side, c), ref: v });
    });
    // 사실 판: 문(서쪽 벽 z 17.5~21.5) 양옆 조각에 고르게
    const spots = [];
    for (let z = 13.1; z <= 16.6; z += 1.75) spots.push(z);
    for (let z = 22.4; z <= 27.0; z += 1.75) spots.push(z);
    // 사실 판 그림: 거제 야호 → 거제 영상 화면, LOVE ATTACK 역주행 → 그 뮤비
    const factPic = (f) => {
      if (/거제/.test(f.title)) {
        const v = vids.find((x) => /거제/.test(x.title));
        if (v) return { src: v.thumb, w: v.w, h: v.h, credit: '안원잘부 영상 화면' };
      }
      if (/LOVE ATTACK/.test(f.title)) {
        const sc = scenes.find((x) => x.title === 'LOVE ATTACK' && x.yt);
        if (sc) return { yt: sc.yt, credit: '공식 뮤직비디오 화면' };
      }
      return null;
    };
    (aw.facts || []).slice(0, spots.length).forEach((f, i) => {
      const pic = factPic(f);
      add({ kind: 'board', id: `fact${i}`, room: 'aw', wall: true, w: 1.5, h: pic ? 1.6 : 1.2, ...onWall('aw', 'W', spots[i]), ref: { id: `fact${i}`, fact: f }, pic });
    });
  }
  add({ kind: 'bench', room: 'aw', x: 19, z: 17, a: Math.PI, r: 0.7 });
  add({ kind: 'bench', room: 'aw', x: 19, z: 23, a: 0, r: 0.7 });

  // ── 로비: 서쪽 벽 제목 판 · 동쪽 벽 관 안내도(문 북쪽 조각), 남쪽 의자 ──
  add({ kind: 'board', id: 'title', room: 'lobby', wall: true, w: 4.0, h: 2.4, ...onWall('lobby', 'W', 15) });
  add({ kind: 'board', id: 'map', room: 'lobby', wall: true, w: 4.0, h: 2.4, ...onWall('lobby', 'E', 15), ref: { id: 'map' } });
  add({ kind: 'bench', room: 'lobby', x: -4.8, z: 24.2, a: Math.PI / 2, r: 0.7 });
  add({ kind: 'bench', room: 'lobby', x: 4.8, z: 24.2, a: -Math.PI / 2, r: 0.7 });

  // ── 문 간판: 통로 가운데에 앞뒤로 — 그쪽에서 보면 건너편 관 이름 ──
  for (const d of DOORS) {
    const cx = (d.x0 + d.x1) / 2;
    const cz = (d.z0 + d.z1) / 2;
    const ns = d.x1 - d.x0 < d.z1 - d.z0; // 남북으로 긴 통로
    for (const [side, other] of [[d.to, d.from], [d.from, d.to]]) {
      const r = room(side);
      const rc = r.shape === 'circle' ? { x: r.x, z: r.z } : { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 };
      const a = ns ? (rc.z > cz ? 0 : Math.PI) : rc.x > cx ? Math.PI / 2 : -Math.PI / 2; // side 쪽을 봄
      add({ kind: 'sign', room: side, x: cx + Math.sin(a) * 0.04, z: cz + Math.cos(a) * 0.04, a, text: ROOM_NAME[other] });
    }
  }

  OBST = out.filter((o) => o.r > 0).map((o) => ({ x: o.x, z: o.z, r: o.r }));
  return out;
}
