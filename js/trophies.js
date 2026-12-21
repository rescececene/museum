// 빛의 벽 트로피(12-22 사용자 "트로피들도 바꿔야하는데 실제 모양으로"): 시상식마다 사용자가 준 실물 사진을 따라 만든 모양.
// 사진이 아직 없는 시상식은 예전 작은 금빛 트로피(검은 받침 + 대 + 잔) 그대로.
// 위쪽 = 화면 없이 계산(node 시험 _작업/test_exhibits.mjs) — 시상식 → 모양 · 트로피 글 · 빛의 벽 칸 묶음(시상식별)
// 가운데 = 모양(THREE 를 받아서 만듦 — 이 파일은 three 를 직접 부르지 않음) · 아래 = 캔버스 그림 · 가짜 반사 셰이더 · 한 덩어리 합치기(브라우저).
// 글: 이름판은 story.js AWARDS 그대로(상 이름 · 시상식 이름 · 날짜) + RESCENE, 로고 글은 사진에 있는 것만(회차 · 다른 가수 이름은 뺌).
// 크기: m, 받침 바닥 y=0, 앞 +z, 가운데 x=0 · z=0(칸 안 · 높이 0.5~0.66m)

// ───────────────────────────── 계산(화면 없이) ─────────────────────────────
export const TROPHY_KINDS = ['tma', 'kgma', 'ska', 'aaa', 'mama', 'kwda', 'mma', 'fba', 'yba', 'kexpo', 'ama', 'cup'];
const KIND_RULES = [
  [/더팩트|THE FACT/i, 'tma'],
  [/코리아 그랜드|KGMA/i, 'kgma'],
  [/스포티비|SPOTV/i, 'ska'],
  [/아시아 아티스트|ASIA ARTIST/i, 'aaa'],
  [/^MAMA\b/i, 'mama'],
  [/케이 월드 드림|K-?WORLD DREAM/i, 'kwda'],
  [/멜론|MELON/i, 'mma'],
  [/퍼스트\s?브랜드|FIRST BRAND/i, 'fba'],
  [/올해의\s?브랜드/, 'yba'], // 사용자가 준 사진이 퍼스트브랜드와 같은 트로피 → 같은 모양, 글만 자료대로
  [/한류\s?엑스포|K-?EXPO|뉴시스/i, 'kexpo'],
  [/아시아 모델|ASIA MODEL/i, 'ama'],
];
export function trophyKind(event) {
  const s = String(event || '');
  for (const [re, k] of KIND_RULES) if (re.test(s)) return k;
  return 'cup';
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dotDate = (iso) => String(iso).replace(/-/g, '.');
const enDate = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number);
  return `${MON[m - 1]} ${d}, ${y}`;
};
// 트로피에 쓰는 글(사진의 자리 그대로) — 이름판(plate)은 자료 그대로
export function trophyText(kind, a) {
  const y = String(a.date).slice(0, 4);
  switch (kind) {
    case 'tma':
      return { bar: `${y} THE FACT MUSIC AWARDS`, year: y, plate: [a.name, 'RESCENE', a.event] };
    case 'kgma':
      return { band: 'KGMA', plate: [`${y} ${a.event}`, a.name, 'RESCENE', dotDate(a.date)] };
    case 'ska':
      return { logo: 'SKA', sub: ['SPOTV', 'K-POP', 'AWARDS'], plate: [a.name, 'RESCENE'], foot: 'SPOTV' };
    case 'aaa':
      return { logo: 'AAA', sub: 'ASIA ARTIST AWARDS', plate: [`ASIA ARTIST AWARDS (AAA ${y})`, a.name, 'RESCENE', enDate(a.date)] };
    case 'mama':
      return { face: ['MA', 'MA'], plate: [`${y} MAMA AWARDS`, a.name, 'RESCENE'] };
    case 'kwda':
      return { logo: 'KWDA', title: [y, 'K-WORLD', 'DREAM', 'AWARDS'], plate: [a.name, 'RESCENE'] };
    case 'mma':
      return { logo: 'MMA', strip: 'Melon Music Awards', year: y };
    case 'fba':
      return { lines: ['FIRST', 'BRAND', 'AWARDS', y] }; // 실물 앞면: 작은 표지 + FIRST BRAND AWARDS 해(이름판 없음)
    case 'yba': {
      const lines = [a.event, a.name, 'RESCENE', y]; // 영문 이름은 자료에 없으니 쓰지 않음
      return { lines, plate: [a.name, 'RESCENE'] };
    }
    case 'kexpo':
      return { logo: 'K-EXPO', plate: [a.name, 'RESCENE', a.event] };
    case 'ama':
      return { logo: 'Asia Model Awards', plate: [a.name, 'RESCENE', dotDate(a.date), a.event] }; // 사진의 회차 · 다른 해 · 주최 줄은 뺌
    default:
      return {};
  }
}

// 음악방송 1위 트로피(1위 진열장, 12-22): 방송 → 모양. 사용자가 사진을 준 방송만 실물 모양, 나머지는 '1위' 판
export const SHOW_KINDS = ['theshow', 'mcore', 'inkigayo', 'showchamp', 'plate'];
const SHOW_RULES = [
  [/더\s?쇼|THE SHOW/i, 'theshow'],
  [/음악\s?중심|MUSIC CORE/i, 'mcore'],
  [/인기가요|INKIGAYO/i, 'inkigayo'],
  [/쇼\s?챔피언|SHOW CHAMPION/i, 'showchamp'],
];
export function showKind(show) {
  const s = String(show || '');
  for (const [re, k] of SHOW_RULES) if (re.test(s)) return k;
  return 'plate';
}
// 1위 트로피 글: 사진 속 로고 글 + 받침 글(자료의 방송 · 날짜 · RESCENE)
export function showText(kind, w) {
  const d = dotDate(w.date);
  switch (kind) {
    case 'theshow':
      return { logo: ['THE SHOW', 'CHOICE'], plate: [d, 'RESCENE'] };
    case 'mcore':
      return { letters: 'MUSIC CORE', hex: ['SHOW', '음중'], plate: [w.show, d, 'RESCENE'] };
    case 'inkigayo':
      return { logo: ['SBS', 'INKIGAYO', 'TOP ARTIST'], cube: ['SBS', '인기가요'], plate: [d, 'RESCENE'] };
    case 'showchamp':
      return { badge: ['SHOW', 'CHAMPION'], band: 'CHAMPION SONG', plate: [w.show, d, 'RESCENE'] };
    default:
      return { plate: ['1위', w.show, d] };
  }
}

// 빛의 벽 칸(12-22 사용자 "어워즈 별로 모아놓자"): 시상식 하나 = 한 줄 안에 붙은 칸들 · 같은 줄 묶음 사이 한 칸 비움 · 안 들어가면 다음 줄 ·
// 최근 시상식부터(아래 줄 왼쪽 — 큰 상이 눈높이) · 한 시상식 안은 날짜 · 자료 순 · 1위 판은 상 묶음 다음 줄 왼쪽부터 지금 차례 그대로.
// → { items: 칸 수만큼(빈 칸 null) · groups: [{ event, cells: [칸 번호], dates }] }
export function wallOrder(AWARDS, WINS, cols, rows) {
  const cap = cols * rows;
  const items = new Array(cap).fill(null);
  const by = new Map();
  AWARDS.forEach((a, i) => {
    if (!by.has(a.event)) by.set(a.event, []);
    by.get(a.event).push({ a, i });
  });
  const cmp = (p, q) => (p < q ? -1 : p > q ? 1 : 0);
  const gs = [...by.entries()].map(([event, list]) => {
    list.sort((p, q) => cmp(p.a.date, q.a.date) || p.i - q.i);
    const as = list.map((x) => x.a);
    return { event, as, first: as[0].date, last: as[as.length - 1].date };
  });
  gs.sort((p, q) => cmp(q.last, p.last) || cmp(q.first, p.first) || cmp(p.event, q.event));
  const groups = [];
  let row = 0;
  let col = 0;
  for (const g of gs) {
    const n = g.as.length;
    if (groups.length) {
      if (col + 1 + n <= cols) col += 1;
      else {
        row += 1;
        col = 0;
      }
    }
    const cells = [];
    for (const a of g.as) {
      if (col >= cols) {
        row += 1; // 한 줄보다 긴 묶음(지금 자료엔 없음)은 다음 줄로 이어 감
        col = 0;
      }
      const k = row * cols + col;
      if (k < cap) {
        items[k] = { type: 'award', ...a };
        cells.push(k);
      }
      col += 1;
    }
    groups.push({ event: g.event, cells, dates: [...new Set(g.as.map((a) => a.date))].sort() });
  }
  let k = groups.length ? (row + 1) * cols : 0;
  for (const w of WINS) {
    if (k < cap) items[k] = { type: 'win', ...w };
    k += 1;
  }
  return { items, groups };
}
// 날짜 범위: ['2026-12-05', '2026-12-06'] → '2026.12.05–12.06'(하루면 그날)
export function dateRange(dates) {
  const ds = [...new Set(dates)].sort();
  if (!ds.length) return '';
  const a = dotDate(ds[0]);
  if (ds.length === 1) return a;
  const z = ds[ds.length - 1];
  return `${a}–${z.slice(0, 4) === ds[0].slice(0, 4) ? dotDate(z.slice(5)) : dotDate(z)}`;
}
// 시상식 이름판 글: '아시아 아티스트 어워즈 · 2026.12.05–12.06'
export function groupText(event, dates) {
  const r = dateRange(dates);
  return r ? `${event} · ${r}` : event;
}

// ───────────────────────────── 재질 · 그림 면 ─────────────────────────────
// c = 바탕색, metal = 금속(0 칠 · 1 금속), gloss = 반사 또렷함(0 무광 ~ 1 거울, -1 = 예전 금빛 트로피 그대로), glass = 유리
export const MATS = {
  gold: { c: '#dcae52', metal: 1, gloss: 0.72 }, // 금 거울(KGMA · MAMA 상자 · 대)
  goldSoft: { c: '#d2b066', metal: 1, gloss: 0.3 }, // 결 있는 금(MAMA 받침 · 막대)
  silver: { c: '#c9cdd3', metal: 1, gloss: 0.5 }, // 은(TMA 목)
  silverMat: { c: '#d9d8d3', metal: 0.22, gloss: 0.12 }, // 무광 은(TMA 판 · 이름판)
  silverEdge: { c: '#b9c0cb', metal: 1, gloss: 0.8 }, // 판 옆(반짝)
  chrome: { c: '#eef1f5', metal: 1, gloss: 1 }, // 크롬 거울(AAA)
  black: { c: '#141418', metal: 0, gloss: 0.55 }, // 유광 검정(받침)
  purple: { c: '#6a1c9c', metal: 0, gloss: 0.85 }, // 보라 유광(SKA)
  green: { c: '#46c15a', metal: 0, gloss: 0.06 }, // 멜론 초록 무광(MMA)
  blueGlass: { c: '#1a2fb4', metal: 0, gloss: 0.9, glass: 1 }, // 파란 유리(KWDA)
  clearGlass: { c: '#a9b9cf', metal: 0, gloss: 0.9, glass: 1 }, // 맑은 유리(KWDA 아래)
  flame: { c: '#e5421d', metal: 0, gloss: 0.25 }, // KGMA 잔 안 불꽃
  white: { c: '#efeeea', metal: 0, gloss: 0.3 }, // 흰 받침(퍼스트브랜드)
  marble: { c: '#18181c', metal: 0, gloss: 0.7 }, // 검은 대리석 받침(K-EXPO)
  acryl: { c: '#eef6d8', metal: 0, gloss: 0.9, glass: 1 }, // 더 쇼 아크릴(아래 연두 → 위 맑음, 꼭짓점 색)
  champagne: { c: '#dcc690', metal: 1, gloss: 0.5 }, // 쇼챔피언 샴페인 골드
  whiteGloss: { c: '#f1f1f0', metal: 0, gloss: 0.35 }, // 음악중심 흰 글자 · 육각판
  charcoal: { c: '#2d2e31', metal: 0, gloss: 0.08 }, // 인기가요 숯빛 무광 판
  cupGold: { c: '#d4a95a', metal: 0.85, gloss: -1 }, // 예전 트로피(shadeMat 0.85 그대로)
  cupBlack: { c: '#18181b', metal: 0.85, gloss: -1 },
};
// 그림 면(캔버스): 시상식마다 같은 것(로고)과 상마다 다른 것(이름판)
export const FACES = ['tma.face', 'tma.year', 'tma.name', 'kgma.band', 'kgma.name', 'ska.front', 'aaa.logo', 'aaa.name', 'mama.face', 'mama.name', 'kwda.front', 'kwda.side', 'mma.front', 'fba.front', 'kexpo.glass', 'kexpo.base', 'ama.name', 'show.theshow', 'show.mcore.letters', 'show.mcore.hex', 'show.mcore.base', 'show.inkigayo', 'show.inkigayo.logo', 'show.showchamp.badge', 'show.showchamp.base', 'show.plate'];
const CUTOUT = new Set(['tma.year', 'show.mcore.letters', 'show.inkigayo.logo', 'show.showchamp.badge']); // 그림 밖은 뚫림(글자 · 표지 모양)

