const n=t=>document.querySelector(t),s=t=>Number(t).toLocaleString("ko-KR"),m=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
  <path class="w" d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path class="x" d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;function x(){document.body.insertAdjacentHTML("beforeend",`<div id="hud" hidden>
      <button id="snd" class="icon" type="button" aria-label="소리 끄기">${m}</button>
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
    </section>`)}function y(t){const e=n("#entry .btns");e.innerHTML="",t.forEach(({label:i,main:o,onClick:d})=>{const a=document.createElement("button");a.type="button",a.className=o?"main":"ghost",a.textContent=i,a.addEventListener("click",d),e.appendChild(a)})}function C(t){const e=n("#entry .stats");if(!t||!Number.isFinite(t.total)||t.total<=0){e.hidden=!0;return}const i=Number.isFinite(t.now)&&t.now>0?`지금 ${s(t.now)}명이 관람하고 있어요 · `:"";e.textContent=`${i}지금까지 ${s(t.total)}명이 다녀갔어요`,e.hidden=!1}function g(t){const e=n("#entry .load");e.hidden=t==null,t!=null&&(e.firstElementChild.style.width=`${Math.round(Math.min(1,Math.max(.04,t))*100)}%`)}function $(){g(null),n("#entry .btns").innerHTML="";const t=n("#entry .lead");t.textContent="이 기기에서는 3D 박물관을 열 수 없어요. 다른 휴대폰이나 컴퓨터의 최신 브라우저로 열어 주세요."}function w(){n("#entry").hidden=!0,n("#hud").hidden=!1,n("#joy").hidden=!1,n("#emotes").hidden=!1}let h=null;function L(t,e=2600){const i=n("#place");t&&(i.firstElementChild.textContent=t,i.classList.remove("on"),i.offsetWidth,i.classList.add("on"),clearTimeout(h),h=setTimeout(()=>i.classList.remove("on"),e))}const B=()=>n("#place").classList.contains("on");let l=null;function p(){const t=n("#rooms");if(!t||!l)return;const e=l.list.map(i=>i.me?`<li class="me"><span>${i.name}</span><b>${s(i.n)}명</b><em>여기</em></li>`:`<li><button type="button" data-room="${i.i}"${i.full?" disabled":""}><span>${i.name}</span><b>${s(i.n)}명</b><em>${i.full?"가득":"이동"}</em></button></li>`).join("");t.innerHTML=`<p>지금 전체 <b>${s(l.total)}명</b> 관람 중</p><ul>${e}</ul>`}function r(){const t=n("#rooms");t&&(t.hidden=!0);const e=n("#people");e&&e.setAttribute("aria-expanded","false")}function k(t,e=null,i=null){const o=n("#people");if(o){if(!Number.isFinite(t)||t<1){o.hidden=!0,l=null,r();return}o.textContent=e?`${e} · ${s(Math.round(t))}명`:`지금 ${s(Math.round(t))}명 관람 중`,o.hidden=!1,l=i&&i.list&&i.list.length>=2?i:null,o.classList.toggle("more",!!l),l?n("#rooms").hidden||p():r()}}function M(t=null){const e=n("#people");if(!e||n("#rooms"))return;const i=document.createElement("div");i.id="rooms",i.hidden=!0,e.after(i),i.addEventListener("click",o=>{const d=o.target.closest&&o.target.closest("button[data-room]");!d||d.disabled||(r(),typeof t=="function"&&t(Number(d.dataset.room)))}),e.setAttribute("aria-expanded","false"),e.addEventListener("click",o=>{l&&(o.stopPropagation(),i.hidden?(p(),i.hidden=!1,e.setAttribute("aria-expanded","true")):r())}),document.addEventListener("pointerdown",o=>{!i.hidden&&!i.contains(o.target)&&o.target!==e&&r()})}function E(t){const e=n("#snd");e.classList.toggle("off",!t),e.setAttribute("aria-label",t?"소리 끄기":"소리 켜기")}let f=null;function T(t,e=4500){const i=n("#hint");i.textContent=t,i.hidden=!t,clearTimeout(f),t&&(f=setTimeout(()=>i.hidden=!0,e))}function P(t){n("#sitBtn").textContent=t?"일어서기":"앉기",n("#sitBtn").dataset.k=t?"3":"1"}function S(t,e=!1){const i=n("#near");if(!t){i.hidden=!0;return}const o=e?t:`보기 · ${t}`;i.textContent!==o&&(i.textContent=o),i.hidden=!1}function A(t){const e=t||{};n("#card .tag").textContent=e.tag||"",n("#card .tag").hidden=!e.tag,n("#card .when").textContent=e.when||"",n("#card .when").hidden=!e.when,n("#card h2").textContent=e.title||"",n("#card h2").hidden=!e.title;const i=n("#card .line"),o=Array.isArray(e.lines)&&e.lines.length?e.lines:null;i.textContent=o?o.join(`
`):e.line||"",i.classList.toggle("lines",!!o),i.hidden=!i.textContent;const d=n("#card .photo");e.img&&e.img.src?(d.src=e.img.src,d.alt=e.img.alt||e.title||"리센느 사진",d.hidden=!1):(d.removeAttribute("src"),d.hidden=!0);const a=n("#card .credit");a.textContent=e.credit||"",a.hidden=!e.credit,n("#vidBtn").hidden=!e.yt,n("#card").hidden=!1,n("#near").hidden=!0,document.body.classList.add("cardopen")}function N(){n("#card").hidden=!0,document.body.classList.remove("cardopen")}const R=()=>n("#card .video"),W=()=>!n("#card").hidden,j=t=>t?/향$/.test(t)?t:`${t} 향`:"";let b=null;function H(t){let e=n("#wash");e||(e=document.createElement("div"),e.id="wash",document.body.insertBefore(e,document.getElementById("hud")));const i=/^#?([0-9a-f]{6})$/i.exec(t||""),o=i?parseInt(i[1],16):14207144;e.style.setProperty("--c",`${o>>16&255}, ${o>>8&255}, ${o&255}`),e.classList.remove("on"),e.offsetWidth,e.classList.add("on"),clearTimeout(b),b=setTimeout(()=>e.classList.remove("on"),2600)}function F(t,{total:e}={}){n("#lightPanel").hidden=!t,document.body.classList.toggle("inroom",!!t),t&&v(e)}function v(t){const e=n("#lightPanel .count");Number.isFinite(t)&&t>0?(e.textContent=`천장의 작은 빛은 다녀간 리마인이에요 · ${s(t)}명`,e.hidden=!1):e.hidden=!0}function I(t){return t==="limit"?"오늘은 이 와이파이에서 번호를 더 받을 수 없어요. 휴대폰 데이터로 다시 눌러 주세요.":t==="nostart"?"정원에서부터 관람하면 불빛을 켤 수 있어요.":t==="fast"?"전시를 조금 더 둘러본 뒤 눌러 주세요.":"지금은 번호를 받을 수 없어요. 잠시 뒤 다시 눌러 주세요."}let c=!1;function D(t){const e=n("#lightBtn");if(t==null){if(!c)return;c=!1,e.disabled=!1,e.classList.remove("wait"),u("");return}c||(c=!0,e.disabled=!0,e.classList.add("wait"),u("천천히 둘러보세요. 곧 불빛을 켤 수 있어요.")),e.style.setProperty("--fill",`${Math.round(t*100)}%`)}function K(t){const e=n("#lightBtn");e.disabled=t,e.setAttribute("aria-busy",t?"true":"false")}function u(t){const e=n("#lightPanel .msg");e.textContent=t||"",e.hidden=!t}function q(t,e){const i=n("#lightPanel .result");i.textContent=e?`다시 오셨네요 · ${s(t)}번째 관람객`:`${s(t)}번째 관람객이에요`,i.hidden=!1,n("#lightBtn").hidden=!0,n("#saveBtn").hidden=!1,n("#saveBtn").className="main",window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write&&(n("#copyBtn").hidden=!1),u("")}function z(){n("#saveBtn").hidden=!1}function G(t){n("#share img").src=t,n("#dlBtn").href=t,n("#share").hidden=!1}function O(){n("#share").hidden=!0}export{M as bindRooms,x as build,W as cardOpen,y as entryButtons,g as entryLoading,C as entryStats,N as hideCard,w as hideEntry,O as hideShare,T as hint,K as lightLock,u as lightMsg,F as lightPanel,q as lightResult,D as lightWait,S as nearButton,I as noText,$ as noWebGL,L as placeName,B as placeShown,j as scentName,H as scentWash,k as setPeople,P as setSitting,E as setSoundIcon,v as setStarCount,A as showCard,z as showSave,G as showShare,R as videoBox};
