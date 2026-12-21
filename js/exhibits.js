// 전시물(다시 만든 박물관) — 이야기 사진 묶음 · 빛 상자 · 시대 한 줄 · 향수병 · 빛의 벽 칸 · 응원봉 · 별 천장 · 쉼터 화면 · 정원 이름 글씨
// 위쪽 = 화면 없이 계산(node 시험 _작업/test_exhibits.mjs) · 아래쪽 = three.js 로 그리기(buildExhibits, 브라우저에서만 three 를 부름)
// 글 · 사진은 story.js · pool.js · content.js · annwj.js 에서만(지어내지 않음). 아직 없으면 content.js 로 대신(임시값 — data.temp).
//
// 쓰는 법(웹 화면 담당):
//   const ex = await buildExhibits(root, { renderer, camera })   // root = THREE.Group
//   ex.pickables  → plan.pickNear(ex.pickables, me) 로 고름 · ex.cardFor(p) → { tag, title, sub, lines[], image?, credit?, video?, color? }
//   ex.update(dt, t, { x, z, space })  — 매 프레임(가까운 공간 사진 받기 · 별 반짝임 · 응원봉 숨쉬는 빛)
//   ex.prefetch(spaceId) → Promise · ex.setStars(n) · ex.myStar(n?) → 내 별 자리 {x,y,z} · ex.dispose()
import { SLOTS, SPACES, SPACE_NAME, DOORS, packCluster, cells as gridCells, pickNear } from './plan.js';
import { ERAS as C_ERAS, SCENES as C_SCENES } from './content.js';
import { wallOrder, groupText, dateRange, buildTrophies, showKind, showText } from './trophies.js';

// ───────────────────────────── 계산(화면 없이) ─────────────────────────────
export const STAR_CAP = 4096; // 별 자리 수(이보다 많으면 같은 자리를 다시 씀)
export const DOME = { x: 0, z: 26, r: 10.15, y0: 5.4, top: 9.0 }; // 1000일 방 돔(scene.js 임시 방과 같은 반타원) — scene.DOME 이 있으면 그걸 씀
const BANNED = /\uC5F0\uC18D|\uBBFF\uC5B4\s?\uB2EC\uB77C|\uBBFF\uC5B4\s?\uC918/; // 금지어 두 가지(1위 횟수 말 · 부탁하는 말) — 글자 그대로 안 적음(사이트 전체 검색에 안 걸리게)
const KIND_RANK = { 공식사진: 0, 갤사진: 1, 무대: 2, 기사: 3, 뮤비: 4, 비하인드: 5 };
const LOOK_COL = { floral: '#c9a3aa', sea: '#9fb9b8', bubbles: '#b7c9d3', rain: '#86a184', forest: '#9c6b7a', incense: '#8b7d70', night: '#b4a99d' }; // 임시값 색
const SHOWS = ['더 쇼', '쇼! 음악중심', '음악중심', '인기가요', '쇼챔피언', '쇼 챔피언', '뮤직뱅크', '엠카운트다운', '엠카'];
const CEREMONY_RE = /어워|AWARD|Award|시상|대상|가요대|골든디스크|^(?:\d{4})?[A-Z0-9]{2,6}$/; // 줄임말(KGMA · MMA)은 앞에 해가 붙어도(2026TMA · 2026KWDA)

const DAY0 = Date.UTC(2024, 2, 26);
const isoOfDay = (d) => new Date(DAY0 + (d - 1) * 864e5).toISOString().slice(0, 10);
export const fmtDate = (iso) => (iso ? String(iso).replace(/-/g, '.') : '');
const fmtN = (n) => Number(n).toLocaleString('ko-KR');
export function fmtViews(n) {
  n = Math.floor(Number(n) || 0);
  if (n < 10000) return fmtN(n);
  const eok = Math.floor(n / 1e8);
  const man = Math.floor((n % 1e8) / 1e4);
  if (eok) return man ? `${fmtN(eok)}억 ${fmtN(man)}만` : `${fmtN(eok)}억`;
  return `${fmtN(man)}만`;
}
export const scentName = (s) => (!s ? '' : /향$/.test(s) ? s : `${s} 향`);
const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

// 자료 모으기: 모듈(없으면 null) → 한 묶음. temp = 임시값으로 둔 것
export function normalizeData(mods = {}) {
  const temp = [];
  const st = mods.story;
  let ERAS;
  let DAYS;
  let AWARDS = [];
  let WINS = [];
  let TOTALS = null;
  if (st && Array.isArray(st.ERAS) && st.ERAS.length) {
    ERAS = st.ERAS.slice();
    DAYS = (st.DAYS || []).slice();
    AWARDS = (st.AWARDS || []).slice();
    WINS = (st.WINS || []).slice();
    TOTALS = st.TOTALS && Number.isFinite(st.TOTALS.awards) && Number.isFinite(st.TOTALS.wins) ? st.TOTALS : null;
  } else {
    temp.push('story');
    ERAS = C_ERAS.map((e) => ({ id: e.id, title: e.album, scent: e.scent, color: LOOK_COL[e.look] || '#b4a99d', start: isoOfDay(e.start), day: e.start, line: '', src: 'content.js' }));
    DAYS = C_SCENES.map((s) => ({ date: s.date.replace(/\./g, '-'), day: s.day, title: s.title, line: s.line, src: 'content.js' }));
  }
  ERAS.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  DAYS.sort(byDate);
  AWARDS.sort(byDate);
  WINS.sort(byDate);
  const okPhoto = (p) => p && p.id && p.file && p.w > 0 && p.h > 0 && /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') && typeof p.era === 'string';
  let POOL = [];
  if (mods.pool && Array.isArray(mods.pool.POOL)) POOL = mods.pool.POOL.filter(okPhoto);
  else temp.push('pool');
  const AW = mods.aw && mods.aw.AW ? mods.aw.AW : { videos: [] };
  if (!(mods.aw && mods.aw.AW)) temp.push('annwj');
  const AWS = mods.awStory && Array.isArray(mods.awStory.VIDEOS) ? mods.awStory : null; // 안원잘부관 서사 자료(aw_story.js)
  return { ERAS, DAYS, AWARDS, WINS, TOTALS, POOL, AW, AWS, temp };
}

export async function loadData() {
  const [story, pool, aw, awStory] = await Promise.all([
    import('./story.js').catch(() => null),
    import('./pool.js').catch(() => null),
    import('./annwj.js').catch(() => null),
    import('./aw_story.js').catch(() => null),
  ]);
  return normalizeData({ story, pool, aw, awStory });
}

// 날짜 → 시대 id(첫 시대 전이면 null)
export function eraOfDate(ERAS, iso) {
  let id = null;
  for (const e of ERAS) if (e.start <= iso) id = e.id;
  return id;
}

// 사진 설명의 행사 이름: 'KGMA · 2026.11.07' → 'KGMA', '올린 날 2024.02.21' → '올린 날', 날짜만이면 ''
export function captionEvent(caption) {
  if (!caption) return '';
  const m = String(caption).match(/^(.*?)\s*·\s*\d{4}\.\d{2}\.\d{2}$/);
  if (m) return m[1].trim();
  if (/^올린 날/.test(caption)) return '올린 날';
  return '';
}
const showKey = (s) => String(s).replace(/SBS|MBC|KBS|[\s!·.]/g, '').toLowerCase();
export function isMusicShow(label, WINS = []) {
  const k = showKey(label || '');
  if (!k) return false;
  return [...SHOWS, ...WINS.map((w) => w.show)].some((s) => {
    const t = showKey(s);
    return t && (t.includes(k) || k.includes(t));
  });
}
// 시상식 사진: 상 받은 날 + 설명이 시상식 이름(음악방송 · 유튜브 올린 날 아님)
export function isCeremonyPhoto(p, D) {
  const label = captionEvent(p.caption);
  if (!label || label === '올린 날' || isMusicShow(label, D.WINS)) return false;
  return CEREMONY_RE.test(label) && D.AWARDS.some((a) => a.date === p.date);
}
// 1위 날 음악방송 사진
export function isWinPhoto(p, D) {
  const label = captionEvent(p.caption);
  return !!label && label !== '올린 날' && isMusicShow(label, D.WINS) && D.WINS.some((w) => w.date === p.date);
}

// 같은 게시물: id 끝 '_NN'(게시물 안 몇 번째)만 다름
export const postKey = (p) => String(p.id).replace(/_\d+$/, '');
// 사진 묶음은 작은 판(긴 변 384) 먼저 — 휴대폰 메모리
export const clusterSrc = (p) => p.small || p.file;
// 시대 한 줄 판 아래 수록곡: 타이틀곡은 ★
export function trackLines(era) {
  const ts = era && Array.isArray(era.tracks) ? era.tracks : [];
  return ts
    .map((t) => (typeof t === 'string' ? { name: t, lead: false } : { name: String(t.title ?? t.name ?? ''), lead: !!(t.title_track ?? t.lead) }))
    .filter((t) => t.name)
    .map((t) => (t.lead ? `★ ${t.name}` : t.name));
}
export const trackHead = (era) => (era && era.album_kind) || '';

// 구독자 수: 100000 → '10만', 392000 → '39만 2천'
export function fmtSubs(n) {
  n = Math.floor(Number(n) || 0);
  const man = Math.floor(n / 1e4);
  const chun = Math.floor((n % 1e4) / 1e3);
  return man ? `${fmtN(man)}만${chun ? ` ${chun}천` : ''}` : fmtN(n);
}
const fmtPeriod = (p) => String(p || '').replace(/-/g, '.');
// 기념패(유튜브 버튼 모양 — 12-22 사용자가 준 실물 사진 두 장(은 · 금)을 따라 함): 10만 은 · 100만 금은 실물 문구 그대로,
// 200만은 유튜브가 주는 버튼이 없는 단계라 리센느 분홍빛 로즈골드 + 맨 아래 유튜브 로고 대신 '리마인 일동'
const commas = (n) => String(Math.floor(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export function plaqueFace(m, name) {
  const subs = Number(m && m.subs) || 0;
  const tier = subs >= 2000000 ? 'rose' : subs >= 1000000 ? 'gold' : 'silver';
  return { tier, lines: ['Presented to', name || '', `For passing ${commas(subs)} subscribers`], bottom: tier === 'rose' ? '리마인 일동' : 'YouTube' };
}
// 안원잘부관: 큰 화면 슬라이드 · TV 16(2000만 · 1000만) · 장 6 · 본편 · 쇼츠 묶음(날짜 순, 하나도 빠짐없이) · 구석 4 · 구독자의 길 25 · 기념패 3
export function layoutAw(D) {
  const A = D.AWS;
  if (!A) return null;
  const S = (kind) => SLOTS.filter((s) => s.kind === kind);
  const one = (id) => SLOTS.find((s) => s.id === id) || null;
  const vById = new Map(A.VIDEOS.map((v) => [v.id, v]));
  const dt = (v) => `${v.date} ${v.time || ''}`;
  const byDT = (a, b) => (dt(a) < dt(b) ? -1 : dt(a) > dt(b) ? 1 : byId(a, b));
  const mainsV = A.VIDEOS.filter((v) => v.kind !== 'short').sort(byDT);
  const shortsV = A.VIDEOS.filter((v) => v.kind === 'short').sort(byDT);
  const pack = (slot, vs, w, h) => (slot ? { slot, videos: vs, placed: packCluster(slot, vs.map((v) => ({ ...v, w, h }))) } : { slot: null, videos: vs, placed: [] });
  const mains = pack(one('aw-mains'), mainsV, 16, 9);
  const shorts = pack(one('aw-shorts'), shortsV, 9, 16);
  const screen = one('aw-screen');
  const chapters = S('aw-chapter')
    .sort((a, b) => a.order - b.order)
    .filter((s) => A.CHAPTERS[s.order])
    .map((s) => ({ slot: s, ch: A.CHAPTERS[s.order], video: vById.get(A.CHAPTERS[s.order].rep) || null }));
  const reached = (a, b) => (a.reached < b.reached ? -1 : a.reached > b.reached ? 1 : byId(a, b));
  const tvItems = [...(A.TWENTYM || []).map((t) => ({ ...t, level: 2000 })), ...[...(A.TENM || [])].sort(reached).map((t) => ({ ...t, level: 1000 }))];
  const sz = screen ? screen.z : 0;
  const tvSlots = S('aw-tv').sort((a, b) => Math.abs(a.z - sz) - Math.abs(b.z - sz) || b.y - a.y || byId(a, b));
  const tvs = tvSlots.slice(0, tvItems.length).map((s, i) => ({ slot: s, item: tvItems[i], video: vById.get(tvItems[i].id) || null }));
  const ms = [...(A.MILESTONES || [])].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.subs - b.subs));
  const rings = S('aw-ring')
    .sort((a, b) => a.i - b.i)
    .filter((s) => ms[s.i])
    .map((s) => ({ slot: s, m: ms[s.i] }));
  const plaques = S('aw-plaque')
    .filter((s) => ms[s.ring])
    .map((s) => ({ slot: s, m: ms[s.ring] }));
  const corners = S('aw-corner').map((s) => ({ slot: s, what: s.what }));
  // 큰 화면 슬라이드: 장마다 대표 영상(큰 그림) → 2000만 · 1000만 중 큰 그림 있는 것
  const slides = [];
  const addSlide = (id, big) => {
    const v = vById.get(id);
    if (v && big && !slides.some((x) => x.id === id)) slides.push({ id, big, title: v.title });
  };
  for (const c of A.CHAPTERS) addSlide(c.rep, c.rep_big || (vById.get(c.rep) || {}).big);
  for (const t of tvItems) addSlide(t.id, (vById.get(t.id) || {}).big);
  const pickables = [];
  const short = (t, n = 14) => (String(t).length > n ? `${String(t).slice(0, n - 1)}…` : String(t));
  if (screen) pickables.push({ id: 'aw-screen', kind: 'screen', aw: 'screen', space: screen.space, x: screen.x, z: screen.z, a: screen.a, y: screen.y, w: screen.w, h: screen.h, ref: true, label: '안원잘부' });
  for (const c of [mains, shorts])
    for (const q of c.placed) {
      const v = vById.get(q.photo.id);
      pickables.push({ id: `aw-v-${v.id}`, kind: 'photo', aw: 'video', space: c.slot.space, x: q.x, z: q.z, a: q.a, y: q.y, w: q.w, h: q.h, ref: true, label: short(v.title), v });
    }
  for (const t of tvs) pickables.push({ id: t.slot.id, kind: 'lightbox', aw: 'tv', space: t.slot.space, x: t.slot.x, z: t.slot.z, a: t.slot.a, y: t.slot.y, w: t.slot.w, h: t.slot.h, ref: true, label: `${t.item.level}만 영상`, item: t.item, v: t.video });
  for (const c of chapters) pickables.push({ id: c.slot.id, kind: 'eraline', aw: 'chapter', space: c.slot.space, x: c.slot.x, z: c.slot.z, a: c.slot.a, y: c.slot.y, w: c.slot.w, h: c.slot.h, ref: true, label: short(c.ch.title), ch: c.ch, order: c.slot.order, v: c.video });
  for (const c of corners) pickables.push({ id: c.slot.id, kind: 'eraline', aw: 'corner', what: c.what, space: c.slot.space, x: c.slot.x, z: c.slot.z, a: c.slot.a, y: c.slot.y, w: c.slot.w, h: c.slot.h, ref: true, label: { outing: '원이의 외식', tips: '원이의 팁', members: '멤버 소개', trivia: '여담' }[c.what] || '안원잘부' });
  for (const r of rings) pickables.push({ id: r.slot.id, kind: 'plinth', aw: 'ring', space: r.slot.space, x: r.slot.x, z: r.slot.z, a: r.slot.a, y: 0, ref: true, label: `구독자 ${fmtSubs(r.m.subs)}`, m: r.m });
  for (const p of plaques) pickables.push({ id: p.slot.id, kind: 'pedestal', aw: 'plaque', space: p.slot.space, x: p.slot.x, z: p.slot.z, a: p.slot.a, y: p.slot.h, ref: true, label: '기념패', m: p.m });
  return { screen, slides, sign: one('aw-sign'), onair: one('aw-onair'), tvs, chapters, mains, shorts, corners, rings, plaques, pickables };
}

// 안원잘부관 카드 — 글은 aw_story.js 자료 그대로
function awCard(p, D, opt) {
  const A = D.AWS || {};
  const asOf = A.AS_OF ? ` · ${fmtDate(A.AS_OF)} 기준` : '';
  const vById = (id) => (A.VIDEOS || []).find((v) => v.id === id) || null;
  const vcard = (v, tag) => ({ tag: tag || (v.kind === 'short' ? '안원잘부 쇼츠' : '안원잘부'), title: v.title, sub: `${fmtDate(v.date)} · 조회수 ${fmtViews(v.views)}회${asOf}`, lines: [v.guest ? `게스트 ${v.guest}` : ''], image: v.big || v.thumb, credit: '안원잘부 영상 화면', video: v.id });
  if (p.aw === 'video') return vcard(p.v);
  if (p.aw === 'screen') {
    const v = vById(opt.slide) || vById(((A.CHAPTERS || [])[0] || {}).rep);
    const c = v ? vcard(v, (A.CHANNEL && A.CHANNEL.short) || '안원잘부') : { title: (A.CHANNEL && A.CHANNEL.name) || '', lines: [] };
    if (A.CHANNEL && A.CHANNEL.intro) c.lines = [...c.lines, A.CHANNEL.intro];
    return c;
  }
  if (p.aw === 'tv') {
    const t = p.item;
    const v = p.v || {};
    return { tag: `${t.level}만 명예의 전당`, title: t.title, sub: `${fmtDate(t.uploaded)} 공개 · ${fmtDate(t.reached)} ${t.level}만`, lines: [`${t.days}일 만에 조회수 ${t.level}만`], image: v.big || v.thumb, credit: '안원잘부 영상 화면', video: t.id };
  }
  if (p.aw === 'chapter') {
    const v = p.v || {};
    return { tag: `${(p.order ?? 0) + 1}장`, title: p.ch.title, sub: fmtPeriod(p.ch.period), lines: [p.ch.line], image: p.ch.rep_big || v.big || v.thumb, credit: '안원잘부 영상 화면', video: p.ch.rep };
  }
  if (p.aw === 'corner') {
    const C = A.CORNERS || {};
    if (p.what === 'trivia') return { tag: '안원잘부', title: '여담', lines: (A.TRIVIA || []).map((t) => t.text) };
    if (p.what === 'members') {
      const m = C.members || {};
      const row = (x) => `${x.who}${x.tags && x.tags.length ? ` (${x.tags.join(' · ')})` : ''} · ${x.line}`;
      return { tag: '안원잘부', title: '멤버 소개', lines: [m.s1_order ? `시즌1 · ${m.s1_order}` : '', ...(m.s1 || []).map((x) => `시즌1 · ${row(x)}`), ...(m.s2 || []).map((x) => `시즌2 · ${row(x)}`)] };
    }
    const c = C[p.what] || {};
    return { tag: '안원잘부', title: c.title || '', lines: [c.line || '', ...(c.items || []).map((i) => [fmtDate(i.date), i.title, i.guest].filter(Boolean).join(' · '))] };
  }
  if (p.aw === 'ring') return { tag: '구독자의 길', title: `구독자 ${fmtSubs(p.m.subs)}`, sub: fmtDate(p.m.date), lines: [p.m.note || ''] };
  if (p.aw === 'plaque') {
    const tier = plaqueFace(p.m, '').tier;
    const how = tier === 'silver' ? '유튜브 실버 버튼 모양으로 만든 기념패예요' : tier === 'gold' ? '유튜브 골드 버튼 모양으로 만든 기념패예요' : '유튜브는 200만 버튼이 없어서, 리마인이 리센느 분홍빛 로즈골드로 만든 기념패예요';
    return { tag: '기념패', title: `구독자 ${fmtSubs(p.m.subs)}`, sub: fmtDate(p.m.date), lines: [how, p.m.note || ''].filter(Boolean) };
  }
  return { title: p.label || '', lines: [] };
}