// ───────────────────────────── 모양 자료(사진에서 딴 것) ─────────────────────────────
// TMA: 세운 사진(18.8° + 1.7° 바로잡음)에서 판 윤곽 · 창 · 레코드판 · 금 테 중심선을 따서 전체 높이 1 로 맞춤(x 0 = 받침 가운데, y 0 = 받침 바닥)
const TMA = {
  outline: [[0.2019,0.9827],[0.1428,0.9999],[0.1354,0.9921],[0.1297,0.9805],[0.1234,0.9597],[0.1175,0.9535],[-0.0302,0.9551],[-0.0385,0.9541],[-0.0422,0.9494],[-0.0428,0.514],[-0.0465,0.5101],[-0.0641,0.5126],[-0.096,0.5102],[-0.1178,0.5027],[-0.1373,0.4906],[-0.1558,0.4726],[-0.1667,0.4555],[-0.1744,0.4355],[-0.1777,0.4171],[-0.1752,0.3837],[-0.171,0.3701],[-0.1613,0.3514],[-0.1517,0.3387],[-0.1384,0.3262],[-0.1214,0.3153],[-0.1021,0.3083],[-0.0982,0.3053],[-0.097,0.2901],[-0.0939,0.2872],[-0.0452,0.2894],[-0.0438,0.2917],[-0.0442,0.3054],[-0.0412,0.3093],[-0.0285,0.3143],[-0.0105,0.3255],[0.0123,0.3498],[0.0224,0.3683],[0.0293,0.3936],[0.0292,0.4233],[0.0256,0.4415],[0.027,0.4446],[0.0275,0.4804],[0.0371,0.4875],[0.1082,0.5277],[0.1263,0.5359],[0.1367,0.5438],[0.1569,0.5543],[0.1702,0.5684],[0.1716,0.573],[0.1711,0.5882],[0.1663,0.5964],[0.1609,0.6008],[0.0997,0.6333],[0.0974,0.637],[0.1094,0.6427],[0.135,0.6495],[0.1493,0.6561],[0.1582,0.6632],[0.1641,0.6702],[0.1691,0.6825],[0.1694,0.6955],[0.1677,0.7015],[0.1621,0.7105],[0.1512,0.7193],[0.0903,0.7464],[0.0863,0.7516],[0.0975,0.7595],[0.1575,0.7895],[0.1634,0.7958],[0.1696,0.8165],[0.1688,0.9459],[0.1732,0.9506],[0.1913,0.9549],[0.2017,0.9636],[0.206,0.9752],[0.2058,0.9797]],
  holes: [
    [[0.0846,0.5803],[0.0868,0.5826],[0.0906,0.5827],[0.0976,0.5791],[0.1007,0.5762],[0.1008,0.5739],[0.0971,0.57],[0.088,0.5667],[0.0841,0.5711]],
    [[0.0264,0.6173],[0.0356,0.6146],[0.0411,0.6079],[0.0415,0.5455],[0.0386,0.5401],[0.0304,0.536],[0.025,0.5374],[0.0234,0.5396],[0.0227,0.6127]],
    [[0.0235,0.7139],[0.0264,0.7178],[0.0317,0.7187],[0.0803,0.6966],[0.0827,0.6944],[0.0828,0.6914],[0.0746,0.6865],[0.0285,0.6745],[0.0238,0.6782],[0.023,0.6804]],
    [[0.0227,0.79],[0.023,0.8319],[0.0267,0.8366],[0.0305,0.8367],[0.0689,0.8241],[0.0828,0.8177],[0.0814,0.8123],[0.0312,0.7865],[0.0274,0.7856]],
    [[0.0248,0.8989],[0.03,0.9037],[0.0741,0.9035],[0.088,0.8993],[0.1093,0.8992],[0.1145,0.9016],[0.1183,0.9017],[0.1215,0.8973],[0.1217,0.8653],[0.1188,0.8622],[0.1134,0.862],[0.0381,0.8872],[0.0281,0.8914],[0.0249,0.8944]],
  ],
  disc: [-0.0736, 0.4079, 0.1042], // 레코드판 가운데 · 반지름
  grommet: [-0.0742, 0.4086, 0.017], // 가운데 구멍(금 고리)
  strokes: [
    [[0.0367,0.932],[0.1182,0.9314]],
    [[0.031,0.8702],[0.1194,0.8394]],
    [[0.1951,0.9824],[0.1645,0.9853],[0.1535,0.9713],[0.1512,0.9484],[0.1543,0.8191],[0.0472,0.7626],[0.1483,0.6895],[0.0377,0.6466],[0.1592,0.5795],[0.0381,0.5073]],
    [[0.0656,0.6056],[0.0714,0.5388]],
  ],
  strokeW: 0.0152,
  bar: [-0.0428, 0.023], // 글씨 막대 x 범위
  base: { w: 0.28, h: 0.2739 },
  puck: { r: 0.0938, h: 0.0327 },
  year: { w: 0.1603, h: 0.0457 },
  plate: { w: 0.2384, h: 0.2435 },
};
// 퍼스트브랜드: 사진(손에 든 채 8° 기움을 바로잡아)에서 잰 비율 — 전체 높이 1 기준
const FBA = { w: 0.185, h: 0.335, d: 0.11, cap: 0.022, sw: 0.14, sd: 0.085 };
// K-EXPO 유리(앞에서 본 사다리꼴: 아래 좁고 위 넓음, 윗변은 오른쪽이 높음) · 깊이 — 높이 1 기준
const KEXPO_GLASS = { pts: [[-0.065, 0.27], [0.065, 0.27], [0.135, 0.79], [-0.135, 0.735]], d: 0.09, x0: -0.135, y0: 0.27, x1: 0.135, y1: 0.79 };
const AMA_PLATE = 1.24; // 아시아 모델 받침 앞 이름판이 감싸는 각(라디안)
// 트로피 높이(m) — 실물 비율에 맞춰 칸(1.32m) 안에서 보기 좋은 크기
const HEIGHT = { tma: 0.62, kgma: 0.66, ska: 0.52, aaa: 0.6, mama: 0.62, kwda: 0.52, mma: 0.5, fba: 0.6, yba: 0.6, kexpo: 0.62, ama: 0.6, cup: 0.4875, theshow: 0.28, mcore: 0.3, inkigayo: 0.27, showchamp: 0.29, plate: 0.16 };

// ───────────────────────────── 모양(THREE) ─────────────────────────────
const shapeCache = new WeakMap();
export function trophyShape(THREE, kind) {
  if (!shapeCache.has(THREE)) shapeCache.set(THREE, new Map());
  const cache = shapeCache.get(THREE);
  if (!cache.has(kind)) cache.set(kind, makeShape(THREE, TROPHY_KINDS.includes(kind) || SHOW_KINDS.includes(kind) ? kind : 'cup'));
  return cache.get(kind);
}

