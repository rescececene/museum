// 글판 내용 — 3D 판(museum.js 가 캔버스에 그림)과 카드(ui.js)가 같이 씀. 화면 없이 계산만.
import { ROOM_NAME } from './plan.js';
import { dateOf } from './days.js';

const fmt = (n) => Number(n).toLocaleString('ko-KR');

// 조회수: 22,123,456 → '2,212만', 150,000,000 → '1억 5,000만'
export function fmtViews(n) {
  n = Math.floor(Number(n) || 0);
  if (n < 10000) return fmt(n);
  const eok = Math.floor(n / 1e8);
  const man = Math.floor((n % 1e8) / 1e4);
  if (eok) return man ? `${fmt(eok)}억 ${fmt(man)}만` : `${fmt(eok)}억`;
  return `${fmt(man)}만`;
}

const quote = (who, line) => `${who} “${line}”`;

/**
 * 판 하나의 글: { title, sub, lines[] }
 * ref: { id: 'title'|'map'|'channel'|'worldcup'|'cities'|'awards'|'fact<n>', aw?, list?, fact? }
 */
export function boardText(ref) {
  const id = ref.id;
  if (id === 'title') {
    return { title: '리센느 향기 박물관', sub: '향기로 다시 떠올리는 장면들 · 2024. 3. 26. 부터', lines: [] };
  }
  if (id === 'map') {
    return {
      title: '관 안내도',
      sub: '가운데 1000일 홀에서 세 관으로, 로비 동쪽으로 안원잘부관',
      lines: [
        `${ROOM_NAME.hall} · 별 천장과 내 불빛`,
        `${ROOM_NAME.history} · 데뷔부터 1000일까지 큰 날`,
        `${ROOM_NAME.album} · 앨범마다 메인 향`,
        `${ROOM_NAME.awards} · 트로피와 수상 기록`,
        `${ROOM_NAME.aw} · 원이의 웹예능 채널`,
      ],
    };
  }
  if (id === 'channel') {
    const c = ref.aw.channel || {};
    const lines = [];
    if (c.opened) lines.push(`${c.opened} 문을 연 원이의 웹예능 채널`);
    if (c.short) lines.push(`줄여서 ‘${c.short}’`);
    if (Number.isFinite(c.subs) && c.subs > 0) lines.push(`구독자 ${fmtViews(c.subs)}명 · ${ref.aw.fetched} 기준`);
    return { title: c.name || '안녕하세요원이입니다잘부탁드립니다', sub: '', lines };
  }
  if (id === 'worldcup') {
    const w = ref.aw.worldcup;
    const lines = [];
    if (w.winner) lines.push(`우승 · ${quote(w.winner.who, w.winner.line)}`);
    if (w.final) lines.push(`결승 · ${quote(w.final.who, w.final.line)}`);
    for (const s of w.semi || []) lines.push(`4강 · ${quote(s.who, s.line)}`);
    if (w.line) lines.push(w.line);
    return { title: w.title || '안원잘부 명대사 월드컵', sub: w.date || '', lines };
  }
  if (id === 'cities') {
    const lines = (ref.aw.cities || []).map((c) => [c.name, c.date, c.line].filter(Boolean).join(' · '));
    return { title: '거제 야호에서 시작된 홍보대사', sub: '지방자치단체 홍보대사', lines };
  }
  if (id === 'awards') {
    const lines = (ref.list || []).map((s) => `${s.date ? s.date.replace(/-/g, '.') : dateOf(s.day)} · ${s.title}`);
    return { title: '수상 기록', sub: '', lines };
  }
  if (id.startsWith('fact') && ref.fact) {
    const f = ref.fact;
    return { title: f.title, sub: f.date || '', lines: f.line ? [f.line] : [] };
  }
  return { title: '', sub: '', lines: [] };
}
