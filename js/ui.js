// 화면 위 글과 버튼 — 들어오기 · 날짜 · 함께 걷는 수 · 시향지 카드 · 전망대 · 그림 창
import { dateOf } from './days.js';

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

export function build() {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div id="hud" hidden>
      <button id="snd" class="icon" type="button" aria-label="소리 끄기">${SPEAKER}</button>
      <div id="date"><b></b><span></span></div>
      <div id="together" hidden></div>
    </div>
    <div id="hint" hidden>누르고 있으면 걸어요</div>
    <div id="ctrl" hidden>
      <button id="autoBtn" type="button" aria-pressed="false">저절로 걷기</button>
      <button id="fastBtn" type="button" aria-pressed="false">빨리 가기</button>
    </div>
    <section id="card" hidden>
      <div class="strip">
        <p class="scent"></p>
        <p class="when"></p>
        <h2></h2>
        <p class="line"></p>
        <div class="video" hidden></div>
        <div class="row">
          <button id="vidBtn" class="ghost dark" type="button" hidden>영상 보기</button>
          <button id="goBtn" class="main dark" type="button">계속 걷기</button>
        </div>
      </div>
    </section>
    <section id="entry">
      <h1>리센느 1000일 산책</h1>
      <p class="lead">데뷔 첫날부터 오늘까지, 하루에 한 걸음씩 걸어요.</p>
      <p class="stats" hidden></p>
      <div class="btns"></div>
    </section>
    <section id="summit" hidden>
      <div class="head">
        <h2>1000일 전망대</h2>
        <p class="today" hidden></p>
        <p class="count" hidden></p>
      </div>
      <div class="foot">
        <p class="result" hidden></p>
        <p class="msg" hidden></p>
        <div class="btns">
          <button id="lightBtn" class="main" type="button">내 불빛 켜기</button>
          <button id="saveBtn" class="ghost" type="button">그림 저장</button>
          <button id="copyBtn" class="ghost" type="button" hidden>그림 복사</button>
          <button id="stayBtn" class="ghost" type="button" hidden>더 머물기</button>
        </div>
        <p class="next" hidden></p>
      </div>
    </section>
    <section id="share" hidden>
      <div class="box">
        <img alt="1000일 전망대 그림">
        <p>길게 눌러 저장하거나 아래 버튼을 눌러 주세요</p>
        <div class="btns">
          <a id="dlBtn" class="main" download="1000일산책.png">내려받기</a>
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
  // 걷는 사람이 없을 땐 '지금 0명'을 쓰지 않음
  const now = Number.isFinite(s.now) && s.now > 0 ? `지금 ${fmt(s.now)}명이 걷고 있어요 · ` : '';
  el.textContent = `${now}지금까지 ${fmt(s.total)}명이 전망대에 올랐어요`;
  el.hidden = false;
}

export function hideEntry() {
  $('#entry').hidden = true;
  $('#hud').hidden = false;
}

let shownDay = -1;
export function setDate(day) {
  const d = Math.floor(day);
  if (d === shownDay) return;
  shownDay = d;
  $('#date b').textContent = dateOf(d);
  $('#date span').textContent = `${fmt(d)}일째`;
}

// 전망대에선 '1000일 전망대' 제목과 겹쳐서 숨김
let atSummit = false;
export function setTogether(n) {
  const el = $('#together');
  if (atSummit) {
    el.hidden = true;
    return;
  }
  if (n >= 2) {
    el.textContent = `함께 걷는 리마인 ${fmt(n)}명`;
    el.hidden = false;
  } else el.hidden = true;
}

export function setSoundIcon(on) {
  const b = $('#snd');
  b.classList.toggle('off', !on);
  b.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기');
}

export function showHint(v) {
  $('#hint').hidden = !v;
}

export function showCtrl(v) {
  $('#ctrl').hidden = !v;
}

export function setToggle(id, v) {
  $(id).setAttribute('aria-pressed', v ? 'true' : 'false');
}