function makeShape(THREE, kind) {
  const V2 = (x, y) => new THREE.Vector2(x, y);
  const parts = [];
  const add = (geo, mat, face = null) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    parts.push({ geo: g, mat, face });
    return g;
  };
  // 면 법선으로 나누기: keep(nx, ny, nz) 가 참인 세모만 A
  const split = (geo, keep) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const pos = g.getAttribute('position');
    const names = Object.keys(g.attributes);
    const A = [];
    const B = [];
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    for (let t = 0; t < pos.count; t += 3) {
      a.fromBufferAttribute(pos, t);
      b.fromBufferAttribute(pos, t + 1);
      c.fromBufferAttribute(pos, t + 2);
      const n = b.sub(a).cross(c.sub(a)).normalize();
      (keep(n.x, n.y, n.z) ? A : B).push(t);
    }
    const pick = (list) => {
      const out = new THREE.BufferGeometry();
      for (const nm of names) {
        const src = g.getAttribute(nm);
        const arr = new Float32Array(list.length * 3 * src.itemSize);
        list.forEach((t, k) => arr.set(src.array.subarray(t * src.itemSize, (t + 3) * src.itemSize), k * 3 * src.itemSize));
        out.setAttribute(nm, new THREE.BufferAttribute(arr, src.itemSize));
      }
      return out;
    };
    return [pick(A), pick(B)];
  };
  // 평면 uv: 앞면(x, y) 사각 범위를 0~1 로
  const planar = (g, x0, y0, x1, y1) => {
    const pos = g.getAttribute('position');
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = (pos.getX(i) - x0) / (x1 - x0);
      uv[i * 2 + 1] = (pos.getY(i) - y0) / (y1 - y0);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  };
  // 둥근 모서리 상자(앞뒤 = z): 앞면만 따로(그림), 나머지는 몸
  const slab = (pts, depth, bevel = 0.002) => {
    const sh = new THREE.Shape(pts.map(([x, y]) => V2(x, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 4 });
    g.translate(0, 0, -depth / 2 + bevel);
    return g;
  };
  // 옆면(x 쪽) 평면 uv: (z, y) 범위를 0~1 로
  const planarZ = (g, z0, y0, z1, y1) => {
    const pos = g.getAttribute('position');
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = (pos.getZ(i) - z0) / (z1 - z0);
      uv[i * 2 + 1] = (pos.getY(i) - y0) / (y1 - y0);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  };
  // 상자: 바닥 y0, 가운데 (x, z)
  const box = (w, h, d, x = 0, y0 = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y0 + h / 2, z);
  // 사각 판(앞 = +z) — 그림 면 붙이기
  const quad = (w, h, x, y, z, rx = 0) => {
    const g = new THREE.PlaneGeometry(w, h);
    if (rx) g.rotateX(rx);
    return g.translate(x, y, z);
  };
  const H = HEIGHT[kind];

  if (kind === 'tma') {
    const S = (p) => V2(p[0] * H, p[1] * H);
    let outer = TMA.outline.map(S);
    if (THREE.ShapeUtils.isClockWise(outer)) outer = outer.reverse();
    const sh = new THREE.Shape(outer);
    for (const h of TMA.holes) sh.holes.push(new THREE.Path(h.map(S)));
    const [gx, gy, gr] = TMA.grommet.map((v) => v * H);
    const hole = new THREE.Path();
    hole.absarc(gx, gy, gr, 0, Math.PI * 2, true);
    sh.holes.push(hole);
    const t = 0.011;
    const plate = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 18 }).translate(0, 0, -t / 2);
    const [front, rest] = split(plate, (nx, ny, nz) => nz > 0.9);
    const B = tmaBox(H);
    add(planar(front, B.x0, B.y0, B.x1, B.y1), 'silverMat', 'tma.face');
    add(rest, 'silverEdge');
    // 가운데 금 고리(앞뒤로 도드라진 둥근 테)
    const ro = 0.034 * H;
    const prof = [
      [gr, -t / 2 - 0.0012],
      [gr, t / 2 + 0.0022],
      [gr + (ro - gr) * 0.25, t / 2 + 0.0036],
      [gr + (ro - gr) * 0.6, t / 2 + 0.0034],
      [ro, t / 2 + 0.0008],
      [ro, t / 2],
    ].map(([r, z]) => V2(r, z));
    const eye = new THREE.LatheGeometry(prof, 28).rotateX(Math.PI / 2).translate(gx, gy, 0);
    add(eye, 'gold');
    // 받침(검은 네모) · 은 이름판 · 은 원통 목 · 금 '2026'
    const bw = TMA.base.w * H;
    const bh = TMA.base.h * H;
    add(slab([[-bw / 2, 0], [bw / 2, 0], [bw / 2, bh], [-bw / 2, bh]], bw, 0.003), 'black');
    const pw = TMA.plate.w * H;
    const ph = TMA.plate.h * H;
    add(box(pw, ph, 0.002, 0, (bh - ph) / 2, bw / 2 + 0.0004), 'silverMat');
    add(planar(quad(pw, ph, 0, bh / 2, bw / 2 + 0.0015), -pw / 2, bh / 2 - ph / 2, pw / 2, bh / 2 + ph / 2), 'silverMat', 'tma.name');
    const pr = TMA.puck.r * H;
    const pk = TMA.puck.h * H;
    add(new THREE.CylinderGeometry(pr - 0.0025, pr - 0.0025, 0.0001, 36, 1).translate(0, bh + pk, 0), 'silver'); // 윗면
    add(new THREE.CylinderGeometry(pr, pr, pk - 0.0025, 36, 1, true).translate(0, bh + (pk - 0.0025) / 2, 0), 'silver');
    add(new THREE.CylinderGeometry(pr - 0.0025, pr, 0.0025, 36, 1, true).translate(0, bh + pk - 0.00125, 0), 'silver');
    const yw = TMA.year.w * H;
    const yh = TMA.year.h * H;
    for (const dz of [0, -0.003, -0.006]) add(planar(quad(yw, yh, -0.009 * H, bh + pk + yh / 2 - 0.001, pr * 0.62 + dz), -yw / 2 - 0.009 * H, bh + pk - 0.001, yw / 2 - 0.009 * H, bh + pk + yh - 0.001), 'gold', 'tma.year');
  } else if (kind === 'kgma') {
    // 금빛 횃불: 꽃잎처럼 갈라진 둥근 잔(안쪽 붉은 불꽃) · 'KGMA' 흰 띠 · 가늘어졌다 넓어지는 네모 대 · 모서리 깎은 계단 받침 + 검은 이름판
    const oct = (hw, ch) => [[-hw + ch, -hw], [hw - ch, -hw], [hw, -hw + ch], [hw, hw - ch], [hw - ch, hw], [-hw + ch, hw], [-hw, hw - ch], [-hw, -hw + ch]];
    const prism = (pts, y0, y1) => {
      const sh = new THREE.Shape(pts.map(([x, z]) => V2(x, -z)));
      const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false });
      return g.rotateX(-Math.PI / 2).translate(0, y0, 0);
    };
    const B0 = 0.185 * H;
    add(prism(oct(B0, 0.05 * H), 0, 0.155 * H), 'gold');
    // 위 비탈(팔각 → 작은 팔각)
    const top0 = oct(B0, 0.05 * H);
    const top1 = oct(0.15 * H, 0.04 * H);
    const fr = [];
    const y0 = 0.155 * H;
    const y1 = 0.19 * H;
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      fr.push([top0[i][0], y0, top0[i][1]], [top0[j][0], y0, top0[j][1]], [top1[j][0], y1, top1[j][1]], [top0[i][0], y0, top0[i][1]], [top1[j][0], y1, top1[j][1]], [top1[i][0], y1, top1[i][1]]);
    }
    for (let i = 1; i < 7; i++) fr.push([top1[0][0], y1, top1[0][1]], [top1[i][0], y1, top1[i][1]], [top1[i + 1][0], y1, top1[i + 1][1]]);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fr.flat(), 3));
    fg.computeVertexNormals();
    add(fg, 'gold');
    // 이름판(검정, 받침 앞면)
    const nw = 0.22 * H;
    const nh = 0.085 * H;
    add(box(nw, nh, 0.003, 0, 0.078 * H - nh / 2, B0 + 0.0015), 'black');
    add(planar(quad(nw * 0.96, nh * 0.9, 0, 0.078 * H, B0 + 0.0032), -nw * 0.48, 0.078 * H - nh * 0.45, nw * 0.48, 0.078 * H + nh * 0.45), 'black', 'kgma.name');
    // 대: 네모 단면(면이 앞뒤 · 좌우를 봄), 가운데가 가늘고 아래로 나팔처럼 넓어짐 — 면은 납작, 위아래로는 매끈하게
    add(squareStem(THREE, [[0.142, 0.19], [0.12, 0.212], [0.094, 0.25], [0.074, 0.3], [0.06, 0.36], [0.055, 0.405], [0.058, 0.45], [0.066, 0.5], [0.07, 0.53]].map(([hw, y]) => [hw * H, y * H])), 'gold');
    // 'KGMA' 띠(흰 은빛 네모 토막)
    const bh0 = 0.53 * H;
    const bh1 = 0.625 * H;
    const hw = 0.088 * H;
    const band = box(hw * 2, bh1 - bh0, hw * 2, 0, bh0, 0);
    const [sides, caps] = split(band, (nx, ny) => Math.abs(ny) < 0.5);
    add(sides, 'silver', 'kgma.band');
    add(caps, 'gold');
    // 잔(밑이 띠 위에 바로 얹힘) + 안 불꽃
    add(kgmaCup(THREE, H), 'gold');
    add(kgmaFlame(THREE, H), 'flame');
  } else if (kind === 'ska') {
    // 보라 유광 판: 위가 비스듬(오른쪽이 높음) — 앞면에 SKA · SPOTV K-POP AWARDS · 상 이름 · RESCENE · SPOTV
    const W = 0.4 * H;
    const pts = [[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H * 0.8]];
    const g = slab(pts, 0.055, 0.003);
    const [front, rest] = split(g, (nx, ny, nz) => nz > 0.98);
    add(planar(front, -W / 2, 0, W / 2, H), 'purple', 'ska.front');
    add(rest, 'purple');
  } else if (kind === 'aaa') {
    // 거울 크롬 판 셋(높이 · 기울기 다름, 접힌 듯) + 가장 높은 판 위 검은 로고 면 · 검은 받침(로고 · 글)
    const bh = 0.22 * H;
    const wt = 0.3 * H;
    const wb = 0.36 * H;
    const d = 0.16 * H;
    const base = new THREE.BufferGeometry();
    const P = [
      [-wb / 2, 0, d / 2], [wb / 2, 0, d / 2], [wt / 2, bh, d / 2 - 0.004], [-wt / 2, bh, d / 2 - 0.004],
      [-wb / 2, 0, -d / 2], [wb / 2, 0, -d / 2], [wt / 2, bh, -d / 2 + 0.004], [-wt / 2, bh, -d / 2 + 0.004],
    ];
    const F = [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7], [4, 5, 1, 0]];
    const arr = [];
    for (const [a, b, c, e] of F) arr.push(...P[a], ...P[b], ...P[c], ...P[a], ...P[c], ...P[e]);
    base.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    base.computeVertexNormals();
    add(base, 'black');
    const fw = wt * 0.97;
    const fz = d / 2 - 0.0018;
    const tilt = Math.atan2(0.004, bh);
    add(planar(quad(fw, bh * 0.9, 0, bh * 0.5, fz + 0.0012, -tilt), -fw / 2, bh * 0.05, fw / 2, bh * 0.95), 'black', 'aaa.name');
    // 판: 아래 가운데(x, z) · 아래 폭 · 위 폭 · 위 높이(왼 · 오) · 돌림 · 위로 갈수록 옆으로 밀림 — 판 자리(로컬) → 돌림 → 옮김
    const TH = 0.012 * H;
    const outlineOf = (wb2, wt2, hl, hr, lean) => [[-wb2 / 2, 0], [wb2 / 2, 0], [lean + wt2 / 2, hr], [lean - wt2 / 2, hl]];
    const place = (g, x, z, rot) => g.translate(0, bh - 0.004, 0).rotateY(rot).translate(x, 0, z);
    const panel = (x, z, wb2, wt2, hl, hr, rot, lean) => place(slab(outlineOf(wb2, wt2, hl, hr, lean), TH, 0.0012), x, z, rot);
    // 뒤 · 가장 높은 판(위쪽 앞면은 검은 로고 면 — 판 모양 그대로 위 1/3)
    const P3 = [0.045 * H, -0.035 * H, 0.1 * H, 0.27 * H, 0.75 * H, 0.78 * H, -0.28, 0.13 * H];
    add(panel(...P3), 'chrome');
    {
      const [x, z, wb2, wt2, hl, hr, rot, lean] = P3;
      const cut = 0.5 * H;
      const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const o = outlineOf(wb2, wt2, hl, hr, lean);
      const m = 0.008 * H;
      const pts2 = [lerp(o[0], o[3], cut / hl), lerp(o[1], o[2], cut / hr), o[2], o[3]].map(([px, py], i) => [px + (i === 0 || i === 3 ? m : -m), py + (i < 2 ? 0 : -m)]);
      const sg = new THREE.ShapeGeometry(new THREE.Shape(pts2.map(([px, py]) => V2(px, py))));
      const xs = pts2.map((p) => p[0]);
      const ys = pts2.map((p) => p[1]);
      planar(sg, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
      sg.translate(0, 0, TH / 2 + 0.0007);
      add(place(sg, x, z, rot), 'black', 'aaa.logo');
    }
    // 가운데 왼쪽 판(밝게 비침) · 앞 오른쪽 판(어둡게 비침)
    add(panel(-0.03 * H, 0.0, 0.08 * H, 0.17 * H, 0.555 * H, 0.545 * H, 0.55, 0.04 * H), 'chrome');
    add(panel(0.06 * H, 0.03 * H, 0.12 * H, 0.23 * H, 0.42 * H, 0.44 * H, -0.06, 0.07 * H), 'chrome');
  } else if (kind === 'mama') {
    // 금빛 정육면체(면마다 도드라진 MA/MA) · X 자로 엇갈린 가는 금 막대 기둥(네 면 X 버팀 + 네 귀 기둥, 위로 좁아지는 탑) · 비탈진 금 받침 + 이름판
    const bh = 0.105 * H;
    const sb = 0.36 * H;
    const st = 0.31 * H;
    const fb = new THREE.BufferGeometry();
    const P = [
      [-sb / 2, 0, sb / 2], [sb / 2, 0, sb / 2], [st / 2, bh, st / 2], [-st / 2, bh, st / 2],
      [-sb / 2, 0, -sb / 2], [sb / 2, 0, -sb / 2], [st / 2, bh, -st / 2], [-st / 2, bh, -st / 2],
    ];
    const F = [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7], [4, 5, 1, 0]];
    const arr = [];
    for (const [a, b, c, e] of F) arr.push(...P[a], ...P[b], ...P[c], ...P[a], ...P[c], ...P[e]);
    fb.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    fb.computeVertexNormals();
    add(fb, 'gold');
    const slope = Math.atan2((sb - st) / 2, bh);
    const nw = 0.26 * H;
    const nh = 0.068 * H;
    const zc = (sb + st) / 4 + 0.0012;
    add(planar(quad(nw, nh, 0, 0, 0), -nw / 2, -nh / 2, nw / 2, nh / 2).rotateX(-slope).translate(0, bh * 0.48, zc + 0.0006), 'goldSoft', 'mama.name');
    // 막대: 아래 네모(받침 위) 네 귀 → 위 네모(상자 밑) 네 귀. 면마다 X 자 버팀 둘 + 귀마다 기둥 하나(사진처럼 엇갈린 막대 탑)
    const y0 = bh;
    const s = 0.34 * H;
    const y1 = H - s;
    const hb = 0.118 * H;
    const ht = 0.085 * H;
    const rod = (p0, p1, w = 0.0115 * H) => {
      const g = new THREE.BoxGeometry(w, p0.distanceTo(p1), w);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()));
      return g.translate((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2);
    };
    const corner = (k, h, y) => {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      return new THREE.Vector3(Math.sign(Math.sin(a)) * h, y, Math.sign(Math.cos(a)) * h);
    };
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      add(rod(corner(k, hb, y0), corner(j, ht, y1)), 'goldSoft');
      add(rod(corner(j, hb, y0), corner(k, ht, y1)), 'goldSoft');
      add(rod(corner(k, hb, y0), corner(k, ht, y1), 0.009 * H), 'goldSoft');
    }
    // 상자(옆 넷 = MA/MA 그림, 위 · 아래 = 금)
    const cube = box(s, s, s, 0, y1, 0);
    const [sides, caps] = split(cube, (nx, ny) => Math.abs(ny) < 0.5);
    add(sides, 'gold', 'mama.face');
    add(caps, 'gold');
  } else if (kind === 'kwda') {
    // 파란 유리 긴 기둥(앞면 흰 글씨) + 아래 맑은 유리
    const W = 0.22 * H;
    const D = 0.17 * H;
    const yb = 0.14 * H;
    const col = slab([[-W / 2, yb], [W / 2, yb], [W / 2, H], [-W / 2, H]], D, 0.0025);
    const [front, rest] = split(col, (nx, ny, nz) => nz > 0.98);
    add(planar(front, -W / 2, yb, W / 2, H), 'blueGlass', 'kwda.front');
    const [sides, rest2] = split(rest, (nx) => Math.abs(nx) > 0.98);
    add(planarZ(sides, -D / 2, yb, D / 2, H), 'blueGlass', 'kwda.side');
    add(rest2, 'blueGlass');
    add(slab([[-W / 2, 0], [W / 2, 0], [W / 2, yb - 0.001], [-W / 2, yb - 0.001]], D, 0.0025), 'clearGlass');
  } else if (kind === 'mma') {
    // 멜론 초록 무광 직육면체(앞면에 검은 MMA · 시상식 이름 · 해)
    const W = 0.344 * H;
    const D = 0.13 * H;
    const g = slab([[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]], D, 0.002);
    const [front, rest] = split(g, (nx, ny, nz) => nz > 0.98);
    add(planar(front, -W / 2, 0, W / 2, H), 'green', 'mma.front');
    add(rest, 'green');
  } else if (kind === 'fba' || kind === 'yba') {
    // 대한민국 퍼스트브랜드 대상: 흰 네모 받침(세운 판, 은빛 테 — 앞면에 작은 표지 + FIRST BRAND AWARDS 해) · 위에 얇은 금판 ·
    // 그 위로 칼날처럼 솟은 금빛 세모 뿔(왼쪽 모서리는 곧게 서고 오른쪽이 비스듬히 끝으로 모임 — 꼭짓점이 왼쪽 위)
    const bw = FBA.w * H;
    const bh = FBA.h * H;
    const bd = FBA.d * H;
    const block = slab([[-bw / 2, 0], [bw / 2, 0], [bw / 2, bh], [-bw / 2, bh]], bd, 0.004);
    const [front, rest] = split(block, (nx, ny, nz) => nz > 0.98);
    add(planar(front, -bw / 2, 0, bw / 2, bh), 'white', 'fba.front');
    add(rest, 'silver');
    const ch = FBA.cap * H;
    add(box(bw * 0.86, ch, bd * 0.8, 0, bh, 0), 'goldSoft');
    const y0 = bh + ch;
    const sw = FBA.sw * H;
    const sd = FBA.sd * H;
    const P1 = [-sw / 2, y0, -sd / 2];
    const P2 = [sw / 2, y0, -sd / 2];
    const P3 = [-sw / 2 + sw * 0.7, y0, sd / 2]; // 앞 모서리는 오른쪽 가까이 — 앞에서 보면 왼쪽 면이 넓고 오른쪽 면이 좁음(사진)
    const A = [-sw / 2 + sw * 0.06, H, -sd * 0.12];
    const tri = [...P1, ...P3, ...A, ...P3, ...P2, ...A, ...P2, ...P1, ...A, ...P1, ...P2, ...P3];
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3));
    sg.computeVertexNormals();
    add(sg, 'goldSoft');
  } else if (kind === 'kexpo') {
    // 뉴시스 한류엑스포(K-EXPO, 사용자가 준 그림 — 반짝이 · 빛 번짐 연출은 빼고 모양만): 위 금 입체 글자 K-EXPO + X 에서 왼쪽 아래로 휘는 금 띠 ·
    // 아래로 좁아지는 V자 맑은 유리(가장자리 금 테 · 안쪽 금 줄기) · 검은 대리석 네모 받침 위 금 테 얇은 판 · 받침 앞 금 글씨 이름판(자료)
    const bw = 0.32 * H;
    const bh = 0.25 * H;
    const bd = 0.3 * H;
    const base = slab([[-bw / 2, 0], [bw / 2, 0], [bw / 2, bh], [-bw / 2, bh]], bd, 0.004);
    const [front, rest] = split(base, (nx, ny, nz) => nz > 0.98);
    add(planar(front, -bw / 2, 0, bw / 2, bh), 'marble', 'kexpo.base');
    add(rest, 'marble');
    add(box(0.25 * H, 0.02 * H, 0.22 * H, 0, bh, 0), 'gold');
    add(box(0.21 * H, 0.004, 0.18 * H, 0, bh + 0.02 * H, 0), 'black');
    const G = KEXPO_GLASS;
    const gpts = G.pts.map(([x, y]) => [x * H, y * H]);
    const glass = slab(gpts, G.d * H, 0.003);
    const [gf, gr] = split(glass, (nx, ny, nz) => nz > 0.98);
    add(planar(gf, G.x0 * H, G.y0 * H, G.x1 * H, G.y1 * H), 'clearGlass', 'kexpo.glass');
    add(gr, 'clearGlass');
    for (const g of kexpoLogo(THREE, H)) add(g, 'gold');
  } else if (kind === 'ama') {
    // 아시아 모델 어워즈(사진): 금 구슬 머리 · 왼쪽으로 뻗은 팔과 오른쪽 위로 치켜든 팔이 각지게 접힌 띠 · 아래로 뾰족하게 모이는 몸(접힌 판 둘) ·
    // 작은 금 목 · 위가 좁은 금 원뿔대 받침 + 아래 넓은 금 테 · 앞면 금빛 이름판(자료)
    const P = (x, y, z = 0) => [x * H, y * H, z * H];
    add(new THREE.CylinderGeometry(0.165 * H, 0.165 * H, 0.05 * H, 44).translate(0, 0.025 * H, 0), 'gold');
    const y0 = 0.05 * H;
    const y1 = 0.3 * H;
    const r0 = 0.148 * H;
    const r1 = 0.087 * H;
    add(new THREE.CylinderGeometry(r1, r0, y1 - y0, 44, 1, true).translate(0, (y0 + y1) / 2, 0), 'gold');
    add(new THREE.CircleGeometry(r1, 44).rotateX(-Math.PI / 2).translate(0, y1, 0), 'gold');
    const rAt = (y) => r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
    const pa = 0.085 * H;
    const pb = 0.272 * H;
    add(new THREE.CylinderGeometry(rAt(pb) + 0.0016, rAt(pa) + 0.0016, pb - pa, 18, 1, true, -AMA_PLATE / 2, AMA_PLATE).translate(0, (pa + pb) / 2, 0), 'goldSoft', 'ama.name');
    add(new THREE.CylinderGeometry(0.045 * H, 0.06 * H, 0.014 * H, 28).translate(0, y1 + 0.007 * H, 0), 'gold');
    add(new THREE.SphereGeometry(0.03 * H, 18, 12).scale(1, 0.85, 1).translate(0, y1 + 0.032 * H, 0), 'gold');
    const fig = [
      // 몸: 접힌 판 둘(가운데 접힌 줄이 앞으로) — 아래 한 점으로 모임
      [P(-0.055, 0.74, -0.012), P(0.03, 0.8, 0.028), P(0.004, 0.352)],
      [P(0.03, 0.8, 0.028), P(0.11, 0.725, -0.014), P(0.004, 0.352)],
      // 왼팔: 끝이 왼쪽으로 뾰족(살짝 뒤로)
      [P(-0.148, 0.908, -0.02), P(0.035, 0.852, 0.014), P(0.0, 0.778, 0.016)],
      // 오른팔: 오른쪽 위로 치켜듦(끝이 가장 높음)
      [P(0.13, 1.0, -0.024), P(-0.017, 0.835, 0.01), P(0.052, 0.752, 0.012)],
    ];
    const fpos = [];
    for (const [a, b, c] of fig) fpos.push(...a, ...b, ...c);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fpos, 3));
    fg.computeVertexNormals();
    add(fg, 'gold');
    add(new THREE.SphereGeometry(0.036 * H, 20, 14).translate(-0.023 * H, 0.942 * H, 0), 'gold');
  } else if (kind === 'theshow') {
    // 더 쇼(사진): 위로 갈수록 맑아지는 아크릴 긴 기둥(아래 형광 연두 → 위 흰빛) · 가운데 길게 뚫린 세로 틈 · 앞 아래 별 표지 + THE SHOW CHOICE
    const w = 0.075;
    const d = 0.055;
    const sh = new THREE.Shape([V2(-w / 2, 0), V2(w / 2, 0), V2(w / 2, H), V2(-w / 2, H)]);
    sh.holes.push(new THREE.Path([V2(-0.0075, 0.075), V2(-0.0075, 0.215), V2(0.0075, 0.215), V2(0.0075, 0.075)]));
    const g = new THREE.ExtrudeGeometry(sh, { depth: d - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelOffset: -0.002, bevelSegments: 1 }).translate(0, 0, -d / 2 + 0.002);
    const [front, rest] = split(g, (nx, ny, nz) => nz > 0.98);
    add(planar(front, -w / 2, 0, w / 2, H), 'acryl', 'show.theshow');
    const r2 = rest.index ? rest.toNonIndexed() : rest;
    const pos = r2.getAttribute('position');
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const t = Math.min(1, Math.max(0, pos.getY(i) / (H * 0.72)));
      const a = [0.66, 0.9, 0.08];
      const b = [0.9, 0.93, 0.88];
      for (let k = 0; k < 3; k++) col[i * 3 + k] = a[k] + (b[k] - a[k]) * t;
    }
    r2.setAttribute('color', new THREE.BufferAttribute(col, 3));
    add(r2, 'acryl');
  } else if (kind === 'mcore') {
    // 쇼! 음악중심(그림): 흰 입체 글자 MUSIC CORE 가 세로로 쌓인 기둥(옆 회색) · 맨 위 흰 육각판에 주황 음중 로고 · 검은 원기둥 받침 앞 글
    const br = 0.042;
    const bh = 0.05;
    add(new THREE.CylinderGeometry(br, br, bh, 36).translate(0, bh / 2, 0), 'black');
    add(new THREE.CylinderGeometry(br + 0.0012, br + 0.0012, bh * 0.86, 16, 1, true, -1.0, 2.0).translate(0, bh / 2, 0), 'black', 'show.mcore.base');
    const lw = 0.058;
    const y0 = bh;
    const y1 = 0.245;
    for (const z of [0.011, 0.0055, 0, -0.0055, -0.011]) add(planar(quad(lw, y1 - y0, 0, (y0 + y1) / 2, z), -lw / 2, y0, lw / 2, y1), 'whiteGloss', 'show.mcore.letters');
    const hr = 0.034;
    const hy = y1 + hr * 0.82;
    const hex = (r) => Array.from({ length: 6 }, (_, k) => V2(Math.cos(Math.PI / 2 + (k * Math.PI) / 3) * r, Math.sin(Math.PI / 2 + (k * Math.PI) / 3) * r));
    const hb = new THREE.ExtrudeGeometry(new THREE.Shape(hex(hr)), { depth: 0.012, bevelEnabled: false }).translate(0, hy, -0.006);
    const [hf, hrest] = split(hb, (nx, ny, nz) => nz > 0.98);
    add(planar(hf, -hr, hy - hr, hr, hy + hr), 'whiteGloss', 'show.mcore.hex');
    add(hrest, 'whiteGloss');
  } else if (kind === 'inkigayo') {
    // SBS 인기가요(사진): 짙은 숯빛 무광 판(왼쪽 위가 한 단 더 솟은 계단) · 앞 왼쪽 위 흰 글 SBS / INKIGAYO / TOP ARTIST · 오른쪽 어깨에 모서리로 세운 크리스털 정육면체(안에 로고)
    const pts = [[-0.045, 0], [0.045, 0], [0.045, 0.2], [-0.004, 0.2], [-0.004, H], [-0.045, H]];
    const g = slab(pts, 0.022, 0.0015);
    const [front, rest] = split(g, (nx, ny, nz) => nz > 0.98);
    add(planar(front, -0.045, 0, 0.045, H), 'charcoal', 'show.inkigayo');
    add(rest, 'charcoal');
    const cs = 0.04;
    const cy = 0.2 + cs * Math.SQRT1_2;
    add(new THREE.BoxGeometry(cs, cs, cs).rotateZ(Math.PI / 4).rotateY(0.35).translate(0.022, cy, 0), 'clearGlass');
    add(planar(quad(0.026, 0.026, 0.022, cy, cs * 0.62), 0.022 - 0.013, cy - 0.013, 0.022 + 0.013, cy + 0.013), 'whiteGloss', 'show.inkigayo.logo'); // 로고는 크리스털 앞쪽에 비쳐 보이게
  } else if (kind === 'showchamp') {
    // 쇼챔피언(사진): 샴페인 골드 V 두 갈래(위로 벌어지는 납작한 판, 끝이 안으로 꺾인 왕관) · 가운데 색 있는 SHOW CHAMPION 표지 · 검은 원기둥 받침 위 금 띠 + 앞 글
    const br = 0.04;
    const bh = 0.075;
    add(new THREE.CylinderGeometry(br, br, bh, 36).translate(0, bh / 2, 0), 'black');
    add(new THREE.CylinderGeometry(br + 0.0008, br + 0.0008, 0.012, 36, 1, true).translate(0, bh - 0.006, 0), 'champagne');
    add(new THREE.CylinderGeometry(br + 0.0015, br + 0.0015, bh * 0.92, 16, 1, true, -1.0, 2.0).translate(0, bh * 0.5, 0), 'black', 'show.showchamp.base');
    const prong = [[0.0, bh], [0.024, bh], [0.098, 0.252], [0.08, H], [0.046, 0.262], [0.07, 0.247]]; // 사진처럼 넓적한 날개 판 · 끝이 안으로 꺾임
    for (const [sx, z] of [[1, -0.005], [-1, 0.005]]) {
      const pts = prong.map(([x, y]) => [x * sx, y]);
      if (sx < 0) pts.reverse();
      add(slab(pts, 0.005, 0.0008).translate(0, 0, z), 'champagne');
    }
    add(planar(quad(0.09, 0.052, 0, 0, 0), -0.045, -0.026, 0.045, 0.026).rotateZ(0.12).translate(0, 0.19, 0.012), 'whiteGloss', 'show.showchamp.badge');
  } else if (kind === 'plate') {
    // 사진이 아직 없는 방송: 예전 빛의 벽 '1위' 판을 작게 세운 것
    const g = slab([[-0.05, 0], [0.05, 0], [0.05, H], [-0.05, H]], 0.02, 0.0015);
    const [front, rest] = split(g, (nx, ny, nz) => nz > 0.98);
    add(planar(front, -0.05, 0, 0.05, H), 'black', 'show.plate');
    add(rest, 'black');
  } else {
    // 예전 금빛 트로피 그대로(exhibits.js 의 옛 모양 · 1.25배)
    const k = 1.25;
    add(new THREE.CylinderGeometry(0.075 * k, 0.085 * k, 0.07 * k, 24).translate(0, 0.035 * k, 0), 'cupBlack');
    const cup = new THREE.LatheGeometry(
      [[0.0, 0.07], [0.05, 0.07], [0.05, 0.085], [0.016, 0.1], [0.013, 0.2], [0.03, 0.225], [0.075, 0.27], [0.095, 0.33], [0.098, 0.39], [0.09, 0.39], [0.0, 0.3]].map(([x, y]) => V2(x * k, y * k)),
      24,
    );
    add(cup, 'cupGold');
  }
  let tris = 0;
  for (const p of parts) tris += p.geo.getAttribute('position').count / 3;
  return { kind, parts, h: H, tris };
}

