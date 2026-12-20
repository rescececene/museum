// 시작 파일 — 들어오기 → 걷기(장면에서 멈춤) → 전망대 → 그림
import { makeTrail } from './trail.js';
import { dayAt, dateOf } from './days.js';
import { WALK_SPEED, FAST_SPEED, posAt, nextStop } from './walkmodel.js';
import { createWorld } from './world.js';
import { createWalkers } from './walkers.js';
import { createValley } from './valley.js';
import { connect } from './net.js';
import { createSound } from './sound.js';
import { openVideo, closeVideo } from './yt.js';
import { makeShareImage } from './share.js';
import * as ui from './ui.js';
import { DEV, WS_URL, STATS_URL, FAST, AUTO, Q } from './config.js';
import * as C from './content.js';

// 오늘 = 들어올 때의 한국 날짜(걷는 중에 자정이 지나도 길 길이는 그대로)
const N = Math.max(2, dayAt(Date.now()));
const trail = makeTrail(N);
const isMobile = matchMedia('(pointer: coarse)').matches || window.innerWidth < 700;
const sceneOf = new Map(C.SCENES.map((s) => [s.day, s]));
const stops = C.SCENES.map((s) => s.day).filter((d) => d > 1 && d < N);
const eraAt = (day) => {
  let e = C.ERAS[0];
  for (const x of C.ERAS) if (x.start <= day) e = x;
  return e;
};

let dev = localStorage.getItem('walk.dev');
if (!dev || !/^[a-z0-9]{16}$/.test(dev)) {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const r = crypto.getRandomValues(new Uint8Array(16));
  dev = Array.from(r, (v) => abc[v % abc.length]).join('');
  localStorage.setItem('walk.dev', dev);
}

ui.build();
const canvas = document.getElementById('scene');
const world = await createWorld({ canvas, trail, eras: C.ERAS, scenes: C.SCENES, isMobile });
const walkers = createWalkers(world.scene, trail, document.getElementById('labels'));
const valley = createValley(world.scene, trail, world.renderer.getPixelRatio());
const sound = createSound();
if (DEV && Q.get('mute') === '1') sound.setOn(false); // 시험: 어떤 브라우저든 소리 없이(웹킷은 끄는 옵션이 없음)

// ── 상태 ─────────────────────────────────────────────────────
let phase = 'entry';
let me = { day0: 1, t0: performance.now(), w: 0, sp: WALK_SPEED };
let entryDay = 1;
let auto = AUTO;
let fast = false;
let holding = false;
let segment = false; // [계속 걷기]: 다음 장면까지 저절로
let cardDay = null;
let cardTimer = null;
let total = NaN;
let myN = Number(localStorage.getItem('walk.n')) || 0;
let srvOffset = 0;
let net = null;
let topWait = null;
const shown = [];

const nominal = () => (fast ? FAST_SPEED : WALK_SPEED);
const speed = () => nominal() * FAST;
const myDay = (t = performance.now()) => (phase === 'entry' ? entryDay : posAt(me, t, stops, N));
const r2 = (v) => Math.round(v * 100) / 100;

function sendM() {
  if (net) net.send({ t: 'm', day: r2(me.day0), w: me.w, sp: nominal() });
}

function setWalking(on) {
  const t = performance.now();
  const d = myDay(t);
  if (on && d >= N) return;
  if (!!me.w === on && me.sp === speed()) return;
  me = { day0: d, t0: t, w: on ? 1 : 0, sp: speed() };
  sendM();
  sound.setScene({ walking: on });
  if (!on) localStorage.setItem('walk.last', String(Math.floor(d)));
}

function setAuto(v) {
  auto = v;
  ui.setToggle('#autoBtn', v);
  if (v && phase === 'walk' && cardDay === null) setWalking(true);
  if (v && cardDay !== null) armCardTimer();
  if (!v && !holding && !segment) setWalking(false);
}

function setFast(v) {
  fast = v;
  ui.setToggle('#fastBtn', v);
  if (me.w) {
    me = { day0: myDay(), t0: performance.now(), w: 1, sp: speed() };
    sendM();
  }
}

