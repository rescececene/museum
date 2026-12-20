// 시작 파일 — 들어오기 → 박물관을 마음대로 걷기 → 액자 보기 → 1000일 홀에서 불빛 → 그림
import { dayAt, dateOf } from './days.js';
import { SPAWN, SEAT_TOP, move, roomAt, pickNear } from './plan.js';
import { createMuseum } from './museum.js';
import { createWalkers } from './walkers.js';
import { createControls } from './controls.js';
import { connect } from './net.js';
import { createSound } from './sound.js';
import { openVideo, closeVideo } from './yt.js';
import { makeShareImage } from './share.js';
import * as ui from './ui.js';
import { DEV, WS_URL, STATS_URL, FAST, Q } from './config.js';
import * as C from './content.js';
import * as PH from './photos.js';
import { boardText } from './boards.js';

const N = Math.max(2, dayAt(Date.now())); // 들어올 때의 한국 날짜
const isMobile = matchMedia('(pointer: coarse)').matches || window.innerWidth < 700;
const eraById = new Map(C.ERAS.map((e) => [e.id, e]));
const ROOM_LOOK = { lobby: 'forest', hall: 'night', history: 'floral', album: 'bubbles', awards: 'incense', photo: 'forest', aw: 'sea' };
// 안원잘부관 자료(없거나 못 읽으면 간판만) · 역사관 그날 그림(공식 영상 화면 — 없으면 빈 채로)
const AW = await import('./annwj.js').then((m) => m.AW).catch(() => null);
const DAY_PICS = await import('./daypics.js').then((m) => m.DAY_PICS).catch(() => ({}));

let dev = localStorage.getItem('walk.dev');
if (!dev || !/^[a-z0-9]{16}$/.test(dev)) {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const r = crypto.getRandomValues(new Uint8Array(16));
  dev = Array.from(r, (v) => abc[v % abc.length]).join('');
  localStorage.setItem('walk.dev', dev);
}

ui.build();
const $ = (s) => document.querySelector(s);
const canvas = document.getElementById('scene');
const camDist = DEV && Q.get('camdist') ? Number(Q.get('camdist')) : undefined; // 미리보기: 가까이서 찍기
const museum = await createMuseum({ canvas, content: C, photos: PH.PHOTOS, posters: PH.MV_POSTERS, atlases: PH.ATLASES || [], aw: AW, dayPics: DAY_PICS, isMobile, camDist });
// 사진관 사진(벽에 건 순서) — 카드에서 넘겨 보기
const gallery = museum.slots.filter((s) => s.kind === 'photo' && s.room === 'photo').map((s) => s.ref);
let galleryAt = -1;
// 그 자리 의자 · 방석(0.7m 안에 없으면 바닥): { top, kind }
const seatTopAt = (x, z) => {
  let best = { top: 0, kind: 'floor' };
  let bd = 0.7;
  for (const s of museum.slots) {
    if (s.kind !== 'bench' && s.kind !== 'cushion') continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bd) {
      bd = d;
      best = { top: SEAT_TOP[s.kind], kind: s.kind };
    }
  }
  return best;
};
const walkers = createWalkers(museum.scene, document.getElementById('labels'), seatTopAt);
const controls = createControls(canvas, $('#joy'), $('#joy .knob'));
const sound = createSound();
if (DEV && Q.get('mute') === '1') sound.setOn(false); // 시험: 어떤 브라우저든 소리 없이

