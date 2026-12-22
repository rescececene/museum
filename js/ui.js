const n=t=>document.querySelector(t),a=t=>Number(t).toLocaleString("ko-KR"),p=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
  <path class="w" d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path class="x" d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;function m(){document.body.insertAdjacentHTML("beforeend",`<div id="hud" hidden>
      <button id="snd" class="icon" type="button" aria-label="소리 끄기">${p}</button>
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
    </section>`)}function v(t){const e=n("#entry .btns");e.innerHTML="",t.forEach(({label:i,main:o,onClick:s})=>{const d=document.createElement("button");d.type="button",d.className=o?"main":"ghost",d.textContent=i,d.addEventListener("click",s),e.appendChild(d)})}function g(t){const e=n("#entry .stats");if(!t||!Number.isFinite(t.total)||t.total<=0){e.hidden=!0;return}const i=Number.isFinite(t.now)&&t.now>0?`지금 ${a(t.now)}명이 관람하고 있어요 · `:"";e.textContent=`${i}지금까지 ${a(t.total)}명이 다녀갔어요`,e.hidden=!1}function f(t){const e=n("#entry .load");e.hidden=t==null,t!=null&&(e.firstElementChild.style.width=`${Math.round(Math.min(1,Math.max(.04,t))*100)}%`)}function x(){f(null),n("#entry .btns").innerHTML="";const t=n("#entry .lead");t.textContent="이 기기에서는 3D 박물관을 열 수 없어요. 다른 휴대폰이나 컴퓨터의 최신 브라우저로 열어 주세요."}function y(){n("#entry").hidden=!0,n("#hud").hidden=!1,n("#joy").hidden=!1,n("#emotes").hidden=!1}let c=null;function C(t,e=2600){const i=n("#place");t&&(i.firstElementChild.textContent=t,i.classList.remove("on"),i.offsetWidth,i.classList.add("on"),clearTimeout(c),c=setTimeout(()=>i.classList.remove("on"),e))}const w=()=>n("#place").classList.contains("on");function B(t,e=null){const i=n("#people");if(i){if(!Number.isFinite(t)||t<1){i.hidden=!0;return}i.textContent=e?`${e} · ${a(Math.round(t))}명`:`지금 ${a(Math.round(t))}명 관람 중`,i.hidden=!1}}function L(t){const e=n("#snd");e.classList.toggle("off",!t),e.setAttribute("aria-label",t?"소리 끄기":"소리 켜기")}let u=null;function $(t,e=4500){const i=n("#hint");i.textContent=t,i.hidden=!t,clearTimeout(u),t&&(u=setTimeout(()=>i.hidden=!0,e))}function k(t){n("#sitBtn").textContent=t?"일어서기":"앉기",n("#sitBtn").dataset.k=t?"3":"1"}function M(t,e=!1){const i=n("#near");if(!t){i.hidden=!0;return}const o=e?t:`보기 · ${t}`;i.textContent!==o&&(i.textContent=o),i.hidden=!1}function T(t){const e=t||{};n("#card .tag").textContent=e.tag||"",n("#card .tag").hidden=!e.tag,n("#card .when").textContent=e.when||"",n("#card .when").hidden=!e.when,n("#card h2").textContent=e.title||"",n("#card h2").hidden=!e.title;const i=n("#card .line"),o=Array.isArray(e.lines)&&e.lines.length?e.lines:null;i.textContent=o?o.join(`
`):e.line||"",i.classList.toggle("lines",!!o),i.hidden=!i.textContent;const s=n("#card .photo");e.img&&e.img.src?(s.src=e.img.src,s.alt=e.img.alt||e.title||"리센느 사진",s.hidden=!1):(s.removeAttribute("src"),s.hidden=!0);const d=n("#card .credit");d.textContent=e.credit||"",d.hidden=!e.credit,n("#vidBtn").hidden=!e.yt,n("#card").hidden=!1,n("#near").hidden=!0,document.body.classList.add("cardopen")}function S(){n("#card").hidden=!0,document.body.classList.remove("cardopen")}const E=()=>n("#card .video"),P=()=>!n("#card").hidden,N=t=>t?/향$/.test(t)?t:`${t} 향`:"";let h=null;function A(t){let e=n("#wash");e||(e=document.createElement("div"),e.id="wash",document.body.insertBefore(e,document.getElementById("hud")));const i=/^#?([0-9a-f]{6})$/i.exec(t||""),o=i?parseInt(i[1],16):14207144;e.style.setProperty("--c",`${o>>16&255}, ${o>>8&255}, ${o&255}`),e.classList.remove("on"),e.offsetWidth,e.classList.add("on"),clearTimeout(h),h=setTimeout(()=>e.classList.remove("on"),2600)}function W(t,{total:e}={}){n("#lightPanel").hidden=!t,document.body.classList.toggle("inroom",!!t),t&&b(e)}function b(t){const e=n("#lightPanel .count");Number.isFinite(t)&&t>0?(e.textContent=`천장의 작은 빛은 다녀간 리마인이에요 · ${a(t)}명`,e.hidden=!1):e.hidden=!0}function j(t){return t==="limit"?"오늘은 이 와이파이에서 번호를 더 받을 수 없어요. 휴대폰 데이터로 다시 눌러 주세요.":t==="nostart"?"정원에서부터 관람하면 불빛을 켤 수 있어요.":t==="fast"?"전시를 조금 더 둘러본 뒤 눌러 주세요.":"지금은 번호를 받을 수 없어요. 잠시 뒤 다시 눌러 주세요."}let l=!1;function F(t){const e=n("#lightBtn");if(t==null){if(!l)return;l=!1,e.disabled=!1,e.classList.remove("wait"),r("");return}l||(l=!0,e.disabled=!0,e.classList.add("wait"),r("천천히 둘러보세요. 곧 불빛을 켤 수 있어요.")),e.style.setProperty("--fill",`${Math.round(t*100)}%`)}function H(t){const e=n("#lightBtn");e.disabled=t,e.setAttribute("aria-busy",t?"true":"false")}function r(t){const e=n("#lightPanel .msg");e.textContent=t||"",e.hidden=!t}function I(t,e){const i=n("#lightPanel .result");i.textContent=e?`다시 오셨네요 · ${a(t)}번째 관람객`:`${a(t)}번째 관람객이에요`,i.hidden=!1,n("#lightBtn").hidden=!0,n("#saveBtn").hidden=!1,n("#saveBtn").className="main",window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write&&(n("#copyBtn").hidden=!1),r("")}function R(){n("#saveBtn").hidden=!1}function K(t){n("#share img").src=t,n("#dlBtn").href=t,n("#share").hidden=!1}function q(){n("#share").hidden=!0}export{m as build,P as cardOpen,v as entryButtons,f as entryLoading,g as entryStats,S as hideCard,y as hideEntry,q as hideShare,$ as hint,H as lightLock,r as lightMsg,W as lightPanel,I as lightResult,F as lightWait,M as nearButton,j as noText,x as noWebGL,C as placeName,w as placeShown,N as scentName,A as scentWash,B as setPeople,k as setSitting,L as setSoundIcon,b as setStarCount,T as showCard,R as showSave,K as showShare,E as videoBox};