// ── 장면 카드 ─────────────────────────────────────────────────
function armCardTimer() {
  clearTimeout(cardTimer);
  cardTimer = setTimeout(() => {
    if (cardDay !== null && ui.videoBox().hidden) continueWalk();
  }, 7000 / FAST);
}

function openCard(day) {
  const s = sceneOf.get(day);
  if (!s) return;
  cardDay = day;
  shown.push(s.title);
  const era = eraAt(day);
  ui.scentWash(era.look); // 그 시절 향이 화면에 번짐
  ui.showCard({ scene: s, era, day });
  if (auto) armCardTimer();
}

function closeCard() {
  if (cardDay === null) return;
  cardDay = null;
  clearTimeout(cardTimer);
  closeVideo(ui.videoBox());
  sound.duck(false);
  ui.hideCard();
  if (phase === 'walk') ui.showCtrl(true);
}

function continueWalk() {
  closeCard();
  segment = true;
  setWalking(true);
}

function arrive(day) {
  me = { day0: day, t0: performance.now(), w: 0, sp: speed() };
  segment = false;
  sendM();
  sound.setScene({ walking: false });
  localStorage.setItem('walk.last', String(Math.floor(day)));
  if (day >= N) toSummit();
  else openCard(day);
}

// ── 전망대 ───────────────────────────────────────────────────
function toSummit() {
  phase = 'summit';
  holding = false;
  world.setPhase('summit');
  ui.showSummit({ N, total, next: C.NEXT });
  if (myN) {
    valley.setMine(myN);
    world.lookToward(valley.minePos());
  }
}

// 답(you/no)이 오거나 8초가 지날 때까지 버튼을 잠금 — 연타하면 1초 8개 제한에 끊겨 번호 답을 잃음
function lightUp() {
  ui.summitMsg('');
  if (!net || net.status() !== 'open') {
    ui.summitMsg(ui.noText('busy'));
    return;
  }
  ui.lightLock(true);
  net.send({ t: 'm', day: N, w: 0, sp: nominal() });
  net.send({ t: 'top' });
  clearTimeout(topWait);
  topWait = setTimeout(() => {
    ui.lightLock(false);
    ui.summitMsg(ui.noText('busy'));
  }, 8000);
}

async function saveImage(copy = false) {
  const snap = world.snapshot(1000, 900, valley.minePos());
  const blob = await makeShareImage(snap, { n: myN || null, day: N, dateText: dateOf(N) });
  if (copy && window.ClipboardItem) {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
      ui.summitMsg('그림을 복사했어요. 글쓰기 칸에 붙여 넣으면 돼요.');
      return;
    } catch {
      /* 복사가 안 되면 저장 창으로 */
    }
  }
  ui.showShare(URL.createObjectURL(blob));
}

// ── 서버 ─────────────────────────────────────────────────────
function startNet() {
  net = connect({ url: WS_URL, dev, getState: () => ({ day: r2(myDay()), w: me.w, sp: nominal() }) });
  net.on('init', (m) => {
    srvOffset = m.srv - Date.now();
    walkers.clear();
    for (const w of m.ws || []) {
      if (w[0] === m.me) continue;
      walkers.set(w[0], { name: w[1], col: w[2], day0: w[3], t0: w[4], w: w[5], sp: w[6] });
    }
    world.myColor(m.col);
    if (Number.isFinite(m.total)) {
      total = Number.isFinite(total) ? Math.max(total, m.total) : m.total;
      valley.setTotal(total);
      if (phase === 'summit') ui.setSummitCount(total);
    }
    ui.setTogether(walkers.count() + 1);
  });
  net.on('j', (m) => {
    const w = m.w;
    walkers.set(w[0], { name: w[1], col: w[2], day0: w[3], t0: w[4], w: w[5], sp: w[6] });
    ui.setTogether(walkers.count() + 1);
  });
  net.on('l', (m) => {
    walkers.remove(m.id);
    ui.setTogether(walkers.count() + 1);
  });
  net.on('m', (m) => walkers.set(m.id, { day0: m.day, t0: m.t0, w: m.w, sp: m.sp }));
  const bump = (n) => {
    if (!Number.isFinite(n)) return;
    total = Number.isFinite(total) ? Math.max(total, n) : n;
    valley.setTotal(total);
    if (phase === 'summit') ui.setSummitCount(total);
  };
  net.on('top', (m) => bump(m.n));
  net.on('cnt', (m) => bump(m.total));
  net.on('you', (m) => {
    clearTimeout(topWait);
    myN = m.n;
    localStorage.setItem('walk.n', String(m.n));
    ui.summitResult(m.n, !!m.again);
    valley.lightMine(m.n, world.lanternPos()).then(() => bump(m.total));
    world.lookToward(valley.minePos()); // 내 불빛이 떨어지는 쪽으로 돌아섬
  });
  net.on('no', (m) => {
    clearTimeout(topWait);
    ui.lightLock(false);
    ui.summitMsg(ui.noText(m.why));
  });
  net.on('close', () => {
    walkers.clear();
    ui.setTogether(1);
  });
}

