// 시작 파일 — 들어오기 → 빛의 정원부터 마음대로 걷기 → 전시물 보기 → 1000일 방에서 내 불빛 → 그림
// 순서: 그리기 준비(scene.setupRenderer) → 정원 먼저 불러 화면 시작 → 나머지 공간은 뒤에서 → 전시물 → 사람 · 조작 · 서버.
import * as THREE from 'three';
import { dayAt, dateOf } from './days.js';
import { SPAWN, SPACE_NAME, SEATS, move, heightAt, spaceAt, openAt, cameraClamp, pickNear, CAM_DIST } from './plan.js';
import { seatNear, sitPose, followY, camWant, liftCam, PITCH, GAZE, neighbors, doorAhead, SPACE_IDS, findPath, standSpot, seatFront, insideSpace, jumpY, JUMP } from './walk.js';
import { createAvatar, setRim, HEAD_TOP, SIT_DROP, EMOTE_SEC, GLOW, floorGlowMaterial, floorGlowGeometry, setFloorGlow, stepFloorGlow } from './avatar.js';
import { createWalkers } from './walkers.js';
import { createControls } from './controls.js';
import { connect } from './net.js';
import { createSound } from './sound.js';
import { openVideo, closeVideo } from './yt.js';
import { makeShareImage } from './share.js';
import { dotTexture, contactShadowMaterial, contactShadowGeometry, floorGlowTexture, createBloom } from './gfx.js';
import * as ui from './ui.js';
import * as SC from './scene.js';
import { DEV, WS_URL, STATS_URL, FAST, Q } from './config.js';

