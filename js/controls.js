// 걷기 손잡이 — 휴대폰 조이스틱(왼쪽 아래) · PC WASD/방향키 · 화면을 끌어 둘러보기.
// 손가락이 밖으로 나가거나(pointercancel · lostpointercapture) 앱을 바꾸면(blur · visibilitychange) 멈춤.
export function createControls(canvas, joyEl, knobEl) {
  const keys = new Set();
  const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
  window.addEventListener('keydown', (e) => {
    if (!MOVE_KEYS.includes(e.code)) return;
    keys.add(e.code);
    e.preventDefault();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  // 조이스틱: 누른 자리를 가운데로 삼아 끌기(최대 46px)
  const R = 46;
  let joy = null;
  const knob = (x, y) => {
    if (knobEl) knobEl.style.transform = `translate(${x}px, ${y}px)`;
  };
  joyEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      joyEl.setPointerCapture(e.pointerId);
    } catch {
      /* 무시 */
    }
    const r = joyEl.getBoundingClientRect();
    joy = { id: e.pointerId, ox: r.left + r.width / 2, oy: r.top + r.height / 2, x: 0, y: 0 };
    moveJoy(e);
  });
  function moveJoy(e) {
    if (!joy || e.pointerId !== joy.id) return;
    let dx = e.clientX - joy.ox;
    let dy = e.clientY - joy.oy;
    const len = Math.hypot(dx, dy);
    if (len > R) {
      dx = (dx / len) * R;
      dy = (dy / len) * R;
    }
    joy.x = dx / R;
    joy.y = dy / R;
    knob(dx, dy);
  }
  joyEl.addEventListener('pointermove', moveJoy);
  const endJoy = (e) => {
    if (!joy || (e && e.pointerId !== undefined && e.pointerId !== joy.id)) return;
    joy = null;
    knob(0, 0);
  };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) joyEl.addEventListener(ev, endJoy);

  // 화면 끌기 → 둘러보기
  let drag = null;
  let dYaw = 0;
  let dPitch = 0;
  let tapped = false;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* 무시 */
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    dYaw -= dx * 0.0065;
    dPitch += dy * 0.0045;
  });
  const endDrag = (e) => {
    if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.id)) return;
    if (drag.moved < 8) tapped = true;
    drag = null;
  };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(ev, endDrag);

  function stop() {
    keys.clear();
    joy = null;
    drag = null;
    knob(0, 0);
  }
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stop();
  });

  return {
    // mx: 오른쪽 +, mz: 앞 + (화면 기준), 길이 ≤ 1
    read() {
      let mx = 0;
      let mz = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
      if (joy) {
        mx += joy.x;
        mz -= joy.y;
      }
      const len = Math.hypot(mx, mz);
      if (len > 1) {
        mx /= len;
        mz /= len;
      }
      return { mx, mz, run: keys.has('ShiftLeft') || keys.has('ShiftRight') };
    },
    look() {
      const r = { dYaw, dPitch, dragging: !!drag };
      dYaw = 0;
      dPitch = 0;
      return r;
    },
    tap() {
      const t = tapped;
      tapped = false;
      return t;
    },
    active: () => !!joy || keys.size > 0,
    stop,
  };
}
