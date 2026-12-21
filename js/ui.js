// 화면 위 글과 버튼 — 글씨는 최소: 공간 이름(들어갈 때 잠깐) · 가까운 전시물 '보기' · 카드 · 1000일 방 불빛 버튼.
// 그 밖엔 소리 버튼 · 조이스틱 · 행동(인사 · 앉기 · 박수)만.
const $ = (sel) => document.querySelector(sel);
const fmt = (n) => Number(n).toLocaleString('ko-KR');

const SPEAKER = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
  <path class="w" d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path class="x" d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;

export function build() {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div id="hud" hidden>
      <button id="snd" class="icon" type="button" aria-label="소리 끄기">${SPEAKER}</button>
      <div id="people" aria-live="polite" hidden></div>
    </div>
    <div id="place" aria-live="polite"><span></span></div>
    <div id="hint" hidden></div>
    <div id="joy" hidden><div class="knob"></div></div>
    <div id="emotes" hidden>
      <button type="button" data-k="0">인사</button>
      <button type="button" data-k="1" id="sitBtn">앉기</button>
      <button type="button" data-k="2">박수</button>
      <button type="button" data-k="4">점프</button>
    </div>
    <button id="near" class="main" type="button" hidden></button>
    <section id="card" hidden>
      <div class="strip">
        <p class="tag"></p>
        <p class="when"></p>
        <h2></h2>
        <p class="line"></p>
        <img class="photo" alt="" hidden>
        <p class="credit" hidden></p>
        <div class="video" hidden></div>
        <div class="row">
          <button id="vidBtn" class="ghost dark" type="button" hidden>영상 보기</button>
          <button id="goBtn" class="main dark" type="button">닫기</button>
        </div>
      </div>
    </section>
    <section id="entry">
      <h1>리센느 향기 박물관</h1>
      <p class="lead">데뷔 첫날부터 오늘까지, 1000일의 장면을 천천히 둘러봐요.</p>
      <p class="note">리마인이 만든 비공식 팬 박물관이에요 · 사진 출처는 작품마다 적었어요</p>
      <p class="stats" hidden></p>
      <div class="btns"></div>
      <div class="load" hidden><i></i></div>
    </section>
    <section id="lightPanel" hidden>
      <p class="result" hidden></p>
      <p class="msg" hidden></p>
      <div class="btns">
        <button id="lightBtn" class="main" type="button">내 불빛 켜기</button>
        <button id="saveBtn" class="ghost" type="button" hidden>그림 저장</button>
        <button id="copyBtn" class="ghost" type="button" hidden>그림 복사</button>
      </div>
      <p class="count" hidden></p>
    </section>
    <section id="share" hidden>
      <div class="box">
        <img alt="1000일 방 그림">
        <p>길게 눌러 저장하거나 아래 버튼을 눌러 주세요</p>
        <div class="btns">
          <a id="dlBtn" class="main" download="리센느향기박물관.png">내려받기</a>
          <button id="shareClose" class="ghost" type="button">닫기</button>
        </div>
      </div>
    </section>`,
  );
}

// ── 들어오기 ──────────────────────────────────────────────────
export function entryButtons(list) {
  const box = $('#entry .btns');
  box.innerHTML = '';
  list.forEach(({ label, main, onClick }) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = main ? 'main' : 'ghost';
    b.textContent = label;
    b.addEventListener('click', onClick);
    box.appendChild(b);
  });
}

export function entryStats(s) {
  const el = $('#entry .stats');
  if (!s || !Number.isFinite(s.total) || s.total <= 0) {
    el.hidden = true;
    return;
  }
  const now = Number.isFinite(s.now) && s.now > 0 ? `지금 ${fmt(s.now)}명이 관람하고 있어요 · ` : '';
  el.textContent = `${now}지금까지 ${fmt(s.total)}명이 다녀갔어요`;
  el.hidden = false;
}

// 첫 공간(정원)을 받는 동안 가는 띠. frac 이 null 이면 숨김
export function entryLoading(frac) {
  const el = $('#entry .load');
  el.hidden = frac == null;
  if (frac != null) el.firstElementChild.style.width = `${Math.round(Math.min(1, Math.max(0.04, frac)) * 100)}%`;
}

// WebGL 2 가 없는 기기: 로딩 띠를 멈추고 안내만
export function noWebGL() {
  entryLoading(null);
  $('#entry .btns').innerHTML = '';
  const el = $('#entry .lead');
  el.textContent = '이 기기에서는 3D 박물관을 열 수 없어요. 다른 휴대폰이나 컴퓨터의 최신 브라우저로 열어 주세요.';
}

export function hideEntry() {
  $('#entry').hidden = true;
  $('#hud').hidden = false;
  $('#joy').hidden = false;
  $('#emotes').hidden = false;
}

// ── 공간 이름: 들어갈 때 잠깐 ───────────────────────────────────
let placeTimer = null;
export function placeName(name, ms = 2600) {
  const el = $('#place');
  if (!name) return;
  el.firstElementChild.textContent = name;
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  clearTimeout(placeTimer);
  placeTimer = setTimeout(() => el.classList.remove('on'), ms);
}
export const placeShown = () => $('#place').classList.contains('on');

// 플레이 화면 오른쪽 위: 지금 박물관에 있는 사람 수(서버 now — 모든 방). n 이 없으면 숨김
export function setPeople(n) {
  const el = $('#people');
  if (!el) return;
  if (!Number.isFinite(n) || n < 1) {
    el.hidden = true;
    return;
  }
  el.textContent = `지금 ${fmt(Math.round(n))}명 관람 중`;
  el.hidden = false;
}

export function setSoundIcon(on) {
  const b = $('#snd');
  b.classList.toggle('off', !on);
  b.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기');
}

let hintTimer = null;
export function hint(text, ms = 4500) {
  const el = $('#hint');
  el.textContent = text;
  el.hidden = !text;
  clearTimeout(hintTimer);
  if (text) hintTimer = setTimeout(() => (el.hidden = true), ms);
}

export function setSitting(v) {
  $('#sitBtn').textContent = v ? '일어서기' : '앉기';
  $('#sitBtn').dataset.k = v ? '3' : '1';
}

export function nearButton(label) {
  const b = $('#near');
  if (!label) {
    b.hidden = true;
    return;
  }
  const text = `보기 · ${label}`;
  if (b.textContent !== text) b.textContent = text;
  b.hidden = false;
}

// ── 카드(시향지 모양) ─────────────────────────────────────────
// card: { tag, when, title, line | lines[], img: {src, alt}, credit, yt }
export function showCard(card) {
  const c = card || {};
  $('#card .tag').textContent = c.tag || '';
  $('#card .tag').hidden = !c.tag;
  $('#card .when').textContent = c.when || '';
  $('#card .when').hidden = !c.when;
  $('#card h2').textContent = c.title || '';
  $('#card h2').hidden = !c.title;
  const line = $('#card .line');
  const lines = Array.isArray(c.lines) && c.lines.length ? c.lines : null;
  line.textContent = lines ? lines.join('\n') : c.line || '';
  line.classList.toggle('lines', !!lines);
  line.hidden = !line.textContent;
  const img = $('#card .photo');
  if (c.img && c.img.src) {
    img.src = c.img.src;
    img.alt = c.img.alt || c.title || '리센느 사진';
    img.hidden = false;
  } else {
    img.removeAttribute('src');
    img.hidden = true;
  }
  const cr = $('#card .credit');
  cr.textContent = c.credit || '';
  cr.hidden = !c.credit;
  $('#vidBtn').hidden = !c.yt;
  $('#card').hidden = false;
  $('#near').hidden = true;
  document.body.classList.add('cardopen');
}

export function hideCard() {
  $('#card').hidden = true;
  document.body.classList.remove('cardopen');
}

export const videoBox = () => $('#card .video');
export const cardOpen = () => !$('#card').hidden;

// 향 이름 + '향'(이미 '향'으로 끝나면 그대로 — '비누향 향' 막기)
export const scentName = (s) => (!s ? '' : /향$/.test(s) ? s : `${s} 향`);

// 카드를 열면 그 시절 향 색이 화면 가장자리부터 번졌다가 사라짐(color: '#rrggbb')
let washTimer = null;
export function scentWash(color) {
  let el = $('#wash');
  if (!el) {
    el = document.createElement('div');
    el.id = 'wash';
    document.body.insertBefore(el, document.getElementById('hud'));
  }
  const m = /^#?([0-9a-f]{6})$/i.exec(color || '');
  const v = m ? parseInt(m[1], 16) : 0xd8c8a8;
  el.style.setProperty('--c', `${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255}`);
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  clearTimeout(washTimer);
  washTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

// ── 1000일 방: 내 불빛 켜기 ─────────────────────────────────────
export function lightPanel(show, { total } = {}) {
  $('#lightPanel').hidden = !show;
  document.body.classList.toggle('inroom', !!show);
  if (show) setStarCount(total);
}

export function setStarCount(total) {
  const el = $('#lightPanel .count');
  if (Number.isFinite(total) && total > 0) {
    el.textContent = `천장의 작은 빛은 다녀간 리마인이에요 · ${fmt(total)}명`;
    el.hidden = false;
  } else el.hidden = true;
}

// 서버가 번호를 못 준 까닭(why) → 사람이 읽는 말
export function noText(why) {
  if (why === 'limit') return '오늘은 이 와이파이에서 번호를 더 받을 수 없어요. 휴대폰 데이터로 다시 눌러 주세요.';
  if (why === 'nostart') return '정원에서부터 관람하면 불빛을 켤 수 있어요.';
  if (why === 'fast') return '전시를 조금 더 둘러본 뒤 눌러 주세요.';
  return '지금은 번호를 받을 수 없어요. 잠시 뒤 다시 눌러 주세요.';
}

// 불빛 준비 중(첫 연결 뒤 1분쯤): 버튼을 잠그고 차오르는 띠 + '둘러보세요'. frac 이 null 이면 다 참
let lightWaiting = false;
export function lightWait(frac) {
  const b = $('#lightBtn');
  if (frac == null) {
    if (!lightWaiting) return;
    lightWaiting = false;
    b.disabled = false;
    b.classList.remove('wait');
    lightMsg('');
    return;
  }
  if (!lightWaiting) {
    lightWaiting = true;
    b.disabled = true;
    b.classList.add('wait');
    lightMsg('천천히 둘러보세요. 곧 불빛을 켤 수 있어요.');
  }
  b.style.setProperty('--fill', `${Math.round(frac * 100)}%`);
}

export function lightLock(v) {
  const b = $('#lightBtn');
  b.disabled = v;
  b.setAttribute('aria-busy', v ? 'true' : 'false');
}

export function lightMsg(text) {
  const el = $('#lightPanel .msg');
  el.textContent = text || '';
  el.hidden = !text;
}

export function lightResult(n, again) {
  const el = $('#lightPanel .result');
  el.textContent = again ? `다시 오셨네요 · ${fmt(n)}번째 관람객` : `${fmt(n)}번째 관람객이에요`;
  el.hidden = false;
  $('#lightBtn').hidden = true;
  $('#saveBtn').hidden = false;
  $('#saveBtn').className = 'main';
  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) $('#copyBtn').hidden = false;
  lightMsg('');
}

// 서버가 안 될 때도 그림은 저장할 수 있게(불빛 없이)
export function showSave() {
  $('#saveBtn').hidden = false;
}

export function showShare(url) {
  $('#share img').src = url;
  $('#dlBtn').href = url;
  $('#share').hidden = false;
}

export function hideShare() {
  $('#share').hidden = true;
}
