// 시작 파일 — 들어오기 → 빛의 정원부터 마음대로 걷기 → 전시물 보기 → 1000일 방에서 내 불빛 → 그림
// 순서: 그리기 준비(scene.setupRenderer) → 정원 먼저 불러 화면 시작 → 나머지 공간은 뒤에서 → 전시물 → 사람 · 조작 · 서버.
import * as THREE from 'three';
import { dayAt, dateOf } from './days.js';
import { SPAWN, SPACE_NAME, POOL, move, heightAt, spaceAt, cameraClamp, pickNear, CAM_DIST } from './plan.js';
import { seatNear, sitPose, followY, camWant, liftCam, PITCH, GAZE, neighbors, doorAhead, SPACE_IDS } from './walk.js';
import { createAvatar, setRim, HEAD_TOP, SIT_DROP, EMOTE_SEC, GLOW } from './avatar.js';
import { createWalkers } from './walkers.js';
import { createControls } from './controls.js';
import { connect } from './net.js';
import { createSound } from './sound.js';
import { openVideo, closeVideo } from './yt.js';
import { makeShareImage } from './share.js';
import { dotTexture, contactShadowMaterial, contactShadowGeometry } from './gfx.js';
import * as ui from './ui.js';
import * as SC from './scene.js';
import { DEV, WS_URL, STATS_URL, FAST, Q } from './config.js';

const N = Math.max(2, dayAt(Date.now())); // 들어올 때의 한국 날짜
const isMobile = matchMedia('(pointer: coarse)').matches || window.innerWidth < 700;
const MUTE = Q.get('mute') === '1'; // 소리 없이(시험 · 원하는 사람)
const ORDER = ['garden', 'story', 'wall', 'room1000', 'lounge']; // 걷는 순서 = 불러오는 순서

let dev = localStorage.getItem('walk.dev');
if (!dev || !/^[a-z0-9]{16}$/.test(dev)) {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const r = crypto.getRandomValues(new Uint8Array(16));
  dev = Array.from(r, (v) => abc[v % abc.length]).join('');
  localStorage.setItem('walk.dev', dev);
}

// 먼저 쓰이는 상태(전시물 · 서버 답이 일찍 와도 쓸 수 있게)
let space = 'garden';
let total = NaN;
let myN = Number(localStorage.getItem('walk.n')) || 0;

ui.build();
ui.entryLoading(0.05);
const $ = (s) => document.querySelector(s);
const canvas = document.getElementById('scene');

// ── 그리기 준비 ───────────────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
SC.setupRenderer(renderer);
canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
const scene = new THREE.Scene();
scene.background = new THREE.Color('#e8e2d6');
const fovFor = () => (window.innerWidth < window.innerHeight ? 64 : 52); // 세로 화면은 옆이 좁아 조금 넓게
const camera = new THREE.PerspectiveCamera(fovFor(), window.innerWidth / window.innerHeight, 0.1, 220);
const camDist = DEV && Q.get('camdist') ? Number(Q.get('camdist')) : CAM_DIST;

// ── 공간: 정원 먼저, 나머지는 뒤에서 ────────────────────────────
const spaces = new Map(); // id → Group
try {
  spaces.set('garden', await SC.loadSpace('garden', scene));
} catch (e) {
  console.warn('[main] 정원을 못 불러옴, 그래도 시작', e); // scene.js 가 임시 상자로 대신하니 여기까진 거의 안 옴
}
let rig = SC.moodLights('garden', scene);
ui.entryLoading(0.6);
const restLoaded = (async () => {
  for (const id of ORDER.slice(1)) {
    try {
      const g = await SC.loadSpace(id, scene);
      g.visible = id === space || neighbors(space).includes(id);
      spaces.set(id, g);
    } catch (e) {
      console.warn(`[main] ${id} 공간을 못 불러옴`, e);
    }
  }
})();

