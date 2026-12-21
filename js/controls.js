// 조작 — 휴대폰 먼저.
//  왼손: 화면 왼쪽 아래 절반 어디든 엄지를 대면 그 자리에 조이스틱이 생김(살짝 밀면 천천히, 끝까지 밀면 빠르게), 떼면 사라짐.
//  오른손(그 밖 어디든): 끌어서 둘러보기(좌우 + 위아래 조금, 놓으면 살짝 미끄러짐) · 두 손가락 벌리기/오므리기 = 카메라 가까이/멀리.
//  톡(짧게 누르고 안 움직임) = main 이 그 자리로 걸어가기 · 전시물 보기 · 앉기.
//  컴퓨터: WASD/방향키(Shift 빠르게) · 끌어서 둘러보기 · 클릭 = 톡 · 휠 = 가까이/멀리.
// 손가락이 밖으로 나가거나(pointercancel) 앱을 바꾸면(blur · visibilitychange) 멈춤.
import { stickSpeed } from './walk.js';

const JOY_R = 52; // 조이스틱 끝까지(px)
const TAP_MOVE = 10; // 이만큼 안 움직이면 톡
const TAP_MS = 800; // 천천히 눌러도 톡(길게 누르기로 하는 일은 없음)
const YAW_K = 0.0075; // 끌기 1px 당 돌기(rad)
const PITCH_K = 0.0035;