// ── 상태 ─────────────────────────────────────────────────────
let phase = 'entry';
const me = { x: SPAWN.x, z: SPAWN.z, a: SPAWN.a, moving: false, sitting: false, seatY: 0, seatKind: 'floor', emote: null };
let yaw = SPAWN.a;
let pitch = 0.18;
let room = 'lobby';
let net = null;
let total = NaN;
let myN = Number(localStorage.getItem('walk.n')) || 0;
let nearSlot = null;
let cardSlot = null;
let topWait = null;
let lastEmote = -Infinity; // 0 이면 페이지를 연 지 0.8초 안의 첫 행동이 무시됨
const sent = { x: 0, z: 0, a: 0, v: -1, t: 0 };
const SPEED = 2.6 * FAST; // m/s
const r2 = (v) => Math.round(v * 100) / 100;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // 서버는 −π~π 밖을 잘라서 늘 이 안으로
let firstInitAt = 0; // 이 창이 처음 init 을 받은 때 = 서버가 '로비에서 시작'을 적은 때
let lit = false; // 이번 관람에서 불빛을 켰나
// 서버의 꼭대기 번호 규칙(1일 → N일을 빨리 가기로 걸은 셈)을 박물관에선 '관람한 시간'으로 맞춤:
// 첫 연결이 될 때까진 늘 1일(늦게 붙어도 시작이 적히게), 그 뒤 다시 붙을 땐 첫 연결부터 지난 시간 × 24일
// (24 = 서버가 허락하는 가장 빠른 걸음 16 × 1.5 — 다시 붙자마자 눌러도 번호를 받게)
const visitDay = () => (firstInitAt ? Math.min(N, 1 + ((performance.now() - firstInitAt) / 1000) * 24) : 1);
// 불빛은 서버 규칙상 첫 연결 뒤 (N − 1) / 16 × 0.9 초(1000일엔 56초)부터 — 그 전엔 버튼을 잠그고 '둘러보세요'
const LIGHT_WAIT = DEV && Q.has('lightwait') ? Number(Q.get('lightwait')) : ((N - 1) / 16) * 1000 * 0.9 + 1500;
const angLerp = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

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