// ── 전시물(exhibits.js): 없거나 늦으면 빈 채로 시작, 생기면 붙임 ──
const NO_EX = { pickables: [], update() {}, prefetch() {}, setStars() {}, myStar: () => null, cardFor: () => null, dispose() {} };
let ex = NO_EX;
let exMod = null; // exhibits.js 모듈(별 자리 계산 starPos 를 같이 씀)
const exRoot = new THREE.Group();
exRoot.name = 'exhibits';
scene.add(exRoot);
const exReady = import('./exhibits.js')
  .then((m) => {
    exMod = m;
    return m && m.buildExhibits ? m.buildExhibits(exRoot, { renderer, camera, scene }) : null;
  })
  .then((x) => {
    if (x) {
      ex = { ...NO_EX, ...x };
      // pickables 는 전시물 쪽에서 바뀔 수 있어 늘 그쪽 것을 봄
      Object.defineProperty(ex, 'pickables', { get: () => (Array.isArray(x.pickables) ? x.pickables : []) });
    }
    if (Number.isFinite(total)) ex.setStars(total);
    if (myN) setMyStar(myN);
    ex.prefetch(space);
    return !!x;
  })
  .catch((e) => {
    console.warn('[main] 전시물 없이 시작(exhibits.js)', e && e.message);
    return false;
  });
await Promise.race([exReady, new Promise((r) => setTimeout(r, 1500))]);

// ── 사람 · 조작 · 소리 ─────────────────────────────────────────
const avatar = createAvatar(0);
scene.add(avatar);
const walkers = createWalkers(scene);
const controls = createControls(canvas, $('#joy'), $('#joy .knob'));
const sound = createSound();
const glowTex = dotTexture(64);
const myGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: GLOW, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
myGlow.scale.setScalar(0.5);
scene.add(myGlow);
const myShadow = new THREE.Mesh(contactShadowGeometry(), contactShadowMaterial());
myShadow.renderOrder = 1;
scene.add(myShadow);

// ── 상태 ─────────────────────────────────────────────────────
let phase = 'entry';
const me = { x: SPAWN.x, z: SPAWN.z, a: SPAWN.a, y: heightAt(SPAWN.x, SPAWN.z), moving: false, sitting: false, sitY: 0, sitKind: null, emoteK: -1, emoteT: 9 };
let yaw = SPAWN.a;
let pitchOff = 0; // 끌어서 바꾼 시선(천천히 공간 기본값으로 돌아감)
let net = null;
let nearSlot = null;
let nearText = null;
let cardSlot = null;
let topWait = null;
let lastEmote = -Infinity;
let walkPhase = 0;
const sent = { x: 0, z: 0, a: 0, v: -1, t: 0 };
const SPEED = 2.6 * FAST; // m/s
const STRIDE = (Math.PI * 2) / 1.6; // 한 걸음 주기(두 발) = 1.6m
const r2 = (v) => Math.round(v * 100) / 100;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // 서버는 −π~π 밖을 잘라서 늘 이 안으로
const angLerp = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
let firstInitAt = 0; // 이 창이 처음 init 을 받은 때 = 서버가 '시작'을 적은 때
let lit = false;
// 서버 꼭대기 번호 규칙(1일 → N일)을 박물관에선 '관람한 시간'으로: 첫 연결까진 1일, 그 뒤 다시 붙을 땐 지난 시간 × 24일
const visitDay = () => (firstInitAt ? Math.min(N, 1 + ((performance.now() - firstInitAt) / 1000) * 24) : 1);
// 불빛은 서버 규칙상 첫 연결 뒤 (N − 1) / 16 × 0.9 초(1000일엔 56초)부터 — 그 전엔 버튼을 잠그고 '둘러보세요'
const LIGHT_WAIT = DEV && Q.has('lightwait') ? Number(Q.get('lightwait')) : ((N - 1) / 16) * 1000 * 0.9 + 1500;

// ── 서버에 내 자리 알리기: 걷기 시작 · 멈춤 · 걷는 중 1.5초마다(0.3초 안엔 다시 안 보냄) ──
function sendPos(now) {
  if (!net) return;
  const v = me.moving ? 1 : 0;
  const changed = v !== sent.v;
  const due = v && now - sent.t > 1500;
  const drift = !v && (Math.hypot(me.x - sent.x, me.z - sent.z) > 0.05 || Math.abs(me.a - sent.a) > 0.25);
  if (!(changed || due || drift) || now - sent.t < 300) return;
  net.send({ t: 'p', x: r2(me.x), z: r2(me.z), a: r2(wrap(me.a)), v });
  Object.assign(sent, { x: me.x, z: me.z, a: me.a, v, t: now });
}

