// 걷기 · 앉기 · 카메라 계산(three.js 없이) — main.js · walkers.js 가 같이 씀. 배치는 plan.js 그대로.
import { SEATS, SPACES, DOORS, heightAt, CAM_DIST } from './plan.js';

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
export const GAZE = { garden: 0, story: 0, wall: 0.9, room1000: 1.5, lounge: 0 };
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