// K-EXPO 금 입체 글자: 굵은 각진 글자(K · - · E · X · P · O, X 는 '/' 획이 더 높이) + X 아래에서 왼쪽 아래로 휘어 K 밑까지 가는 띠.
// 글자 높이 hl, 왼쪽 아래 = K 바닥 왼쪽, 오른쪽으로 살짝 올라가게(4°)
function kexpoLogo(THREE, H) {
  const V2 = (x, y) => new THREE.Vector2(x, y);
  const hl = 0.088 * H;
  const dep = 0.022 * H;
  const shapes = [];
  const poly = (pts, dx) => shapes.push(new THREE.Shape(pts.map(([x, y]) => V2((x + dx) * hl, y * hl))));
  const rect = (x0, y0, x1, y1, dx) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], dx);
  let x = 0;
  rect(0, 0, 0.27, 1, x); // K
  poly([[0.2, 0.4], [0.5, 0.4], [0.8, 1], [0.5, 1]], x);
  poly([[0.5, 0], [0.8, 0], [0.5, 0.58], [0.24, 0.48]], x);
  x += 0.86;
  rect(0, 0.38, 0.36, 0.6, x); // -
  x += 0.44;
  rect(0, 0, 0.27, 1, x); // E
  rect(0, 0.76, 0.62, 1, x);
  rect(0, 0.39, 0.55, 0.61, x);
  rect(0, 0, 0.62, 0.24, x);
  x += 0.68;
  const xX = x; // X
  poly([[0, 1.0], [0.28, 1.0], [0.85, 0], [0.57, 0]], x);
  poly([[0, 0], [0.28, 0], [0.95, 1.35], [0.67, 1.35]], x);
  x += 0.99;
  rect(0, 0, 0.27, 1, x); // P
  {
    const cx = (x + 0.38) * hl;
    const cy = 0.71 * hl;
    const sh = new THREE.Shape();
    sh.moveTo(x * hl, 0.42 * hl);
    sh.lineTo(cx, 0.42 * hl);
    sh.absarc(cx, cy, 0.29 * hl, -Math.PI / 2, Math.PI / 2, false);
    sh.lineTo(x * hl, 1.0 * hl);
    sh.lineTo(x * hl, 0.42 * hl);
    const hole = new THREE.Path();
    hole.moveTo((x + 0.27) * hl, 0.58 * hl);
    hole.lineTo((x + 0.27) * hl, 0.84 * hl);
    hole.lineTo(cx, 0.84 * hl);
    hole.absarc(cx, cy, 0.13 * hl, Math.PI / 2, -Math.PI / 2, true);
    hole.lineTo((x + 0.27) * hl, 0.58 * hl);
    sh.holes.push(hole);
    shapes.push(sh);
  }
  x += 0.74;
  {
    const sh = new THREE.Shape(); // O
    sh.absellipse((x + 0.41) * hl, 0.5 * hl, 0.41 * hl, 0.5 * hl, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absellipse((x + 0.41) * hl, 0.5 * hl, 0.16 * hl, 0.26 * hl, 0, Math.PI * 2, true);
    sh.holes.push(hole);
    shapes.push(sh);
  }
  // 띠: X 아래(왼쪽 획 밑)에서 왼쪽 아래로 휘어 K 밑까지(2차 곡선, 두께 0.24)
  const B = (t) => {
    const p0 = [xX + 0.1, 0.06];
    const p1 = [xX - 0.35, -0.95];
    const p2 = [-0.04, -0.98];
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
  };
  const up = [];
  const dn = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const p = B(t);
    const a = B(Math.max(0, t - 0.01));
    const b = B(Math.min(1, t + 0.01));
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    up.push([p[0] + nx * 0.12, p[1] + ny * 0.12]);
    dn.push([p[0] - nx * 0.12, p[1] - ny * 0.12]);
  }
  poly([...up, ...dn.reverse()], 0);
  const bev = 0.0018;
  return shapes.map((sh) =>
    new THREE.ExtrudeGeometry(sh, { depth: dep - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: 10 })
      .translate(0, 0, -dep / 2 + bev)
      .rotateZ(0.07)
      .translate(-0.165 * H, 0.855 * H, 0),
  );
}

// TMA 판 앞면 그림 범위(높이 H 기준 m)
function tmaBox(H) {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const [x, y] of TMA.outline) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  return { x0: x0 * H, x1: x1 * H, y0: y0 * H, y1: y1 * H };
}