// ── 행동: 인사 · 앉기(계단 · 벤치 · 소파, 없으면 바닥) · 박수 · 일어서기 ──
function emote(k) {
  const now = performance.now();
  if (now - lastEmote < 800) return;
  lastEmote = now;
  if (k === 1) {
    const p = sitPose(me, seatNear(me.x, me.z));
    Object.assign(me, { x: p.x, z: p.z, a: p.a, sitY: p.y, sitKind: p.kind, sitting: true, moving: false });
    yaw = p.a;
    avatar.userData.setSitting(p.kind);
    ui.setSitting(true);
    sent.t = 0;
    sendPos(now + 1000); // 앉은 자리부터(남의 화면에서 그 의자를 찾게)
  }
  if (k === 3) getUp();
  if (k === 0 || k === 2) {
    me.emoteK = k;
    me.emoteT = 0;
  }
  if (net) net.send({ t: 'e', k });
}

function getUp() {
  if (!me.sitting) return;
  const kind = me.sitKind;
  me.sitting = false;
  me.sitKind = null;
  avatar.userData.setSitting(null);
  ui.setSitting(false);
  // 벤치 · 소파는 앞으로 한 걸음 나와 섬(의자 속에 서지 않게)
  if (kind === 'bench' || kind === 'sofa') {
    for (let i = 0; i < 3; i++) Object.assign(me, move(me, Math.sin(me.a) * 0.18, Math.cos(me.a) * 0.18));
  }
}

let standTimer = null;
function standUp() {
  if (!me.sitting) return;
  getUp();
  // 서버는 행동을 0.8초에 하나만 받음 → 앉자마자 걸으면 남은 시간만큼 미뤄서 보냄(버려지지 않게)
  clearTimeout(standTimer);
  standTimer = setTimeout(() => {
    if (me.sitting || !net) return;
    lastEmote = performance.now();
    net.send({ t: 'e', k: 3 });
  }, Math.max(0, lastEmote + 850 - performance.now()));
}

// ── 전시물 보기 ─────────────────────────────────────────────────
// exhibits.cardFor 가 돌려준 것 → 카드 모양({tag, when, title, line|lines, img, credit, yt, color})
function toCard(c, p) {
  if (!c) return { title: (p && (p.label || p.title)) || '' };
  const img = c.img || c.photo || c.image || null;
  const src = typeof img === 'string' ? img : img && (img.src || img.file || img.big);
  return {
    tag: c.tag || c.scent || c.era || c.kicker || '',
    when: c.when || c.sub || c.date || '',
    title: c.title || c.name || '',
    line: c.line || c.text || c.body || '',
    lines: c.lines || null,
    img: src ? { src, alt: (img && img.alt) || c.caption || c.title || '' } : null,
    credit: c.credit || (img && img.credit) || '',
    yt: c.yt || c.video || null,
    color: c.color || null,
  };
}
const labelOf = (p) => {
  if (p.label) return p.label;
  const c = toCard(ex.cardFor(p), p);
  return c.title || c.tag || '전시';
};

function openSlot(p) {
  cardSlot = p;
  const c = toCard(ex.cardFor(p), p);
  ui.showCard(c);
  if (c.color) ui.scentWash(c.color);
}

function closeCard() {
  if (!cardSlot) return;
  cardSlot = null;
  closeVideo(ui.videoBox());
  sound.duck(false);
  ui.hideCard();
}

// ── 1000일 방: 내 불빛 켜기 ─────────────────────────────────────
function lightUp() {
  ui.lightMsg('');
  if (!net || net.status() !== 'open') {
    ui.lightMsg(ui.noText('busy'));
    ui.showSave();
    return;
  }
  ui.lightLock(true);
  net.send({ t: 'm', day: N, w: 0, sp: 4 });
  net.send({ t: 'top' });
  clearTimeout(topWait);
  topWait = setTimeout(() => {
    ui.lightLock(false);
    ui.lightMsg(ui.noText('busy'));
  }, 8000);
}