let started = false; // [산책 시작]을 누른 뒤(사진 찍기 모드에선 false)
function begin(fromDay) {
  started = true;
  entryDay = fromDay;
  me = { day0: fromDay, t0: performance.now(), w: 0, sp: speed() };
  phase = 'walk';
  world.setPhase('walk');
  ui.hideEntry();
  ui.setSoundIcon(sound.isOn());
  sound.enable();
  startNet();
  if (fromDay >= N) {
    arrive(N);
    return;
  }
  ui.showCtrl(true);
  if (fromDay === 1 && sceneOf.has(1)) openCard(1);
  if (auto && cardDay === null) setWalking(true);
}

// ── 손 · 버튼 ───────────────────────────────────────────────
canvas.addEventListener('pointerdown', () => {
  if (phase === 'summit') {
    ui.summitPanel(true);
    return;
  }
  if (phase !== 'walk') return;
  holding = true;
  if (cardDay !== null) closeCard();
  setWalking(true);
});
const release = () => {
  if (!holding) return;
  holding = false;
  if (!auto && !segment) setWalking(false);
};
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('pointerleave', release);
// 앱 전환 · 창 바꿈: 멈추고, 카드의 '저절로 계속'도 취소(돌아와서 한 번 눌러야 다시 걸음)
const pause = () => {
  holding = false;
  segment = false;
  clearTimeout(cardTimer);
  if (me.w) setWalking(false);
};
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') pause();
});
// 들어오기 화면에서 나갈 땐 쓰지 않음(쓰면 '이어서 걷기' 기록이 1로 지워짐)
window.addEventListener('pagehide', () => {
  if (phase !== 'entry') localStorage.setItem('walk.last', String(Math.floor(myDay())));
});

document.getElementById('goBtn').addEventListener('click', continueWalk);
document.getElementById('vidBtn').addEventListener('click', () => {
  const s = sceneOf.get(cardDay);
  if (!s || !s.yt) return;
  clearTimeout(cardTimer);
  openVideo(ui.videoBox(), s.yt);
  sound.duck(true);
  document.getElementById('vidBtn').hidden = true;
});
document.getElementById('autoBtn').addEventListener('click', () => setAuto(!auto));
document.getElementById('fastBtn').addEventListener('click', () => setFast(!fast));
document.getElementById('snd').addEventListener('click', () => {
  sound.setOn(!sound.isOn());
  ui.setSoundIcon(sound.isOn());
});
document.getElementById('lightBtn').addEventListener('click', lightUp);
document.getElementById('saveBtn').addEventListener('click', () => saveImage(false));
document.getElementById('copyBtn').addEventListener('click', () => saveImage(true));
document.getElementById('stayBtn').addEventListener('click', () => ui.summitPanel(false));
document.getElementById('shareClose').addEventListener('click', ui.hideShare);

