const i=t=>document.querySelector(t),a=t=>Number(t).toLocaleString("ko-KR"),k=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
  <path class="w" d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path class="x" d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;function T(){document.body.insertAdjacentHTML("beforeend",`<div id="hud" hidden>
      <button id="snd" class="icon" type="button" aria-label="소리 끄기">${k}</button>
      <div id="went" hidden>지나온 거리 <b></b></div>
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
    </section>`)}function S(t){const e=i("#entry .btns");e.innerHTML="",t.forEach(({label:n,main:o,onClick:l})=>{const s=document.createElement("button");s.type="button",s.className=o?"main":"ghost",s.textContent=n,s.addEventListener("click",l),e.appendChild(s)})}function N(t){const e=i("#entry .stats");if(!t||!Number.isFinite(t.total)||t.total<=0){e.hidden=!0;return}const n=Number.isFinite(t.now)&&t.now>0?`지금 ${a(t.now)}명이 관람하고 있어요 · `:"";e.textContent=`${n}지금까지 ${a(t.total)}명이 다녀갔어요`,e.hidden=!1}function B(t){const e=i("#entry .load");e.hidden=i("#entry .load-t").hidden=t==null,t!=null&&(e.firstElementChild.style.width=`${Math.round(Math.min(1,Math.max(.04,t))*100)}%`)}function P(){B(null),i("#entry .btns").innerHTML="";const t=i("#entry .lead");t.textContent="이 기기에서는 3D 박물관을 열 수 없어요. 다른 휴대폰이나 컴퓨터의 최신 브라우저로 열어 주세요."}function R(){i("#entry").hidden=!0,i("#hud").hidden=!1,i("#joy").hidden=!1,i("#emotes").hidden=!1}const E={yaho:"거제<br>야호",skip:"물수<br>제비",pole:"막대기<br>세우기",follow:"나를<br>따르라"};let g=null;function W(t){if(t===g)return;g=t;const e=i('#emotes [data-k="0"]');e.innerHTML=E[t]||"인사",e.classList.toggle("yaho",!!t)}let x=null;function H(t,e=2600){const n=i("#place");t&&(n.firstElementChild.textContent=t,n.classList.remove("on"),n.offsetWidth,n.classList.add("on"),clearTimeout(x),x=setTimeout(()=>n.classList.remove("on"),e))}let y=null;function j(t){const e=t==null?null:t.toFixed(2);if(e===y)return;y=e;const n=i("#went");n.hidden=e==null,e!=null&&(n.querySelector("b").textContent=`${e}km`)}const F=()=>i("#place").classList.contains("on");let r=null;function w(){const t=i("#rooms");if(!t||!r)return;const e=r.list.map(n=>n.me?`<li class="me"><span>${n.name}</span><b>${a(n.n)}명</b><em>여기</em></li>`:`<li><button type="button" data-room="${n.i}"${n.full?" disabled":""}><span>${n.name}</span><b>${a(n.n)}명</b><em>${n.full?"가득":"이동"}</em></button></li>`).join("");t.innerHTML=`<p>지금 전체 <b>${a(r.total)}명</b> 관람 중</p><ul>${e}</ul>`}function u(){const t=i("#rooms");t&&(t.hidden=!0);const e=i("#people");e&&e.setAttribute("aria-expanded","false")}function I(t,e=null,n=null){const o=i("#people");if(o){if(!Number.isFinite(t)||t<1){o.hidden=!0,r=null,u();return}o.textContent=e?`${e} · ${a(Math.round(t))}명`:`지금 ${a(Math.round(t))}명 관람 중`,o.hidden=!1,r=n&&n.list&&n.list.length>=2?n:null,o.classList.toggle("more",!!r),r?i("#rooms").hidden||w():u()}}function D(t=null){const e=i("#people");if(!e||i("#rooms"))return;const n=document.createElement("div");n.id="rooms",n.hidden=!0,e.after(n),n.addEventListener("click",o=>{const l=o.target.closest&&o.target.closest("button[data-room]");!l||l.disabled||(u(),typeof t=="function"&&t(Number(l.dataset.room)))}),e.setAttribute("aria-expanded","false"),e.addEventListener("click",o=>{r&&(o.stopPropagation(),n.hidden?(M(""),w(),n.hidden=!1,e.setAttribute("aria-expanded","true")):u())}),document.addEventListener("pointerdown",o=>{!n.hidden&&!n.contains(o.target)&&o.target!==e&&u()})}function q(t){const e=i("#snd");e.classList.toggle("off",!t),e.setAttribute("aria-label",t?"소리 끄기":"소리 켜기")}let L=null;function M(t,e=4500){const n=i("#hint"),o=document.createElement("span");o.textContent=t||"",n.replaceChildren(o),n.hidden=!t,clearTimeout(L),t&&e>0&&(L=setTimeout(()=>n.hidden=!0,e))}const K=()=>!i("#hint").hidden;function O(t){i("#sitBtn").textContent=t?"일어서기":"앉기",i("#sitBtn").dataset.k=t?"3":"1"}function z(t,e=!1){const n=i("#near");if(!t){n.hidden=!0;return}const o=e?t:`보기 · ${t}`;n.textContent!==o&&(n.textContent=o),n.hidden=!1}let d=null,$=!1;function G(t,e=null){const n=t||{};i("#card .tag").textContent=n.tag||"",i("#card .tag").hidden=!n.tag,i("#card .when").textContent=n.when||"",i("#card .when").hidden=!n.when,i("#card h2").textContent=n.title||"",i("#card h2").hidden=!n.title;const o=i("#card .line"),l=Array.isArray(n.lines)&&n.lines.length?n.lines:null;o.textContent=l?l.join(`
`):n.line||"",o.classList.toggle("lines",!!l),o.hidden=!o.textContent;const s=i("#card .photo");n.img&&n.img.src?(s.src=n.img.src,s.alt=n.img.alt||n.title||"리센느 사진",s.hidden=!1):(s.removeAttribute("src"),s.hidden=!0),d=e&&e.n>1?e:null;const b=!!d&&!(n.img&&n.img.src);i("#card .pwrap").classList.toggle("textnav",b),i("#card .pwrap").classList.toggle("same",!!d&&!!d.same&&!b);const h=b?"판":d&&d.same?"1위":"";i("#card .pnav.prev").setAttribute("aria-label",h?`앞 ${h}`:"이 벽의 앞 사진"),i("#card .pnav.next").setAttribute("aria-label",h?`다음 ${h}`:"이 벽의 다음 사진");const m=i("#card .pwrap");d&&d.top&&n.img&&n.img.src?o.before(m):o.after(m),$||($=!0,i("#card .pnav.prev").addEventListener("click",()=>d&&d.go(-1)),i("#card .pnav.next").addEventListener("click",()=>d&&d.go(1)),window.addEventListener("keydown",c=>{!d||i("#card").hidden||c.key!=="ArrowLeft"&&c.key!=="ArrowRight"||(c.preventDefault(),d.go(c.key==="ArrowRight"?1:-1))}));for(const c of[i("#card .pnav.prev"),i("#card .pnav.next"),i("#card .pcount")])c.hidden=!d;d&&(i("#card .pcount").textContent=`${d.i+1} / ${d.n}`);const v=i("#card .credit");v.textContent=n.credit||"",v.hidden=!n.credit,i("#vidBtn").hidden=!n.yt,i("#card").hidden=!1,i("#near").hidden=!0,document.body.classList.add("cardopen")}function Y(){i("#card").hidden=!0,document.body.classList.remove("cardopen")}const J=()=>i("#card .video"),Q=()=>!i("#card").hidden,U=t=>t?/향$/.test(t)?t:`${t} 향`:"";let C=null;function V(t){let e=i("#wash");e||(e=document.createElement("div"),e.id="wash",document.body.insertBefore(e,document.getElementById("hud")));const n=/^#?([0-9a-f]{6})$/i.exec(t||""),o=n?parseInt(n[1],16):14207144;e.style.setProperty("--c",`${o>>16&255}, ${o>>8&255}, ${o&255}`),e.classList.remove("on"),e.offsetWidth,e.classList.add("on"),clearTimeout(C),C=setTimeout(()=>e.classList.remove("on"),2600)}function X(t,{total:e}={}){i("#lightPanel").hidden=!t,document.body.classList.toggle("inroom",!!t),t&&A(e)}function A(t){const e=i("#lightPanel .count");Number.isFinite(t)&&t>0?(e.textContent=`천장의 작은 빛은 다녀간 리마인이에요 · ${a(t)}명`,e.hidden=!1):e.hidden=!0}function Z(t){return t==="limit"?"오늘은 이 와이파이에서 번호를 더 받을 수 없어요. 휴대폰 데이터로 다시 눌러 주세요.":t==="nostart"?"정원에서부터 관람하면 불빛을 켤 수 있어요.":t==="fast"?"전시를 조금 더 둘러본 뒤 눌러 주세요.":"지금은 번호를 받을 수 없어요. 잠시 뒤 다시 눌러 주세요."}let p=!1;function _(t){const e=i("#lightBtn");if(t==null){if(!p)return;p=!1,e.disabled=!1,e.classList.remove("wait"),f("");return}p||(p=!0,e.disabled=!0,e.classList.add("wait"),f("천천히 둘러보세요. 곧 불빛을 켤 수 있어요.")),e.style.setProperty("--fill",`${Math.round(t*100)}%`)}function tt(t){const e=i("#lightBtn");e.disabled=t,e.setAttribute("aria-busy",t?"true":"false")}function f(t){const e=i("#lightPanel .msg");e.textContent=t||"",e.hidden=!t}function et(t,e){const n=i("#lightPanel .result");n.textContent=e?`다시 오셨네요 · ${a(t)}번째 관람객`:`${a(t)}번째 관람객이에요`,n.hidden=!1,i("#lightBtn").hidden=!0,i("#saveBtn").hidden=!1,i("#saveBtn").className="main",window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write&&(i("#copyBtn").hidden=!1),f("")}function nt(){i("#saveBtn").hidden=!1}function it(t){i("#share img").src=t,i("#dlBtn").href=t,i("#share").hidden=!1}function ot(){i("#share").hidden=!0}export{D as bindRooms,T as build,Q as cardOpen,S as entryButtons,B as entryLoading,N as entryStats,Y as hideCard,R as hideEntry,ot as hideShare,M as hint,K as hintShown,tt as lightLock,f as lightMsg,X as lightPanel,et as lightResult,_ as lightWait,z as nearButton,Z as noText,P as noWebGL,H as placeName,F as placeShown,U as scentName,V as scentWash,I as setPeople,O as setSitting,q as setSoundIcon,A as setStarCount,j as setWent,W as setYaho,G as showCard,nt as showSave,it as showShare,J as videoBox};