export function createControls(canvas, joyEl, knobEl) {
  const keys = new Set();
  const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
  window.addEventListener('keydown', (e) => {
    if (!MOVE_KEYS.includes(e.code)) return;
    keys.add(e.code);
    e.preventDefault();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  const ptrs = new Map(); // pointerId → {role:'joy'|'look', type, x0, y0, x, y, t0, path, pinched}
  let joy = null; // {id, ox, oy, x, y} — 엄지를 댄 자리 기준
  let dYaw = 0;
  let dPitch = 0;
  let zoom = 1; // 이번 프레임까지 모인 가까이/멀리 배율(1 = 그대로)
  let velYaw = 0; // 놓은 뒤 미끄러짐(rad/s)
  let lastMoveT = 0;
  let pinch = null; // {d}
  const taps = [];
  let lookTouched = 0; // 마지막으로 손으로 둘러본 때(performance.now)
  let usedJoy = false;
  let joyPoke = false; // 조이스틱 자리를 만짐(한 프레임보다 짧게 만져도 main 이 알게)

  const showJoy = (on, x, y) => {
    if (!joyEl) return;
    joyEl.classList.toggle('on', on);
    if (on) {
      joyEl.style.left = `${x}px`;
      joyEl.style.top = `${y}px`;
      joyEl.classList.remove('ghost');
    }
  };
  const knob = (dx, dy) => {
    if (knobEl) knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  // 왼쪽 아래 절반(손가락만): 조이스틱 자리
  const inJoyZone = (x, y) => x < window.innerWidth * 0.5 && y > window.innerHeight * 0.42;
  const lookPtrs = () => [...ptrs.values()].filter((p) => p.role === 'look');

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* 무시 */
    }
    const touch = e.pointerType !== 'mouse';
    const role = touch && !joy && inJoyZone(e.clientX, e.clientY) ? 'joy' : 'look';
    const p = { role, type: e.pointerType, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), path: 0, pinched: false };
    ptrs.set(e.pointerId, p);
    if (role === 'joy') {
      joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 };
      usedJoy = true;
      joyPoke = true;
      showJoy(true, e.clientX, e.clientY);
      knob(0, 0);
      return;
    }
    velYaw = 0;
    const lp = lookPtrs();
    if (lp.length === 2) {
      pinch = { d: Math.hypot(lp[0].x - lp[1].x, lp[0].y - lp[1].y) };
      lp[0].pinched = lp[1].pinched = true;
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    p.path += Math.abs(dx) + Math.abs(dy);
    if (p.role === 'joy' && joy && joy.id === e.pointerId) {
      let ox = e.clientX - joy.ox;
      let oy = e.clientY - joy.oy;
      const len = Math.hypot(ox, oy);
      if (len > JOY_R) {
        ox = (ox / len) * JOY_R;
        oy = (oy / len) * JOY_R;
      }
      joy.x = ox / JOY_R;
      joy.y = oy / JOY_R;
      knob(ox, oy);
      return;
    }
    const lp = lookPtrs();
    if (pinch && lp.length >= 2) {
      const d = Math.hypot(lp[0].x - lp[1].x, lp[0].y - lp[1].y);
      if (pinch.d > 1 && d > 1) zoom *= pinch.d / d; // 벌리면 가까이(배율이 작아짐)
      pinch.d = d;
      lookTouched = performance.now();
      return;
    }
    if (p.pinched) return; // 두 손가락 중 하나가 남은 동안은 돌리지 않음
    const mouse = p.type === 'mouse';
    const k = mouse ? 0.0065 : YAW_K;
    dYaw -= dx * k;
    dPitch += dy * (mouse ? 0.0045 : PITCH_K);
    const now = performance.now();
    const dt = Math.max(8, now - lastMoveT) / 1000;
    velYaw = velYaw * 0.6 + ((-dx * k) / dt) * 0.4;
    lastMoveT = now;
    if (p.path > TAP_MOVE) lookTouched = now;
  });

  const endPtr = (e) => {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    ptrs.delete(e.pointerId);
    const quick = e.type === 'pointerup' && performance.now() - p.t0 < TAP_MS && p.path < TAP_MOVE && !p.pinched;
    if (p.role === 'joy' && joy && joy.id === e.pointerId) {
      joy = null;
      knob(0, 0);
      showJoy(false);
    }
    if (quick && p.role === 'look') {
      velYaw = 0;
      taps.push({ x: p.x, y: p.y }); // 조이스틱 자리는 톡으로 세지 않음
    } else if (p.pinched) {
      if (lookPtrs().length < 2) pinch = null;
      velYaw = 0;
    } else if (p.role === 'look' && performance.now() - lastMoveT > 90) velYaw = 0; // 멈췄다 놓으면 안 미끄러짐
  };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(ev, endPtr);

  // 컴퓨터 휠 = 가까이/멀리
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoom *= Math.exp(Math.max(-0.5, Math.min(0.5, e.deltaY * 0.0012)));
      lookTouched = performance.now();
    },
    { passive: false },
  );

  function stop() {
    keys.clear();
    ptrs.clear();
    joy = null;
    pinch = null;
    velYaw = 0;
    knob(0, 0);
    showJoy(false);
  }
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stop();
  });
  if (joyEl && matchMedia('(pointer: coarse)').matches) joyEl.classList.add('ghost'); // 처음 한 번 자리 알려 주기(한 번 쓰면 사라짐)

  return {
    // 걷기: mx 오른쪽 +, mz 앞 +(화면 기준, 길이 1), speed = 걷는 빠르기 배수(0 이면 안 걸음), src = 'joy' | 'keys' | null
    read() {
      if (joy) {
        const m = Math.hypot(joy.x, joy.y);
        const sp = stickSpeed(Math.min(1, m));
        if (!sp) return { mx: 0, mz: 0, speed: 0, src: 'joy' };
        return { mx: joy.x / m, mz: -joy.y / m, speed: sp, src: 'joy' };
      }
      let mx = 0;
      let mz = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
      const len = Math.hypot(mx, mz);
      if (!len) return { mx: 0, mz: 0, speed: 0, src: keys.size ? 'keys' : null };
      return { mx: mx / len, mz: mz / len, speed: keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1.6 : 1, src: 'keys' };
    },
    // 둘러보기: 이번 프레임 돌기 · 위아래 · 가까이/멀리 배율. 손을 놓은 뒤엔 살짝 미끄러짐
    look(dt = 0.016) {
      const dragging = lookPtrs().length > 0;
      if (!dragging && Math.abs(velYaw) > 0.01) {
        dYaw += velYaw * dt;
        velYaw *= Math.exp(-dt / 0.18);
        lookTouched = performance.now();
      }
      const r = { dYaw, dPitch, zoom, dragging };
      dYaw = 0;
      dPitch = 0;
      zoom = 1;
      return r;
    },
    tap: () => taps.shift() || null,
    // 들어오기 화면 등 관람 중이 아닐 때: 모인 끌기 · 톡 · 미끄러짐을 버림(시작 뒤 한꺼번에 적용되지 않게)
    drain() {
      dYaw = 0;
      dPitch = 0;
      zoom = 1;
      velYaw = 0;
      taps.length = 0;
      joyPoke = false;
    },
    lastLook: () => lookTouched,
    active: () => !!joy || keys.size > 0,
    joyOn: () => !!joy,
    // 마지막으로 읽은 뒤 조이스틱을 만졌나(읽으면 지움)
    poked() {
      const v = joyPoke;
      joyPoke = false;
      return v;
    },
    stop,
  };
}