// 내 별: 응원봉에서 천장 별 자리로 빛 하나가 날아감
const flyer = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffe2b8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
flyer.scale.setScalar(0.7);
flyer.visible = false;
scene.add(flyer);
let fly = null;
function toVec(v) {
  return v && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z) ? new THREE.Vector3(v.x, v.y, v.z) : null;
}
function setMyStar(n) {
  try {
    return toVec(ex.myStar(n));
  } catch {
    return null;
  }
}
// 내 별 자리: 전시물과 같은 계산(돔은 scene.DOME 먼저) — 빛이 닿을 때 별이 반짝이게 미리 앎
function starTarget(n) {
  if (!exMod || typeof exMod.starPos !== 'function') return null;
  try {
    return toVec(exMod.starPos(n - 1, SC.DOME || exMod.DOME));
  } catch {
    return null;
  }
}
function lightMine(n) {
  const early = starTarget(n);
  const to = early || setMyStar(n); // 미리 못 구하면 별부터 켜고 날림
  if (!to) return Promise.resolve();
  return new Promise((resolve) => {
    const from = avatar.userData.lantern(new THREE.Vector3());
    const ctrl = from.clone().lerp(to, 0.5);
    ctrl.y = Math.max(from.y, to.y) + 1.5;
    fly = {
      from,
      to,
      ctrl,
      t: 0,
      resolve: () => {
        if (early) setMyStar(n); // 빛이 닿는 순간 내 별이 반짝
        resolve();
      },
    };
    flyer.visible = true;
  });
}

const bump = (n) => {
  if (!Number.isFinite(n)) return;
  total = Number.isFinite(total) ? Math.max(total, n) : n;
  ex.setStars(total);
  ui.setStarCount(total);
};

// 결과 그림: 1000일 방 문 쪽에서 받침 응원봉과 별 천장을 봄
function snapshot(w, h) {
  const prr = renderer.getPixelRatio();
  const size = renderer.getSize(new THREE.Vector2());
  const cam = new THREE.PerspectiveCamera(64, w / h, 0.1, 200);
  cam.position.set(0, 1.5, 19.2);
  cam.lookAt(0, 5.2, 30);
  const vis = new Map([...spaces].map(([id, g]) => [id, g.visible]));
  for (const [id, g] of spaces) g.visible = id === 'room1000' || id === 'garden';
  const meVis = [avatar.visible, myGlow.visible, myShadow.visible];
  avatar.visible = myGlow.visible = myShadow.visible = false; // 내 몸이 카메라 바로 앞을 가리지 않게(다른 관람객은 그대로)
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.render(scene, cam);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(renderer.domElement, 0, 0, w, h);
  renderer.setPixelRatio(prr);
  renderer.setSize(size.x, size.y, false);
  for (const [id, g] of spaces) g.visible = vis.get(id);
  [avatar.visible, myGlow.visible, myShadow.visible] = meVis;
  return c;
}

async function saveImage(copy = false) {
  const blob = await makeShareImage(snapshot(1000, 900), { n: myN || null, day: N, dateText: dateOf(N) });
  if (copy && window.ClipboardItem) {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
      ui.lightMsg('그림을 복사했어요. 글쓰기 칸에 붙여 넣으면 돼요.');
      return;
    } catch {
      /* 복사가 안 되면 저장 창으로 */
    }
  }
  ui.showShare(URL.createObjectURL(blob));
}

