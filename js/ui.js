const i=t=>document.querySelector(t),l=t=>Number(t).toLocaleString("ko-KR"),E=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>
  <path class="w" d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path class="x" d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;function N(){document.body.insertAdjacentHTML("beforeend",`<div id="hud" hidden>
      <button id="snd" class="icon" type="button" aria-label="소리 끄기">${E}</button>
      <div id="went" hidden>지나온 거리 <b></b></div>
      <div id="people" aria-live="polite" hidden></div>
    </div>
    <div id="place" aria-live="polite"><span></span></div>
    <div id="hint" hidden></div>
    <div id="news" role="status"><span></span></div>
    <div id="joy" hidden><div class="knob"></div></div>
    <div id="emotes" hidden>
      <button type="button" data-k="0">인사</button>
      <button type="button" data-k="1" id="sitBtn">앉기</button>
      <button type="button" data-k="2">박수</button>
      <button type="button" data-k="4">점프</button>
    </div>
    <button id="near" class="main" type="button" hidden></button>
    <button id="nearMore" class="ghost" type="button" hidden>소개 보기</button>
    <div id="goPick" hidden></div>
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
    </section>`)}function R(t){const e=i("#entry .btns");e.innerHTML="",t.forEach(({label:n,main:o,onClick:s})=>{const a=document.createElement("button");a.type="button",a.className=o?"main":"ghost",a.textContent=n,a.addEventListener("click",s),e.appendChild(a)})}function W(t){const e=i("#entry .stats");if(!t||!Number.isFinite(t.total)||t.total<=0){e.hidden=!0;return}const n=Number.isFinite(t.now)&&t.now>0?`지금 ${l(t.now)}명이 관람하고 있어요 · `:"";e.textContent=`${n}지금까지 ${l(t.total)}명이 다녀갔어요`,e.hidden=!1}function M(t){const e=i("#entry .load");e.hidden=i("#entry .load-t").hidden=t==null,t!=null&&(e.firstElementChild.style.width=`${Math.round(Math.min(1,Math.max(.04,t))*100)}%`)}function H(){M(null),i("#entry .btns").innerHTML="";const t=i("#entry .lead");t.textContent="이 기기에서는 3D 박물관을 열 수 없어요. 다른 휴대폰이나 컴퓨터의 최신 브라우저로 열어 주세요."}function j(){i("#entry").hidden=!0,i("#hud").hidden=!1,i("#joy").hidden=!1,i("#emotes").hidden=!1}const T={yaho:"거제<br>야호",skip:"물수<br>제비",pole:"막대기<br>세우기",follow:"나를<br>따르라",plunge:"풍덩",para:"파라<br>파라",paraStop:"그만<br>추기"};let b=!1;const A=()=>b?"오이데":"박수";function F(t){t!==b&&(b=t,i('#emotes [data-k="2"]').textContent=A())}let y=null;function I(t){if(t===y)return;y=t;const e=i('#emotes [data-k="0"]');e.innerHTML=T[t]||"인사",e.classList.toggle("yaho",!!t)}let w=null;function O(t,e=2600){const n=i("#place");t&&(n.firstElementChild.textContent=t,n.classList.remove("on"),n.offsetWidth,n.classList.add("on"),clearTimeout(w),w=setTimeout(()=>n.classList.remove("on"),e))}let C=null;function q(t){const e=t==null?null:t.toFixed(2);if(e===C)return;C=e;const n=i("#went");n.hidden=e==null,e!=null&&(n.querySelector("b").textContent=`${e}km`)}const D=()=>i("#place").classList.contains("on");let r=null;function L(){const t=i("#rooms");if(!t||!r)return;const e=r.list.map(n=>n.me?`<li class="me"><span>${n.name}</span><b>${l(n.n)}명</b><em>여기</em></li>`:`<li><button type="button" data-room="${n.i}"${n.full?" disabled":""}><span>${n.name}</span><b>${l(n.n)}명</b><em>${n.full?"가득":"이동"}</em></button></li>`).join("");t.innerHTML=`<p>지금 전체 <b>${l(r.total)}명</b> 관람 중</p><ul>${e}</ul>`}function u(){const t=i("#rooms");t&&(t.hidden=!0);const e=i("#people");e&&e.setAttribute("aria-expanded","false")}function K(t,e=null,n=null){const o=i("#people");if(o){if(!Number.isFinite(t)||t<1){o.hidden=!0,r=null,u();return}o.textContent=e?`${e} · ${l(Math.round(t))}명`:`지금 ${l(Math.round(t))}명 관람 중`,o.hidden=!1,r=n&&n.list&&n.list.length>=2?n:null,o.classList.toggle("more",!!r),r?i("#rooms").hidden||L():u()}}function _(t=null){const e=i("#people");if(!e||i("#rooms"))return;const n=document.createElement("div");n.id="rooms",n.hidden=!0,e.after(n),n.addEventListener("click",o=>{const s=o.target.closest&&o.target.closest("button[data-room]");!s||s.disabled||(u(),typeof t=="function"&&t(Number(s.dataset.room)))}),e.setAttribute("aria-expanded","false"),e.addEventListener("click",o=>{r&&(o.stopPropagation(),n.hidden?(S(""),L(),n.hidden=!1,e.setAttribute("aria-expanded","true")):u())}),document.addEventListener("pointerdown",o=>{!n.hidden&&!n.contains(o.target)&&o.target!==e&&u()})}function z(t){const e=i("#snd");e.classList.toggle("off",!t),e.setAttribute("aria-label",t?"소리 끄기":"소리 켜기")}let k=null;function S(t,e=4500){const n=i("#hint"),o=document.createElement("span");o.textContent=t||"",n.replaceChildren(o),n.hidden=!t,clearTimeout(k),t&&e>0&&(k=setTimeout(()=>n.hidden=!0,e))}const G=()=>!i("#hint").hidden;let m=!1;function Y(t){if(t===m)return;m=t;const e=i("#sitBtn");e.dataset.k==="1"&&(e.innerHTML=t?"물에<br>앉기":"앉기")}function J(t){m=!1,i("#sitBtn").textContent=t?"일어서기":"앉기",i("#sitBtn").dataset.k=t?"3":"1"}function Q(t,e=!1){const n=i("#near");if(!t){n.hidden=!0;return}const o=e?t:`보기 · ${t}`;n.textContent!==o&&(n.textContent=o),n.hidden=!1}function U(t,e){const n=i("#goPick");if(t&&n._l!==t&&(n._l=t,n.textContent="",!0))for(const o of t){const s=document.createElement("button");s.type="button",s.className=o.to?"main":"ghost",s.textContent=o.to?o.name:`${o.name} · 준비 중`,s.disabled=!o.to,s.addEventListener("click",()=>e(o.to)),n.append(s)}n.hidden!==!t&&(n.hidden=!t)}let d=null,$=!1;function V(t,e=null){const n=t||{};i("#card .tag").textContent=n.tag||"",i("#card .tag").hidden=!n.tag,i("#card .when").textContent=n.when||"",i("#card .when").hidden=!n.when,i("#card h2").textContent=n.title||"",i("#card h2").hidden=!n.title;const o=i("#card .line"),s=Array.isArray(n.lines)&&n.lines.length?n.lines:null;o.textContent=s?s.join(`
`):n.line||"",o.classList.toggle("lines",!!s),o.hidden=!o.textContent;const a=i("#card .photo");n.img&&n.img.src?(a.src=n.img.src,a.alt=n.img.alt||n.title||"리센느 사진",a.hidden=!1):(a.removeAttribute("src"),a.hidden=!0),d=e&&e.n>1?e:null;const f=!!d&&!(n.img&&n.img.src);i("#card .pwrap").classList.toggle("textnav",f),i("#card .pwrap").classList.toggle("same",!!d&&!!d.same&&!f);const p=d&&d.it||(f?"판":"");i("#card .pnav.prev").setAttribute("aria-label",p?`앞 ${p}`:"이 벽의 앞 사진"),i("#card .pnav.next").setAttribute("aria-label",p?`다음 ${p}`:"이 벽의 다음 사진");const v=i("#card .pwrap");d&&d.top&&n.img&&n.img.src?o.before(v):o.after(v),$||($=!0,i("#card .pnav.prev").addEventListener("click",()=>d&&d.go(-1)),i("#card .pnav.next").addEventListener("click",()=>d&&d.go(1)),window.addEventListener("keydown",c=>{!d||i("#card").hidden||c.key!=="ArrowLeft"&&c.key!=="ArrowRight"||(c.preventDefault(),d.go(c.key==="ArrowRight"?1:-1))}));for(const c of[i("#card .pnav.prev"),i("#card .pnav.next"),i("#card .pcount")])c.hidden=!d;d&&(i("#card .pcount").textContent=`${d.i+1} / ${d.n}`);const x=i("#card .credit");x.textContent=n.credit||"",x.hidden=!n.credit,i("#vidBtn").hidden=!n.yt,i("#card").hidden=!1,i("#near").hidden=!0,document.body.classList.add("cardopen")}function X(){i("#card").hidden=!0,document.body.classList.remove("cardopen")}const Z=()=>i("#card .video"),tt=()=>!i("#card").hidden,et=t=>t?/향$/.test(t)?t:`${t} 향`:"";let B=null;function nt(t){let e=i("#wash");e||(e=document.createElement("div"),e.id="wash",document.body.insertBefore(e,document.getElementById("hud")));const n=/^#?([0-9a-f]{6})$/i.exec(t||""),o=n?parseInt(n[1],16):14207144;e.style.setProperty("--c",`${o>>16&255}, ${o>>8&255}, ${o&255}`),e.classList.remove("on"),e.offsetWidth,e.classList.add("on"),clearTimeout(B),B=setTimeout(()=>e.classList.remove("on"),2600)}function it(t,{total:e}={}){i("#lightPanel").hidden=!t,document.body.classList.toggle("inroom",!!t),t&&P(e)}function P(t){const e=i("#lightPanel .count");Number.isFinite(t)&&t>0?(e.textContent=`천장의 작은 빛은 다녀간 리마인이에요 · ${l(t)}명`,e.hidden=!1):e.hidden=!0}function ot(t){return t==="limit"?"오늘은 이 와이파이에서 번호를 더 받을 수 없어요. 휴대폰 데이터로 다시 눌러 주세요.":t==="nostart"?"정원에서부터 관람하면 불빛을 켤 수 있어요.":t==="fast"?"전시를 조금 더 둘러본 뒤 눌러 주세요.":"지금은 번호를 받을 수 없어요. 잠시 뒤 다시 눌러 주세요."}let h=!1;function dt(t){const e=i("#lightBtn");if(t==null){if(!h)return;h=!1,e.disabled=!1,e.classList.remove("wait"),g("");return}h||(h=!0,e.disabled=!0,e.classList.add("wait"),g("천천히 둘러보세요. 곧 불빛을 켤 수 있어요.")),e.style.setProperty("--fill",`${Math.round(t*100)}%`)}function st(t){const e=i("#lightBtn");e.disabled=t,e.setAttribute("aria-busy",t?"true":"false")}function g(t){const e=i("#lightPanel .msg");e.textContent=t||"",e.hidden=!t}function at(t,e){const n=i("#lightPanel .result");n.textContent=e?`다시 오셨네요 · ${l(t)}번째 관람객`:`${l(t)}번째 관람객이에요`,n.hidden=!1,i("#lightBtn").hidden=!0,i("#saveBtn").hidden=!1,i("#saveBtn").className="main",window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write&&(i("#copyBtn").hidden=!1),g("")}function lt(){i("#saveBtn").hidden=!1}function rt(t){i("#share img").src=t,i("#dlBtn").href=t,i("#share").hidden=!1}function ct(){i("#share").hidden=!0}export{_ as bindRooms,N as build,tt as cardOpen,A as clapWord,R as entryButtons,M as entryLoading,W as entryStats,U as goPick,X as hideCard,j as hideEntry,ct as hideShare,S as hint,G as hintShown,st as lightLock,g as lightMsg,it as lightPanel,at as lightResult,dt as lightWait,Q as nearButton,ot as noText,H as noWebGL,O as placeName,D as placeShown,et as scentName,nt as scentWash,F as setCall,K as setPeople,J as setSitting,Y as setSoak,z as setSoundIcon,P as setStarCount,q as setWent,I as setYaho,V as showCard,lt as showSave,rt as showShare,Z as videoBox};