// KGMA 잔(사진에서 잰 윤곽): 아래가 좁고 위로 갈수록 넓어지는 튤립 · 달걀꼴(가장 넓은 곳은 위 40%) + 위는 불꽃처럼 뾰족한 꽃잎 다섯
// (앞 두 꽃잎 사이가 가장 깊게 갈라져 안의 붉은 불꽃이 보임, 끝으로 갈수록 살짝 비틀림). 높이 t: 0 = 잔 밑(KGMA 띠 위) ~ 1 = 꽃잎 끝
const KG = { y0: 0.625, h: 0.375 };
function kgmaCup(THREE, H) {
  const prof = [[0.0, -0.02], [0.05, 0.0], [0.095, 0.05], [0.125, 0.13], [0.145, 0.25], [0.154, 0.4], [0.155, 0.55], [0.152, 0.63]];
  const NI = 40;
  const tRim = 0.63;
  const tip = (th) => {
    // 꽃잎(θ = ±36° … 끝): 불꽃처럼 통통하다가 끝이 뾰족, 골은 V 로 깊게 — 앞(θ=0) 골이 가장 깊어 불꽃이 보임
    const k = (5 * (th + Math.PI / 5)) / (2 * Math.PI);
    const q = Math.abs(k - Math.round(k)) * 2; // 0 = 꽃잎 끝 · 1 = 골
    const d = Math.atan2(Math.sin(th), Math.cos(th));
    const front = Math.exp(-((d / 0.55) ** 2));
    return 1.0 - 0.3 * q ** 1.3 - 0.16 * front * q ** 2;
  };
  const rows = [];
  for (const [r, t] of prof) rows.push({ r, t, top: false });
  const NT = 10;
  for (let j = 1; j <= NT; j++) rows.push({ s: j / NT, top: true });
  const pos = [];
  const ring = (j, i) => {
    const th = (i / NI) * Math.PI * 2;
    const R = rows[j];
    let r;
    let t;
    let tw = 0;
    if (!R.top) {
      r = R.r;
      t = R.t;
    } else {
      const tt = tip(th - 0.18 * R.s);
      t = tRim + (tt - tRim) * R.s;
      r = 0.153 - 0.016 * R.s - 0.012 * R.s * R.s;
      tw = 0.18 * R.s;
    }
    const a = th + tw * 0.5;
    return [Math.sin(a) * r * H, (KG.y0 + KG.h * t) * H, Math.cos(a) * r * H];
  };
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < NI; i++) {
      const a = ring(j, i);
      const b = ring(j, i + 1);
      const c = ring(j + 1, i + 1);
      const d = ring(j + 1, i);
      pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  smoothNormals(THREE, g); // 매끈한 법선(같은 자리 꼭짓점끼리 평균)
  return g;
}
// 네모 단면 대: prof = [[반폭, y] …] 아래 → 위. 면 넷은 납작(옆으로 꺾이지 않음), 위아래 굽은 곳은 매끈 · 아래 · 위 뚜껑 포함
function squareStem(THREE, prof) {
  const pos = [];
  const nor = [];
  // 면 방향 넷: 앞(+z) · 오른(+x) · 뒤(-z) · 왼(-x) — (u 방향 = 면을 밖에서 볼 때 오른쪽)
  const F = [
    [[0, 0, 1], [1, 0, 0]],
    [[1, 0, 0], [0, 0, -1]],
    [[0, 0, -1], [-1, 0, 0]],
    [[-1, 0, 0], [0, 0, 1]],
  ];
  const slope = prof.map((p, i) => {
    const a = prof[Math.max(0, i - 1)];
    const b = prof[Math.min(prof.length - 1, i + 1)];
    return Math.atan2(-(b[0] - a[0]), b[1] - a[1]); // 반폭이 위로 줄면 면이 위를 봄
  });
  for (const [nv, uv] of F) {
    for (let i = 0; i < prof.length - 1; i++) {
      const [w0, y0] = prof[i];
      const [w1, y1] = prof[i + 1];
      const P = (w, y, s) => [nv[0] * w + uv[0] * w * s, y, nv[2] * w + uv[2] * w * s];
      const Nn = (k) => {
        const t = slope[k];
        return [nv[0] * Math.cos(t), Math.sin(t), nv[2] * Math.cos(t)];
      };
      const a = P(w0, y0, -1);
      const b = P(w0, y0, 1);
      const c = P(w1, y1, 1);
      const d = P(w1, y1, -1);
      pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      nor.push(...Nn(i), ...Nn(i), ...Nn(i + 1), ...Nn(i), ...Nn(i + 1), ...Nn(i + 1));
    }
  }
  for (const [k, up] of [[0, -1], [prof.length - 1, 1]]) {
    const [w, y] = prof[k];
    const q = [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]];
    const tri = up > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
    for (const i of tri) {
      pos.push(...q[i]);
      nor.push(0, up, 0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}
// 같은 자리 꼭짓점 법선 평균(겉 · 안 구분 없이 매끈하게)
function smoothNormals(THREE, g) {
  const pos = g.getAttribute('position');
  const n = pos.count;
  const acc = new Map();
  const key = (i) => `${Math.round(pos.getX(i) * 1e5)},${Math.round(pos.getY(i) * 1e5)},${Math.round(pos.getZ(i) * 1e5)}`;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const fn = [];
  for (let t = 0; t < n; t += 3) {
    a.fromBufferAttribute(pos, t);
    b.fromBufferAttribute(pos, t + 1);
    c.fromBufferAttribute(pos, t + 2);
    const f = b.clone().sub(a).cross(c.clone().sub(a));
    fn.push(f);
    for (let k = 0; k < 3; k++) {
      const kk = key(t + k);
      const s = acc.get(kk) || new THREE.Vector3();
      s.add(f);
      acc.set(kk, s);
    }
  }
  const nor = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const s = acc.get(key(i)).clone().normalize();
    nor[i * 3] = s.x;
    nor[i * 3 + 1] = s.y;
    nor[i * 3 + 2] = s.z;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
}
// KGMA 잔 안 붉은 불꽃(앞 골 사이로 보임): 아래 짙은 빨강 → 끝 주황
function kgmaFlame(THREE, H) {
  const pts = [[0.0, 0.45], [0.065, 0.5], [0.095, 0.58], [0.092, 0.68], [0.072, 0.78], [0.046, 0.87], [0.02, 0.935], [0.0, 0.98]].map(([r, t]) => new THREE.Vector2(r * H, (KG.y0 + KG.h * t) * H));
  const g = new THREE.LatheGeometry(pts, 16).toNonIndexed();
  g.computeVertexNormals();
  g.translate(0, 0, 0.01 * H);
  const pos = g.getAttribute('position');
  const col = new Float32Array(pos.count * 3);
  const lo = [0.85, 0.05, 0.03];
  const hi = [1.35, 0.2, 0.06];
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, ((pos.getY(i) / H - KG.y0) / KG.h - 0.62) / 0.33));
    for (let k = 0; k < 3; k++) col[i * 3 + k] = lo[k] + (hi[k] - lo[k]) * t;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

// ───────────────────────────── 그림 면 크기(m) — 캔버스 픽셀 비율 ─────────────────────────────
function faceSize(face) {
  const B = tmaBox(HEIGHT.tma);
  const S = {
    'tma.face': [B.x1 - B.x0, B.y1 - B.y0],
    'tma.year': [TMA.year.w * HEIGHT.tma, TMA.year.h * HEIGHT.tma],
    'tma.name': [TMA.plate.w * HEIGHT.tma, TMA.plate.h * HEIGHT.tma],
    'kgma.band': [0.176 * HEIGHT.kgma, 0.095 * HEIGHT.kgma],
    'kgma.name': [0.211 * HEIGHT.kgma, 0.0765 * HEIGHT.kgma],
    'ska.front': [0.4 * HEIGHT.ska, HEIGHT.ska],
    'aaa.logo': [0.24 * HEIGHT.aaa, 0.27 * HEIGHT.aaa],
    'aaa.name': [0.29 * HEIGHT.aaa, 0.198 * HEIGHT.aaa],
    'mama.face': [0.34 * HEIGHT.mama, 0.34 * HEIGHT.mama],
    'mama.name': [0.26 * HEIGHT.mama, 0.068 * HEIGHT.mama],
    'kwda.front': [0.22 * HEIGHT.kwda, 0.86 * HEIGHT.kwda],
    'kwda.side': [0.08, 0.3],
    'mma.front': [0.344 * HEIGHT.mma, HEIGHT.mma],
    'fba.front': [FBA.w * HEIGHT.fba, FBA.h * HEIGHT.fba],
    'kexpo.glass': [(KEXPO_GLASS.x1 - KEXPO_GLASS.x0) * HEIGHT.kexpo, (KEXPO_GLASS.y1 - KEXPO_GLASS.y0) * HEIGHT.kexpo],
    'kexpo.base': [0.32 * HEIGHT.kexpo, 0.25 * HEIGHT.kexpo],
    'ama.name': [0.118 * AMA_PLATE * HEIGHT.ama, 0.187 * HEIGHT.ama],
    'show.theshow': [0.075, HEIGHT.theshow],
    'show.mcore.letters': [0.058, 0.195],
    'show.mcore.hex': [0.068, 0.068],
    'show.mcore.base': [0.084, 0.043],
    'show.inkigayo': [0.09, HEIGHT.inkigayo],
    'show.inkigayo.logo': [0.026, 0.026],
    'show.showchamp.badge': [0.09, 0.052],
    'show.showchamp.base': [0.08, 0.069],
    'show.plate': [0.1, HEIGHT.plate],
  };
  return S[face];
}
// 상마다 다른 그림인지(이름판) — 같은 것은 한 번만 그림
const PER_AWARD = new Set(['tma.name', 'kgma.name', 'ska.front', 'aaa.name', 'mama.name', 'kwda.front', 'kexpo.base', 'ama.name', 'show.theshow', 'show.mcore.base', 'show.inkigayo', 'show.showchamp.base', 'show.plate']);
function faceKey(face, kind, t) {
  if (PER_AWARD.has(face)) return `${face}|${JSON.stringify(t)}`;
  if (face === 'tma.face' || face === 'tma.year' || face === 'mma.front') return `${face}|${t.year || t.bar}`;
  if (face === 'fba.front') return `${face}|${t.lines.join(' ')}`;
  return face;
}

// ───────────────────────────── 캔버스 그림 ─────────────────────────────
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
// 결(가는 가로 줄 · 점) — 무광 금속 느낌
function grain(g, W, H, base, seed, { lines = true, dots = 0.0 } = {}) {
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  if (lines)
    for (let y = 0; y < H; y++) {
      const a = r() * 0.05;
      g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 0.8})`;
      g.fillRect(0, y, W, 1);
    }
  const n = Math.floor(W * H * dots);
  for (let k = 0; k < n; k++) {
    g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.1 + r() * 0.25})` : `rgba(0,0,0,${0.06 + r() * 0.12})`;
    g.fillRect(r() * W, r() * H, 1, 1);
  }
}
// 금박(셰이더가 금속으로 그리게 알파를 0.5 로): draw() 로 그린 모양만
function foil(g, draw) {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = 'rgba(0,0,0,0.5)';
  g.strokeStyle = 'rgba(0,0,0,0.5)';
  draw(g);
  g.restore();
}
function fitFont(g, text, weight, size, family, maxW, min = 6) {
  let s = size;
  g.font = `${weight} ${s}px ${family}`;
  while (g.measureText(text).width > maxW && s > min) {
    s -= Math.max(0.5, s * 0.04);
    g.font = `${weight} ${s}px ${family}`;
  }
  return s;
}
function spaced(g, px) {
  if ('letterSpacing' in g) g.letterSpacing = `${px}px`;
}
const GOLD_INK = (g, y0, y1) => {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, '#f6dc8a');
  gr.addColorStop(0.5, '#d7a73f');
  gr.addColorStop(1, '#a8791f');
  return gr;
};