// ── 서버 ─────────────────────────────────────────────────────
const tupleInfo = (w) => ({ col: w[2], x: w[7] ?? 0, z: w[8] ?? 0, a: w[9] ?? 0, v: 0, s: w[10] ?? 0 });
function startNet() {
  net = connect({ url: WS_URL, dev, getState: () => ({ day: Math.floor(visitDay() * 100) / 100, w: 1, sp: 16, x: r2(me.x), z: r2(me.z), a: r2(wrap(me.a)) }) });
  net.on('init', (m) => {
    if (!firstInitAt) firstInitAt = performance.now();
    walkers.clear();
    for (const w of m.ws || []) if (w[0] !== m.me) walkers.set(w[0], tupleInfo(w));
    avatar.userData.setColor(m.col);
    bump(m.total);
    sent.v = -1; // 다시 붙으면 내 자리부터 다시 알림
    if (me.sitting) net.send({ t: 'e', k: 1 }); // 다시 붙으면 앉음이 풀려 있어 다시 알림
  });
  net.on('j', (m) => walkers.set(m.w[0], tupleInfo(m.w)));
  net.on('l', (m) => walkers.remove(m.id));
  net.on('p', (m) => walkers.set(m.id, m.v ? { x: m.x, z: m.z, a: m.a, v: 1, s: 0 } : { x: m.x, z: m.z, a: m.a, v: 0 }));
  net.on('e', (m) => walkers.emote(m.id, m.k));
  net.on('top', (m) => bump(m.n));
  net.on('cnt', (m) => bump(m.total));
  net.on('you', (m) => {
    clearTimeout(topWait);
    lit = true;
    myN = m.n;
    localStorage.setItem('walk.n', String(m.n));
    ui.lightResult(m.n, !!m.again);
    lightMine(m.n).then(() => bump(Math.max(m.total || 0, m.n)));
  });
  net.on('no', (m) => {
    clearTimeout(topWait);
    ui.lightLock(false);
    ui.lightMsg(ui.noText(m.why));
    ui.showSave();
  });
  net.on('close', () => walkers.clear());
}

function begin() {
  phase = 'visit';
  ui.hideEntry();
  ui.setSoundIcon(!MUTE && sound.isOn());
  if (!MUTE) sound.enable();
  const netDelay = DEV ? Number(Q.get('netdelay')) || 0 : 0; // 시험: 느린 첫 연결
  if (netDelay) setTimeout(startNet, netDelay);
  else startNet();
  ui.placeName(SPACE_NAME[space]);
  ui.hint(isMobile ? '왼쪽 아래를 끌어서 걸어요 · 화면을 끌면 둘러봐요' : 'WASD 로 걷고, 화면을 끌어 둘러봐요', 5000);
}

// ── 버튼 ─────────────────────────────────────────────────────
$('#near').addEventListener('click', () => nearSlot && openSlot(nearSlot));
$('#goBtn').addEventListener('click', closeCard);
$('#vidBtn').addEventListener('click', () => {
  const c = cardSlot && toCard(ex.cardFor(cardSlot), cardSlot);
  if (!c || !c.yt) return;
  openVideo(ui.videoBox(), c.yt);
  sound.duck(true);
  $('#vidBtn').hidden = true;
});
for (const b of document.querySelectorAll('#emotes button')) b.addEventListener('click', () => emote(Number(b.dataset.k)));
$('#snd').addEventListener('click', () => {
  if (MUTE) return;
  sound.setOn(!sound.isOn());
  if (sound.isOn()) sound.enable();
  ui.setSoundIcon(sound.isOn());
});
$('#lightBtn').addEventListener('click', lightUp);
$('#saveBtn').addEventListener('click', () => saveImage(false));
$('#copyBtn').addEventListener('click', () => saveImage(true));
$('#shareClose').addEventListener('click', ui.hideShare);
const pause = () => {
  me.moving = false;
  sendPos(performance.now() + 1000);
};
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') pause();
});
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.fov = fovFor();
  camera.updateProjectionMatrix();
});

