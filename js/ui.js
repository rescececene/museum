// 화면 위 글과 버튼 — 들어오기 · 방 이름 · 함께 관람 수 · 조이스틱 · 행동 · 액자 보기 · 시향지 카드 · 1000일 홀 · 그림 창
import { dateOf } from './days.js';
import { ROOM_NAME } from './plan.js';
import { fmtViews } from './boards.js';

const $ = (sel) => document.querySelector(sel);
const fmt = (n) => Number(n).toLocaleString('ko-KR');
const isoToKo = (iso) => {
  const [y, m, d] = iso.split('.').map(Number);
  return `${y}. ${m}. ${d}.`;
};

const SPEAKER = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
  <path class="w" d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path class="x" d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;

export { ROOM_NAME };

export function build() {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div id="hud" hidden>
      <button id="snd" class="icon" type="button" aria-label="소리 끄기">${SPEAKER}</button>
      <div id="date"><b></b><span></span></div>
      <div id="together" hidden></div>
    </div>
    <div id="hint" hidden></div>
    <div id="joy" hidden><div class="knob"></div></div>
    <div id="emotes" hidden>
      <button type="button" data-k="0">인사</button>
      <button type="button" data-k="1" id="sitBtn">앉기</button>
      <button type="button" data-k="2">박수</button>
    </div>
    <button id="near" class="main" type="button" hidden></button>
    <section id="card" hidden>
      <div class="strip">
        <p class="scent"></p>
        <p class="when"></p>
        <h2></h2>
        <p class="line"></p>
        <img class="photo" alt="" hidden>
        <p class="credit" hidden></p>
        <div class="nav" hidden><button id="prevBtn" class="ghost dark" type="button">이전</button><span class="pos"></span><button id="nextBtn" class="ghost dark" type="button">다음</button></div>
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
      <p class="stats" hidden></p>
      <div class="btns"></div>
    </section>
    <section id="summit" hidden>
      <div class="head">
        <h2>1000일 홀</h2>
        <p class="count" hidden></p>
      </div>
      <div class="foot">
        <p class="result" hidden></p>
        <p class="msg" hidden></p>
        <div class="btns">
          <button id="lightBtn" class="main" type="button">내 불빛 켜기</button>
          <button id="saveBtn" class="ghost" type="button">그림 저장</button>
          <button id="copyBtn" class="ghost" type="button" hidden>그림 복사</button>
        </div>
        <p class="next" hidden></p>
      </div>
    </section>
    <section id="share" hidden>
      <div class="box">
        <img alt="1000일 홀 그림">
        <p>길게 눌러 저장하거나 아래 버튼을 눌러 주세요</p>
        <div class="btns">
          <a id="dlBtn" class="main" download="리센느향기박물관.png">내려받기</a>
          <button id="shareClose" class="ghost" type="button">닫기</button>
        </div>
      </div>
    </section>`,
  );
}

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

export function hideEntry() {
  $('#entry').hidden = true;
  $('#hud').hidden = false;
  $('#joy').hidden = false;
  $('#emotes').hidden = false;
}

let shownRoom = '';
export function setRoom(room, today) {
  if (room === shownRoom || !room) return;
  shownRoom = room;
  $('#date b').textContent = ROOM_NAME[room] || '';
  $('#date span').textContent = `${dateOf(today)} · 데뷔 ${fmt(today)}일째`;
}

export function setTogether(n) {
  const el = $('#together');
  if (n >= 2) {
    el.textContent = `함께 관람 중 ${fmt(n)}명`;
    el.hidden = false;
  } else el.hidden = true;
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

function cardBase({ scent, when, title, line }) {
  $('#card .scent').textContent = scent || '';
  $('#card .when').textContent = when || '';
  $('#card .when').hidden = !when;
  $('#card h2').textContent = title || '';
  $('#card .line').textContent = line || '';
  $('#card .line').hidden = !line;
  $('#card .photo').hidden = true;
  $('#card .credit').hidden = true;
  $('#card .nav').hidden = true;
  $('#card .line').classList.remove('lines');
  $('#vidBtn').hidden = true;
  $('#card').hidden = false;
  $('#near').hidden = true;
  document.body.classList.add('cardopen');
}

export function showCard({ scene, era, day }) {
  cardBase({
    scent: era ? (era.scent ? `${era.scent} · ${era.album}` : era.album) : '',
    when: `${dateOf(day)} · ${fmt(day)}일째`,
    title: scene.title,
    line: scene.line,
  });
  $('#vidBtn').hidden = !scene.yt;
}

// nav: 사진관에서 { i, n } — 이전 · 다음으로 넘겨 봄
export function showPhoto(p, nav) {
  cardBase({ scent: '', when: p.caption || '', title: '', line: '' });
  if (nav) {
    $('#card .nav').hidden = false;
    $('#card .nav .pos').textContent = `${nav.i + 1} / ${nav.n}`;
  }
  $('#card h2').hidden = true;
  const img = $('#card .photo');
  img.src = p.src;
  img.alt = p.caption || '리센느 사진';
  img.hidden = false;
  const cr = $('#card .credit');
  cr.textContent = p.credit || '';
  cr.hidden = !p.credit;
}

// 안원잘부관 영상: 제목 · 날짜 · 조회수(받은 날 기준) + [영상 보기]
export function showVideo(v, fetched) {
  cardBase({ scent: '안원잘부', when: `${v.date} · 조회수 ${fmtViews(v.views)} 회${fetched ? ` · ${fetched} 기준` : ''}`, title: v.title, line: '' });
  $('#vidBtn').hidden = false;
}

// 글판: 제목 · 작은 글 · 줄마다 한 줄씩
export function showBoard(bt) {
  cardBase({ scent: '', when: bt.sub || '', title: bt.title, line: (bt.lines || []).join('\n') });
  $('#card .line').classList.add('lines');
}

export function showBottle(era, titles) {
  cardBase({ scent: era.album, when: '', title: era.scent || era.album, line: titles.join(' · ') });
}

export function hideCard() {
  $('#card').hidden = true;
  $('#card h2').hidden = false;
  document.body.classList.remove('cardopen');
}

export function videoBox() {
  return $('#card .video');
}

export function cardOpen() {
  return !$('#card').hidden;
}

// 1000일 홀: 들어오면 위에 제목 · 별 수, 아래에 불빛 버튼
export function hallPanel(show, { total, next } = {}) {
  $('#summit').hidden = !show;
  document.body.classList.toggle('inhall', !!show);
  if (!show) return;
  setHallCount(total);
  const nx = $('#summit .next');
  if (next) {
    nx.textContent = `다음 장면 · ${next.title} ${isoToKo(next.date)}`;
    nx.hidden = false;
  }
}

export function setHallCount(total) {
  const el = $('#summit .count');
  if (Number.isFinite(total) && total > 0) {
    el.textContent = `천장의 별은 지금까지 다녀간 리마인이에요 · ${fmt(total)}명`;
    el.hidden = false;
  } else if (Number.isFinite(total)) {
    el.textContent = '천장의 별은 지금까지 다녀간 리마인이에요';
    el.hidden = false;
  } else el.hidden = true;
}

// 향 이름 + '향'(이미 '향'으로 끝나면 그대로 — '비누향 향' 막기)
export const scentName = (s) => (!s ? '' : /향$/.test(s) ? s : `${s} 향`);

// 서버가 번호를 못 준 까닭(why) → 사람이 읽는 말
export function noText(why) {
  if (why === 'limit') return '오늘은 이 와이파이에서 번호를 더 받을 수 없어요. 휴대폰 데이터로 다시 눌러 주세요.';
  if (why === 'nostart') return '로비에서부터 관람하면 불빛을 켤 수 있어요.';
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
    summitMsg('');
    return;
  }
  if (!lightWaiting) {
    lightWaiting = true;
    b.disabled = true;
    b.classList.add('wait');
    summitMsg('천천히 둘러보세요. 곧 불빛을 켤 수 있어요.');
  }
  b.style.setProperty('--fill', `${Math.round(frac * 100)}%`);
}

export function lightLock(v) {
  const b = $('#lightBtn');
  b.disabled = v;
  b.setAttribute('aria-busy', v ? 'true' : 'false');
}

export function summitMsg(text) {
  const el = $('#summit .msg');
  el.textContent = text || '';
  el.hidden = !text;
}

export function summitResult(n, again) {
  const el = $('#summit .result');
  el.textContent = again ? `다시 오셨네요 · ${fmt(n)}번째 관람객` : `${fmt(n)}번째 관람객이에요`;
  el.hidden = false;
  $('#lightBtn').hidden = true;
  $('#saveBtn').className = 'main';
  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) $('#copyBtn').hidden = false;
  summitMsg('');
}

// 장면에서 그 시절 향이 화면 가장자리부터 번졌다가 사라짐
let washTimer = null;
export function scentWash(look) {
  let el = $('#wash');
  if (!el) {
    el = document.createElement('div');
    el.id = 'wash';
    document.body.insertBefore(el, document.getElementById('labels'));
  }
  el.dataset.look = look || 'forest';
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  clearTimeout(washTimer);
  washTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

export function showShare(url) {
  $('#share img').src = url;
  $('#dlBtn').href = url;
  $('#share').hidden = false;
}

export function hideShare() {
  $('#share').hidden = true;
}