// face 마다 그리는 법 — (g, W, H, t, F): t = trophyText, F = { SANS, SERIF }
const PAINT = {
  'tma.face'(g, W, H, t, F) {
    const Hh = HEIGHT.tma;
    const B = tmaBox(Hh);
    const X = (x) => ((x * Hh - B.x0) / (B.x1 - B.x0)) * W;
    const Y = (y) => ((B.y1 - y * Hh) / (B.y1 - B.y0)) * H;
    const k = W / ((B.x1 - B.x0) / Hh); // 높이 1 당 픽셀
    grain(g, W, H, '#d9d8d2', 31, { lines: false, dots: 0.12 });
    // 레코드판 결(동심원) — 바깥 띠에 가는 홈
    const [dx, dy, dr] = TMA.disc;
    for (let i = 0; i < 8; i++) {
      const r = dr * (0.5 + i * 0.064) * k;
      g.beginPath();
      g.arc(X(dx), Y(dy), r, 0, Math.PI * 2);
      g.lineWidth = Math.max(1, 0.0018 * k);
      g.strokeStyle = 'rgba(78,84,98,0.62)';
      g.stroke();
      g.beginPath();
      g.arc(X(dx), Y(dy), r + Math.max(1, 0.0016 * k), 0, Math.PI * 2);
      g.lineWidth = Math.max(1, 0.001 * k);
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.stroke();
    }
    // 막대 글씨(위 → 아래로 읽음, 글자 머리는 오른쪽)
    const [b0, b1] = TMA.bar;
    g.save();
    g.translate(X((b0 + b1) / 2), Y(0.946));
    g.rotate(Math.PI / 2);
    g.fillStyle = '#3d3d3f';
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    spaced(g, 0.0012 * k);
    fitFont(g, t.bar, 500, 0.03 * k, F.SANS, 0.405 * k);
    g.fillText(t.bar, 0, 0);
    g.restore();
    // 금 테(도드라진 금 줄) — 그늘 → 금 → 밝은 윗줄, 그리고 금박
    const path = () => {
      g.beginPath();
      for (const s of TMA.strokes) s.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
    };
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.save();
    g.translate(0.0025 * k, 0.003 * k);
    path();
    g.lineWidth = TMA.strokeW * k * 1.15;
    g.strokeStyle = 'rgba(60,55,45,0.45)';
    g.stroke();
    g.restore();
    path();
    g.lineWidth = TMA.strokeW * k;
    g.strokeStyle = GOLD_INK(g, 0, H);
    g.stroke();
    g.save();
    g.translate(-0.002 * k, -0.002 * k);
    path();
    g.lineWidth = TMA.strokeW * k * 0.3;
    g.strokeStyle = 'rgba(255,246,210,0.55)';
    g.stroke();
    g.restore();
    foil(g, () => {
      path();
      g.lineWidth = TMA.strokeW * k * 1.02;
      g.stroke();
    });
  },
  'tma.year'(g, W, H, t, F) {
    g.clearRect(0, 0, W, H);
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    fitFont(g, t.year, 700, H * 1.18, F.SERIF, W * 0.98);
    g.fillStyle = '#9a7020';
    g.fillText(t.year, W / 2 + H * 0.035, H * 0.93);
    const gi = g.createLinearGradient(0, H * 0.1, 0, H);
    gi.addColorStop(0, '#fff0b4');
    gi.addColorStop(0.45, '#f0c75a');
    gi.addColorStop(1, '#c9952e');
    g.fillStyle = gi;
    g.fillText(t.year, W / 2, H * 0.9);
  },
  'tma.name'(g, W, H, t, F) {
    grain(g, W, H, '#d9dadb', 47, { lines: true, dots: 0.05 });
    g.strokeStyle = 'rgba(40,40,44,0.75)';
    g.lineWidth = Math.max(1, W * 0.006);
    const m = W * 0.06;
    const r = W * 0.04;
    g.beginPath();
    g.roundRect ? g.roundRect(m, m, W - 2 * m, H - 2 * m, r) : g.rect(m, m, W - 2 * m, H - 2 * m);
    g.stroke();
    g.fillStyle = '#2a2a2d';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    const [name, artist, event] = t.plate;
    fitFont(g, name, 500, H * 0.088, F.SANS, W * 0.78);
    g.fillText(name, W / 2, H * 0.36);
    fitFont(g, artist, 500, H * 0.082, F.SANS, W * 0.7);
    g.fillText(artist, W / 2, H * 0.53);
    g.fillRect(W * 0.18, H * 0.645, W * 0.64, Math.max(1, H * 0.005));
    fitFont(g, event, 500, H * 0.062, F.SANS, W * 0.72);
    g.fillStyle = '#3a3a3e';
    g.fillText(event, W / 2, H * 0.8);
  },
  'kgma.band'(g, W, H, t, F) {
    grain(g, W, H, '#e4e3df', 53, { lines: true, dots: 0.02 });
    const sh = g.createLinearGradient(0, 0, 0, H);
    sh.addColorStop(0, 'rgba(255,255,255,0.35)');
    sh.addColorStop(1, 'rgba(0,0,0,0.12)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    spaced(g, W * 0.02);
    fitFont(g, t.band, 800, H * 0.5, F.SANS, W * 0.82);
    g.fillStyle = 'rgba(60,58,52,0.55)';
    g.fillText(t.band, W / 2 + H * 0.025, H * 0.53 + H * 0.03);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fillText(t.band, W / 2 - H * 0.018, H * 0.53 - H * 0.02);
    g.fillStyle = '#c9c7c0';
    g.fillText(t.band, W / 2, H * 0.53);
    spaced(g, 0);
  },
  'kgma.name'(g, W, H, t, F) {
    g.fillStyle = '#0d0d0f';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = '#b88d35';
    g.lineWidth = Math.max(1, H * 0.025);
    g.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
    // 왼쪽 KGMA 로고(금)
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    fitFont(g, 'KGMA', 800, H * 0.3, F.SANS, W * 0.2);
    g.fillStyle = GOLD_INK(g, H * 0.35, H * 0.65);
    g.fillText('KGMA', W * 0.17, H * 0.52);
    const [l1, name, artist, date] = t.plate;
    g.textAlign = 'left';
    const x = W * 0.33;
    fitFont(g, l1, 500, H * 0.13, F.SANS, W * 0.62);
    g.fillStyle = '#d9b35c';
    g.fillText(l1, x, H * 0.25);
    fitFont(g, name, 700, H * 0.17, F.SANS, W * 0.62);
    g.fillStyle = '#f1e6c8';
    g.fillText(name, x, H * 0.46);
    fitFont(g, artist, 700, H * 0.15, F.SANS, W * 0.62);
    g.fillText(artist, x, H * 0.65);
    fitFont(g, date, 500, H * 0.11, F.SANS, W * 0.62);
    g.fillStyle = '#c9a659';
    g.fillText(date, x, H * 0.82);
    foil(g, () => {
      g.lineWidth = Math.max(1, H * 0.025);
      g.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
      g.textAlign = 'center';
      fitFont(g, 'KGMA', 800, H * 0.3, F.SANS, W * 0.2);
      g.fillText('KGMA', W * 0.17, H * 0.52);
    });
  },
  'ska.front'(g, W, H, t, F) {
    // 보라 바탕(위 오른쪽이 조금 밝음) + 흰 글씨
    const bg = g.createLinearGradient(0, H, W, 0);
    bg.addColorStop(0, '#5c1690');
    bg.addColorStop(1, '#7c2cb2');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const Y = (y) => (1 - y) * H; // y: 바닥 0 ~ 오른쪽 위 1
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    spaced(g, -W * 0.02);
    fitFont(g, t.logo, 900, W * 0.46, F.SANS, W * 0.72);
    g.fillText(t.logo, W * 0.5, Y(0.595));
    spaced(g, W * 0.004);
    t.sub.forEach((s, i) => {
      fitFont(g, s, 800, W * 0.05, F.SANS, W * 0.4);
      g.fillText(s, W * 0.5, Y(0.49 - i * 0.032));
    });
    spaced(g, 0);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillRect(W * 0.3, Y(0.388), W * 0.4, Math.max(1, H * 0.0018));
    const [name, artist] = t.plate;
    g.fillStyle = '#ffffff';
    fitFont(g, name, 600, W * 0.05, F.SANS, W * 0.62);
    g.fillText(name, W * 0.5, Y(0.35));
    spaced(g, W * 0.012);
    fitFont(g, artist, 400, W * 0.062, F.SANS, W * 0.6);
    g.fillText(artist, W * 0.5, Y(0.295));
    spaced(g, 0);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillRect(W * 0.3, Y(0.27), W * 0.4, Math.max(1, H * 0.0018));
    g.fillStyle = '#ffffff';
    g.textAlign = 'left';
    spaced(g, -W * 0.004);
    fitFont(g, t.foot, 900, W * 0.085, F.SANS, W * 0.36);
    g.fillText(t.foot, W * 0.1, Y(0.045));
    spaced(g, 0);
  },
  'aaa.logo'(g, W, H, t, F) {
    g.fillStyle = '#0c0c0e';
    g.fillRect(0, 0, W, H);
    const sh = g.createLinearGradient(0, 0, W, H);
    sh.addColorStop(0, 'rgba(255,255,255,0.1)');
    sh.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
    // AAA 로고: 비스듬한 Λ 셋(금 선) + 아래 붉은 줄 + 작은 글
    const lx = W * 0.2;
    const ly = H * 0.5;
    const a = W * 0.17;
    const draw = () => {
      for (let i = 0; i < 3; i++) {
        const x = lx + i * a * 0.78;
        g.beginPath();
        g.moveTo(x, ly);
        g.lineTo(x + a * 0.42, ly - a * 0.62);
        g.lineTo(x + a * 0.66, ly);
        g.stroke();
      }
    };
    g.lineWidth = Math.max(1.5, W * 0.022);
    g.lineJoin = 'miter';
    g.strokeStyle = '#d8b25a';
    draw();
    g.fillStyle = '#d9472b';
    g.fillRect(lx - a * 0.1, ly + H * 0.025, a * 2.3, Math.max(1.5, H * 0.012));
    g.fillStyle = '#e8e8e8';
    g.textAlign = 'left';
    const words = t.sub.split(' ');
    words.forEach((w, i) => {
      fitFont(g, w, 600, H * 0.045, F.SANS, W * 0.3);
      g.fillText(w, lx + a * 1.75, ly + H * 0.1 + i * H * 0.05);
    });
    foil(g, () => {
      g.lineWidth = Math.max(1.5, W * 0.022);
      draw();
    });
  },
  'aaa.name'(g, W, H, t, F) {
    g.fillStyle = '#0b0b0d';
    g.fillRect(0, 0, W, H);
    const gl = g.createLinearGradient(0, 0, W * 0.6, H);
    gl.addColorStop(0, 'rgba(255,255,255,0.08)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl;
    g.fillRect(0, 0, W, H);
    // 작은 금 로고
    const a = H * 0.16;
    const lx = W / 2 - a * 1.0;
    const ly = H * 0.22;
    const draw = () => {
      for (let i = 0; i < 3; i++) {
        const x = lx + i * a * 0.78;
        g.beginPath();
        g.moveTo(x, ly);
        g.lineTo(x + a * 0.42, ly - a * 0.62);
        g.lineTo(x + a * 0.66, ly);
        g.stroke();
      }
    };
    g.lineWidth = Math.max(1, H * 0.018);
    g.strokeStyle = '#d6b05a';
    draw();
    const [l1, name, artist, date] = t.plate;
    g.textAlign = 'center';
    g.fillStyle = '#e9e9e9';
    fitFont(g, l1, 600, H * 0.07, F.SANS, W * 0.86);
    g.fillText(l1, W / 2, H * 0.37);
    fitFont(g, name, 700, H * 0.085, F.SANS, W * 0.86);
    g.fillText(name, W / 2, H * 0.5);
    fitFont(g, artist, 700, H * 0.1, F.SANS, W * 0.8);
    g.fillText(artist, W / 2, H * 0.64);
    g.fillStyle = '#bdbdbd';
    fitFont(g, date, 500, H * 0.06, F.SANS, W * 0.6);
    g.fillText(date, W / 2, H * 0.76);
    foil(g, () => {
      g.lineWidth = Math.max(1, H * 0.018);
      draw();
    });
  },
  'mama.face'(g, W, H, t, F) {
    // 금 상자 한 면: 도드라진 테 · 살짝 들어간 판 · 결 있는 연금색 글자 MA/MA(도드라짐)
    grain(g, W, H, '#d9a63c', 61, { lines: false, dots: 0.02 });
    const fr = W * 0.045;
    const inner = g.createLinearGradient(0, 0, W, H);
    inner.addColorStop(0, '#c99a37');
    inner.addColorStop(1, '#b8862a');
    g.fillStyle = inner;
    g.fillRect(fr, fr, W - 2 * fr, H - 2 * fr);
    g.strokeStyle = 'rgba(255,236,170,0.8)';
    g.lineWidth = Math.max(1, W * 0.008);
    g.strokeRect(fr * 0.5, fr * 0.5, W - fr, H - fr);
    g.strokeStyle = 'rgba(90,60,10,0.5)';
    g.strokeRect(fr, fr, W - 2 * fr, H - 2 * fr);
    // 글자: m(세 기둥 + 둥근 지붕) · a(둥근 네모 + 오른 기둥) — 칸 둘씩 두 줄
    const cell = (x0, y0, w, h, ch) => {
      const s = w * 0.17; // 획 두께
      const p = new Path2D();
      if (ch === 'M') {
        const r = (w - s) / 4;
        p.moveTo(x0, y0 + h);
        p.lineTo(x0, y0 + r);
        p.arc(x0 + r + s / 2, y0 + r + s / 2, r + s / 2, Math.PI, 0);
        p.arc(x0 + 3 * r + s, y0 + r + s / 2, r + s / 2, Math.PI, 0);
        p.lineTo(x0 + w, y0 + h);
        p.lineTo(x0 + w - s, y0 + h);
        p.lineTo(x0 + w - s, y0 + r + s / 2);
        p.arc(x0 + 3 * r + s, y0 + r + s / 2, r - s / 2, 0, Math.PI, true);
        p.lineTo(x0 + 2 * r + s, y0 + h);
        p.lineTo(x0 + 2 * r, y0 + h);
        p.lineTo(x0 + 2 * r, y0 + r + s / 2);
        p.arc(x0 + r + s / 2, y0 + r + s / 2, r - s / 2, 0, Math.PI, true);
        p.lineTo(x0 + s, y0 + h);
        p.closePath();
      } else {
        const r = h * 0.3;
        p.moveTo(x0 + w, y0 + h);
        p.lineTo(x0 + w, y0 + r);
        p.arcTo(x0 + w, y0, x0 + w - r, y0, r);
        p.lineTo(x0 + r, y0);
        p.arcTo(x0, y0, x0, y0 + r, r);
        p.lineTo(x0, y0 + h - r);
        p.arcTo(x0, y0 + h, x0 + r, y0 + h, r);
        p.lineTo(x0 + w, y0 + h);
        p.closePath();
        const ir = r * 0.45;
        const ix0 = x0 + s;
        const iy0 = y0 + h * 0.42;
        const ix1 = x0 + w - s;
        const iy1 = y0 + h - s;
        p.moveTo(ix0 + ir, iy0);
        p.lineTo(ix1, iy0);
        p.lineTo(ix1, iy1);
        p.lineTo(ix0 + ir, iy1);
        p.arcTo(ix0, iy1, ix0, iy1 - ir, ir);
        p.lineTo(ix0, iy0 + ir);
        p.arcTo(ix0, iy0, ix0 + ir, iy0, ir);
        p.closePath();
      }
      return p;
    };
    const m = W * 0.1;
    const gw = (W - 2 * m - W * 0.04) / 2;
    const gh = (H - 2 * m - H * 0.06) / 2;
    const glyphs = [];
    for (let row = 0; row < 2; row++)
      for (let c = 0; c < 2; c++) glyphs.push(cell(m + c * (gw + W * 0.04), m + row * (gh + H * 0.06), gw, gh, c === 0 ? 'M' : 'A'));
    for (const p of glyphs) {
      g.save();
      g.translate(W * 0.012, W * 0.014);
      g.fillStyle = 'rgba(70,45,5,0.55)';
      g.fill(p, 'evenodd');
      g.restore();
      const lg = g.createLinearGradient(0, 0, W, H);
      lg.addColorStop(0, '#efdc9e');
      lg.addColorStop(1, '#bfa262');
      g.fillStyle = lg;
      g.fill(p, 'evenodd');
      g.save();
      g.clip(p, 'evenodd');
      const r = rng(71);
      for (let k = 0; k < 900; k++) {
        g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(90,70,20,0.12)';
        g.fillRect(r() * W, r() * H, W * 0.05 * r(), 1);
      }
      g.restore();
    }
    foil(g, () => {
      g.fillRect(0, 0, W, fr);
      g.fillRect(0, H - fr, W, fr);
      g.fillRect(0, 0, fr, H);
      g.fillRect(W - fr, 0, fr, H);
    });
  },
  'mama.name'(g, W, H, t, F) {
    grain(g, W, H, '#e3c97f', 83, { lines: true, dots: 0.02 });
    g.strokeStyle = 'rgba(120,90,30,0.6)';
    g.lineWidth = Math.max(1, H * 0.02);
    g.strokeRect(H * 0.04, H * 0.04, W - H * 0.08, H - H * 0.08);
    for (const [x, y] of [[0.035, 0.18], [0.965, 0.18], [0.035, 0.82], [0.965, 0.82]]) {
      g.beginPath();
      g.arc(W * x, H * y, H * 0.05, 0, Math.PI * 2);
      g.fillStyle = '#8f8a80';
      g.fill();
    }
    const [l1, name, artist] = t.plate;
    g.fillStyle = '#161512';
    g.textAlign = 'center';
    fitFont(g, l1, 800, H * 0.22, F.SANS, W * 0.8);
    g.fillText(l1, W / 2, H * 0.34);
    fitFont(g, name, 500, H * 0.15, F.SANS, W * 0.8);
    g.fillText(name, W / 2, H * 0.58);
    fitFont(g, artist, 800, H * 0.2, F.SANS, W * 0.8);
    g.fillText(artist, W / 2, H * 0.84);
  },
  'kwda.front'(g, W, H, t, F) {
    PAINT['kwda.side'](g, W, H, t, F);
    g.fillStyle = '#ffffff';
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    const x = W * 0.12;
    const mw = W * 0.8;
    spaced(g, -W * 0.006);
    fitFont(g, t.logo, 900, W * 0.22, F.SANS, mw * 0.6);
    g.fillText(t.logo, x, H * 0.155);
    g.fillRect(x, H * 0.165, mw * 0.62, Math.max(1, H * 0.004));
    const big = W * 0.21;
    t.title.forEach((s, i) => {
      fitFont(g, s, 800, big, F.SANS, mw);
      g.fillText(s, x, H * (0.262 + i * 0.066));
    });
    spaced(g, 0);
    const [name, artist] = t.plate;
    g.globalAlpha = 0.95;
    const words = name.split(' ');
    const lines = [];
    let ln = '';
    g.font = `600 ${W * 0.07}px ${F.SANS}`;
    for (const w of words) {
      const tt = ln ? `${ln} ${w}` : w;
      if (g.measureText(tt).width > mw && ln) {
        lines.push(ln);
        ln = w;
      } else ln = tt;
    }
    if (ln) lines.push(ln);
    lines.slice(0, 3).forEach((s, i) => {
      fitFont(g, s, 600, W * 0.07, F.SANS, mw);
      g.fillText(s, x, H * (0.55 + i * 0.03));
    });
    spaced(g, W * 0.01);
    fitFont(g, artist, 600, W * 0.075, F.SANS, mw);
    g.fillText(artist, x, H * (0.56 + lines.slice(0, 3).length * 0.03 + 0.025));
    spaced(g, 0);
    g.globalAlpha = 1;
  },
  'kwda.side'(g, W, H) {
    // 파란 유리: 짙은 코발트 + 세로로 흐르는 밝은 줄 · 짙은 줄(안에서 꺾인 빛)
    const bg = g.createLinearGradient(0, 0, W, 0);
    bg.addColorStop(0, '#0f1f8c');
    bg.addColorStop(0.5, '#1c33bd');
    bg.addColorStop(1, '#0f2090');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const r = rng(97);
    for (let k = 0; k < 9; k++) {
      const x = r() * W;
      const w = W * (0.01 + r() * 0.05);
      const a = 0.08 + r() * 0.18;
      const gr = g.createLinearGradient(0, 0, 0, H);
      const c = r() < 0.6 ? '160,190,255' : '10,20,90';
      gr.addColorStop(0, `rgba(${c},0)`);
      gr.addColorStop(0.3, `rgba(${c},${a})`);
      gr.addColorStop(0.8, `rgba(${c},${a * 0.8})`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.fillRect(x, 0, w, H);
    }
  },
  'mma.front'(g, W, H, t, F) {
    grain(g, W, H, '#47c25b', 101, { lines: false, dots: 0.03 });
    // 홈(가는 파인 줄): 왼쪽 띠 · 아래 칸
    const sx = W * 0.27;
    const by = H * 0.8;
    const groove = (x0, y0, x1, y1) => {
      g.strokeStyle = 'rgba(20,70,25,0.55)';
      g.lineWidth = Math.max(1, W * 0.006);
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.strokeStyle = 'rgba(200,255,200,0.35)';
      g.lineWidth = Math.max(1, W * 0.004);
      g.beginPath();
      g.moveTo(x0 + W * 0.006, y0 + W * 0.006);
      g.lineTo(x1 + W * 0.006, y1 + W * 0.006);
      g.stroke();
    };
    groove(sx, 0, sx, H);
    groove(sx, by, W, by);
    g.fillStyle = '#111311';
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    // MMA: 위 → 아래로 읽음, 글자 머리는 오른쪽
    g.save();
    g.translate(sx + (W - sx) * 0.5, H * 0.035);
    g.rotate(Math.PI / 2);
    spaced(g, -W * 0.02);
    fitFont(g, t.logo, 900, (W - sx) * 0.95, F.SANS, H * 0.74);
    g.fillText(t.logo, 0, 0);
    spaced(g, 0);
    g.restore();
    g.save();
    g.translate(sx * 0.5, H * 0.03);
    g.rotate(Math.PI / 2);
    fitFont(g, t.strip, 700, sx * 0.62, F.SANS, H * 0.93);
    g.fillText(t.strip, 0, 0);
    g.restore();
    g.save();
    g.translate(sx + (W - sx) * 0.5, by + H * 0.012);
    g.rotate(Math.PI / 2);
    fitFont(g, t.year, 700, (W - sx) * 0.5, F.SANS, H * 0.17);
    g.fillText(t.year, 0, 0);
    g.restore();
  },
  'fba.front'(g, W, H, t, F) {
    // 흰 판 + 은빛 테 · 가운데 위 작은 표지(가늘고 긴 뿔 — 트로피 모양) · 아래 FIRST / BRAND / AWARDS / 해(회색, 글자 사이 넓게)
    grain(g, W, H, '#f2f1ed', 113, { lines: false, dots: 0.01 });
    const rim = Math.max(2, W * 0.05);
    g.strokeStyle = '#a7abb2';
    g.lineWidth = rim;
    g.strokeRect(rim / 2, rim / 2, W - rim, H - rim);
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.lineWidth = Math.max(1, W * 0.008);
    g.strokeRect(rim * 1.05, rim * 1.05, W - rim * 2.1, H - rim * 2.1);
    const cx = W * 0.5;
    g.fillStyle = '#8c9097';
    g.beginPath();
    g.moveTo(cx - W * 0.035, H * 0.39);
    g.lineTo(cx + W * 0.045, H * 0.39);
    g.lineTo(cx - W * 0.028, H * 0.15);
    g.closePath();
    g.fill();
    g.fillStyle = '#7d8188';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    spaced(g, W * 0.012);
    t.lines.forEach((s, i) => {
      fitFont(g, s, 400, H * 0.058, F.SERIF, W * 0.72);
      g.fillText(s, cx + W * 0.006, H * (0.5 + i * 0.07));
    });
    spaced(g, 0);
  },
  'kexpo.glass'(g, W, H) {
    // 맑은 유리(옅은 회청) + 가장자리 금 테 · 안쪽 금 줄기(아래 가운데에서 위로 갈라짐) — 금은 금박(셰이더가 금속으로)
    const bg = g.createLinearGradient(0, 0, W, 0);
    bg.addColorStop(0, '#c3ccd8');
    bg.addColorStop(0.45, '#e3e8ee');
    bg.addColorStop(1, '#bfc8d4');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const G = KEXPO_GLASS;
    const U = (x) => ((x - G.x0) / (G.x1 - G.x0)) * W;
    const V = (y) => ((G.y1 - y) / (G.y1 - G.y0)) * H;
    const [bl, br, tr, tl] = G.pts;
    const lines = () => {
      g.beginPath();
      g.moveTo(U(bl[0]), V(bl[1]));
      g.lineTo(U(tl[0]), V(tl[1]));
      g.moveTo(U(br[0]), V(br[1]));
      g.lineTo(U(tr[0]), V(tr[1]));
      g.moveTo(U(tl[0]), V(tl[1]));
      g.lineTo(U(tr[0]), V(tr[1]));
      const c = [U(0), V(G.y0) - H * 0.01];
      for (const [ex, ey, kx, ky] of [[-0.1, 0.7, -0.06, 0.45], [0.05, 0.77, 0.03, 0.5], [0.1, 0.75, 0.08, 0.5]]) {
        g.moveTo(c[0], c[1]);
        g.quadraticCurveTo(U(kx), V(ky), U(ex), V(ey));
      }
    };
    g.lineCap = 'round';
    g.lineWidth = Math.max(2, W * 0.03);
    g.strokeStyle = '#d9b34c';
    lines();
    g.stroke();
    foil(g, () => {
      lines();
      g.stroke();
    });
  },
  'kexpo.base'(g, W, H, t, F) {
    // 검은 대리석(옅은 회색 · 금 결과 점) + 금 글씨 이름판(자료 그대로)
    g.fillStyle = '#141417';
    g.fillRect(0, 0, W, H);
    const r = rng(131);
    for (let k = 0; k < 7; k++) {
      g.beginPath();
      let x = r() * W;
      let y = 0;
      g.moveTo(x, y);
      while (y < H) {
        x += (r() - 0.5) * W * 0.12;
        y += H * (0.05 + r() * 0.1);
        g.lineTo(x, y);
      }
      g.strokeStyle = r() < 0.7 ? `rgba(160,160,170,${0.05 + r() * 0.08})` : `rgba(200,160,70,${0.08 + r() * 0.1})`;
      g.lineWidth = Math.max(1, W * (0.002 + r() * 0.004));
      g.stroke();
    }
    for (let k = 0; k < 160; k++) {
      g.fillStyle = r() < 0.5 ? 'rgba(210,170,80,0.35)' : 'rgba(255,255,255,0.12)';
      g.fillRect(r() * W, r() * H, 1, 1);
    }
    const [name, artist, event] = t.plate;
    const txt = () => {
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      fitFont(g, name, 700, H * 0.11, F.SANS, W * 0.8);
      g.fillText(name, W / 2, H * 0.42);
      spaced(g, W * 0.012);
      fitFont(g, artist, 700, H * 0.095, F.SANS, W * 0.7);
      g.fillText(artist, W / 2, H * 0.58);
      spaced(g, 0);
      fitFont(g, event, 500, H * 0.07, F.SANS, W * 0.8);
      g.fillText(event, W / 2, H * 0.72);
    };
    g.fillStyle = GOLD_INK(g, H * 0.3, H * 0.75);
    txt();
    foil(g, txt);
  },
  'ama.name'(g, W, H, t, F) {
    // 옅은 금 이름판(받침 원뿔대 앞): 작은 표지 · Asia Model Awards · 상 이름 · RESCENE · 날짜 · 시상식 이름(자료)
    grain(g, W, H, '#e8cd85', 139, { lines: true, dots: 0.02 });
    g.strokeStyle = 'rgba(120,90,30,0.55)';
    g.lineWidth = Math.max(1, W * 0.012);
    g.strokeRect(W * 0.05, H * 0.04, W * 0.9, H * 0.92);
    g.fillStyle = '#8a6a22';
    const ix = W / 2;
    g.beginPath();
    g.arc(ix, H * 0.085, H * 0.018, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(ix - W * 0.05, H * 0.11);
    g.lineTo(ix + W * 0.06, H * 0.095);
    g.lineTo(ix + W * 0.005, H * 0.19);
    g.closePath();
    g.fill();
    const [name, artist, date, event] = t.plate;
    g.fillStyle = '#2a2012';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    fitFont(g, t.logo, 800, H * 0.1, F.SANS, W * 0.84);
    g.fillText(t.logo, W / 2, H * 0.31);
    fitFont(g, name, 500, H * 0.085, F.SANS, W * 0.8);
    g.fillText(name, W / 2, H * 0.45);
    fitFont(g, artist, 800, H * 0.1, F.SANS, W * 0.7);
    g.fillText(artist, W / 2, H * 0.6);
    fitFont(g, date, 500, H * 0.065, F.SANS, W * 0.6);
    g.fillText(date, W / 2, H * 0.72);
    fitFont(g, event, 500, H * 0.06, F.SANS, W * 0.8);
    g.fillText(event, W / 2, H * 0.86);
  },
  'show.theshow'(g, W, H, t, F) {
    // 더 쇼: 아래 형광 연두 → 위 흰빛(맑음) · 아래 왼쪽 별 표지 + THE SHOW / CHOICE · 그 밑 날짜 · RESCENE(작게)
    const bg = g.createLinearGradient(0, H, 0, 0);
    bg.addColorStop(0, '#c9ee2c');
    bg.addColorStop(0.35, '#d9f35a');
    bg.addColorStop(0.7, '#eef6d8');
    bg.addColorStop(1, '#f3f6f0');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const hi = g.createLinearGradient(0, 0, W, 0);
    hi.addColorStop(0, 'rgba(255,255,255,0)');
    hi.addColorStop(0.2, 'rgba(255,255,255,0.25)');
    hi.addColorStop(0.32, 'rgba(255,255,255,0)');
    g.fillStyle = hi;
    g.fillRect(0, 0, W, H);
    const x = W * 0.16;
    const sy = H * 0.8;
    const r = W * 0.06;
    g.fillStyle = '#1c1f12';
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const rr = k % 2 ? r * 0.28 : r;
      g.lineTo(x + Math.cos(a) * rr, sy + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    t.logo.forEach((l, i) => {
      fitFont(g, l, 800, W * 0.1, F.SANS, W * 0.7);
      g.fillText(l, x - r, sy + r * 2.4 + i * W * 0.105);
    });
    g.fillStyle = 'rgba(28,31,18,0.75)';
    t.plate.forEach((l, i) => {
      fitFont(g, l, 600, W * 0.065, F.SANS, W * 0.7);
      g.fillText(l, x - r, H * 0.962 + (i - 1) * W * 0.075);
    });
  },
  'show.mcore.letters'(g, W, H, t, F) {
    // 음악중심: 흰 입체 글자 MUSIC CORE 를 세로로(위 → 아래로 읽음, 글자 머리는 오른쪽) — 회색 옆면(아래 · 왼쪽으로 밀린 그림자) · 글자 밖은 뚫림
    g.clearRect(0, 0, W, H);
    g.save();
    g.translate(W * 0.5, H * 0.015);
    g.rotate(Math.PI / 2);
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    spaced(g, -W * 0.02);
    fitFont(g, t.letters, 900, W * 1.02, F.SANS, H * 0.97);
    g.fillStyle = '#8b8d93';
    g.fillText(t.letters, W * 0.025, W * 0.06);
    g.fillStyle = '#b9bbc0';
    g.fillText(t.letters, W * 0.012, W * 0.03);
    g.fillStyle = '#f6f6f5';
    g.fillText(t.letters, 0, 0);
    spaced(g, 0);
    g.restore();
  },
  'show.mcore.hex'(g, W, H, t, F) {
    // 흰 육각판 앞: 주황 음중 로고 + 왼쪽 세로 SHOW
    g.fillStyle = '#f7f7f6';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(120,120,125,0.6)';
    g.lineWidth = Math.max(1, W * 0.03);
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 3;
      g.lineTo(W / 2 + Math.cos(a) * W * 0.47, H / 2 + Math.sin(a) * H * 0.47);
    }
    g.closePath();
    g.stroke();
    g.fillStyle = '#f39a1e';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    fitFont(g, t.hex[1], 900, H * 0.36, F.SANS, W * 0.6);
    g.fillText(t.hex[1], W * 0.56, H * 0.52);
    g.save();
    g.translate(W * 0.2, H * 0.5);
    g.rotate(-Math.PI / 2);
    g.fillStyle = '#9a9ca2';
    fitFont(g, t.hex[0], 700, W * 0.1, F.SANS, H * 0.4);
    g.fillText(t.hex[0], 0, 0);
    g.restore();
  },
  'show.mcore.base'(g, W, H, t, F) {
    // 검은 원기둥 받침 앞: 방송 · 날짜 · RESCENE(흰 글) + 아래 주황 음중
    g.fillStyle = '#121214';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8e8e8';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    t.plate.forEach((l, i) => {
      fitFont(g, l, i === 2 ? 700 : 500, H * 0.15, F.SANS, W * 0.6);
      g.fillText(l, W / 2, H * (0.27 + i * 0.19));
    });
    g.fillStyle = '#f39a1e';
    fitFont(g, '음중', 900, H * 0.17, F.SANS, W * 0.3);
    g.fillText('음중', W / 2, H * 0.92);
  },
  'show.inkigayo'(g, W, H, t, F) {
    // 숯빛 무광 판 앞: 왼쪽 위 흰 글 SBS / INKIGAYO / TOP ARTIST(작게) · 아래 날짜 · RESCENE
    grain(g, W, H, '#2d2e31', 151, { lines: false, dots: 0.08 });
    g.fillStyle = '#f2f2f2';
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    const x = W * 0.1;
    const y0 = H * 0.36;
    fitFont(g, t.logo[0], 700, W * 0.075, F.SANS, W * 0.4);
    g.fillText(t.logo[0], x, y0);
    fitFont(g, t.logo[1], 600, W * 0.065, F.SANS, W * 0.6);
    g.fillText(t.logo[1], x, y0 + W * 0.1);
    fitFont(g, t.logo[2], 600, W * 0.065, F.SANS, W * 0.6);
    g.fillText(t.logo[2], x, y0 + W * 0.25);
    g.fillStyle = 'rgba(242,242,242,0.7)';
    t.plate.forEach((l, i) => {
      fitFont(g, l, 500, W * 0.055, F.SANS, W * 0.6);
      g.fillText(l, x, H * 0.88 + i * W * 0.075);
    });
  },
  'show.inkigayo.logo'(g, W, H, t, F) {
    // 크리스털 안 로고: 파란 SBS 네모 + 인기가요 글(밖은 뚫림)
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#1d55c4';
    g.fillRect(W * 0.18, H * 0.2, W * 0.64, H * 0.3);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    fitFont(g, t.cube[0], 900, H * 0.24, F.SANS, W * 0.56);
    g.fillText(t.cube[0], W / 2, H * 0.36);
    g.fillStyle = '#1d55c4';
    fitFont(g, t.cube[1], 800, H * 0.2, F.SANS, W * 0.86);
    g.fillText(t.cube[1], W / 2, H * 0.68);
  },
  'show.showchamp.badge'(g, W, H, t, F) {
    // 쇼챔피언 표지: 분홍 테 · 보라 → 파랑 둥근 판 · 흰 SHOW / CHAMPION(밖은 뚫림)
    g.clearRect(0, 0, W, H);
    const rr = (m, r) => {
      g.beginPath();
      if (g.roundRect) g.roundRect(m, m, W - 2 * m, H - 2 * m, r);
      else g.rect(m, m, W - 2 * m, H - 2 * m);
    };
    rr(W * 0.02, H * 0.28);
    g.fillStyle = '#ff4aa2';
    g.fill();
    rr(W * 0.06, H * 0.22);
    const gr = g.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, '#6a2ee0');
    gr.addColorStop(1, '#2a6ae8');
    g.fillStyle = gr;
    g.fill();
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    fitFont(g, t.badge[0], 900, H * 0.36, F.SANS, W * 0.6);
    g.fillText(t.badge[0], W / 2, H * 0.36);
    fitFont(g, t.badge[1], 900, H * 0.3, F.SANS, W * 0.8);
    g.fillText(t.badge[1], W / 2, H * 0.7);
  },
  'show.showchamp.base'(g, W, H, t, F) {
    // 검은 원기둥 받침: 위 금 띠(CHAMPION SONG) · 아래 흰 글(방송 · 날짜 · RESCENE)
    g.fillStyle = '#111113';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#d8c28c';
    g.fillRect(0, 0, W, H * 0.17);
    g.fillStyle = '#2a2414';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    fitFont(g, t.band, 800, H * 0.11, F.SANS, W * 0.7);
    g.fillText(t.band, W / 2, H * 0.09);
    g.fillStyle = '#ececec';
    t.plate.forEach((l, i) => {
      fitFont(g, l, i === 2 ? 700 : 500, H * 0.13, F.SANS, W * 0.62);
      g.fillText(l, W / 2, H * (0.38 + i * 0.18));
    });
    foil(g, () => g.fillRect(0, 0, W, H * 0.17));
  },
  'show.plate'(g, W, H, t, F) {
    // 사진 없는 방송: 예전 빛의 벽 '1위' 판(금 1위 · 방송 · 날짜)
    g.fillStyle = '#1b1d24';
    g.fillRect(0, 0, W, H);
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#e7d2a2';
    fitFont(g, t.plate[0], 700, H * 0.27, F.SERIF, W * 0.8);
    g.fillText(t.plate[0], W / 2, H * 0.43);
    fitFont(g, t.plate[1], 600, H * 0.085, F.SANS, W * 0.86);
    g.fillText(t.plate[1], W / 2, H * 0.66);
    g.fillStyle = '#bebebe';
    fitFont(g, t.plate[2], 500, H * 0.07, F.SANS, W * 0.8);
    g.fillText(t.plate[2], W / 2, H * 0.8);
  },
};

// ───────────────────────────── 재질(가짜 반사 셰이더) ─────────────────────────────
// exhibits.js shadeMat 과 같은 빛 방향 · 가짜 반사 방식에 그림(아틀라스) · 거울 크롬 · 유광 칠 · 유리를 더함.
// aMat: x 금속 · y 반사 또렷함(-1 = 예전 트로피 그대로) · z 그림(0 없음 · 1 그림(알파 0.5 = 금박) · 2 그림 밖 뚫림) · w 유리
export function trophyMaterial(THREE, map, gain = 1, yaw = 0) {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: map }, uGain: { value: gain }, uYaw: { value: yaw } },
    vertexColors: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec4 aMat;
      varying vec3 vN; varying vec3 vV; varying vec3 vC; varying vec2 vUv; varying vec4 vM;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - w.xyz);
        vC = color; vUv = uv; vM = aMat;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uGain; uniform float uYaw;
      varying vec3 vN; varying vec3 vV; varying vec3 vC; varying vec2 vUv; varying vec4 vM;
      // 가짜 둘레(반사, 트로피 기준 — 앞 = 보는 사람 쪽): 바닥 어둑 · 넓은 지평선 띠 · 천장 빛 · 양옆 세로 빛판
      // → 앞을 보는 거울 면은 어둡고, 옆으로 돈 면은 하얗게(크롬 대비) · 금은 위아래로 띠가 짐
      // k: 거울일수록(크롬) 보는 사람 쪽(어두운 방)을 비추는 곳은 짙게 — 옆 · 뒤(빛나는 칸 안)를 비추면 하얗게
      float studio(vec3 r, float k) {
        float y = r.y;
        float s = abs(r.x) / max(1e-3, length(r.xz));
        float e = 0.14 + 0.32 * smoothstep(-0.8, 0.1, y);
        e += 0.75 * exp(-pow((y - 0.16) / 0.13, 2.0));
        e += 0.55 * smoothstep(0.7, 0.95, y);
        e += 0.85 * smoothstep(0.55, 0.9, s) * smoothstep(-0.65, -0.15, y) * (1.0 - smoothstep(0.4, 0.75, y));
        float back = 1.0 - smoothstep(-0.5, 0.1, r.z); // 끝값이 거꾸로인 smoothstep 은 GPU 마다 결과가 다름 → 바로 세워서
        float dark = (1.0 - smoothstep(0.3, 0.7, s)) * (1.0 - back) * (1.0 - smoothstep(0.55, 0.9, y));
        return mix(e, e * 0.18, dark * k);
      }
      vec3 toLocal(vec3 d) {
        float c = cos(uYaw); float s = sin(uYaw);
        return vec3(d.x * c - d.z * s, d.y, d.x * s + d.z * c);
      }
      void main() {
        vec3 nW = normalize(vN); vec3 vW = normalize(vV);
        if (!gl_FrontFacing) nW = -nW;
        vec3 n = toLocal(nW); vec3 v = toLocal(vW);
        vec3 base = vC; float metal = vM.x; float gloss = vM.y; float glass = vM.w; float foilK = 0.0;
        if (vM.z > 0.5) {
          vec4 t = texture2D(uMap, vUv);
          if (vM.z > 1.5) { if (t.a < 0.5) discard; }
          else {
            float f = clamp((1.0 - t.a) * 2.0, 0.0, 1.0);
            metal = mix(metal, 1.0, f); gloss = mix(gloss, 0.72, f); foilK = f;
          }
          base = t.rgb;
        }
        vec3 L = normalize(vec3(0.25, 1.0, 0.45));
        vec3 col;
        if (gloss < -0.5) {
          // 예전 금빛 트로피: exhibits.js shadeMat 과 똑같이(세계 기준)
          float ndlW = max(dot(nW, L), 0.0);
          vec3 rW = reflect(-vW, nW);
          float rimW = pow(1.0 - max(dot(nW, vW), 0.0), 3.0);
          float env = smoothstep(-0.35, 0.9, rW.y);
          float spec = pow(max(dot(rW, L), 0.0), 28.0);
          vec3 matte = base * (0.42 + 0.5 * ndlW + 0.18 * rimW);
          vec3 met = base * (0.22 + 0.95 * env) + vec3(1.0, 0.96, 0.88) * spec * 0.9 + base * rimW * 0.35;
          col = mix(matte, met, metal);
        } else {
          float ndl = max(dot(n, L), 0.0);
          float ndv = max(dot(n, v), 0.0);
          vec3 r = reflect(-v, n);
          float rim = pow(1.0 - ndv, 3.0);
          float soft = smoothstep(-0.35, 0.9, r.y);
          float e = mix(soft, studio(r, smoothstep(0.85, 1.0, gloss)), gloss);
          float sp = pow(max(dot(r, L), 0.0), mix(14.0, 110.0, gloss));
          vec3 met = base * (mix(0.24, 0.04, gloss * gloss) + 1.05 * e) + vec3(1.0, 0.97, 0.92) * sp * (0.3 + 0.9 * gloss) + base * rim * 0.35;
          float fr = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
          vec3 diel = base * (0.46 + 0.46 * ndl + 0.12 * rim) + vec3(e) * gloss * (0.05 + 0.45 * fr) + vec3(sp) * gloss * 0.45;
          col = mix(diel, met, metal);
          if (glass > 0.5) {
            // 유리: 뒤 칸 빛이 비쳐 바탕색이 보이고(가장자리는 두꺼워 짙게) + 겉 반사 · 반짝임
            vec3 thru = base * (0.32 + 0.6 * pow(ndv, 0.8));
            col = mix(thru + vec3(e) * (0.04 + 0.5 * fr) + vec3(sp) * 0.7, met, foilK); // 유리 위 금박(금 테)은 금속
          }
        }
        gl_FragColor = vec4(col * uGain, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

// ───────────────────────────── 합치기(브라우저) ─────────────────────────────
// list: [{ award, x, y, z, a }] — 칸 선반 위 자리(받침 바닥) · a = 칸이 보는 쪽(앞 +z 가 그쪽으로)
// kit: { canvas(w, h), texOf(c, opts), SANS, SERIF, fontJob?, fontsOk?(), mobile?, gain? }
// → { mesh, texture, redraw() } — 모든 트로피를 한 덩어리(그리기 한 번)로
export function buildTrophies(THREE, kit, list) {
  const F = { SANS: kit.SANS, SERIF: kit.SERIF };
  const C = (hex) => new THREE.Color(hex);
  // 1) 쓸 모양 · 그림 면 모으기
  const uses = list.map((it) => {
    const kind = it.kind || trophyKind(it.award.event);
    return { ...it, kind, shape: trophyShape(THREE, kind), text: it.text || trophyText(kind, it.award) };
  });
  const faces = new Map(); // key → { face, text, w, h }
  for (const u of uses)
    for (const p of u.shape.parts) {
      if (!p.face) continue;
      const key = faceKey(p.face, u.kind, u.text);
      if (!faces.has(key)) {
        const [mw, mh] = faceSize(p.face);
        faces.set(key, { key, face: p.face, text: u.text, mw, mh });
      }
    }
  // 2) 아틀라스: 1m 당 픽셀(컴퓨터 1500 · 휴대폰 950), 폭 2048(휴대폰 1024) 안에 줄 쌓기 — 너무 크면 줄임
  const PAD = 6;
  const maxW = kit.mobile ? 1024 : 2048;
  let dens = kit.mobile ? 950 : 1500;
  let pack;
  const list2 = [...faces.values()];
  for (let tries = 0; tries < 8; tries++) {
    for (const f of list2) {
      f.pw = Math.max(16, Math.round(f.mw * dens * (f.face === 'tma.year' ? 2.2 : 1)));
      f.ph = Math.max(16, Math.round(f.mh * dens * (f.face === 'tma.year' ? 2.2 : 1)));
    }
    const order = [...list2].sort((p, q) => q.ph - p.ph);
    let x = 0;
    let y = 0;
    let rowH = 0;
    let W = 0;
    for (const f of order) {
      if (x + f.pw + PAD * 2 > maxW && x > 0) {
        y += rowH;
        x = 0;
        rowH = 0;
      }
      f.x = x + PAD;
      f.y = y + PAD;
      x += f.pw + PAD * 2;
      rowH = Math.max(rowH, f.ph + PAD * 2);
      W = Math.max(W, x);
    }
    pack = { W, H: y + rowH };
    if (pack.H <= maxW) break;
    dens *= 0.85;
  }
  const cv = kit.canvas(pack.W, pack.H);
  const draw = () => {
    const g = cv.getContext('2d');
    g.clearRect(0, 0, cv.width, cv.height);
    for (const f of list2) {
      g.save();
      // 가장자리 번짐 막기: 둘레 PAD 까지 같은 그림을 늘려 그림(바탕색이 이어지게)
      g.translate(f.x, f.y);
      g.beginPath();
      g.rect(-PAD, -PAD, f.pw + PAD * 2, f.ph + PAD * 2);
      g.clip();
      g.save();
      g.translate(-PAD, -PAD);
      g.scale((f.pw + PAD * 2) / f.pw, (f.ph + PAD * 2) / f.ph);
      if (!CUTOUT.has(f.face)) PAINT[f.face](g, f.pw, f.ph, f.text, F);
      g.restore();
      g.beginPath();
      g.rect(0, 0, f.pw, f.ph);
      g.clip();
      g.clearRect(0, 0, f.pw, f.ph);
      PAINT[f.face](g, f.pw, f.ph, f.text, F);
      g.restore();
    }
  };
  draw();
  const tex = kit.texOf(cv, { srgb: true, mip: true });
  const uvRect = (f) => [f.x / pack.W, 1 - (f.y + f.ph) / pack.H, (f.x + f.pw) / pack.W, 1 - f.y / pack.H];
  // 3) 한 덩어리로: 자리마다 모양을 돌려 옮겨 붙임
  let n = 0;
  for (const u of uses) for (const p of u.shape.parts) n += p.geo.getAttribute('position').count;
  const P = new Float32Array(n * 3);
  const N = new Float32Array(n * 3);
  const Cc = new Float32Array(n * 3);
  const U = new Float32Array(n * 2);
  const M = new Float32Array(n * 4);
  const m4 = new THREE.Matrix4();
  const m3 = new THREE.Matrix3();
  const v = new THREE.Vector3();
  let o = 0;
  for (const u of uses) {
    m4.makeRotationY(u.a).setPosition(u.x, u.y, u.z);
    m3.getNormalMatrix(m4);
    for (const p of u.shape.parts) {
      const pos = p.geo.getAttribute('position');
      const nor = p.geo.getAttribute('normal');
      const uv = p.geo.getAttribute('uv');
      const col = p.geo.getAttribute('color');
      const mt = MATS[p.mat];
      const base = C(mt.c);
      const rect = p.face ? uvRect(faces.get(faceKey(p.face, u.kind, u.text))) : null;
      const texMode = p.face ? (CUTOUT.has(p.face) ? 2 : 1) : 0;
      for (let i = 0; i < pos.count; i++, o++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m4);
        P[o * 3] = v.x;
        P[o * 3 + 1] = v.y;
        P[o * 3 + 2] = v.z;
        v.fromBufferAttribute(nor, i).applyMatrix3(m3).normalize();
        N[o * 3] = v.x;
        N[o * 3 + 1] = v.y;
        N[o * 3 + 2] = v.z;
        if (col) {
          Cc[o * 3] = col.getX(i);
          Cc[o * 3 + 1] = col.getY(i);
          Cc[o * 3 + 2] = col.getZ(i);
        } else {
          Cc[o * 3] = base.r;
          Cc[o * 3 + 1] = base.g;
          Cc[o * 3 + 2] = base.b;
        }
        if (rect && uv) {
          U[o * 2] = rect[0] + (rect[2] - rect[0]) * Math.min(1, Math.max(0, uv.getX(i)));
          U[o * 2 + 1] = rect[1] + (rect[3] - rect[1]) * Math.min(1, Math.max(0, uv.getY(i)));
        }
        M[o * 4] = mt.metal;
        M[o * 4 + 1] = mt.gloss;
        M[o * 4 + 2] = texMode;
        M[o * 4 + 3] = mt.glass || 0;
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(Cc, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  geo.setAttribute('aMat', new THREE.BufferAttribute(M, 4));
  geo.computeBoundingSphere();
  // 반사는 트로피 기준(빛의 벽 칸은 모두 같은 쪽을 봄 — 첫 자리의 방향)
  const mat = trophyMaterial(THREE, tex, kit.gain ?? 1, list.length ? list[0].a : 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'wall:trophies';
  const redraw = () => {
    draw();
    tex.needsUpdate = true;
  };
  // 글꼴이 늦게 오면 다시 그림
  if (kit.fontJob && !(kit.fontsOk && kit.fontsOk()))
    kit.fontJob.then(() => {
      if (!kit.fontsOk || kit.fontsOk()) redraw();
    });
  return { mesh, texture: tex, canvas: cv, redraw, tris: n / 3, atlas: pack };
}