// ── 들어오기 화면 · 미리보기(사진 찍기) 모드 ───────────────────────
const SHOTS = {
  garden: { x: SPAWN.x, z: SPAWN.z, a: SPAWN.a },
  story: { x: -17.5, z: -21, a: Math.PI + 0.75 }, // 첫 줄에서 서쪽 사진 묶음 벽 쪽
  wall: { x: 23.5, z: 0.5, a: Math.PI / 2 },
  room1000: { x: 0, z: 18.6, a: 0 },
  lounge: { x: -19.6, z: 9, a: -Math.PI / 2 },
};
const shot = DEV && Q.get('shot') && SHOTS[Q.get('shot')];
let camSnap = true; // 다음 프레임은 카메라를 바로 그 자리로
if (shot) {
  document.getElementById('entry').hidden = true;
  Object.assign(me, { x: shot.x, z: shot.z, a: shot.a, y: heightAt(shot.x, shot.z) });
  yaw = shot.a + (Q.get('yaw') ? Number(Q.get('yaw')) : 0);
  phase = 'shot';
} else {
  ui.entryLoading(null);
  ui.entryButtons([{ label: '관람 시작', main: true, onClick: begin }]);
  fetch(STATS_URL, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((s) => {
      ui.entryStats(s);
      if (s && Number.isFinite(s.total)) bump(s.total);
    })
    .catch(() => ui.entryStats(null));
}
if (DEV && Q.get('stars')) bump(Number(Q.get('stars')));

// ── 자동 걷기(시험용 개발 고리): 점을 차례로 따라 실제 걷기로 감 ─────────
let auto = null;
function autoInput(dt) {
  if (!auto || auto.done) return null;
  const pt = auto.pts[auto.i];
  const dx = pt[0] - me.x;
  const dz = pt[1] - me.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.35) {
    auto.i++;
    if (auto.i >= auto.pts.length) auto.done = true;
    return auto.done ? null : autoInput(dt);
  }
  auto.since += dt;
  if (auto.since > 2.5) {
    if (Math.hypot(me.x - auto.lx, me.z - auto.lz) < 0.2) {
      auto.done = true;
      auto.fail = `막힘 (${me.x.toFixed(2)}, ${me.z.toFixed(2)}) → (${pt[0]}, ${pt[1]})`;
      return null;
    }
    auto.since = 0;
    auto.lx = me.x;
    auto.lz = me.z;
  }
  yaw = Math.atan2(dx, dz);
  return { mx: 0, mz: Math.min(1, d / 0.6 + 0.2), run: false };
}

// ── 그리기 ───────────────────────────────────────────────────
let frames = 0;
let last = performance.now();
let frozen = false;
let clock = 0;
const camPos = new THREE.Vector3();
const lantern = new THREE.Vector3();
const _v = new THREE.Vector3();
const _bg = new THREE.Color();
const prefetched = new Set(['garden']);
let soundTick = 0;

function setSpace(sp) {
  space = sp;
  if (phase === 'visit') ui.placeName(SPACE_NAME[sp]);
  rig = SC.moodLights(sp, scene);
  const RIM_K = { garden: 0.22, story: 0.55, wall: 0.65, room1000: 0.8, lounge: 0.4 };
  const m = rig && rig.to;
  if (m) setRim(new THREE.Color(m.dir).getStyle(), RIM_K[sp] ?? 0.5, m.from, sp === 'room1000' ? 0.25 : 0.6);
  if (!prefetched.has(sp)) {
    prefetched.add(sp);
    ex.prefetch(sp);
  }
  ui.lightPanel(sp === 'room1000' && phase === 'visit', { total });
  if (sp === 'room1000') ui.hint(''); // 처음 안내가 남아 있으면 불빛 버튼과 겹치지 않게
  for (const [id, g] of spaces) g.visible = id === sp || neighbors(sp).includes(id);
}

setSpace(spaceAt(me.x, me.z) || 'garden');