// ── 행동: 인사 · 앉기(가까운 의자 · 방석) · 박수 · 일어서기 ──
function emote(k) {
  const now = performance.now();
  if (now - lastEmote < 800) return;
  lastEmote = now;
  if (k === 1) {
    let best = null;
    let bd = 3;
    for (const s of museum.slots) {
      if (s.kind !== 'bench' && s.kind !== 'cushion') continue;
      const d = Math.hypot(s.x - me.x, s.z - me.z);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    if (best) {
      // 의자 · 방석 바로 앞(가운데를 보는 쪽)에 앉음
      me.x = best.x + Math.sin(best.a) * 0.05;
      me.z = best.z + Math.cos(best.a) * 0.05;
      me.a = best.a;
      yaw = best.a;
    }
    me.seatY = best ? SEAT_TOP[best.kind] : 0; // 의자 · 방석 위(없으면 바닥)
    me.seatKind = best ? best.kind : 'floor';
    me.sitting = true;
    ui.setSitting(true);
    sent.t = 0;
    sendPos(now + 1000);
  }
  if (k === 3) {
    me.sitting = false;
    ui.setSitting(false);
  }
  me.emote = k;
  if (net) net.send({ t: 'e', k });
}

let standTimer = null;
function standUp() {
  if (!me.sitting) return;
  me.sitting = false;
  ui.setSitting(false);
  // 서버는 행동을 0.8초에 하나만 받음 → 앉자마자 걸으면 남은 시간만큼 미뤄서 보냄(버려지지 않게)
  clearTimeout(standTimer);
  standTimer = setTimeout(() => {
    if (me.sitting || !net) return;
    lastEmote = performance.now();
    net.send({ t: 'e', k: 3 });
  }, Math.max(0, lastEmote + 850 - performance.now()));
}

// ── 액자 · 진열대 보기 ─────────────────────────────────────────
const findNear = () => pickNear(museum.slots, { x: me.x, z: me.z, a: yaw }); // 화면이 보는 쪽 기준
const nearLabel = (s) => {
  if (s.kind === 'photo') return s.ref.caption || '사진';
  if (s.kind === 'screen') return s.ref.title;
  if (s.kind === 'board' || s.kind === 'intro') return boardText(s.ref).title;
  if (s.kind === 'bottle') return s.ref.scent || s.ref.album;
  return s.ref.title;
};

function showGallery(i) {
  galleryAt = (i + gallery.length) % gallery.length;
  ui.showPhoto(gallery[galleryAt], { i: galleryAt, n: gallery.length });
}
function openSlot(s) {
  cardSlot = s;
  galleryAt = -1;
  if (s.kind === 'photo' && s.room === 'photo' && gallery.length) showGallery(gallery.indexOf(s.ref));
  else if (s.kind === 'photo') ui.showPhoto(s.ref);
  else if (s.kind === 'screen') ui.showVideo(s.ref, AW && AW.fetched);
  else if (s.kind === 'board' || s.kind === 'intro') ui.showBoard(boardText(s.ref));
  else if (s.kind === 'bottle') {
    const titles = C.SCENES.filter((x) => x.era === s.ref.id).map((x) => x.title);
    ui.showBottle(s.ref, titles);
    ui.scentWash(s.ref.look);
  } else {
    const era = eraById.get(s.ref.era);
    ui.showCard({ scene: s.ref, era, day: s.ref.day });
    if (era) ui.scentWash(era.look);
  }
}

function closeCard() {
  if (!cardSlot) return;
  cardSlot = null;
  closeVideo(ui.videoBox());
  sound.duck(false);
  ui.hideCard();
}

// ── 1000일 홀: 불빛 켜기 ─────────────────────────────────────
function lightUp() {
  ui.summitMsg('');
  if (!net || net.status() !== 'open') {
    ui.summitMsg(ui.noText('busy'));
    return;
  }
  ui.lightLock(true);
  net.send({ t: 'm', day: N, w: 0, sp: 4 });
  net.send({ t: 'top' });
  clearTimeout(topWait);
  topWait = setTimeout(() => {
    ui.lightLock(false);
    ui.summitMsg(ui.noText('busy'));
  }, 8000);
}

async function saveImage(copy = false) {
  const snap = museum.snapshot(1000, 900);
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

const bump = (n) => {
  if (!Number.isFinite(n)) return;
  total = Number.isFinite(total) ? Math.max(total, n) : n;
  museum.setStars(total);
  ui.setHallCount(total);
};

// ── 서버 ─────────────────────────────────────────────────────
const tupleInfo = (w) => ({ name: w[1], col: w[2], x: w[7] ?? 0, z: w[8] ?? 0, a: w[9] ?? 0, v: 0, s: w[10] ?? 0 });
function startNet() {
  net = connect({ url: WS_URL, dev, getState: () => ({ day: Math.floor(visitDay() * 100) / 100, w: 1, sp: 16, x: r2(me.x), z: r2(me.z), a: r2(wrap(me.a)) }) });
  net.on('init', (m) => {
    if (!firstInitAt) firstInitAt = performance.now();
    walkers.clear();
    for (const w of m.ws || []) if (w[0] !== m.me) walkers.set(w[0], tupleInfo(w));
    museum.myColor(m.col);
    bump(m.total);
    ui.setTogether(walkers.count() + 1);
    sent.v = -1; // 다시 붙으면 내 자리부터 다시 알림
    if (me.sitting) net.send({ t: 'e', k: 1 }); // 다시 붙으면 앉음이 풀려 있어 다시 알림
  });
  net.on('j', (m) => {
    walkers.set(m.w[0], tupleInfo(m.w));
    ui.setTogether(walkers.count() + 1);
  });
  net.on('l', (m) => {
    walkers.remove(m.id);
    ui.setTogether(walkers.count() + 1);
  });
  net.on('p', (m) => walkers.set(m.id, m.v ? { x: m.x, z: m.z, a: m.a, v: 1, s: 0 } : { x: m.x, z: m.z, a: m.a, v: 0 }));
  net.on('e', (m) => walkers.emote(m.id, m.k));
  net.on('top', (m) => bump(m.n));
  net.on('cnt', (m) => bump(m.total));
  net.on('you', (m) => {
    clearTimeout(topWait);
    lit = true;
    myN = m.n;
    localStorage.setItem('walk.n', String(m.n));
    ui.summitResult(m.n, !!m.again);
    museum.lightMine(m.n).then(() => bump(m.total));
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

function begin() {
  phase = 'visit';
  ui.hideEntry();
  ui.setSoundIcon(sound.isOn());
  sound.enable();
  const netDelay = DEV ? Number(Q.get('netdelay')) || 0 : 0; // 시험: 느린 첫 연결
  if (netDelay) setTimeout(startNet, netDelay);
  else startNet();
  ui.hint(isMobile ? '왼쪽 아래를 끌어서 걸어요 · 화면을 끌면 둘러봐요' : 'WASD 로 걷고, 화면을 끌어 둘러봐요');
  if (myN) museum.setMine(myN);
}

// ── 버튼 ─────────────────────────────────────────────────────
$('#near').addEventListener('click', () => nearSlot && openSlot(nearSlot));
$('#goBtn').addEventListener('click', closeCard);
$('#prevBtn').addEventListener('click', () => galleryAt >= 0 && showGallery(galleryAt - 1));
$('#nextBtn').addEventListener('click', () => galleryAt >= 0 && showGallery(galleryAt + 1));
$('#vidBtn').addEventListener('click', () => {
  const id = cardSlot && cardSlot.ref && (cardSlot.kind === 'screen' ? cardSlot.ref.id : cardSlot.ref.yt);
  if (!id) return;
  openVideo(ui.videoBox(), id);
  sound.duck(true);
  $('#vidBtn').hidden = true;
});
for (const b of document.querySelectorAll('#emotes button')) {
  b.addEventListener('click', () => emote(Number(b.dataset.k)));
}
$('#snd').addEventListener('click', () => {
  sound.setOn(!sound.isOn());
  ui.setSoundIcon(sound.isOn());
});
$('#lightBtn').addEventListener('click', lightUp);
$('#saveBtn').addEventListener('click', () => saveImage(false));
$('#copyBtn').addEventListener('click', () => saveImage(true));
$('#shareClose').addEventListener('click', ui.hideShare);
// 앱 전환 · 창 바꿈: 멈춤(조이스틱 · 키는 controls 가 놓음)
const pause = () => {
  me.moving = false;
  sendPos(performance.now() + 1000);
};
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') pause();
});

// ── 들어오기 화면 · 사진 찍기 모드 ─────────────────────────────
const SHOTS = {
  lobby: { x: SPAWN.x, z: SPAWN.z, a: SPAWN.a, p: 0.16 },
  hall: { x: 0, z: 6.6, a: Math.PI, p: -0.12 },
  history: { x: -13.6, z: 0.5, a: -Math.PI / 2, p: 0.12 },
  album: { x: 0.5, z: -13.6, a: Math.PI, p: 0.12 },
  awards: { x: 13.6, z: 0.5, a: Math.PI / 2, p: 0.12 },
  aw: { x: 10.6, z: 19.5, a: Math.PI / 2, p: 0.1 },
  og: { x: 18.4, z: 0.9, a: Math.PI / 2 + 0.12, p: 0.02 }, // 링크 미리보기: 2026 방 안쪽에서 트로피 줄을 봄
};
const shot = DEV && Q.get('shot') && SHOTS[Q.get('shot')];
if (shot) {
  document.getElementById('entry').hidden = true;
  Object.assign(me, { x: shot.x, z: shot.z, a: shot.a });
  yaw = shot.yaw ?? shot.a;
  if (Q.get('yaw')) yaw = shot.a + Number(Q.get('yaw')); // 미리보기: 옆 · 앞에서 보기
  pitch = shot.p;
  phase = 'shot';
} else {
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

// ── 그리기 ───────────────────────────────────────────────────
let frames = 0;
let last = performance.now();
let frozen = false;
let lastLook = '';
function loop(now) {
  requestAnimationFrame(loop); // 먼저 예약 — 이 아래에서 오류가 나도 화면이 멈추지 않게
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (frozen) return;
  if (phase === 'visit') {
    const inp = controls.read();
    const look = controls.look();
    yaw += look.dYaw;
    pitch = Math.min(0.75, Math.max(-0.5, pitch + look.dPitch));
    // 홀에선 시선이 천천히 위로(별 천장이 보이게), 다른 방에선 다시 앞으로 — 끌고 있을 땐 그대로
    if (!look.dragging) pitch += ((room === 'hall' ? -0.12 : 0.16) - pitch) * Math.min(1, dt * 0.8);
    if (inp.mx || inp.mz) {
      standUp();
      const sp = SPEED * (inp.run ? 1.6 : 1) * dt;
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      const dx = (fx * inp.mz - Math.cos(yaw) * inp.mx) * sp;
      const dz = (fz * inp.mz + Math.sin(yaw) * inp.mx) * sp;
      const np = move(me, dx, dz);
      me.moving = Math.hypot(np.x - me.x, np.z - me.z) > 1e-4;
      me.x = np.x;
      me.z = np.z;
      if (Math.hypot(dx, dz) > 1e-5) me.a = angLerp(me.a, Math.atan2(dx, dz), Math.min(1, dt * 10));
      if (!look.dragging && inp.mz > 0.3) yaw = angLerp(yaw, me.a, Math.min(1, dt * 1.6)); // 앞으로 걸으면 카메라가 천천히 뒤로 붙음
    } else me.moving = false;
    sendPos(now);
    // 가까운 액자
    const s = findNear();
    if (s !== nearSlot) {
      nearSlot = s;
      ui.nearButton(s && !cardSlot ? nearLabel(s) : null);
    }
    if (cardSlot) {
      // 카드를 연 채 멀어지거나, 다른 액자 앞에 서면 닫음(그 액자 보기 버튼이 뜨게)
      const d = Math.hypot(me.x - cardSlot.x, me.z - cardSlot.z);
      if (d > 4 || (nearSlot && nearSlot !== cardSlot && d > 2.6)) closeCard();
    }
    if (cardSlot && nearSlot && !document.getElementById('near').hidden) ui.nearButton(null);
    if (!cardSlot && nearSlot && document.getElementById('near').hidden) ui.nearButton(nearLabel(nearSlot));
    // 방이 바뀌면: 이름 · 소리 · 홀 화면
    const r = roomAt(me.x, me.z) || room;
    if (r !== room) {
      room = r;
      ui.hallPanel(room === 'hall', { total, next: C.NEXT });
    }
    if (room === 'hall' && !lit) {
      const frac = firstInitAt ? Math.min(1, (now - firstInitAt) / LIGHT_WAIT) : 1;
      ui.lightWait(frac < 1 ? frac : null);
    }
  }
  ui.setRoom(room, N);
  museum.setView(yaw, pitch);
  museum.setPlayer({ ...me }, dt);
  me.emote = null;
  walkers.update(museum.camera, dt);
  museum.render(dt);
  const look = ROOM_LOOK[room] || 'forest';
  if (look !== lastLook || frames % 60 === 0) {
    lastLook = look;
    sound.setScene({ room, walking: me.moving }); // 잔잔한 박물관 음악(방마다 빠르기 · 밝기만 조금 다름)
  }
  frames++;
}
requestAnimationFrame(loop);

if (DEV) {
  window.__walk = {
    ready: () => frames > 8,
    info: () => museum.info(),
    N: () => N,
    pos: () => ({ x: me.x, z: me.z, a: me.a }),
    room: () => room,
    moving: () => me.moving,
    sitting: () => me.sitting,
    othersCount: () => walkers.count(),
    othersPos: () => walkers.positions(),
    status: () => (net ? net.status() : 'none'),
    cardOpen: () => ui.cardOpen(),
    cardTitle: () => document.querySelector('#card h2').textContent,
    near: () => (nearSlot ? nearLabel(nearSlot) : null),
    slots: () =>
      museum.slots.map((s) => ({
        kind: s.kind,
        room: s.room,
        x: s.x,
        z: s.z,
        a: s.a,
        row: s.row,
        id: s.id,
        title: (s.kind === 'board' || s.kind === 'intro') && s.ref ? boardText(s.ref).title : s.ref && (s.ref.title || s.ref.caption || s.ref.scent),
        // 벽에 그 그림과 같이 적힌 출처(시험용)
        credit: s.kind === 'photo' ? s.ref.credit : s.kind === 'scene' && s.room !== 'hall' ? (PH.MV_POSTERS[s.ref.yt] ? '공식 뮤직비디오 화면' : s.pic ? s.pic.credit : '') : '',
      })),
    tp: (x, z, a) => {
      me.x = x;
      me.z = z;
      if (a != null) {
        me.a = a;
        yaw = a;
      }
    },
    dropNet: () => net && net.drop(),
    freeze: (v) => {
      frozen = !!v;
    },
    frames: () => frames,
    emoting: () => museum.emoting(),
    hands: () => museum.hands(),
    benchAxis: () => museum.benchAxis(),
    seat: () => ({ y: museum.meY(), top: me.sitting ? me.seatY : 0, legs: museum.legs(), head: museum.headY(), standHead: 0.98 }),
    turn: (d) => {
      yaw += d; // 미리보기: 카메라만 돌려 앞모습 보기
    },
    credits: () => museum.credits(),
    photosReady: () => museum.photosReady(),
  };
}