const N = Math.max(2, dayAt(Date.now())); // 들어올 때의 한국 날짜
const isMobile = matchMedia('(pointer: coarse)').matches || window.innerWidth < 700;
const MUTE = Q.get('mute') === '1'; // 소리 없이(시험 · 원하는 사람)
const ORDER = ['garden', 'story', 'wall', 'room1000', 'lounge']; // 걷는 순서 = 불러오는 순서
// 서버 부담 줄이기: 점프는 내 화면에선 늘 뛰고, 남에게 알리는 건 가까이(20m) 사람이 있을 때 3초에 한 번까지만
const JUMP_SEND_MS = 3000;
const JUMP_NEAR_M = 20;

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
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
} catch (e) {
  console.warn('[main] WebGL 2 없음', e && e.message);
}
if (!renderer) {
  ui.noWebGL(); // 이 기기에서는 3D 박물관을 열 수 없어요(로딩 띠는 멈춤)
  await new Promise(() => {}); // 여기서 멈춤(아무것도 그리지 않음)
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
SC.setupRenderer(renderer);
renderer.info.autoReset = false; // 블룸을 켜면 한 프레임에 여러 번 그림 → 프레임마다 직접 세기
canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
const scene = new THREE.Scene();
scene.background = new THREE.Color('#e8e2d6');
const fovFor = () => (window.innerWidth < window.innerHeight ? 64 : 52); // 세로 화면은 옆이 좁아 조금 넓게
const camera = new THREE.PerspectiveCamera(fovFor(), window.innerWidth / window.innerHeight, 0.1, 220);
const camDist = DEV && Q.get('camdist') ? Number(Q.get('camdist')) : CAM_DIST;

// ── 빛 번짐(블룸): 가볍게(?bloom=0 끔 · ?bloom=1 늘 켬 · 그 밖은 저절로) ──
// 휴대폰: 꺼진 채 시작 → 3초 뒤부터 2초 평균이 18ms(약 55fps) 이하일 때만 켬 → 33ms 넘는 구간이 한 번이면 끔(저전력 30fps 도)
// 컴퓨터: 켜진 채 시작 → 2초 평균이 45ms 넘는 구간이 두 번 이어지면 끔
const BLOOM_Q = DEV ? Q.get('bloom') : null;
const MOBILE_BLOOM = isMobile && BLOOM_Q !== '1';
const ON_MS = DEV && Q.get('bloomon') ? Number(Q.get('bloomon')) : 18;
const OFF_MS = DEV && Q.get('bloomoff') ? Number(Q.get('bloomoff')) : 33;
const BLOOM_DEF = { strength: 0.5, radius: 0.6, threshold: 1.2 };
const bloomVals = (sp) => (typeof SC.bloomFor === 'function' ? SC.bloomFor(sp) : SC.BLOOM && SC.BLOOM[sp]) || BLOOM_DEF;
let bloom = null;
let bloomOn = false;
let bloomWhy = BLOOM_Q === '0' ? 'off' : 'loading';
if (BLOOM_Q !== '0') {
  createBloom(renderer, scene, camera, { mobile: isMobile })
    .then((b) => {
      bloom = b;
      bloom.set(bloomVals(space));
      bloom.snap();
      if (bloomWhy === 'loading') {
        bloomOn = !MOBILE_BLOOM;
        bloomWhy = MOBILE_BLOOM ? 'wait' : 'on';
      }
    })
    .catch((e) => {
      console.warn('[main] 빛 번짐 없이(블룸)', e && e.message);
      bloomWhy = 'error';
    });
}
// 느리면 끔: 시작 3초 뒤부터 2초씩 재서 두 번 이어 평균이 한도(기본 45ms)보다 느리면
const SLOW_MS = DEV && Q.get('bloomslow') ? Number(Q.get('bloomslow')) : 45;
const perf = { t: 0, n: 0, sum: 0, bad: 0, fps: 0, fn: 0, ft: 0 };
function watchSpeed(realDt) {
  perf.fn++;
  perf.ft += realDt;
  if (perf.ft >= 1) {
    perf.fps = perf.fn / perf.ft;
    perf.fn = 0;
    perf.ft = 0;
  }
  perf.t += realDt;
  if (perf.t < 3 || !bloom || BLOOM_Q === '1' || bloomWhy === 'slow' || bloomWhy === 'off') return;
  perf.n++;
  perf.sum += realDt;
  if (perf.sum < 2) return;
  const avg = (perf.sum / perf.n) * 1000;
  perf.n = 0;
  perf.sum = 0;
  if (MOBILE_BLOOM) {
    if (bloomOn && avg > OFF_MS) {
      bloomOn = false;
      bloomWhy = 'slow';
    } else if (!bloomOn && avg <= ON_MS) {
      bloomOn = true;
      bloomWhy = 'on';
    }
    return;
  }
  if (!bloomOn) return;
  perf.bad = avg > SLOW_MS ? perf.bad + 1 : 0;
  if (perf.bad >= 2) {
    bloomOn = false;
    bloomWhy = 'slow';
  }
}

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
const myFloor = new THREE.Mesh(floorGlowGeometry(), floorGlowMaterial(floorGlowTexture())); // 응원봉이 바닥을 비춤(어두운 곳에서)
myFloor.renderOrder = 1;
scene.add(myFloor);
// 공간마다 바닥 빛 세기: 어두운 이야기 · 1000일 방 · 밤 정원에선 은은히, 밝은 정원에선 거의 안 보이게
const FLOOR_GLOW = { garden: 0.03, story: 0.36, wall: 0.14, room1000: 0.42, lounge: 0.08 };
const floorGlowFor = (sp) => (sp === 'garden' && SC.NIGHT ? 0.3 : FLOOR_GLOW[sp] ?? 0.15);

// ── 상태 ─────────────────────────────────────────────────────
let phase = 'entry';
const me = { x: SPAWN.x, z: SPAWN.z, a: SPAWN.a, y: heightAt(SPAWN.x, SPAWN.z), floorY: heightAt(SPAWN.x, SPAWN.z), moving: false, sitting: false, sitY: 0, sitKind: null, emoteK: -1, emoteT: 9, jumpT: -1, landT: 9, vx: 0, vz: 0 };
let yaw = SPAWN.a;
let pitchOff = 0; // 끌어서 바꾼 시선(천천히 공간 기본값으로 돌아감)
let zoomMul = 1; // 두 손가락 · 휠로 바꾼 카메라 거리 배율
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
function emote(k, seat) {
  if (k === 1 && me.jumpT >= 0) return false; // 공중에선 [앉기] 무시
  const now = performance.now();
  if (now - lastEmote < 800) return false;
  lastEmote = now;
  if (k === 1) {
    if (auto && !auto.done) {
      auto.done = true; // 톡 걷기 중 [앉기] → 걷기를 멈추고 그 자리 가까운 곳에 앉음
      auto.onArrive = null;
    }
    const p = sitPose(me, seat || seatNear(me.x, me.z));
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
  return true;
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

// 점프: 위로 0.55m 포물선 0.65초, 걷던 움직임은 이어 감. 공중에서 또 누르면 무시, 앉아 있으면 먼저 일어남(다음 누름에 점프)
function jump() {
  if (phase !== 'visit') return;
  if (me.sitting) {
    standUp();
    return;
  }
  if (me.jumpT >= 0) return;
  me.jumpT = 0;
  me.landT = 9;
  // 남에게 알림: 가까이 사람이 있고, 마지막 알림에서 3초 지났고, 서버의 행동 간격(0.8초)도 지났을 때만
  const now = performance.now();
  if (net && now - lastJumpSent >= JUMP_SEND_MS && now - lastEmote >= 800 && walkers.nearestDist(me.x, me.z) <= JUMP_NEAR_M) {
    lastJumpSent = now;
    lastEmote = now;
    net.send({ t: 'e', k: 4 });
  }
}
let lastJumpSent = -Infinity;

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

// 내 별: 응원봉 빛이 천천히 떠올라 천장 별이 됨 — 지나간 자리에 옅은 빛 꼬리, 닿으면 작게 반짝
const flyer = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color('#ffe6d2').multiplyScalar(1.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
flyer.scale.setScalar(0.62);
flyer.visible = false;
scene.add(flyer);
let fly = null;
const TRAIL = 30;
const trailPos = new Float32Array(TRAIL * 3);
const trailCol = new Float32Array(TRAIL * 3);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
const trail = new THREE.Points(trailGeo, new THREE.PointsMaterial({ size: 0.26, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
trail.frustumCulled = false;
trail.visible = false;
scene.add(trail);
const SPARK = 18;
const sparkPos = new Float32Array(SPARK * 3);
const sparkCol = new Float32Array(SPARK * 3);
const sparkVel = new Float32Array(SPARK * 3);
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkCol, 3));
const spark = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ size: 0.16, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
spark.frustumCulled = false;
spark.visible = false;
scene.add(spark);
let sparkT = -1;
const TRAIL_C = [1.5, 1.2, 1.05]; // 따뜻한 분홍빛 금색(1 보다 밝아 번짐에 잡힘)
function sparkle(at) {
  for (let i = 0; i < SPARK; i++) {
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    const sp = 0.35 + Math.random() * 0.6;
    sparkVel[i * 3] = r * Math.cos(th) * sp;
    sparkVel[i * 3 + 1] = u * sp;
    sparkVel[i * 3 + 2] = r * Math.sin(th) * sp;
    sparkPos[i * 3] = at.x;
    sparkPos[i * 3 + 1] = at.y;
    sparkPos[i * 3 + 2] = at.z;
  }
  sparkT = 0;
  spark.visible = true;
}
function stepTrail(dt) {
  if (fly) {
    for (let i = TRAIL - 1; i > 0; i--) for (let k = 0; k < 3; k++) trailPos[i * 3 + k] = trailPos[(i - 1) * 3 + k];
    trailPos[0] = flyer.position.x;
    trailPos[1] = flyer.position.y;
    trailPos[2] = flyer.position.z;
    for (let i = 0; i < TRAIL; i++) {
      const f = (1 - i / TRAIL) ** 1.6 * (i === 0 ? 0 : 1);
      for (let k = 0; k < 3; k++) trailCol[i * 3 + k] = TRAIL_C[k] * f * 0.55;
    }
    trail.visible = true;
  } else if (trail.visible) {
    let max = 0;
    const k = Math.exp(-dt * 2.6);
    for (let i = 0; i < TRAIL * 3; i++) max = Math.max(max, (trailCol[i] *= k));
    if (max < 0.01) trail.visible = false;
  }
  trailGeo.getAttribute('position').needsUpdate = true;
  trailGeo.getAttribute('color').needsUpdate = true;
  if (sparkT >= 0) {
    sparkT += dt;
    const fade = Math.max(0, 1 - sparkT / 1.4);
    for (let i = 0; i < SPARK; i++) {
      for (let k = 0; k < 3; k++) {
        sparkPos[i * 3 + k] += sparkVel[i * 3 + k] * dt;
        sparkVel[i * 3 + k] *= Math.exp(-dt * 1.8);
        sparkCol[i * 3 + k] = TRAIL_C[k] * fade * fade * (0.6 + 0.4 * Math.sin(sparkT * 18 + i));
      }
    }
    sparkGeo.getAttribute('position').needsUpdate = true;
    sparkGeo.getAttribute('color').needsUpdate = true;
    if (sparkT > 1.4) {
      sparkT = -1;
      spark.visible = false;
    }
  }
}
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
    // 먼저 손 위로 천천히 떠오르고(c1), 별 아래에서 부드럽게 닿음(c2)
    const c1 = from.clone().add(new THREE.Vector3(0, 2.2, 0));
    const c2 = to.clone().lerp(from, 0.18);
    c2.y = to.y - 1.2;
    for (let i = 0; i < TRAIL; i++) trailPos.set([from.x, from.y, from.z], i * 3);
    fly = {
      from,
      to,
      c1,
      c2,
      t: 0,
      resolve: () => {
        if (early) setMyStar(n); // 빛이 닿는 순간 내 별이 반짝
        sparkle(to);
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
  const meVis = [avatar.visible, myGlow.visible, myShadow.visible, myFloor.visible];
  avatar.visible = myGlow.visible = myShadow.visible = myFloor.visible = false; // 내 몸이 카메라 바로 앞을 가리지 않게(다른 관람객은 그대로)
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  if (bloom && bloomOn) bloom.renderWith(cam, w, h);
  else renderer.render(scene, cam);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(renderer.domElement, 0, 0, w, h);
  renderer.setPixelRatio(prr);
  renderer.setSize(size.x, size.y, false);
  if (bloom) bloom.setSize(size.x, size.y);
  for (const [id, g] of spaces) g.visible = vis.get(id);
  [avatar.visible, myGlow.visible, myShadow.visible, myFloor.visible] = meVis;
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
  if (shareUrl) URL.revokeObjectURL(shareUrl);
  shareUrl = URL.createObjectURL(blob);
  ui.showShare(shareUrl);
}
let shareUrl = null;

// ── 서버 ─────────────────────────────────────────────────────
const sentLog = []; // 시험용: 보낸 글 기록(개발 주소에서만)
const tupleInfo = (w) => ({ col: w[2], x: w[7] ?? 0, z: w[8] ?? 0, a: w[9] ?? 0, v: 0, s: w[10] ?? 0 });
let people = 0; // 지금 관람 중(서버 now, 같은 방 들어옴 · 나감으로 바로 고침)
function startNet() {
  net = connect({ url: WS_URL, dev, log: DEV ? sentLog : null, getState: () => ({ day: Math.floor(visitDay() * 100) / 100, w: 1, sp: 16, x: r2(me.x), z: r2(me.z), a: r2(wrap(me.a)) }) });
  net.on('init', (m) => {
    if (!firstInitAt) firstInitAt = performance.now();
    walkers.clear();
    for (const w of m.ws || []) if (w[0] !== m.me) walkers.set(w[0], tupleInfo(w));
    avatar.userData.setColor(m.col);
    bump(m.total);
    people = Math.max(1, Number(m.now) || 1, walkers.count() + 1); // 지금 관람 중(모든 방) — 플레이 화면 오른쪽 위
    ui.setPeople(people);
    sent.v = -1; // 다시 붙으면 내 자리부터 다시 알림
    if (me.sitting) net.send({ t: 'e', k: 1 }); // 다시 붙으면 앉음이 풀려 있어 다시 알림
  });
  net.on('j', (m) => {
    walkers.set(m.w[0], tupleInfo(m.w));
    ui.setPeople(++people);
  });
  net.on('l', (m) => {
    walkers.remove(m.id);
    people = Math.max(1, people - 1);
    ui.setPeople(people);
  });
  net.on('p', (m) => walkers.set(m.id, m.v ? { x: m.x, z: m.z, a: m.a, v: 1, s: 0 } : { x: m.x, z: m.z, a: m.a, v: 0 }));
  net.on('e', (m) => walkers.emote(m.id, m.k));
  net.on('top', (m) => bump(m.n));
  net.on('cnt', (m) => {
    bump(m.total);
    if (Number(m.now) >= 1) ui.setPeople((people = Number(m.now)));
  });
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
  net.on('close', () => {
    walkers.clear();
    ui.setPeople(null); // 끊긴 동안은 숨김(다시 붙으면 init 이 다시 보여 줌)
  });
}

function begin() {
  controls.drain();
  phase = 'visit';
  ui.hideEntry();
  ui.setSoundIcon(!MUTE && sound.isOn());
  if (!MUTE) sound.enable();
  const netDelay = DEV ? Number(Q.get('netdelay')) || 0 : 0; // 시험: 느린 첫 연결
  if (netDelay) setTimeout(startNet, netDelay);
  else startNet();
  ui.placeName(SPACE_NAME[space]);
  ui.hint(isMobile ? '왼쪽 아래에 엄지를 대고 밀면 걸어요 · 바닥을 톡 누르면 그 자리로 가요' : 'WASD 로 걷고 끌어서 둘러봐요 · 바닥을 누르면 그 자리로 가요', 6000);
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
for (const b of document.querySelectorAll('#emotes button')) b.addEventListener('click', () => (Number(b.dataset.k) === 4 ? jump() : emote(Number(b.dataset.k))));
// 컴퓨터: 스페이스바 = 점프(누르고 있어도 한 번)
window.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || phase !== 'visit') return;
  e.preventDefault();
  if (!e.repeat) jump();
});
$('#snd').addEventListener('click', () => {
  if (MUTE) return;
  sound.setOn(!sound.isOn());
  if (sound.isOn()) sound.enable();
  ui.setSoundIcon(sound.isOn());
});
$('#lightBtn').addEventListener('click', lightUp);
$('#saveBtn').addEventListener('click', () => saveImage(false));
$('#copyBtn').addEventListener('click', () => saveImage(true));
$('#shareClose').addEventListener('click', () => {
  ui.hideShare();
  if (shareUrl) {
    URL.revokeObjectURL(shareUrl); // 다 본 그림은 메모리에서 풀기
    shareUrl = null;
  }
});
for (const ev of ['contextmenu', 'gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'selectstart']) {
  document.addEventListener(ev, (e) => {
    if (ev === 'selectstart' && e.target.closest && e.target.closest('#share')) return; // 그림 창은 길게 눌러 저장
    if (ev === 'contextmenu' && e.target.closest && e.target.closest('#share img, #card .photo')) return;
    e.preventDefault();
  }, { passive: false });
}
// 두 손가락이 화면 어디(버튼 위 포함)에 닿아도 페이지 확대 · 스크롤은 안 됨(카드 글 스크롤은 그대로)
document.addEventListener('touchmove', (e) => {
  if (e.touches.length > 1 || !(e.target.closest && e.target.closest('#card'))) e.preventDefault();
}, { passive: false });
const pause = () => {
  me.moving = false;
  sendPos(performance.now() + 1000);
};
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    pause();
    sound.sleep();
  } else if (phase === 'visit' && !MUTE) sound.wake();
});
document.addEventListener('pointerdown', () => {
  if (phase === 'visit' && !MUTE) sound.wake(); // 아이폰에서 끊긴('interrupted') 소리를 누를 때 다시
}, { passive: true });
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  if (bloom) bloom.setSize(window.innerWidth, window.innerHeight);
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
  lounge: { x: -25, z: 2, a: -Math.PI / 2 }, // 안원잘부관: 입구 쪽에서 서벽 큰 화면 · 소파를 봄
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

// ── 자동 걷기: 톡 눌러 다니기 · 시험용 개발 고리 — 점을 차례로 따라 실제 걷기로 감 ─────────
let auto = null;
function finishAuto(ok) {
  if (!auto || auto.done) return;
  auto.done = true;
  if (!ok) return;
  const after = auto.onArrive;
  auto.onArrive = null;
  if (after) after();
}
function autoInput(dt) {
  if (!auto || auto.done) return null;
  const pt = auto.pts[auto.i];
  const dx = pt[0] - me.x;
  const dz = pt[1] - me.z;
  const d = Math.hypot(dx, dz);
  if (d < (auto.i === auto.pts.length - 1 ? 0.12 : 0.35)) {
    auto.i++;
    if (auto.i >= auto.pts.length) {
      finishAuto(true);
      return null;
    }
    return autoInput(dt);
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
  const last = auto.i === auto.pts.length - 1;
  return { wx: dx / d, wz: dz / d, speed: last ? Math.min(1, d / 0.8 + 0.25) : 1, maxGo: d };
}

// 걸어가기(길 찾기): 끝나면 onArrive. 바닥엔 잠깐 도착 표시
let sitRetry = null; // 0.8초 제한에 걸린 '다시 앉기' — 새 톡 · 조이스틱이면 지움
const clearSitRetry = () => {
  clearTimeout(sitRetry);
  sitRetry = null;
};
function walkTo(target, onArrive, showMark = true) {
  clearSitRetry();
  standUp();
  const path = findPath(me, target);
  if (!path) return false;
  auto = { pts: path.map((q) => [q.x, q.z]), i: 0, done: false, fail: null, since: 0, lx: me.x, lz: me.z, onArrive, user: true, target };
  if (showMark) markAt(path[path.length - 1]);
  return true;
}

// ── 톡: 화면 자리 → 전시물 · 앉는 자리 · 바닥(벽에 가린 것은 안 잡음) ──
const ray = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const WALLISH = new Set(['photo', 'lightbox', 'eraline', 'cell', 'screen']);
function rayBox(O, D, x0, x1, y0, y1, z0, z1) {
  let t0 = 0;
  let t1 = 1e9;
  for (const [o, d, a, b] of [[O.x, D.x, x0, x1], [O.y, D.y, y0, y1], [O.z, D.z, z0, z1]]) {
    if (Math.abs(d) < 1e-9) {
      if (o < a || o > b) return null;
      continue;
    }
    let ta = (a - o) / d;
    let tb = (b - o) / d;
    if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta);
    t1 = Math.min(t1, tb);
    if (t0 > t1) return null;
  }
  return t0;
}
function pickTap(cx, cy) {
  _ndc.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
  ray.setFromCamera(_ndc, camera);
  const O = ray.ray.origin;
  const D = ray.ray.direction;
  // 바닥까지 따라가기: 벽 · 칸막이에 막히면 거기서 멈춤
  let tFloor = null;
  let tBlock = 60;
  let prev = 0;
  for (let t = 0.3; t < 60; t += 0.08) {
    const x = O.x + D.x * t;
    const y = O.y + D.y * t;
    const z = O.z + D.z * t;
    if (!openAt(x, z)) {
      tBlock = t;
      break;
    }
    if (y <= heightAt(x, z)) {
      let lo = prev;
      let hi = t;
      for (let k = 0; k < 10; k++) {
        const m = (lo + hi) / 2;
        if (O.y + D.y * m <= heightAt(O.x + D.x * m, O.z + D.z * m)) hi = m;
        else lo = m;
      }
      tFloor = hi;
      break;
    }
    prev = t;
  }
  let best = tFloor != null ? { type: 'floor', t: tFloor, x: O.x + D.x * tFloor, z: O.z + D.z * tFloor } : null;
  const limit = Math.min(tBlock + 0.25, tFloor ?? 1e9);
  for (const p of ex.pickables) {
    if (!p || p.pick === false) continue;
    let t = null;
    if (WALLISH.has(p.kind) && p.w && p.h) {
      const nx = Math.sin(p.a);
      const nz = Math.cos(p.a);
      const den = D.x * nx + D.z * nz;
      if (den >= -1e-4) continue; // 등 돌린 면
      t = ((p.x - O.x) * nx + (p.z - O.z) * nz) / den;
      if (!(t > 0)) continue;
      const hx = O.x + D.x * t - p.x;
      const hy = O.y + D.y * t - (p.y ?? 1.6);
      const hz = O.z + D.z * t - p.z;
      const u = hx * Math.cos(p.a) - hz * Math.sin(p.a);
      if (Math.abs(u) > p.w / 2 + 0.08 || Math.abs(hy) > p.h / 2 + 0.08) continue;
    } else if (p.kind === 'plinth' || p.kind === 'pedestal') {
      const r = p.kind === 'plinth' ? 0.5 : 0.95;
      t = rayBox(O, D, p.x - r, p.x + r, 0, (p.y ?? 1) + 0.45, p.z - r, p.z + r);
    }
    if (t == null || t > limit) continue;
    if (!best || t < best.t) best = { type: 'exhibit', t, p };
  }
  for (const s of SEATS) {
    const hw = s.kind === 'step' ? 0.7 : 0.45;
    const t = rayBox(O, D, s.x - (s.kind === 'step' ? 0.45 : hw), s.x + (s.kind === 'step' ? 0.45 : hw), s.top - 0.5, s.top + 0.3, s.z - hw, s.z + hw);
    if (t == null || t > limit) continue;
    if (!best || t < best.t) best = { type: 'seat', t, s };
  }
  return best;
}
let lastTap = null; // 시험용: 마지막 톡이 무엇을 골랐나
let tapSeq = 0;
function onTap(cx, cy) {
  if (phase !== 'visit') return;
  clearSitRetry();
  const hit = pickTap(cx, cy);
  tapSeq++;
  lastTap = hit ? { seq: tapSeq, type: hit.type, x: hit.x ?? hit.p?.x ?? hit.s?.x, z: hit.z ?? hit.p?.z ?? hit.s?.z, kind: hit.p?.kind ?? hit.s?.kind ?? null, id: hit.p?.id ?? null } : { seq: tapSeq, type: 'none' };
  if (!hit) return;
  if (hit.type === 'exhibit') {
    const p = hit.p;
    const spot = standSpot(p);
    const face = () => {
      me.a = spot.a;
      if (!(controls.lastLook() > performance.now() - 2000)) yaw = spot.a;
      openSlot(p);
    };
    if (Math.hypot(me.x - spot.x, me.z - spot.z) < 0.6) face();
    else walkTo(spot, face);
  } else if (hit.type === 'seat') {
    const f = seatFront(hit.s);
    const sit = () => {
      me.a = f.a;
      const tryS = () => {
        sitRetry = null;
        if (!emote(1, hit.s)) sitRetry = setTimeout(tryS, 200); // 0.8초 제한에 걸리면 조금 뒤에
      };
      tryS();
    };
    if (Math.hypot(me.x - f.x, me.z - f.z) < 0.5) sit();
    else walkTo(f, sit);
  } else walkTo({ x: hit.x, z: hit.z });
}

// 바닥 도착 표시: 얇은 빛 고리가 잠깐 퍼졌다 사라짐
const mark = new THREE.Mesh(
  new THREE.RingGeometry(0.2, 0.27, 40).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: '#fff3dd', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
);
mark.renderOrder = 3;
mark.visible = false;
scene.add(mark);
let markT = -1;
function markAt(q) {
  mark.position.set(q.x, heightAt(q.x, q.z) + 0.03, q.z);
  mark.visible = true;
  markT = 0;
}

// ── 그리기 ───────────────────────────────────────────────────
let frames = 0;
let last = performance.now();
let frozen = false;
let clock = 0;
const camPos = new THREE.Vector3();
const lantern = new THREE.Vector3();
const nearQ = { x: 0, z: 0, a: 0 }; // 매 프레임 같은 객체를 씀
const exMe = { x: 0, z: 0, y: 0, a: 0, yaw: 0, space: 'garden' };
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
  if (m) {
    // 공간 빛 색: 예전엔 16진수, 지금은 선형 [r, g, b] — 둘 다 받음
    const c = Array.isArray(m.dir) ? new THREE.Color().setRGB(m.dir[0], m.dir[1], m.dir[2]) : new THREE.Color(m.dir);
    const night = sp === 'garden' && SC.NIGHT;
    setRim(c.getStyle(), night ? 0.7 : RIM_K[sp] ?? 0.5, m.from, sp === 'room1000' ? 0.25 : 0.6);
  }
  if (!prefetched.has(sp)) {
    prefetched.add(sp);
    ex.prefetch(sp);
  }
  ui.lightPanel(sp === 'room1000' && phase === 'visit', { total });
  if (sp === 'room1000') ui.hint(''); // 처음 안내가 남아 있으면 불빛 버튼과 겹치지 않게
  for (const [id, g] of spaces) g.visible = id === sp || neighbors(sp).includes(id);
  if (bloom) bloom.set(bloomVals(sp));
  setFloorGlow(floorGlowFor(sp));
}

setSpace(spaceAt(me.x, me.z) || 'garden');

function loop(now) {
  requestAnimationFrame(loop); // 먼저 예약 — 아래에서 오류가 나도 화면이 멈추지 않게
  const realDt = (now - last) / 1000;
  const dt = Math.min(0.1, realDt);
  last = now;
  if (!frozen) watchSpeed(Math.min(1, realDt));
  if (frozen) return;
  clock += dt;
  if (phase !== 'visit') controls.drain(); // 들어오기 화면에서 만진 것이 시작 뒤에 한꺼번에 적용되지 않게
  if (phase === 'visit') {
    const look = controls.look(dt);
    yaw += look.dYaw;
    pitchOff = Math.min(0.7, Math.max(-0.55, pitchOff + look.dPitch));
    if (!look.dragging) pitchOff *= Math.exp(-dt * 0.5); // 손을 떼면 천천히 공간 기본 시선으로
    zoomMul = Math.min(1.5, Math.max(0.5, zoomMul * look.zoom)); // 두 손가락 · 휠: 가까이/멀리
    const hand = controls.read();
    const poked = controls.poked();
    if (poked || controls.joyOn() || hand.speed > 0) {
      clearSitRetry();
      if (auto && !auto.done) {
        auto.done = true; // 걷는 중 조이스틱 · 키를 만지면 멈춤(톡 걷기보다 먼저 봄)
        auto.onArrive = null;
      }
    }
    const tapAt = controls.tap();
    if (tapAt) onTap(tapAt.x, tapAt.y);
    let wx = 0;
    let wz = 0;
    let speed = 0;
    let maxGo = Infinity;
    const ai = autoInput(dt);
    if (ai) ({ wx, wz, speed, maxGo } = ai);
    else if (hand.speed > 0) {
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      wx = fx * hand.mz - Math.cos(yaw) * hand.mx;
      wz = fz * hand.mz + Math.sin(yaw) * hand.mx;
      speed = hand.speed;
    }
    if (speed <= 0 && me.jumpT >= 0 && Math.hypot(me.vx, me.vz) > 0.05) {
      // 공중에선 뛰어오를 때의 움직임을 그대로 이어 감
      const v = Math.hypot(me.vx, me.vz);
      wx = me.vx / v;
      wz = me.vz / v;
      speed = v / SPEED;
    }
    if (speed > 0) {
      standUp();
      const step = Math.min(SPEED * speed * dt, maxGo);
      const dx = wx * step;
      const dz = wz * step;
      // 한 번에 0.2m 씩 나눠 움직임(빠를 때 얇은 벽을 건너뛰지 않게). 막히면 조금 비튼 쪽으로 미끄러져 둥근 받침 · 의자를 돌아감
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
      const x0 = me.x;
      const z0 = me.z;
      for (let i = 0; i < n; i++) {
        const sx = dx / n;
        const sz = dz / n;
        const want = Math.hypot(sx, sz);
        let q = move(me, sx, sz);
        if (Math.hypot(q.x - me.x, q.z - me.z) < want * 0.5) {
          for (const r of [0.45, -0.45, 0.9, -0.9]) {
            const c = Math.cos(r);
            const sn = Math.sin(r);
            const q2 = move(me, sx * c - sz * sn, sx * sn + sz * c);
            if (Math.hypot(q2.x - me.x, q2.z - me.z) > want * 0.6) {
              q = q2;
              break;
            }
          }
        }
        Object.assign(me, q);
      }
      const went = Math.hypot(me.x - x0, me.z - z0);
      me.moving = went > 1e-4;
      if (me.jumpT < 0) {
        me.vx = (me.x - x0) / Math.max(dt, 1e-3); // 뛰어오를 때 이어 갈 움직임
        me.vz = (me.z - z0) / Math.max(dt, 1e-3);
      }
      walkPhase += Math.min(14, (went / Math.max(dt, 1e-3)) * STRIDE) * dt; // 걸음 빠르기 = 실제로 간 빠르기
      if (Math.hypot(dx, dz) > 1e-5) me.a = angLerp(me.a, Math.atan2(dx, dz), Math.min(1, dt * 10));
      // 카메라가 천천히 내 뒤로: 손으로 돌린 뒤 2초는 기다림, 손으로 걸을 땐 앞으로 갈 때만(뒤 · 옆걸음에 빙빙 돌지 않게)
      const forward = ai ? true : hand.mz > 0.3;
      if (!look.dragging && forward && performance.now() - controls.lastLook() > 2000) yaw = angLerp(yaw, me.a, Math.min(1, dt * 1.4));
    } else {
      me.moving = false;
      if (me.jumpT < 0) me.vx = me.vz = 0;
    }
    sendPos(now);
    // 가까운 전시물
    nearQ.x = me.x;
    nearQ.z = me.z;
    nearQ.a = yaw;
    const s = pickNear(ex.pickables, nearQ);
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
    if (sp !== space && insideSpace(sp, me.x, me.z, 0.6)) setSpace(sp); // 문 가운데에서 깜빡이지 않게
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
  // 몸: 바닥 높이(계단 · 비탈)는 부드럽게, 앉으면 앉는 면, 점프는 그 위에 포물선(착지는 그 자리 바닥 높이)
  if (me.sitting) me.floorY = me.sitY;
  else me.floorY = camSnap ? heightAt(me.x, me.z) : followY(me.floorY, heightAt(me.x, me.z), dt);
  let jy = 0;
  if (me.jumpT >= 0) {
    me.jumpT += dt;
    if (me.jumpT >= JUMP.dur) {
      me.jumpT = -1;
      me.landT = 0;
    } else jy = jumpY(me.jumpT);
  } else if (me.landT < 9) me.landT += dt;
  me.y = me.floorY + jy;
  me.emoteT += dt;
  avatar.position.set(me.x, me.y, me.z);
  avatar.rotation.y = me.a;
  myShadow.position.set(me.x, heightAt(me.x, me.z) + 0.02, me.z);
  myShadow.rotation.y = me.a;
  stepFloorGlow(dt);
  avatar.userData.pose({
    k: me.emoteK, t: me.emoteT, phase: walkPhase, walking: me.moving && !me.sitting && !jy,
    air: me.jumpT >= 0 ? me.jumpT / JUMP.dur : -1, land: me.landT < 0.2 ? me.landT / 0.2 : -1,
  });
  avatar.updateMatrixWorld();
  avatar.userData.lantern(lantern);
  myGlow.position.copy(lantern);
  myFloor.position.set(lantern.x, heightAt(lantern.x, lantern.z) + 0.03, lantern.z);
  // 카메라: 사람 뒤 · 위에서 조금 내려다봄, 벽 · 칸막이 앞에서 멈춤
  const pitch = Math.min(0.95, Math.max(-0.35, (PITCH[space] ?? 0.28) + pitchOff));
  const dist = camDist * zoomMul;
  const cw = camWant(me, me.floorY + jy * 0.35 - (me.sitting ? SIT_DROP * 0.6 : 0), yaw, pitch, dist, GAZE[space] || 0); // 점프엔 카메라가 조금만 따라 오르내림
  const c0 = cameraClamp(cw.target, cw.want);
  const c = cameraClamp(cw.target, liftCam(cw.target, c0, dist * Math.cos(pitch))); // 좁은 곳: 위로(천장 아래까지)
  if (camSnap) camPos.set(c.x, c.y, c.z);
  else camPos.lerp(_v.set(c.x, c.y, c.z), 1 - Math.exp(-dt * 7));
  camSnap = false;
  camera.position.copy(camPos);
  camera.lookAt(cw.look.x, cw.look.y, cw.look.z);
  // 날아가는 내 불빛: 3.6초에 걸쳐 천천히 떠오름(살짝 흔들리며), 꼬리와 반짝
  if (fly) {
    fly.t = Math.min(1, fly.t + dt / 3.6);
    const e = fly.t < 0.5 ? 4 * fly.t ** 3 : 1 - (-2 * fly.t + 2) ** 3 / 2;
    const u = 1 - e;
    const P = (k) => u * u * u * fly.from[k] + 3 * u * u * e * fly.c1[k] + 3 * u * e * e * fly.c2[k] + e * e * e * fly.to[k];
    const sway = Math.sin(fly.t * 11) * 0.07 * (1 - e);
    flyer.position.set(P('x') + sway, P('y'), P('z') + sway * 0.6);
    flyer.scale.setScalar(0.5 + 0.12 * Math.sin(fly.t * 30));
    if (fly.t >= 1) {
      flyer.visible = false;
      const r = fly.resolve;
      fly = null;
      r();
    }
  }
  stepTrail(dt);
  if (markT >= 0) {
    markT += dt;
    const k = Math.min(1, markT / 0.25);
    mark.scale.setScalar(0.6 + 0.5 * k);
    mark.material.opacity = 0.85 * k * Math.max(0, 1 - Math.max(0, markT - 0.9) / 0.7);
    if (markT > 1.6 || (auto && auto.done && markT > 0.5)) {
      markT = -1;
      mark.visible = false;
    }
  }
  walkers.update(dt);
  SC.updateScene(dt, clock, camera);
  if (rig && rig.to && rig.to.bg != null) scene.background.lerp(_bg.set(rig.to.bg), 1 - Math.exp(-dt * 2.5));
  try {
    Object.assign(exMe, { x: me.x, z: me.z, y: me.y, a: me.a, yaw, space });
    ex.update(dt, clock, exMe);
  } catch (e) {
    if (frames % 120 === 0) console.warn('[exhibits.update]', e);
  }
  renderer.info.reset();
  if (bloom && bloomOn) {
    bloom.update(dt);
    bloom.render();
  } else renderer.render(scene, camera);
  if (++soundTick % 20 === 0 && !MUTE) {
    // 정원: 잔잔한 바람 · 아주 가끔 풍경 소리(물은 12-21 없앰), 정원 밖에선 음악만
    sound.setScene({ space, walking: me.moving, garden: space === 'garden' ? 1 : 0 });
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
    picks: () => ex.pickables.map((p) => ({ kind: p.kind, space: p.space ?? spaceAt(p.x, p.z), x: p.x, z: p.z, y: p.y ?? 1.5, a: p.a, id: p.id ?? null, pick: p.pick !== false && !!p.ref })),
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
    walkTo: (x, z) => walkTo({ x, z }),
    goState: () => (auto ? { done: auto.done, fail: auto.fail, i: auto.i, n: auto.pts.length, user: !!auto.user, target: auto.target || null } : null),
    lastTap: () => lastTap,
    markShown: () => mark.visible,
    yaw: () => yaw,
    zoom: () => zoomMul,
    camDist: () => Math.hypot(camera.position.x - me.x, camera.position.z - me.z),
    project: (x, y, z) => {
      const v = new THREE.Vector3(x, y, z).project(camera);
      return { x: ((v.x + 1) / 2) * window.innerWidth, y: ((1 - v.y) / 2) * window.innerHeight, front: v.z < 1 };
    },
    cam: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z }),
    loaded: () => [...spaces.keys()],
    allLoaded: () => restLoaded.then(() => [...spaces.keys()]),
    dropNet: () => net && net.drop(),
    freeze: (v) => {
      frozen = !!v;
    },
    frames: () => frames,
    emoting: () => (me.emoteK === 0 || me.emoteK === 2) && me.emoteT < EMOTE_SEC - 0.05,
    jumpH: () => me.y - me.floorY,
    sent: () => sentLog.slice(),
    jumping: () => me.jumpT >= 0,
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
    bloom: () => ({ on: !!(bloom && bloomOn), why: bloomWhy, ...(bloom ? bloom.values() : {}) }),
    fps: () => perf.fps,
    floorGlow: () => floorGlowMaterial().opacity,
    night: () => !!SC.NIGHT,
    flying: () => !!fly || trail.visible || spark.visible,
    three: () => ({ scene, camera, avatar, renderer }), // 개발용: 장면 살펴보기
  };
}