// 기념패 판 색: 실물 사진(은 = 밝은 결 알루미늄 위 볼록한 회갈색 단추 · 금 = 결 있는 금판에 오목한 창 + 밝은 세모)
const PLAQUE_TONE = {
  silver: { base: ['#eceef0', '#d5d7db', '#b7bac0'], band: 'rgba(255,255,255,0.5)', icon: ['#9b958b', '#79736a'], side: '#5d5850', ink: '#696661', logo: '#76736e', recess: false, edge: '#c4c7cc' },
  gold: { base: ['#ead193', '#d3b16c', '#b38e4b'], band: 'rgba(255,246,218,0.45)', icon: ['#ad9b62', '#94824f'], tri: ['#e6c39a', '#c99c6c'], ink: '#fffaf0', logo: '#fffaf0', recess: true, edge: '#c6a25e' },
  rose: { base: ['#f3d6cb', '#e2b5a7', '#c79488'], band: 'rgba(255,242,236,0.5)', icon: ['#cd9a8e', '#b48176'], tri: ['#f7ddd4', '#e5b9ad'], ink: '#fffaf7', logo: '#fffaf7', recess: true, edge: '#d8a999' },
};
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function triPath(g, x0, y0, x1, y1) {
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, (y0 + y1) / 2);
  g.lineTo(x0, y1);
  g.closePath();
}
// 결 있는 금속(가로로 가는 결 + 비스듬한 밝은 띠) — 같은 그림이 늘 나오게 씨앗 고정
function brushed(g, W, H, T, seed = 7) {
  let sd = seed >>> 0;
  const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const base = g.createLinearGradient(0, 0, W * 0.35, H);
  base.addColorStop(0, T.base[0]);
  base.addColorStop(0.55, T.base[1]);
  base.addColorStop(1, T.base[2]);
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  const band = g.createLinearGradient(0, H * 0.18, W * 0.5, H * 0.72);
  band.addColorStop(0, 'rgba(255,255,255,0)');
  band.addColorStop(0.48, T.band);
  band.addColorStop(0.62, 'rgba(255,255,255,0)');
  g.fillStyle = band;
  g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y++) {
    const a = rnd() * 0.06;
    g.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 0.7})`;
    g.fillRect(0, y, W, 1);
  }
  for (let k = 0; k < 520; k++) {
    const y = rnd() * H;
    const x = rnd() * W * 0.8;
    const l = W * (0.15 + rnd() * 0.7);
    g.fillStyle = rnd() < 0.55 ? `rgba(255,255,255,${0.05 + rnd() * 0.09})` : `rgba(0,0,0,${0.03 + rnd() * 0.06})`;
    g.fillRect(x, y, l, 1);
  }
}
// 판 한 장 그리기(W × H 캔버스, 실물 사진의 자리 비율 그대로)
function paintPlaque(g, W, H, face) {
  const T = PLAQUE_TONE[face.tier];
  const bg = document.createElement('canvas');
  bg.width = W;
  bg.height = H;
  brushed(bg.getContext('2d'), W, H, T, face.tier === 'silver' ? 7 : face.tier === 'gold' ? 11 : 23);
  g.save();
  g.drawImage(bg, 0, 0);
  // 큰 재생 단추: 가운데 · 위에서 35%
  const iw = W * 0.54;
  const ih = iw * 0.7;
  const ix = (W - iw) / 2;
  const iy = H * 0.35 - ih / 2;
  const ir = ih * 0.27;
  const tx0 = W / 2 - iw * 0.075;
  const tx1 = W / 2 + iw * 0.165;
  const ty0 = H * 0.35 - ih * 0.205;
  const ty1 = H * 0.35 + ih * 0.205;
  if (!T.recess) {
    // 은: 판 위에 붙은 볼록한 단추(오른쪽 · 아래로 두께와 그림자)
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.32)';
    g.shadowBlur = W * 0.025;
    g.shadowOffsetX = W * 0.012;
    g.shadowOffsetY = W * 0.014;
    roundRect(g, ix + W * 0.009, iy + W * 0.008, iw, ih, ir);
    g.fillStyle = T.side;
    g.fill();
    g.restore();
    const ig = g.createLinearGradient(0, iy, 0, iy + ih);
    ig.addColorStop(0, T.icon[0]);
    ig.addColorStop(1, T.icon[1]);
    roundRect(g, ix, iy, iw, ih, ir);
    g.fillStyle = ig;
    g.fill();
    g.save();
    roundRect(g, ix, iy, iw, ih, ir);
    g.clip();
    g.globalAlpha = 0.35;
    g.drawImage(bg, 0, 0);
    g.globalAlpha = 1;
    g.fillStyle = ig;
    g.globalAlpha = 0.72;
    g.fillRect(ix, iy, iw, ih);
    g.globalAlpha = 1;
    g.lineWidth = W * 0.006;
    g.strokeStyle = 'rgba(255,255,255,0.28)';
    roundRect(g, ix + 1, iy + 1, iw - 2, ih - 2, ir);
    g.stroke();
    g.restore();
    // 세모는 뚫려서 뒤의 판이 보임 + 왼쪽 · 위 안쪽 벽 그늘
    g.save();
    triPath(g, tx0, ty0, tx1, ty1);
    g.clip();
    g.drawImage(bg, 0, 0);
    g.shadowColor = 'rgba(0,0,0,0.45)';
    g.shadowBlur = W * 0.012;
    g.shadowOffsetX = W * 0.006;
    g.shadowOffsetY = W * 0.006;
    g.beginPath();
    g.rect(0, 0, W, H);
    g.moveTo(tx0, ty0);
    g.lineTo(tx0, ty1);
    g.lineTo(tx1, (ty0 + ty1) / 2);
    g.closePath();
    g.fillStyle = '#000';
    g.fill('evenodd');
    g.restore();
  } else {
    // 금 · 로즈골드: 판에 파인 오목한 창(위 · 왼쪽 안 그늘, 아래 테 빛) + 그 안에 밝은 세모가 도드라짐
    const ig = g.createLinearGradient(0, iy, 0, iy + ih);
    ig.addColorStop(0, T.icon[1]);
    ig.addColorStop(1, T.icon[0]);
    roundRect(g, ix, iy, iw, ih, ir);
    g.fillStyle = ig;
    g.fill();
    g.save();
    roundRect(g, ix, iy, iw, ih, ir);
    g.clip();
    g.globalAlpha = 0.25;
    g.drawImage(bg, 0, 0);
    g.globalAlpha = 1;
    g.shadowColor = 'rgba(40,25,5,0.5)';
    g.shadowBlur = W * 0.02;
    g.shadowOffsetX = W * 0.008;
    g.shadowOffsetY = W * 0.011;
    g.beginPath();
    g.rect(-W, -H, W * 3, H * 3);
    g.moveTo(ix + ir, iy);
    g.arcTo(ix, iy, ix, iy + ih, ir);
    g.arcTo(ix, iy + ih, ix + iw, iy + ih, ir);
    g.arcTo(ix + iw, iy + ih, ix + iw, iy, ir);
    g.arcTo(ix + iw, iy, ix, iy, ir);
    g.closePath();
    g.fillStyle = '#000';
    g.fill('evenodd');
    g.restore();
    const rim = g.createLinearGradient(ix, iy, ix + iw * 0.4, iy + ih * 1.2);
    rim.addColorStop(0, 'rgba(0,0,0,0.25)');
    rim.addColorStop(1, 'rgba(255,255,255,0.6)');
    g.lineWidth = W * 0.005;
    g.strokeStyle = rim;
    roundRect(g, ix, iy, iw, ih, ir);
    g.stroke();
    g.save();
    g.shadowColor = 'rgba(40,25,5,0.4)';
    g.shadowBlur = W * 0.01;
    g.shadowOffsetX = W * 0.004;
    g.shadowOffsetY = W * 0.006;
    const tg = g.createLinearGradient(tx0, ty0, tx1, ty1);
    tg.addColorStop(0, T.tri[0]);
    tg.addColorStop(1, T.tri[1]);
    triPath(g, tx0, ty0, tx1, ty1);
    g.fillStyle = tg;
    g.fill();
    g.restore();
  }
  // 글: Presented to · 채널 이름 · For passing … subscribers
  g.fillStyle = T.ink;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  const fitW = (txt, weight, size, max) => {
    let z = size;
    g.font = `${weight} ${z}px ${SANS}`;
    while (g.measureText(txt).width > max && z > 8) {
      z -= 1;
      g.font = `${weight} ${z}px ${SANS}`;
    }
  };
  fitW(face.lines[0], 500, W * 0.026, W * 0.8);
  g.fillText(face.lines[0], W / 2, H * 0.705);
  fitW(face.lines[1], 600, W * 0.04, W * 0.86);
  g.fillText(face.lines[1], W / 2, H * 0.748);
  fitW(face.lines[2], 500, W * 0.035, W * 0.84);
  g.fillText(face.lines[2], W / 2, H * 0.79);
  // 맨 아래: 유튜브 로고(작은 단추 + 글자) · 200만은 '리마인 일동'
  g.fillStyle = T.logo;
  if (face.bottom === 'YouTube') {
    g.font = `800 ${W * 0.072}px ${SANS}`;
    if ('letterSpacing' in g) g.letterSpacing = `${-W * 0.003}px`;
    const tw = g.measureText('YouTube').width;
    const lw = W * 0.1;
    const lh = lw * 0.7;
    const gap = W * 0.014;
    const x0 = W / 2 - (lw + gap + tw) / 2;
    const cy = H * 0.885;
    roundRect(g, x0, cy - lh / 2, lw, lh, lh * 0.27);
    g.fill();
    g.save();
    triPath(g, x0 + lw * 0.41, cy - lh * 0.21, x0 + lw * 0.65, cy + lh * 0.21);
    g.clip();
    g.drawImage(bg, 0, 0);
    g.restore();
    g.textAlign = 'left';
    g.fillText('YouTube', x0 + lw + gap, cy + W * 0.025);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  } else {
    g.font = `700 ${W * 0.05}px ${SERIF}`;
    g.fillText(face.bottom, W / 2, H * 0.9);
  }
  // 두꺼운 판의 모서리: 위 · 왼쪽은 밝게, 아래 · 오른쪽은 어둡게
  g.lineWidth = W * 0.008;
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.beginPath();
  g.moveTo(0, H);
  g.lineTo(0, 0);
  g.lineTo(W, 0);
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,0.22)';
  g.beginPath();
  g.moveTo(W, 0);
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.stroke();
  g.restore();
}

export const totalsLine = (T) => `시상식 상 ${T.awards}개 · 음악방송 1위 통산 ${T.wins}회`;

// 쉼터 화면: 영상 그림 격자(4 × 3)
function screenTiles(slot, videos) {
  const n = videos.length;
  if (!n) return [];
  const cols = Math.min(4, n);
  const rows = Math.min(3, Math.ceil(n / cols));
  const pad = 0.12;
  const gut = 0.05;
  let tw = (slot.w - pad * 2 - gut * (cols - 1)) / cols;
  let th = (tw * 9) / 16;
  const maxH = slot.h - pad * 2;
  if (rows * th + (rows - 1) * gut > maxH) {
    th = (maxH - (rows - 1) * gut) / rows;
    tw = (th * 16) / 9;
  }
  const rx = Math.cos(slot.a);
  const rz = -Math.sin(slot.a);
  return videos.slice(0, cols * rows).map((v, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const u = (col - (cols - 1) / 2) * (tw + gut);
    const y = slot.y + ((rows - 1) / 2 - row) * (th + gut);
    return { x: slot.x + rx * u, z: slot.z + rz * u, y, a: slot.a, u, w: tw, h: th, video: v, col, row };
  });
}

// 전시물 배치 · 사진 나누기 — 같은 사진은 한 번만. 순서: 큰 날 빛 상자 → 빛의 벽(시상식 → 1위 날) → 빛 상자 채우기 → 시대 사진 묶음
export function layoutExhibits(D) {
  const used = new Set();
  const free = (p) => !used.has(p.id);
  const take = (p) => {
    used.add(p.id);
    return p;
  };
  const eraIds = new Set(D.ERAS.map((e) => e.id));
  const first = D.ERAS.length ? D.ERAS[0].id : null;
  const eraOf = new Map(D.ERAS.map((e) => [e.id, e]));
  const homeEra = (p) => (p.era === 'pre' ? first : eraIds.has(p.era) ? p.era : eraOfDate(D.ERAS, p.date) || first);
  const eraPhotos = new Map(D.ERAS.map((e) => [e.id, []]));
  for (const p of D.POOL) {
    const h = homeEra(p);
    if (eraPhotos.has(h)) eraPhotos.get(h).push(p);
  }
  for (const list of eraPhotos.values()) list.sort((a, b) => byDate(a, b) || byId(a, b));

  // 빛 상자 사진 고르기: 큰 판 → 세로 사진(빛 상자가 세로) → 공식 · 현장 사진 → 같은 멤버 혼자 사진이 겹치지 않게
  const seen = new Map();
  // 빛 상자 고르기 점수(낮을수록 먼저): 큰 판 · 단체(사용자 12-21 "KGMA · 멜론뮤직어워드 사진은 단체로") · 세로 · 공식 · 같은 멤버 겹침 덜함
  // 혼자 사진: 해시태그로 한 명이거나, 해시태그가 없어도 눈으로 센 사람 수(people)가 1 — 사용자 12-21 '2024.08.20 미나미 단독 말고 단체'
  const solo = (p) => !!((p.names && p.names.length === 1) || p.people === 1);
  const score = (p) => (p.big ? 0 : 100) + (solo(p) ? 150 : 0) + (p.h >= p.w * 0.95 ? 0 : 20) + (KIND_RANK[p.kind] ?? 6) * 2 + (solo(p) ? (seen.get(p.names[0]) || 0) * 3 : 0);
  const best = (list) => {
    let b = null;
    for (const p of list) if (!b || score(p) < score(b) || (score(p) === score(b) && (byDate(p, b) || byId(p, b)) < 0)) b = p;
    return b;
  };
  const note = (p) => {
    if (p.names && p.names.length === 1) seen.set(p.names[0], (seen.get(p.names[0]) || 0) + 1);
  };
  const storySlots = (id) => SLOTS.filter((s) => s.kind === 'lightbox' && s.space === 'story' && s.era === id).sort(byId);

  // 1) 큰 날 사진 — 그날 사진 중 설명의 행사 이름이 큰 날 글에 있는 것 먼저(같은 날 다른 행사 사진은 뒤로)
  const rel = (d, p) => {
    const ev = captionEvent(p.caption);
    if (!ev || ev === '올린 날') return 1;
    return `${d.title} ${d.line}`.includes(ev) ? 0 : 2;
  };
  // 큰 날 고르기: 시대마다 칸 수만큼 — '첫' · '관왕' 날 먼저, 같으면 날짜 순. 1000일은 1000일 방에 있어 뺌
  const dayPri = (d) => (/첫|관왕/.test(d.title) ? 0 : 1);
  const gapDays = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) / 864e5;
  // 같은 시대 두 빛 상자가 같은 날 · 같은 게시물 사진이 되지 않게
  const clash = (list, q) => list.some((b) => b.photo && (b.photo.date === q.date || postKey(b.photo) === postKey(q)));
  const boxes = new Map();
  for (const era of D.ERAS) {
    const n = storySlots(era.id).length;
    const days = D.DAYS.filter((d) => eraOfDate(D.ERAS, d.date) === era.id && d.day !== 1000)
      .sort((a, b) => dayPri(a) - dayPri(b) || byDate(a, b))
      .slice(0, n)
      .sort(byDate);
    const list = [];
    for (const d of days) {
      const pool = (eraPhotos.get(era.id) || []).filter((q) => free(q) && !clash(list, q));
      // 그날 단체 사진(설명의 행사 이름이 큰 날 글에 있는 것 먼저) — 혼자 사진은 큰 날에 걸지 않음(사용자 12-21 '단독 말고 단체')
      const same = pool.filter((q) => q.date === d.date && !solo(q));
      let p = null;
      if (same.length) {
        const top = Math.min(...same.map((q) => rel(d, q)));
        p = best(same.filter((q) => rel(d, q) === top));
      }
      // 없으면 ±3일 안 단체 사진(가까운 날 먼저)
      if (!p) {
        const near = pool.filter((q) => !solo(q) && (q.members === '단체' || q.members === '여럿' || q.people >= 2) && gapDays(q.date, d.date) <= 3);
        const g0 = Math.min(...near.map((q) => gapDays(q.date, d.date)));
        p = best(near.filter((q) => gapDays(q.date, d.date) === g0));
      }
      // 그래도 없으면 글만 빛 상자(큰 날짜 · 제목 · 한 줄)
      list.push({ day: d, photo: p ? take(p) : null });
      if (p) note(p);
    }
    boxes.set(era.id, list);
  }

  // 2) 빛의 벽 빛 상자(12-22 '오른쪽 벽면 두개다 AAA 사진이니까 좀 그러네'): 시상식마다 한 장 — 최근 시상식부터 넷까지(그 시상식 가장 좋은 단체 사진)
  //    → 남은 칸은 1위 날 음악방송 사진(날짜마다 돌아가며) → 그래도 없으면 빈 상자. 놓는 차례는 날짜 순, 카드는 그 시상식 상 전부
  const wallSlots = ['n1', 'n2', 'n3', 's3', 's2', 's1'].map((k) => SLOTS.find((s) => s.id === `lb-wall-${k}`)).filter(Boolean); // 걷는 차례(북벽 서→동, 남벽 동→서)
  const spread = (cands, n) => {
    const groups = new Map();
    for (const p of cands) {
      if (!groups.has(p.date)) groups.set(p.date, []);
      groups.get(p.date).push(p);
    }
    for (const g of groups.values()) g.sort((a, b) => score(a) - score(b) || byId(a, b));
    const dates = [...groups.keys()].sort();
    const out = [];
    // 같은 게시물(거의 같은 사진)은 한 장만 — 사용자 12-21 "아이코닉 아티스트상은 왜 똑같은 사진 2개나"
    const post = (p) => p.id.replace(/_\d+$/, '');
    const seenPost = new Set([...used].map((id) => id.replace(/_\d+$/, '')));
    for (;;) {
      let any = false;
      for (const d of dates) {
        if (out.length >= n) break;
        const g = groups.get(d);
        while (g.length && seenPost.has(post(g[0]))) g.shift();
        if (!g.length) continue;
        const p = g.shift();
        seenPost.add(post(p));
        out.push(p);
        any = true;
      }
      if (!any || out.length >= n) break;
    }
    return out;
  };
  const evOfDate = (date) => (D.AWARDS.find((a) => a.date === date) || {}).event || null;
  const lastOf = (ev) => D.AWARDS.filter((a) => a.event === ev).reduce((m, a) => (a.date > m ? a.date : m), '');
  const cerByEv = new Map();
  for (const p of D.POOL.filter((q) => free(q) && !solo(q) && isCeremonyPhoto(q, D))) {
    const ev = evOfDate(p.date);
    if (!ev) continue;
    if (!cerByEv.has(ev)) cerByEv.set(ev, []);
    cerByEv.get(ev).push(p);
  }
  const cer = [];
  {
    const postOf = (id) => String(id).replace(/_\d+$/, '');
    const seenPost = new Set([...used].map(postOf));
    const evs = [...cerByEv.keys()].sort((a, b) => (lastOf(a) < lastOf(b) ? 1 : lastOf(a) > lastOf(b) ? -1 : a < b ? -1 : 1));
    for (const ev of evs) {
      if (cer.length >= Math.min(4, wallSlots.length)) break;
      const p = best(cerByEv.get(ev).filter((q) => !seenPost.has(postOf(q.id))));
      if (!p) continue;
      seenPost.add(postOf(p.id));
      cer.push({ type: 'ceremony', photo: take(p) });
    }
  }
  const win = spread(D.POOL.filter((p) => free(p) && !solo(p) && isWinPhoto(p, D)), wallSlots.length - cer.length).map((p) => ({ type: 'win', photo: take(p) }));
  const wallItems = [...cer, ...win].sort((a, b) => byDate(a.photo, b.photo) || byId(a.photo, b.photo));
  // 시상식 빛 상자 카드: 그 날짜가 아니라 그 시상식의 상 전부(이틀이면 날짜 범위)
  const awardOn = (date) => {
    const event = evOfDate(date);
    if (!event) return null;
    const list = D.AWARDS.filter((a) => a.event === event);
    return { date, event, names: list.map((a) => a.name), dates: [...new Set(list.map((a) => a.date))].sort() };
  };

  // 3) 남은 빛 상자(큰 날이 모자란 시대만): 그 시대 가장 좋은 사진(같은 날 · 같은 게시물은 피함) → 없으면 빈 빛
  for (const era of D.ERAS) {
    const list = boxes.get(era.id);
    const n = storySlots(era.id).length;
    while (list.length < n) {
      const all = (eraPhotos.get(era.id) || []).filter(free);
      const p = best(all.filter((q) => !clash(list, q))) || best(all);
      list.push({ day: null, photo: p ? take(p) : null });
      if (p) note(p);
    }
  }
  const lightboxes = [];
  for (const era of D.ERAS) {
    const list = boxes.get(era.id);
    storySlots(era.id).forEach((s, i) => {
      const b = list[i] || { day: null, photo: null };
      lightboxes.push({ slot: s, space: 'story', era: era.id, type: b.day ? 'day' : b.photo ? 'photo' : 'empty', day: b.day, photo: b.photo, award: null, win: null });
    });
  }
  wallSlots.forEach((s, i) => {
    const it = wallItems[i];
    lightboxes.push({
      slot: s,
      space: 'wall',
      era: it ? homeEra(it.photo) : null,
      type: it ? it.type : 'empty',
      day: null,
      photo: it ? it.photo : null,
      award: it && it.type === 'ceremony' ? awardOn(it.photo.date) : null,
      win: it && it.type === 'win' ? D.WINS.find((w) => w.date === it.photo.date) || null : null,
    });
  });

  // 4) 시대 사진 묶음: 남은 사진 모두, 날짜 순
  const clusters = [];
  for (const s of SLOTS.filter((x) => x.kind === 'cluster')) {
    if (!eraOf.has(s.era)) continue;
    const photos = (eraPhotos.get(s.era) || []).filter(free);
    photos.forEach(take);
    clusters.push({ slot: s, era: s.era, photos, placed: packCluster(s, photos) });
  }

  const eralines = SLOTS.filter((s) => s.kind === 'eraline' && eraOf.has(s.era)).map((s) => ({ slot: s, era: eraOf.get(s.era) }));
  const plinths = SLOTS.filter((s) => s.kind === 'plinth' && eraOf.has(s.era)).map((s) => ({ slot: s, era: eraOf.get(s.era) }));

  // 5) 빛의 벽 칸(12-22 '어워즈 별로 모아놓자'): 시상식별 묶음 — 최근 시상식부터 아래 줄 왼쪽, 한 줄 안에 붙여 · 같은 줄 묶음 사이 한 칸 비움 ·
  //    안 들어가면 다음 줄 → 음악방송 1위(날짜 순)는 상 묶음 다음 줄부터 → 빈 칸. 묶음마다 시상식 이름판(이름 · 날짜, 묶음 폭 가운데 · 칸 아래 선반 앞)
  const cw = SLOTS.find((s) => s.kind === 'cellwall');
  let cellwall = null;
  if (cw) {
    const ord = wallOrder(D.AWARDS, [], cw.cols, cw.rows); // 1위 판은 칸 벽에서 빠져 1위 진열장으로(12-22 '너무 위에 있어서 보기 어려운데')
    const cells = gridCells(cw, ord.items);
    const groups = ord.groups.map((g) => {
      const cs = g.cells.map((k) => cells[k]);
      const a = cs[0];
      const b = cs[cs.length - 1];
      return { event: g.event, dates: g.dates, text: groupText(g.event, g.dates), cells: cs, row: a.row, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, a: a.a, y: a.y - cw.cell / 2, w: cs.length * cw.cell - cw.gap - 0.16 };
    });
    cellwall = { slot: cw, cells, items: ord.items.filter(Boolean), groups };
  }
  // 1위 진열장(12-22): 방 가운데 낮은 유리 진열장에 1위를 날짜 순 한 줄로 — 방송마다 트로피 모양(사진 받은 방송은 실물, 나머지는 '1위' 판)
  const wcs = SLOTS.find((s) => s.kind === 'wincase');
  let wincase = null;
  if (wcs) {
    const n = D.WINS.length;
    const span = wcs.len - 0.5;
    const items = D.WINS.map((w, i) => {
      const u = n > 1 ? -span / 2 + (span * i) / (n - 1) : 0;
      const kind = showKind(w.show);
      return { win: w, kind, text: showText(kind, w), x: wcs.x + Math.cos(wcs.a) * u, y: wcs.deck, z: wcs.z - Math.sin(wcs.a) * u, a: wcs.a };
    });
    wincase = { slot: wcs, items };
  }
  const plaque = cw && D.TOTALS ? { x: cw.x + Math.sin(cw.a) * 2.4, z: cw.z + Math.cos(cw.a) * 2.4, a: cw.a, w: 2.6, h: 0.42, text: totalsLine(D.TOTALS) } : null;

  const pedestal = SLOTS.find((s) => s.kind === 'pedestal') || null;
  const scr = SLOTS.find((s) => s.kind === 'screen');
  const aw = layoutAw(D);
  const screen = scr && !aw ? { slot: scr, tiles: screenTiles(scr, (D.AW.videos || []).slice(0, 12)) } : null;
  const signs = SLOTS.filter((s) => s.kind === 'sign' && SPACE_NAME[s.to]).map((s) => ({ slot: s, text: SPACE_NAME[s.to] }));

  // ── 보기 자리(plan.pickNear 용) ──
  const pickables = [];
  const evName = (p) => {
    const ev = captionEvent(p.caption);
    return ev && ev !== '올린 날' ? ev : '';
  };
  const short = (s, n = 14) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  for (const c of clusters)
    for (const q of c.placed)
      pickables.push({ id: `photo-${q.photo.id}`, kind: 'photo', space: c.slot.space, x: q.x, z: q.z, a: q.a, y: q.y, w: q.w, h: q.h, ref: true, label: short(evName(q.photo) || eraOf.get(c.era).title), era: c.era, photo: q.photo });
  for (const b of lightboxes) {
    if (!b.photo && !b.day) continue;
    const s = b.slot;
    const label = b.day ? b.day.title : b.award ? b.award.event : b.win ? `${b.win.show} 1위` : evName(b.photo) || (eraOf.get(b.era) || {}).title || '사진';
    pickables.push({ id: s.id, kind: 'lightbox', space: b.space, x: s.x, z: s.z, a: s.a, y: s.y, w: s.w, h: s.h, ref: true, label: short(label), era: b.era, type: b.type, day: b.day, photo: b.photo, award: b.award, win: b.win });
  }
  for (const e of eralines) pickables.push({ id: e.slot.id, kind: 'eraline', space: e.slot.space, x: e.slot.x, z: e.slot.z, a: e.slot.a, y: e.slot.y, w: e.slot.w, h: e.slot.h, ref: true, label: short(e.era.title), era: e.era.id });
  for (const p of plinths) pickables.push({ id: p.slot.id, kind: 'plinth', space: p.slot.space, x: p.slot.x, z: p.slot.z, a: p.slot.a, y: p.slot.h, ref: true, label: short(scentName(p.era.scent)), era: p.era.id });
  if (cellwall) {
    // 상(12-22): 시상식 묶음마다 보기 자리(묶음 가운데) — 카드 = 시상식 이름 · 날짜 · 상 이름 전부 · 그 시상식 단체 사진.
    // '보기'는 높이를 모르고 가로 자리로만 고름 → 아래 줄 묶음과 가로 자리가 같아 앞에 서도 안 잡히는 위 칸 묶음은 그 아래 묶음 카드 끝에 붙임(above)
    const photoOf = (dates) => best(D.POOL.filter((q) => dates.includes(q.date) && !solo(q) && isCeremonyPhoto(q, D)));
    const gp = [...cellwall.groups]
      .sort((p, q) => p.row - q.row || p.cells[0].col - q.cells[0].col)
      .map((g) => ({ id: `cellg-${g.row}-${g.cells[0].col}`, kind: 'cell', space: cw.space, x: g.x, z: g.z, a: g.a, y: g.cells[0].y, w: g.w, h: cw.cell, ref: true, label: short(g.event, 16), items: g.cells.map((c) => c.item), group: { event: g.event, dates: g.dates }, photo: photoOf(g.dates), above: [] }));
    for (let changed = true; changed; ) {
      changed = false;
      for (const p of gp) {
        if (p.gone) continue;
        const me = { x: p.x + Math.sin(p.a) * 1.5, z: p.z + Math.cos(p.a) * 1.5, a: p.a + Math.PI };
        const got = pickNear(gp.filter((q) => !q.gone), me);
        if (got && got !== p) {
          got.above.push({ event: p.group.event, dates: p.group.dates, names: p.items.map((it) => it.name) }, ...p.above);
          p.gone = true;
          changed = true;
        }
      }
    }
    for (const p of gp) {
      if (p.gone) continue;
      delete p.gone;
      pickables.push(p);
    }
    // 1위 판(맨 위 줄): 1위끼리 세로 줄마다 — 높이 있어 벽에서 3m 물러선 자리(트로피 앞에선 상 카드, 물러서면 1위 카드)
    const byCol = new Map();
    for (const c of cellwall.cells) {
      if (!c.item || c.item.type !== 'win') continue;
      if (!byCol.has(c.col)) byCol.set(c.col, []);
      byCol.get(c.col).push(c);
    }
    const BACK = 3.0;
    for (const [col, list] of [...byCol.entries()].sort((p, q) => p[0] - q[0])) {
      list.sort((p, q) => p.row - q.row);
      const c0 = list[0];
      pickables.push({ id: `cells-${col}`, kind: 'cell', space: cw.space, x: c0.x + Math.sin(c0.a) * BACK, z: c0.z + Math.cos(c0.a) * BACK, a: c0.a, y: list.reduce((s, c) => s + c.y, 0) / list.length, w: c0.size, h: c0.size * list.length, ref: true, label: '1위 기록', items: list.map((c) => c.item) });
    }
  }
  // 1위 진열장 보기: 진열장 길이를 따라 셋(어디 서도 · 톡 눌러도 잡힘) — 카드는 같음(음악방송 1위 · 통산 N회 · 방송 · 날짜 목록 · 1위 날 사진)
  if (wincase) {
    const s = wincase.slot;
    const ph = best(D.POOL.filter((q) => !solo(q) && isWinPhoto(q, D)));
    [-s.len / 3, 0, s.len / 3].forEach((u, k) => pickables.push({ id: `wincase-${k}`, kind: 'pedestal', wincase: true, space: s.space, x: s.x + Math.cos(s.a) * u, z: s.z - Math.sin(s.a) * u, a: s.a, y: s.h, ref: true, label: '음악방송 1위', items: wincase.items.map((it) => it.win), photo: ph }));
  }
  if (pedestal) pickables.push({ id: pedestal.id, kind: 'pedestal', space: pedestal.space, x: pedestal.x, z: pedestal.z, a: pedestal.a, y: pedestal.base + pedestal.h, ref: true, label: '응원봉' });
  if (screen) for (const t of screen.tiles) pickables.push({ id: `aw-${t.video.id}`, kind: 'screen', space: screen.slot.space, x: t.x, z: t.z, a: t.a, y: t.y, w: t.w, h: t.h, ref: true, label: '안원잘부', video: t.video });

  if (aw) pickables.push(...aw.pickables);
  return { clusters, lightboxes, eralines, plinths, cellwall, wincase, plaque, pedestal, screen, signs, pickables, aw };
}

// '보기' 카드 글: { tag, title, sub, lines[], image?, credit?, video?, color? } — 금지어가 든 줄은 뺌
export function makeCard(p, D, opt = {}) {
  const era = D.ERAS.find((e) => e.id === p.era) || null;
  const color = era ? era.color : undefined;
  const photoBits = (ph) => (ph ? { image: ph.big || ph.file, credit: ph.credit || '' } : {});
  const photoCard = (ph) => {
    const ev = captionEvent(ph.caption);
    return { tag: era ? era.title : '', title: ev && ev !== '올린 날' ? ev : '', sub: ph.caption || fmtDate(ph.date), lines: ph.names && ph.names.length ? [ph.names.join(' · ')] : [], ...photoBits(ph), color };
  };
  const itemLine = (it) => (it.type === 'award' ? `${fmtDate(it.date)} · ${it.event} · ${it.name}` : `${fmtDate(it.date)} · ${it.show} 1위 · ${it.song}`);
  let c;
  if (p.aw) c = awCard(p, D, opt);
  else if (p.kind === 'photo') c = photoCard(p.photo);
  else if (p.kind === 'lightbox') {
    if (p.day) c = { tag: era ? era.title : '', title: p.day.title, sub: `${fmtDate(p.day.date)} · ${fmtN(p.day.day)}일째`, lines: [p.day.line], ...photoBits(p.photo), color };
    else if (p.award) c = { tag: '시상식', title: p.award.event, sub: dateRange(p.award.dates || [p.award.date]), lines: p.award.names.slice(), ...photoBits(p.photo) };
    else if (p.win) c = { tag: '음악방송 1위', title: `${p.win.show} 1위`, sub: `${fmtDate(p.win.date)} · ${p.win.song}`, lines: [p.win.note], ...photoBits(p.photo) };
    else c = photoCard(p.photo);
  } else if (p.kind === 'plinth' && era) c = { tag: era.title, title: scentName(era.scent), sub: `${fmtDate(era.start)}부터`, lines: [era.line], color };
  else if (p.kind === 'eraline' && era) {
    const days = D.DAYS.filter((d) => eraOfDate(D.ERAS, d.date) === era.id).map((d) => `${fmtDate(d.date)} · ${d.title}`);
    c = { tag: scentName(era.scent), title: era.title, sub: `${fmtDate(era.start)} · ${fmtN(era.day)}일째`, lines: [era.line, ...days], color };
  } else if (p.kind === 'cell' && p.group) {
    // 시상식 묶음(12-22): 시상식 이름 · 날짜(이틀이면 범위) · 그 시상식 상 이름 전부 · 그 시상식 단체 사진 — 겹친 위 칸 묶음은 끝에 '위 칸 · …'
    const lines = p.items.map((it) => it.name);
    for (const u of p.above || []) lines.push(`위 칸 · ${u.event} · ${dateRange(u.dates)}`, ...u.names);
    c = { tag: '시상식', title: p.group.event, sub: dateRange(p.group.dates), lines, ...photoBits(p.photo) };
  } else if (p.kind === 'cell') {
    // 1위 판 세로 줄(아래 칸부터): 방송 · 날짜 · 곡 · 메모(금지어 든 메모만 뺌) — 상이 섞이면(예전 자료) 행사 · 연도 · 상 이름
    const items = p.items || [];
    const a = items.filter((it) => it.type === 'award').length;
    const w = items.length - a;
    const line = (it) =>
      it.type === 'award'
        ? `${it.event} · ${String(it.date).slice(0, 4)} · ${it.name}`
        : [`${it.show} 1위`, fmtDate(it.date), it.song, it.note && !BANNED.test(it.note) ? it.note : ''].filter(Boolean).join(' · ');
    c = { tag: '빛의 벽', title: '이 줄의 기록', sub: [a ? `상 ${a}` : '', w ? `1위 ${w}` : ''].filter(Boolean).join(' · ') + ' · 아래 칸부터', lines: items.map(line) };
  } else if (p.wincase) {
    // 1위 진열장: 음악방송 1위 · 통산 N회 · 날짜 범위 · 방송 · 날짜 · 곡(메모는 넣지 않음) · 1위 날 단체 사진
    const ws = p.items || [];
    c = { tag: '빛의 벽', title: `음악방송 1위 · 통산 ${ws.length}회`, sub: ws.length ? dateRange([ws[0].date, ws[ws.length - 1].date]) : '', lines: ws.map((w) => `${fmtDate(w.date)} · ${w.show} · ${w.song}`), ...photoBits(p.photo) };
  } else if (p.kind === 'pedestal') {
    const d = D.DAYS.find((x) => x.day === 1000) || null;
    const n = Number(opt.stars) || 0;
    c = { tag: '1000일 방', title: d ? d.title : '데뷔 1000일', sub: d ? fmtDate(d.date) : '', lines: [d ? d.line : '', n > 0 ? `천장의 작은 빛은 다녀간 리마인이에요 · ${fmtN(n)}명` : ''] };
  } else if (p.kind === 'screen') {
    const v = p.video;
    const at = D.AW && D.AW.fetched ? ` · ${D.AW.fetched} 기준` : '';
    c = { tag: (D.AW && D.AW.channel && D.AW.channel.short) || '안원잘부', title: v.title, sub: `${v.date} · 조회수 ${fmtViews(v.views)}회${at}`, lines: [], image: v.thumb, credit: '안원잘부 영상 화면', video: v.id };
  } else c = { title: p.label || '', lines: [] };
  // 다듬기: 빈 줄 · 금지어 줄 빼기
  const ok = (s) => typeof s === 'string' && s.trim() && !BANNED.test(s);
  const out = { tag: ok(c.tag) ? c.tag : '', title: ok(c.title) ? c.title : '', sub: ok(c.sub) ? c.sub : '', lines: (c.lines || []).filter(ok) };
  for (const k of ['image', 'credit', 'video', 'color']) if (c[k]) out[k] = c[k];
  return out;
}

// 별 자리: 돔(반타원) 안쪽. 앞 번호부터 차례로 '가장 덜 붐비는 곳'을 골라(후보 여덟 중) — 몇 개만 있어도 고르게,
// 많아도 무늬 없이 자연스럽게. 같은 번호는 늘 같은 자리(정해진 난수)
const hash01 = (n) => {
  let h = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const STAR_C0 = Math.cos((5 * Math.PI) / 180);
const STAR_C1 = Math.cos((76 * Math.PI) / 180);
function domePoint(u, v, dome) {
  const ct = STAR_C0 - (STAR_C0 - STAR_C1) * v;
  const s = Math.sqrt(Math.max(0, 1 - ct * ct));
  const ph = u * Math.PI * 2;
  const f = 0.955;
  return { x: dome.x + dome.r * f * s * Math.sin(ph), y: dome.y0 + (dome.top - dome.y0) * f * ct, z: dome.z + dome.r * f * s * Math.cos(ph) };
}
const starCaches = new WeakMap();
const STAR_CELL = 1.0; // 격자 칸(m) — 둘레 3×3×3 칸만 봄(별이 많아도 빠르게)
const cellKey = (a, b, c) => ((a + 512) * 1024 + (b + 512)) * 1024 + (c + 512);
export function starPos(i, dome = DOME) {
  const n = ((i % STAR_CAP) + STAR_CAP) % STAR_CAP;
  if (!starCaches.has(dome)) starCaches.set(dome, { pts: [], grid: new Map() });
  const st = starCaches.get(dome);
  const FAR = (STAR_CELL * 2) ** 2;
  while (st.pts.length <= n) {
    const m = st.pts.length;
    let best = null;
    let bd = -1;
    for (let k = 0; k < 8; k++) {
      const p = domePoint(hash01(m * 16 + k * 2 + 1), hash01(m * 16 + k * 2 + 2), dome);
      const cx = Math.floor(p.x / STAR_CELL);
      const cy = Math.floor(p.y / STAR_CELL);
      const cz = Math.floor(p.z / STAR_CELL);
      let d = FAR;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++)
          for (let c = -1; c <= 1; c++) {
            const cell = st.grid.get(cellKey(cx + a, cy + b, cz + c));
            if (!cell) continue;
            for (let q = 0; q < cell.length; q++) {
              const o = cell[q];
              const dd = (p.x - o.x) ** 2 + (p.y - o.y) ** 2 + (p.z - o.z) ** 2;
              if (dd < d) d = dd;
            }
          }
      if (d > bd) {
        bd = d;
        best = p;
      }
    }
    st.pts.push(best);
    const kk = cellKey(Math.floor(best.x / STAR_CELL), Math.floor(best.y / STAR_CELL), Math.floor(best.z / STAR_CELL));
    let cell = st.grid.get(kk);
    if (!cell) st.grid.set(kk, (cell = []));
    cell.push(best);
  }
  return st.pts[n];
}
export const visibleStars = (n, cap = STAR_CAP) => Math.max(0, Math.min(cap, Math.floor(Number(n) || 0)));

// ───────────────────────────── 그리기(three.js) ─────────────────────────────
// 이웃 공간(문으로 이어진 곳) — walk.js neighbors 와 같은 규칙
const NEIGHBORS = {};
for (const d of DOORS) {
  for (const [p, q] of [[d.a, d.b], [d.b, d.a]]) {
    NEIGHBORS[p] = NEIGHBORS[p] || [];
    if (!NEIGHBORS[p].includes(q)) NEIGHBORS[p].push(q);
  }
}
const SERIF = '"Gowun Batang", serif';
const SANS = '"Walk Sans", system-ui, sans-serif';

export async function buildExhibits(root, { renderer, camera } = {}) {
  const THREE = await import('three');
  const [data, SC, AV] = await Promise.all([loadData(), import('./scene.js').catch(() => null), import('./avatar.js').catch(() => null)]);
  const lay = layoutExhibits(data);
  const dome = (SC && SC.DOME) || DOME;
  const MOBILE = typeof matchMedia === 'function' && (matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700);
  const ANISO = renderer ? Math.min(MOBILE ? 4 : 8, renderer.capabilities.getMaxAnisotropy()) : 4;
  const PR = renderer ? renderer.getPixelRatio() : 1;
  const SRGB = THREE.SRGBColorSpace;
  const C = (hex) => new THREE.Color(hex);

  let disposed = false;
  const groups = {};
  for (const s of SPACES) {
    const g = new THREE.Group();
    g.name = `exhibits:${s.id}`;
    groups[s.id] = g;
    root.add(g);
  }
  const owned = new Set(); // 지울 것(모양 · 재질 · 그림)
  const own = (x) => (x && owned.add(x), x);
  const addTo = (space, mesh) => {
    groups[space].add(mesh);
    own(mesh.geometry);
    own(mesh.material);
    return mesh;
  };

  // 공간 밝기(scene.photoGain) — 재질 색에 곱함. 1초마다 다시 읽음
  const gainOf = (id) => {
    try {
      const g = SC && SC.photoGain ? SC.photoGain(id) : 1;
      if (Number.isFinite(g)) return g;
      if (g && Number.isFinite(g.r)) return (g.r + g.g + g.b) / 3;
    } catch {
      /* scene.js 가 아직 없음 */
    }
    return 1;
  };
  const tinted = []; // { mat, space, base: Color, k }
  const tint = (mat, space, base = '#ffffff', k = 1) => {
    tinted.push({ mat, space, base: C(base), k });
    mat.color.copy(C(base)).multiplyScalar(gainOf(space) * k);
    return mat;
  };
  const retint = () => {
    for (const t of tinted) t.mat.color.copy(t.base).multiplyScalar(gainOf(t.space) * t.k * (t.fade ?? 1));
  };

  // ── 모양 도구 ──
  const fx = (a) => Math.sin(a);
  const fz = (a) => Math.cos(a);
  const rx = (a) => Math.cos(a);
  const rz = (a) => -Math.sin(a);
  // 벽 자리 o 기준(u 오른쪽 · y 위 · n 앞) → 세계 좌표
  const at = (o, u, y, n) => [o.x + rx(o.a) * u + fx(o.a) * n, y, o.z + rz(o.a) * u + fz(o.a) * n];

  class Geo {
    constructor(alpha = false) {
      this.alpha = alpha;
      this.p = [];
      this.uv = [];
      this.c = [];
    }
    // 네 꼭짓점(앞에서 봐서 왼아래 · 오른아래 · 오른위 · 왼위), uv=[u0,v0,u1,v1], col = 색 하나 또는 꼭짓점마다
    quad(v0, v1, v2, v3, uv = [0, 0, 1, 1], col = [1, 1, 1, 1]) {
      const cs = Array.isArray(col[0]) ? col : [col, col, col, col];
      const uvs = [
        [uv[0], uv[1]],
        [uv[2], uv[1]],
        [uv[2], uv[3]],
        [uv[0], uv[3]],
      ];
      const vs = [v0, v1, v2, v3];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        this.p.push(...vs[i]);
        this.uv.push(...uvs[i]);
        const cc = cs[i];
        this.c.push(cc[0], cc[1], cc[2]);
        if (this.alpha) this.c.push(cc[3] ?? 1);
      }
    }
    // 벽에 붙은 판(가운데 u, y · 크기 w, h · 앞으로 n)
    wallQuad(o, u, y, w, h, n, uv, col) {
      this.quad(at(o, u - w / 2, y - h / 2, n), at(o, u + w / 2, y - h / 2, n), at(o, u + w / 2, y + h / 2, n), at(o, u - w / 2, y + h / 2, n), uv, col);
    }
    // 벽에 붙은 상자(뒤는 안 그림). faces: { front, top, bottom, left, right } 색
    wallBox(o, u0, u1, y0, y1, n0, n1, f) {
      const P = (u, y, n) => at(o, u, y, n);
      this.quad(P(u0, y0, n1), P(u1, y0, n1), P(u1, y1, n1), P(u0, y1, n1), undefined, f.front);
      this.quad(P(u0, y1, n1), P(u1, y1, n1), P(u1, y1, n0), P(u0, y1, n0), undefined, f.top);
      this.quad(P(u0, y0, n0), P(u1, y0, n0), P(u1, y0, n1), P(u0, y0, n1), undefined, f.bottom);
      this.quad(P(u1, y0, n1), P(u1, y0, n0), P(u1, y1, n0), P(u1, y1, n1), undefined, f.right);
      this.quad(P(u0, y0, n0), P(u0, y0, n1), P(u0, y1, n1), P(u0, y1, n0), undefined, f.left);
    }
    get empty() {
      return this.p.length === 0;
    }
    build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, this.alpha ? 4 : 3));
      g.computeBoundingSphere();
      return g;
    }
  }
  const lin = (hex, k = 1) => {
    const c = C(hex).multiplyScalar(k);
    return [c.r, c.g, c.b, 1];
  };
  const faces = (front, side, top = side, bottom = side) => ({ front, top, bottom, left: side, right: side });
  const mulCol = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] ?? 1];

  // ── 그림 도구 ──
  const canvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  const texOf = (c, { mip = true, srgb = true } = {}) => {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = SRGB;
    t.anisotropy = ANISO;
    t.generateMipmaps = mip;
    t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    return own(t);
  };
  const loadImage = (src) =>
    new Promise((res) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  // 사진 받기 줄: 한 번에 휴대폰 4장 · 컴퓨터 6장
  const IMG_MAX = MOBILE ? 4 : 6;
  let imgBusy = 0;
  const imgWait = [];
  const loadImageQ = (src) =>
    new Promise((res) => {
      const go = () => {
        imgBusy++;
        loadImage(src).then((im) => {
          imgBusy--;
          res(im);
          const next = imgWait.shift();
          if (next) next();
        });
      };
      if (imgBusy < IMG_MAX) go();
      else imgWait.push(go);
    });
  // 캔버스 만들기 — iOS 캔버스 한도에 걸리면(그림판이 안 생김) 던져서 잠시 뒤 다시 시도
  const ctx2d = (cv) => {
    const g = cv.getContext('2d');
    if (!g) throw new Error('canvas-limit');
    return g;
  };
  const freeCanvas = (cv) => {
    if (cv) {
      cv.width = 0;
      cv.height = 0;
    }
  };
  const dropTex = (t) => {
    if (!t) return;
    t.dispose();
    owned.delete(t);
  };
  // 글꼴(늦으면 기본 글꼴로 먼저 그리고, 오면 다시 그림)
  let fontsOk = false;
  const fontJob = (async () => {
    if (typeof document === 'undefined' || !document.fonts) return;
    const want = Promise.all([document.fonts.load(`700 64px ${SERIF}`), document.fonts.load(`400 64px ${SERIF}`), document.fonts.load(`500 40px ${SANS}`), document.fonts.load(`600 40px ${SANS}`), document.fonts.load(`800 40px ${SANS}`)]);
    await Promise.race([want.then(() => (fontsOk = true)), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
    return want.then(() => (fontsOk = true)).catch(() => {});
  })();
  const fit = (g, text, weight, size, family, maxW, min = 8) => {
    let s = size;
    g.font = `${weight} ${s}px ${family}`;
    while (g.measureText(text).width > maxW && s > min) {
      s -= Math.max(1, s * 0.04);
      g.font = `${weight} ${s}px ${family}`;
    }
    return s;
  };
  const wrap = (g, text, maxW) => {
    const out = [];
    let line = '';
    for (const w of String(text).split(' ')) {
      const t = line ? `${line} ${w}` : w;
      if (g.measureText(t).width > maxW && line) {
        out.push(line);
        line = w;
      } else line = t;
    }
    if (line) out.push(line);
    return out;
  };
  // 글 아틀라스(흰 글씨 · 검은 바탕 → alphaMap, 색은 재질이 정함). items: [{ w, h, draw(g, x, y, w, h) }]
  function textAtlas(items, maxW = 2048) {
    let x = 0;
    let y = 0;
    let rowH = 0;
    let W = 0;
    const pos = items.map((it) => {
      if (x + it.w > maxW && x > 0) {
        y += rowH + 2;
        x = 0;
        rowH = 0;
      }
      const p = { x, y };
      x += it.w + 2;
      rowH = Math.max(rowH, it.h);
      W = Math.max(W, x);
      return p;
    });
    const H = y + rowH;
    const c = canvas(W, H);
    const draw = () => {
      const g = c.getContext('2d');
      g.fillStyle = '#000';
      g.fillRect(0, 0, c.width, c.height);
      items.forEach((it, i) => {
        g.save();
        g.beginPath();
        g.rect(pos[i].x, pos[i].y, it.w, it.h);
        g.clip();
        g.fillStyle = '#fff';
        g.textBaseline = 'alphabetic';
        it.draw(g, pos[i].x, pos[i].y, it.w, it.h);
        g.restore();
      });
    };
    draw();
    const tex = texOf(c, { srgb: false });
    const uv = (i) => [(pos[i].x + 0.5) / c.width, 1 - (pos[i].y + items[i].h - 0.5) / c.height, (pos[i].x + items[i].w - 0.5) / c.width, 1 - (pos[i].y + 0.5) / c.height];
    // 글꼴이 늦게 오면 다시 그림
    if (!fontsOk)
      fontJob.then(() => {
        if (!fontsOk) return;
        draw();
        tex.needsUpdate = true;
      });
    return { tex, uv };
  }
  const textMat = (tex, space, color, k = 1, extra = {}) => tint(new THREE.MeshBasicMaterial({ alphaMap: tex, transparent: true, depthWrite: false, ...extra }), space, color, k);

  // 부드러운 빛 판(빛 상자 · 칸): 가운데가 밝고 가장자리로 조금 어두워짐
  const glowTex = (() => {
    const S = 128;
    const c = canvas(S, S);
    const g = c.getContext('2d');
    const im = g.createImageData(S, S);
    for (let j = 0; j < S; j++)
      for (let i = 0; i < S; i++) {
        const u = (i + 0.5) / S;
        const v = (j + 0.5) / S;
        const e = Math.min(u, 1 - u, v, 1 - v);
        const edge = 0.86 + 0.14 * Math.min(1, e / 0.18) ** 0.6;
        const r = Math.hypot(u - 0.5, (v - 0.45) * 1.1);
        const k = edge * (1.0 - 0.06 * r) * (0.985 + 0.015 * (1 - v));
        const b = Math.round(255 * Math.min(1, k));
        const o = (j * S + i) * 4;
        im.data[o] = b;
        im.data[o + 1] = b;
        im.data[o + 2] = b;
        im.data[o + 3] = 255;
      }
    g.putImageData(im, 0, 0);
    return texOf(c);
  })();
  const dotTex = (() => {
    const S = 64;
    const c = canvas(S, S);
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.35, 'rgba(255,255,255,0.5)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, S, S);
    return texOf(c);
  })();

  // 금속 · 무광 모양 셰이더(트로피 · 병마개 · 응원봉 손잡이) — 빛 계산 없이 가짜 반사
  const shadeMat = (metal, space) => {
    const m = new THREE.ShaderMaterial({
      uniforms: { uGain: { value: gainOf(space) }, uMetal: { value: metal } },
      vertexColors: true,
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying vec3 vC;
        void main() {
          vec4 p = vec4(position, 1.0); vec3 n = normal;
          #ifdef USE_INSTANCING
            p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
          #endif
          vec4 w = modelMatrix * p;
          vN = normalize(mat3(modelMatrix) * n);
          vV = normalize(cameraPosition - w.xyz);
          #ifdef USE_COLOR
            vC = color;
          #else
            vC = vec3(1.0);
          #endif
          #ifdef USE_INSTANCING_COLOR
            vC *= instanceColor;
          #endif
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uGain; uniform float uMetal;
        varying vec3 vN; varying vec3 vV; varying vec3 vC;
        void main() {
          vec3 n = normalize(vN); vec3 v = normalize(vV);
          if (!gl_FrontFacing) n = -n;
          vec3 L = normalize(vec3(0.25, 1.0, 0.45));
          float ndl = max(dot(n, L), 0.0);
          vec3 r = reflect(-v, n);
          float env = smoothstep(-0.35, 0.9, r.y);
          float spec = pow(max(dot(r, L), 0.0), 28.0);
          float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
          vec3 matte = vC * (0.42 + 0.5 * ndl + 0.18 * rim);
          vec3 metal = vC * (0.22 + 0.95 * env) + vec3(1.0, 0.96, 0.88) * spec * 0.9 + vC * rim * 0.35;
          gl_FragColor = vec4(mix(matte, metal, uMetal) * uGain, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    shaders.push({ mat: m, space });
    return m;
  };
  // 가짜 유리: 가장자리 밝게 · 비침 · 세로 반짝임(색은 instanceColor / color)
  const glassMat = (space, opacity = 1, emit = 0) => {
    const m = new THREE.ShaderMaterial({
      uniforms: { uGain: { value: gainOf(space) }, uOpacity: { value: opacity }, uEmit: { value: emit } },
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying vec3 vC;
        void main() {
          vec4 p = vec4(position, 1.0); vec3 n = normal;
          #ifdef USE_INSTANCING
            p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
          #endif
          vec4 w = modelMatrix * p;
          vN = normalize(mat3(modelMatrix) * n);
          vV = normalize(cameraPosition - w.xyz);
          vC = vec3(1.0);
          #ifdef USE_COLOR
            vC = color;
          #endif
          #ifdef USE_INSTANCING_COLOR
            vC *= instanceColor;
          #endif
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uGain; uniform float uOpacity; uniform float uEmit;
        varying vec3 vN; varying vec3 vV; varying vec3 vC;
        void main() {
          vec3 n = normalize(vN); vec3 v = normalize(vV);
          if (!gl_FrontFacing) n = -n;
          float ndv = abs(dot(n, v));
          float f = pow(1.0 - ndv, 2.0);
          vec3 r = reflect(-v, n);
          float spec = pow(max(dot(r, normalize(vec3(0.3, 1.0, 0.5))), 0.0), 70.0);
          vec2 hz = normalize(n.xz + 1e-4);
          float band = smoothstep(0.9, 0.995, dot(hz, normalize(vec2(-0.55, 0.83))));
          vec3 col = mix(vC, vec3(1.0), 0.25 + 0.6 * f) + spec * 1.4 + band * 0.35;
          float a = clamp(0.08 + 0.62 * f + spec + band * 0.22 + uEmit * (0.35 + 0.4 * ndv), 0.0, 0.95) * uOpacity;
          if (!gl_FrontFacing) a *= 0.45;
          gl_FragColor = vec4(col * uGain + vC * uEmit * (0.6 + 0.6 * ndv), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    shaders.push({ mat: m, space });
    return m;
  };
  const shaders = [];
  const TIME = { value: 0 }; // 감성 빛 움직임이 같이 쓰는 시간
  const FOCAL = { value: 900 }; // 화면 초점 거리(px) — 빛 번짐 점 크기를 미터로 맞춤
  const _dbs = new THREE.Vector2();
  const _bc = new THREE.Color();

  // ── 일거리(사진 받기): 지금 공간은 전부, 이웃 공간은 가까운(NEAR m 안) 것만 — 가까운 것부터 ──
  const jobs = []; // { space, x, z, run(job, gen), unload?, state(0 대기 · 1 받는 중 · 2 끝 · 3 다시 시도 기다림), gen, tries, text }
  let running = 0;
  const MAX_RUN = MOBILE ? 3 : 4;
  const NEAR = 20;
  let me = { x: 0, z: 8, space: 'garden' };
  const wanted = new Map(); // space → 'all' | 'near'
  const spaceDone = new Map(); // space → Promise
  const addJob = (space, x, z, run, text = false, unload = null) => {
    const j = { space, x, z, run, unload, state: 0, gen: 0, tries: 0, text };
    jobs.push(j);
    return j;
  };
  const eligible = (j) => {
    const w = wanted.get(j.space);
    if (!w) return false;
    if (w === 'all' || j.space === me.space || j.text) return true;
    return Math.hypot(j.x - me.x, j.z - me.z) < NEAR;
  };
  function pump() {
    while (running < MAX_RUN) {
      let best = null;
      let bs = Infinity;
      for (const j of jobs) {
        if (j.state || !eligible(j)) continue;
        const s = (j.space === me.space ? 0 : 1000) + Math.hypot(j.x - me.x, j.z - me.z);
        if (s < bs) {
          bs = s;
          best = j;
        }
      }
      if (!best) return;
      const j = best;
      j.state = 1;
      const gen = ++j.gen;
      running++;
      Promise.resolve()
        .then(() => j.run(j, gen))
        .then(
          () => {
            if (j.gen === gen) j.state = 2;
          },
          (e) => {
            if (j.gen !== gen) return;
            // iOS 캔버스 한도 등: 1.5초 뒤 다시(세 번까지)
            if (++j.tries <= 3) {
              j.state = 3;
              setTimeout(() => {
                if (j.gen === gen && j.state === 3) {
                  j.state = 0;
                  pump();
                }
              }, 1500);
            } else {
              j.state = 2;
              console.warn('[exhibits] 사진 받기 실패', e);
            }
          },
        )
        .finally(() => {
          running--;
          if (!disposed) pump();
        });
    }
  }
  // 그 공간 사진을 모두 받음(다 오면 풀리는 Promise). near = true 면 가까운 것만(update 가 이웃 공간에 씀)
  function prefetch(space, near = false) {
    if (!groups[space]) return Promise.resolve();
    if (near) {
      if (!wanted.has(space)) wanted.set(space, 'near');
      pump();
      return Promise.resolve();
    }
    wanted.set(space, 'all');
    pump();
    if (!spaceDone.has(space)) {
      spaceDone.set(
        space,
        new Promise((res) => {
          const tick = () => {
            if (disposed || jobs.every((j) => j.space !== space || j.state === 2)) res();
            else setTimeout(tick, 120);
          };
          tick();
        }),
      );
    }
    return spaceDone.get(space);
  }
  function unloadFar(keep) {
    for (const j of jobs) {
      if (keep.has(j.space) || !j.unload || j.state === 0) continue;
      j.gen++; // 받는 중이면 그 결과는 버림
      try {
        j.unload();
      } catch {
        /* 이미 비었음 */
      }
      j.state = 0;
      j.tries = 0;
    }
    for (const sp of [...wanted.keys()]) if (!keep.has(sp)) wanted.delete(sp);
    for (const sp of [...spaceDone.keys()]) if (!keep.has(sp)) spaceDone.delete(sp);
  }
  const fades = []; // { t: { mat, ... }, v } — 사진이 오면 어둠에서 서서히

  // ════════════════ 1000일의 이야기 ════════════════
  // 사진 묶음: 얇은 어두운 액자(2cm, 매트 없음) + 벽에 은은한 그림자 + 레일 조명 밝기(가운데 밝게)
  const story = groups.story;
  const rail = (s, u, y) => {
    const n = Math.max(2, Math.round(s.len / 2.4));
    let m = 0;
    for (let i = 0; i < n; i++) m = Math.max(m, Math.exp(-(((u - (i + 0.5 - n / 2) * (s.len / n)) / 1.3) ** 2)));
    const v = Math.min(1, Math.max(0, (y - s.y0) / (s.y1 - s.y0)));
    return (0.8 + 0.2 * m) * (0.88 + 0.12 * v);
  };
  const FT = 0.02; // 액자 폭
  const WALL_N = -0.02; // 벽 면(자리 판은 벽 면보다 2cm 앞)
  const FRONT_N = 0.014; // 액자 앞면
  {
    const frames = new Geo();
    const shadow = new Geo(true);
    for (const c of lay.clusters) {
      const s = c.slot;
      for (const q of c.placed) {
        const u = (q.x - s.x) * rx(s.a) + (q.z - s.z) * rz(s.a);
        const k = rail(s, u, q.y);
        const w2 = q.w / 2 + FT;
        const h2 = q.h / 2 + FT;
        const col = faces(lin('#1c1b1a', k), lin('#2a2826', k), lin('#6b645b', k), lin('#0d0c0c', k));
        frames.wallBox(s, u - w2, u + w2, q.y + h2 - FT, q.y + h2, WALL_N, FRONT_N, col); // 위
        frames.wallBox(s, u - w2, u + w2, q.y - h2, q.y - h2 + FT, WALL_N, FRONT_N, col); // 아래
        frames.wallBox(s, u - w2, u - w2 + FT, q.y - h2 + FT, q.y + h2 - FT, WALL_N, FRONT_N, col); // 왼
        frames.wallBox(s, u + w2 - FT, u + w2, q.y - h2 + FT, q.y + h2 - FT, WALL_N, FRONT_N, col); // 오른
        // 그림자: 액자보다 조금 아래, 가장자리로 사라짐
        const sy = q.y - 0.035;
        const i0 = [u - w2 + 0.01, sy - h2 + 0.01, u + w2 - 0.01, sy + h2 - 0.01];
        const o0 = [u - w2 - 0.06, sy - h2 - 0.085, u + w2 + 0.06, sy + h2 + 0.035];
        const n = WALL_N + 0.006;
        const I = (x, y) => at(s, x, y, n);
        const dark = [0, 0, 0, 0.5];
        const none = [0, 0, 0, 0];
        shadow.quad(I(i0[0], i0[1]), I(i0[2], i0[1]), I(i0[2], i0[3]), I(i0[0], i0[3]), undefined, dark);
        shadow.quad(I(o0[0], o0[1]), I(o0[2], o0[1]), I(i0[2], i0[1]), I(i0[0], i0[1]), undefined, [none, none, dark, dark]); // 아래
        shadow.quad(I(i0[0], i0[3]), I(i0[2], i0[3]), I(o0[2], o0[3]), I(o0[0], o0[3]), undefined, [dark, dark, none, none]); // 위
        shadow.quad(I(o0[0], o0[1]), I(i0[0], i0[1]), I(i0[0], i0[3]), I(o0[0], o0[3]), undefined, [none, dark, dark, none]); // 왼
        shadow.quad(I(i0[2], i0[1]), I(o0[2], o0[1]), I(o0[2], o0[3]), I(i0[2], i0[3]), undefined, [dark, none, none, dark]); // 오른
      }
    }
    if (!frames.empty) addTo('story', new THREE.Mesh(frames.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'story')));
    if (!shadow.empty) {
      const m = addTo('story', new THREE.Mesh(shadow.build(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })));
      m.renderOrder = 1;
    }
    // 사진: 묶음마다 한 장의 그림(아틀라스) — 오기 전엔 어두운 판. 레일 조명 빛 웅덩이(가운데 밝고 가장자리 어둡게)를 픽셀마다
    for (const c of lay.clusters) {
      if (!c.placed.length) continue;
      const s = c.slot;
      const L = s.len;
      const Y = s.y1 - s.y0;
      const pxm = Math.min(MOBILE ? 170 : 260, 2048 / L, 1024 / Y); // 작은 판(긴 변 384) 사진에 맞춘 밀도
      const W = Math.ceil(L * pxm);
      const H = Math.ceil(Y * pxm);
      const geo = new Geo();
      const rects = c.placed.map((q) => {
        const u = (q.x - s.x) * rx(s.a) + (q.z - s.z) * rz(s.a);
        const px = (u - q.w / 2 + L / 2) * pxm;
        const py = (s.y1 - (q.y + q.h / 2)) * pxm;
        const pw = q.w * pxm;
        const ph = q.h * pxm;
        const uv = [(px + 1) / W, 1 - (py + ph - 1) / H, (px + pw - 1) / W, 1 - (py + 1) / H];
        geo.quad(at(s, u - q.w / 2, q.y - q.h / 2, FRONT_N - 0.003), at(s, u + q.w / 2, q.y - q.h / 2, FRONT_N - 0.003), at(s, u + q.w / 2, q.y + q.h / 2, FRONT_N - 0.003), at(s, u - q.w / 2, q.y + q.h / 2, FRONT_N - 0.003), uv, [1, 1, 1, 1]);
        return { px, py, pw, ph, src: clusterSrc(q.photo) };
      });
      // 레일 조명 자리(dump_layout 과 같은 간격) — 묶음 가운데 줄보다 조금 위
      const nS = Math.min(4, Math.max(2, Math.round(L / 2.4)));
      const spots = [];
      for (let i = 0; i < 4; i++) {
        const [x, y, z] = at(s, (i + 0.5 - nS / 2) * (L / nS), s.y0 + Y * 0.6, FRONT_N);
        spots.push(new THREE.Vector4(x, y, z, Math.max(1.15, (L / nS) * 0.66)));
      }
      const mat = new THREE.ShaderMaterial({
        uniforms: { uMap: { value: null }, uHas: { value: 0 }, uGain: { value: gainOf('story') }, uFade: { value: 0.12 }, uSpot: { value: spots }, uN: { value: nS } },
        vertexShader: /* glsl */ `
          varying vec2 vUv; varying vec3 vW;
          void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap; uniform float uHas; uniform float uGain; uniform float uFade; uniform vec4 uSpot[4]; uniform int uN;
          varying vec2 vUv; varying vec3 vW;
          void main() {
            vec3 tex = uHas > 0.5 ? texture2D(uMap, vUv).rgb : vec3(0.05);
            float pool = 0.0;
            for (int i = 0; i < 4; i++) {
              if (i >= uN) break;
              vec3 d = vW - uSpot[i].xyz;
              d.y *= 0.78;
              pool = max(pool, 1.0 - smoothstep(0.22, 1.0, length(d) / uSpot[i].w));
            }
            gl_FragColor = vec4(tex * (0.66 + 0.42 * pool) * uGain * uFade, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      });
      shaders.push({ mat, space: 'story' });
      const mesh = addTo('story', new THREE.Mesh(geo.build(), mat));
      mesh.name = `cluster:${c.era}`;
      const held = { cv: null, tex: null };
      addJob(
        'story',
        s.x,
        s.z,
        async (j, gen) => {
          const cv = canvas(W, H);
          const g = ctx2d(cv);
          g.fillStyle = '#161515';
          g.fillRect(0, 0, W, H);
          g.imageSmoothingQuality = 'high';
          held.cv = cv;
          // 받는 대로 한 장씩 보이게(그림 올리기는 0.35초에 한 번으로 묶음)
          let timer = 0;
          const flush = () => {
            timer = 0;
            if (j.gen !== gen || disposed) return;
            if (!held.tex) {
              held.tex = texOf(cv);
              mat.uniforms.uMap.value = held.tex;
              mat.uniforms.uHas.value = 1;
              fades.push({ set: (v) => (mat.uniforms.uFade.value = v), v: 0.12 });
            } else held.tex.needsUpdate = true;
          };
          await Promise.all(
            rects.map(async (r) => {
              const im = await loadImageQ(r.src);
              if (!im || j.gen !== gen) return;
              g.drawImage(im, r.px, r.py, r.pw, r.ph);
              if (!timer) timer = setTimeout(flush, held.tex ? 350 : 60);
            }),
          );
          if (j.gen !== gen) return;
          if (timer) clearTimeout(timer);
          flush();
        },
        false,
        () => {
          dropTex(held.tex);
          held.tex = null;
          freeCanvas(held.cv);
          held.cv = null;
          mat.uniforms.uMap.value = null;
          mat.uniforms.uHas.value = 0;
          mat.uniforms.uFade.value = 0.12;
        },
      );
    }
  }

  // 빛 상자: 얇은 검은 틀 + 빛나는 면 + 그 위 사진 + 아래 아주 작은 날짜 · 제목
  const LB_D = 0.13; // 상자 깊이(벽 면부터)
  const lbCaption = []; // { b, u, y, w, h, title, date, big }
  {
    const LIGHT = { story: '#fff7ec', wall: '#f1f4ff' };
    for (const space of ['story', 'wall']) {
      const list = lay.lightboxes.filter((b) => b.space === space);
      if (!list.length) continue;
      const box = new Geo();
      const face = new Geo();
      for (const b of list) {
        const s = b.slot;
        const t = 0.035;
        const w2 = s.w / 2;
        const h2 = s.h / 2;
        const n0 = WALL_N;
        const n1 = WALL_N + LB_D;
        const outer = lin('#0e0e10');
        const inner = lin(space === 'story' ? '#d6cfc4' : '#cdd3e2');
        // 틀 넷: 안쪽 면은 빛을 받아 밝게
        box.wallBox(s, -w2, w2, s.y + h2 - t, s.y + h2, n0, n1, { front: outer, top: outer, bottom: inner, left: outer, right: outer });
        box.wallBox(s, -w2, w2, s.y - h2, s.y - h2 + t, n0, n1, { front: outer, top: inner, bottom: outer, left: outer, right: outer });
        box.wallBox(s, -w2, -w2 + t, s.y - h2 + t, s.y + h2 - t, n0, n1, { front: outer, top: outer, bottom: outer, left: outer, right: inner });
        box.wallBox(s, w2 - t, w2, s.y - h2 + t, s.y + h2 - t, n0, n1, { front: outer, top: outer, bottom: outer, left: inner, right: outer });
        face.wallQuad(s, 0, s.y, s.w - 2 * t, s.h - 2 * t, n0 + 0.03, [0, 0, 1, 1], [1, 1, 1, 1]);
        // 사진 자리: 위쪽에, 옆 여백 12%
        const fw = s.w - 2 * t;
        const fh = s.h - 2 * t;
        const m = fw * (b.photo && b.photo.w > b.photo.h ? 0.08 : 0.12); // 가로 사진은 조금 크게
        b.face = { fw, fh, m, n: n0 + 0.032 };
        if (b.photo) {
          // 사진 + 아래 글을 한 덩어리로, 면 가운데보다 조금 위에(눈이 편한 자리)
          const ar = b.photo.w / b.photo.h;
          const maxW = fw - 2 * m;
          const maxH = fh * 0.74;
          const [pw, ph] = ar >= maxW / maxH ? [maxW, maxW / ar] : [maxH * ar, maxH];
          const capH = 0.22;
          const gap = 0.06;
          const blockH = ph + gap + capH;
          const top = Math.min(s.y + fh / 2 - m * 0.8, s.y + fh * 0.05 + blockH / 2);
          b.pic = { u: 0, y: top - ph / 2, w: pw, h: ph };
          lbCaption.push({ b, u: 0, y: top - ph - gap - capH / 2, w: fw - 2 * m, h: capH });
        } else if (b.day) lbCaption.push({ b, u: 0, y: s.y + fh * 0.05, w: fw - 2 * m, h: 1.15, big: true });
      }
      addTo(space, new THREE.Mesh(box.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), space)));
      addTo(space, new THREE.Mesh(face.build(), new THREE.MeshBasicMaterial({ map: glowTex, color: C(LIGHT[space]).multiplyScalar(1.12), toneMapped: false })));
      // 가장자리 빛 번짐(벽에) — 상자 둘레로 부드럽게 사라짐(모서리 없이 둥글게 퍼지는 그림 한 장)
      const halo = new Geo();
      const s0 = list[0].slot;
      const E = 0.5;
      const hw = s0.w + 2 * E;
      const hh = s0.h + 2 * E;
      const haloTex = (() => {
        const W = 128;
        const H = Math.round((W * hh) / hw);
        const c = canvas(W, H);
        const g = c.getContext('2d');
        const im = g.createImageData(W, H);
        for (let j = 0; j < H; j++)
          for (let i = 0; i < W; i++) {
            const x = ((i + 0.5) / W - 0.5) * hw;
            const y = (0.5 - (j + 0.5) / H) * hh;
            const dx = Math.max(0, Math.abs(x) - s0.w / 2);
            const dy = Math.max(0, Math.abs(y) - s0.h / 2) * (y < 0 ? 1.5 : 1); // 아래쪽은 짧게
            const d = Math.hypot(dx, dy) / E;
            const a = Math.max(0, 1 - d) ** 2.2;
            const o = (j * W + i) * 4;
            im.data[o] = im.data[o + 1] = im.data[o + 2] = Math.round(255 * a);
            im.data[o + 3] = 255;
          }
        g.putImageData(im, 0, 0);
        return texOf(c, { srgb: false });
      })();
      for (const b of list) halo.wallQuad(b.slot, 0, b.slot.y, hw, hh, WALL_N + 0.004, [0, 0, 1, 1], [1, 1, 1, 1]);
      const haloC = C(space === 'story' ? '#ffe2bf' : '#d9e2ff').multiplyScalar(space === 'story' ? 0.3 : 0.26);
      addTo(space, new THREE.Mesh(halo.build(), new THREE.MeshBasicMaterial({ map: haloTex, color: haloC, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))).renderOrder = 1;
      // 앞 바닥에 비친 빛(가짜 반사): 처음엔 빛 상자 흰빛, 사진이 오면 사진 색(흐리게 뒤집어 깐 판 — 가까운 줄 = 사진 아래쪽)
      const RC = 6;
      const RR = 4;
      const nv = (RC + 1) * (RR + 1);
      const rPos = new Float32Array(list.length * nv * 3);
      const rCol = new Float32Array(list.length * nv * 4);
      const rIdx = [];
      const faceC = C(LIGHT[space]);
      const reflGeo = new THREE.BufferGeometry();
      list.forEach((b, k) => {
        const s = b.slot;
        const fw = s.w - 0.07;
        const L = 1.5;
        const n0 = WALL_N + LB_D + 0.015;
        const base = k * nv;
        const A0 = space === 'story' ? 0.26 : 0.2;
        const alpha = (i, j) => A0 * Math.pow(1 - j / RR, 1.7) * Math.pow(Math.sin((Math.PI * i) / RC), 0.6);
        for (let j = 0; j <= RR; j++)
          for (let i = 0; i <= RC; i++) {
            const v = base + j * (RC + 1) + i;
            rPos.set(at(s, -fw / 2 + (fw * i) / RC, 0.005, n0 + (L * j) / RR), v * 3);
            rCol.set([faceC.r, faceC.g, faceC.b, alpha(i, j)], v * 4);
          }
        for (let j = 0; j < RR; j++)
          for (let i = 0; i < RC; i++) {
            const a = base + j * (RC + 1) + i;
            rIdx.push(a, a + 1, a + RC + 2, a, a + RC + 2, a + RC + 1);
          }
        b.refl = (im) => {
          // 사진을 두 번에 걸쳐 7×5 로 줄여 색만 씀(흐린 반사)
          const mid = canvas(56, 40);
          const mg = mid.getContext('2d');
          mg.imageSmoothingQuality = 'high';
          mg.drawImage(im, 0, 0, 56, 40);
          const sm = canvas(RC + 1, RR + 1);
          const sg = sm.getContext('2d', { willReadFrequently: true });
          sg.imageSmoothingQuality = 'high';
          sg.drawImage(mid, 0, 0, RC + 1, RR + 1);
          const px = sg.getImageData(0, 0, RC + 1, RR + 1).data;
          for (let j = 0; j <= RR; j++)
            for (let i = 0; i <= RC; i++) {
              const q = ((RR - j) * (RC + 1) + i) * 4;
              _bc.setRGB(px[q] / 255, px[q + 1] / 255, px[q + 2] / 255, SRGB).lerp(faceC, 0.3).multiplyScalar(1.1);
              const v = base + j * (RC + 1) + i;
              rCol[v * 4] = _bc.r;
              rCol[v * 4 + 1] = _bc.g;
              rCol[v * 4 + 2] = _bc.b;
            }
          reflGeo.getAttribute('color').needsUpdate = true;
        };
      });
      reflGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
      reflGeo.setAttribute('color', new THREE.BufferAttribute(rCol, 4));
      reflGeo.setIndex(rIdx);
      reflGeo.computeBoundingSphere();
      addTo(space, new THREE.Mesh(reflGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }))).renderOrder = 1;
      // 사진(상자마다 한 장 — 가까이 갈 때 받음)
      for (const b of list) {
        if (!b.photo || !b.pic) continue;
        const s = b.slot;
        const geo = new THREE.PlaneGeometry(b.pic.w, b.pic.h);
        const mat = tint(new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0 }), space);
        const mesh = addTo(space, new THREE.Mesh(geo, mat));
        const [x, y, z] = at(s, b.pic.u, b.pic.y, b.face.n);
        mesh.position.set(x, y, z);
        mesh.rotation.y = s.a;
        mesh.visible = false;
        mesh.name = `lightbox:${s.id}`;
        const src = MOBILE ? b.photo.file : b.photo.big || b.photo.file;
        const held = { cv: null, tex: null };
        addJob(
          space,
          s.x,
          s.z,
          async (j, gen) => {
            const im = await loadImageQ(src);
            if (!im || j.gen !== gen || disposed) return;
            const cap = MOBILE ? 768 : 1600;
            const k = Math.min(1, cap / Math.max(im.naturalWidth, im.naturalHeight));
            let tex;
            if (k < 1) {
              const cv = canvas(im.naturalWidth * k, im.naturalHeight * k);
              const g = ctx2d(cv);
              g.imageSmoothingQuality = 'high';
              g.drawImage(im, 0, 0, cv.width, cv.height);
              held.cv = cv;
              tex = texOf(cv);
            } else {
              tex = own(new THREE.Texture(im));
              tex.colorSpace = SRGB;
              tex.anisotropy = ANISO;
              tex.needsUpdate = true;
            }
            held.tex = tex;
            mat.map = tex;
            mat.transparent = true;
            mat.opacity = 0;
            mat.needsUpdate = true;
            mesh.visible = true;
            fades.push({ op: mat, v: 0 });
            try {
              if (b.refl) b.refl(im);
            } catch {
              /* 바닥 비침 색은 없어도 됨 */
            }
          },
          false,
          () => {
            dropTex(held.tex);
            held.tex = null;
            freeCanvas(held.cv);
            held.cv = null;
            mat.map = null;
            mat.needsUpdate = true;
            mesh.visible = false;
          },
        );
      }
    }
  }

  // 향수병 받침: 시대 향 색 유리병(가짜 유리) + 안의 색 액체(은은히 빛남) + 받침 위 색 빛 고임
  const PLINTH_TOP = (lay.plinths[0] && lay.plinths[0].slot.h) || 1.0;
  let liquidMat = null;
  let bottles = null; // { liquid, base[], poolAttr, poolBase[] } — 매 프레임 숨쉬는 빛
  {
    const K = 1.3;
    const prof = [
      [0, 0], [0.074, 0], [0.084, 0.008], [0.088, 0.03], [0.088, 0.15], [0.08, 0.172], [0.058, 0.19], [0.03, 0.2], [0.024, 0.205], [0.024, 0.232], [0.03, 0.236], [0.03, 0.244], [0, 0.244],
    ].map(([r, y]) => new THREE.Vector2(r * K, y * K));
    const shell = new THREE.LatheGeometry(prof, 8).toNonIndexed(); // 여덟 면 — 깎은 유리
    shell.computeVertexNormals();
    const stopProf = [[0, 0.244], [0.034, 0.246], [0.052, 0.27], [0.056, 0.3], [0.044, 0.33], [0.016, 0.345], [0, 0.346]].map(([r, y]) => new THREE.Vector2(r * K, y * K));
    const stopper = new THREE.LatheGeometry(stopProf, 8).toNonIndexed();
    stopper.computeVertexNormals();
    const liq = new THREE.LatheGeometry([[0, 0.012], [0.074, 0.012], [0.077, 0.03], [0.077, 0.118], [0, 0.118]].map(([r, y]) => new THREE.Vector2(r * K, y * K)), 8);
    const n = lay.plinths.length;
    if (n) {
      const glass = new THREE.InstancedMesh(own(shell), glassMat('story', 1), n);
      const stop = new THREE.InstancedMesh(own(stopper), glassMat('story', 1), n);
      liquidMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
      const liquid = new THREE.InstancedMesh(own(liq), liquidMat, n);
      const pools = new Geo(true);
      const m4 = new THREE.Matrix4();
      bottles = { liquid, base: [], poolAttr: null, poolBase: [] };
      lay.plinths.forEach((p, i) => {
        const s = p.slot;
        m4.makeRotationY(s.a + Math.PI / 8).setPosition(s.x, PLINTH_TOP, s.z);
        glass.setMatrixAt(i, m4);
        stop.setMatrixAt(i, m4);
        liquid.setMatrixAt(i, m4);
        const col = C(p.era.color);
        glass.setColorAt(i, col.clone().lerp(C('#ffffff'), 0.55));
        stop.setColorAt(i, col.clone().lerp(C('#ffffff'), 0.35));
        const lb = col.clone().lerp(C('#ffffff'), 0.18);
        bottles.base.push(lb);
        bottles.poolBase.push(col.clone());
        liquid.setColorAt(i, lb.clone().multiplyScalar(1.12));
        // 받침 위 색 빛(병 아래로 번짐)
        const r = 0.36;
        const y = PLINTH_TOP + 0.003;
        const cc = [col.r, col.g, col.b, 0.85];
        pools.quad([s.x - r, y, s.z + r], [s.x + r, y, s.z + r], [s.x + r, y, s.z - r], [s.x - r, y, s.z - r], [0, 0, 1, 1], cc);
      });
      for (const m of [glass, stop, liquid]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.computeBoundingSphere();
        groups.story.add(m);
        own(m.material);
      }
      liquid.renderOrder = 2;
      glass.renderOrder = 4;
      stop.renderOrder = 4;
      const pm = addTo('story', new THREE.Mesh(pools.build(), new THREE.MeshBasicMaterial({ map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6, toneMapped: false })));
      pm.renderOrder = 3;
      bottles.poolAttr = pm.geometry.getAttribute('color');
      // 병 둘레 아주 옅은 빛 번짐(가짜 후광 — 점 하나씩, 한 번에 그림)
      const hp = new Float32Array(n * 3);
      const hc = new Float32Array(n * 3);
      const hph = new Float32Array(n);
      lay.plinths.forEach((p, i) => {
        hp.set([p.slot.x, PLINTH_TOP + 0.2, p.slot.z], i * 3);
        const c = C(p.era.color).lerp(C('#ffffff'), 0.25);
        hc.set([c.r, c.g, c.b], i * 3);
        hph[i] = i * 0.85;
      });
      const hg = new THREE.BufferGeometry();
      hg.setAttribute('position', new THREE.BufferAttribute(hp, 3));
      hg.setAttribute('aCol', new THREE.BufferAttribute(hc, 3));
      hg.setAttribute('aPhase', new THREE.BufferAttribute(hph, 1));
      const hmat = new THREE.ShaderMaterial({
        uniforms: { uTime: TIME, uFocal: FOCAL, uSize: { value: 0.95 }, uTex: { value: dotTex } },
        vertexShader: /* glsl */ `
          attribute vec3 aCol; attribute float aPhase; uniform float uTime; uniform float uFocal; uniform float uSize; varying vec3 vC; varying float vA;
          void main() {
            float br = 0.5 + 0.5 * sin(uTime * 0.9666 + aPhase);
            vC = aCol; vA = 0.2 + 0.2 * br;
            vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * uFocal / max(0.4, -mv.z);
          }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uTex; varying vec3 vC; varying float vA;
          void main() {
            float a = texture2D(uTex, gl_PointCoord).a;
            a = a * a * vA;
            if (a < 0.003) discard;
            gl_FragColor = vec4(vC * 1.25, a);
            #include <colorspace_fragment>
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const halos = new THREE.Points(own(hg), own(hmat));
      halos.renderOrder = 5;
      groups.story.add(halos);
    }
  }

  // ════════════════ 빛의 벽(업적) ════════════════
  const cw = lay.cellwall;
  const CELL_D = 0.36; // 칸 깊이
  if (cw) {
    const s = cw.slot;
    // 빈 칸은 희미하게: 상 · 1위가 있는 칸 번호(row*cols+col)를 공간 쪽에 알림 — 빛의 벽이 나중에 불려도 scene 이 기억해 둠
    try {
      if (SC && SC.setCellFill) SC.setCellFill(cw.cells.filter((c) => c.item).map((c) => c.row * s.cols + c.col));
    } catch (e) {
      console.warn('[exhibits] 빈 칸 어둡게 못 함', e);
    }
    const g2 = s.gap / 2;
    // 칸 틀 · 칸 뒤 빛 면은 공간 쪽(구운 판, 같은 자리 · 같은 깊이 0.36m)이 그림 — 여기서 또 그리면 겹쳐서 톱니처럼 깨짐.
    // 전시물은 칸 안의 것만: 트로피(+ 뒤의 작은 따뜻한 빛) · 1위 판 · 선반 앞 이름 글씨. 빈 칸은 아무것도 없이.

    // 상: 시상식마다 실물 사진을 따라 만든 트로피(trophies.js — 더팩트 · 코리아 그랜드 · 스포티비 · 아시아 아티스트 · MAMA · 케이 월드 드림 · 멜론),
    // 사진이 없는 시상식은 예전 작은 금빛 트로피. 모두 한 덩어리(그리기 한 번) · 로고 · 이름판은 한 장의 그림(아틀라스)
    const awards = cw.cells.filter((c) => c.item && c.item.type === 'award');
    if (awards.length) {
      const list = awards.map((c) => {
        const [x, y, z] = at(c, 0, c.y - s.cell / 2 + g2 + 0.002, WALL_N + CELL_D * 0.42);
        return { award: c.item, x, y, z, a: c.a };
      });
      const tro = buildTrophies(THREE, { canvas, texOf, SANS, SERIF, fontJob, fontsOk: () => fontsOk, mobile: MOBILE, gain: gainOf('wall') }, list);
      addTo('wall', tro.mesh);
      shaders.push({ mat: tro.mesh.material, space: 'wall' });
      // 트로피 뒤 작은 따뜻한 빛(벽감 안을 은은히) — 블룸 문턱 아래, 아래에서 위로 아주 천천히 숨쉬는 물결(±2%)
      const tp = new Float32Array(awards.length * 3);
      const ty = new Float32Array(awards.length);
      awards.forEach((c, i) => {
        const shelf = c.y - s.cell / 2 + g2;
        tp.set(at(c, 0, shelf + 0.26, WALL_N + 0.06), i * 3);
        ty[i] = (c.y - s.y0) / (s.rows * s.cell);
      });
      const tg = new THREE.BufferGeometry();
      tg.setAttribute('position', new THREE.BufferAttribute(tp, 3));
      tg.setAttribute('aY', new THREE.BufferAttribute(ty, 1));
      const tmat = new THREE.ShaderMaterial({
        uniforms: { uTime: TIME, uFocal: FOCAL, uSize: { value: 0.78 }, uTex: { value: dotTex }, uCol: { value: C('#ffc98c') } },
        vertexShader: /* glsl */ `
          attribute float aY; uniform float uTime; uniform float uFocal; uniform float uSize; varying float vA;
          void main() {
            float wave = 0.5 + 0.5 * sin(uTime * 0.6283 - aY * 4.4);
            vA = 0.36 * (0.9775 + 0.045 * wave);
            vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * uFocal / max(0.4, -mv.z);
          }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uTex; uniform vec3 uCol; varying float vA;
          void main() {
            float a = texture2D(uTex, gl_PointCoord).a;
            a = a * a * vA;
            if (a < 0.003) discard;
            gl_FragColor = vec4(uCol * 0.8, a);
            #include <colorspace_fragment>
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const tglow = new THREE.Points(own(tg), own(tmat));
      tglow.renderOrder = 3;
      groups.wall.add(tglow);
    }
    // 1위: 작은 검은 판(글씨는 아래 글 아틀라스)
    const wins = cw.cells.filter((c) => c.item && c.item.type === 'win');
    if (wins.length) {
      const plates = new Geo();
      const pf = lin('#1b1d24');
      const ps = lin('#2c2f39');
      const pt = lin('#4a4e5c');
      for (const c of wins) {
        const shelf = c.y - s.cell / 2 + g2 + 0.002;
        const pw = 0.5;
        const ph = 0.62;
        c.plate = { w: pw, h: ph, y: shelf + ph / 2, n: WALL_N + CELL_D * 0.42 + 0.025 };
        plates.wallBox(c, -pw / 2, pw / 2, shelf, shelf + ph, WALL_N + CELL_D * 0.42 - 0.025, WALL_N + CELL_D * 0.42 + 0.025, { front: pf, top: pt, bottom: pf, left: ps, right: ps });
      }
      addTo('wall', new THREE.Mesh(plates.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'wall')));
    }
    // 시상식 이름판(묶음마다, 12-22): 묶음 칸 아래 선반 앞에 얇고 짙은 판 — 윗줄 시상식 이름 · 날짜, 아랫줄 칸마다 상 이름(글씨는 아래 글 아틀라스).
    // 판 위 끝은 선반 면보다 낮게(트로피 받침을 가리지 않음), 빛 · 테 없이 차분하게
    if (cw.groups && cw.groups.length) {
      const gp = new Geo();
      const pf = lin('#17181e');
      const pt = lin('#3a3d48');
      const ps = lin('#24262e');
      for (const g of cw.groups) {
        g.plate = { y0: g.y - 0.078, y1: g.y + 0.034, n: WALL_N + CELL_D + 0.02 };
        gp.wallBox({ x: g.x, z: g.z, a: g.a }, -g.w / 2, g.w / 2, g.plate.y0, g.plate.y1, WALL_N + CELL_D - 0.012, g.plate.n, { front: pf, top: pt, bottom: pf, left: ps, right: ps });
      }
      addTo('wall', new THREE.Mesh(gp.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'wall')));
    }
    // 벽 앞 바닥 판(합계)
    if (lay.plaque) {
      const q = lay.plaque;
      const pl = new Geo();
      const o = { x: q.x, z: q.z, a: q.a };
      const top = lin('#15161c');
      const side = lin('#2a2c35');
      // 바닥에 누운 판: 위 = 하늘, 글은 벽 쪽(사람이 벽을 보고 읽게)
      const Y = 0.018;
      const P = (u, n, y) => at(o, u, y, n);
      const w2 = q.w / 2;
      const h2 = q.h / 2;
      pl.quad(P(-w2, h2, Y), P(w2, h2, Y), P(w2, -h2, Y), P(-w2, -h2, Y), undefined, top);
      pl.quad(P(-w2, h2, 0), P(w2, h2, 0), P(w2, h2, Y), P(-w2, h2, Y), undefined, side);
      addTo('wall', new THREE.Mesh(pl.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'wall')));
    }
  }

  // ════════════════ 1위 진열장(12-22) ════════════════
  // 방 가운데 낮은 유리 진열장: 짙은 받침(들어간 걸레받이) · 진열 바닥 · 얇은 유리(가장자리만 은은히) · 안쪽 위에서 내려오는 은은한 빛(트로피 밑 빛 웅덩이) ·
  // 바닥에 옅은 그림자. 굽지 않고 여기서 그림. 트로피는 방송마다 모양(trophies.js), 모두 한 덩어리
  const wcase = lay.wincase;
  if (wcase) {
    const s = wcase.slot;
    const o = { x: s.x, z: s.z, a: s.a };
    const hl = s.len / 2;
    const hd = s.depth / 2;
    const P = (u, y, n) => at(o, u, y, n);
    const box = (geo, u0, u1, y0, y1, n0, n1, f, back) => {
      geo.wallBox(o, u0, u1, y0, y1, n0, n1, f);
      geo.quad(P(u1, y0, n0), P(u0, y0, n0), P(u0, y1, n0), P(u1, y1, n0), undefined, back); // 뒤(칸 벽 쪽)도 보임
    };
    const body = new Geo();
    const kick = lin('#0d0e12');
    const dark = lin('#17181e');
    const side = lin('#1f2128');
    const deckC = lin('#2d2f38');
    box(body, -hl + 0.05, hl - 0.05, 0, 0.08, -hd + 0.05, hd - 0.05, faces(kick, kick, kick, kick), kick);
    box(body, -hl, hl, 0.08, s.deck - 0.018, -hd, hd, faces(dark, side, side, dark), dark);
    box(body, -hl - 0.008, hl + 0.008, s.deck - 0.018, s.deck, -hd - 0.008, hd + 0.008, faces(side, side, deckC, side), side);
    addTo('wall', new THREE.Mesh(body.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'wall')));
    // 바닥 옅은 그림자(가장자리로 부드럽게 사라짐)
    const shadowTex = (() => {
      const W = 128;
      const H = 64;
      const c = canvas(W, H);
      const g = c.getContext('2d');
      const im = g.createImageData(W, H);
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          const u = Math.abs((i + 0.5) / W - 0.5) * 2;
          const v = Math.abs((j + 0.5) / H - 0.5) * 2;
          const k = 1 - Math.min(1, Math.max(0, (Math.max(u * 1.0, v * 1.0) - 0.62) / 0.38));
          const o2 = (j * W + i) * 4;
          im.data[o2] = im.data[o2 + 1] = im.data[o2 + 2] = 0;
          im.data[o2 + 3] = Math.round(255 * k * k);
        }
      g.putImageData(im, 0, 0);
      return texOf(c, { srgb: false });
    })();
    const sh = new Geo(true);
    const su = hl + 0.45;
    const sn = hd + 0.4;
    sh.quad(P(-su, 0.004, sn), P(su, 0.004, sn), P(su, 0.004, -sn), P(-su, 0.004, -sn), [0, 0, 1, 1], [1, 1, 1, 1]);
    addTo('wall', new THREE.Mesh(sh.build(), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.42, toneMapped: false, color: C('#000000') }))).renderOrder = 1;
    // 트로피(방송마다 모양) — 한 덩어리
    const tro = buildTrophies(THREE, { canvas, texOf, SANS, SERIF, fontJob, fontsOk: () => fontsOk, mobile: MOBILE, gain: gainOf('wall') }, wcase.items.map((it) => ({ kind: it.kind, text: it.text, x: it.x, y: it.y, z: it.z, a: it.a })));
    addTo('wall', tro.mesh);
    shaders.push({ mat: tro.mesh.material, space: 'wall' });
    // 안쪽 위 조명: 진열 바닥 위 트로피마다 은은한 빛 웅덩이(가산, 블룸 문턱 아래) + 유리 윗면 안쪽 가는 빛 줄
    const pool = new Geo(true);
    for (const it of wcase.items) {
      const r = 0.16;
      const y = s.deck + 0.002;
      pool.quad([it.x - r, y, it.z + r], [it.x + r, y, it.z + r], [it.x + r, y, it.z - r], [it.x - r, y, it.z - r], [0, 0, 1, 1], [1, 0.95, 0.86, 0.5]);
    }
    addTo('wall', new THREE.Mesh(pool.build(), new THREE.MeshBasicMaterial({ map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, toneMapped: false }))).renderOrder = 3;
    const gh = s.h - s.deck;
    const strip = new Geo(true);
    for (const n of [hd - 0.05, -hd + 0.05]) strip.quad(P(-hl + 0.06, s.h - 0.006, n + 0.006), P(hl - 0.06, s.h - 0.006, n + 0.006), P(hl - 0.06, s.h - 0.006, n - 0.006), P(-hl + 0.06, s.h - 0.006, n - 0.006), [0, 0, 1, 1], [1, 0.96, 0.88, 0.9]);
    addTo('wall', new THREE.Mesh(strip.build(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, color: C('#fff3dc').multiplyScalar(0.45) }))).renderOrder = 4;
    // 얇은 유리(앞 · 뒤 · 양옆 · 위): 가장자리만 은은하게 보임
    const gbox = new THREE.BoxGeometry(s.len - 0.01, gh, s.depth - 0.01).toNonIndexed();
    const gcol = new Float32Array(gbox.getAttribute('position').count * 3).fill(0.88);
    gbox.setAttribute('color', new THREE.BufferAttribute(gcol, 3));
    gbox.rotateY(s.a).translate(s.x, s.deck + gh / 2, s.z);
    const gm = addTo('wall', new THREE.Mesh(gbox, glassMat('wall', 0.55, 0)));
    gm.renderOrder = 6;
  }

  // ════════════════ 글씨(아틀라스) ════════════════
  // 공간마다 따로 — 그 공간을 받을 때 그림. 크림색 · 진회색 등 색은 재질이
  const TPX = MOBILE ? 300 : 380;
  function buildStoryText() {
    const items = [];
    const parts = []; // { kind, i, ... }
    for (const e of lay.eralines) {
      const s = e.slot;
      const W = s.w * TPX;
      const H = s.h * TPX;
      const era = e.era;
      items.push({
        w: W,
        h: H,
        draw: (g, x, y, w) => {
          const m = TPX;
          g.textAlign = 'left';
          g.fillStyle = 'rgb(165,165,165)';
          g.font = `500 ${0.056 * m}px ${SANS}`;
          g.fillText(`${fmtDate(era.start)}  ·  ${fmtN(era.day)}일째`, x, y + 0.1 * m);
          g.fillStyle = '#fff';
          fit(g, era.title, 700, 0.25 * m, SERIF, w * 0.98);
          g.fillText(era.title, x - 0.004 * m, y + 0.43 * m);
          g.fillStyle = 'rgb(200,200,200)';
          g.font = `600 ${0.058 * m}px ${SANS}`;
          if ('letterSpacing' in g) g.letterSpacing = `${0.01 * m}px`;
          g.fillText(scentName(era.scent), x, y + 0.56 * m);
          if ('letterSpacing' in g) g.letterSpacing = '0px';
          g.fillStyle = 'rgb(232,232,232)';
          g.font = `400 ${0.066 * m}px ${SANS}`;
          wrap(g, era.line || '', w * 0.96)
            .slice(0, 4)
            .forEach((ln, k) => g.fillText(ln, x, y + (0.77 + k * 0.105) * m));
        },
      });
      parts.push({ kind: 'era', e });
      // 판 아래 수록곡(벽 글씨처럼 작게, 타이틀곡 ★) — 자료에 없으면 비움
      const tl = trackLines(era);
      if (tl.length) {
        const head = trackHead(era);
        const th = 0.06 + (tl.length + (head ? 1 : 0)) * 0.085;
        items.push({
          w: s.w * TPX,
          h: th * TPX,
          draw: (g, x, y) => {
            const m = TPX;
            let yy = y + 0.06 * m;
            g.textAlign = 'left';
            if (head) {
              g.fillStyle = 'rgb(150,150,150)';
              g.font = `500 ${0.04 * m}px ${SANS}`;
              g.fillText(head, x, yy);
              yy += 0.085 * m;
            }
            for (const ln of tl) {
              const lead = ln.startsWith('★');
              g.fillStyle = lead ? 'rgb(236,236,236)' : 'rgb(178,178,178)';
              g.font = `${lead ? 600 : 400} ${0.05 * m}px ${SANS}`;
              g.fillText(ln, x, yy);
              yy += 0.085 * m;
            }
          },
        });
        parts.push({ kind: 'tracks', e, th });
      }
    }
    for (const L of lbCaption.filter((q) => q.b.space === 'story')) {
      items.push(captionItem(L));
      parts.push({ kind: 'cap', L });
    }
    if (!items.length) return;
    const A = textAtlas(items, 2048);
    const cream = new Geo();
    const ink = new Geo();
    const rule = new Geo();
    parts.forEach((p, i) => {
      if (p.kind === 'era') {
        const s = p.e.slot;
        cream.wallQuad(s, 0, s.y, s.w, s.h, WALL_N + 0.004, A.uv(i), [1, 1, 1, 1]);
        // 시대 향 색 짧은 줄(날짜와 이름 사이)
        const col = C(p.e.era.color);
        rule.wallQuad(s, -s.w / 2 + 0.11, s.y + s.h / 2 - 0.155, 0.22, 0.008, WALL_N + 0.005, undefined, [col.r, col.g, col.b, 1]);
      } else if (p.kind === 'tracks') {
        const s = p.e.slot;
        cream.wallQuad(s, 0, s.y - s.h / 2 - 0.04 - p.th / 2, s.w, p.th, WALL_N + 0.004, A.uv(i), [1, 1, 1, 1]);
      } else {
        const L = p.L;
        ink.wallQuad(L.b.slot, L.u, L.y, L.w, L.h, L.b.face.n + 0.001, A.uv(i), [1, 1, 1, 1]);
      }
    });
    if (!cream.empty) addTo('story', new THREE.Mesh(cream.build(), textMat(A.tex, 'story', '#efe5d2', 1.05))).renderOrder = 2;
    if (!rule.empty) addTo('story', new THREE.Mesh(rule.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'story', '#ffffff', 1.1)));
    if (!ink.empty) addTo('story', new THREE.Mesh(ink.build(), new THREE.MeshBasicMaterial({ alphaMap: A.tex, transparent: true, depthWrite: false, color: C('#4a453e'), toneMapped: false }))).renderOrder = 2;
  }
  // 빛 상자 아래 작은 글: 제목(고운바탕) + 날짜. 사진 없는 큰 날은 제목을 크게
  function captionItem(L) {
    const b = L.b;
    const W = L.w * TPX * 1.3;
    const H = L.h * TPX * 1.3;
    const title = b.day ? b.day.title : b.award ? b.award.event : b.win ? `${b.win.show} 1위` : (() => {
      const ev = captionEvent(b.photo && b.photo.caption);
      return ev && ev !== '올린 날' ? ev : '';
    })();
    const date = b.day ? fmtDate(b.day.date) : b.photo ? fmtDate(b.photo.date) : '';
    return {
      w: W,
      h: H,
      draw: (g, x, y, w, h) => {
        g.textAlign = 'center';
        const m = TPX * 1.3;
        if (L.big) {
          // 글만 빛 상자: 큰 날짜 · 제목 · 한 줄을 차분하게
          g.font = `400 ${0.085 * m}px ${SERIF}`;
          g.fillText(date, x + w / 2, y + h * 0.2);
          fit(g, title, 700, 0.13 * m, SERIF, w * 0.92);
          g.fillText(title, x + w / 2, y + h * 0.42);
          g.fillStyle = 'rgb(200,200,200)';
          g.font = `500 ${0.05 * m}px ${SANS}`;
          wrap(g, (b.day && b.day.line) || '', w * 0.86)
            .slice(0, 3)
            .forEach((ln, k) => g.fillText(ln, x + w / 2, y + h * 0.6 + k * 0.075 * m));
          return;
        }
        if (title) {
          fit(g, title, 700, 0.07 * m, SERIF, w * 0.94);
          g.fillText(title, x + w / 2, y + 0.085 * m);
          g.font = `500 ${0.042 * m}px ${SANS}`;
          g.fillText(date, x + w / 2, y + 0.165 * m);
        } else {
          g.font = `500 ${0.046 * m}px ${SANS}`;
          g.fillText(date, x + w / 2, y + 0.09 * m);
        }
      },
    };
  }
  function buildWallText() {
    const items = [];
    const parts = [];
    if (cw) {
      const s = cw.slot;
      // 시상식 이름판 글: 윗줄 시상식 이름 · 날짜(가운데), 아랫줄 칸마다 상 이름(그 칸 바로 아래)
      for (const gr of cw.groups || []) {
        if (!gr.plate) continue;
        const W = gr.w * TPX * 1.5;
        const per = (W / gr.w) * s.cell;
        const n = gr.cells.length;
        items.push({
          w: W,
          h: 0.046 * TPX * 1.5,
          draw: (g, x, y, w, h) => {
            g.textAlign = 'center';
            fit(g, gr.text, 600, h * 0.7, SANS, w * 0.96, 6);
            g.fillText(gr.text, x + w / 2, y + h * 0.76);
          },
        });
        parts.push({ kind: 'gtitle', gr });
        items.push({
          w: W,
          h: 0.04 * TPX * 1.5,
          draw: (g, x, y, w, h) => {
            g.textAlign = 'center';
            gr.cells.forEach((c, i) => {
              fit(g, c.item.name, 500, h * 0.68, SANS, Math.min(w * 0.96, per * 0.8), 6);
              g.fillText(c.item.name, x + w / 2 + (i - (n - 1) / 2) * per, y + h * 0.74);
            });
          },
        });
        parts.push({ kind: 'gnames', gr });
      }
      for (const c of cw.cells) {
        if (!c.item) continue;
        if (c.plate) {
          const W = c.plate.w * TPX * 1.4;
          const H = c.plate.h * TPX * 1.4;
          const it = c.item;
          items.push({
            w: W,
            h: H,
            draw: (g, x, y, w, h) => {
              g.textAlign = 'center';
              g.font = `700 ${h * 0.27}px ${SERIF}`;
              g.fillText('1위', x + w / 2, y + h * 0.43);
              fit(g, it.show, 600, h * 0.085, SANS, w * 0.86, 6);
              g.fillText(it.show, x + w / 2, y + h * 0.66);
              g.fillStyle = 'rgb(190,190,190)';
              g.font = `500 ${h * 0.07}px ${SANS}`;
              g.fillText(fmtDate(it.date), x + w / 2, y + h * 0.8);
            },
          });
          parts.push({ kind: 'win', c });
        }
      }
    }
    if (lay.plaque) {
      const q = lay.plaque;
      items.push({
        w: q.w * TPX,
        h: q.h * TPX,
        draw: (g, x, y, w, h) => {
          g.textAlign = 'center';
          fit(g, q.text, 500, h * 0.36, SANS, w * 0.9);
          g.fillText(q.text, x + w / 2, y + h * 0.62);
        },
      });
      parts.push({ kind: 'plaque' });
    }
    for (const L of lbCaption.filter((q) => q.b.space === 'wall')) {
      items.push(captionItem(L));
      parts.push({ kind: 'cap', L });
    }
    if (!items.length) return;
    const A = textAtlas(items, 2048);
    const light = new Geo();
    const label = new Geo();
    const gold = new Geo();
    const ink = new Geo();
    parts.forEach((p, i) => {
      if (p.kind === 'gtitle' || p.kind === 'gnames') {
        const gr = p.gr;
        const o = { x: gr.x, z: gr.z, a: gr.a };
        if (p.kind === 'gtitle') gold.wallQuad(o, 0, gr.plate.y1 - 0.034, gr.w, 0.046, gr.plate.n + 0.002, A.uv(i), [1, 1, 1, 1]);
        else label.wallQuad(o, 0, gr.plate.y0 + 0.033, gr.w, 0.04, gr.plate.n + 0.002, A.uv(i), [1, 1, 1, 1]);
      } else if (p.kind === 'win') {
        const c = p.c;
        gold.wallQuad(c, 0, c.plate.y, c.plate.w, c.plate.h, c.plate.n + 0.003, A.uv(i), [1, 1, 1, 1]);
      } else if (p.kind === 'plaque') {
        const q = lay.plaque;
        const o = { x: q.x, z: q.z, a: q.a };
        const Y = 0.02;
        const w2 = q.w / 2;
        const h2 = q.h / 2;
        const [u0, v0, u1, v1] = A.uv(i);
        // 벽을 보고 선 사람이 읽게: 글 위쪽 = 벽 쪽(앞 방향의 반대)
        light.quad(at(o, -w2, Y, h2), at(o, w2, Y, h2), at(o, w2, Y, -h2), at(o, -w2, Y, -h2), [u0, v0, u1, v1], [1, 1, 1, 1]);
      } else {
        const L = p.L;
        ink.wallQuad(L.b.slot, L.u, L.y, L.w, L.h, L.b.face.n + 0.001, A.uv(i), [1, 1, 1, 1]);
      }
    });
    const noFight = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 };
    if (!light.empty) addTo('wall', new THREE.Mesh(light.build(), textMat(A.tex, 'wall', '#dfe3ee', 1))).renderOrder = 2;
    if (!label.empty) addTo('wall', new THREE.Mesh(label.build(), textMat(A.tex, 'wall', '#cfd5e3', 0.8, noFight))).renderOrder = 2;
    if (!gold.empty) addTo('wall', new THREE.Mesh(gold.build(), textMat(A.tex, 'wall', '#e7d2a2', 1.12, noFight))).renderOrder = 2;
    if (!ink.empty) addTo('wall', new THREE.Mesh(ink.build(), new THREE.MeshBasicMaterial({ alphaMap: A.tex, transparent: true, depthWrite: false, color: C('#414652'), toneMapped: false }))).renderOrder = 2;
  }
  // 정원 이름: 돌에 새긴 듯(어두운 글자 + 아래 가장자리 밝은 빛), 판 없음
  function buildGardenText() {
    if (!lay.signs.length) return;
    const items = lay.signs.map((sg) => ({
      w: sg.slot.w * TPX,
      h: sg.slot.h * TPX,
      draw: (g, x, y, w, h) => {
        g.textAlign = 'center';
        if ('letterSpacing' in g) g.letterSpacing = `${h * 0.06}px`;
        fit(g, sg.text, 700, h * 0.46, SERIF, w * 0.94);
        g.fillText(sg.text, x + w / 2, y + h * 0.66);
        if ('letterSpacing' in g) g.letterSpacing = '0px';
      },
    }));
    const A = textAtlas(items, 2048);
    const main = new Geo();
    const hi = new Geo();
    // 관 이름: 벽에 새긴 글씨(조금 짙게 — 12-22 '관별로 이름 잘보이도록'), 빛은 굽기에서 이름 위 은은한 동그라미 하나(판 · 후광은 '촌스럽다'로 뺌)
    lay.signs.forEach((sg, i) => {
      const s = sg.slot;
      main.wallQuad(s, 0, s.y, s.w, s.h, WALL_N + 0.003, A.uv(i), [1, 1, 1, 1]);
      hi.wallQuad(s, 0.003, s.y - 0.004, s.w, s.h, WALL_N + 0.002, A.uv(i), [1, 1, 1, 1]);
    });
    addTo('garden', new THREE.Mesh(hi.build(), textMat(A.tex, 'garden', '#ffffff', 0.32))).renderOrder = 1;
    addTo('garden', new THREE.Mesh(main.build(), textMat(A.tex, 'garden', '#4b433b', 1))).renderOrder = 2;
  }
  const textBuilt = new Set();
  const textFor = { story: buildStoryText, wall: buildWallText, garden: buildGardenText };
  for (const sp of Object.keys(textFor))
    addJob(
      sp,
      0,
      0,
      async () => {
        if (textBuilt.has(sp)) return;
        textBuilt.add(sp);
        await Promise.race([fontJob, new Promise((r) => setTimeout(r, 2500))]);
        if (!disposed) textFor[sp]();
      },
      true,
    );

  // ════════════════ 1000일 방 ════════════════
  // 응원봉(공식 응원봉 V2 모양 — avatar.js 모양을 크게): 흰 손잡이 · 맑은 향수병 몸통 · 분홍 꽃 뚜껑, 숨쉬듯 빛남
  const ped = lay.pedestal;
  const stick = { core: null, halo: null, pool: null, glass: null };
  let parts = null;
  try {
    parts = ped && AV && AV.avatarParts ? AV.avatarParts() : null;
  } catch (e) {
    console.warn('[exhibits] 응원봉 모양을 못 만듦', e);
  }
  if (parts && parts.frame && parts.glass && parts.core) {
    const box = new THREE.Box3().setFromBufferAttribute(parts.frame.getAttribute('position'));
    box.union(new THREE.Box3().setFromBufferAttribute(parts.glass.getAttribute('position')));
    const SCALE = 1.3 / Math.max(0.05, box.max.y - box.min.y); // 받침 위 1.3m(사람 키쯤 — 사유의 방 불상처럼)
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    const top = ped.base + ped.h;
    const place = (g) => g.clone().translate(-cx, -box.min.y, -cz).scale(SCALE, SCALE, SCALE).translate(ped.x, top + 0.02, ped.z);
    const frameG = place(parts.frame);
    if (!frameG.getAttribute('normal')) frameG.computeVertexNormals();
    const frame = addTo('room1000', new THREE.Mesh(frameG, shadeMat(0.15, 'room1000')));
    frame.name = 'stick:frame';
    // 병 속 빛: 또렷한 공 대신 은은한 분홍(더하기 섞기) — 병 전체가 물드는 느낌
    const coreMat = new THREE.MeshBasicMaterial({ color: C('#ff8fb4').multiplyScalar(1.5), toneMapped: false, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
    const coreG = place(parts.core);
    coreG.computeBoundingBox();
    const cc = coreG.boundingBox.getCenter(new THREE.Vector3());
    coreG.translate(-cc.x, -cc.y, -cc.z).scale(1.5, 1.35, 1.5).translate(cc.x, cc.y, cc.z);
    stick.core = addTo('room1000', new THREE.Mesh(coreG, coreMat));
    stick.core.renderOrder = 5;
    const glassG = place(parts.glass);
    if (!glassG.getAttribute('color')) {
      const n = glassG.getAttribute('position').count;
      const arr = new Float32Array(n * 3).fill(1);
      const tc = C('#fbe6ee'); // 공식 응원봉 돔: 하얀 우윳빛에 분홍 기운
      for (let i = 0; i < n; i++) {
        arr[i * 3] = tc.r;
        arr[i * 3 + 1] = tc.g;
        arr[i * 3 + 2] = tc.b;
      }
      glassG.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    }
    stick.glass = addTo('room1000', new THREE.Mesh(glassG, glassMat('room1000', 1, 0.42)));
    // 흰 띠에 작게 'RESCENE'(공식 사진처럼) — 받침 응원봉만(손 크기에선 안 보임). 글씨는 들어오는 쪽(북)을 봄
    if (AV.STICK_BAND) {
      const B = AV.STICK_BAND;
      const cv = document.createElement('canvas');
      cv.width = 1024;
      cv.height = 64;
      const cx2 = cv.getContext('2d');
      cx2.fillStyle = '#8d8781';
      cx2.font = '600 30px "Gowun Batang", serif';
      cx2.textAlign = 'center';
      cx2.textBaseline = 'middle';
      cx2.fillText('R E S C E N E', 512, 34);
      const tx = new THREE.CanvasTexture(cv);
      tx.colorSpace = THREE.SRGBColorSpace;
      const bandG = place(new THREE.CylinderGeometry(B.r * 1.012, B.r * 1.012, B.y1 - B.y0, 64, 1, true).translate(B.x, (B.y0 + B.y1) / 2, B.z));
      const word = addTo('room1000', new THREE.Mesh(bandG, own(new THREE.MeshBasicMaterial({ map: own(tx), transparent: true, depthWrite: false }))));
      word.renderOrder = 6;
    }
    stick.glass.renderOrder = 4;
    // 둘레 빛(카메라를 봄) · 받침 위 빛 고임
    const lp = place(new THREE.BufferGeometry().setFromPoints([AV.LANTERN || new THREE.Vector3(0.3, 0.68, 0.1)]));
    const c0 = lp.getAttribute('position');
    const glowAt = new THREE.Vector3(c0.getX(0), c0.getY(0), c0.getZ(0));
    lp.dispose();
    stick.halo = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: dotTex, color: C(AV.GLOW || '#ffb6cb').multiplyScalar(1.3), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, toneMapped: false })));
    stick.halo.position.copy(glowAt);
    stick.halo.scale.setScalar(2.4);
    stick.halo.renderOrder = 5;
    groups.room1000.add(stick.halo);
    const pg = new THREE.PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2).translate(ped.x, top + 0.004, ped.z);
    stick.pool = addTo('room1000', new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: dotTex, color: C('#ff9fbd'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35, toneMapped: false })));
    stick.pool.renderOrder = 3;
  }

  // 돔 천장 별 = 다녀간 리마인 수(보이는 수는 휴대폰 2천 · 컴퓨터 4천까지)
  const CAP = MOBILE ? 2048 : STAR_CAP;
  const starPosArr = new Float32Array(CAP * 3);
  const starPh = new Float32Array(CAP);
  let builtStars = 0;
  let totalStars = 0;
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPosArr, 3));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPh, 1));
  starGeo.setDrawRange(0, 0);
  const starMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: PR }, uTex: { value: dotTex }, uSize: { value: 0.11 } },
    vertexShader: /* glsl */ `
      attribute float aPhase; uniform float uTime; uniform float uPR; uniform float uSize; varying float vT;
      void main(){
        vT = 0.55 + 0.45 * sin(uTime * (0.22 + aPhase * 0.4) + aPhase * 40.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        float k = 0.5 + 1.0 * fract(aPhase * 13.7) * fract(aPhase * 7.1);
        gl_PointSize = max(1.4 * uPR, uSize * k * uPR * (300.0 / max(0.5, -mv.z)));
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; varying float vT;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float a = texture2D(uTex, gl_PointCoord).a * vT * 0.9 + smoothstep(0.32, 0.0, r) * 0.5 * vT;
        if (a < 0.01) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.88, 0.7), vec3(1.0), smoothstep(0.4, 0.0, r)) * 1.35, a);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  stars.renderOrder = 6;
  groups.room1000.add(stars);
  own(starGeo);
  own(starMat);
  const hash = (n) => {
    let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function setStars(n) {
    totalStars = Math.max(0, Math.floor(Number(n) || 0));
    const want = visibleStars(totalStars, CAP);
    for (; builtStars < want; builtStars++) {
      const v = starPos(builtStars, dome);
      starPosArr[builtStars * 3] = v.x;
      starPosArr[builtStars * 3 + 1] = v.y;
      starPosArr[builtStars * 3 + 2] = v.z;
      starPh[builtStars] = hash(builtStars + 7);
    }
    starGeo.getAttribute('position').needsUpdate = true;
    starGeo.getAttribute('aPhase').needsUpdate = true;
    starGeo.setDrawRange(0, want);
  }
  // 내 별: 반짝 생겨났다가 조금 크게 남음
  const mineMat = new THREE.SpriteMaterial({ map: dotTex, color: C('#ff9ec0').multiplyScalar(1.3), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const mine = new THREE.Sprite(own(mineMat));
  mine.visible = false;
  mine.renderOrder = 7;
  groups.room1000.add(mine);
  let mineT = -1;
  function myStar(n) {
    const k = Number.isFinite(n) && n > 0 ? Math.floor(n) : totalStars + 1;
    if (k > totalStars) setStars(k);
    const v = starPos(k - 1, dome);
    // 빛 번짐 판이 돔 면에 걸려 잘리지 않게 방 가운데 쪽으로 1m 쯤 당겨 놓음(아래에서 보면 같은 자리)
    mine.position.set(v.x, v.y, v.z).lerp(new THREE.Vector3(dome.x, 1.6, dome.z), 0.12);
    mine.visible = true;
    mineT = 0;
    return { x: v.x, y: v.y, z: v.z };
  }
  // 별똥별: 1~2분에 한 번, 돔을 짧게 가로지름(1000일 방이 보일 때만)
  const shootPos = new Float32Array(18); // 꼬리 둘 · 목 둘 · 머리 둘(물방울 모양)
  const shootCol = new Float32Array(24);
  const shootGeo = new THREE.BufferGeometry();
  shootGeo.setAttribute('position', new THREE.BufferAttribute(shootPos, 3));
  shootGeo.setAttribute('color', new THREE.BufferAttribute(shootCol, 4));
  shootGeo.setIndex([0, 1, 4, 0, 4, 5, 1, 2, 3, 1, 3, 4]);
  const shootMesh = new THREE.Mesh(own(shootGeo), own(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })));
  shootMesh.frustumCulled = false;
  shootMesh.visible = false;
  shootMesh.renderOrder = 7;
  groups.room1000.add(shootMesh);
  shootCol.set([1, 0.9, 0.85, 0, 1.5, 1.42, 1.32, 0, 1.8, 1.7, 1.6, 0, 1.8, 1.7, 1.6, 0, 1.5, 1.42, 1.32, 0, 1, 0.9, 0.85, 0]);
  const shoot = { on: false, t0: 0, dur: 1.3, u0: 0, v0: 0, du: 0, dv: 0, next: 20 + Math.random() * 40 };
  const _sh = new THREE.Vector3();
  const _st = new THREE.Vector3();
  const _ss = new THREE.Vector3();
  const _sc = new THREE.Vector3();
  function stepShoot(t) {
    if (!shoot.on) {
      if (t < shoot.next) return;
      Object.assign(shoot, { on: true, t0: t, dur: 1.1 + Math.random() * 0.5, u0: Math.random(), v0: 0.15 + Math.random() * 0.45, du: (Math.random() < 0.5 ? -1 : 1) * (0.05 + Math.random() * 0.04), dv: 0.22 + Math.random() * 0.16 });
      shootMesh.visible = true;
    }
    const k = (t - shoot.t0) / shoot.dur;
    if (k >= 1 || k < 0) {
      shoot.on = false;
      shootMesh.visible = false;
      shoot.next = t + 60 + Math.random() * 60;
      return;
    }
    const h = domePoint(shoot.u0 + shoot.du * k, shoot.v0 + shoot.dv * k, dome);
    const kt = Math.max(0, k - 0.38);
    const tl = domePoint(shoot.u0 + shoot.du * kt, shoot.v0 + shoot.dv * kt, dome);
    _sh.set(h.x, h.y, h.z);
    _st.set(tl.x, tl.y, tl.z);
    _sc.set(dome.x, 1.6, dome.z).sub(_sh).normalize();
    _ss.copy(_sh).sub(_st).cross(_sc).normalize();
    const wN = 0.055; // 목(가장 넓은 곳)
    const wP = 0.02; // 머리 끝
    const wT = 0.004; // 꼬리
    const nx = _st.x + (_sh.x - _st.x) * 0.9;
    const ny = _st.y + (_sh.y - _st.y) * 0.9;
    const nz = _st.z + (_sh.z - _st.z) * 0.9;
    const P = (i, x, y, z, w) => {
      shootPos[i * 3] = x + _ss.x * w;
      shootPos[i * 3 + 1] = y + _ss.y * w;
      shootPos[i * 3 + 2] = z + _ss.z * w;
    };
    P(0, _st.x, _st.y, _st.z, -wT);
    P(1, nx, ny, nz, -wN);
    P(2, _sh.x, _sh.y, _sh.z, -wP);
    P(3, _sh.x, _sh.y, _sh.z, wP);
    P(4, nx, ny, nz, wN);
    P(5, _st.x, _st.y, _st.z, wT);
    const env = Math.sin(Math.PI * Math.min(1, k * 1.1));
    for (let i = 1; i <= 4; i++) shootCol[i * 4 + 3] = env;
    shootGeo.getAttribute('position').needsUpdate = true;
    shootGeo.getAttribute('color').needsUpdate = true;
  }

  // ════════════════ 쉼터 화면 ════════════════
  const scr = lay.screen;
  if (scr && scr.slot) {
    const s = scr.slot;
    const bez = new Geo();
    const edge = lin('#121214');
    bez.wallBox(s, -s.w / 2 - 0.04, s.w / 2 + 0.04, s.y - s.h / 2 - 0.04, s.y + s.h / 2 + 0.04, WALL_N, WALL_N + 0.05, faces(edge, lin('#232327'), lin('#3a3a40'), edge));
    bez.wallQuad(s, 0, s.y, s.w, s.h, WALL_N + 0.051, undefined, lin('#060607'));
    addTo('lounge', new THREE.Mesh(bez.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'lounge')));
    if (scr.tiles.length) {
      const W = 2048;
      const cols = Math.max(...scr.tiles.map((t) => t.col)) + 1;
      const rows = Math.max(...scr.tiles.map((t) => t.row)) + 1;
      const tw = Math.floor(W / cols);
      const th = Math.round((tw * scr.tiles[0].h) / scr.tiles[0].w);
      const H = th * rows;
      const geo = new Geo();
      scr.tiles.forEach((t) => {
        const uv = [(t.col * tw + 1) / W, 1 - ((t.row + 1) * th - 1) / H, ((t.col + 1) * tw - 1) / W, 1 - (t.row * th + 1) / H];
        geo.wallQuad(s, t.u, t.y, t.w, t.h, WALL_N + 0.053, uv, [1, 1, 1, 1]);
      });
      const mat = new THREE.MeshBasicMaterial({ color: 0x111111, toneMapped: false });
      addTo('lounge', new THREE.Mesh(geo.build(), mat));
      const held = { cv: null };
      addJob('lounge', s.x, s.z, async (j, gen) => {
        const cv = canvas(W, H);
        const g = ctx2d(cv);
        held.cv = cv;
        g.fillStyle = '#060607';
        g.fillRect(0, 0, W, H);
        await Promise.all(
          scr.tiles.map(async (t) => {
            const im = await loadImageQ(t.video.thumb);
            const x = t.col * tw;
            const y = t.row * th;
            if (im) {
              // 가운데를 채워 자름
              const k = Math.max(tw / im.naturalWidth, th / im.naturalHeight);
              const sw = tw / k;
              const sh = th / k;
              g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, x, y, tw, th);
            }
            // 작은 재생 표시(오른쪽 아래)
            const r = th * 0.07;
            const cx = x + tw - r * 1.9;
            const cy = y + th - r * 1.9;
            g.fillStyle = 'rgba(0,0,0,0.35)';
            g.beginPath();
            g.arc(cx, cy, r, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = 'rgba(255,255,255,0.9)';
            g.beginPath();
            g.moveTo(cx - r * 0.32, cy - r * 0.5);
            g.lineTo(cx + r * 0.52, cy);
            g.lineTo(cx - r * 0.32, cy + r * 0.5);
            g.closePath();
            g.fill();
          }),
        );
        if (disposed || j.gen !== gen) return;
        mat.map = texOf(cv);
        mat.color.setScalar(0.9);
        mat.needsUpdate = true;
      }, false, () => {
        dropTex(mat.map);
        mat.map = null;
        mat.color.setScalar(0.067);
        mat.needsUpdate = true;
        freeCanvas(held.cv);
        held.cv = null;
      });
    }
  }

  // ════════════════ 안원잘부관(서사관) — 방송 스튜디오 ════════════════
  const aw = lay.aw;
  const AWD = data.AWS;
  let slideNow = null;
  const awTick = { ringGeo: null, ringBase: [], ringCol: null, textGeo: null, textBase: [], onair: null, slide: null };
  const plaqueFaces = new Map(); // 기념패 자리 id → 그린 앞면(보기 카드에 크게 보여 줌)
  if (aw && AWD) {
    const vById = new Map(AWD.VIDEOS.map((v) => [v.id, v]));
    // 격자 아틀라스(영상 그림을 칸마다) — 받는 대로 한 장씩, 멀어지면 내려놓음
    const gridPics = (space, x, z, list, cw, ch, cropTall, mat) => {
      const n = Math.max(1, list.length);
      const cols = Math.max(1, Math.min(n, Math.floor(2048 / cw)));
      const rows = Math.ceil(n / cols);
      const W = cols * cw;
      const H = rows * ch;
      const uv = (i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        return [(c * cw + 1) / W, 1 - ((r + 1) * ch - 1) / H, ((c + 1) * cw - 1) / W, 1 - (r * ch + 1) / H];
      };
      const held = { cv: null, tex: null };
      addJob(
        space,
        x,
        z,
        async (j, gen) => {
          const cv = canvas(W, H);
          const g = ctx2d(cv);
          held.cv = cv;
          g.fillStyle = '#0d0d10';
          g.fillRect(0, 0, W, H);
          g.imageSmoothingQuality = 'high';
          let timer = 0;
          const flush = () => {
            timer = 0;
            if (j.gen !== gen || disposed) return;
            if (!held.tex) {
              held.tex = texOf(cv);
              mat.map = held.tex;
              mat.color.setScalar(0.96);
              mat.needsUpdate = true;
            } else held.tex.needsUpdate = true;
          };
          await Promise.all(
            list.map(async (it, i) => {
              if (!it || !it.src) return;
              const im = await loadImageQ(it.src);
              if (!im || j.gen !== gen) return;
              const c = i % cols;
              const r = Math.floor(i / cols);
              if (cropTall) {
                const sw = Math.min(im.naturalWidth, im.naturalHeight * (cw / ch));
                g.drawImage(im, (im.naturalWidth - sw) / 2, 0, sw, im.naturalHeight, c * cw, r * ch, cw, ch);
              } else g.drawImage(im, c * cw, r * ch, cw, ch);
              if (!timer) timer = setTimeout(flush, held.tex ? 350 : 60);
            }),
          );
          if (j.gen !== gen) return;
          if (timer) clearTimeout(timer);
          flush();
        },
        false,
        () => {
          dropTex(held.tex);
          held.tex = null;
          freeCanvas(held.cv);
          held.cv = null;
          mat.map = null;
          mat.color.setScalar(0.07);
          mat.needsUpdate = true;
        },
      );
      return uv;
    };
    const picMat = (screenLike) => new THREE.MeshBasicMaterial({ color: new THREE.Color(0.07, 0.07, 0.07), toneMapped: !screenLike });
    const frames = new Geo();
    const dark = lin('#0c0c0f');
    const edge = lin('#25252b');
    const perf = new Geo();
    // 1) 본편 · 쇼츠 묶음: 작은 필름 틀(검은 틀 + 위아래 구멍 줄) + 그림
    const filmCluster = (c, cw, ch, cropTall) => {
      if (!c.slot || !c.placed.length) return;
      const s = c.slot;
      const mat = picMat(false);
      const uv = gridPics('lounge', s.x, s.z, c.placed.map((q) => ({ src: (vById.get(q.photo.id) || {}).thumb })), cw, ch, cropTall, mat);
      const pics = new Geo();
      c.placed.forEach((q, i) => {
        const u = (q.x - s.x) * rx(s.a) + (q.z - s.z) * rz(s.a);
        const T = 0.035;
        const w2 = q.w / 2 + T;
        const h2 = q.h / 2 + T;
        const col = faces(dark, edge, lin('#3a3a42'), dark);
        frames.wallBox(s, u - w2, u + w2, q.y + h2 - T, q.y + h2, WALL_N, 0.012, col);
        frames.wallBox(s, u - w2, u + w2, q.y - h2, q.y - h2 + T, WALL_N, 0.012, col);
        frames.wallBox(s, u - w2, u - w2 + T, q.y - h2 + T, q.y + h2 - T, WALL_N, 0.012, col);
        frames.wallBox(s, u + w2 - T, u + w2, q.y - h2 + T, q.y + h2 - T, WALL_N, 0.012, col);
        // 필름 구멍(위아래 틀에 작은 밝은 네모)
        const nh = Math.max(3, Math.round((q.w + 2 * T) / 0.09));
        for (let k = 0; k < nh; k++) {
          const uu = u - w2 + ((k + 0.5) * (2 * w2)) / nh;
          for (const yy of [q.y + h2 - T / 2, q.y - h2 + T / 2]) perf.wallQuad(s, uu, yy, 0.018, 0.012, 0.0125, undefined, lin('#8c8a86'));
        }
        pics.wallQuad(s, u, q.y, q.w, q.h, 0.009, uv(i), [1, 1, 1, 1]);
      });
      addTo('lounge', new THREE.Mesh(pics.build(), mat)).name = `aw:${s.id}`;
    };
    filmCluster(aw.mains, 320, 180, false);
    filmCluster(aw.shorts, 102, 180, true);
    // 2) 큰 화면: 그날의 대표 영상 그림이 천천히 바뀜(7초 · 1.2초에 걸쳐 겹쳐 바뀜)
    if (aw.screen) {
      const s = aw.screen;
      frames.wallBox(s, -s.w / 2 - 0.06, s.w / 2 + 0.06, s.y - s.h / 2 - 0.06, s.y + s.h / 2 + 0.06, WALL_N, WALL_N + 0.07, faces(dark, edge, lin('#3a3a42'), dark));
      const mk = (n) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ color: 0x0b0b0d, toneMapped: false, transparent: true, depthWrite: false, opacity: n }));
        const [x, y, z] = at(s, 0, s.y, WALL_N + 0.072);
        m.position.set(x, y, z);
        m.rotation.y = s.a;
        own(m.geometry);
        own(m.material);
        groups.lounge.add(m);
        return m;
      };
      awTick.slide = { a: mk(1), b: mk(0), top: null, idx: -1, clock: 99, fade: null, busy: false };
      awTick.slide.top = awTick.slide.a;
    }
    // 3) TV 16 — 1000만 명예의 전당(2000만 하나 포함): 틀 + 그림 + 아래 띠 '1000만 · 달성 n일'
    const tvMat = picMat(true);
    const tvUv = gridPics('lounge', aw.screen ? aw.screen.x : -41, aw.screen ? aw.screen.z : 2, aw.tvs.map((t) => ({ src: (t.video || {}).thumb })), 320, 180, false, tvMat);
    const tvPics = new Geo();
    aw.tvs.forEach((t, i) => {
      const s = t.slot;
      frames.wallBox(s, -s.w / 2, s.w / 2, s.y - s.h / 2, s.y + s.h / 2, WALL_N, WALL_N + 0.07, faces(dark, edge, lin('#3a3a42'), dark));
      const ph = s.h - 0.15;
      tvPics.wallQuad(s, 0, s.y + s.h / 2 - 0.03 - ph / 2, (ph * 16) / 9, ph, WALL_N + 0.072, tvUv(i), [1, 1, 1, 1]);
    });
    if (aw.tvs.length) addTo('lounge', new THREE.Mesh(tvPics.build(), tvMat));
    // 4) 장 6: 대표 영상 큰 그림 + 장 제목 · 기간 · 한 줄(벽 글씨)
    const chMat = picMat(false);
    const chUv = gridPics('lounge', -30, -9, aw.chapters.map((c) => ({ src: c.ch.rep_big || (c.video || {}).big || (c.video || {}).thumb })), 640, 360, false, chMat);
    const chPics = new Geo();
    aw.chapters.forEach((c, i) => {
      const s = c.slot;
      const pw = s.w * 0.86;
      const ph = (pw * 9) / 16;
      const py = s.y + s.h / 2 - ph / 2;
      frames.wallBox(s, -pw / 2 - 0.03, pw / 2 + 0.03, py - ph / 2 - 0.03, py + ph / 2 + 0.03, WALL_N, 0.012, faces(dark, edge, lin('#3a3a42'), dark));
      chPics.wallQuad(s, 0, py, pw, ph, 0.014, chUv(i), [1, 1, 1, 1]);
      // 그림 아래 글씨 자리: 구운 빛 면(벽 면 + 0.6cm)을 짙은 무광 판으로 가림 — 판 앞면은 벽 면에서 2.4cm(구운 면보다 1.8cm 앞)
      const darkF = faces(lin('#15151a'), lin('#1d1d22'), lin('#26262c'), lin('#101013'));
      frames.wallBox(s, -s.w / 2, s.w / 2, s.y - s.h / 2, py - ph / 2 - 0.03, WALL_N, WALL_N + 0.024, darkF);
      // 그림 양옆 흰 띠도 같은 짙은 판으로(흰 빛이 눈부시지 않게 — 그림 테두리는 그대로)
      frames.wallBox(s, -s.w / 2, -pw / 2 - 0.03, py - ph / 2 - 0.03, s.y + s.h / 2, WALL_N, WALL_N + 0.024, darkF);
      frames.wallBox(s, pw / 2 + 0.03, s.w / 2, py - ph / 2 - 0.03, s.y + s.h / 2, WALL_N, WALL_N + 0.024, darkF);
      c.textTop = py - ph / 2 - 0.08;
    });
    if (aw.chapters.length) addTo('lounge', new THREE.Mesh(chPics.build(), chMat));
    // 5) 구석 판 4: 어두운 판(글은 아래 글씨 아틀라스)
    for (const c of aw.corners) {
      const s = c.slot;
      frames.wallBox(s, -s.w / 2, s.w / 2, s.y - s.h / 2, s.y + s.h / 2, WALL_N, WALL_N + 0.03, faces(lin('#17171c'), lin('#25252b'), lin('#34343b'), dark));
    }
    // 6) 기념패 3(10만 은 · 100만 금 · 200만 로즈골드): 받침(구워짐) 위 작은 대 + 유튜브 버튼 모양 두꺼운 금속판(앞면은 그림)
    for (const pq of aw.plaques) {
      const s = pq.slot;
      const face = plaqueFace(pq.m, (AWD.CHANNEL && AWD.CHANNEL.name) || '');
      const T = PLAQUE_TONE[face.tier];
      const FW = MOBILE ? 512 : 640;
      const fc = canvas(FW, FW * 1.25);
      const paint = () => paintPlaque(fc.getContext('2d'), fc.width, fc.height, face);
      paint();
      const ftex = texOf(fc);
      const shot = { canvas: fc, url: '' };
      plaqueFaces.set(s.id, shot);
      if (!fontsOk)
        fontJob.then(() => {
          if (!fontsOk || disposed) return;
          paint();
          ftex.needsUpdate = true;
          shot.url = '';
        });
      const g = new THREE.BoxGeometry(0.46, 0.575, 0.045);
      const col = C(T.edge);
      const arr = new Float32Array(g.getAttribute('position').count * 3);
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] = col.r;
        arr[i + 1] = col.g;
        arr[i + 2] = col.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      const edge = shadeMat(0.9, 'lounge');
      const front = tint(new THREE.MeshBasicMaterial({ map: ftex }), 'lounge');
      const m = addTo('lounge', new THREE.Mesh(g, [edge, edge, edge, edge, front, edge]));
      m.position.set(s.x, s.h + 0.34, s.z);
      m.rotation.set(-0.22, s.a, 0, 'YXZ');
      const stand = addTo('lounge', new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.14), shadeMat(0.2, 'lounge')));
      stand.position.set(s.x, s.h + 0.025, s.z);
      pq.plate = m;
    }
    if (!frames.empty) addTo('lounge', new THREE.Mesh(frames.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'lounge')));
    if (!perf.empty) addTo('lounge', new THREE.Mesh(perf.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'lounge')));
    // 7) 구독자의 길: 바닥 빛 고리(가까우면 밝게)
    if (aw.rings.length) {
      const S = 128;
      const rc = canvas(S, S);
      const rg = rc.getContext('2d');
      const grd = rg.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S / 2);
      grd.addColorStop(0, 'rgba(255,255,255,0)');
      grd.addColorStop(0.55, 'rgba(255,255,255,1)');
      grd.addColorStop(0.7, 'rgba(255,255,255,0.35)');
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      rg.fillStyle = grd;
      rg.fillRect(0, 0, S, S);
      const ringTex = texOf(rc);
      const rgeo = new Geo(true);
      for (const r of aw.rings) {
        const R0 = r.m.subs >= 1000000 && r.m.subs % 1000000 === 0 ? 0.5 : 0.36;
        const { x, z } = r.slot;
        const c = C(r.m.subs >= 1000000 ? '#ffd27a' : '#ffe9c4');
        awTick.ringBase.push([c.r, c.g, c.b]);
        rgeo.quad([x - R0, 0.008, z + R0], [x + R0, 0.008, z + R0], [x + R0, 0.008, z - R0], [x - R0, 0.008, z - R0], [0, 0, 1, 1], [c.r, c.g, c.b, 0.55]);
      }
      const rm = addTo('lounge', new THREE.Mesh(rgeo.build(), new THREE.MeshBasicMaterial({ map: ringTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
      rm.renderOrder = 2;
      awTick.ringGeo = rm.geometry;
    }
    // 8) 글씨(한 장): 채널 이름 · 장 글 · TV 띠 · 고리 옆 바닥 글씨 · 기념패 · 구석 판 · ON AIR
    const buildAwText = () => {
      const items = [];
      const parts = [];
      const push = (it, part) => {
        items.push(it);
        parts.push(part);
      };
      const m = TPX;
      if (aw.sign && AWD.CHANNEL) {
        const s = aw.sign;
        push({ w: s.w * m, h: s.h * m, draw: (g, x, y, w, h) => {
          g.textAlign = 'center';
          if ('letterSpacing' in g) g.letterSpacing = `${h * 0.04}px`;
          fit(g, AWD.CHANNEL.name, 700, h * 0.5, SERIF, w * 0.96);
          g.fillText(AWD.CHANNEL.name, x + w / 2, y + h * 0.66);
          if ('letterSpacing' in g) g.letterSpacing = '0px';
        } }, { k: 'cream', s, u: 0, y: s.y, w: s.w, h: s.h, n: WALL_N + 0.004 });
      }
      for (const c of aw.chapters) {
        const s = c.slot;
        const th = c.textTop - (s.y - s.h / 2) + 0.02;
        push({ w: s.w * m, h: th * m, draw: (g, x, y, w) => {
          g.textAlign = 'left';
          g.fillStyle = 'rgb(160,160,160)';
          g.font = `500 ${0.05 * m}px ${SANS}`;
          g.fillText(`${c.slot.order + 1}장 · ${fmtPeriod(c.ch.period)}`, x + w * 0.07, y + 0.07 * m);
          g.fillStyle = '#fff';
          fit(g, c.ch.title, 700, 0.12 * m, SERIF, w * 0.86);
          g.fillText(c.ch.title, x + w * 0.07, y + 0.22 * m);
          g.fillStyle = 'rgb(220,220,220)';
          g.font = `400 ${0.05 * m}px ${SANS}`;
          wrap(g, c.ch.line, w * 0.86).slice(0, 3).forEach((ln, k) => g.fillText(ln, x + w * 0.07, y + (0.33 + k * 0.075) * m));
        } }, { k: 'cream', s, u: 0, y: c.textTop - th / 2, w: s.w, h: th, n: WALL_N + 0.03 });
      }
      for (const t of aw.tvs) {
        const s = t.slot;
        const txt = `${t.item.level}만 · 달성 ${t.item.days}일`;
        push({ w: s.w * m * 1.6, h: 0.09 * m * 1.6, draw: (g, x, y, w, h) => {
          g.textAlign = 'center';
          fit(g, txt, 600, h * 0.62, SANS, w * 0.9, 6);
          g.fillText(txt, x + w / 2, y + h * 0.72);
        } }, { k: t.item.level >= 2000 ? 'gold' : 'light', s, u: 0, y: s.y - s.h / 2 + 0.06, w: s.w * 0.9, h: 0.075, n: WALL_N + 0.073 });
      }
      for (const c of aw.corners) {
        const s = c.slot;
        const card = awCard({ aw: 'corner', what: c.what }, data, {});
        push({ w: s.w * m, h: s.h * m, draw: (g, x, y, w, h) => {
          const pad = w * 0.06;
          g.textAlign = 'left';
          g.fillStyle = '#fff';
          fit(g, card.title, 700, 0.11 * m, SERIF, w - pad * 2);
          g.fillText(card.title, x + pad, y + 0.17 * m);
          // 줄이 많으면 글씨를 줄여 판 안에
          const lines = card.lines.filter(Boolean);
          let fs = 0.052 * m;
          let rowsOut = [];
          for (let k = 0; k < 6; k++) {
            g.font = `400 ${fs}px ${SANS}`;
            rowsOut = lines.flatMap((l) => wrap(g, l, w - pad * 2));
            if (0.26 * m + rowsOut.length * fs * 1.35 < h - pad * 0.6) break;
            fs *= 0.88;
          }
          g.fillStyle = 'rgb(222,222,222)';
          rowsOut.forEach((ln, k) => g.fillText(ln, x + pad, y + 0.26 * m + (k + 0.8) * fs * 1.35));
        } }, { k: 'light', s, u: 0, y: s.y, w: s.w, h: s.h, n: WALL_N + 0.032 });
      }
      for (const r of aw.rings) {
        const txt = `${r.m.date.slice(5).replace('-', '.')} · ${fmtSubs(r.m.subs)}`;
        push({ w: 0.9 * m, h: 0.16 * m, draw: (g, x, y, w, h) => {
          g.textAlign = 'center';
          fit(g, txt, 600, h * 0.62, SANS, w * 0.94, 6);
          g.fillText(txt, x + w / 2, y + h * 0.72);
        } }, { k: 'floor', r });
      }
      if (aw.onair) {
        const s = aw.onair;
        push({ w: s.w * m, h: s.h * m, draw: (g, x, y, w, h) => {
          g.textAlign = 'center';
          if ('letterSpacing' in g) g.letterSpacing = `${h * 0.08}px`;
          fit(g, 'ON AIR', 800, h * 0.56, SANS, w * 0.86);
          g.fillText('ON AIR', x + w / 2, y + h * 0.7);
          if ('letterSpacing' in g) g.letterSpacing = '0px';
        } }, { k: 'onair', s });
      }
      if (!items.length) return;
      const A2 = textAtlas(items, 2048);
      const geo = { cream: new Geo(), light: new Geo(), gold: new Geo(), onair: new Geo() };
      const floorPos = [];
      const floorUv = [];
      parts.forEach((pt, i) => {
        if (pt.k === 'floor') {
          floorPos.push(pt.r);
          floorUv.push(A2.uv(i));
          return;
        }
        if (pt.k === 'onair') {
          const s = pt.s;
          const box = new Geo();
          box.wallBox(s, -s.w / 2, s.w / 2, s.y - s.h / 2, s.y + s.h / 2, WALL_N, WALL_N + 0.08, faces(lin('#141416'), lin('#232327'), lin('#303036'), lin('#0c0c0e')));
          addTo('garden', new THREE.Mesh(box.build(), tint(new THREE.MeshBasicMaterial({ vertexColors: true }), 'garden')));
          geo.onair.wallQuad(s, 0, s.y, s.w, s.h, WALL_N + 0.082, A2.uv(i), [1, 1, 1, 1]);
          return;
        }
        geo[pt.k].wallQuad(pt.s, pt.u, pt.y, pt.w, pt.h, pt.n, A2.uv(i), [1, 1, 1, 1]);
      });
      if (!geo.cream.empty) addTo('lounge', new THREE.Mesh(geo.cream.build(), textMat(A2.tex, 'lounge', '#f1e8d6', 1, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))).renderOrder = 3;
      if (!geo.light.empty) addTo('lounge', new THREE.Mesh(geo.light.build(), textMat(A2.tex, 'lounge', '#e6e3dc', 0.95))).renderOrder = 2;
      if (!geo.gold.empty) addTo('lounge', new THREE.Mesh(geo.gold.build(), textMat(A2.tex, 'lounge', '#f0d58a', 1.1))).renderOrder = 2;
      if (!geo.onair.empty) {
        const om = new THREE.MeshBasicMaterial({ alphaMap: A2.tex, transparent: true, depthWrite: false, color: C('#ff3a30').multiplyScalar(1.5), toneMapped: false });
        addTo('garden', new THREE.Mesh(geo.onair.build(), om)).renderOrder = 2;
        awTick.onair = om;
      }
      // 고리 옆 바닥 글씨(걸어가며 읽게: 글 위쪽 = 서쪽) — 가까우면 커짐
      if (floorPos.length) {
        const pos = new Float32Array(floorPos.length * 18);
        const uvs = new Float32Array(floorPos.length * 12);
        floorPos.forEach((r, k) => {
          const [u0, v0, u1, v1] = floorUv[k];
          uvs.set([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], k * 12);
          awTick.textBase.push({ x: r.slot.x, z: r.slot.z - 0.88 });
        });
        const tg = new THREE.BufferGeometry();
        tg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        tg.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        const tm = addTo('lounge', new THREE.Mesh(tg, textMat(A2.tex, 'lounge', '#f6e6c4', 1.05)));
        tm.frustumCulled = false;
        tm.renderOrder = 3;
        awTick.textGeo = tg;
        placeFloorText(-99, -99);
      }
    };
    addJob('lounge', -30, 2, async () => {
      await Promise.race([fontJob, new Promise((r) => setTimeout(r, 2500))]);
      if (!disposed) buildAwText();
    }, true);
    // ON AIR 글씨는 정원에서도 보여야 함
    addJob('garden', -16, 9, async () => {}, true);
  }
  // 바닥 글씨: 사람이 가까우면 1.5배까지(걸으면 커지는 느낌)
  function placeFloorText(px, pz) {
    const tg = awTick.textGeo;
    if (!tg) return;
    const pos = tg.getAttribute('position');
    const a = pos.array;
    awTick.textBase.forEach((b, k) => {
      const d = Math.hypot(px - b.x, pz - (b.z + 0.88));
      const sc = 1 + 0.5 * Math.max(0, Math.min(1, 1 - d / 2.4));
      const w = 0.45 * sc; // 글 폭 반(남북)
      const h = 0.08 * sc; // 글 높이 반(동서)
      const y = 0.012;
      // bl, br, tr, tl — 오른쪽 = 북(−z), 위 = 서(−x)
      const bl = [b.x + h, y, b.z + w];
      const br = [b.x + h, y, b.z - w];
      const tr = [b.x - h, y, b.z - w];
      const tl = [b.x - h, y, b.z + w];
      a.set([...bl, ...br, ...tr, ...bl, ...tr, ...tl], k * 18);
    });
    pos.needsUpdate = true;
  }
  async function nextSlide() {
    const sl = awTick.slide;
    if (!sl || sl.busy || !aw || !aw.slides.length) return;
    sl.busy = true;
    const k = (sl.idx + 1) % aw.slides.length;
    const im = await loadImageQ(aw.slides[k].big);
    sl.busy = false;
    if (!im || disposed) return;
    const tex = own(new THREE.Texture(im));
    tex.colorSpace = SRGB;
    tex.anisotropy = ANISO;
    tex.needsUpdate = true;
    const inc = sl.top === sl.a ? sl.b : sl.a;
    dropTex(inc.material.map);
    inc.material.map = tex;
    inc.material.color.setScalar(0.95);
    inc.material.opacity = 0;
    inc.material.needsUpdate = true;
    inc.renderOrder = 3;
    sl.top.renderOrder = 2;
    sl.fade = { inc, out: sl.top, v: 0 };
    sl.top = inc;
    sl.idx = k;
    slideNow = aw.slides[k].id;
  }

  // ════════════════ 매 프레임 ════════════════
  let lastSpace = null;
  let gainClock = 0;
  function update(dt = 0.016, t = 0, who = null) {
    if (disposed) return;
    if (who && Number.isFinite(who.x)) {
      me.x = who.x;
      me.z = who.z;
      if (who.space) me.space = who.space;
      if (me.space && me.space !== lastSpace) {
        lastSpace = me.space;
        // 안 보이는 공간(이웃이 아닌 곳)의 전시물은 그리지 않고, 그곳 사진 텍스처는 내려놓음(돌아오면 다시 받음)
        const vis = new Set([me.space, ...(NEIGHBORS[me.space] || [])]);
        for (const [id, g] of Object.entries(groups)) g.visible = vis.has(id);
        unloadFar(vis);
        prefetch(me.space);
        for (const n of NEIGHBORS[me.space] || []) prefetch(n, true);
        if (me.space === 'room1000' && !shoot.on && shoot.next < t + 6) shoot.next = t + 6 + Math.random() * 18; // 들어오자마자 말고 조금 뒤
      }
    }
    pump();
    // 사진이 오면 서서히
    for (let i = fades.length - 1; i >= 0; i--) {
      const f = fades[i];
      f.v = Math.min(1, f.v + dt * 1.6);
      if (f.t) f.t.fade = f.v;
      if (f.op) f.op.opacity = f.v;
      if (f.set) f.set(f.v);
      if (f.v >= 1) {
        if (f.op) f.op.transparent = false;
        if (f.op) f.op.needsUpdate = true;
        fades.splice(i, 1);
      }
    }
    if (fades.length) retint();
    gainClock += dt;
    if (gainClock > 1) {
      gainClock = 0;
      retint();
      for (const sh of shaders) sh.mat.uniforms.uGain.value = gainOf(sh.space);
    }
    starMat.uniforms.uTime.value = t;
    TIME.value = t;
    if (camera && camera.isPerspectiveCamera && renderer) {
      renderer.getDrawingBufferSize(_dbs);
      FOCAL.value = _dbs.y / (2 * Math.tan((camera.fov * Math.PI) / 360));
    }
    // 응원봉: 5.5초에 한 번 숨쉬듯
    const br = 0.5 + 0.5 * Math.sin((t * Math.PI * 2) / 5.5);
    if (stick.core) stick.core.material.opacity = 0.22 + 0.22 * br;
    if (stick.glass) stick.glass.material.uniforms.uEmit.value = 0.12 + 0.22 * br;
    if (stick.halo) {
      stick.halo.material.opacity = 0.3 + 0.32 * br;
      stick.halo.scale.setScalar(2.2 + 0.35 * br);
    }
    if (stick.pool) stick.pool.material.opacity = 0.22 + 0.2 * br;
    // 향수병: 병마다 조금씩 다른 때에 숨쉬듯(병 속 빛 · 받침 위 색 빛)
    if (bottles && groups.story.visible) {
      const pa = bottles.poolAttr;
      for (let i = 0; i < bottles.base.length; i++) {
        const b = 0.5 + 0.5 * Math.sin((t * Math.PI * 2) / 6.5 + i * 0.85);
        bottles.liquid.setColorAt(i, _bc.copy(bottles.base[i]).multiplyScalar(1.0 + 0.4 * b));
        if (pa) {
          const c = bottles.poolBase[i];
          const k = 0.55 + 0.6 * b;
          for (let v = i * 6; v < i * 6 + 6; v++) pa.setXYZ(v, c.r * k, c.g * k, c.b * k);
        }
      }
      if (bottles.liquid.instanceColor) bottles.liquid.instanceColor.needsUpdate = true;
      if (pa) pa.needsUpdate = true;
    }
    if (groups.room1000.visible) stepShoot(t);
    // 안원잘부관: 큰 화면 슬라이드 · 바닥 고리 · 글씨 · ON AIR
    if (awTick.slide && groups.lounge.visible) {
      const sl = awTick.slide;
      sl.clock += dt;
      if (sl.clock > 7) {
        sl.clock = 0;
        nextSlide();
      }
      if (sl.fade) {
        sl.fade.v = Math.min(1, sl.fade.v + dt / 1.2);
        sl.fade.inc.material.opacity = sl.fade.v;
        if (sl.fade.v >= 1) {
          dropTex(sl.fade.out.material.map);
          sl.fade.out.material.map = null;
          sl.fade.out.material.opacity = 0;
          sl.fade.out.material.needsUpdate = true;
          sl.fade = null;
        }
      }
    }
    if (awTick.ringGeo && groups.lounge.visible && aw) {
      const ca = awTick.ringGeo.getAttribute('color');
      aw.rings.forEach((r, k) => {
        const d = Math.hypot(me.x - r.slot.x, me.z - r.slot.z);
        const near = Math.max(0, Math.min(1, 1 - d / 2.4));
        const breath = 0.5 + 0.5 * Math.sin(t * 1.1 - k * 0.35);
        const a = 0.38 + 0.2 * breath + 0.5 * near;
        for (let v = k * 6; v < k * 6 + 6; v++) ca.setW(v, a);
      });
      ca.needsUpdate = true;
      placeFloorText(me.x, me.z);
    }
    if (awTick.onair) awTick.onair.color.setRGB(1, 0.23, 0.19).multiplyScalar(1.3 + 0.25 * Math.sin(t * 2.2));
    // 내 별
    if (mineT >= 0) {
      mineT += dt;
      const flash = Math.exp(-mineT * 1.6);
      mine.scale.setScalar(0.55 + 2.4 * flash + 0.08 * Math.sin(t * 3));
      mineMat.opacity = 0.75 + 0.25 * flash;
    }
  }

  function cardFor(p) {
    const c = makeCard(p, data, { stars: totalStars, slide: slideNow });
    const shot = p.aw === 'plaque' && plaqueFaces.get(p.id);
    if (shot) {
      if (!shot.url) shot.url = shot.canvas.toDataURL('image/png');
      c.img = { src: shot.url, alt: `${c.title} 기념패` };
    }
    return c;
  }

  function dispose() {
    disposed = true;
    jobs.length = 0;
    for (const g of Object.values(groups)) {
      g.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      root.remove(g);
    }
    for (const x of owned) if (x && typeof x.dispose === 'function') x.dispose();
    owned.clear();
  }

  // 처음엔 정원(시작 자리)과 그 이웃의 글씨 · 사진부터
  retint();
  return {
    pickables: lay.pickables,
    update,
    prefetch,
    setStars,
    myStar,
    cardFor,
    dispose,
    // 시험 · 미리보기용
    status: () => {
      const out = {};
      for (const j of jobs) {
        const o = (out[j.space] ||= { done: 0, total: 0 });
        o.total++;
        if (j.state === 2) o.done++;
      }
      return out;
    },
    data,
    layout: lay,
    groups,
    stars: () => totalStars,
  };
}