// ── 들어오기 화면 ─────────────────────────────────────────────
const shot = DEV && (Q.get('shot') || Q.get('summit') === '1');
if (!shot) {
  const last = Number(localStorage.getItem('walk.last')) || 0;
  const list = [];
  if (last >= N) {
    list.push({ label: '전망대로 바로 가기', main: true, onClick: () => begin(N) });
    list.push({ label: '처음부터', onClick: () => begin(1) });
  } else if (last > 1) {
    list.push({ label: `${last.toLocaleString('ko-KR')}일부터 이어서 걷기`, main: true, onClick: () => begin(last) });
    list.push({ label: '처음부터', onClick: () => begin(1) });
  } else {
    list.push({ label: '산책 시작', main: true, onClick: () => begin(1) });
  }
  ui.entryButtons(list);
  fetch(STATS_URL, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((s) => {
      ui.entryStats(s);
      if (s && Number.isFinite(s.total)) {
        total = s.total;
        valley.setTotal(total);
      }
    })
    .catch(() => ui.entryStats(null));
} else {
  document.getElementById('entry').hidden = true;
  if (Q.get('shot')) {
    entryDay = Math.min(N, Math.max(1, Number(Q.get('shot'))));
    me.day0 = entryDay;
    phase = 'walk';
    world.setPhase('walk');
  }
  if (Q.get('summit') === '1') {
    me.day0 = N;
    phase = 'summit';
    world.setPhase('summit');
  }
  if (Q.get('others')) {
    const k = Number(Q.get('others'));
    for (let i = 0; i < k; i++) {
      walkers.set('t' + i, { name: `시험 손님 ${i + 1}`, col: i % 8, day0: Math.max(1, me.day0 - 1 - i * 1.5), t0: 0, w: 0, sp: 4 });
    }
  }
}

if (DEV && Q.get('total')) {
  total = Number(Q.get('total'));
  valley.setTotal(total);
}

// ── 그리기 ───────────────────────────────────────────────────
let frames = 0;
let last = performance.now();
let lastLook = '';
let hintShown = false;
let frozen = false; // 시험용: 창 여러 개를 띄울 때 그리기만 멈춤(연결 · 걷기 계산은 그대로)
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (frozen) {
    requestAnimationFrame(loop);
    return;
  }
  if (phase === 'walk' && me.w) {
    const target = nextStop(me.day0, stops, N);
    if (myDay(now) >= target - 1e-6) arrive(target);
  }
  const d = phase === 'summit' ? N : myDay(now);
  world.setPlayer(d, phase === 'walk' && me.w === 1, dt);
  walkers.update(Date.now() + srvOffset, world.camera, stops, N, dt, world.night());
  valley.update(dt, world.night());
  world.render(dt);
  ui.setDate(d);
  // 전망대: 내 불빛 위에 '내 불빛'
  if (phase === 'summit' && valley.mineShown()) {
    const mp = valley.minePos();
    const v = mp.clone().project(world.camera);
    if (v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) {
      ui.mineTag(((v.x + 1) / 2) * window.innerWidth, ((1 - v.y) / 2) * window.innerHeight);
    } else ui.mineTag(null);
  } else if (frames % 30 === 0) ui.mineTag(null);
  // 멈춰 있고 카드도 없으면 '누르고 있으면 걸어요'(저절로 걷기가 켜져 있어도 — 앱 전환 뒤 멈춘 경우)
  const wantHint = started && phase === 'walk' && !me.w && cardDay === null;
  if (wantHint !== hintShown) {
    hintShown = wantHint;
    ui.showHint(wantHint);
  }
  const look = eraAt(d).look;
  if (look !== lastLook || frames % 60 === 0) {
    lastLook = look;
    sound.setScene({ look, night: world.night() });
  }
  frames++;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if (DEV) {
  window.__walk = {
    ready: () => frames > 8,
    info: () => world.info(),
    eras: () => C.ERAS,
    N: () => N,
    myDay: () => myDay(),
    walking: () => me.w === 1,
    phase: () => phase,
    othersCount: () => walkers.count(),
    othersDays: () => walkers.days(Date.now() + srvOffset, stops, N),
    status: () => (net ? net.status() : 'none'),
    cards: () => shown.slice(),
    expectedCards: () => C.SCENES.filter((s) => s.day < N).map((s) => s.title),
    dropNet: () => net && net.drop(),
    setAuto,
    cardOpen: () => ui.cardOpen(),
    freeze: (v) => {
      frozen = !!v;
    },
  };
}
