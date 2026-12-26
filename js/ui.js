const i=t=>document.querySelector(t),a=t=>Number(t).toLocaleString("ko-KR"),$=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
  <path class="w" d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path class="x" d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;function E(){document.body.insertAdjacentHTML("beforeend",`<div id="hud" hidden>
      <button id="snd" class="icon" type="button" aria-label="소리 끄기">${$}</button>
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
    <button id="nearMore" class="ghost" type="button" hidden>소개 보기</button>
    <section id="card" hidden>
      <div class="strip">
        <p class="tag"></p>
        <p class="when"></p>
        <h2></h2>
        <p class="line"></p>
        <div class="pwrap"><img class="photo" alt="" hidden><button class="pnav prev" type="button" aria-label="이 벽의 앞 사진" hidden>‹</button><button class="pnav next" type="button" aria-label="이 벽의 다음 사진" hidden>›</button><p class="pcount" hidden></p></div>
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
      <p class="load-t" hidden>전시실을 준비하고 있어요</p>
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
    </section>`)}function M(t){const n=i("#entry .btns");n.innerHTML="",t.forEach(({label:e,main:o,onClick:l})=>{const s=document.createElement("button");s.type="button",s.className=o?"main":"ghost",s.textContent=e,s.addEventListener("click",l),n.appendChild(s)})}function A(t){const n=i("#entry .stats");if(!t||!Number.isFinite(t.total)||t.total<=0){n.hidden=!0;return}const e=Number.isFinite(t.now)&&t.now>0?`지금 ${a(t.now)}명이 관람하고 있어요 · `:"";n.textContent=`${e}지금까지 ${a(t.total)}명이 다녀갔어요`,n.hidden=!1}function C(t){const n=i("#entry .load");n.hidden=i("#entry .load-t").hidden=t==null,t!=null&&(n.firstElementChild.style.width=`${Math.round(Math.min(1,Math.max(.04,t))*100)}%`)}function T(){C(null),i("#entry .btns").innerHTML="";const t=i("#entry .lead");t.textContent="이 기기에서는 3D 박물관을 열 수 없어요. 다른 휴대폰이나 컴퓨터의 최신 브라우저로 열어 주세요."}function N(){i("#entry").hidden=!0,i("#hud").hidden=!1,i("#joy").hidden=!1,i("#emotes").hidden=!1}let g=null;function S(t,n=2600){const e=i("#place");t&&(e.firstElementChild.textContent=t,e.classList.remove("on"),e.offsetWidth,e.classList.add("on"),clearTimeout(g),g=setTimeout(()=>e.classList.remove("on"),n))}const P=()=>i("#place").classList.contains("on");let r=null;function x(){const t=i("#rooms");if(!t||!r)return;const n=r.list.map(e=>e.me?`<li class="me"><span>${e.name}</span><b>${a(e.n)}명</b><em>여기</em></li>`:`<li><button type="button" data-room="${e.i}"${e.full?" disabled":""}><span>${e.name}</span><b>${a(e.n)}명</b><em>${e.full?"가득":"이동"}</em></button></li>`).join("");t.innerHTML=`<p>지금 전체 <b>${a(r.total)}명</b> 관람 중</p><ul>${n}</ul>`}function u(){const t=i("#rooms");t&&(t.hidden=!0);const n=i("#people");n&&n.setAttribute("aria-expanded","false")}function R(t,n=null,e=null){const o=i("#people");if(o){if(!Number.isFinite(t)||t<1){o.hidden=!0,r=null,u();return}o.textContent=n?`${n} · ${a(Math.round(t))}명`:`지금 ${a(Math.round(t))}명 관람 중`,o.hidden=!1,r=e&&e.list&&e.list.length>=2?e:null,o.classList.toggle("more",!!r),r?i("#rooms").hidden||x():u()}}function W(t=null){const n=i("#people");if(!n||i("#rooms"))return;const e=document.createElement("div");e.id="rooms",e.hidden=!0,n.after(e),e.addEventListener("click",o=>{const l=o.target.closest&&o.target.closest("button[data-room]");!l||l.disabled||(u(),typeof t=="function"&&t(Number(l.dataset.room)))}),n.setAttribute("aria-expanded","false"),n.addEventListener("click",o=>{r&&(o.stopPropagation(),e.hidden?(k(""),x(),e.hidden=!1,n.setAttribute("aria-expanded","true")):u())}),document.addEventListener("pointerdown",o=>{!e.hidden&&!e.contains(o.target)&&o.target!==n&&u()})}function j(t){const n=i("#snd");n.classList.toggle("off",!t),n.setAttribute("aria-label",t?"소리 끄기":"소리 켜기")}let y=null;function k(t,n=4500){const e=i("#hint"),o=document.createElement("span");o.textContent=t||"",e.replaceChildren(o),e.hidden=!t,clearTimeout(y),t&&n>0&&(y=setTimeout(()=>e.hidden=!0,n))}const H=()=>!i("#hint").hidden;function F(t){i("#sitBtn").textContent=t?"일어서기":"앉기",i("#sitBtn").dataset.k=t?"3":"1"}function I(t,n=!1){const e=i("#near");if(!t){e.hidden=!0;return}const o=n?t:`보기 · ${t}`;e.textContent!==o&&(e.textContent=o),e.hidden=!1}let d=null,w=!1;function D(t,n=null){const e=t||{};i("#card .tag").textContent=e.tag||"",i("#card .tag").hidden=!e.tag,i("#card .when").textContent=e.when||"",i("#card .when").hidden=!e.when,i("#card h2").textContent=e.title||"",i("#card h2").hidden=!e.title;const o=i("#card .line"),l=Array.isArray(e.lines)&&e.lines.length?e.lines:null;o.textContent=l?l.join(`
`):e.line||"",o.classList.toggle("lines",!!l),o.hidden=!o.textContent;const s=i("#card .photo");e.img&&e.img.src?(s.src=e.img.src,s.alt=e.img.alt||e.title||"리센느 사진",s.hidden=!1):(s.removeAttribute("src"),s.hidden=!0),d=n&&n.n>1?n:null;const b=!!d&&!(e.img&&e.img.src);i("#card .pwrap").classList.toggle("textnav",b),i("#card .pwrap").classList.toggle("same",!!d&&!!d.same&&!b);const h=b?"판":d&&d.same?"1위":"";i("#card .pnav.prev").setAttribute("aria-label",h?`앞 ${h}`:"이 벽의 앞 사진"),i("#card .pnav.next").setAttribute("aria-label",h?`다음 ${h}`:"이 벽의 다음 사진");const m=i("#card .pwrap");d&&d.top&&e.img&&e.img.src?o.before(m):o.after(m),w||(w=!0,i("#card .pnav.prev").addEventListener("click",()=>d&&d.go(-1)),i("#card .pnav.next").addEventListener("click",()=>d&&d.go(1)),window.addEventListener("keydown",c=>{!d||i("#card").hidden||c.key!=="ArrowLeft"&&c.key!=="ArrowRight"||(c.preventDefault(),d.go(c.key==="ArrowRight"?1:-1))}));for(const c of[i("#card .pnav.prev"),i("#card .pnav.next"),i("#card .pcount")])c.hidden=!d;d&&(i("#card .pcount").textContent=`${d.i+1} / ${d.n}`);const v=i("#card .credit");v.textContent=e.credit||"",v.hidden=!e.credit,i("#vidBtn").hidden=!e.yt,i("#card").hidden=!1,i("#near").hidden=!0,document.body.classList.add("cardopen")}function K(){i("#card").hidden=!0,document.body.classList.remove("cardopen")}const q=()=>i("#card .video"),z=()=>!i("#card").hidden,G=t=>t?/향$/.test(t)?t:`${t} 향`:"";let L=null;function O(t){let n=i("#wash");n||(n=document.createElement("div"),n.id="wash",document.body.insertBefore(n,document.getElementById("hud")));const e=/^#?([0-9a-f]{6})$/i.exec(t||""),o=e?parseInt(e[1],16):14207144;n.style.setProperty("--c",`${o>>16&255}, ${o>>8&255}, ${o&255}`),n.classList.remove("on"),n.offsetWidth,n.classList.add("on"),clearTimeout(L),L=setTimeout(()=>n.classList.remove("on"),2600)}function J(t,{total:n}={}){i("#lightPanel").hidden=!t,document.body.classList.toggle("inroom",!!t),t&&B(n)}function B(t){const n=i("#lightPanel .count");Number.isFinite(t)&&t>0?(n.textContent=`천장의 작은 빛은 다녀간 리마인이에요 · ${a(t)}명`,n.hidden=!1):n.hidden=!0}function Q(t){return t==="limit"?"오늘은 이 와이파이에서 번호를 더 받을 수 없어요. 휴대폰 데이터로 다시 눌러 주세요.":t==="nostart"?"정원에서부터 관람하면 불빛을 켤 수 있어요.":t==="fast"?"전시를 조금 더 둘러본 뒤 눌러 주세요.":"지금은 번호를 받을 수 없어요. 잠시 뒤 다시 눌러 주세요."}let p=!1;function U(t){const n=i("#lightBtn");if(t==null){if(!p)return;p=!1,n.disabled=!1,n.classList.remove("wait"),f("");return}p||(p=!0,n.disabled=!0,n.classList.add("wait"),f("천천히 둘러보세요. 곧 불빛을 켤 수 있어요.")),n.style.setProperty("--fill",`${Math.round(t*100)}%`)}function V(t){const n=i("#lightBtn");n.disabled=t,n.setAttribute("aria-busy",t?"true":"false")}function f(t){const n=i("#lightPanel .msg");n.textContent=t||"",n.hidden=!t}function X(t,n){const e=i("#lightPanel .result");e.textContent=n?`다시 오셨네요 · ${a(t)}번째 관람객`:`${a(t)}번째 관람객이에요`,e.hidden=!1,i("#lightBtn").hidden=!0,i("#saveBtn").hidden=!1,i("#saveBtn").className="main",window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write&&(i("#copyBtn").hidden=!1),f("")}function Y(){i("#saveBtn").hidden=!1}function Z(t){i("#share img").src=t,i("#dlBtn").href=t,i("#share").hidden=!1}function _(){i("#share").hidden=!0}export{W as bindRooms,E as build,z as cardOpen,M as entryButtons,C as entryLoading,A as entryStats,K as hideCard,N as hideEntry,_ as hideShare,k as hint,H as hintShown,V as lightLock,f as lightMsg,J as lightPanel,X as lightResult,U as lightWait,I as nearButton,Q as noText,T as noWebGL,S as placeName,P as placeShown,G as scentName,O as scentWash,R as setPeople,F as setSitting,j as setSoundIcon,B as setStarCount,D as showCard,Y as showSave,Z as showShare,q as videoBox};
