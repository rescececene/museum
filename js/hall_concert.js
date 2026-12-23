import*as v from"./concert_plan.js?v=9c32fc9228";import{BPM as ta,BEAT as j,LOOP_BARS as cn}from"./concert_bgm.js?v=9c32fc9228";const Kt="2027 RESCENE CONCERT 〈NOTES : BLOOMING〉",eo="2027. 2. 19 – 2. 21 · 서울 올림픽공원 올림픽홀";function Na(o,r=[]){if(!o)return null;const t=[];for(const a of r)a.kind!=="eraline"||a.space!=="concert"||t.push({id:a.id,kind:"eraline",space:"concert",x:a.x,z:a.z,a:a.a,y:a.y,w:a.w,h:a.h,ref:!0,label:"콘서트 안내",card:{tag:"콘서트 체험관",title:Kt,sub:eo,lines:["추가 공연 예고 · 대전 · 광주 · 부산","아무 자리에나 가서 [앉기]를 눌러 보세요."]}});return{pickables:t,seats:v.SEATS,solids:v.SOLIDS,stage:v.STAGE,runway:v.RUNWAY,center:v.CENTER,console:v.CONSOLE,upper:v.UPPER,counts:v.counts()}}const Ht={dawn:["#6c55d8","#cdbdff","#2c3a9a"],spread:["#a58bff","#ffe4c8","#3f57ff"],rise:["#b27cff","#ffffff","#5a7dff"],dark:["#2a1f55","#4a3a8a","#1a2a66"],bloom:["#ff7ab8","#fff4f8","#b98cff"]},G=[{name:"dawn",beats:16,pal:"dawn",beams:.22,mode:"fan",speed:.06,led:.2,ledMode:0,spill:.3,sweep:.12,strobe:0},{name:"spread",beats:16,pal:"spread",beams:.5,mode:"fan",speed:.12,led:.36,ledMode:0,spill:.5,sweep:.3,strobe:0},{name:"rise",beats:15,pal:"rise",beams:.75,mode:"sweep",speed:.22,led:.5,ledMode:1,spill:.6,sweep:.5,strobe:0},{name:"breath",beats:1,pal:"dark",beams:.04,mode:"fan",speed:.1,led:.05,ledMode:0,spill:.06,sweep:0,strobe:0},{name:"bloom",beats:16,pal:"bloom",beams:.95,mode:"burst",speed:.3,led:.6,ledMode:1,spill:.75,sweep:.55,strobe:0}];for(const o of G)o.dur=o.beats*j;const Ke=G.reduce((o,r)=>o+r.beats,0),to=Ke*j,oo={beats:4,on:.07,amp:.55};function oa(o){return o<0||o>=oo.beats?0:o%1*j<oo.on?oo.amp:0}function ln(o,r=null){const t=r||{};let a=(o%to+to)%to;for(let p=0;p<G.length;p++){const d=G[p];if(a<d.dur){const l=G[(p+1)%G.length],w=l.name==="breath"?.12:l.name==="bloom"?.35:Math.min(2.4,d.dur*.3);return t.cue=d,t.next=l,t.k=Math.max(0,Math.min(1,(a-(d.dur-w))/w)),t.t=a,t.beat=a/j,t.i=p,t}a-=d.dur}return Object.assign(t,{cue:G[0],next:G[1],k:0,t:0,beat:0,i:0}),t}const Vt=G.map((o,r)=>G.slice(0,r).reduce((t,a)=>t+a.beats,0)),Be=1280,Ce=Be*j;function na(o,r=0){return((o+r)/1e3%Ce+Ce)%Ce}const rt=Math.PI*2,Ne=o=>Math.round(o*Ce/rt)*rt/Ce,un=o=>Math.round(o*Ce)/Ce,_=o=>o.toFixed(6),Q=o=>o<=0?0:o>=1?1:o*o*(3-2*o),fn=o=>o-Math.floor(o),V=(o,r)=>o/r*rt,aa=o=>o<.1?Q(o/.1):Math.exp(-4*(o-.1));function sa(o,r,t){const a=Math.sin(r);return t[0]=a*Math.sin(o),t[1]=-Math.cos(r),t[2]=-a*Math.cos(o),t}function pn(o,r,t,a,p){const d=r-o.x,l=t-o.y,w=a-o.z;return p[0]=Math.atan2(d,-w),p[1]=Math.acos(Math.max(-1,Math.min(1,-l/Math.hypot(d,l,w)))),p}const Z=32,no={specials:(o,r,t,a)=>(a[0]=r*.3,a[1]=.2+.018*Math.sin(V(t,Z)+o.i*.8),a),crown:(o,r,t,a)=>(a[0]=r*.9+.02*Math.sin(V(t,Z)+r*3),a[1]=2.8+.025*Math.sin(V(t,Z)+r*Math.PI),a),crownWide:(o,r,t,a)=>(a[0]=r*1.8,a[1]=2.55+.035*Math.sin(V(t,Z)-r*Math.PI),a),fan:(o,r,t,a)=>(a[0]=r*1.3+.085*Math.sin(V(t,Z)-r*Math.PI),a[1]=1.02+.035*Math.sin(V(t,Z)-r*Math.PI+1.2),a),fanWide:(o,r,t,a)=>(a[0]=r*1.75+.06*Math.sin(V(t,Z)-r*Math.PI),a[1]=1.18+.03*Math.sin(V(t,Z)-r*2),a),cross:(o,r,t,a)=>(a[0]=-r*1.5+.03*Math.sin(V(t,Z)+o.i),a[1]=.92+.025*Math.sin(V(t,Z)),a),focus:(o,r,t,a)=>pn(o,v.CENTER.x+.6*Math.sin(V(t,Z)),1.6,v.CENTER.z-.6+.6*Math.cos(V(t,Z)),a),sky:(o,r,t,a)=>(a[0]=r*.5,a[1]=2.92,a),burst:(o,r,t,a)=>(o.kind==="back"?[a[0],a[1]]=[r*2.4,2.25]:o.kind==="floor"?[a[0],a[1]]=[r*2.3,2.3]:o.kind==="mid"?[a[0],a[1]]=[r*1.6,.85]:[a[0],a[1]]=[r*1.85,1.22],a),bally:(o,r,t,a)=>{const p=V(t,Z)+o.i/o.n*rt,d=o.kind==="back"?r*2:o.kind==="floor"?r*1.9:r*1.5,l=o.kind==="back"?2.4:o.kind==="floor"?2.5:1.05;return a[0]=d+.11*Math.sin(p),a[1]=l+.08*Math.cos(p),a},centerSpot:(o,r,t,a)=>pn(o,v.CENTER.x+r*2.2+.18*Math.sin(V(t,Z)+o.i),v.CENTER.h+.2,v.CENTER.z+.18*Math.cos(V(t,Z)+o.i),a),scan:(o,r,t,a)=>(a[0]=r*1.3+.275*Math.sin(V(t,Z)+r*Math.PI),a[1]=.72+.09*Math.sin(V(t,Z)+o.i*1.3),a),crowd:(o,r,t,a)=>(a[0]=r*1.5+.125*Math.sin(V(t,Z)+o.i*1.1),a[1]=.55+.06*Math.cos(V(t,Z)+o.i*1.1),a),upFan:(o,r,t,a)=>(a[0]=r*1.5,a[1]=2.7+.06*Math.sin(V(t,Z)-r*Math.PI),a),upWide:(o,r,t,a)=>(a[0]=r*2.2,a[1]=2.45+.04*Math.sin(V(t,Z)-r*Math.PI),a)},La=Object.keys(no),vn={dawn:[{at:0,dur:6,ripple:1,front:["specials",.14],back:["crown",.26],mid:["centerSpot",0],floor:["upFan",0]},{at:8,dur:5,ripple:1,front:["specials",.2],back:["crownWide",.24],mid:["centerSpot",.1],floor:["upFan",0]}],spread:[{at:0,dur:5,ripple:1,front:["fan",.5],back:["crownWide",.3],mid:["centerSpot",.25],floor:["upFan",0]},{at:8,dur:5,ripple:1,front:["fanWide",.5],back:["crown",.3],mid:["scan",.22],floor:["upFan",.18]}],rise:[{at:0,dur:5,ripple:1,front:["cross",.72],back:["crownWide",.62],mid:["scan",.5],floor:["upWide",.5]},{at:8,dur:5,ripple:1,front:["focus",.78],back:["sky",.7],mid:["crowd",.45],floor:["upFan",.7]}],breath:[{at:0,dur:.75,pdelay:.18,ldur:.15,ripple:0,front:["burst",0],back:["burst",0],mid:["burst",0],floor:["burst",0]}],bloom:[{at:0,dur:.4,ripple:0,chase:.12,front:["burst",.95],back:["burst",.85],mid:["burst",.6],floor:["burst",.9]},{at:8,dur:6,ripple:1,chase:.12,front:["bally",.92],back:["bally",.82],mid:["crowd",.6],floor:["bally",.85]}]},jt=[0,0],ao=[0,0];function ra(o,r,t={},a=null){let p=0;if(a)p=Math.max(0,G.findIndex(Ve=>Ve.name===a));else for(;p+1<G.length&&r>=Vt[p+1];)p++;const d=a?fn(r/G[p].beats)*G[p].beats:r-Vt[p];a&&(r=Vt[p]+d);const l=vn[G[p].name];let w=l.length-1;for(;w>0&&d<l[w].at;)w--;const T=l[w],$=vn[G[(p+G.length-1)%G.length].name],W=w>0?l[w-1]:$[$.length-1],n=o.n>1?o.i/(o.n-1):.5,x=n-.5,y=d-T.at-(T.ripple??.4)*n,g=Q((y-(T.pdelay??0))/T.dur),E=Q(y/(T.ldur??T.dur)),R=w>0?G[p].name:G[(p+G.length-1)%G.length].name,[O,M]=W[o.kind],[P,K]=T[o.kind];no[O](o,x,r,jt),no[P](o,x,r,ao),t.pan=jt[0]+(ao[0]-jt[0])*g,t.tilt=jt[1]+(ao[1]-jt[1])*g;let D=M+(K-M)*E;const re=W.chase??(R==="dawn"?0:.06),J=T.chase??(G[p].name==="dawn"?0:.06),ne=re+(J-re)*E;return ne>0&&(D*=1-ne+ne*aa(fn(r-n*.75))),t.level=D,t}const ke={every:5,at:4,beats:28},Le=ke.every*Ke,ct=["#ff8cc6","#ffc6de","#fff1f6"],b0=[(v.STAGE.x0+v.STAGE.x1)/2,v.STAGE.z0],He=[(v.STAGE.x0+v.STAGE.x1)/2,(v.STAGE.z0+v.STAGE.z1)/2],qt=.24,M0=(()=>{let o=1/0,r=-1/0;for(const t of v.SEATS){const a=Math.atan2(t.x-He[0],He[1]-t.z);o=Math.min(o,a),r=Math.max(r,a)}return[o,r]})();function so(o){const r=(o%Le+Le)%Le-ke.at;return r>=0&&r<ke.beats?r:-1}function ca(o){if(so(o)>=0)return 0;const r=(o%Le+Le)%Le;return r<ke.at?ke.at-r:Le-r+ke.at}function la(o,r={}){if(!(o>=0&&o<ke.beats))return r.w=0,r.ring=0,r.band=M0[0]-1,r.breath=0,r;r.w=Q(o)*(1-Q((o-24)/4)),r.ring=54*Q((o-2)/8);const t=M0[1]-M0[0]+6*qt;return r.band=M0[0]-3*qt+t*Q((o-10)/10),r.breath=o>=20&&o<24?Math.sin(Math.PI*(o-20)/2)**2:0,r}function ia(o,r,t,a,p={}){const[d,l,w]=a,T=Math.hypot(o-b0[0],r-b0[1]),$=1-St(t.ring-2,t.ring+2,T),W=Math.exp(-(((T-t.ring)/2.4)**2))*St(1,3,t.ring),n=Math.atan2(o-He[0],He[1]-r),x=Math.exp(-(((n-t.band)/qt)**2)),y=St(-.2,.2,t.band-n);let g=.16+.62*$+.75*W+.06*y+.85*x;const E=W*.8,R=.35*y,O=x*.85,M=t.breath;for(let P=0;P<3;P++){let K=d[P]+(w[P]-d[P])*E;K+=(l[P]-K)*R,K+=(w[P]-K)*O,K+=(w[P]-K)*.2*M,p["rgb"[P]]=K}return g*=1+.22*M,p.k=g,p.lift=x,p}const ua=`
  uniform vec4 uMobA; // x 몫 · y 고리 반지름 · z 파도 띠 가운데 각 · w 함께 숨
  uniform vec3 uMobP0, uMobP1, uMobP2;
  float mobLift(vec3 p) {
    float th = atan(p.x - ${_(He[0])}, ${_(He[1])} - p.z);
    float x = (th - uMobA.z) / ${_(qt)};
    return exp(-x * x) * uMobA.x;
  }
  vec4 mobProgram(vec3 p) {
    float d = distance(p.xz, vec2(${_(b0[0])}, ${_(b0[1])}));
    float inside = 1.0 - smoothstep(uMobA.y - 2.0, uMobA.y + 2.0, d);
    float fr = (d - uMobA.y) / 2.4;
    float front = exp(-fr * fr) * smoothstep(1.0, 3.0, uMobA.y);
    float th = atan(p.x - ${_(He[0])}, ${_(He[1])} - p.z);
    float x = (th - uMobA.z) / ${_(qt)};
    float g = exp(-x * x);
    float passed = smoothstep(-0.2, 0.2, uMobA.z - th);
    float k = 0.16 + 0.62 * inside + 0.75 * front + 0.06 * passed + 0.85 * g;
    vec3 c = mix(uMobP0, uMobP2, front * 0.8);
    c = mix(c, uMobP1, 0.35 * passed);
    c = mix(c, uMobP2, g * 0.85);
    c = mix(c, uMobP2, 0.2 * uMobA.w);
    return vec4(c, k * (1.0 + 0.22 * uMobA.w));
  }`,Xt=[ke.at+18,3*Ke+56],ro=26,C0=4,fa=1.1,dn={follow:{dawn:0,spread:.45,rise:.6,breath:0,bloom:.7},wall:{dawn:.14,spread:.3,rise:.45,breath:.04,bloom:.75}};function xn(o,r){let t=0;for(;t+1<G.length&&o>=Vt[t+1];)t++;const a=G[t],p=G[(t+1)%G.length],d=Math.min(2,a.beats*.5),l=Q((o-Vt[t]-(a.beats-d))/d);return r[a.name]+(r[p.name]-r[a.name])*l}function pa(o,r={}){const t=(o%Be+Be)%Be,a=Math.floor(t/Ke),p=t-a*Ke;r.loop=a,r.laser=p>=48?Q((p-50)/2)*(1-Q((p-61.5)/2)):0,r.blind=p>=48&&p<52?p<48.5?Q((p-48)/.5):1-Q((p-48.5)/3):0,r.petal=p>=48?Q(p-48)*(1-Q((p-62)/2)):0,r.co2=a%2===1&&p>=48&&p<53?(p-48)*j:-1,r.spark=-1,a%2===0&&p>=56&&p<56+C0+3?r.spark=(p-56)*j:a%ke.every===0&&p>=24&&p<24+C0+3&&(r.spark=(p-24)*j);const d=t%Le,l=d>=Xt[1]?Xt[1]:d>=Xt[0]?Xt[0]:Xt[1]-Le;return r.confetti=d-l<ro?(d-l)*j:-1,r.follow=xn(p,dn.follow),r.wall=xn(p,dn.wall),r}const Mt=[v.CENTER.x,10.6,v.STAGE.z0+.6];function va(o,r,t,a){const p=1.65+.12*Math.sin(V(t,64)),d=(r>1?o/(r-1)-.5:0)*p+.1*Math.sin(V(t,64)+1),l=.05+.025*Math.sin(V(t,32));return a[0]=Math.sin(d)*Math.cos(l),a[1]=Math.sin(l),a[2]=-Math.cos(d)*Math.cos(l),a}const Se=[72.9,13.4,v.CONCERT.z0+.9];function da(o,r){const t=V(o,64),a=(v.CENTER.z+v.STAGE.z0+2.3)/2,p=(v.STAGE.z0+2.3-v.CENTER.z)/2;return r[0]=v.CENTER.x+.4*Math.sin(2*t),r[1]=2.3,r[2]=a+p*Math.cos(t),r}const co=["#ff8cc6","#b59cff","#fff1f6"],xa=.7,mn=1.05,z0=.118,lt=[72.75,6.5,67.5],ma=[72.75,.8,38],lo={sx:.205,sy:.16,y0:-.035},S0=[{name:"twinkle",sway:.22,swayBeats:8},{name:"wave",sway:.16,swayBeats:8},{name:"zones",sway:.18,swayBeats:4},{name:"beat",sway:.1,swayBeats:4},{name:"card",sway:.04,swayBeats:8}],Yt=["heart","remine","rescene","ko"],io=cn*4*Yt.length,_a=ta/60,it=Object.fromEntries(S0.map((o,r)=>[o.name,r])),Ct=[[0,"twinkle"],[16,"wave"],[32,"zones"],[48,"card"]];function hn(o,r=null,t=null){const a=t||{w:[0,0,0,0,0],swayA:[0,8],swayB:[0,8]},p=a.w;if(p.fill(0),r){const P=Yt.indexOf(r),K=P>=0?"card":r in it?r:"twinkle",D=S0[it[K]];return p[it[K]]=1,a.card=Math.max(0,P),a.sway=D.sway,a.swayBeats=D.swayBeats,a.name=P>=0?r:K,a.swayA[0]=a.swayB[0]=D.sway,a.swayA[1]=a.swayB[1]=D.swayBeats,a.swayK=0,a}const d=cn*4,l=(o%io+io)%io,w=Math.floor(l/d),T=l-w*d;let $=Ct.length-1;for(;$>0&&T<Ct[$][0];)$--;const W=Ct[$][1],n=($+1)%Ct.length,x=Ct[n][1],y=n===0?d:Ct[n][0],g=x==="card"?.25:2,E=Math.max(0,Math.min(1,(T-(y-g))/g)),R=S0[it[W]],O=S0[it[x]];p[it[W]]+=1-E,p[it[x]]+=E;const M=w%Yt.length;return a.card=M,a.sway=R.sway*(1-E)+O.sway*E,a.swayBeats=E<.5?R.swayBeats:O.swayBeats,a.name=W==="card"?Yt[M]:W,a.swayA[0]=R.sway,a.swayA[1]=R.swayBeats,a.swayB[0]=O.sway,a.swayB[1]=O.swayBeats,a.swayK=E,a}const ha={R:["11110","10001","11110","10100","10010","10001"],E:["11111","10000","11110","10000","10000","11111"],S:["01111","10000","01110","00001","00001","11110"],C:["01111","10000","10000","10000","10000","01111"],N:["10001","11001","10101","10011","10001","10001"],M:["10001","11011","10101","10001","10001","10001"],I:["11111","00100","00100","00100","00100","11111"],리:["11110010","00010010","00010010","11110010","10000010","10000010","11110010","00000010","00000010"],센:["0010000101","0010000101","0101001101","1000100101","0000000101","1000000000","1000000000","1000000000","1111111111"],느:["01000000","01000000","01000000","01111110","00000000","00000000","11111111","00000000","00000000"]};function wa(o){const r=[...o].map(l=>ha[l]),t=Math.max(...r.map(l=>l.length)),a=[];let p=0;for(const l of r)a.push(p),p+=l[0].length+1;const d=p-1;return{w:d,h:t,on(l,w){if(l<0||w<0||l>=d||w>=t)return!1;let T=0;for(;T+1<a.length&&l>=a[T+1];)T++;const $=r[T],W=l-a[T];return W<$[0].length&&w<$.length&&$[w][W]==="1"}}}const ya={remine:"REMINE",rescene:"RESCENE",ko:"리센느"},zt=[6,11],Zt=[1,11],ga=new Set(["Cf","Cb"]);function Qt(o,r=zt){const t=new Array(o.length).fill(null),a={};o.forEach((p,d)=>{ga.has(p.bank)&&p.row>=r[0]&&p.row<=r[1]&&(a[p.row]||=[]).push(d)});for(const[p,d]of Object.entries(a)){d.sort((w,T)=>o[w].x-o[T].x);const l=d.findIndex(w=>o[w].zone==="C2b"||o[w].zone==="C2a");d.forEach((w,T)=>t[w]=[T-l-9,r[1]-Number(p)])}return t}function ba(o){const r=new Float32Array(o.length),[t,a,p]=gn(),d=Qt(o,zt),l=Qt(o,Zt),w=x=>{let y=1/0;const g={};x.forEach(E=>E&&(g[E[1]]||=[]).push(E[0]));for(const E of Object.values(g))y=Math.min(y,-Math.min(...E),Math.max(...E)+1);return Math.floor(y)*2-2},T=w(d),$=w(l),W=Object.fromEntries(Object.entries(ya).map(([x,y])=>[x,wa(y)])),n=(x,y,g,E)=>{const R=Math.max(1,E/x.w),O=Math.floor((y[0]+x.w*R/2)/R+1e-6);return x.on(O,y[1]-g)};return o.forEach((x,y)=>{let g=0;const E=[x.x-lt[0],x.floor+mn+z0-lt[1],x.z-lt[2]],R=Math.max(.5,E[0]*t[0]+E[1]*t[1]+E[2]*t[2]),O=(E[0]*a[0]+E[1]*a[1]+E[2]*a[2])/R/lo.sx,M=((E[0]*p[0]+E[1]*p[1]+E[2]*p[2])/R-lo.y0)/lo.sy,P=O*O+M*M-1;P*P*P-O*O*M*M*M<=0&&(g|=1),d[y]&&n(W.remine,d[y],0,T)&&(g|=2),d[y]&&n(W.rescene,d[y],0,T)&&(g|=4),l[y]&&n(W.ko,l[y],1,$)&&(g|=8),r[y]=g}),r}const uo=.7*Ce/rt,wn=1.3*Ce/rt,yn=rt/Ce,Ma=`
  vec4 stickBase(vec3 p, vec2 rnd, float zone, float card) {
    float own = 0.5 + 0.5 * sin(uTime * floor(mix(${_(uo)}, ${_(wn)}, rnd.y)) * ${yn.toExponential(8)} + rnd.x * 6.2832);
    vec3 cTw = mix(uP0, uP1, step(0.55, rnd.y));
    float iTw = 0.55 + 0.45 * own;
    float d = distance(p.xz, uStage.xz);
    float wv = 0.5 + 0.5 * sin(d * 0.22 - uBeat * 0.7854); // 2마디(8박)에 물결 하나
    vec3 cWave = mix(mix(uP1, uP0, smoothstep(0.25, 0.75, wv)), uP2, smoothstep(0.86, 1.0, wv));
    float iWave = 0.5 + 0.6 * wv;
    float zi = mod(zone + floor(uBeat / 4.0), 3.0); // 마디마다 구역 색이 돎
    vec3 cZone = zi < 0.5 ? uP0 : (zi < 1.5 ? uP1 : uP2);
    float iZone = 0.9;
    float bt = fract(uBeat); // 박마다 같이
    float pulse = exp(-bt * 6.0);
    vec3 cBeat = mix(uP0, uP2, pulse * 0.55);
    float iBeat = 0.3 + 0.95 * pulse;
    float inH = mod(floor(card / uCardBit), 2.0); // 카드섹션: 이 좌석이 지금 그림 안인가(미리 구운 비트)
    vec3 cHeart = mix(vec3(0.36, 0.2, 0.75), mix(uP0, uP2, 0.35), inH); // 꺼진 자리 = 짙은 보라 바탕(진짜 카드섹션처럼)
    float iHeart = mix(0.3, 2.3 * (uCardBit < 1.5 ? 0.6 : 1.0), inH) * (0.92 + 0.08 * exp(-fract(uBeat) * 4.0)); // 하트는 켜진 자리가 많아 조금 덜 밝게
    vec3 c = cTw * uW.x + cWave * uW.y + cZone * uW.z + cBeat * uW.w + cHeart * uWHeart;
    float i = iTw * uW.x + iWave * uW.y + iZone * uW.z + iBeat * uW.w + iHeart * uWHeart;
    return vec4(c, i * uLevel);
  }`,Ca=`
  ${ua}
  ${Ma}
  vec4 stickProgram(vec3 p, vec2 rnd, float zone, float card) {
    vec4 r = stickBase(p, rnd, zone, card);
    if (uMobA.x > 0.001) r = mix(r, mobProgram(p), uMobA.x);
    r.w *= ${xa.toFixed(3)}; // 눈부심 줄임(플래시몹 포함)
    return r;
  }`;function za(o,r=t=>{const a=v.seatById(t);return a?a.idx:-1}){const t=new Uint8Array(o),a=new Int32Array(o),p=new Uint32Array(o);let d=0,l=0;return{occ:t,list:a,get count(){return d},has:w=>t[w]===1,update(w){l=l+1>>>0,l===0&&(p.fill(0),l=1);let T=0,$=!0;if(w)for(const W of w){const n=r(W);n<0||p[n]===l||(p[n]=l,T++,t[n]||($=!1))}if($&&T===d)return!1;for(let W=0;W<d;W++)t[a[W]]=0;if(d=0,w)for(const W of w){const n=r(W);n>=0&&!t[n]&&(t[n]=1,a[d++]=n)}return!0}}}function gn(){const o=ma.map((w,T)=>w-lt[T]),r=Math.hypot(...o),t=o.map(w=>w/r),a=[-t[2],0,t[0]],p=Math.hypot(...a),d=a.map(w=>w/p),l=[d[1]*t[2]-d[2]*t[1],d[2]*t[0]-d[0]*t[2],d[0]*t[1]-d[1]*t[0]];return[t,d,l]}const St=(o,r,t)=>{const a=Math.max(0,Math.min(1,(t-o)/(r-o)));return a*a*(3-2*a)},bn=[(v.STAGE.x0+v.STAGE.x1)/2,(v.STAGE.z0+v.STAGE.z1)/2],Mn=[.36,.2,.75];function fo(o,r,t,a,p,d,l,w,T,$,W=0,n=2){const x=T[0],y=T[1],g=T[2],R=.55+.45*(.5+.5*Math.sin(l*Math.floor(uo+(wn-uo)*p)*yn+a*6.2832)),O=Math.hypot(r-bn[0],t-bn[1]),M=.5+.5*Math.sin(O*.22-$*.7854),P=St(.25,.75,M),K=St(.86,1,M),D=.5+.6*M,re=((d+Math.floor($/4))%3+3)%3,J=re<.5?x:re<1.5?y:g,ne=($%1+1)%1,Ve=Math.exp(-ne*6),je=.3+.95*Ve,_e=W?1:0,ft=(.3+(2.3*(n<1.5?.6:1)-.3)*_e)*(.92+.08*Math.exp(-ne*4));for(let q=0;q<3;q++){const qe=p>=.55?y[q]:x[q],ye=y[q]+(x[q]-y[q])*P,Jt=ye+(g[q]-ye)*K,pt=x[q]+(g[q]-x[q])*Ve*.55,Xe=x[q]+(g[q]-x[q])*.35,Ye=Mn[q]+(Xe-Mn[q])*_e;o["rgb"[q]]=qe*w[0]+Jt*w[1]+J[q]*w[2]+pt*w[3]+Ye*w[4]}return o.k=R*w[0]+D*w[1]+.9*w[2]+je*w[3]+ft*w[4],o.inHeart=_e,o.pulse=Ve,o}function Wa(o,r,t,a,p,d,l=a/j,w=0,T=2){return fo({},o[0],o[2],r[0],r[1],t,a,p,d,l,w,T)}function Sa(){const o=v.STAGE,r=(o.x0+o.x1)/2,t=[];for(let a=0;a<10;a++)t.push({kind:"front",i:a,n:10,x:o.x0+1.4+a*(o.x1-o.x0-2.8)/9,y:11,z:o.z0+.5});for(let a=0;a<8;a++)t.push({kind:"back",i:a,n:8,x:o.x0+2.4+a*(o.x1-o.x0-4.8)/7,y:11.5,z:o.z1-1.4});for(let a=0;a<6;a++)t.push({kind:"mid",i:a,n:6,x:r-11+a*22/5,y:12.2,z:v.RUNWAY.z-5.5});for(let a=0;a<6;a++)t.push({kind:"floor",i:a,n:6,x:o.x0+2.2+a*(o.x1-o.x0-4.4)/5,y:o.h+.05,z:o.z0+.35});return t}const Aa=.6,Ta=.9,po={led:"#ffd7aa",pool:"#ffd9b2",lobby:"#ffd0a0"},Pa=.24,Ea=.9;function Ba(){const o=[],r=[],t=(n,x,y,g,E,R,O,M=0)=>o.push({x:n,y:x,z:y,sx:g,sz:E,a:R,k:O,warm:M}),a=(n,x,y,g,E,R,O,M)=>r.push({x:n,y:x,z:y,sx:g,sy:E,sz:R,a:O,k:M}),p=v.concertHeight,d=new Map;for(const n of v.SEATS){const x=`${Math.floor(n.x)},${Math.floor(n.z)}`;d.has(x)||d.set(x,[]),d.get(x).push(n)}const l=(n,x,y,g)=>{const E=Math.floor(n),R=Math.floor(x);for(let O=E-1;O<=E+1;O++)for(let M=R-1;M<=R+1;M++)for(const P of d.get(`${O},${M}`)||[])if(Math.abs(P.floor-y)<=.3&&(P.x-n)**2+(P.z-x)**2<g*g)return!1;return!0};for(const n of v.SOLIDS){if(n.kind!=="strip")continue;const x=Math.atan2(-n.rz,n.rx),y=(M,P)=>[n.cx+n.rx*M+n.bx*P,n.cz+n.rz*M+n.bz*P];if(n.aisle){const M=n.hu*2-1,P=Math.max(1,Math.round(M/2.6));for(let re=0;re<P;re++){const[J,ne]=y(-n.hu+.5+(re+.5)*M/P,0);t(J,n.h+.015,ne,2.3,Math.min(1.1,n.hv*2-.15),x,.62)}const[K,D]=y(0,-n.hv+.02);a(K,n.h+.004,D,n.hu*2-.4,.008,.016,x,.16);continue}const g=[],E=[];for(const M of v.SEATS){if(Math.abs(M.floor-n.h)>.011)continue;const P=M.x-n.cx,K=M.z-n.cz,D=P*n.rx+K*n.rz,re=P*n.bx+K*n.bz;Math.abs(D)<=n.hu+.01&&Math.abs(re)<=n.hv+.01&&(g.push(D),E.push([D,re]))}g.sort((M,P)=>M-P);const R=[-n.hu+.2,n.hu-.2];for(let M=1;M<g.length;M++)g[M]-g[M-1]>.95&&R.push((g[M]+g[M-1])/2);const O=(M,P)=>E.every(([K,D])=>(K-M)**2+(D-P)**2>=.36*.36);for(const M of R){const[P,K]=y(M,-n.hv+.014);if(!l(P,K,n.h,.3))continue;a(P,n.h+.006,K,.34,.012,.024,x,1);const D=O(M,-n.hv+.3)?-n.hv+.3:-n.hv+.17;if(!O(M,D))continue;const[re,J]=y(M,D);t(re,n.h+.015,J,.85,.5,x,1)}}for(const n of v.SOLIDS){if(n.kind!=="stair")continue;const x=n.axis==="x"?n.x1-n.x0:n.z1-n.z0,y=n.axis==="x"?n.z1-n.z0:n.x1-n.x0;for(let g=1;g<=n.n;g++){const E=n.up>0?(g-1)/n.n:(n.n-g)/n.n,R=E+1/n.n,O=n.h0+g*(n.h1-n.h0)/n.n,M=(n.up>0?E:R)*x+(n.up>0?.016:-.016),P=(E+R)/2*x;n.axis==="x"?(a(n.x0+M,O+.006,(n.z0+n.z1)/2,.024,.012,y-.14,0,.9),t(n.x0+P,O+.015,(n.z0+n.z1)/2,x/n.n*.95,y*.8,0,.75)):(a((n.x0+n.x1)/2,O+.006,n.z0+M,y-.14,.012,.024,0,.9),t((n.x0+n.x1)/2,O+.015,n.z0+P,y*.8,x/n.n*.95,0,.75))}}const w=new Map;for(const n of v.SEATS)n.floor===0&&n.grade!=="wheel"&&w.set(`${n.zone}:${n.row}`,[...w.get(`${n.zone}:${n.row}`)||[],n]);for(const n of w.values()){const x=n[0].a,y=[-Math.cos(x),Math.sin(x)],g=n.map(M=>({q:M,u:M.x*y[0]+M.z*y[1]})).sort((M,P)=>M.u-P.u),E=[],R=g[0].q,O=g[g.length-1].q;E.push([R.x-y[0]*.46,R.z-y[1]*.46],[O.x+y[0]*.46,O.z+y[1]*.46]);for(let M=1;M<g.length;M++)g[M].u-g[M-1].u>1&&E.push([(g[M].q.x+g[M-1].q.x)/2,(g[M].q.z+g[M-1].q.z)/2]);for(const[M,P]of E)p(M,P)!==0||!l(M,P,0,.38)||(a(M,.012,P,.07,.014,.07,x,.9),t(M,.012,P,.95,.95,x,.5))}const T=v.UPPER,$=v.UPPER_H;for(const[n,x]of[[T.east,T.east.x0+.12],[T.west,T.west.x1-.12]]){const y=Math.round((n.z1-n.z0)/2.6);for(let g=0;g<y;g++)t((n.x0+n.x1)/2,$+.015,n.z0+(g+.5)*(n.z1-n.z0)/y,(n.x1-n.x0)*.85,2.1,0,.7);a(x,$+.05,(n.z0+n.z1)/2,.02,.012,n.z1-n.z0-.4,0,.5)}{const n=T.back,x=Math.round((n.x1-n.x0)/2.8);for(let y=0;y<x;y++)t(n.x0+(y+.5)*(n.x1-n.x0)/x,$+.015,(n.z0+n.z1)/2-.3,2.4,(n.z1-n.z0)*.55,0,.6)}for(const n of[T.cornerA,T.cornerB]){const x=Math.max(1,Math.round((n.x1-n.x0)/3.2)),y=Math.max(1,Math.round((n.z1-n.z0)/3.2));for(let g=0;g<x;g++)for(let E=0;E<y;E++)t(n.x0+(g+.5)*(n.x1-n.x0)/x,$+.015,n.z0+(E+.5)*(n.z1-n.z0)/y,2.2,2.2,0,.5)}{const n=T.cornerA,x=n.x0+.1,y=T.east.x0;a((x+y)/2,$+.05,n.z1-.12,y-x-.2,.012,.02,0,.5)}for(const n of[39.7,42.35,45])for(let x=0;x<7;x++){const y=18.3+x*2.7;p(n,y)===0&&t(n,.012,y,3.6,3.6,0,.3,1)}const W=[[47.6,27.4],[51.2,31.4],[55.2,34.6],[59.6,37.2],[63.4,39.6]];for(let n=0;n+1<W.length;n++){const[x,y]=W[n],[g,E]=W[n+1],R=Math.max(1,Math.round(Math.hypot(g-x,E-y)/2.6));for(let O=0;O<R;O++){const M=x+(g-x)*O/R,P=y+(E-y)*O/R;p(M,P)===0&&l(M,P,0,.7)&&t(M,.012,P,1.9,1.9,0,.5,1)}}return{pools:o,leds:r}}const Cn=.45,ut={x0:v.DOOR.x0-Cn,x1:v.DOOR.x1+Cn,xc:(v.DOOR.x0+v.DOOR.x1)/2,open0:v.DOOR.x0-.02,open1:v.DOOR.x1+.02,wall:v.CONCERT.z0+.15,z:v.CONCERT.z0+.33,hem:.012,top:4.395,rod:4.43,overlap:.04,folds:9,near:2.5};function A0(o,r){const t=Math.max(v.DOOR.x0,Math.min(v.DOOR.x1,o));return Math.hypot(o-t,r-ut.z)}function ka(o,r){if(o&&A0(o.x,o.z)<ut.near)return 1;if(!r)return 0;if(A0(r.x,r.z)<1&&r.y<ut.top+.8)return 1;if(o&&(r.z-ut.z)*(o.z-ut.z)<0){const t=(ut.z-r.z)/(o.z-r.z),a=r.x+(o.x-r.x)*t;if(a>v.DOOR.x0-.5&&a<v.DOOR.x1+.5)return 1}return 0}function Oa(o,r,t){let a=Math.min(Math.max(t,0),.25);for(;a>1e-6;){const p=Math.min(a,.016666666666666666);a-=p;const d=r?4.2:2.4;o.vt+=(d*d*(r-o.top)-2*d*o.vt)*p,o.top+=o.vt*p,o.top<0&&([o.top,o.vt]=[0,Math.max(0,o.vt)]),o.top>1&&([o.top,o.vt]=[1,Math.min(0,o.vt)]),o.vb+=(42*(o.top-o.bot)-6.5*o.vb)*p,o.bot+=o.vb*p}return o}async function Ia(o,r){if(!r)return null;const{THREE:t,MOBILE:a}=o,p=e=>o.addTo(e),d=e=>new t.Color(e),l=v.STAGE,w=v.RUNWAY,T=v.CENTER,$=v.CONSOLE,W=new t.Vector3((l.x0+l.x1)/2,l.h,(l.z0+l.z1)/2),n=new t.Matrix4,x=new t.Quaternion,y=new t.Vector3,g=new t.Vector3,E=new t.Euler,R=new t.Vector3(0,1,0),O=new t.Vector3(0,-1,0),M={uSpill:{value:d("#6f5cff").multiplyScalar(.4)},uSea:{value:d("#ff8fc8").multiplyScalar(.05)},uStage:{value:W},uStageBox:{value:new t.Vector4((l.x0+l.x1)/2,(l.z0+l.z1)/2,(l.x1-l.x0)/2,(l.z1-l.z0)/2)},uSweepCol:{value:d("#ffffff").multiplyScalar(0)},uSweep:{value:new t.Vector4(72,40,1,0)},uSweepW:{value:2.2},uHouse:{value:d("#ffe6cf").multiplyScalar(Aa)},uLobby:{value:new t.Vector4(v.LOBBY.x0,v.LOBBY.z0,v.LOBBY.x1,v.BANNER.z)},uLobbyC:{value:d("#ffd9b5").multiplyScalar(Ea)},uBlind:{value:d("#000000")}},P={uStone:{value:null},uBanT:{value:null}};{const e=U(new t.DataTexture(new Uint8Array([128,128,128,255]),1,1));if(e.needsUpdate=!0,P.uStone.value=e,typeof document<"u"){const s=new URL("../scene/tex/f_stone.webp",import.meta.url),i=new URL(import.meta.url).searchParams.get("v");i&&s.searchParams.set("v",i),new t.TextureLoader().load(s.href,c=>{c.wrapS=c.wrapT=t.RepeatWrapping,c.colorSpace=t.SRGBColorSpace,c.anisotropy=a?2:6,P.uStone.value=U(c)})}}const K=`
uniform sampler2D uStone;
float stoneAt(vec2 p) { // 평균 1 인 돌 결(가까이 · 큰 얼룩)
  float m = max(textureLod(uStone, vec2(0.5), 10.0).g, 0.02);
  return (texture2D(uStone, p * 0.3).g / m) * (0.45 + 0.55 * texture2D(uStone, p * 0.047 + 0.37).g / m);
}`,D=(e,s=!1)=>{const i=new t.MeshStandardMaterial(e);return i.onBeforeCompile=c=>{if(Object.assign(c.uniforms,M),s&&Object.assign(c.uniforms,P),c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vCWp;`).replace("#include <project_vertex>",`#include <project_vertex>
vec4 cwp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
cwp = instanceMatrix * cwp;
#endif
vCWp = (modelMatrix * cwp).xyz;`),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vCWp;
uniform vec3 uSpill; uniform vec3 uSea; uniform vec3 uStage; uniform vec4 uStageBox; uniform vec3 uSweepCol; uniform vec4 uSweep; uniform float uSweepW; uniform vec3 uHouse; uniform vec4 uLobby; uniform vec3 uLobbyC; uniform vec3 uBlind;`).replace("#include <lights_fragment_begin>",`{
    float hwt = 0.5 * dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)) + 0.5;
    vec3 hemiIrr = mix(vec3(0.02, 0.02, 0.03), vec3(0.1, 0.09, 0.17), hwt) * 0.9;
    float kdot = max(dot(normal, normalize((viewMatrix * vec4(0.0, 0.5432, 0.8396, 0.0)).xyz)), 0.0);
    reflectedLight.indirectDiffuse += hemiIrr * BRDF_Lambert(material.diffuseColor);
    reflectedLight.directDiffuse += vec3(0.72, 0.64, 1.0) * 0.7 * kdot * BRDF_Lambert(material.diffuseColor);
  }`).replace("#include <lights_fragment_maps>","").replace("#include <lights_fragment_end>","").replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  {
    vec2 qd = max(abs(vCWp.xz - uStageBox.xy) - uStageBox.zw, 0.0);
    float d = length(qd); // 무대 네모까지(무대 앞 바닥이 가장 밝게)
    vec3 sp = uSpill * (0.08 + 0.92 / (1.0 + d * d * 0.006)) * (0.6 + 0.4 * clamp(vCWp.y * 0.25 + 0.5, 0.0, 1.0)) + uSea;
    float sw = dot(vCWp.xz - uSweep.xy, uSweep.zw);
    sp += uSweepCol * exp(-sw * sw / (uSweepW * uSweepW));
    float upF = clamp(dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)), 0.0, 1.0);
    sp += uHouse * (0.25 + 0.75 * upF);
    sp += uBlind * (0.3 + 0.7 / (1.0 + d * d * 0.004));
    vec2 lq = max(max(uLobby.xy - vCWp.xz, vCWp.xz - uLobby.zw), 0.0); // 로비 밖으로 3 ~ 4m 에 걸쳐 잦아듦
    sp += uLobbyC * exp(-dot(lq, lq) * 0.12) * (0.25 + 0.75 * upF) * step(vCWp.y, 0.6);
    totalEmissiveRadiance += sp * diffuseColor.rgb;
  }`),!s)return;const u=v.BANNER;c.fragmentShader=c.fragmentShader.replace("uniform vec3 uBlind;",`uniform vec3 uBlind;
uniform sampler2D uBanT;
${K}`).replace("#include <color_fragment>",`#include <color_fragment>
  float stK = stoneAt(vCWp.xz);
  diffuseColor.rgb *= mix(1.0, stK, 0.9);`).replace("#include <opaque_fragment>",`{
    vec3 V = normalize(vCWp - cameraPosition);
    float cs = clamp(-V.y, 0.0, 1.0);
    float fr = (0.035 + 0.5 * pow(1.0 - cs, 3.2)) * clamp(1.5 - 0.5 * stK, 0.6, 1.3);
    vec3 R = normalize(vec3(V.x + (stK - 1.0) * 0.012, -V.y, V.z));
    // 입구 걸개(북쪽을 봄): 거친 바닥이라 위아래로 길게 번짐
    float t = (${_(u.z)} - vCWp.z) / max(R.z, 0.02);
    vec3 h = vCWp + R * t;
    vec2 uv = vec2(0.5 - (h.x - ${_(u.x)}) / ${_(u.w)}, (h.y - ${_(u.y-u.h/2)}) / ${_(u.h)});
    vec2 b = vec2(0.03 + 0.006 * t, 0.1 + 0.02 * t);
    vec2 e = smoothstep(-b, b * 0.7, uv) * smoothstep(1.0 + b, 1.0 - b * 0.7, uv);
    vec2 q = clamp(uv, 0.0, 1.0);
    float tx = textureLod(uBanT, q, 0.0).a;
    vec3 ban = mix(mix(vec3(0.05, 0.03, 0.10), vec3(0.32, 0.12, 0.42), smoothstep(0.0, 1.2, q.y)), vec3(1.0, 0.95, 1.0), tx);
    float inL = step(0.0, R.z) * step(vCWp.z, ${_(u.z)}) * step(cameraPosition.z, ${_(u.z)}) * smoothstep(uLobby.z + 1.5, uLobby.z - 0.5, vCWp.x);
    outgoingLight += ban * e.x * e.y * inL * fr;
    // 로비 서쪽 벽등(따뜻한 빛 기둥)
    float tw = (${_(v.CONCERT.x0+.17)} - vCWp.x) / min(R.x, -0.02);
    vec3 w = vCWp + R * tw;
    float ci = w.z - ${_(v.CONCERT.z0+6)};
    float step5 = ${_((v.CONCERT.z1-v.CONCERT.z0-12)/8)};
    float near = ci - step5 * floor(ci / step5 + 0.5);
    float vv = clamp((w.y - 1.2) / 8.1, 0.0, 1.0);
    float ww = 0.1 + 0.85 * pow(vv, 0.62);
    float a = exp(-pow(abs(near) / 1.7 / ww, 2.0) * 1.7) * pow(1.0 - vv, 1.7) * smoothstep(0.0, 0.05, vv);
    outgoingLight += vec3(0.42, 0.233, 0.115) * a * fr * step(R.x, -0.02) * step(w.z, ${_(u.z)}) * step(${_(v.CONCERT.z0)}, w.z);
  }
  #include <opaque_fragment>`)},i.customProgramCacheKey=()=>s?"concert-floor1":"concert-spill2",i},re=(()=>{const e=new t.BoxGeometry(1,1,1);e.translate(0,.5,0);const s=e.getAttribute("normal"),i=new Float32Array(s.count*3);for(let c=0;c<s.count;c++){const u=s.getY(c)>.5?1:s.getY(c)<-.5?.2:.5;i.set([u,u,u],c*3)}return e.setAttribute("color",new t.BufferAttribute(i,3)),e})(),J=[],ne={seat:"#25222f",aisle:"#2d2a38",upper:"#2a2734",stair:"#33303f",stage:"#0d0c12",console:"#15141b",speaker:"#09090c",runwayStep:"#2a2734"};for(const e of v.SOLIDS)if(e.kind==="strip")J.push({x:e.cx,z:e.cz,ang:Math.atan2(-e.rz,e.rx),w:e.hu*2,d:e.hv*2,y0:0,h:e.h,col:e.aisle?ne.aisle:ne.seat});else if(e.kind==="box"){const s=e.part==="stage"||e.part==="runway-line"?ne.stage:e.part==="console"?ne.console:e.part==="runway-step"?ne.runwayStep:ne.upper;J.push({x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2,ang:0,w:e.x1-e.x0,d:e.z1-e.z0,y0:0,h:e.h,col:s})}else if(e.kind==="stair"){const s=e.axis==="x"?e.x1-e.x0:e.z1-e.z0;for(let i=1;i<=e.n;i++){const c=e.up>0?(i-1)/e.n:(e.n-i)/e.n,u=c+1/e.n,f=e.h0+i*(e.h1-e.h0)/e.n;e.axis==="x"?J.push({x:e.x0+(c+u)/2*s,z:(e.z0+e.z1)/2,ang:0,w:s/e.n,d:e.z1-e.z0,y0:0,h:f,col:ne.stair}):J.push({x:(e.x0+e.x1)/2,z:e.z0+(c+u)/2*s,ang:0,w:e.x1-e.x0,d:s/e.n,y0:0,h:f,col:ne.stair})}}{const e=v.DOOR,s=v.DOOR_GAP,i=(s.z0+s.z1)/2,c=s.z1-s.z0+.3;J.push({x:e.x0-.15,z:i,ang:0,w:.3,d:c,y0:0,h:e.h+.3,col:"#141320"}),J.push({x:e.x1+.15,z:i,ang:0,w:.3,d:c,y0:0,h:e.h+.3,col:"#141320"}),J.push({x:(e.x0+e.x1)/2,z:i,ang:0,w:e.x1-e.x0,d:c,y0:e.h,h:.3,col:"#0d0c14"}),J.push({x:(e.x0+e.x1)/2,z:i,ang:0,w:e.x1-e.x0,d:c,y0:-.05,h:.052,col:"#121119"})}for(const e of v.SPEAKERS)J.push({x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2,ang:0,w:e.x1-e.x0,d:e.z1-e.z0,y0:0,h:1.7,col:ne.speaker});const Ve=U(D({vertexColors:!0,roughness:.92,metalness:0})),je=new t.InstancedMesh(re,Ve,J.length);J.forEach((e,s)=>{x.setFromAxisAngle(R,e.ang),n.compose(y.set(e.x,e.y0,e.z),x,g.set(e.w,e.h,e.d)),je.setMatrixAt(s,n),je.setColorAt(s,d(e.col))}),je.name="concert:terraces",p(je);const _e=Ba(),ft=new t.InstancedMesh(new t.BoxGeometry(1,1,1),U(new t.MeshBasicMaterial({color:"#ffffff"})),_e.leds.length),q=new t.Color;_e.leds.forEach((e,s)=>{x.setFromAxisAngle(R,e.a),n.compose(y.set(e.x,e.y,e.z),x,g.set(e.sx,e.sy,e.sz)),ft.setMatrixAt(s,n),ft.setColorAt(s,q.set(po.led).multiplyScalar(Ta*e.k))}),ft.name="concert:step-lights",p(ft);const qe=[],ye=v.CONCERT;for(let e=0;e<9;e++){const s=ye.z0+6+e*(ye.z1-ye.z0-12)/8;qe.push([ye.x0+.17,s,Math.PI/2,s<v.BANNER.z?1:0],[ye.x1-.17,s,-Math.PI/2,0])}for(let e=0;e<8;e++)qe.push([ye.x0+14+e*(ye.x1-ye.x0-22)/7,ye.z0+.17,0,0]);qe.push([v.DOOR.x1+2.9,ye.z0+.17,0,1]);const Jt=U(new t.ShaderMaterial({uniforms:{uCol:{value:d("#4b3bd0").multiplyScalar(.5)},uWarm:{value:d("#ffc48e").multiplyScalar(.42)}},vertexShader:"varying vec2 vUv; varying float vWarm; void main(){ vUv = uv; vWarm = instanceColor.r; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }",fragmentShader:`uniform vec3 uCol, uWarm; varying vec2 vUv; varying float vWarm;
      void main(){ // 벽 밑 등이 위로 퍼지는 모양(정원 벽등과 같은 결): 밑은 좁고 밝게, 위로 갈수록 넓고 옅게
        float x = abs(vUv.x - 0.5) * 2.0; float v = clamp(vUv.y, 0.0, 1.0); // 판 가장자리 점은 uv 가 0~1 을 살짝 벗어남 → pow(음수) = 숫자 아님 → 번짐이 화면 전체를 비움
        float w = 0.07 + 0.8 * pow(v, 0.62);
        float a = exp(-pow(x / w, 2.6) * 1.7) * pow(1.0 - v, 1.7) * smoothstep(0.0, 0.012, v) * (0.62 + 1.5 * exp(-v * 11.0)) * (1.0 - smoothstep(0.82, 1.0, x));
        gl_FragColor = vec4(mix(uCol, uWarm, vWarm) * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})),pt=new t.InstancedMesh(new t.PlaneGeometry(3.4,9).translate(0,4.5,0),Jt,qe.length);qe.forEach(([e,s,i,c],u)=>{x.setFromAxisAngle(R,i),n.compose(y.set(e,c?1.2:6.2,s),x,g.set(1,c?.9:1,1)),pt.setMatrixAt(u,n),pt.setColorAt(u,q.setRGB(c,0,0))}),pt.name="concert:wall-wash",p(pt);const Xe=[],Ye=v.UPPER_H,ae=v.UPPER;Xe.push({x:ae.east.x0+.05,z:(ae.east.z0+ae.east.z1)/2,ang:Math.PI/2,len:ae.east.z1-ae.east.z0,y:Ye}),Xe.push({x:ae.west.x1-.05,z:(ae.west.z0+ae.west.z1)/2,ang:Math.PI/2,len:ae.west.z1-ae.west.z0,y:Ye}),Xe.push({x:(ae.cornerA.x0+.1+ae.cornerA.x1)/2,z:ae.cornerA.z1-.05,ang:0,len:ae.cornerA.x1-ae.cornerA.x0-.2-(ae.cornerA.x1-ae.east.x0),y:Ye});const T0=new t.InstancedMesh(new t.BoxGeometry(1,1,.06).translate(0,.5,0),U(D({color:"#2a2833",roughness:.5,metalness:.4})),Xe.length);Xe.forEach((e,s)=>{x.setFromAxisAngle(R,e.ang),n.compose(y.set(e.x,e.y,e.z),x,g.set(Math.max(.1,e.len),1,1)),T0.setMatrixAt(s,n)}),T0.name="concert:rails",p(T0);const zn=(()=>{const e=[],s=(u,f,m,h,z,C,b=0,A=1)=>{const k=new t.BoxGeometry(u,f,m);b&&k.rotateX(b),k.translate(h,z,C);const I=k.getAttribute("position").count,F=new Float32Array(I*3).fill(A);return k.setAttribute("color",new t.BufferAttribute(F,3)),k.index?k.toNonIndexed():k};e.push(s(.46,.09,.44,0,.43,.02,0,1)),e.push(s(.46,.52,.07,0,.72,-.2,-.12,1)),e.push(s(.05,.62,.48,-.255,.31,-.01,0,.42)),e.push(s(.05,.62,.48,.255,.31,-.01,0,.42));const i=["position","normal","color"],c=new t.BufferGeometry;for(const u of i){const f=e.map(C=>C.getAttribute(u).array),m=f.reduce((C,b)=>C+b.length,0),h=new Float32Array(m);let z=0;for(const C of f)h.set(C,z),z+=C.length;c.setAttribute(u,new t.BufferAttribute(h,3))}return c})(),Sn={vip:"#4a2f6e",general:"#202a4c",wheel:"#9aa3ad"},An=U(D({vertexColors:!0,roughness:.78,metalness:0})),At=new t.InstancedMesh(zn,An,v.SEATS.length);v.SEATS.forEach((e,s)=>{x.setFromAxisAngle(R,e.a),n.compose(y.set(e.x,e.floor,e.z),x,g.set(1,1,1)),At.setMatrixAt(s,n),At.setColorAt(s,d(Sn[e.grade]))}),At.name="concert:chairs",p(At);const P0=new t.Mesh(new t.PlaneGeometry(v.CONCERT.x1-v.CONCERT.x0,v.CONCERT.z1-v.CONCERT.z0).rotateX(-Math.PI/2),U(D({color:"#1e1b27",roughness:.95},!0)));P0.position.set((v.CONCERT.x0+v.CONCERT.x1)/2,.004,(v.CONCERT.z0+v.CONCERT.z1)/2),P0.name="concert:floor",p(P0);const ee={uTime:{value:0},uA:{value:d(Ht.spread[0])},uB:{value:d(Ht.spread[1])},uC:{value:d(Ht.spread[2])},uLevel:{value:.8},uMode:{value:0},uFlash:{value:0},uBeat:{value:0},uWash:{value:d("#000000")},uPetal:{value:0}},vo=`
    uniform float uTime, uBeat, uLevel, uMode, uFlash; uniform vec3 uA, uB, uC, uWash; varying vec2 vUv;
    vec3 ledPattern(vec2 uv, float aspect) {
      float g = 0.5 + 0.5 * sin(uv.x * 3.1 * aspect * 0.3 + uTime * ${_(Ne(.35))}) * cos(uv.y * 2.2 - uTime * ${_(Ne(.21))});
      vec3 calm = mix(uA, uC, g) * (0.55 + 0.45 * smoothstep(0.0, 1.0, uv.y));
      calm += uB * 0.22 * pow(max(0.0, 0.5 + 0.5 * sin(uv.x * 9.0 * aspect * 0.3 - uTime * ${_(Ne(.6))} + uv.y * 4.0)), 6.0);
      float cols = pow(0.5 + 0.5 * cos((uv.x * aspect * 0.3 * 3.5 - uTime * ${_(un(.12))}) * 6.2832), 5.0);
      float rise = pow(1.0 - uv.y, 2.0) * (0.5 + 0.5 * sin(uv.x * aspect * 0.3 * 12.566 + uTime * ${_(Ne(.6))}));
      float bp = 0.8 + 0.2 * exp(-fract(uBeat) * 5.0);
      vec3 hype = (mix(uA * 0.4, uC, cols) + uB * 0.3 * rise) * bp;
      return mix(calm, hype, uMode);
    }`,xo=(e,s)=>U(new t.ShaderMaterial({uniforms:ee,vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`${vo}
void main(){ ${e.replace(/ASPECT/g,s.toFixed(3))} 
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})),E0={uMainT:{value:null},uCamMix:{value:0},uPetal:ee.uPetal},mo=l.x1-l.x0-1,ho=8.6,Tn=`
    varying vec3 vWp; uniform sampler2D uMainT; uniform float uCamMix, uPetal;
    vec3 ledMirror() {
      vec3 V = normalize(vWp - cameraPosition);
      vec2 pc = floor(vWp.xz * vec2(0.5, 1.0));
      vec2 tl = fract(sin(vec2(dot(pc, vec2(127.1, 311.7)), dot(pc, vec2(269.5, 183.3)))) * 43758.5453) - 0.5;
      vec3 N = normalize(vec3(tl.x * 0.012, 1.0, tl.y * 0.012));
      vec3 R = reflect(V, N);
      float t = (${_(l.z1-.25)} - vWp.z) / max(R.z, 0.02);
      vec3 h = vWp + R * t;
      vec2 uv = vec2(0.5 - (h.x - ${_((l.x0+l.x1)/2)}) / ${_(mo)}, (h.y - ${_(l.h+.6)}) / ${_(ho)});
      float b = 0.02 + 0.004 * t;
      vec2 e = smoothstep(vec2(-b), vec2(b * 0.6), uv) * smoothstep(vec2(1.0 + b), vec2(1.0 - b * 0.6), uv);
      vec2 q = clamp(uv, 0.0, 1.0);
      vec3 base = ledPattern(q, ${_(mo/ho)}) * uLevel;
      base = mix(base, vec3(0.5, 0.3, 0.48) * (0.35 + 0.65 * uLevel), uPetal * 0.7);
      float tx = textureLod(uMainT, q, 0.0).a * (1.0 - smoothstep(0.0, 0.4, uCamMix));
      vec3 c = mix(base * 0.55, vec3(0.32 + 0.72 * uLevel) + base * 0.18, tx) + vec3(uFlash * 0.8);
      float cs = clamp(-V.y, 0.0, 1.0);
      vec2 sm = abs(fract(vWp.xz * vec2(0.5, 1.0)) - 0.5); // 판 이음새
      float seam = 1.0 - 0.5 * max(smoothstep(0.4965, 0.499, sm.x), smoothstep(0.493, 0.498, sm.y)) * smoothstep(26.0, 8.0, length(vWp - cameraPosition));
      return c * (0.06 + 0.62 * pow(1.0 - cs, 2.6)) * e.x * e.y * step(0.0, R.z) * step(cameraPosition.z, ${_(l.z1-.3)}) * seam;
    }`,B0=(e,s)=>U(new t.ShaderMaterial({uniforms:{...ee,...E0},vertexShader:"varying vec2 vUv; varying vec3 vWp; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",fragmentShader:`${vo}
${Tn}
void main(){ ${e.replace(/ASPECT/g,s.toFixed(3)).replace("gl_FragColor = vec4(c, 1.0);","gl_FragColor = vec4(c + ledMirror(), 1.0);")} 
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})),k0=new t.Mesh(new t.PlaneGeometry(l.x1-l.x0,l.z1-l.z0).rotateX(-Math.PI/2),B0("vec2 wq = (vUv - 0.5) * vec2(1.0, 2.2); float wash = exp(-dot(wq, wq) * 3.0); vec3 c = ledPattern(vUv, ASPECT) * 0.16 * uLevel + uWash * (0.25 + 0.75 * wash) + vec3(uFlash * 0.25); gl_FragColor = vec4(c, 1.0);",(l.x1-l.x0)/(l.z1-l.z0)));k0.position.set((l.x0+l.x1)/2,l.h+.006,(l.z0+l.z1)/2),k0.name="concert:stage-top",p(k0);const Pn=(()=>{const s=[],i=[],c=[],u=w.w/2;for(let h=0;h<=120;h++){const z=h/120*Math.PI*2,C=Math.cos(z),b=Math.sin(z),A=C/w.rx,k=b/w.rz,I=Math.hypot(A,k),F=A/I*u,L=k/I*u,H=w.x+w.rx*C,st=w.z+w.rz*b;if(s.push(H+F,w.h,st+L,H-F,w.h,st-L),i.push(h/120,1,h/120,0),h<120){const ze=h*2;c.push(ze,ze+1,ze+2,ze+1,ze+3,ze+2)}}const f=v.RUNWAY_LINE;if(f){const h=s.length/3,z=T.z+T.r,C=l.z0,b=(C-z)/59;s.push(f.x0,w.h,z,f.x1,w.h,z,f.x0,w.h,C,f.x1,w.h,C),i.push(0,0,0,1,b,0,b,1),c.push(h,h+2,h+1,h+1,h+2,h+3)}const m=new t.BufferGeometry;return m.setAttribute("position",new t.Float32BufferAttribute(s,3)),m.setAttribute("uv",new t.Float32BufferAttribute(i,2)),m.setIndex(c),m.computeVertexNormals(),m})(),O0=new t.Mesh(Pn,B0("float edge = smoothstep(0.42, 0.5, abs(vUv.y - 0.5)); vec3 c = ledPattern(vec2(vUv.x, 0.5), 30.0) * (0.18 + 1.4 * edge) * uLevel + vec3(uFlash * 0.4 * edge); gl_FragColor = vec4(c, 1.0);",1));O0.position.y=.006,O0.name="concert:runway-top",p(O0);const En=(()=>{const s=[],i=[],c=w.w/2;for(const f of[1,-1]){const m=s.length/3;for(let h=0;h<=120;h++){const z=h/120*Math.PI*2,C=Math.cos(z),b=Math.sin(z),A=C/w.rx,k=b/w.rz,I=Math.hypot(A,k),F=w.x+w.rx*C+f*(A/I)*c,L=w.z+w.rz*b+f*(k/I)*c;if(s.push(F,0,L,F,w.h,L),h<120){const H=m+h*2;f>0?i.push(H,H+1,H+2,H+1,H+3,H+2):i.push(H,H+2,H+1,H+1,H+2,H+3)}}}const u=new t.BufferGeometry;return u.setAttribute("position",new t.Float32BufferAttribute(s,3)),u.setIndex(i),u.computeVertexNormals(),u})(),wo=new t.Mesh(En,U(D({color:"#0e0d14",roughness:.6,side:t.DoubleSide})));wo.name="concert:runway-side",p(wo);const R0=new t.Mesh(new t.CylinderGeometry(T.r,T.r,T.h,64,1,!0).translate(0,T.h/2,0),U(D({color:"#0e0d14",roughness:.6,side:t.DoubleSide})));R0.position.set(T.x,0,T.z),R0.name="concert:center-side",p(R0);const N0=new t.Mesh(new t.CircleGeometry(T.r,64).rotateX(-Math.PI/2),B0(`vec2 q = vUv - 0.5; float r = length(q) * 2.0; float ring = smoothstep(0.9, 0.97, r) + 0.3 * pow(0.5 + 0.5 * cos((r * 4.0 - uTime * ${_(un(.6))}) * 6.2832), 6.0) * uMode; vec3 c = ledPattern(vec2(atan(q.y, q.x) / 6.2832 + 0.5, r), 6.0) * (0.14 + 1.3 * ring) * uLevel + vec3(uFlash * 0.3); gl_FragColor = vec4(c, 1.0);`,1));N0.position.set(T.x,T.h+.016,T.z),N0.name="concert:center-top",p(N0);const yo=new t.Mesh(new t.BoxGeometry(l.x1-l.x0,.05,.05),xo("vec3 c = ledPattern(vec2(vUv.x, 0.6), 40.0) * 1.6 * uLevel + vec3(uFlash * 0.5); gl_FragColor = vec4(c, 1.0);",1));yo.position.set((l.x0+l.x1)/2,l.h-.03,l.z0-.03),p(yo);const Bn=o.SANS||'"Walk Sans", system-ui, sans-serif',e0=(e,s)=>`${e} ${s}px ${Bn}`;try{o.fontJob&&await Promise.race([o.fontJob,new Promise(e=>setTimeout(e,2e3))])}catch{}const t0=(e,s,i)=>{const c=o.canvas(e,s),u=o.ctx2d(c);return u.clearRect(0,0,e,s),u.fillStyle="#fff",u.textAlign="center",u.textBaseline="middle",i(u,e,s),o.texOf(c,{mip:!0,srgb:!1})},vt=(e,s,i,c,u)=>{let f=c;for(e.font=e0(i,f);e.measureText(s).width>u&&f>8;)f-=2,e.font=e0(i,f);return f},go=(e,s,i,c,u)=>{let f=o.canvas(e,s);const m=o.ctx2d(f);m.clearRect(0,0,e,s),m.fillStyle="#fff",m.textAlign="center",m.textBaseline="middle",i(m,e,s);for(const[h,z]of[...c.map(C=>[C,0]),...u.map(C=>[0,C])]){const C=o.canvas(e,s),b=o.ctx2d(C);b.clearRect(0,0,e,s),b.globalCompositeOperation="lighter",b.globalAlpha=.5,b.drawImage(f,-h,-z),b.drawImage(f,h,z),f=C}return t0(e,s,h=>h.drawImage(f,0,0))},dt=l.x1-l.x0-1,Ze=8.6,bo=(e,s,i)=>{const c=vt(e,"RESCENE",800,Math.round(i*.3),s*.62);e.font=e0(800,c),"letterSpacing"in e&&(e.letterSpacing=`${Math.round(c*.12)}px`),e.fillText("RESCENE",s/2,i*.46),"letterSpacing"in e&&(e.letterSpacing="0px"),vt(e,Kt,600,Math.round(i*.075),s*.78),e.fillText(Kt,s/2,i*.7)},kn=U(t0(2048,Math.round(2048*Ze/dt),bo)),On=e=>`float t = texture2D(${e}, vUv).a; vec3 base = ledPattern(vUv, ASPECT) * uLevel; vec3 c = mix(base * 0.55, vec3(1.0) * (0.32 + 0.72 * uLevel) + base * 0.18, t) + vec3(uFlash * 0.8); gl_FragColor = vec4(c, 1.0);`,Mo=(e,s,i,c)=>{const u=xo(On("uTex"),c);return u.uniforms={...ee,uTex:{value:e}},u.fragmentShader=u.fragmentShader.replace("varying vec2 vUv;","varying vec2 vUv; uniform sampler2D uTex;"),new t.Mesh(new t.PlaneGeometry(s,i),u)},Qe=320,We=Math.round(Qe*Ze/dt),Co=o.canvas(Qe,We),he=o.ctx2d(Co);he.fillStyle="#000",he.fillRect(0,0,Qe,We);const zo=U(o.texOf(Co,{mip:!1,srgb:!0})),o0={uCam:{value:zo},uCamMix:E0.uCamMix};E0.uMainT.value=U(go(384,Math.round(384*Ze/dt),bo,[.6,1.2,2.4],[.7,1.4,2.8,5.6]));const ge=Mo(kn,dt,Ze,dt/Ze);Object.assign(ge.material.uniforms,o0),ge.material.fragmentShader=ge.material.fragmentShader.replace("uniform sampler2D uTex;","uniform sampler2D uTex; uniform sampler2D uCam; uniform float uCamMix;").replace("texture2D(uTex, vUv).a;","texture2D(uTex, vUv).a * (1.0 - smoothstep(0.0, 0.4, uCamMix));").replace("gl_FragColor = vec4(c, 1.0);","vec3 cam = texture2D(uCam, vUv).rgb; c = mix(c, cam * 1.25 + base * 0.08, smoothstep(0.42, 0.95, uCamMix)); gl_FragColor = vec4(c, 1.0);"),ge.material.uniforms.uPetal=ee.uPetal,ge.material.fragmentShader=ge.material.fragmentShader.replace("void main(){",`uniform float uPetal;
    vec3 petalArt(vec2 uv, float aspect) {
      vec2 q = (uv - vec2(0.5, 0.5)) * vec2(aspect, 1.0);
      float r = length(q);
      float th = atan(q.y, q.x);
      float rot = uTime * ${_(Ne(.09))};
      float k1 = 0.5 + 0.5 * cos(5.0 * (th - rot));
      float k2 = 0.5 + 0.5 * cos(5.0 * (th + rot * 0.6) + 3.1416);
      float grow = 0.55 + 0.45 * uPetal;
      float e1 = 0.46 * grow * (0.42 + 0.58 * sqrt(k1));
      float e2 = 0.3 * grow * (0.42 + 0.58 * sqrt(k2));
      float f1 = smoothstep(e1, e1 - 0.07, r);
      float f2 = smoothstep(e2, e2 - 0.06, r);
      vec3 pink = vec3(1.0, 0.42, 0.7);
      vec3 pearl = vec3(1.0, 0.9, 0.94);
      vec3 lav = vec3(0.62, 0.5, 1.0);
      return pink * f1 * (0.25 + 0.75 * smoothstep(0.0, e1, r)) * 0.8 + pearl * f2 * 0.42 + lav * 0.22 * smoothstep(0.75, 0.0, r);
    }
    void main(){`).replace(/vec3 base = ledPattern\(vUv, ([0-9.]+)\) \* uLevel;/,(e,s)=>`${e} base = mix(base, petalArt(vUv, ${s}) * (0.35 + 0.65 * uLevel), uPetal);`),ge.position.set((l.x0+l.x1)/2,l.h+.6+Ze/2,l.z1-.25),ge.rotation.y=Math.PI,ge.name="concert:led-main",p(ge);const Rn=U(t0(1024,1365,(e,s,i)=>{const c=vt(e,"RESCENE",800,170,s*.8);e.font=e0(800,c),e.fillText("RESCENE",s/2,i*.84)}));for(const e of[-1,1]){const s=e<0?l.x0-3.6:l.x1+3.6,i=Mo(Rn,4.6,6.13,4.6/6.13);i.position.set(s,7.3,l.z0+1.2),i.rotation.y=Math.PI+e*-.22,i.name="concert:led-side",p(i)}const Nn=U(new t.MeshStandardMaterial({color:"#07070a",roughness:.8})),So=new t.Mesh(new t.BoxGeometry(dt+.5,Ze+.5,.3),Nn);So.position.set(ge.position.x,ge.position.y,l.z1+0),p(So);const ve=Sa(),Je=[],Tt=(e,s,i,c,u,f=.42)=>Je.push({x:(e+s)/2,y:i,z:(c+u)/2,w:Math.max(f,s-e),h:f,d:Math.max(f,u-c)});Tt(l.x0-1.2,l.x1+1.2,11+.32,l.z0+.3,l.z0+.7),Tt(l.x0-1.2,l.x1+1.2,11.5+.32,l.z1-1.6,l.z1-1.2),Tt(l.x0-1.2,l.x0-.8,11.3,l.z0+.3,l.z1-1.2),Tt(l.x1+.8,l.x1+1.2,11.3,l.z0+.3,l.z1-1.2),Tt(W.x-12.5,W.x+12.5,12.2+.32,w.z-5.7,w.z-5.3);for(const e of ve)e.kind!=="floor"&&Je.push({x:e.x,y:e.y-.05,z:e.z,w:.32,h:.45,d:.32});for(const e of ve)e.kind==="floor"&&Je.push({x:e.x,y:l.h+.18,z:e.z+.15,w:.34,h:.36,d:.34});for(const[e,s,i]of[[l.x0,l.z0+.5,11.3],[l.x1,l.z0+.5,11.3],[l.x0,l.z1-1.4,11.8],[l.x1,l.z1-1.4,11.8],[W.x-12,w.z-5.5,12.5],[W.x+12,w.z-5.5,12.5]])Je.push({x:e,y:(i+v.CONCERT.ceil)/2,z:s,w:.04,h:v.CONCERT.ceil-i,d:.04});for(const e of[-1,1]){const s=e<0?l.x0-1.6:l.x1+1.6;for(let i=0;i<8;i++)Je.push({x:s,y:10.2-i*.5,z:l.z0-.2-i*i*.012,w:1.15,h:.46,d:.72,tilt:i*.035})}const L0=new t.InstancedMesh(new t.BoxGeometry(1,1,1),U(D({color:"#1b1a22",roughness:.55,metalness:.5})),Je.length);Je.forEach((e,s)=>{x.setFromEuler(E.set(e.tilt||0,0,0)),n.compose(y.set(e.x,e.y,e.z),x,g.set(e.w,e.h,e.d)),L0.setMatrixAt(s,n)}),L0.name="concert:rig",p(L0);const Ln=new t.CylinderGeometry(.06,1,1,a?12:18,6,!0).translate(0,-.5,0),_n=U(new t.ShaderMaterial({uniforms:{uLevel:{value:1},uTime:ee.uTime},vertexShader:`uniform float uTime; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vNear; varying float vHaze;
      void main(){
        vT = 1.0 - uv.y;
        mat4 M = modelMatrix * instanceMatrix;
        vec4 wp = M * vec4(position, 1.0);
        vec3 O = (M * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 A = normalize((M * vec4(0.0, -1.0, 0.0, 0.0)).xyz);
        vec3 r = wp.xyz - O; r -= dot(r, A) * A; // 줄기 가운데 선에서 바깥쪽(늘린 크기에 상관없는 법선)
        vN = normalize(r + vec3(1e-5));
        vV = normalize(cameraPosition - wp.xyz);
        vNear = smoothstep(3.0, 12.0, distance(cameraPosition, wp.xyz)); // 눈앞(빛줄기 속)은 옅게 — 화면 전체가 뿌옇게 덮이지 않게
        vHaze = 0.74 + 0.26 * sin(wp.x * 0.31 + wp.y * 0.47 + uTime * ${_(Ne(.32))}) * sin(wp.z * 0.27 - wp.y * 0.23 - uTime * ${_(Ne(.21))});
        vCol = instanceColor;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,fragmentShader:`uniform float uLevel; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vNear; varying float vHaze;
      void main(){
        float edge = pow(clamp(abs(dot(normalize(vN + 1e-5), normalize(vV + 1e-5))), 0.0, 1.0), 1.7);
        float fade = (pow(clamp(1.0 - vT, 0.0, 1.0), 1.5) + 0.35 * exp(-vT * 12.0)) * smoothstep(0.0, 0.03, vT);
        gl_FragColor = vec4(vCol * edge * fade * vNear * vHaze * uLevel * 0.72, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending,side:t.DoubleSide})),n0=a?8:16,Ao=ve.length,_0=ve.length+n0,ce=new t.InstancedMesh(Ln,_n,ve.length+n0+1);ce.instanceMatrix.setUsage(t.DynamicDrawUsage),ce.frustumCulled=!1;for(let e=0;e<ce.count;e++)ce.setColorAt(e,d("#ffffff"));ce.name="concert:beams",p(ce);const W0=e=>U(new t.ShaderMaterial({vertexShader:"varying vec2 vUv; varying vec3 vCol; void main(){ vUv = uv; vCol = instanceColor; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }",fragmentShader:`varying vec2 vUv; varying vec3 vCol; void main(){ float r = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - r), ${e.toFixed(1)}); gl_FragColor = vec4(vCol * a, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})),de=new t.InstancedMesh(new t.PlaneGeometry(1,1).rotateX(-Math.PI/2),W0(1.6),ve.length+1);de.instanceMatrix.setUsage(t.DynamicDrawUsage),de.frustumCulled=!1;for(let e=0;e<de.count;e++)de.setColorAt(e,d("#000000"));de.name="concert:pools",p(de);const a0=[.1,.25,.4,.6,.75,.9].map(e=>[l.x0+(l.x1-l.x0)*e,11-.38,l.z0+.32]),I0=ve.length,To=ve.length+1,Po=ve.length+1+a0.length,se=new t.InstancedMesh(new t.PlaneGeometry(1,1),W0(2.2),ve.length+2+a0.length);se.instanceMatrix.setUsage(t.DynamicDrawUsage),se.frustumCulled=!1;for(let e=0;e<se.count;e++)se.setColorAt(e,d("#000000"));se.name="concert:lens",p(se);const Eo=a?36:56,Bo=a?14:22,ko=a?200:360,Oo=a?0:10,s0=4*Eo+6*Bo+ko+Oo,et=new t.InstancedBufferGeometry;et.setAttribute("position",new t.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)),et.setIndex([0,1,2,0,2,3]);{const e=new Float32Array(s0),s=new Float32Array(s0*4),i=new Float32Array(s0*3);let c=11;const u=()=>(c=c*16807%2147483647)/2147483647;let f=0;const m=(z,C,b,A)=>{e[f]=z,s.set([u(),u(),u(),u()],f*4),i.set([C,b,A],f*3),f++},h=l.x1-l.x0;for(const z of[.17,.39,.61,.83])for(let C=0;C<Eo;C++)m(0,l.x0+h*z,l.h+.05,l.z0+.3);for(const z of[.08,.25,.42,.58,.75,.92])for(let C=0;C<Bo;C++)m(1,l.x0+h*z,l.h,l.z0+.6);for(let z=0;z<ko;z++)m(2,58+u()*30,11.2+u()*2.2,33+u()*30);for(let z=0;z<Oo;z++)m(3,l.x0+2+u()*(h-4),2.5+u()*4.5,l.z0-3+u()*5);et.setAttribute("iKind",new t.InstancedBufferAttribute(e,1)),et.setAttribute("iSeed",new t.InstancedBufferAttribute(s,4)),et.setAttribute("iBase",new t.InstancedBufferAttribute(i,3))}et.instanceCount=s0;const Pt={uT:ee.uTime,uSpark:{value:new t.Vector2(-1,C0*j)},uCO2:{value:-1},uConf:{value:-1},uSparkC:{value:d("#fff0dc").multiplyScalar(2)},uCO2C:{value:d("#f1ecff").multiplyScalar(.5)},uConfC0:{value:d(ct[0]).multiplyScalar(.85)},uConfC1:{value:d(ct[2]).multiplyScalar(.72)},uConfC2:{value:d("#c7b4ff").multiplyScalar(.72)},uHazeC:{value:d("#000000")}},F0=new t.Mesh(et,U(new t.ShaderMaterial({uniforms:Pt,vertexShader:`attribute float iKind; attribute vec4 iSeed; attribute vec3 iBase;
      uniform float uT, uCO2, uConf; uniform vec2 uSpark; uniform vec3 uSparkC, uCO2C, uConfC0, uConfC1, uConfC2, uHazeC;
      varying vec2 vQ; varying vec3 vCol; varying float vKind;
      void main(){
        vec3 Rv = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 Uv = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 P = iBase;
        vec2 sz = vec2(0.0);
        vec3 col = vec3(0.0);
        vQ = position.xy;
        vKind = iKind;
        if (iKind < 0.5) {
          // 콜드 스파클: 분수마다 불똥이 0.85 ~ 1.35초 살며 계속 다시 튐(뿜는 동안만) — 위로 5.6 ~ 7.2m/s, 중력으로 떨어지며 사그라듦
          float L = 0.85 + 0.5 * iSeed.w;
          float age = uSpark.x - iSeed.x * L;
          if (uSpark.x >= 0.0 && age >= 0.0) {
            float a = mod(age, L);
            float born = uSpark.x - a;
            if (born <= uSpark.y) {
              float ang = iSeed.z * 6.2832;
              float hs = 0.25 + 0.45 * iSeed.y;
              vec3 v = vec3(cos(ang) * hs, 5.6 + 1.6 * iSeed.y, sin(ang) * hs);
              P = iBase + v * a + vec3(0.0, -4.9 * a * a, 0.0);
              float life = 1.0 - a / L;
              col = uSparkC * pow(life, 1.4) * smoothstep(0.0, 0.15, born) * smoothstep(uSpark.y, uSpark.y - 0.5, born);
              sz = vec2(0.065, 0.065 + abs(v.y - 9.8 * a) * 0.02); // 세로로 살짝 늘림(불똥 꼬리)
            }
          }
        } else if (iKind < 1.5) {
          // CO2: 1.1초 뿜는 동안 나온 연기 덩이가 7m 까지 솟으며 커지고 2.4초에 흩어짐
          float a = uCO2 - iSeed.x * ${_(fa)};
          if (uCO2 >= 0.0 && a >= 0.0 && a < 2.4) {
            float rise = 7.0 * (1.0 - exp(-a * 1.9));
            P = iBase + vec3((iSeed.y - 0.5) * 0.6 * a, rise + iSeed.z * 0.5, (iSeed.w - 0.5) * 0.6 * a);
            sz = vec2(0.6 + 2.8 * (1.0 - exp(-a * 1.5)));
            col = uCO2C * pow(1.0 - a / 2.4, 1.6) * (0.5 + 0.5 * exp(-a * 0.9));
          }
        } else if (iKind < 2.5) {
          // 꽃잎 · 컨페티: 3초에 걸쳐 차례로 떨어지기 시작 · 0.85 ~ 1.3m/s · 좌우로 흔들리며 팔랑(폭 · 반짝임이 뒤집힘을 따라)
          float a = uConf - iSeed.x * 3.0;
          if (uConf >= 0.0 && a >= 0.0) {
            float y = iBase.y - (0.85 + 0.45 * iSeed.y) * a;
            if (y > 0.9) {
              float w1 = 6.2832 * (0.16 + 0.1 * iSeed.z);
              P = vec3(iBase.x + 0.7 * sin(w1 * a + iSeed.w * 6.2832), y, iBase.z + 0.45 * cos(w1 * 0.8 * a + iSeed.z * 6.2832));
              float flip = cos(6.2832 * (0.45 + 0.5 * iSeed.w) * a + iSeed.y * 6.2832);
              sz = vec2(0.15 * (0.25 + 0.75 * abs(flip)), 0.19);
              vec3 cc = iSeed.z < 0.5 ? uConfC0 : (iSeed.z < 0.8 ? uConfC1 : uConfC2);
              col = cc * (0.4 + 0.6 * flip * flip) * smoothstep(0.9, 2.4, y) * smoothstep(0.0, 0.8, a);
            }
          }
        } else {
          // 연무: 무대 앞 크고 옅은 공기 덩이가 천천히 흐름(지금 조명 색)
          float hp = iSeed.x * 6.2832 + uT * ${_(Ne(.05))};
          P = iBase + vec3(sin(hp) * 2.0, sin(2.0 * hp + iSeed.y * 3.0) * 0.5, cos(hp + iSeed.z * 3.0) * 1.0);
          sz = vec2(4.0 + 3.0 * iSeed.z);
          col = uHazeC * (0.6 + 0.4 * sin(2.0 * hp + iSeed.w * 6.0));
        }
        vCol = col;
        vec3 wp = P + Rv * position.x * sz.x + Uv * position.y * sz.y;
        gl_Position = sz.x > 0.0 ? projectionMatrix * viewMatrix * vec4(wp, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
      }`,fragmentShader:`varying vec2 vQ; varying vec3 vCol; varying float vKind;
      void main(){
        float r = length(vQ) * 2.0;
        float a;
        if (vKind < 0.5) a = pow(max(0.0, 1.0 - r), 1.6);
        else if (vKind < 1.5) a = pow(max(0.0, 1.0 - r), 2.0) * (0.8 + 0.2 * sin(vQ.x * 11.0 + vQ.y * 7.0));
        else if (vKind < 2.5) a = smoothstep(1.0, 0.75, r);
        else a = pow(max(0.0, 1.0 - r), 2.4);
        if (a <= 0.002) discard;
        gl_FragColor = vec4(vCol * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})));F0.frustumCulled=!1,F0.name="concert:fx",p(F0);const U0=a?10:18,r0={uBeat:ee.uBeat,uWall:{value:0},uWA:{value:d("#000000")},uWB:{value:d("#000000")}},$0=new t.InstancedMesh(new t.BoxGeometry(.06,1,.06).translate(0,.5,0),U(new t.ShaderMaterial({uniforms:r0,vertexShader:"varying float vY; varying float vX; void main(){ vY = position.y; vX = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).x; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }",fragmentShader:`uniform float uBeat, uWall; uniform vec3 uWA, uWB; varying float vY; varying float vX;
      void main(){
        float w = 0.5 + 0.5 * sin(6.2832 * (vY * 0.9 + uBeat / 32.0) + vX * 0.55);
        vec3 c = mix(uWA, uWB, vY) * (0.18 + 0.82 * w * w * w * w) * uWall;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})),U0);for(let e=0;e<U0;e++){const s=l.x0+1.2+e*(l.x1-l.x0-2.4)/(U0-1);n.compose(y.set(s,l.h+.2,l.z1-3),x.identity(),g.set(1,7.6,1)),$0.setMatrixAt(e,n)}$0.name="concert:light-curtain",p($0);const le=v.SEATS.length,Et=a?160:230,ie=new Float32Array(le*3),Ie=new Float32Array(le*4),Bt=ba(v.SEATS),kt=new Float32Array(le);let Ro=7;const Ot=()=>(Ro=Ro*16807%2147483647)/2147483647;v.SEATS.forEach((e,s)=>{ie.set([e.x+(Ot()-.5)*.1+Math.sin(e.a)*.1,e.floor+mn+Ot()*.16,e.z+(Ot()-.5)*.1+Math.cos(e.a)*.1],s*3),Ie.set([Ot(),Ot(),e.zi,e.a],s*4)});const Y={uTime:{value:0},uBeat:{value:0},uSwayBeats:{value:8},uW:{value:new t.Vector4(1,0,0,0)},uWHeart:{value:0},uCardBit:{value:1},uP0:{value:d(co[0])},uP1:{value:d(co[1])},uP2:{value:d(co[2])},uStage:{value:W},uLevel:{value:1},uSway:{value:.2},uSwayA:{value:new t.Vector3(.22,8,0)},uSwayB:{value:new t.Vector3(.22,8,0)},uScale:{value:400},uMobA:{value:new t.Vector4(0,0,-9,0)},uMobP0:{value:d(ct[0])},uMobP1:{value:d(ct[1])},uMobP2:{value:d(ct[2])}},No=`attribute vec3 iHand; attribute vec4 iInfo; attribute float iCard;
    uniform float uTime, uBeat, uSwayBeats, uLevel, uSway, uScale, uWHeart, uCardBit; uniform vec4 uW; uniform vec3 uP0, uP1, uP2, uStage, uSwayA, uSwayB;
    ${Ca}
    // 흔들기: 어깨(손 아래 0.45m)를 축으로 좌우로 — 음악 2마디에 한 번, 옆 사람과 조금씩 다르게. 장면이 바뀔 땐 두 장면 흔들기를 섞음(주기가 툭 바뀌지 않게) ·
    // 플래시몹 파도가 지나가면 흔들기를 멈추고 높이 듦(mobLift)
    float swayAng() {
      float ph = iInfo.x * 0.7 + iHand.x * 0.05;
      float a = mix(uSwayA.x * sin(uBeat * 6.2832 / uSwayA.y + ph), uSwayB.x * sin(uBeat * 6.2832 / uSwayB.y + ph), uSwayA.z);
      return a * (1.0 - 0.6 * uMobA.x) * (1.0 - mobLift(iHand));
    }
    vec3 rightOf(float a) { return vec3(-cos(a), 0.0, sin(a)); }
    vec3 handAt(float sw, vec3 R) { return iHand + R * sin(sw) * 0.45 + vec3(0.0, (cos(sw) - 1.0) * 0.45 + 0.26 * mobLift(iHand), 0.0); }`,te={hb:-.125,ht:.065,bt:.0742,rim:.1297,nb:.1704,nt:.1815},Rt=(()=>{const e=[],s=[],i=[],c=(C,b)=>a?b:C,u=(C,b,A=!1)=>{const k=C.index?C.toNonIndexed():C;A&&k.computeVertexNormals(),e.push(...k.getAttribute("position").array),s.push(...k.getAttribute("normal").array);for(let I=0;I<k.getAttribute("position").count;I++)i.push(b)},f=(C,b)=>new t.LatheGeometry(C.map(([A,k])=>new t.Vector2(A,k)),b);u(f([[0,te.hb],[.0198,te.hb],[.0185,te.hb+.03],[.0228,te.ht],[0,te.ht]],c(9,6)),0),u(new t.CylinderGeometry(.0284,.0284,te.bt-te.ht,c(9,6),1,!0).translate(0,(te.ht+te.bt)/2,0),0);const m=f([[.0296,0],[.0419,.0185],[.0502,.0481],[.0488,.0556],[0,.049]],c(16,8));{const C=m.getAttribute("position");for(let b=0;b<C.count;b++){const A=C.getX(b),k=C.getZ(b);if(Math.hypot(A,k)<1e-6||C.getY(b)>.0535)continue;const I=1+.07*(Math.abs(Math.cos(Math.atan2(k,A)*8))-.5);C.setX(b,A*I),C.setZ(b,k*I)}}u(m.translate(0,te.bt,0),1,!0);const h=te.rim;u(f([[0,h-.012],[.0385,h],[.0246,h+.0148],[.0166,h+.0296],[.0092,te.nb],[0,te.nb+5e-4]],c(16,8)),2),u(new t.CylinderGeometry(.0117,.0117,te.nt-te.nb,c(7,4),1,!0).translate(0,(te.nb+te.nt)/2,0),1);for(let C=0;C<5;C++)u(new t.SphereGeometry(1,4,3).scale(.0105,.0095,.0045).translate(0,.0076,0).rotateX(.55).translate(0,0,.0112).rotateY(C*Math.PI*2/5).translate(0,te.nt,0),3);u(new t.SphereGeometry(.0075,5,3).translate(0,te.nt+.0105,0),3);const z=new t.InstancedBufferGeometry;return z.setAttribute("position",new t.Float32BufferAttribute(e,3)),z.setAttribute("normal",new t.Float32BufferAttribute(s,3)),z.setAttribute("aPart",new t.Float32BufferAttribute(i,1)),z.setAttribute("iHand",new t.InstancedBufferAttribute(new Float32Array(Et*3),3).setUsage(t.DynamicDrawUsage)),z.setAttribute("iInfo",new t.InstancedBufferAttribute(new Float32Array(Et*4),4).setUsage(t.DynamicDrawUsage)),z.setAttribute("iCard",new t.InstancedBufferAttribute(new Float32Array(Et),1).setUsage(t.DynamicDrawUsage)),z.instanceCount=0,z})(),c0=new t.Mesh(Rt,U(new t.ShaderMaterial({uniforms:Y,vertexShader:`${No}
      attribute float aPart; attribute vec3 normal2; varying vec3 vCol; varying float vPart;
      void main(){
        float sw = swayAng();
        float a = iInfo.w;
        vec3 R = rightOf(a);
        vec3 F = vec3(sin(a), 0.0, cos(a));
        vec3 lp = position;
        // 팔과 같이 좌우로 기울임(앞 축 둘레) → 좌석 방향으로
        vec3 tl = vec3(lp.x * cos(sw) + lp.y * sin(sw), -lp.x * sin(sw) + lp.y * cos(sw), lp.z);
        vec3 tn = vec3(normal.x * cos(sw) + normal.y * sin(sw), -normal.x * sin(sw) + normal.y * cos(sw), normal.z);
        vec3 hp = handAt(sw, R);
        vec3 wp = hp + R * tl.x + vec3(0.0, tl.y, 0.0) + F * tl.z;
        vec3 wn = normalize(R * tn.x + vec3(0.0, tn.y, 0.0) + F * tn.z);
        vec4 sc = stickProgram(hp + vec3(0.0, ${z0.toFixed(3)}, 0.0), iInfo.xy, iInfo.z, iCard);
        float lit = 0.35 + 0.65 * clamp(dot(wn, normalize(vec3(0.0, 0.55, 0.85))) * 0.5 + 0.5, 0.0, 1.0); // 무대 쪽(남 · 위) 빛
        float k = sc.a;
        if (aPart < 0.5) vCol = vec3(0.91, 0.9, 0.89) * (0.07 + 0.1 * lit) + sc.rgb * 0.16 * k; // 흰 손잡이 · 띠(제 빛에 살짝)
        else if (aPart < 1.5) vCol = vec3(0.93, 0.95, 0.97) * (0.06 + 0.08 * lit) + sc.rgb * (0.35 + 0.5 * k); // 크리스털: 안의 빛이 비침
        else if (aPart < 2.5) vCol = mix(vec3(1.0, 0.98, 0.98), sc.rgb, 0.75) * (0.4 + 1.9 * k); // 우윳빛 돔이 그 색으로 빛남
        else vCol = vec3(0.71, 0.07, 0.23) * (0.25 + 0.45 * k) + sc.rgb * 0.18 * k; // 장밋빛 꽃(살짝 비침)
        vPart = aPart;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(wp, 1.0);
      }`,fragmentShader:`varying vec3 vCol; varying float vPart;
      void main(){ gl_FragColor = vec4(vCol, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})));c0.frustumCulled=!1,c0.name="concert:lightstick-v2",p(c0);const Lo=(()=>{const i=o.canvas(64,128),c=o.ctx2d(i);c.clearRect(0,0,64,128);const u=h=>128-(h+.2)/.52*128,f=h=>64/2+h/.26*64,m=c.createRadialGradient(64/2,u(.15),0,64/2,u(.15),64*.5);return m.addColorStop(0,"rgba(0,0,255,1)"),m.addColorStop(.35,"rgba(0,0,140,1)"),m.addColorStop(1,"rgba(0,0,0,1)"),c.globalCompositeOperation="lighter",c.fillStyle=m,c.fillRect(0,0,64,128),c.fillStyle="rgb(0,255,0)",c.fillRect(f(-.021),u(.065),f(.021)-f(-.021),u(-.125)-u(.065)),c.fillRect(f(-.029),u(.075),f(.029)-f(-.029),u(.065)-u(.075)),c.beginPath(),c.moveTo(f(-.03),u(.075)),c.quadraticCurveTo(f(-.052),u(.11),f(-.05),u(.13)),c.quadraticCurveTo(f(-.04),u(.15),f(-.012),u(.17)),c.lineTo(f(-.008),u(.19)),c.lineTo(f(.008),u(.19)),c.lineTo(f(.012),u(.17)),c.quadraticCurveTo(f(.04),u(.15),f(.05),u(.13)),c.quadraticCurveTo(f(.052),u(.11),f(.03),u(.075)),c.closePath(),c.fillStyle="rgb(255,0,0)",c.fill(),o.texOf(i,{mip:!0,srgb:!1})})();U(Lo);const xt=new t.BufferGeometry;xt.setAttribute("position",new t.BufferAttribute(new Float32Array(le*3),3)),xt.setAttribute("iHand",new t.BufferAttribute(ie,3)),xt.setAttribute("iInfo",new t.BufferAttribute(Ie,4)),xt.setAttribute("iCard",new t.BufferAttribute(Bt,1));const _o=new t.BufferAttribute(kt,1).setUsage(t.DynamicDrawUsage);xt.setAttribute("iNear",_o);const l0=new t.Points(xt,U(new t.ShaderMaterial({uniforms:{...Y,uSil:{value:Lo}},vertexShader:`${No}
      attribute float iNear; varying vec3 vCol; varying float vA;
      void main(){
        float sw = swayAng();
        vec3 R = rightOf(iInfo.w);
        vec3 hp = handAt(sw, R);
        vec4 sc = stickProgram(hp + vec3(0.0, ${z0.toFixed(3)}, 0.0), iInfo.xy, iInfo.z, iCard);
        vec3 c = hp + vec3(0.0, 0.06, 0.0); // 판 가운데(손잡이 아래 끝 ~ 꽃 위 + 둘레 빛)
        vec4 mv = viewMatrix * vec4(c, 1.0);
        float d = max(0.3, -mv.z);
        vCol = sc.rgb;
        vA = iNear > 0.5 ? 0.0 : sc.a;
        gl_PointSize = iNear > 0.5 ? 0.0 : clamp(0.52 * uScale / d * (1.0 + 0.7 * uWHeart + 0.12 * uMobA.x), 9.0 + 6.0 * uWHeart + 1.5 * uMobA.x, 90.0); // 카드섹션 · 플래시몹 땐 빛 점을 키워 획 · 물결이 이어지게
        gl_Position = projectionMatrix * mv;
      }`,fragmentShader:`uniform sampler2D uSil; varying vec3 vCol; varying float vA;
      void main(){
        vec2 q = vec2((gl_PointCoord.x - 0.5) * 2.0 + 0.5, 1.0 - gl_PointCoord.y); // 정사각 점 안에 세로로 긴 실루엣(가로 반만)
        if (q.x < 0.0 || q.x > 1.0) discard;
        vec3 m = texture2D(uSil, q).rgb;
        vec3 c = vCol * (m.r * 2.2 + m.b * 0.55) + vec3(0.85, 0.84, 0.83) * m.g * 0.16 + vCol * m.g * 0.12;
        gl_FragColor = vec4(c * vA, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})));l0.frustumCulled=!1,l0.name="concert:lightstick-far",p(l0);const Wn=new Int32Array(Et);let Fe=0,i0=-1;const Wo=new t.Vector3(1e9,0,0),Nt=new Float32Array(le),Io=new Uint16Array(le).map((e,s)=>s);let u0=-1;const D0=v.CONCERT.x0,G0=v.CONCERT.z0,tt=Math.ceil(v.CONCERT.x1-D0),Lt=Math.ceil(v.CONCERT.z1-G0),mt=new Int32Array(tt*Lt+1),Fo=new Int32Array(le);{const e=i=>Math.min(tt-1,Math.max(0,Math.floor(ie[i*3]-D0)))+Math.min(Lt-1,Math.max(0,Math.floor(ie[i*3+2]-G0)))*tt;for(let i=0;i<le;i++)mt[e(i)+1]++;for(let i=0;i<tt*Lt;i++)mt[i+1]+=mt[i];const s=mt.slice(0,tt*Lt);for(let i=0;i<le;i++)Fo[s[e(i)]++]=i}function In(e,s,i){const c=Math.floor(e-D0),u=Math.floor(i-G0);let f=-1,m=1.6*1.6;for(let h=u-1;h<=u+1;h++)for(let z=c-1;z<=c+1;z++){if(z<0||h<0||z>=tt||h>=Lt)continue;const C=h*tt+z;for(let b=mt[C];b<mt[C+1];b++){const A=Fo[b],k=ie[A*3]-e,I=(ie[A*3+1]-s)*.5,F=ie[A*3+2]-i,L=k*k+I*I+F*F;L<m&&(m=L,f=A)}}return f}const _t=za(le);function Uo(e,s){if(e-i0<.4&&s.distanceToSquared(Wo)<1)return;i0=e,Wo.copy(s);for(let f=0;f<le;f++){const m=ie[f*3]-s.x,h=ie[f*3+1]-s.y,z=ie[f*3+2]-s.z;Nt[f]=m*m+h*h+z*z}Io.sort((f,m)=>Nt[f]-Nt[m]),kt.fill(0),Fe=0;const i=Rt.getAttribute("iHand"),c=Rt.getAttribute("iInfo"),u=Rt.getAttribute("iCard");for(let f=0;f<le&&Fe<Et;f++){const m=Io[f];if(Nt[m]>484)break;kt[m]=1,!(m===u0||_t.occ[m]||Nt[m]<1.5*1.5)&&(i.array.set(ie.subarray(m*3,m*3+3),Fe*3),c.array.set(Ie.subarray(m*4,m*4+4),Fe*4),u.array[Fe]=Bt[m],Wn[Fe++]=m)}u0>=0&&(kt[u0]=1);for(let f=0;f<_t.count;f++)kt[_t.list[f]]=1;Rt.instanceCount=Fe,i.needsUpdate=!0,c.needsUpdate=!0,u.needsUpdate=!0,_o.needsUpdate=!0}let K0=null;const ht=(()=>{const[e,s,i]=gn(),c=new Float32Array(le*2);for(let u=0;u<le;u++){const f=[ie[u*3]-lt[0],ie[u*3+1]+z0-lt[1],ie[u*3+2]-lt[2]],m=Math.max(.5,f[0]*e[0]+f[1]*e[1]+f[2]*e[2]);c[u*2]=(f[0]*s[0]+f[1]*s[1]+f[2]*s[2])/m,c[u*2+1]=(f[0]*i[0]+f[1]*i[1]+f[2]*i[2])/m}return c})(),Fn=Yt.map((e,s)=>{const i=2**s,c=e==="heart"?null:Qt(v.SEATS,e==="ko"?Zt:zt);let u=1/0,f=-1/0,m=1/0,h=-1/0;for(let b=0;b<le;b++)(c?c[b]&&Math.abs(c[b][0]+.5)<=26:Math.floor(Bt[b]/i)%2)&&(u=Math.min(u,ht[b*2]),f=Math.max(f,ht[b*2]),m=Math.min(m,ht[b*2+1]),h=Math.max(h,ht[b*2+1]));const z=(f-u)*(e==="heart"?.25:.06),C=(h-m)*(e==="heart"?.25:.18);return{x0:u-z,x1:f+z,y0:m-C,y1:h+C}}),Un=Qt(v.SEATS,zt),$n=Qt(v.SEATS,Zt);let $o=-1;const Dn={};function Gn(e,s,i){if(e-$o<.2)return;$o=e,he.globalCompositeOperation="source-over",he.fillStyle="#04020a",he.fillRect(0,0,Qe,We),he.globalCompositeOperation="lighter";const c=e/j,u=s.card>0,f=s.card===3?$n:Un,m=s.card===3?Zt[1]-Zt[0]+1:zt[1]-zt[0]+1,h=s.card===3?-19:-24,z=s.card===3?18:23,C=Qe/(z-h+1),b=We/(m+2),A=Fn[s.card],k=Qe/(A.x1-A.x0),I=Math.min(We/(A.y1-A.y0),k*2.4),F=(We-(A.y1-A.y0)*I)/2,L=u?Math.min(C,b)*.5:Math.max(1.4,Math.min(4,k*.006)),H=u?.6:.24,st=u?C*.46:Math.max(1.6,k*.0095),ze=u?b*.44:Math.max(1.6,I*.013);for(let fe=0;fe<le;fe++){let Pe,Ee;if(u){const pe=f[fe];if(!pe||pe[0]<h||pe[0]>z)continue;Pe=(pe[0]-h+.5)*C,Ee=(pe[1]+1.5)*b}else if(Pe=(ht[fe*2]-A.x0)*k,Ee=We-F-(ht[fe*2+1]-A.y0)*I,Pe<-L*2||Pe>Qe+L*2||Ee<-L*2||Ee>We+L*2)continue;const B=Math.floor(Bt[fe]/Y.uCardBit.value)%2,N=fo(Dn,ie[fe*3],ie[fe*3+2],Ie[fe*4],Ie[fe*4+1],Ie[fe*4+2],e,s.w,i,c,B,Y.uCardBit.value),gt=Math.min(1,N.k*H),bt=pe=>`rgb(${Math.round(255*Math.min(1,N.r*gt*pe))},${Math.round(255*Math.min(1,N.g*gt*pe))},${Math.round(255*Math.min(1,N.b*gt*pe))})`;he.fillStyle=bt(.3),he.beginPath(),he.ellipse(Pe,Ee,st*1.7,ze*1.5,0,0,Math.PI*2),he.fill(),he.fillStyle=bt(1),he.beginPath(),he.ellipse(Pe,Ee,st,ze,0,0,Math.PI*2),he.fill()}zo.needsUpdate=!0}const Kn=U(new t.MeshBasicMaterial({color:d("#2bd46a").multiplyScalar(1.4)})),Do=[[(v.DOOR.x0+v.DOOR.x1)/2,4.85,v.CONCERT.z0+.2,0],[ae.back.x0+.4,Ye+2.4,v.CONCERT.z0+.2,0],[v.CONCERT.x1-.2,Ye+2.4,26,-Math.PI/2],[v.CONCERT.x0+.2,2.6,70,Math.PI/2],[v.CONCERT.x1-.2,2.6,70,-Math.PI/2]],Go=new t.InstancedMesh(new t.BoxGeometry(.62,.24,.05),Kn,Do.length);Do.forEach(([e,s,i,c],u)=>{x.setFromAxisAngle(R,c),n.compose(y.set(e,s,i),x,g.set(1,1,1)),Go.setMatrixAt(u,n)}),p(Go);const Ko=(e,s,i)=>{e.fillStyle="#ffffff",vt(e,"RESCENE",800,210,s*.8),e.fillText("RESCENE",s/2,i*.34),vt(e,Kt,600,64,s*.86),e.fillText(Kt,s/2,i*.62),vt(e,eo,500,46,s*.8),e.fillText(eo,s/2,i*.8)},Hn=U(t0(1536,768,Ko));P.uBanT.value=U(go(256,128,(e,s,i)=>{e.save(),e.scale(s/1536,i/768),Ko(e,1536,768),e.restore()},[.6,1.2,2.4],[.7,1.4,2.8,5.6,8]));const f0=new t.Mesh(new t.PlaneGeometry(6.4,3.2),U(new t.ShaderMaterial({uniforms:{uTex:{value:Hn},uTime:ee.uTime},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform sampler2D uTex; uniform float uTime; varying vec2 vUv;
      void main(){
        vec3 bg = mix(vec3(0.05, 0.03, 0.10), vec3(0.32, 0.12, 0.42), smoothstep(0.0, 1.2, vUv.y + 0.15 * sin(vUv.x * 3.0 + uTime * ${_(Ne(.2))})));
        float t = texture2D(uTex, vUv).a;
        gl_FragColor = vec4(mix(bg, vec3(1.0, 0.95, 1.0) * 1.15, t), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})));if(f0.position.set(v.BANNER.x,v.BANNER.y,v.BANNER.z),f0.rotation.y=v.BANNER.a,f0.name="concert:banner",p(f0),o.textAtlas&&o.Geo&&o.textMat&&o.addJob){const e=v.DOOR,s={x:(e.x0+e.x1)/2,z:v.DOOR_GAP.z0-.17,a:Math.PI,w:2.6,h:.34,y:e.h+.36},i="콘서트 체험관",c="";o.addJob(s.x,s.z,async()=>{if(await Promise.race([o.fontJob,new Promise(h=>setTimeout(h,2500))]),o.disposed&&o.disposed())return;const u=o.textAtlas([{w:Math.round(s.w*400),h:Math.round(s.h*400),draw:(h,z,C,b,A)=>{h.textAlign="left",h.font=`700 ${A*.62}px ${o.SERIF}`;const k=h.measureText(i).width;h.font=`500 ${A*.32}px ${o.SANS}`;const I=c?h.measureText(c).width+A*.28:0,F=z+(b-k-I)/2;h.font=`700 ${A*.62}px ${o.SERIF}`,h.fillText(i,F,C+A*.72),h.globalAlpha=.7,h.font=`500 ${A*.32}px ${o.SANS}`,c&&h.fillText(c,F+k+A*.28,C+A*.7),h.globalAlpha=1}}]),f=new o.Geo;f.wallQuad(s,0,s.y,s.w,s.h,o.WALL_N+.004,u.uv(0),[1,1,1,1]);const m=p(new t.Mesh(f.build(),o.textMat(u.tex,"#eadfca",1.05)));m.renderOrder=3,m.name="concert:door-sign"},!0)}const p0=new t.InstancedMesh(new t.PlaneGeometry(1,1).rotateX(-Math.PI/2),W0(1.5),_e.pools.length);_e.pools.forEach((e,s)=>{x.setFromAxisAngle(R,e.a),n.compose(y.set(e.x,e.y,e.z),x,g.set(e.sx,1,e.sz)),p0.setMatrixAt(s,n),p0.setColorAt(s,q.set(e.warm?po.lobby:po.pool).multiplyScalar(Pa*e.k))}),p0.name="concert:warm-pools",p(p0);const S=ut,ue=e=>e.toFixed(4),Ho=S.folds*Math.PI*2,wt=S.xc+S.overlap,Wt={uOpen:{value:new t.Vector2(0,0)},uKeyN:{value:new t.Vector3(S.xc,4.1,S.z-.8)},uKeyNc:{value:d("#ffe0c2").multiplyScalar(.75)},uKeyS:{value:new t.Vector3(S.xc+.4,3,S.z+2.2)},uKeySc:{value:d("#a491ea").multiplyScalar(1.15)},uLeak:{value:d(Ht.spread[0])},uLeakK:{value:1},uLamp:{value:d("#ffd9b0").multiplyScalar(.85)},uPool:{value:d("#ffc890").multiplyScalar(.3)}},Vn=(()=>{const e=[],s=[],i=[],c=[],u=(b,A)=>{const k=e.length/3,I=b.getAttribute("position"),F=b.getAttribute("normal");for(let L=0;L<I.count;L++)e.push(I.getX(L),I.getY(L),I.getZ(L)),s.push(F.getX(L),F.getY(L),F.getZ(L)),i.push(A[0],A[1],A[2],A[3]);if(b.index)for(let L=0;L<b.index.count;L++)c.push(k+b.index.getX(L));else for(let L=0;L<I.count;L++)c.push(k+L);b.dispose()},f=S.folds*(a?4:6),m=6;for(const b of[-1,1]){const A=e.length/3,k=b<0?S.x0:S.x1,I=S.xc-b*S.overlap;for(let F=0;F<=m;F++)for(let L=0;L<=f;L++)e.push(k+(I-k)*L/f,S.hem+(S.top-S.hem)*F/m,S.z),s.push(0,0,1),i.push(L/f,F/m,b,0);for(let F=0;F<m;F++)for(let L=0;L<f;L++){const H=A+F*(f+1)+L;c.push(H,H+1,H+f+2,H,H+f+2,H+f+1)}}const h=S.x0-.16,z=S.x1+.16;u(new t.CylinderGeometry(.017,.017,z-h,8,1).rotateZ(Math.PI/2).translate((h+z)/2,S.rod,S.z),[0,0,0,1]);for(const[b,A]of[[h,.07],[z,-.07]])u(new t.SphereGeometry(.032,8,6).translate(b,S.rod,S.z),[0,0,0,1]),u(new t.BoxGeometry(.03,.05,S.z-S.wall).translate(b+A,S.rod,(S.z+S.wall)/2),[0,0,0,1]);for(const b of[-1,1])for(let A=0;A<=S.folds;A++)u(new t.TorusGeometry(.03,.0055,4,a?6:8).rotateY(Math.PI/2),[A/S.folds,1,b,2]);const C=new t.BufferGeometry;return C.setAttribute("position",new t.Float32BufferAttribute(e,3)),C.setAttribute("normal",new t.Float32BufferAttribute(s,3)),C.setAttribute("aC",new t.Float32BufferAttribute(i,4)),C.setIndex(c),C.boundingSphere=new t.Sphere(new t.Vector3(S.xc,2.25,S.z),3.3),C})(),H0=new t.Mesh(Vn,U(new t.ShaderMaterial({uniforms:Wt,vertexShader:`attribute vec4 aC; uniform vec2 uOpen;
      varying vec3 vWp; varying vec3 vNr; varying float vPh; varying float vK; varying float vV; varying float vPart;
      void main(){
        float side = aC.z;
        vPart = aC.w; vNr = normal; vPh = 0.0; vK = 0.0; vV = aC.y;
        vec3 p = position;
        if (aC.w < 0.5 || aC.w > 1.5) {
          float v = aC.w < 0.5 ? aC.y : 1.0;
          float o = clamp(mix(uOpen.y, uOpen.x, v * v * (3.0 - 2.0 * v)), -0.06, 1.05); // 밑자락은 늦게
          float outer = side < 0.0 ? ${ue(S.x0)} : ${ue(S.x1)};
          float shut = ${ue(S.xc)} - side * ${ue(S.overlap)};
          float open = side < 0.0 ? ${ue(S.open0)} : ${ue(S.open1)};
          float w = mix(shut, open, o) - outer; // 이 폭의 지금 너비(부호 = 바깥 → 안쪽)
          float x = outer + w * aC.x;
          if (aC.w < 0.5) {
            float u = aC.x;
            // 주름: 고리에 매달린 위는 고르게, 아래로 갈수록 간격 · 깊이가 조금씩 흐트러짐(손으로 건 천처럼)
            float jA = 0.1 + 0.9 * (1.0 - v);
            float ph = u * ${ue(Ho)} + jA * (0.8 * sin(u * 14.45 + side * 1.7) + 0.45 * sin(u * 35.8 + 0.4 + side));
            float dph = ${ue(Ho)} + jA * (11.56 * cos(u * 14.45 + side * 1.7) + 16.11 * cos(u * 35.8 + 0.4 + side));
            float deep = 0.78 + 0.44 * (0.5 + 0.5 * sin(u * 19.5 + side * 2.3) * sin(u * 10.7 + 0.9));
            float amp = mix(0.04, 0.1, clamp(o, 0.0, 1.0)) * (0.88 + 0.22 * (1.0 - v)) * deep; // 모일수록 깊은 주름 · 아래가 조금 더 깊게(무게)
            amp *= mix(0.3, 1.0, smoothstep(0.03, 0.09, 1.0 - u)); // 안쪽 끝(두 폭이 겹치는 곳)은 납작하게 — 서로 파고들지 않게
            p = vec3(x, mix(${ue(S.hem)}, ${ue(S.top)}, v), ${ue(S.z)} + side * 0.025 + amp * sin(ph)); // 두 폭은 앞뒤 2.5cm 어긋나게 겹침
            vPh = ph;
            vK = amp * dph / w; // 주름 기울기 dz/dx = vK · cos(ph)
          } else p = vec3(x, ${ue(S.rod)}, ${ue(S.z)}) + position;
        }
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWp = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,fragmentShader:`uniform vec3 uKeyN, uKeyNc, uKeyS, uKeySc, uLeak; uniform float uLeakK;
      varying vec3 vWp; varying vec3 vNr; varying float vPh; varying float vK; varying float vV; varying float vPart;
      void main(){
        vec3 toC = cameraPosition - vWp;
        float vs = toC.z >= 0.0 ? 1.0 : -1.0; // 보는 사람: 남(입구 홀) +1 · 북(통로 · 공연관) −1
        vec3 V = normalize(toC);
        vec3 Ld = (vs < 0.0 ? uKeyN : uKeyS) - vWp;
        vec3 Lc = vs < 0.0 ? uKeyNc : uKeySc;
        float dl = length(Ld);
        vec3 L = Ld / dl;
        float att = 1.0 / (1.0 + 0.3 * dl * dl);
        vec3 col;
        if (vPart < 0.5) {
          vec3 N = normalize(vec3(-vK * cos(vPh), 0.0, 1.0)) * vs;
          float ndv = clamp(dot(N, V), 0.0, 1.0);
          float ndl = clamp(dot(N, L), 0.0, 1.0);
          float crest = 0.5 + 0.5 * sin(vPh) * vs; // 1 = 보는 쪽으로 나온 주름 등 · 0 = 깊은 골
          float ao = mix(0.3, 1.0, crest * crest * (3.0 - 2.0 * crest));
          float sheen = pow(1.0 - ndv, 2.2); // 벨벳: 비스듬한 면(주름 옆)이 은은히 밝음
          col = vec3(0.02) * (0.3 + Lc * (2.4 * ndl * att)) * ao + Lc * att * sheen * (0.2 + 0.8 * ndl) * 0.24 * ao;
          if (vs < 0.0) col += uLeak * uLeakK * exp(-abs(vWp.x - ${ue(wt)}) / 0.09) * 0.05 * (1.0 - vV) * (1.0 - vV); // 틈 아래쪽 곁 자락에 새는 빛이 살짝
        } else {
          vec3 N = normalize(vNr);
          float ndl = max(dot(N, L), 0.0);
          float sp = pow(max(dot(N, normalize(L + V)), 0.0), 20.0);
          col = vec3(0.05, 0.04, 0.032) * (0.3 + 2.5 * ndl * att) + Lc * att * sp * 0.5; // 검게 그을린 쇠
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,side:t.DoubleSide})));H0.name="concert:curtain",p(H0);const jn=(()=>{const e=[],s=[],i=[],c=[],u=(C,b)=>{const A=e.length/3;C.forEach((k,I)=>{e.push(k[0],k[1],k[2]),s.push(I===1||I===2?1:0,I>=2?1:0),i.push(b)}),c.push(A,A+1,A+2,A,A+2,A+3)},f=v.DOOR,m=S.z-.095;u([[wt+.25,S.hem,m],[wt-.25,S.hem,m],[wt-.25,f.h,m],[wt+.25,f.h,m]],0),u([[f.x0,.009,S.z-.08],[f.x1,.009,S.z-.08],[f.x1,.009,S.z-1.7],[f.x0,.009,S.z-1.7]],1);const h=S.z-.8;u([[S.xc+.1,f.h-.006,h+.1],[S.xc-.1,f.h-.006,h+.1],[S.xc-.1,f.h-.006,h-.1],[S.xc+.1,f.h-.006,h-.1]],2),u([[S.xc-1.2,.006,S.z-.13],[S.xc+1.2,.006,S.z-.13],[S.xc+1.2,.006,S.z-2.03],[S.xc-1.2,.006,S.z-2.03]],3);const z=new t.BufferGeometry;return z.setAttribute("position",new t.Float32BufferAttribute(e,3)),z.setAttribute("uv",new t.Float32BufferAttribute(s,2)),z.setAttribute("aK",new t.Float32BufferAttribute(i,1)),z.setIndex(c),z})(),V0=new t.Mesh(jn,U(new t.ShaderMaterial({uniforms:Wt,vertexShader:"attribute float aK; varying vec2 vUv; varying float vKind; varying float vCamD; void main(){ vUv = uv; vKind = aK; vec4 wp = modelMatrix * vec4(position, 1.0); vCamD = distance(cameraPosition, wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }",fragmentShader:`uniform vec3 uLeak, uLamp, uPool; uniform float uLeakK; varying vec2 vUv; varying float vKind; varying float vCamD;
      void main(){
        vec3 c;
        if (vKind < 0.5) {
          float dx = (vUv.x - 0.5) * 0.5; // 틈에서 옆으로(m)
          float y = vUv.y;
          c = uLeak * uLeakK * (exp(-dx * dx / 0.00006) * 0.5 + exp(-dx * dx / 0.006) * 0.05) * pow(1.0 - y, 2.6); // 아래쪽만(무게로 살짝 벌어진 곳) — 위로 가며 사라짐
        } else if (vKind < 1.5) {
          float dz = vUv.y * 1.62 + 0.08; // 커튼에서 북쪽으로(m)
          float dx = (vUv.x - 0.5) * ${ue(v.DOOR.x1-v.DOOR.x0)} - ${ue(wt-S.xc)};
          float line = exp(-max(dz - 0.09, 0.0) / 0.05); // 밑단 바로 앞 가는 빛 줄
          float fan = exp(-dz / 0.38) * (0.25 + 0.75 * exp(-dx * dx / 0.18)); // 틈 앞으로 부채꼴
          c = uLeak * uLeakK * (line * 0.32 + fan * 0.5) * smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
        } else if (vKind < 2.5) {
          c = uLamp * smoothstep(1.0, 0.75, length(vUv - 0.5) * 2.0) * smoothstep(1.0, 2.6, vCamD); // 카메라가 문 위 가까이 지날 땐 스르르(문틀에 가렸다 보였다 하며 깜빡이지 않게)
        } else {
          c = uPool * pow(max(0.0, 1.0 - length(vUv - 0.5) * 2.0), 1.6);
        }
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})));V0.name="concert:curtain-light",p(V0);const Ue=new t.Color,Oe=new t.Color,It=new t.Color,xe=new t.Color,qn=d(ct[0]),v0=Object.fromEntries(Object.entries(Ht).map(([e,s])=>[e,s.map(i=>d(i))])),Vo=(e,s,i)=>e+(s-e)*i,Ae=new t.Vector3,Ft=new t.Vector3,Ut=new t.Quaternion,be=[0,0,0],jo=[0,0,0,0],d0={pan:0,tilt:0,level:0},$e={},Xn={},oe={w:[0,0,0,0,0],swayA:[.22,8],swayB:[.22,8],swayK:0,card:0,sway:.22,swayBeats:8,name:"twinkle"},we={w:0,ring:0,band:-9,breath:0},X={};let Me=null;const x0=[0,0,0],qo=d("#ff6fb0"),Yn=d("#a68cff"),j0=d("#fff2e2"),Xo=d("#ffc79a"),yt={},$t=[[0,0,0],[0,0,0],[0,0,0]],Zn=ct.map(e=>{const s=d(e);return[s.r,s.g,s.b]});let m0=0,ot=null,me=0,nt=null,q0=null,De=null;const Yo=o.clock==="local",Zo=()=>typeof performance<"u"&&performance.now?performance.now():Date.now();let X0=Date.now()-Zo(),Qo=0;const Qn=e=>(e%Ce+Ce)%Ce;let Y0=0,h0=!1;function w0(e){if(Yo)return e;const s=Zo(),i=Date.now();return Math.abs(i-(s+X0))>250&&(X0=i-s),na(s+X0,Qo)}const Jo=e=>Yo?w0(e)+m0:Qn(w0(e)+m0);let Re=null,Ge=-1;const en=(e,s,i,c,u)=>{if(c[1]>-.05)return null;let f=0,m=0;for(let h=0;h<4;h++){m=(f-s)/c[1];const z=v.concertHeight(e+c[0]*m,i+c[2]*m);f=z??0}return!(m>0)||m>60?null:(u[0]=e+c[0]*m,u[1]=f,u[2]=i+c[2]*m,u[3]=m,u)};function at(e){const s=e/j,i=(s%Ke+Ke)%Ke;let c=$e;ot?($e.cue=ot,$e.next=ot,$e.k=0,$e.t=e%30,$e.beat=$e.t/j):c=ln(e,$e);const{cue:u,next:f,k:m}=c,h=v0[u.pal],z=v0[f.pal];Ue.copy(h[0]).lerp(z[0],m),Oe.copy(h[1]).lerp(z[1],m),It.copy(h[2]).lerp(z[2],m);const C=B=>Vo(u[B],f[B],m);Re===!1?Ge=-1:typeof Re=="number"?(Ge=((s-Re)%Be+Be)%Be,Ge>=ke.beats&&(Re=null,Ge=so(s))):Ge=so(s),la(Ge,we);const b=we.w,A=u.strobe?oa(c.beat):0,k=u.name==="bloom"?.45*Math.max(0,1-c.t/1.6):0;ee.uTime.value=e,ee.uBeat.value=s,ee.uA.value.copy(Ue),ee.uB.value.copy(Oe),ee.uC.value.copy(It),ee.uLevel.value=C("led")*(1-.5*b),ee.uMode.value=C("ledMode"),ee.uFlash.value=A*.5+k*1.2,ee.uWash.value.copy(Ue).lerp(Oe,.35).multiplyScalar((.05+.24*C("spill"))*(1-.6*b)),M.uSpill.value.copy(Ue).lerp(It,.4).multiplyScalar((.55*C("spill")+k*.8)*(1-.5*b));const I=C("sweep")*(1-b),F=V(i,32);M.uSweep.value.set(W.x+Math.sin(F)*18,40+Math.cos(F*2)*8,Math.cos(F),Math.sin(F)),M.uSweepCol.value.copy(Oe).multiplyScalar(.22*I+A*.25),Jt.uniforms.uCol.value.copy(Ue).lerp(It,.3).multiplyScalar((.3+.32*C("spill"))*(1-.45*b)),K0?hn(0,K0,oe):hn(s,null,oe),Y.uTime.value=e,Y.uBeat.value=s,Y.uSwayBeats.value=oe.swayBeats,Y.uW.value.set(oe.w[0],oe.w[1],oe.w[2],oe.w[3]),Y.uWHeart.value=oe.w[4],Y.uCardBit.value=2**oe.card,Y.uLevel.value=u.name==="breath"?1.1:1,Y.uSway.value=oe.sway,Y.uSwayA.value.set(oe.swayA[0],oe.swayA[1],oe.swayK),Y.uSwayB.value.set(oe.swayB[0],oe.swayB[1],0),Y.uMobA.value.set(b,we.ring,we.band,we.breath),Y.uScale.value=(typeof window<"u"?window.innerHeight:800)*(o.PR||1)*.5*1.25;for(let B=0;B<3;B++){const N=B===0?Y.uP0.value:B===1?Y.uP1.value:Y.uP2.value;$t[B][0]=N.r,$t[B][1]=N.g,$t[B][2]=N.b}M.uSea.value.copy(Y.uP0.value).lerp(Y.uP1.value,.5).multiplyScalar(.05);const L=!De||!De.space||De.space==="concert",H=oe.w[4];o0.uCamMix.value+=(H-o0.uCamMix.value)*.08,o0.uCamMix.value>.02&&L&&Gn(e,oe,$t),L&&(nt?Uo(e,nt.position):De&&Uo(e,Ft.set(De.x,2,De.z)));const st=1-.72*b;nt&&Ut.copy(nt.quaternion);for(let B=0;B<ve.length;B++){const N=ve[B];ra(N,ot?s:i,d0,ot?ot.name:null),sa(d0.pan,d0.tilt,be),Ae.set(be[0],be[1],be[2]),x.setFromUnitVectors(O,Ae);const gt=N.kind==="floor"?16:N.kind==="back"?18:26,bt=(N.kind==="front"?.5:N.kind==="mid"?.85:.42)*(gt/20);n.compose(y.set(N.x,N.y,N.z),x,g.set(bt,gt,bt)),ce.setMatrixAt(B,n);const pe=d0.level*st*(1+A*.6)+(N.kind==="mid"?0:k*.6),sn=N.kind==="back"?It:N.kind==="floor"||B%3===0?Oe:Ue;xe.copy(sn).multiplyScalar(pe*(N.kind==="mid"?.8:1)),k>0&&xe.lerp(Oe,k*.7),b>0&&xe.lerp(qn,.5*b*Math.min(1,pe)),ce.setColorAt(B,xe);const Gt=pe>.01?en(N.x,N.y,N.z,be,jo):null;if(Gt){const rn=Math.min(6,.5+Gt[3]*bt*.09);n.compose(y.set(Gt[0],Gt[1]+.03,Gt[2]),x.identity(),g.set(rn,1,rn)),de.setMatrixAt(B,n),de.setColorAt(B,xe.multiplyScalar(.45))}else n.compose(y.set(0,-50,0),x.identity(),g.set(.001,1,.001)),de.setMatrixAt(B,n);const J0=pe>.01?.75+.35*Math.min(1.2,pe):.001;n.compose(Ft.set(N.x,N.y-.12,N.z),Ut,g.set(J0,J0,J0)),se.setMatrixAt(B,n),xe.copy(sn).multiplyScalar(Math.min(2.2,pe*1.4)),se.setColorAt(B,xe)}if(pa(s,X),Me){const B=((s-Me.at)%Be+Be)%Be,N=Me.name==="all";(N||Me.name==="co2")&&(X.co2=B<5?B*j:X.co2),(N||Me.name==="sparks")&&(X.spark=B<C0+3?B*j:X.spark),(N||Me.name==="confetti")&&(X.confetti=B<ro?B*j:X.confetti),(N||Me.name==="lasers")&&(X.laser=Math.max(X.laser,Q(B/2)*(1-Q((B-12)/2)))),(N||Me.name==="blind")&&(X.blind=Math.max(X.blind,B<.5?Q(B/.5):1-Q((B-.5)/3))),(N||Me.name==="petal")&&(X.petal=Math.max(X.petal,Q(B)*(1-Q((B-14)/2)))),B>ro&&(Me=null)}const ze=1-b,fe=X.laser*ze;for(let B=0;B<n0;B++)fe>.004?(va(B,n0,i,be),Ae.set(be[0],be[1],be[2]),x.setFromUnitVectors(O,Ae),n.compose(y.set(Mt[0],Mt[1],Mt[2]),x,g.set(.08,46,.08)),xe.copy(B%2?Yn:qo).multiplyScalar(fe*.9)):(n.compose(y.set(0,-50,0),x.identity(),g.set(1e-4,1e-4,1e-4)),xe.setRGB(0,0,0)),ce.setMatrixAt(Ao+B,n),ce.setColorAt(Ao+B,xe);n.compose(Ft.set(Mt[0],Mt[1],Mt[2]),Ut,g.setScalar(fe>.004?.5:.001)),se.setMatrixAt(Po,n),se.setColorAt(Po,xe.copy(qo).multiplyScalar(fe*.6));const Pe=X.follow*(1-.8*b);if(Pe>.004){da(i,x0),Ae.set(x0[0]-Se[0],x0[1]-Se[1],x0[2]-Se[2]);const B=Ae.length()+3;Ae.normalize(),be[0]=Ae.x,be[1]=Ae.y,be[2]=Ae.z,x.setFromUnitVectors(O,Ae),n.compose(y.set(Se[0],Se[1],Se[2]),x,g.set(1.05,B,1.05)),ce.setMatrixAt(_0,n),ce.setColorAt(_0,xe.copy(j0).multiplyScalar(Pe*.5));const N=en(Se[0],Se[1],Se[2],be,jo);N&&(n.compose(y.set(N[0],N[1]+.035,N[2]),x.identity(),g.set(2.3,1,2.3)),de.setMatrixAt(ve.length,n),de.setColorAt(ve.length,xe.copy(j0).multiplyScalar(Pe*.55))),n.compose(Ft.set(Se[0],Se[1],Se[2]),Ut,g.setScalar(.75)),se.setMatrixAt(I0,n),se.setColorAt(I0,xe.copy(j0).multiplyScalar(Pe*.9))}else n.compose(y.set(0,-50,0),x.identity(),g.set(1e-4,1e-4,1e-4)),ce.setMatrixAt(_0,n),de.setMatrixAt(ve.length,n),se.setMatrixAt(I0,n);const Ee=X.blind*ze;for(let B=0;B<a0.length;B++){const N=a0[B];n.compose(Ft.set(N[0],N[1],N[2]),Ut,g.setScalar(Ee>.004?.8+.5*Ee:.001)),se.setMatrixAt(To+B,n),se.setColorAt(To+B,xe.copy(Xo).multiplyScalar(Ee*.85))}M.uBlind.value.copy(Xo).multiplyScalar(Ee*.1),Pt.uSpark.value.x=X.spark,Pt.uCO2.value=X.co2,Pt.uConf.value=X.confetti,Pt.uHazeC.value.copy(Ue).lerp(Oe,.3).multiplyScalar((.022+.03*C("spill"))*(1-.5*b)),r0.uWall.value=X.wall*(1-.6*b),r0.uWA.value.copy(Ue).multiplyScalar(.7),r0.uWB.value.copy(Oe).multiplyScalar(.85),ee.uPetal.value=X.petal,ce.instanceMatrix.needsUpdate=!0,ce.instanceColor.needsUpdate=!0,de.instanceMatrix.needsUpdate=!0,de.instanceColor.needsUpdate=!0,se.instanceMatrix.needsUpdate=!0,se.instanceColor.needsUpdate=!0}at(0);const Te={top:0,bot:0,vt:0,vb:0};let y0=null,Z0=0,Q0=null,tn=-1e9,g0=0,Dt=null,on=-1e9;function Jn(e){if(Math.abs(e-tn)<.15)return g0;if(tn=e,g0=0,Q0){for(const c of Q0()||[])if(A0(c.x,c.z)<S.near)return g0=1;return 0}if(!Dt&&e-on>3){on=e;let c=o.group;for(;c&&c.parent;)c=c.parent;Dt=c&&c.children.find(u=>u.isPoints&&u.material&&u.material.isPointsMaterial&&!u.material.vertexColors&&u.material.size===.5)||null}if(!Dt)return 0;const s=Dt.geometry.getAttribute("position").array,i=Math.min(Dt.geometry.drawRange.count,s.length/3);for(let c=0;c<i;c++)if(A0(s[c*3],s[c*3+2])<S.near)return g0=1;return 0}const nn=new t.Color,an=new t.Color;function ea(e,s,i){if(!i||i.space!=="concert"&&i.space!=="stage")return;y0?[Te.top,Te.bot,Te.vt,Te.vb]=[y0[0],y0[1],0,0]:(Z0=ka(i,nt?nt.position:null)||Jn(s)?1:0,Oa(Te,Z0,e)),Wt.uOpen.value.set(Te.top,Te.bot);const c=ln(i.space==="concert"?me:Jo(s),Xn),u=v0[c.cue.pal],f=v0[c.next.pal];nn.copy(u[0]).lerp(f[0],c.k),an.copy(u[1]).lerp(f[1],c.k),Wt.uLeak.value.copy(nn).lerp(an,.45).multiplyScalar(.6+.6*Vo(c.cue.spill,c.next.spill,c.k)),Wt.uLeakK.value=1-St(0,.12,Math.max(Te.top,Te.bot))}return{update(e,s,i){if(ea(e,s,i),!(i&&i.space&&i.space!=="concert"&&i.space!=="stage")){if(De=i||De,!h0){const c=q0?q0():null;Y0=s,me=c!=null?c*j:Jo(s)}at(me)}},hold(e){return!e&&h0&&(m0=me-w0(Y0)),h0=!!e,h0},syncClock(e){Number.isFinite(e)&&(Qo=e-Date.now())},beat:()=>me/j,fxNow(e){return e!==void 0&&(Me=e?{name:e,at:me/j}:null,at(me)),{...X,forced:Me?Me.name:null}},flashmob(e){return e===!0?Re=me/j:e===!1?Re=!1:e===null&&(Re=null),e!==void 0&&at(me),{on:Ge>=0,beat:Ge,w:we.w,next:Re===!1?null:ca(me/j)*j,auto:Re==null}},setBeatClock(e){q0=typeof e=="function"?e:null},setCamera(e){nt=e},setCue(e){ot=e&&G.find(s=>s.name===e)||null,at(me)},setOccupied(e){const s=e?v.seatById(e):null;u0=s?s.idx:-1,i0=-1},setOccupiedSeats(e){const s=_t.update(e);return s&&(i0=-1),s},occupiedSeats:()=>_t.count,setStickMode(e){K0=e||null,at(me)},stickAt(e,s,i,c=0,u=null){const f=u||{},m=In(e,s,i),h=2**oe.card,z=m>=0?Math.floor(Bt[m]/h)%2:0;return fo(f,e,i,m>=0?Ie[m*4]:.5,m>=0?Ie[m*4+1]:.25,c,me,oe.w,$t,me/j,z,h),we.w>0?(ia(e,i,we,Zn,yt),f.r+=(yt.r-f.r)*we.w,f.g+=(yt.g-f.g)*we.w,f.b+=(yt.b-f.b)*we.w,f.k+=(yt.k-f.k)*we.w,f.lift=yt.lift*we.w):f.lift=0,f.mob=we.w,f.seat=m,f},jump(e){m0=e-w0(Y0),me=e,at(e)},setCurtain(e,s=e){y0=e==null?null:[e,s]},curtain:()=>({top:Te.top,bot:Te.bot,want:Z0}),setPeople(e){Q0=typeof e=="function"?e:null},meshes:{boxMesh:je,chairs:At,beams:ce,sticks:l0,nearMesh:c0,pools:de,main:ge,curtain:H0,leak:V0},near:()=>Fe};function U(e){return o.own?o.own(e):e}}export{Yt as CARDS,zt as CARD_ROWS,Zt as CARD_ROWS_KO,fa as CO2_SEC,Kt as CONCERT_TITLE,eo as CONCERT_WHEN,Xt as CONF_AT,ro as CONF_BEATS,G as CUES,Vt as CUE_AT,ut as CURTAIN,to as CYCLE,Ke as CYCLE_BEATS,Se as FOLLOW_SRC,dn as FX_LEVEL,lt as HEART_EYE,lo as HEART_FIT,ma as HEART_LOOK,Aa as HOUSE,Mt as LASER_SRC,Ea as LOBBY_LIGHT,La as LOOKS,Ce as MASTER,Be as MASTER_BEATS,ke as MOB,M0 as MOB_ARC,He as MOB_AXIS,b0 as MOB_ORIGIN,ct as MOB_PAL,Le as MOB_PERIOD,Ht as PALETTES,un as QF,Ne as QW,vn as RIG,C0 as SPARK_BEATS,_a as STICK_BEAT_HZ,io as STICK_CYCLE_BEATS,xa as STICK_DIM,mn as STICK_HAND,z0 as STICK_LANTERN,co as STICK_PAL,S0 as STICK_SCENES,oo as STROBE,po as WALK_COL,Ta as WALK_LED,Pa as WALK_POOL,Ia as buildConcertHall,ba as cardBits,ln as cueAt,A0 as curtainDist,Oa as curtainStep,ka as curtainWant,sa as dirInto,Sa as fixtures,da as followTarget,pa as fxState,gn as heartAxes,va as laserDir,Na as layoutConcert,so as mobAt,ia as mobColor,la as mobState,ca as mobWait,za as occupiedSet,ra as rigState,na as showTime,Qt as standCells,Wa as stickColor,fo as stickColorTo,hn as stickScene,oa as strobeAt,wa as textGrid,Ba as walkLights};
