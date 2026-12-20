// 날짜 셈 — 2024-03-26(한국 시각) = 1일째. '오늘'은 휴대폰 시간대와 상관없이 늘 한국 시각 기준.
const DAY_MS = 86400000;
const D1_UTC = Date.UTC(2024, 2, 25, 15, 0, 0); // 2024-03-26 00:00 KST

export function dayAt(ms) {
  return Math.floor((ms - D1_UTC) / DAY_MS) + 1;
}

function ymd(day) {
  const t = new Date(Date.UTC(2024, 2, 26) + (Math.floor(day) - 1) * DAY_MS);
  return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()];
}

export function dateOf(day) {
  const [y, m, d] = ymd(day);
  return `${y}. ${m}. ${d}.`;
}

export function dateIso(day) {
  const [y, m, d] = ymd(day);
  return `${y}.${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')}`;
}