export function showCard({ scene, era, day }) {
  $('#card .scent').textContent = era ? (era.scent ? `${era.scent} · ${era.album}` : era.album) : '';
  $('#card .when').textContent = `${dateOf(day)} · ${fmt(day)}일째`;
  $('#card h2').textContent = scene.title;
  $('#card .line').textContent = scene.line;
  $('#vidBtn').hidden = !scene.yt;
  $('#card').hidden = false;
  showCtrl(false);
}

export function hideCard() {
  $('#card').hidden = true;
}

export function videoBox() {
  return $('#card .video');
}

export function cardOpen() {
  return !$('#card').hidden;
}

export function showSummit({ N, total, next }) {
  atSummit = true;
  $('#together').hidden = true;
  $('#summit').hidden = false;
  showCtrl(false);
  showHint(false);
  const today = $('#summit .today');
  today.hidden = N === 1000;
  today.textContent = `오늘은 데뷔 ${fmt(N)}일째예요`;
  setSummitCount(total);
  const nx = $('#summit .next');
  if (next) {
    nx.textContent = `다음 길 · ${next.title} ${isoToKo(next.date)}`;
    nx.hidden = false;
  }
}

export function setSummitCount(total) {
  const el = $('#summit .count');
  if (Number.isFinite(total) && total > 0) {
    el.textContent = `산 아래 불빛은 지금까지 여기 오른 리마인이에요 · ${fmt(total)}명`;
    el.hidden = false;
  } else if (Number.isFinite(total)) {
    el.textContent = '산 아래 불빛은 지금까지 여기 오른 리마인이에요';
    el.hidden = false;
  } else el.hidden = true;
}

// 서버가 번호를 못 준 까닭(why) → 사람이 읽는 말
export function noText(why) {
  if (why === 'limit') return '오늘은 이 와이파이에서 번호를 더 받을 수 없어요. 휴대폰 데이터로 다시 눌러 주세요.';
  if (why === 'nostart') return '입구에서부터 걸어 올라오면 번호를 받을 수 있어요.';
  if (why === 'fast') return '조금 더 천천히 걸어 올라와 주세요.';
  return '지금은 번호를 받을 수 없어요. 잠시 뒤 다시 눌러 주세요.';
}

export function lightLock(v) {
  const b = $('#lightBtn');
  b.disabled = v;
  b.setAttribute('aria-busy', v ? 'true' : 'false');
}

// 장면에서 멈출 때 그 시절 향이 화면 가장자리부터 번졌다가 사라짐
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
  void el.offsetWidth; // 다시 시작
  el.classList.add('on');
  clearTimeout(washTimer);
  washTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

export function summitMsg(text) {
  const el = $('#summit .msg');
  el.textContent = text || '';
  el.hidden = !text;
}

export function summitResult(n, again) {
  const el = $('#summit .result');
  el.textContent = again ? `다시 오셨네요 · ${fmt(n)}번째로 올랐던 리마인` : `1000일 전망대에 ${fmt(n)}번째로 올랐어요`;
  el.hidden = false;
  $('#lightBtn').hidden = true;
  $('#saveBtn').className = 'main';
  $('#stayBtn').hidden = false;
  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) $('#copyBtn').hidden = false;
  summitMsg('');
}

export function summitPanel(v) {
  $('#summit .foot').hidden = !v;
}

// 전망대에서 내 불빛 위에 작은 글자(x, y = 화면 좌표, null 이면 숨김)
export function mineTag(x, y) {
  let el = $('#mineTag');
  if (!el) {
    el = document.createElement('div');
    el.id = 'mineTag';
    el.textContent = '내 불빛';
    document.getElementById('labels').appendChild(el);
  }
  if (x == null) {
    el.style.display = 'none';
    return;
  }
  el.style.display = 'block';
  el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -150%)`;
}

export function showShare(url) {
  $('#share img').src = url;
  $('#dlBtn').href = url;
  $('#share').hidden = false;
}

export function hideShare() {
  $('#share').hidden = true;
}