function loop(now) {
  requestAnimationFrame(loop); // 먼저 예약 — 아래에서 오류가 나도 화면이 멈추지 않게
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (frozen) return;
  clock += dt;
  if (phase === 'visit') {
    const look = controls.look();
    yaw += look.dYaw;
    pitchOff = Math.min(0.7, Math.max(-0.55, pitchOff + look.dPitch));
    if (!look.dragging) pitchOff *= Math.exp(-dt * 0.5); // 손을 떼면 천천히 공간 기본 시선으로
    const inp = autoInput(dt) || controls.read();
    if (inp.mx || inp.mz) {
      standUp();
      const sp = SPEED * (inp.run ? 1.6 : 1) * dt;
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      const dx = (fx * inp.mz - Math.cos(yaw) * inp.mx) * sp;
      const dz = (fz * inp.mz + Math.sin(yaw) * inp.mx) * sp;
      // 한 번에 0.2m 씩 나눠 움직임(빠를 때 얇은 벽을 건너뛰지 않게)
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
      const x0 = me.x;
      const z0 = me.z;
      for (let i = 0; i < n; i++) Object.assign(me, move(me, dx / n, dz / n));
      const went = Math.hypot(me.x - x0, me.z - z0);
      me.moving = went > 1e-4;
      walkPhase += Math.min(14, (went / Math.max(dt, 1e-3)) * STRIDE) * dt; // 걸음 빠르기 = 실제로 간 빠르기
      if (Math.hypot(dx, dz) > 1e-5) me.a = angLerp(me.a, Math.atan2(dx, dz), Math.min(1, dt * 10));
      if (!look.dragging && !(auto && !auto.done) && inp.mz > 0.3) yaw = angLerp(yaw, me.a, Math.min(1, dt * 1.6)); // 앞으로 걸으면 카메라가 천천히 뒤로 붙음
    } else me.moving = false;
    sendPos(now);
    // 가까운 전시물
    const s = pickNear(ex.pickables, { x: me.x, z: me.z, a: yaw });
    if (s !== nearSlot) {
      nearSlot = s;
      nearText = s ? labelOf(s) : null;
    }
    if (cardSlot) {
      // 카드를 연 채 멀어지거나, 다른 전시물 앞에 서면 닫음(그 전시물 보기 버튼이 뜨게)
      const d = Math.hypot(me.x - cardSlot.x, me.z - cardSlot.z);
      if (d > 4.2 || (nearSlot && nearSlot !== cardSlot && d > 2.4)) closeCard();
    }
    ui.nearButton(!cardSlot && nearSlot ? nearText : null);
    // 공간이 바뀌면: 이름 · 빛 · 미리 받기 · 1000일 방 버튼
    const sp = spaceAt(me.x, me.z) || space;
    if (sp !== space) setSpace(sp);
    const ahead = doorAhead(me.x, me.z, space);
    if (ahead && !prefetched.has(ahead)) {
      prefetched.add(ahead);
      ex.prefetch(ahead);
    }
    if (space === 'room1000' && !lit) {
      const frac = firstInitAt ? Math.min(1, (now - firstInitAt) / LIGHT_WAIT) : 1;
      ui.lightWait(frac < 1 ? frac : null);
    }
  }
  // 몸: 바닥 높이(계단 · 비탈)는 부드럽게, 앉으면 앉는 면
  if (me.sitting) me.y = me.sitY;
  else me.y = camSnap ? heightAt(me.x, me.z) : followY(me.y, heightAt(me.x, me.z), dt);
  me.emoteT += dt;
  avatar.position.set(me.x, me.y, me.z);
  avatar.rotation.y = me.a;
  myShadow.position.set(me.x, heightAt(me.x, me.z) + 0.02, me.z);
  myShadow.rotation.y = me.a;
  avatar.userData.pose({ k: me.emoteK, t: me.emoteT, phase: walkPhase, walking: me.moving && !me.sitting });
  avatar.updateMatrixWorld();
  avatar.userData.lantern(lantern);
  myGlow.position.copy(lantern);
  // 카메라: 사람 뒤 · 위에서 조금 내려다봄, 벽 · 칸막이 앞에서 멈춤
  const pitch = Math.min(0.95, Math.max(-0.35, (PITCH[space] ?? 0.28) + pitchOff));
  const cw = camWant(me, me.y - (me.sitting ? SIT_DROP * 0.6 : 0), yaw, pitch, camDist, GAZE[space] || 0);
  const c0 = cameraClamp(cw.target, cw.want);
  const c = cameraClamp(cw.target, liftCam(cw.target, c0, camDist * Math.cos(pitch))); // 좁은 곳: 위로(천장 아래까지)
  if (camSnap) camPos.set(c.x, c.y, c.z);
  else camPos.lerp(_v.set(c.x, c.y, c.z), 1 - Math.exp(-dt * 7));
  camSnap = false;
  camera.position.copy(camPos);
  camera.lookAt(cw.look.x, cw.look.y, cw.look.z);
  // 날아가는 내 불빛
  if (fly) {
    fly.t = Math.min(1, fly.t + dt / 2.4);
    const e = fly.t * fly.t * (3 - 2 * fly.t);
    const a = fly.from.clone().lerp(fly.ctrl, e);
    flyer.position.copy(a.lerp(fly.ctrl.clone().lerp(fly.to, e), e));
    if (fly.t >= 1) {
      flyer.visible = false;
      const r = fly.resolve;
      fly = null;
      r();
    }
  }
  walkers.update(dt);
  SC.updateScene(dt, clock, camera);
  if (rig && rig.to && rig.to.bg != null) scene.background.lerp(_bg.set(rig.to.bg), 1 - Math.exp(-dt * 2.5));
  try {
    ex.update(dt, clock, { x: me.x, z: me.z, y: me.y, a: me.a, yaw, space });
  } catch (e) {
    if (frames % 120 === 0) console.warn('[exhibits.update]', e);
  }
  renderer.render(scene, camera);
  if (++soundTick % 20 === 0 && !MUTE) {
    // 정원 물소리: 물에 가까울수록(정원 밖에선 없음)
    const dx = Math.max(POOL.x0 - me.x, 0, me.x - POOL.x1);
    const dz = Math.max(POOL.z0 - me.z, 0, me.z - POOL.z1);
    const water = space === 'garden' ? Math.max(0.15, 1 - Math.hypot(dx, dz) / 16) : 0;
    sound.setScene({ space, walking: me.moving, water });
  }
  frames++;
}
requestAnimationFrame(loop);

