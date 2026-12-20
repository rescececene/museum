// 걷기 계산 — 나와 다른 사람 모두 같은 식으로 위치(날짜)를 셈. 서버는 '걷기 시작/멈춤'만 전해 줌.
export const WALK_SPEED = 4; // 하루/초
export const FAST_SPEED = 16;
const EPS = 1e-6;

// day 보다 뒤에 있는 가장 가까운 멈춤 날(없으면 꼭대기)
export function nextStop(day, stops, top) {
  let best = top;
  for (const s of stops) if (s > day + EPS && s < best) best = s;
  return best;
}

// w = {day0, t0, w(0|1), sp}: t0 부터 sp 빠르기로 걷는 중이면 다음 멈춤 날에서 선다
export function posAt(w, t, stops, top) {
  const clamp = (v) => Math.min(top, Math.max(1, v));
  if (!w.w) return clamp(w.day0);
  const end = nextStop(w.day0, stops, top);
  const d = w.day0 + (w.sp * Math.max(0, t - w.t0)) / 1000;
  return clamp(Math.min(d, end));
}