if (DEV) {
  window.__walk = {
    ready: () => frames > 8,
    N: () => N,
    pos: () => ({ x: me.x, z: me.z, a: me.a }),
    y: () => me.y,
    space: () => space,
    placeShown: () => ui.placeShown(),
    placeText: () => document.querySelector('#place span').textContent,
    moving: () => me.moving,
    sitting: () => me.sitting,
    seat: () => ({ y: me.y, top: me.sitting ? me.sitY : null, kind: me.sitKind, a: me.a, legs: avatar.userData.legsShown(), head: me.y + avatar.userData.headLocalY(), standHead: heightAt(me.x, me.z) + HEAD_TOP }),
    othersCount: () => walkers.count(),
    othersPos: () => walkers.positions(),
    status: () => (net ? net.status() : 'none'),
    cardOpen: () => ui.cardOpen(),
    cardTitle: () => document.querySelector('#card h2').textContent,
    near: () => (nearSlot ? nearText : null),
    nearKind: () => (nearSlot ? nearSlot.kind : null),
    exhibits: () => ex !== NO_EX,
    picks: () => ex.pickables.map((p) => ({ kind: p.kind, space: p.space ?? spaceAt(p.x, p.z), x: p.x, z: p.z, a: p.a, id: p.id ?? null, pick: p.pick !== false && !!p.ref })),
    tp: (x, z, a) => {
      getUp();
      nearSlot = null; // 옮긴 자리에서 다시 고름(앞 자리 것이 남지 않게)
      nearText = null;
      me.x = x;
      me.z = z;
      if (a != null) {
        me.a = a;
        yaw = a;
      }
      pitchOff = 0;
      camSnap = true;
    },
    look: (y, p) => {
      yaw = y;
      if (p != null) pitchOff = p - (PITCH[space] ?? 0.28);
      camSnap = true;
    },
    go: (pts) => {
      auto = { pts, i: 0, done: false, fail: null, since: 0, lx: me.x, lz: me.z, seen: [space] };
    },
    goState: () => (auto ? { done: auto.done, fail: auto.fail, i: auto.i } : null),
    cam: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z }),
    loaded: () => [...spaces.keys()],
    allLoaded: () => restLoaded.then(() => [...spaces.keys()]),
    dropNet: () => net && net.drop(),
    freeze: (v) => {
      frozen = !!v;
    },
    frames: () => frames,
    emoting: () => (me.emoteK === 0 || me.emoteK === 2) && me.emoteT < EMOTE_SEC - 0.05,
    hands: () => avatar.userData.hands(),
    turn: (d) => {
      yaw += d; // 미리보기: 카메라만 돌려 앞모습 보기
    },
    stars: () => total,
    audio: () => sound.state(),
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
    photosReady: () => {
      try {
        return ex === NO_EX || !ex.ready || !!ex.ready();
      } catch {
        return true;
      }
    },
    spaceIds: () => SPACE_IDS.slice(),
    three: () => ({ scene, camera, avatar, renderer }), // 개발용: 장면 살펴보기
  };
}
