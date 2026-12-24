import*as p from"./concert_plan.js?v=6e538988f7";import{RES as sa}from"./pace.js?v=6e538988f7";import{BPM as ra,BEAT as V,LOOP_BARS as fn}from"./concert_bgm.js?v=6e538988f7";const Vt="2027 RESCENE CONCERT 〈NOTES : BLOOMING〉",no="2027. 2. 19 – 2. 21 · 서울 올림픽공원 올림픽홀";function Ua(o,r=[]){if(!o)return null;const t=[];for(const a of r)a.kind!=="eraline"||a.space!=="concert"||t.push({id:a.id,kind:"eraline",space:"concert",x:a.x,z:a.z,a:a.a,y:a.y,w:a.w,h:a.h,ref:!0,label:"콘서트 안내",card:{tag:"콘서트 체험관",title:Vt,sub:no,lines:["추가 공연 예고 · 대전 · 광주 · 부산","아무 자리에나 가서 [앉기]를 눌러 보세요."]}});return{pickables:t,seats:p.SEATS,solids:p.SOLIDS,stage:p.STAGE,runway:p.RUNWAY,center:p.CENTER,console:p.CONSOLE,upper:p.UPPER,counts:p.counts()}}const qt={dawn:["#6c55d8","#cdbdff","#2c3a9a"],spread:["#a58bff","#ffe4c8","#3f57ff"],rise:["#b27cff","#ffffff","#5a7dff"],dark:["#2a1f55","#4a3a8a","#1a2a66"],bloom:["#ff7ab8","#fff4f8","#b98cff"]},G=[{name:"dawn",beats:16,pal:"dawn",beams:.22,mode:"fan",speed:.06,led:.2,ledMode:0,spill:.3,sweep:.12,strobe:0},{name:"spread",beats:16,pal:"spread",beams:.5,mode:"fan",speed:.12,led:.36,ledMode:0,spill:.5,sweep:.3,strobe:0},{name:"rise",beats:15,pal:"rise",beams:.75,mode:"sweep",speed:.22,led:.5,ledMode:1,spill:.6,sweep:.5,strobe:0},{name:"breath",beats:1,pal:"dark",beams:.04,mode:"fan",speed:.1,led:.05,ledMode:0,spill:.06,sweep:0,strobe:0},{name:"bloom",beats:16,pal:"bloom",beams:.95,mode:"burst",speed:.3,led:.6,ledMode:1,spill:.75,sweep:.55,strobe:0}];for(const o of G)o.dur=o.beats*V;const qe=G.reduce((o,r)=>o+r.beats,0),ao=qe*V,so={beats:4,on:.07,amp:.55};function ca(o){return o<0||o>=so.beats?0:o%1*V<so.on?so.amp:0}function pn(o,r=null){const t=r||{};let a=(o%ao+ao)%ao;for(let x=0;x<G.length;x++){const m=G[x];if(a<m.dur){const d=G[(x+1)%G.length],l=d.name==="breath"?.12:d.name==="bloom"?.35:Math.min(2.4,m.dur*.3);return t.cue=m,t.next=d,t.k=Math.max(0,Math.min(1,(a-(m.dur-l))/l)),t.t=a,t.beat=a/V,t.i=x,t}a-=m.dur}return Object.assign(t,{cue:G[0],next:G[1],k:0,t:0,beat:0,i:0}),t}const jt=G.map((o,r)=>G.slice(0,r).reduce((t,a)=>t+a.beats,0)),ke=1280,Me=ke*V;function la(o,r=0){return((o+r)/1e3%Me+Me)%Me}const st=Math.PI*2,_e=o=>Math.round(o*Me/st)*st/Me,vn=o=>Math.round(o*Me)/Me,W=o=>o.toFixed(6),ee=o=>o<=0?0:o>=1?1:o*o*(3-2*o),dn=o=>o-Math.floor(o),K=(o,r)=>o/r*st,ia=o=>o<.1?ee(o/.1):Math.exp(-4*(o-.1));function ua(o,r,t){const a=Math.sin(r);return t[0]=a*Math.sin(o),t[1]=-Math.cos(r),t[2]=-a*Math.cos(o),t}function xn(o,r,t,a,x){const m=r-o.x,d=t-o.y,l=a-o.z;return x[0]=Math.atan2(m,-l),x[1]=Math.acos(Math.max(-1,Math.min(1,-d/Math.hypot(m,d,l)))),x}const Q=32,ro={specials:(o,r,t,a)=>(a[0]=r*.3,a[1]=.2+.018*Math.sin(K(t,Q)+o.i*.8),a),crown:(o,r,t,a)=>(a[0]=r*.9+.02*Math.sin(K(t,Q)+r*3),a[1]=2.8+.025*Math.sin(K(t,Q)+r*Math.PI),a),crownWide:(o,r,t,a)=>(a[0]=r*1.8,a[1]=2.55+.035*Math.sin(K(t,Q)-r*Math.PI),a),fan:(o,r,t,a)=>(a[0]=r*1.3+.085*Math.sin(K(t,Q)-r*Math.PI),a[1]=1.02+.035*Math.sin(K(t,Q)-r*Math.PI+1.2),a),fanWide:(o,r,t,a)=>(a[0]=r*1.75+.06*Math.sin(K(t,Q)-r*Math.PI),a[1]=1.18+.03*Math.sin(K(t,Q)-r*2),a),cross:(o,r,t,a)=>(a[0]=-r*1.5+.03*Math.sin(K(t,Q)+o.i),a[1]=.92+.025*Math.sin(K(t,Q)),a),focus:(o,r,t,a)=>xn(o,p.CENTER.x+.6*Math.sin(K(t,Q)),1.6,p.CENTER.z-.6+.6*Math.cos(K(t,Q)),a),sky:(o,r,t,a)=>(a[0]=r*.5,a[1]=2.92,a),burst:(o,r,t,a)=>(o.kind==="back"?[a[0],a[1]]=[r*2.4,2.25]:o.kind==="floor"?[a[0],a[1]]=[r*2.3,2.3]:o.kind==="mid"?[a[0],a[1]]=[r*1.6,.85]:[a[0],a[1]]=[r*1.85,1.22],a),bally:(o,r,t,a)=>{const x=K(t,Q)+o.i/o.n*st,m=o.kind==="back"?r*2:o.kind==="floor"?r*1.9:r*1.5,d=o.kind==="back"?2.4:o.kind==="floor"?2.5:1.05;return a[0]=m+.11*Math.sin(x),a[1]=d+.08*Math.cos(x),a},centerSpot:(o,r,t,a)=>xn(o,p.CENTER.x+r*2.2+.18*Math.sin(K(t,Q)+o.i),p.CENTER.h+.2,p.CENTER.z+.18*Math.cos(K(t,Q)+o.i),a),scan:(o,r,t,a)=>(a[0]=r*1.3+.275*Math.sin(K(t,Q)+r*Math.PI),a[1]=.72+.09*Math.sin(K(t,Q)+o.i*1.3),a),crowd:(o,r,t,a)=>(a[0]=r*1.5+.125*Math.sin(K(t,Q)+o.i*1.1),a[1]=.55+.06*Math.cos(K(t,Q)+o.i*1.1),a),upFan:(o,r,t,a)=>(a[0]=r*1.5,a[1]=2.7+.06*Math.sin(K(t,Q)-r*Math.PI),a),upWide:(o,r,t,a)=>(a[0]=r*2.2,a[1]=2.45+.04*Math.sin(K(t,Q)-r*Math.PI),a)},Da=Object.keys(ro),mn={dawn:[{at:0,dur:6,ripple:1,front:["specials",.14],back:["crown",.26],mid:["centerSpot",0],floor:["upFan",0]},{at:8,dur:5,ripple:1,front:["specials",.2],back:["crownWide",.24],mid:["centerSpot",.1],floor:["upFan",0]}],spread:[{at:0,dur:5,ripple:1,front:["fan",.5],back:["crownWide",.3],mid:["centerSpot",.25],floor:["upFan",0]},{at:8,dur:5,ripple:1,front:["fanWide",.5],back:["crown",.3],mid:["scan",.22],floor:["upFan",.18]}],rise:[{at:0,dur:5,ripple:1,front:["cross",.72],back:["crownWide",.62],mid:["scan",.5],floor:["upWide",.5]},{at:8,dur:5,ripple:1,front:["focus",.78],back:["sky",.7],mid:["crowd",.45],floor:["upFan",.7]}],breath:[{at:0,dur:.75,pdelay:.18,ldur:.15,ripple:0,front:["burst",0],back:["burst",0],mid:["burst",0],floor:["burst",0]}],bloom:[{at:0,dur:.4,ripple:0,chase:.12,front:["burst",.95],back:["burst",.85],mid:["burst",.6],floor:["burst",.9]},{at:8,dur:6,ripple:1,chase:.12,front:["bally",.92],back:["bally",.82],mid:["crowd",.6],floor:["bally",.85]}]},Xt=[0,0],co=[0,0];function fa(o,r,t={},a=null){let x=0;if(a)x=Math.max(0,G.findIndex(pe=>pe.name===a));else for(;x+1<G.length&&r>=jt[x+1];)x++;const m=a?dn(r/G[x].beats)*G[x].beats:r-jt[x];a&&(r=jt[x]+m);const d=mn[G[x].name];let l=d.length-1;for(;l>0&&m<d[l].at;)l--;const A=d[l],L=mn[G[(x+G.length-1)%G.length].name],U=l>0?d[l-1]:L[L.length-1],s=o.n>1?o.i/(o.n-1):.5,v=s-.5,w=m-A.at-(A.ripple??.4)*s,M=ee((w-(A.pdelay??0))/A.dur),z=ee(w/(A.ldur??A.dur)),_=l>0?G[x].name:G[(x+G.length-1)%G.length].name,[O,C]=U[o.kind],[E,$]=A[o.kind];ro[O](o,v,r,Xt),ro[E](o,v,r,co),t.pan=Xt[0]+(co[0]-Xt[0])*M,t.tilt=Xt[1]+(co[1]-Xt[1])*M;let j=C+($-C)*z;const Y=U.chase??(_==="dawn"?0:.06),Oe=A.chase??(G[x].name==="dawn"?0:.06),J=Y+(Oe-Y)*z;return J>0&&(j*=1-J+J*ia(dn(r-s*.75))),t.level=j,t}const Be={every:5,at:4,beats:28},Ie=Be.every*qe,rt=["#ff8cc6","#ffc6de","#fff1f6"],z0=[(p.STAGE.x0+p.STAGE.x1)/2,p.STAGE.z0],je=[(p.STAGE.x0+p.STAGE.x1)/2,(p.STAGE.z0+p.STAGE.z1)/2],Yt=.24,S0=(()=>{let o=1/0,r=-1/0;for(const t of p.SEATS){const a=Math.atan2(t.x-je[0],je[1]-t.z);o=Math.min(o,a),r=Math.max(r,a)}return[o,r]})();function lo(o){const r=(o%Ie+Ie)%Ie-Be.at;return r>=0&&r<Be.beats?r:-1}function pa(o){if(lo(o)>=0)return 0;const r=(o%Ie+Ie)%Ie;return r<Be.at?Be.at-r:Ie-r+Be.at}function va(o,r={}){if(!(o>=0&&o<Be.beats))return r.w=0,r.ring=0,r.band=S0[0]-1,r.breath=0,r;r.w=ee(o)*(1-ee((o-24)/4)),r.ring=54*ee((o-2)/8);const t=S0[1]-S0[0]+6*Yt;return r.band=S0[0]-3*Yt+t*ee((o-10)/10),r.breath=o>=20&&o<24?Math.sin(Math.PI*(o-20)/2)**2:0,r}function da(o,r,t,a,x={}){const[m,d,l]=a,A=Math.hypot(o-z0[0],r-z0[1]),L=1-zt(t.ring-2,t.ring+2,A),U=Math.exp(-(((A-t.ring)/2.4)**2))*zt(1,3,t.ring),s=Math.atan2(o-je[0],je[1]-r),v=Math.exp(-(((s-t.band)/Yt)**2)),w=zt(-.2,.2,t.band-s);let M=.16+.62*L+.75*U+.06*w+.85*v;const z=U*.8,_=.35*w,O=v*.85,C=t.breath;for(let E=0;E<3;E++){let $=m[E]+(l[E]-m[E])*z;$+=(d[E]-$)*_,$+=(l[E]-$)*O,$+=(l[E]-$)*.2*C,x["rgb"[E]]=$}return M*=1+.22*C,x.k=M,x.lift=v,x}const xa=`
  uniform vec4 uMobA; // x 몫 · y 고리 반지름 · z 파도 띠 가운데 각 · w 함께 숨
  uniform vec3 uMobP0, uMobP1, uMobP2;
  float mobLift(vec3 p) {
    float th = atan(p.x - ${W(je[0])}, ${W(je[1])} - p.z);
    float x = (th - uMobA.z) / ${W(Yt)};
    return exp(-x * x) * uMobA.x;
  }
  vec4 mobProgram(vec3 p) {
    float d = distance(p.xz, vec2(${W(z0[0])}, ${W(z0[1])}));
    float inside = 1.0 - smoothstep(uMobA.y - 2.0, uMobA.y + 2.0, d);
    float fr = (d - uMobA.y) / 2.4;
    float front = exp(-fr * fr) * smoothstep(1.0, 3.0, uMobA.y);
    float th = atan(p.x - ${W(je[0])}, ${W(je[1])} - p.z);
    float x = (th - uMobA.z) / ${W(Yt)};
    float g = exp(-x * x);
    float passed = smoothstep(-0.2, 0.2, uMobA.z - th);
    float k = 0.16 + 0.62 * inside + 0.75 * front + 0.06 * passed + 0.85 * g;
    vec3 c = mix(uMobP0, uMobP2, front * 0.8);
    c = mix(c, uMobP1, 0.35 * passed);
    c = mix(c, uMobP2, g * 0.85);
    c = mix(c, uMobP2, 0.2 * uMobA.w);
    return vec4(c, k * (1.0 + 0.22 * uMobA.w));
  }`,Zt=[Be.at+18,3*qe+56],io=26,A0=4,ma=1.1,hn={follow:{dawn:0,spread:.45,rise:.6,breath:0,bloom:.7},wall:{dawn:.14,spread:.3,rise:.45,breath:.04,bloom:.75}};function wn(o,r){let t=0;for(;t+1<G.length&&o>=jt[t+1];)t++;const a=G[t],x=G[(t+1)%G.length],m=Math.min(2,a.beats*.5),d=ee((o-jt[t]-(a.beats-m))/m);return r[a.name]+(r[x.name]-r[a.name])*d}function ha(o,r={}){const t=(o%ke+ke)%ke,a=Math.floor(t/qe),x=t-a*qe;r.loop=a,r.laser=x>=48?ee((x-50)/2)*(1-ee((x-61.5)/2)):0,r.blind=x>=48&&x<52?x<48.5?ee((x-48)/.5):1-ee((x-48.5)/3):0,r.petal=x>=48?ee(x-48)*(1-ee((x-62)/2)):0,r.co2=a%2===1&&x>=48&&x<53?(x-48)*V:-1,r.spark=-1,a%2===0&&x>=56&&x<56+A0+3?r.spark=(x-56)*V:a%Be.every===0&&x>=24&&x<24+A0+3&&(r.spark=(x-24)*V);const m=t%Ie,d=m>=Zt[1]?Zt[1]:m>=Zt[0]?Zt[0]:Zt[1]-Ie;return r.confetti=m-d<io?(m-d)*V:-1,r.follow=wn(x,hn.follow),r.wall=wn(x,hn.wall),r}const bt=[p.CENTER.x,10.6,p.STAGE.z0+.6];function wa(o,r,t,a){const x=1.65+.12*Math.sin(K(t,64)),m=(r>1?o/(r-1)-.5:0)*x+.1*Math.sin(K(t,64)+1),d=.05+.025*Math.sin(K(t,32));return a[0]=Math.sin(m)*Math.cos(d),a[1]=Math.sin(d),a[2]=-Math.cos(m)*Math.cos(d),a}const Se=[72.9,13.4,p.CONCERT.z0+.9];function ya(o,r){const t=K(o,64),a=(p.CENTER.z+p.STAGE.z0+2.3)/2,x=(p.STAGE.z0+2.3-p.CENTER.z)/2;return r[0]=p.CENTER.x+.4*Math.sin(2*t),r[1]=2.3,r[2]=a+x*Math.cos(t),r}const uo=["#ff8cc6","#b59cff","#fff1f6"],ga=.7,yn=1.05,T0=.118,ct=[72.75,6.5,67.5],ba=[72.75,.8,38],fo={sx:.205,sy:.16,y0:-.035},P0=[{name:"twinkle",sway:.22,swayBeats:8},{name:"wave",sway:.16,swayBeats:8},{name:"zones",sway:.18,swayBeats:4},{name:"beat",sway:.1,swayBeats:4},{name:"card",sway:.04,swayBeats:8}],Qt=["heart","remine","rescene","ko"],po=fn*4*Qt.length,$a=ra/60,lt=Object.fromEntries(P0.map((o,r)=>[o.name,r])),Mt=[[0,"twinkle"],[16,"wave"],[32,"zones"],[48,"card"]];function gn(o,r=null,t=null){const a=t||{w:[0,0,0,0,0],swayA:[0,8],swayB:[0,8]},x=a.w;if(x.fill(0),r){const E=Qt.indexOf(r),$=E>=0?"card":r in lt?r:"twinkle",j=P0[lt[$]];return x[lt[$]]=1,a.card=Math.max(0,E),a.sway=j.sway,a.swayBeats=j.swayBeats,a.name=E>=0?r:$,a.swayA[0]=a.swayB[0]=j.sway,a.swayA[1]=a.swayB[1]=j.swayBeats,a.swayK=0,a}const m=fn*4,d=(o%po+po)%po,l=Math.floor(d/m),A=d-l*m;let L=Mt.length-1;for(;L>0&&A<Mt[L][0];)L--;const U=Mt[L][1],s=(L+1)%Mt.length,v=Mt[s][1],w=s===0?m:Mt[s][0],M=v==="card"?.25:2,z=Math.max(0,Math.min(1,(A-(w-M))/M)),_=P0[lt[U]],O=P0[lt[v]];x[lt[U]]+=1-z,x[lt[v]]+=z;const C=l%Qt.length;return a.card=C,a.sway=_.sway*(1-z)+O.sway*z,a.swayBeats=z<.5?_.swayBeats:O.swayBeats,a.name=U==="card"?Qt[C]:U,a.swayA[0]=_.sway,a.swayA[1]=_.swayBeats,a.swayB[0]=O.sway,a.swayB[1]=O.swayBeats,a.swayK=z,a}const Ma={R:["11110","10001","11110","10100","10010","10001"],E:["11111","10000","11110","10000","10000","11111"],S:["01111","10000","01110","00001","00001","11110"],C:["01111","10000","10000","10000","10000","01111"],N:["10001","11001","10101","10011","10001","10001"],M:["10001","11011","10101","10001","10001","10001"],I:["11111","00100","00100","00100","00100","11111"],리:["11110010","00010010","00010010","11110010","10000010","10000010","11110010","00000010","00000010"],센:["0010000101","0010000101","0101001101","1000100101","0000000101","1000000000","1000000000","1000000000","1111111111"],느:["01000000","01000000","01000000","01111110","00000000","00000000","11111111","00000000","00000000"]};function Ca(o){const r=[...o].map(d=>Ma[d]),t=Math.max(...r.map(d=>d.length)),a=[];let x=0;for(const d of r)a.push(x),x+=d[0].length+1;const m=x-1;return{w:m,h:t,on(d,l){if(d<0||l<0||d>=m||l>=t)return!1;let A=0;for(;A+1<a.length&&d>=a[A+1];)A++;const L=r[A],U=d-a[A];return U<L[0].length&&l<L.length&&L[l][U]==="1"}}}const za={remine:"REMINE",rescene:"RESCENE",ko:"리센느"},Ct=[6,11],Jt=[1,11],Sa=new Set(["Cf","Cb"]);function e0(o,r=Ct){const t=new Array(o.length).fill(null),a={};o.forEach((x,m)=>{Sa.has(x.bank)&&x.row>=r[0]&&x.row<=r[1]&&(a[x.row]||=[]).push(m)});for(const[x,m]of Object.entries(a)){m.sort((l,A)=>o[l].x-o[A].x);const d=m.findIndex(l=>o[l].zone==="C2b"||o[l].zone==="C2a");m.forEach((l,A)=>t[l]=[A-d-9,r[1]-Number(x)])}return t}function Aa(o){const r=new Float32Array(o.length),[t,a,x]=Cn(),m=e0(o,Ct),d=e0(o,Jt),l=v=>{let w=1/0;const M={};v.forEach(z=>z&&(M[z[1]]||=[]).push(z[0]));for(const z of Object.values(M))w=Math.min(w,-Math.min(...z),Math.max(...z)+1);return Math.floor(w)*2-2},A=l(m),L=l(d),U=Object.fromEntries(Object.entries(za).map(([v,w])=>[v,Ca(w)])),s=(v,w,M,z)=>{const _=Math.max(1,z/v.w),O=Math.floor((w[0]+v.w*_/2)/_+1e-6);return v.on(O,w[1]-M)};return o.forEach((v,w)=>{let M=0;const z=[v.x-ct[0],v.floor+yn+T0-ct[1],v.z-ct[2]],_=Math.max(.5,z[0]*t[0]+z[1]*t[1]+z[2]*t[2]),O=(z[0]*a[0]+z[1]*a[1]+z[2]*a[2])/_/fo.sx,C=((z[0]*x[0]+z[1]*x[1]+z[2]*x[2])/_-fo.y0)/fo.sy,E=O*O+C*C-1;E*E*E-O*O*C*C*C<=0&&(M|=1),m[w]&&s(U.remine,m[w],0,A)&&(M|=2),m[w]&&s(U.rescene,m[w],0,A)&&(M|=4),d[w]&&s(U.ko,d[w],1,L)&&(M|=8),r[w]=M}),r}const vo=.7*Me/st,bn=1.3*Me/st,Mn=st/Me,Ta=`
  vec4 stickBase(vec3 p, vec2 rnd, float zone, float card) {
    float own = 0.5 + 0.5 * sin(uTime * floor(mix(${W(vo)}, ${W(bn)}, rnd.y)) * ${Mn.toExponential(8)} + rnd.x * 6.2832);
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
  }`,Pa=`
  ${xa}
  ${Ta}
  vec4 stickProgram(vec3 p, vec2 rnd, float zone, float card) {
    vec4 r = stickBase(p, rnd, zone, card);
    if (uMobA.x > 0.001) r = mix(r, mobProgram(p), uMobA.x);
    r.w *= ${ga.toFixed(3)}; // 눈부심 줄임(플래시몹 포함)
    return r;
  }`;function Ea(o,r=t=>{const a=p.seatById(t);return a?a.idx:-1}){const t=new Uint8Array(o),a=new Int32Array(o),x=new Uint32Array(o);let m=0,d=0;return{occ:t,list:a,get count(){return m},has:l=>t[l]===1,update(l){d=d+1>>>0,d===0&&(x.fill(0),d=1);let A=0,L=!0;if(l)for(const U of l){const s=r(U);s<0||x[s]===d||(x[s]=d,A++,t[s]||(L=!1))}if(L&&A===m)return!1;for(let U=0;U<m;U++)t[a[U]]=0;if(m=0,l)for(const U of l){const s=r(U);s>=0&&!t[s]&&(t[s]=1,a[m++]=s)}return!0}}}function Cn(){const o=ba.map((l,A)=>l-ct[A]),r=Math.hypot(...o),t=o.map(l=>l/r),a=[-t[2],0,t[0]],x=Math.hypot(...a),m=a.map(l=>l/x),d=[m[1]*t[2]-m[2]*t[1],m[2]*t[0]-m[0]*t[2],m[0]*t[1]-m[1]*t[0]];return[t,m,d]}const zt=(o,r,t)=>{const a=Math.max(0,Math.min(1,(t-o)/(r-o)));return a*a*(3-2*a)},zn=[(p.STAGE.x0+p.STAGE.x1)/2,(p.STAGE.z0+p.STAGE.z1)/2],Sn=[.36,.2,.75];function xo(o,r,t,a,x,m,d,l,A,L,U=0,s=2){const v=A[0],w=A[1],M=A[2],_=.55+.45*(.5+.5*Math.sin(d*Math.floor(vo+(bn-vo)*x)*Mn+a*6.2832)),O=Math.hypot(r-zn[0],t-zn[1]),C=.5+.5*Math.sin(O*.22-L*.7854),E=zt(.25,.75,C),$=zt(.86,1,C),j=.5+.6*C,Y=((m+Math.floor(L/4))%3+3)%3,Oe=Y<.5?v:Y<1.5?w:M,J=(L%1+1)%1,pe=Math.exp(-J*6),k0=.3+.95*pe,Re=U?1:0,ut=(.3+(2.3*(s<1.5?.6:1)-.3)*Re)*(.92+.08*Math.exp(-J*4));for(let q=0;q<3;q++){const St=x>=.55?w[q]:v[q],Fe=w[q]+(v[q]-w[q])*E,Ce=Fe+(M[q]-Fe)*$,t0=v[q]+(M[q]-v[q])*pe*.55,ft=v[q]+(M[q]-v[q])*.35,Xe=Sn[q]+(ft-Sn[q])*Re;o["rgb"[q]]=St*l[0]+Ce*l[1]+Oe[q]*l[2]+t0*l[3]+Xe*l[4]}return o.k=_*l[0]+j*l[1]+.9*l[2]+k0*l[3]+ut*l[4],o.inHeart=Re,o.pulse=pe,o}function Ga(o,r,t,a,x,m,d=a/V,l=0,A=2){return xo({},o[0],o[2],r[0],r[1],t,a,x,m,d,l,A)}function ka(){const o=p.STAGE,r=(o.x0+o.x1)/2,t=[];for(let a=0;a<10;a++)t.push({kind:"front",i:a,n:10,x:o.x0+1.4+a*(o.x1-o.x0-2.8)/9,y:11,z:o.z0+.5});for(let a=0;a<8;a++)t.push({kind:"back",i:a,n:8,x:o.x0+2.4+a*(o.x1-o.x0-4.8)/7,y:11.5,z:o.z1-1.4});for(let a=0;a<6;a++)t.push({kind:"mid",i:a,n:6,x:r-11+a*22/5,y:12.2,z:p.RUNWAY.z-5.5});for(let a=0;a<6;a++)t.push({kind:"floor",i:a,n:6,x:o.x0+2.2+a*(o.x1-o.x0-4.4)/5,y:o.h+.05,z:o.z0+.35});return t}const Ba=.6,Oa=.9,mo={led:"#ffd7aa",pool:"#ffd9b2",lobby:"#ffd0a0"},Ra=.24,La=.9;function Na(){const o=[],r=[],t=(s,v,w,M,z,_,O,C=0)=>o.push({x:s,y:v,z:w,sx:M,sz:z,a:_,k:O,warm:C}),a=(s,v,w,M,z,_,O,C)=>r.push({x:s,y:v,z:w,sx:M,sy:z,sz:_,a:O,k:C}),x=p.concertHeight,m=new Map;for(const s of p.SEATS){const v=`${Math.floor(s.x)},${Math.floor(s.z)}`;m.has(v)||m.set(v,[]),m.get(v).push(s)}const d=(s,v,w,M)=>{const z=Math.floor(s),_=Math.floor(v);for(let O=z-1;O<=z+1;O++)for(let C=_-1;C<=_+1;C++)for(const E of m.get(`${O},${C}`)||[])if(Math.abs(E.floor-w)<=.3&&(E.x-s)**2+(E.z-v)**2<M*M)return!1;return!0};for(const s of p.SOLIDS){if(s.kind!=="strip")continue;const v=Math.atan2(-s.rz,s.rx),w=(C,E)=>[s.cx+s.rx*C+s.bx*E,s.cz+s.rz*C+s.bz*E];if(s.aisle){const C=s.hu*2-1,E=Math.max(1,Math.round(C/2.6));for(let Y=0;Y<E;Y++){const[Oe,J]=w(-s.hu+.5+(Y+.5)*C/E,0);t(Oe,s.h+.015,J,2.3,Math.min(1.1,s.hv*2-.15),v,.62)}const[$,j]=w(0,-s.hv+.02);a($,s.h+.004,j,s.hu*2-.4,.008,.016,v,.16);continue}const M=[],z=[];for(const C of p.SEATS){if(Math.abs(C.floor-s.h)>.011)continue;const E=C.x-s.cx,$=C.z-s.cz,j=E*s.rx+$*s.rz,Y=E*s.bx+$*s.bz;Math.abs(j)<=s.hu+.01&&Math.abs(Y)<=s.hv+.01&&(M.push(j),z.push([j,Y]))}M.sort((C,E)=>C-E);const _=[-s.hu+.2,s.hu-.2];for(let C=1;C<M.length;C++)M[C]-M[C-1]>.95&&_.push((M[C]+M[C-1])/2);const O=(C,E)=>z.every(([$,j])=>($-C)**2+(j-E)**2>=.36*.36);for(const C of _){const[E,$]=w(C,-s.hv+.014);if(!d(E,$,s.h,.3))continue;a(E,s.h+.006,$,.34,.012,.024,v,1);const j=O(C,-s.hv+.3)?-s.hv+.3:-s.hv+.17;if(!O(C,j))continue;const[Y,Oe]=w(C,j);t(Y,s.h+.015,Oe,.85,.5,v,1)}}for(const s of p.SOLIDS){if(s.kind!=="stair")continue;const v=s.axis==="x"?s.x1-s.x0:s.z1-s.z0,w=s.axis==="x"?s.z1-s.z0:s.x1-s.x0;for(let M=1;M<=s.n;M++){const z=s.up>0?(M-1)/s.n:(s.n-M)/s.n,_=z+1/s.n,O=s.h0+M*(s.h1-s.h0)/s.n,C=(s.up>0?z:_)*v+(s.up>0?.016:-.016),E=(z+_)/2*v;s.axis==="x"?(a(s.x0+C,O+.006,(s.z0+s.z1)/2,.024,.012,w-.14,0,.9),t(s.x0+E,O+.015,(s.z0+s.z1)/2,v/s.n*.95,w*.8,0,.75)):(a((s.x0+s.x1)/2,O+.006,s.z0+C,w-.14,.012,.024,0,.9),t((s.x0+s.x1)/2,O+.015,s.z0+E,w*.8,v/s.n*.95,0,.75))}}const l=new Map;for(const s of p.SEATS)s.floor===0&&s.grade!=="wheel"&&l.set(`${s.zone}:${s.row}`,[...l.get(`${s.zone}:${s.row}`)||[],s]);for(const s of l.values()){const v=s[0].a,w=[-Math.cos(v),Math.sin(v)],M=s.map(C=>({q:C,u:C.x*w[0]+C.z*w[1]})).sort((C,E)=>C.u-E.u),z=[],_=M[0].q,O=M[M.length-1].q;z.push([_.x-w[0]*.46,_.z-w[1]*.46],[O.x+w[0]*.46,O.z+w[1]*.46]);for(let C=1;C<M.length;C++)M[C].u-M[C-1].u>1&&z.push([(M[C].q.x+M[C-1].q.x)/2,(M[C].q.z+M[C-1].q.z)/2]);for(const[C,E]of z)x(C,E)!==0||!d(C,E,0,.38)||(a(C,.012,E,.07,.014,.07,v,.9),t(C,.012,E,.95,.95,v,.5))}const A=p.UPPER,L=p.UPPER_H;for(const[s,v]of[[A.east,A.east.x0+.12],[A.west,A.west.x1-.12]]){const w=Math.round((s.z1-s.z0)/2.6);for(let M=0;M<w;M++)t((s.x0+s.x1)/2,L+.015,s.z0+(M+.5)*(s.z1-s.z0)/w,(s.x1-s.x0)*.85,2.1,0,.7);a(v,L+.05,(s.z0+s.z1)/2,.02,.012,s.z1-s.z0-.4,0,.5)}{const s=A.back,v=Math.round((s.x1-s.x0)/2.8);for(let w=0;w<v;w++)t(s.x0+(w+.5)*(s.x1-s.x0)/v,L+.015,(s.z0+s.z1)/2-.3,2.4,(s.z1-s.z0)*.55,0,.6)}for(const s of[A.cornerA,A.cornerB]){const v=Math.max(1,Math.round((s.x1-s.x0)/3.2)),w=Math.max(1,Math.round((s.z1-s.z0)/3.2));for(let M=0;M<v;M++)for(let z=0;z<w;z++)t(s.x0+(M+.5)*(s.x1-s.x0)/v,L+.015,s.z0+(z+.5)*(s.z1-s.z0)/w,2.2,2.2,0,.5)}{const s=A.cornerA,v=s.x0+.1,w=A.east.x0;a((v+w)/2,L+.05,s.z1-.12,w-v-.2,.012,.02,0,.5)}for(const s of[39.7,42.35,45])for(let v=0;v<7;v++){const w=18.3+v*2.7;x(s,w)===0&&t(s,.012,w,3.6,3.6,0,.3,1)}const U=[[47.6,27.4],[51.2,31.4],[55.2,34.6],[59.6,37.2],[63.4,39.6]];for(let s=0;s+1<U.length;s++){const[v,w]=U[s],[M,z]=U[s+1],_=Math.max(1,Math.round(Math.hypot(M-v,z-w)/2.6));for(let O=0;O<_;O++){const C=v+(M-v)*O/_,E=w+(z-w)*O/_;x(C,E)===0&&d(C,E,0,.7)&&t(C,.012,E,1.9,1.9,0,.5,1)}}return{pools:o,leds:r}}const An=.45,it={x0:p.DOOR.x0-An,x1:p.DOOR.x1+An,xc:(p.DOOR.x0+p.DOOR.x1)/2,open0:p.DOOR.x0-.02,open1:p.DOOR.x1+.02,wall:p.CONCERT.z0+.15,z:p.CONCERT.z0+.33,hem:.012,top:4.395,rod:4.43,overlap:.04,folds:9,near:2.5};function E0(o,r){const t=Math.max(p.DOOR.x0,Math.min(p.DOOR.x1,o));return Math.hypot(o-t,r-it.z)}function Wa(o,r){if(o&&E0(o.x,o.z)<it.near)return 1;if(!r)return 0;if(E0(r.x,r.z)<1&&r.y<it.top+.8)return 1;if(o&&(r.z-it.z)*(o.z-it.z)<0){const t=(it.z-r.z)/(o.z-r.z),a=r.x+(o.x-r.x)*t;if(a>p.DOOR.x0-.5&&a<p.DOOR.x1+.5)return 1}return 0}function _a(o,r,t){let a=Math.min(Math.max(t,0),.25);for(;a>1e-6;){const x=Math.min(a,.016666666666666666);a-=x;const m=r?4.2:2.4;o.vt+=(m*m*(r-o.top)-2*m*o.vt)*x,o.top+=o.vt*x,o.top<0&&([o.top,o.vt]=[0,Math.max(0,o.vt)]),o.top>1&&([o.top,o.vt]=[1,Math.min(0,o.vt)]),o.vb+=(42*(o.top-o.bot)-6.5*o.vb)*x,o.bot+=o.vb*x}return o}async function Ha(o,r){if(!r)return null;const{THREE:t,MOBILE:a}=o,x=a||!!o.soft,m=e=>o.addTo(e),d=e=>new t.Color(e),l=p.STAGE,A=p.RUNWAY,L=p.CENTER,U=p.CONSOLE,s=new t.Vector3((l.x0+l.x1)/2,l.h,(l.z0+l.z1)/2),v=new t.Matrix4,w=new t.Quaternion,M=new t.Vector3,z=new t.Vector3,_=new t.Euler,O=new t.Vector3(0,1,0),C=new t.Vector3(0,-1,0),E={uSpill:{value:d("#6f5cff").multiplyScalar(.4)},uSea:{value:d("#ff8fc8").multiplyScalar(.05)},uStage:{value:s},uStageBox:{value:new t.Vector4((l.x0+l.x1)/2,(l.z0+l.z1)/2,(l.x1-l.x0)/2,(l.z1-l.z0)/2)},uSweepCol:{value:d("#ffffff").multiplyScalar(0)},uSweep:{value:new t.Vector4(72,40,1,0)},uSweepW:{value:2.2},uHouse:{value:d("#ffe6cf").multiplyScalar(Ba)},uLobby:{value:new t.Vector4(p.LOBBY.x0,p.LOBBY.z0,p.LOBBY.x1,p.BANNER.z)},uLobbyC:{value:d("#ffd9b5").multiplyScalar(La)},uBlind:{value:d("#000000")}},$={uStone:{value:null},uBanT:{value:null}};{const e=D(new t.DataTexture(new Uint8Array([128,128,128,255]),1,1));if(e.needsUpdate=!0,$.uStone.value=e,typeof document<"u"){const n=new URL("../scene/tex/f_stone.webp",import.meta.url),c=new URL(import.meta.url).searchParams.get("v");c&&n.searchParams.set("v",c),new t.TextureLoader().load(n.href,i=>{i.wrapS=i.wrapT=t.RepeatWrapping,i.colorSpace=t.SRGBColorSpace,$.uStone.value=D(i)})}}const j=(e,n)=>{const c=(f,u)=>{const h=Math.sin(f*127.1+u*311.7)*43758.5453;return h-Math.floor(h)},i=(f,u)=>{const h=Math.floor(f),y=Math.floor(u),S=f-h,b=u-y,g=S*S*(3-2*S),T=b*b*(3-2*b);return(c(h,y)*(1-g)+c(h+1,y)*g)*(1-T)+(c(h,y+1)*(1-g)+c(h+1,y+1)*g)*T};return 1+(i(e*.13,n*.13)-.5)*.16+(i(e*.31+40,n*.31)-.5)*.1},Y=e=>{const n=new t.MeshStandardMaterial(e);return n.onBeforeCompile=c=>{Object.assign(c.uniforms,E),c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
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
  }`)},n.customProgramCacheKey=()=>"concert-spill2",n},Oe=(()=>{const e=new t.BoxGeometry(1,1,1);e.translate(0,.5,0);const n=e.getAttribute("normal"),c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const f=n.getY(i)>.5?1:n.getY(i)<-.5?.2:.5;c.set([f,f,f],i*3)}return e.setAttribute("color",new t.BufferAttribute(c,3)),e})(),J=[],pe={seat:"#25222f",aisle:"#2d2a38",upper:"#2a2734",stair:"#33303f",stage:"#0d0c12",console:"#15141b",speaker:"#09090c",runwayStep:"#2a2734"};for(const e of p.SOLIDS)if(e.kind==="strip")J.push({x:e.cx,z:e.cz,ang:Math.atan2(-e.rz,e.rx),w:e.hu*2,d:e.hv*2,y0:0,h:e.h,col:e.aisle?pe.aisle:pe.seat});else if(e.kind==="box"){const n=e.part==="stage"||e.part==="runway-line"?pe.stage:e.part==="console"?pe.console:e.part==="runway-step"?pe.runwayStep:pe.upper;J.push({x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2,ang:0,w:e.x1-e.x0,d:e.z1-e.z0,y0:0,h:e.h,col:n})}else if(e.kind==="stair"){const n=e.axis==="x"?e.x1-e.x0:e.z1-e.z0;for(let c=1;c<=e.n;c++){const i=e.up>0?(c-1)/e.n:(e.n-c)/e.n,f=i+1/e.n,u=e.h0+c*(e.h1-e.h0)/e.n;e.axis==="x"?J.push({x:e.x0+(i+f)/2*n,z:(e.z0+e.z1)/2,ang:0,w:n/e.n,d:e.z1-e.z0,y0:0,h:u,col:pe.stair}):J.push({x:(e.x0+e.x1)/2,z:e.z0+(i+f)/2*n,ang:0,w:e.x1-e.x0,d:n/e.n,y0:0,h:u,col:pe.stair})}}{const e=p.DOOR,n=p.DOOR_GAP,c=(n.z0+n.z1)/2,i=n.z1-n.z0+.26;J.push({x:e.x0-.15,z:c,ang:0,w:.3,d:i,y0:0,h:e.h+.3,col:"#141320"}),J.push({x:e.x1+.15,z:c,ang:0,w:.3,d:i,y0:0,h:e.h+.3,col:"#141320"}),J.push({x:(e.x0+e.x1)/2,z:c,ang:0,w:e.x1-e.x0,d:i,y0:e.h,h:.3,col:"#0d0c14"}),J.push({x:(e.x0+e.x1)/2,z:c,ang:0,w:e.x1-e.x0,d:i,y0:-.05,h:.052,col:"#121119"})}for(const e of p.SPEAKERS)J.push({x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2,ang:0,w:e.x1-e.x0,d:e.z1-e.z0,y0:0,h:1.7,col:pe.speaker});const k0=D(Y({vertexColors:!0,roughness:.92,metalness:0})),Re=new t.InstancedMesh(Oe,k0,J.length);J.forEach((e,n)=>{w.setFromAxisAngle(O,e.ang),v.compose(M.set(e.x,e.y0,e.z),w,z.set(e.w,e.h,e.d)),Re.setMatrixAt(n,v),Re.setColorAt(n,d(e.col))}),Re.name="concert:terraces",m(Re);const ut=Na(),q=new t.InstancedMesh(new t.BoxGeometry(1,1,1),D(new t.MeshBasicMaterial({color:"#ffffff"})),ut.leds.length),St=new t.Color;ut.leds.forEach((e,n)=>{w.setFromAxisAngle(O,e.a),v.compose(M.set(e.x,e.y,e.z),w,z.set(e.sx,e.sy,e.sz)),q.setMatrixAt(n,v),q.setColorAt(n,St.set(mo.led).multiplyScalar(Oa*e.k))}),q.name="concert:step-lights",m(q);const Fe=[],Ce=p.CONCERT;for(let e=0;e<9;e++){const n=Ce.z0+6+e*(Ce.z1-Ce.z0-12)/8;Fe.push([Ce.x0+.17,n,Math.PI/2,n<p.BANNER.z?1:0],[Ce.x1-.17,n,-Math.PI/2,0])}for(let e=0;e<8;e++)Fe.push([Ce.x0+14+e*(Ce.x1-Ce.x0-22)/7,Ce.z0+.17,0,0]);Fe.push([p.DOOR.x1+2.9,Ce.z0+.17,0,1]);const t0=D(new t.ShaderMaterial({uniforms:{uCol:{value:d("#4b3bd0").multiplyScalar(.5)},uWarm:{value:d("#ffc48e").multiplyScalar(.42)}},vertexShader:"varying vec2 vUv; varying float vWarm; void main(){ vUv = uv; vWarm = instanceColor.r; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }",fragmentShader:`uniform vec3 uCol, uWarm; varying vec2 vUv; varying float vWarm;
      void main(){ // 벽 밑 등이 위로 퍼지는 모양(정원 벽등과 같은 결): 밑은 좁고 밝게, 위로 갈수록 넓고 옅게
        float x = abs(vUv.x - 0.5) * 2.0; float v = clamp(vUv.y, 0.0, 1.0); // 판 가장자리 점은 uv 가 0~1 을 살짝 벗어남 → pow(음수) = 숫자 아님 → 번짐이 화면 전체를 비움
        float w = 0.07 + 0.8 * pow(v, 0.62);
        float a = exp(-pow(x / w, 2.6) * 1.7) * pow(1.0 - v, 1.7) * smoothstep(0.0, 0.012, v) * (0.62 + 1.5 * exp(-v * 11.0)) * (1.0 - smoothstep(0.82, 1.0, x));
        gl_FragColor = vec4(mix(uCol, uWarm, vWarm) * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})),ft=new t.InstancedMesh(new t.PlaneGeometry(3.4,9).translate(0,4.5,0),t0,Fe.length);Fe.forEach(([e,n,c,i],f)=>{w.setFromAxisAngle(O,c),v.compose(M.set(e,i?1.2:6.2,n),w,z.set(1,i?.9:1,1)),ft.setMatrixAt(f,v),ft.setColorAt(f,St.setRGB(i,0,0))}),ft.name="concert:wall-wash",m(ft);const Xe=[],At=p.UPPER_H,ae=p.UPPER;Xe.push({x:ae.east.x0+.05,z:(ae.east.z0+ae.east.z1)/2,ang:Math.PI/2,len:ae.east.z1-ae.east.z0,y:At}),Xe.push({x:ae.west.x1-.05,z:(ae.west.z0+ae.west.z1)/2,ang:Math.PI/2,len:ae.west.z1-ae.west.z0,y:At}),Xe.push({x:(ae.cornerA.x0+.1+ae.cornerA.x1)/2,z:ae.cornerA.z1-.05,ang:0,len:ae.cornerA.x1-ae.cornerA.x0-.2-(ae.cornerA.x1-ae.east.x0),y:At});const B0=new t.InstancedMesh(new t.BoxGeometry(1,1,.06).translate(0,.5,0),D(Y({color:"#2a2833",roughness:.5,metalness:.4})),Xe.length);Xe.forEach((e,n)=>{w.setFromAxisAngle(O,e.ang),v.compose(M.set(e.x,e.y,e.z),w,z.set(Math.max(.1,e.len),1,1)),B0.setMatrixAt(n,v)}),B0.name="concert:rails",m(B0);const Tn=(()=>{const e=[],n=(f,u,h,y,S,b,g=0,T=1)=>{const B=new t.BoxGeometry(f,u,h);g&&B.rotateX(g),B.translate(y,S,b);const I=B.getAttribute("position").count,F=new Float32Array(I*3).fill(T);return B.setAttribute("color",new t.BufferAttribute(F,3)),B.index?B.toNonIndexed():B};e.push(n(.46,.09,.44,0,.43,.02,0,1)),e.push(n(.46,.52,.07,0,.72,-.2,-.12,1)),e.push(n(.05,.62,.48,-.255,.31,-.01,0,.42)),e.push(n(.05,.62,.48,.255,.31,-.01,0,.42));const c=["position","normal","color"],i=new t.BufferGeometry;for(const f of c){const u=e.map(b=>b.getAttribute(f).array),h=u.reduce((b,g)=>b+g.length,0),y=new Float32Array(h);let S=0;for(const b of u)y.set(b,S),S+=b.length;i.setAttribute(f,new t.BufferAttribute(y,3))}return i})(),Pn={vip:"#4a2f6e",general:"#202a4c",wheel:"#9aa3ad"},En=D(Y({vertexColors:!0,roughness:.78,metalness:0})),Tt=new t.InstancedMesh(Tn,En,p.SEATS.length);p.SEATS.forEach((e,n)=>{w.setFromAxisAngle(O,e.a),v.compose(M.set(e.x,e.floor,e.z),w,z.set(1,1,1)),Tt.setMatrixAt(n,v),Tt.setColorAt(n,d(Pn[e.grade]))}),Tt.name="concert:chairs",m(Tt);const Le=p.BANNER,kn=D(new t.ShaderMaterial({uniforms:{...E,...$,uBase:{value:d("#1e1b27")}},vertexShader:`
attribute float aWide; varying vec3 vW, vL; varying float vWide;
uniform vec3 uSpill, uSea, uSweepCol, uHouse, uBlind, uLobbyC; uniform vec4 uStageBox, uSweep, uLobby; uniform float uSweepW;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vWide = aWide / 0.198; // 0.198 = 돌 그림 초록의 평균
  vec2 qd = max(abs(w.xz - uStageBox.xy) - uStageBox.zw, 0.0); float d2 = dot(qd, qd); // 무대 네모까지
  float sw = dot(w.xz - uSweep.xy, uSweep.zw);
  vec2 lq = max(max(uLobby.xy - w.xz, w.xz - uLobby.zw), 0.0); // 로비 밖으로 3 ~ 4m 에 걸쳐 잦아듦
  vL = (vec3(0.1, 0.09, 0.17) * 0.9 + vec3(0.72, 0.64, 1.0) * 0.7 * 0.5432) * 0.31831 // 늘 같은 하늘빛 · 무대 쪽 빛(spillMat 과 같은 값, 위를 보는 면)
    + uSpill * (0.08 + 0.92 / (1.0 + d2 * 0.006)) * 0.8 + uSea + uSweepCol * exp(-sw * sw / (uSweepW * uSweepW))
    + uHouse + uBlind * (0.3 + 0.7 / (1.0 + d2 * 0.004)) + uLobbyC * exp(-dot(lq, lq) * 0.12);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,fragmentShader:`
varying vec3 vW, vL; varying float vWide; uniform vec3 uBase; uniform sampler2D uStone, uBanT; uniform vec4 uLobby;
float fres(float cs, float k) { return (0.035 + 0.5 * pow(1.0 - clamp(cs, 0.0, 1.0), 3.2)) * clamp(1.5 - 0.5 * k, 0.6, 1.3); }
void main(){
  vec3 e = vW - cameraPosition; float D = length(e);
  float k = textureLod(uStone, vW.xz * 0.3, clamp(1.6 * log2(D) - 1.85, 0.0, 8.0)).g * vWide; // 갈아 낸 콘크리트 결(평균 1). 한 번만 읽음 — 층은 거리로
  vec3 c = uBase * vL * (0.1 + 0.9 * k);
  float ex = e.x + (k - 1.0) * 0.012 * D;
  // 입구 걸개(북쪽을 봄): 거친 바닥이라 위아래로 길게 번져 비침. 비칠 수 없는 점은 셈을 건너뜀
  if (e.z > 0.0 && cameraPosition.z < ${W(Le.z)} && vW.z < ${W(Le.z)} && vW.x < uLobby.z + 1.5) {
    float t = (${W(Le.z)} - vW.z) / max(e.z / D, 0.02);
    vec3 h = vW + vec3(ex, -e.y, e.z) * (t / D);
    vec2 uv = vec2(0.5 - (h.x - ${W(Le.x)}) / ${W(Le.w)}, (h.y - ${W(Le.y-Le.h/2)}) / ${W(Le.h)});
    vec2 b = vec2(0.03 + 0.006 * t, 0.1 + 0.02 * t);
    vec2 m = smoothstep(-b, b * 0.7, uv) * (1.0 - smoothstep(1.0 - b * 0.7, 1.0 + b, uv));
    vec2 q = clamp(uv, 0.0, 1.0);
    vec3 ban = mix(mix(vec3(0.05, 0.03, 0.10), vec3(0.32, 0.12, 0.42), smoothstep(0.0, 1.2, q.y)), vec3(1.0, 0.95, 1.0), textureLod(uBanT, q, 0.0).a);
    c += ban * m.x * m.y * (1.0 - smoothstep(uLobby.z - 0.5, uLobby.z + 1.5, vW.x)) * fres(-e.y / D, k);
  }
  // 로비 서쪽 벽등(따뜻한 빛 기둥)
  if (ex < -0.02 * D) {
    float tw = (${W(p.CONCERT.x0+.17)} - vW.x) / ex;
    vec2 w = vec2(vW.y - e.y * tw, vW.z + e.z * tw); // 벽에 닿는 높이 · 남북 자리
    if (w.x > 1.2 && w.x < 9.3 && w.y > ${W(p.CONCERT.z0+6-(p.CONCERT.z1-p.CONCERT.z0-12)/16)} && w.y < ${W(Le.z)}) { // 북쪽 끝 = 첫 벽등 몫까지(그 너머엔 등이 없음)
      float ci = (w.y - ${W(p.CONCERT.z0+6)}) / ${W((p.CONCERT.z1-p.CONCERT.z0-12)/8)};
      float near = abs(ci - floor(ci + 0.5)) * ${W((p.CONCERT.z1-p.CONCERT.z0-12)/8/1.7)};
      float v = (w.x - 1.2) / 8.1;
      float n = near / (0.1 + 0.85 * pow(v, 0.62));
      c += vec3(0.42, 0.233, 0.115) * exp(-n * n * 1.7) * pow(1.0 - v, 1.7) * smoothstep(0.0, 0.05, v) * fres(-e.y / D, k);
    }
  }
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`})),Pt=new t.PlaneGeometry(p.CONCERT.x1-p.CONCERT.x0,p.CONCERT.z1-p.CONCERT.z0,80,64).rotateX(-Math.PI/2);Pt.setAttribute("aWide",new t.Float32BufferAttribute(Array.from({length:Pt.attributes.position.count},(e,n)=>j(Pt.attributes.position.getX(n),Pt.attributes.position.getZ(n))),1));const o0=new t.Mesh(Pt,kn);o0.position.set((p.CONCERT.x0+p.CONCERT.x1)/2,.004,(p.CONCERT.z0+p.CONCERT.z1)/2),o0.name="concert:floor",o0.renderOrder=1,m(o0);const te={uTime:{value:0},uA:{value:d(qt.spread[0])},uB:{value:d(qt.spread[1])},uC:{value:d(qt.spread[2])},uLevel:{value:.8},uMode:{value:0},uFlash:{value:0},uBeat:{value:0},uWash:{value:d("#000000")},uPetal:{value:0}},ho=`
    uniform float uTime, uBeat, uLevel, uMode, uFlash; uniform vec3 uA, uB, uC, uWash; varying vec2 vUv;
    vec3 ledPattern(vec2 uv, float aspect) {
      float g = 0.5 + 0.5 * sin(uv.x * 3.1 * aspect * 0.3 + uTime * ${W(_e(.35))}) * cos(uv.y * 2.2 - uTime * ${W(_e(.21))});
      vec3 calm = mix(uA, uC, g) * (0.55 + 0.45 * smoothstep(0.0, 1.0, uv.y));
      calm += uB * 0.22 * pow(max(0.0, 0.5 + 0.5 * sin(uv.x * 9.0 * aspect * 0.3 - uTime * ${W(_e(.6))} + uv.y * 4.0)), 6.0);
      float cols = pow(0.5 + 0.5 * cos((uv.x * aspect * 0.3 * 3.5 - uTime * ${W(vn(.12))}) * 6.2832), 5.0);
      float rise = pow(1.0 - uv.y, 2.0) * (0.5 + 0.5 * sin(uv.x * aspect * 0.3 * 12.566 + uTime * ${W(_e(.6))}));
      float bp = 0.8 + 0.2 * exp(-fract(uBeat) * 5.0);
      vec3 hype = (mix(uA * 0.4, uC, cols) + uB * 0.3 * rise) * bp;
      return mix(calm, hype, uMode);
    }`,wo=(e,n)=>D(new t.ShaderMaterial({uniforms:te,vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`${ho}
void main(){ ${e.replace(/ASPECT/g,n.toFixed(3))} 
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})),O0={uMainT:{value:null},uCamMix:{value:0},uPetal:te.uPetal},yo=l.x1-l.x0-1,go=8.6,Bn=`
    varying vec3 vWp; uniform sampler2D uMainT; uniform float uCamMix, uPetal;
    vec3 ledMirror() {
      vec3 V = normalize(vWp - cameraPosition);
      vec2 pc = floor(vWp.xz * vec2(0.5, 1.0));
      vec2 tl = fract(sin(vec2(dot(pc, vec2(127.1, 311.7)), dot(pc, vec2(269.5, 183.3)))) * 43758.5453) - 0.5;
      vec3 N = normalize(vec3(tl.x * 0.012, 1.0, tl.y * 0.012));
      vec3 R = reflect(V, N);
      float t = (${W(l.z1-.25)} - vWp.z) / max(R.z, 0.02);
      vec3 h = vWp + R * t;
      vec2 uv = vec2(0.5 - (h.x - ${W((l.x0+l.x1)/2)}) / ${W(yo)}, (h.y - ${W(l.h+.6)}) / ${W(go)});
      float b = 0.02 + 0.004 * t;
      vec2 e = smoothstep(vec2(-b), vec2(b * 0.6), uv) * smoothstep(vec2(1.0 + b), vec2(1.0 - b * 0.6), uv);
      vec2 q = clamp(uv, 0.0, 1.0);
      vec3 base = ledPattern(q, ${W(yo/go)}) * uLevel;
      base = mix(base, vec3(0.5, 0.3, 0.48) * (0.35 + 0.65 * uLevel), uPetal * 0.7);
      float tx = textureLod(uMainT, q, 0.0).a * (1.0 - smoothstep(0.0, 0.4, uCamMix));
      vec3 c = mix(base * 0.55, vec3(0.32 + 0.72 * uLevel) + base * 0.18, tx) + vec3(uFlash * 0.8);
      float cs = clamp(-V.y, 0.0, 1.0);
      vec2 sm = abs(fract(vWp.xz * vec2(0.5, 1.0)) - 0.5); // 판 이음새
      float seam = 1.0 - 0.5 * max(smoothstep(0.4965, 0.499, sm.x), smoothstep(0.493, 0.498, sm.y)) * smoothstep(26.0, 8.0, length(vWp - cameraPosition));
      return c * (0.06 + 0.62 * pow(1.0 - cs, 2.6)) * e.x * e.y * step(0.0, R.z) * step(cameraPosition.z, ${W(l.z1-.3)}) * seam;
    }`,R0=(e,n)=>D(new t.ShaderMaterial({uniforms:{...te,...O0},vertexShader:"varying vec2 vUv; varying vec3 vWp; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",fragmentShader:`${ho}
${Bn}
void main(){ ${e.replace(/ASPECT/g,n.toFixed(3)).replace("gl_FragColor = vec4(c, 1.0);","gl_FragColor = vec4(c + ledMirror(), 1.0);")} 
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})),L0=new t.Mesh(new t.PlaneGeometry(l.x1-l.x0,l.z1-l.z0).rotateX(-Math.PI/2),R0("vec2 wq = (vUv - 0.5) * vec2(1.0, 2.2); float wash = exp(-dot(wq, wq) * 3.0); vec3 c = ledPattern(vUv, ASPECT) * 0.16 * uLevel + uWash * (0.25 + 0.75 * wash) + vec3(uFlash * 0.25); gl_FragColor = vec4(c, 1.0);",(l.x1-l.x0)/(l.z1-l.z0)));L0.position.set((l.x0+l.x1)/2,l.h+.006,(l.z0+l.z1)/2),L0.name="concert:stage-top",m(L0);const On=(()=>{const n=[],c=[],i=[],f=A.w/2;for(let y=0;y<=120;y++){const S=y/120*Math.PI*2,b=Math.cos(S),g=Math.sin(S),T=b/A.rx,B=g/A.rz,I=Math.hypot(T,B),F=T/I*f,N=B/I*f,H=A.x+A.rx*b,at=A.z+A.rz*g;if(n.push(H+F,A.h,at+N,H-F,A.h,at-N),c.push(y/120,1,y/120,0),y<120){const ze=y*2;i.push(ze,ze+1,ze+2,ze+1,ze+3,ze+2)}}const u=p.RUNWAY_LINE;if(u){const y=n.length/3,S=L.z+L.r,b=l.z0,g=(b-S)/59;n.push(u.x0,A.h,S,u.x1,A.h,S,u.x0,A.h,b,u.x1,A.h,b),c.push(0,0,0,1,g,0,g,1),i.push(y,y+2,y+1,y+1,y+2,y+3)}const h=new t.BufferGeometry;return h.setAttribute("position",new t.Float32BufferAttribute(n,3)),h.setAttribute("uv",new t.Float32BufferAttribute(c,2)),h.setIndex(i),h.computeVertexNormals(),h})(),N0=new t.Mesh(On,R0("float edge = smoothstep(0.42, 0.5, abs(vUv.y - 0.5)); vec3 c = ledPattern(vec2(vUv.x, 0.5), 30.0) * (0.18 + 1.4 * edge) * uLevel + vec3(uFlash * 0.4 * edge); gl_FragColor = vec4(c, 1.0);",1));N0.position.y=.006,N0.name="concert:runway-top",m(N0);const Rn=(()=>{const n=[],c=[],i=A.w/2;for(const u of[1,-1]){const h=n.length/3;for(let y=0;y<=120;y++){const S=y/120*Math.PI*2,b=Math.cos(S),g=Math.sin(S),T=b/A.rx,B=g/A.rz,I=Math.hypot(T,B),F=A.x+A.rx*b+u*(T/I)*i,N=A.z+A.rz*g+u*(B/I)*i;if(n.push(F,0,N,F,A.h,N),y<120){const H=h+y*2;u>0?c.push(H,H+1,H+2,H+1,H+3,H+2):c.push(H,H+2,H+1,H+1,H+2,H+3)}}}const f=new t.BufferGeometry;return f.setAttribute("position",new t.Float32BufferAttribute(n,3)),f.setIndex(c),f.computeVertexNormals(),f})(),bo=new t.Mesh(Rn,D(Y({color:"#0e0d14",roughness:.6,side:t.DoubleSide})));bo.name="concert:runway-side",m(bo);const W0=new t.Mesh(new t.CylinderGeometry(L.r,L.r,L.h,64,1,!0).translate(0,L.h/2,0),D(Y({color:"#0e0d14",roughness:.6,side:t.DoubleSide})));W0.position.set(L.x,0,L.z),W0.name="concert:center-side",m(W0);const _0=new t.Mesh(new t.CircleGeometry(L.r,64).rotateX(-Math.PI/2),R0(`vec2 q = vUv - 0.5; float r = length(q) * 2.0; float ring = smoothstep(0.9, 0.97, r) + 0.3 * pow(0.5 + 0.5 * cos((r * 4.0 - uTime * ${W(vn(.6))}) * 6.2832), 6.0) * uMode; vec3 c = ledPattern(vec2(atan(q.y, q.x) / 6.2832 + 0.5, r), 6.0) * (0.14 + 1.3 * ring) * uLevel + vec3(uFlash * 0.3); gl_FragColor = vec4(c, 1.0);`,1));_0.position.set(L.x,L.h+.016,L.z),_0.name="concert:center-top",m(_0);const Mo=new t.Mesh(new t.BoxGeometry(l.x1-l.x0,.05,.05),wo("vec3 c = ledPattern(vec2(vUv.x, 0.6), 40.0) * 1.6 * uLevel + vec3(uFlash * 0.5); gl_FragColor = vec4(c, 1.0);",1));Mo.position.set((l.x0+l.x1)/2,l.h-.03,l.z0-.03),m(Mo);const Ln=o.SANS||'"Walk Sans", system-ui, sans-serif',n0=(e,n)=>`${e} ${n}px ${Ln}`;try{o.fontJob&&await Promise.race([o.fontJob,new Promise(e=>setTimeout(e,2e3))])}catch{}const a0=(e,n,c)=>{const i=o.canvas(e,n),f=o.ctx2d(i);return f.clearRect(0,0,e,n),f.fillStyle="#fff",f.textAlign="center",f.textBaseline="middle",c(f,e,n),o.texOf(i,{mip:!0,srgb:!1})},pt=(e,n,c,i,f)=>{let u=i;for(e.font=n0(c,u);e.measureText(n).width>f&&u>8;)u-=2,e.font=n0(c,u);return u},Co=(e,n,c,i,f)=>{let u=o.canvas(e,n);const h=o.ctx2d(u);h.clearRect(0,0,e,n),h.fillStyle="#fff",h.textAlign="center",h.textBaseline="middle",c(h,e,n);for(const[y,S]of[...i.map(b=>[b,0]),...f.map(b=>[0,b])]){const b=o.canvas(e,n),g=o.ctx2d(b);g.clearRect(0,0,e,n),g.globalCompositeOperation="lighter",g.globalAlpha=.5,g.drawImage(u,-y,-S),g.drawImage(u,y,S),u=b}return a0(e,n,y=>y.drawImage(u,0,0))},vt=l.x1-l.x0-1,Ye=8.6,zo=(e,n,c)=>{const i=pt(e,"RESCENE",800,Math.round(c*.3),n*.62);e.font=n0(800,i),"letterSpacing"in e&&(e.letterSpacing=`${Math.round(i*.12)}px`),e.fillText("RESCENE",n/2,c*.46),"letterSpacing"in e&&(e.letterSpacing="0px"),pt(e,Vt,600,Math.round(c*.075),n*.78),e.fillText(Vt,n/2,c*.7)},Nn=D(a0(2048,Math.round(2048*Ye/vt),zo)),Wn=e=>`float t = texture2D(${e}, vUv).a; vec3 base = ledPattern(vUv, ASPECT) * uLevel; vec3 c = mix(base * 0.55, vec3(1.0) * (0.32 + 0.72 * uLevel) + base * 0.18, t) + vec3(uFlash * 0.8); gl_FragColor = vec4(c, 1.0);`,So=(e,n,c,i)=>{const f=wo(Wn("uTex"),i);return f.uniforms={...te,uTex:{value:e}},f.fragmentShader=f.fragmentShader.replace("varying vec2 vUv;","varying vec2 vUv; uniform sampler2D uTex;"),new t.Mesh(new t.PlaneGeometry(n,c),f)},Ze=320,Ue=Math.round(Ze*Ye/vt),Ao=o.canvas(Ze,Ue),he=o.ctx2d(Ao);he.fillStyle="#000",he.fillRect(0,0,Ze,Ue);const To=D(o.texOf(Ao,{mip:!1,srgb:!0})),s0={uCam:{value:To},uCamMix:O0.uCamMix};O0.uMainT.value=D(Co(384,Math.round(384*Ye/vt),zo,[.6,1.2,2.4],[.7,1.4,2.8,5.6]));const ye=So(Nn,vt,Ye,vt/Ye);Object.assign(ye.material.uniforms,s0),ye.material.fragmentShader=ye.material.fragmentShader.replace("uniform sampler2D uTex;","uniform sampler2D uTex; uniform sampler2D uCam; uniform float uCamMix;").replace("texture2D(uTex, vUv).a;","texture2D(uTex, vUv).a * (1.0 - smoothstep(0.0, 0.4, uCamMix));").replace("gl_FragColor = vec4(c, 1.0);","vec3 cam = texture2D(uCam, vUv).rgb; c = mix(c, cam * 1.25 + base * 0.08, smoothstep(0.42, 0.95, uCamMix)); gl_FragColor = vec4(c, 1.0);"),ye.material.uniforms.uPetal=te.uPetal,ye.material.fragmentShader=ye.material.fragmentShader.replace("void main(){",`uniform float uPetal;
    vec3 petalArt(vec2 uv, float aspect) {
      vec2 q = (uv - vec2(0.5, 0.5)) * vec2(aspect, 1.0);
      float r = length(q);
      float th = atan(q.y, q.x);
      float rot = uTime * ${W(_e(.09))};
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
    void main(){`).replace(/vec3 base = ledPattern\(vUv, ([0-9.]+)\) \* uLevel;/,(e,n)=>`${e} base = mix(base, petalArt(vUv, ${n}) * (0.35 + 0.65 * uLevel), uPetal);`),ye.position.set((l.x0+l.x1)/2,l.h+.6+Ye/2,l.z1-.25),ye.rotation.y=Math.PI,ye.name="concert:led-main",m(ye);const _n=D(a0(1024,1365,(e,n,c)=>{const i=pt(e,"RESCENE",800,170,n*.8);e.font=n0(800,i),e.fillText("RESCENE",n/2,c*.84)}));for(const e of[-1,1]){const n=e<0?l.x0-3.6:l.x1+3.6,c=So(_n,4.6,6.13,4.6/6.13);c.position.set(n,7.3,l.z0+1.2),c.rotation.y=Math.PI+e*-.22,c.name="concert:led-side",m(c)}const In=D(new t.MeshStandardMaterial({color:"#07070a",roughness:.8})),Po=new t.Mesh(new t.BoxGeometry(vt+.5,Ye+.5,.3),In);Po.position.set(ye.position.x,ye.position.y,l.z1+0),m(Po);const ve=ka(),Qe=[],Et=(e,n,c,i,f,u=.42)=>Qe.push({x:(e+n)/2,y:c,z:(i+f)/2,w:Math.max(u,n-e),h:u,d:Math.max(u,f-i)});Et(l.x0-1.2,l.x1+1.2,11+.32,l.z0+.3,l.z0+.7),Et(l.x0-1.2,l.x1+1.2,11.5+.32,l.z1-1.6,l.z1-1.2),Et(l.x0-1.2,l.x0-.8,11.3,l.z0+.3,l.z1-1.2),Et(l.x1+.8,l.x1+1.2,11.3,l.z0+.3,l.z1-1.2),Et(s.x-12.5,s.x+12.5,12.2+.32,A.z-5.7,A.z-5.3);for(const e of ve)e.kind!=="floor"&&Qe.push({x:e.x,y:e.y-.05,z:e.z,w:.32,h:.45,d:.32});for(const e of ve)e.kind==="floor"&&Qe.push({x:e.x,y:l.h+.18,z:e.z+.15,w:.34,h:.36,d:.34});for(const[e,n,c]of[[l.x0,l.z0+.5,11.3],[l.x1,l.z0+.5,11.3],[l.x0,l.z1-1.4,11.8],[l.x1,l.z1-1.4,11.8],[s.x-12,A.z-5.5,12.5],[s.x+12,A.z-5.5,12.5]])Qe.push({x:e,y:(c+p.CONCERT.ceil)/2,z:n,w:.04,h:p.CONCERT.ceil-c,d:.04});for(const e of[-1,1]){const n=e<0?l.x0-1.6:l.x1+1.6;for(let c=0;c<8;c++)Qe.push({x:n,y:10.2-c*.5,z:l.z0-.2-c*c*.012,w:1.15,h:.46,d:.72,tilt:c*.035})}const I0=new t.InstancedMesh(new t.BoxGeometry(1,1,1),D(Y({color:"#1b1a22",roughness:.55,metalness:.5})),Qe.length);Qe.forEach((e,n)=>{w.setFromEuler(_.set(e.tilt||0,0,0)),v.compose(M.set(e.x,e.y,e.z),w,z.set(e.w,e.h,e.d)),I0.setMatrixAt(n,v)}),I0.name="concert:rig",m(I0);const Fn=new t.CylinderGeometry(.06,1,1,a?12:18,6,!0).translate(0,-.5,0),Un=D(new t.ShaderMaterial({uniforms:{uLevel:{value:1},uTime:te.uTime},vertexShader:`uniform float uTime; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vNear; varying float vHaze;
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
        vHaze = 0.74 + 0.26 * sin(wp.x * 0.31 + wp.y * 0.47 + uTime * ${W(_e(.32))}) * sin(wp.z * 0.27 - wp.y * 0.23 - uTime * ${W(_e(.21))});
        vCol = instanceColor;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,fragmentShader:`uniform float uLevel; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vNear; varying float vHaze;
      void main(){
        float edge = pow(clamp(abs(dot(normalize(vN + 1e-5), normalize(vV + 1e-5))), 0.0, 1.0), 1.7);
        float fade = (pow(clamp(1.0 - vT, 0.0, 1.0), 1.5) + 0.35 * exp(-vT * 12.0)) * smoothstep(0.0, 0.03, vT);
        gl_FragColor = vec4(vCol * edge * fade * vNear * vHaze * uLevel * 0.72, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending,side:t.DoubleSide})),r0=a?8:16,Eo=ve.length,F0=ve.length+r0,re=new t.InstancedMesh(Fn,Un,ve.length+r0+1);re.instanceMatrix.setUsage(t.DynamicDrawUsage),re.frustumCulled=!1;for(let e=0;e<re.count;e++)re.setColorAt(e,d("#ffffff"));re.name="concert:beams",m(re);const U0=e=>D(new t.ShaderMaterial({vertexShader:"varying vec2 vUv; varying vec3 vCol; void main(){ vUv = uv; vCol = instanceColor; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }",fragmentShader:`varying vec2 vUv; varying vec3 vCol; void main(){ float r = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - r), ${e.toFixed(1)}); gl_FragColor = vec4(vCol * a, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})),de=new t.InstancedMesh(new t.PlaneGeometry(1,1).rotateX(-Math.PI/2),U0(1.6),ve.length+1);de.instanceMatrix.setUsage(t.DynamicDrawUsage),de.frustumCulled=!1;for(let e=0;e<de.count;e++)de.setColorAt(e,d("#000000"));de.name="concert:pools",m(de);const c0=[.1,.25,.4,.6,.75,.9].map(e=>[l.x0+(l.x1-l.x0)*e,11-.38,l.z0+.32]),D0=ve.length,ko=ve.length+1,Bo=ve.length+1+c0.length,se=new t.InstancedMesh(new t.PlaneGeometry(1,1),U0(2.2),ve.length+2+c0.length);se.instanceMatrix.setUsage(t.DynamicDrawUsage),se.frustumCulled=!1;for(let e=0;e<se.count;e++)se.setColorAt(e,d("#000000"));se.name="concert:lens",m(se);const Oo=a?36:56,Ro=a?14:22,Lo=a?200:360,No=a?0:10,l0=4*Oo+6*Ro+Lo+No,Je=new t.InstancedBufferGeometry;Je.setAttribute("position",new t.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)),Je.setIndex([0,1,2,0,2,3]);{const e=new Float32Array(l0),n=new Float32Array(l0*4),c=new Float32Array(l0*3);let i=11;const f=()=>(i=i*16807%2147483647)/2147483647;let u=0;const h=(S,b,g,T)=>{e[u]=S,n.set([f(),f(),f(),f()],u*4),c.set([b,g,T],u*3),u++},y=l.x1-l.x0;for(const S of[.17,.39,.61,.83])for(let b=0;b<Oo;b++)h(0,l.x0+y*S,l.h+.05,l.z0+.3);for(const S of[.08,.25,.42,.58,.75,.92])for(let b=0;b<Ro;b++)h(1,l.x0+y*S,l.h,l.z0+.6);for(let S=0;S<Lo;S++)h(2,58+f()*30,11.2+f()*2.2,33+f()*30);for(let S=0;S<No;S++)h(3,l.x0+2+f()*(y-4),2.5+f()*4.5,l.z0-3+f()*5);Je.setAttribute("iKind",new t.InstancedBufferAttribute(e,1)),Je.setAttribute("iSeed",new t.InstancedBufferAttribute(n,4)),Je.setAttribute("iBase",new t.InstancedBufferAttribute(c,3))}Je.instanceCount=l0;const kt={uT:te.uTime,uSpark:{value:new t.Vector2(-1,A0*V)},uCO2:{value:-1},uConf:{value:-1},uSparkC:{value:d("#fff0dc").multiplyScalar(2)},uCO2C:{value:d("#f1ecff").multiplyScalar(.5)},uConfC0:{value:d(rt[0]).multiplyScalar(.85)},uConfC1:{value:d(rt[2]).multiplyScalar(.72)},uConfC2:{value:d("#c7b4ff").multiplyScalar(.72)},uHazeC:{value:d("#000000")}},$0=new t.Mesh(Je,D(new t.ShaderMaterial({uniforms:kt,vertexShader:`attribute float iKind; attribute vec4 iSeed; attribute vec3 iBase;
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
          float a = uCO2 - iSeed.x * ${W(ma)};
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
          float hp = iSeed.x * 6.2832 + uT * ${W(_e(.05))};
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
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})));$0.frustumCulled=!1,$0.name="concert:fx",m($0);const G0=a?10:18,i0={uBeat:te.uBeat,uWall:{value:0},uWA:{value:d("#000000")},uWB:{value:d("#000000")}},H0=new t.InstancedMesh(new t.BoxGeometry(.06,1,.06).translate(0,.5,0),D(new t.ShaderMaterial({uniforms:i0,vertexShader:"varying float vY; varying float vX; void main(){ vY = position.y; vX = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).x; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }",fragmentShader:`uniform float uBeat, uWall; uniform vec3 uWA, uWB; varying float vY; varying float vX;
      void main(){
        float w = 0.5 + 0.5 * sin(6.2832 * (vY * 0.9 + uBeat / 32.0) + vX * 0.55);
        vec3 c = mix(uWA, uWB, vY) * (0.18 + 0.82 * w * w * w * w) * uWall;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})),G0);for(let e=0;e<G0;e++){const n=l.x0+1.2+e*(l.x1-l.x0-2.4)/(G0-1);v.compose(M.set(n,l.h+.2,l.z1-3),w.identity(),z.set(1,7.6,1)),H0.setMatrixAt(e,v)}H0.name="concert:light-curtain",m(H0);const ce=p.SEATS.length,Bt=x?160:230,le=new Float32Array(ce*3),De=new Float32Array(ce*4),Ot=Aa(p.SEATS),Rt=new Float32Array(ce);let Wo=7;const Lt=()=>(Wo=Wo*16807%2147483647)/2147483647;p.SEATS.forEach((e,n)=>{le.set([e.x+(Lt()-.5)*.1+Math.sin(e.a)*.1,e.floor+yn+Lt()*.16,e.z+(Lt()-.5)*.1+Math.cos(e.a)*.1],n*3),De.set([Lt(),Lt(),e.zi,e.a],n*4)});const Z={uTime:{value:0},uBeat:{value:0},uSwayBeats:{value:8},uW:{value:new t.Vector4(1,0,0,0)},uWHeart:{value:0},uCardBit:{value:1},uP0:{value:d(uo[0])},uP1:{value:d(uo[1])},uP2:{value:d(uo[2])},uStage:{value:s},uLevel:{value:1},uSway:{value:.2},uSwayA:{value:new t.Vector3(.22,8,0)},uSwayB:{value:new t.Vector3(.22,8,0)},uScale:{value:400},uMobA:{value:new t.Vector4(0,0,-9,0)},uMobP0:{value:d(rt[0])},uMobP1:{value:d(rt[1])},uMobP2:{value:d(rt[2])}},_o=`attribute vec3 iHand; attribute vec4 iInfo; attribute float iCard;
    uniform float uTime, uBeat, uSwayBeats, uLevel, uSway, uScale, uWHeart, uCardBit; uniform vec4 uW; uniform vec3 uP0, uP1, uP2, uStage, uSwayA, uSwayB;
    ${Pa}
    // 흔들기: 어깨(손 아래 0.45m)를 축으로 좌우로 — 음악 2마디에 한 번, 옆 사람과 조금씩 다르게. 장면이 바뀔 땐 두 장면 흔들기를 섞음(주기가 툭 바뀌지 않게) ·
    // 플래시몹 파도가 지나가면 흔들기를 멈추고 높이 듦(mobLift)
    float swayAng() {
      float ph = iInfo.x * 0.7 + iHand.x * 0.05;
      float a = mix(uSwayA.x * sin(uBeat * 6.2832 / uSwayA.y + ph), uSwayB.x * sin(uBeat * 6.2832 / uSwayB.y + ph), uSwayA.z);
      return a * (1.0 - 0.6 * uMobA.x) * (1.0 - mobLift(iHand));
    }
    vec3 rightOf(float a) { return vec3(-cos(a), 0.0, sin(a)); }
    vec3 handAt(float sw, vec3 R) { return iHand + R * sin(sw) * 0.45 + vec3(0.0, (cos(sw) - 1.0) * 0.45 + 0.26 * mobLift(iHand), 0.0); }`,oe={hb:-.125,ht:.065,bt:.0742,rim:.1297,nb:.1704,nt:.1815},Nt=(()=>{const e=[],n=[],c=[],i=(b,g)=>x?g:b,f=(b,g,T=!1)=>{const B=b.index?b.toNonIndexed():b;T&&B.computeVertexNormals(),e.push(...B.getAttribute("position").array),n.push(...B.getAttribute("normal").array);for(let I=0;I<B.getAttribute("position").count;I++)c.push(g)},u=(b,g)=>new t.LatheGeometry(b.map(([T,B])=>new t.Vector2(T,B)),g);f(u([[0,oe.hb],[.0198,oe.hb],[.0185,oe.hb+.03],[.0228,oe.ht],[0,oe.ht]],i(9,6)),0),f(new t.CylinderGeometry(.0284,.0284,oe.bt-oe.ht,i(9,6),1,!0).translate(0,(oe.ht+oe.bt)/2,0),0);const h=u([[.0296,0],[.0419,.0185],[.0502,.0481],[.0488,.0556],[0,.049]],i(16,8));{const b=h.getAttribute("position");for(let g=0;g<b.count;g++){const T=b.getX(g),B=b.getZ(g);if(Math.hypot(T,B)<1e-6||b.getY(g)>.0535)continue;const I=1+.07*(Math.abs(Math.cos(Math.atan2(B,T)*8))-.5);b.setX(g,T*I),b.setZ(g,B*I)}}f(h.translate(0,oe.bt,0),1,!0);const y=oe.rim;f(u([[0,y-.012],[.0385,y],[.0246,y+.0148],[.0166,y+.0296],[.0092,oe.nb],[0,oe.nb+5e-4]],i(16,8)),2),f(new t.CylinderGeometry(.0117,.0117,oe.nt-oe.nb,i(7,4),1,!0).translate(0,(oe.nb+oe.nt)/2,0),1);for(let b=0;b<5;b++)f(new t.SphereGeometry(1,4,3).scale(.0105,.0095,.0045).translate(0,.0076,0).rotateX(.55).translate(0,0,.0112).rotateY(b*Math.PI*2/5).translate(0,oe.nt,0),3);f(new t.SphereGeometry(.0075,5,3).translate(0,oe.nt+.0105,0),3);const S=new t.InstancedBufferGeometry;return S.setAttribute("position",new t.Float32BufferAttribute(e,3)),S.setAttribute("normal",new t.Float32BufferAttribute(n,3)),S.setAttribute("aPart",new t.Float32BufferAttribute(c,1)),S.setAttribute("iHand",new t.InstancedBufferAttribute(new Float32Array(Bt*3),3).setUsage(t.DynamicDrawUsage)),S.setAttribute("iInfo",new t.InstancedBufferAttribute(new Float32Array(Bt*4),4).setUsage(t.DynamicDrawUsage)),S.setAttribute("iCard",new t.InstancedBufferAttribute(new Float32Array(Bt),1).setUsage(t.DynamicDrawUsage)),S.instanceCount=0,S})(),u0=new t.Mesh(Nt,D(new t.ShaderMaterial({uniforms:Z,vertexShader:`${_o}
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
        vec4 sc = stickProgram(hp + vec3(0.0, ${T0.toFixed(3)}, 0.0), iInfo.xy, iInfo.z, iCard);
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
      }`})));u0.frustumCulled=!1,u0.name="concert:lightstick-v2",m(u0);const Io=(()=>{const c=o.canvas(64,128),i=o.ctx2d(c);i.clearRect(0,0,64,128);const f=y=>128-(y+.2)/.52*128,u=y=>64/2+y/.26*64,h=i.createRadialGradient(64/2,f(.15),0,64/2,f(.15),64*.5);return h.addColorStop(0,"rgba(0,0,255,1)"),h.addColorStop(.35,"rgba(0,0,140,1)"),h.addColorStop(1,"rgba(0,0,0,1)"),i.globalCompositeOperation="lighter",i.fillStyle=h,i.fillRect(0,0,64,128),i.fillStyle="rgb(0,255,0)",i.fillRect(u(-.021),f(.065),u(.021)-u(-.021),f(-.125)-f(.065)),i.fillRect(u(-.029),f(.075),u(.029)-u(-.029),f(.065)-f(.075)),i.beginPath(),i.moveTo(u(-.03),f(.075)),i.quadraticCurveTo(u(-.052),f(.11),u(-.05),f(.13)),i.quadraticCurveTo(u(-.04),f(.15),u(-.012),f(.17)),i.lineTo(u(-.008),f(.19)),i.lineTo(u(.008),f(.19)),i.lineTo(u(.012),f(.17)),i.quadraticCurveTo(u(.04),f(.15),u(.05),f(.13)),i.quadraticCurveTo(u(.052),f(.11),u(.03),f(.075)),i.closePath(),i.fillStyle="rgb(255,0,0)",i.fill(),o.texOf(c,{mip:!0,srgb:!1})})();D(Io);const dt=new t.BufferGeometry;dt.setAttribute("position",new t.BufferAttribute(new Float32Array(ce*3),3)),dt.setAttribute("iHand",new t.BufferAttribute(le,3)),dt.setAttribute("iInfo",new t.BufferAttribute(De,4)),dt.setAttribute("iCard",new t.BufferAttribute(Ot,1));const Fo=new t.BufferAttribute(Rt,1).setUsage(t.DynamicDrawUsage);dt.setAttribute("iNear",Fo);const f0=new t.Points(dt,D(new t.ShaderMaterial({uniforms:{...Z,uSil:{value:Io}},vertexShader:`${_o}
      attribute float iNear; varying vec3 vCol; varying float vA;
      void main(){
        float sw = swayAng();
        vec3 R = rightOf(iInfo.w);
        vec3 hp = handAt(sw, R);
        vec4 sc = stickProgram(hp + vec3(0.0, ${T0.toFixed(3)}, 0.0), iInfo.xy, iInfo.z, iCard);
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
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})));f0.frustumCulled=!1,f0.name="concert:lightstick-far",m(f0);const Dn=new Int32Array(Bt);let $e=0,p0=-1;const Uo=new t.Vector3(1e9,0,0),Wt=new Float32Array(ce),Do=new Uint16Array(ce).map((e,n)=>n);let v0=-1;const K0=p.CONCERT.x0,V0=p.CONCERT.z0,et=Math.ceil(p.CONCERT.x1-K0),_t=Math.ceil(p.CONCERT.z1-V0),xt=new Int32Array(et*_t+1),$o=new Int32Array(ce);{const e=c=>Math.min(et-1,Math.max(0,Math.floor(le[c*3]-K0)))+Math.min(_t-1,Math.max(0,Math.floor(le[c*3+2]-V0)))*et;for(let c=0;c<ce;c++)xt[e(c)+1]++;for(let c=0;c<et*_t;c++)xt[c+1]+=xt[c];const n=xt.slice(0,et*_t);for(let c=0;c<ce;c++)$o[n[e(c)]++]=c}function $n(e,n,c){const i=Math.floor(e-K0),f=Math.floor(c-V0);let u=-1,h=1.6*1.6;for(let y=f-1;y<=f+1;y++)for(let S=i-1;S<=i+1;S++){if(S<0||y<0||S>=et||y>=_t)continue;const b=y*et+S;for(let g=xt[b];g<xt[b+1];g++){const T=$o[g],B=le[T*3]-e,I=(le[T*3+1]-n)*.5,F=le[T*3+2]-c,N=B*B+I*I+F*F;N<h&&(h=N,u=T)}}return u}const It=Ea(ce);function Go(e,n){if(e-p0<.4&&n.distanceToSquared(Uo)<1)return;p0=e,Uo.copy(n);for(let u=0;u<ce;u++){const h=le[u*3]-n.x,y=le[u*3+1]-n.y,S=le[u*3+2]-n.z;Wt[u]=h*h+y*y+S*S}Do.sort((u,h)=>Wt[u]-Wt[h]),Rt.fill(0),$e=0;const c=Nt.getAttribute("iHand"),i=Nt.getAttribute("iInfo"),f=Nt.getAttribute("iCard");for(let u=0;u<ce&&$e<Bt;u++){const h=Do[u];if(Wt[h]>484)break;Rt[h]=1,!(h===v0||It.occ[h]||Wt[h]<1.5*1.5)&&(c.array.set(le.subarray(h*3,h*3+3),$e*3),i.array.set(De.subarray(h*4,h*4+4),$e*4),f.array[$e]=Ot[h],Dn[$e++]=h)}v0>=0&&(Rt[v0]=1);for(let u=0;u<It.count;u++)Rt[It.list[u]]=1;Nt.instanceCount=$e,c.needsUpdate=!0,i.needsUpdate=!0,f.needsUpdate=!0,Fo.needsUpdate=!0}let q0=null;const mt=(()=>{const[e,n,c]=Cn(),i=new Float32Array(ce*2);for(let f=0;f<ce;f++){const u=[le[f*3]-ct[0],le[f*3+1]+T0-ct[1],le[f*3+2]-ct[2]],h=Math.max(.5,u[0]*e[0]+u[1]*e[1]+u[2]*e[2]);i[f*2]=(u[0]*n[0]+u[1]*n[1]+u[2]*n[2])/h,i[f*2+1]=(u[0]*c[0]+u[1]*c[1]+u[2]*c[2])/h}return i})(),Gn=Qt.map((e,n)=>{const c=2**n,i=e==="heart"?null:e0(p.SEATS,e==="ko"?Jt:Ct);let f=1/0,u=-1/0,h=1/0,y=-1/0;for(let g=0;g<ce;g++)(i?i[g]&&Math.abs(i[g][0]+.5)<=26:Math.floor(Ot[g]/c)%2)&&(f=Math.min(f,mt[g*2]),u=Math.max(u,mt[g*2]),h=Math.min(h,mt[g*2+1]),y=Math.max(y,mt[g*2+1]));const S=(u-f)*(e==="heart"?.25:.06),b=(y-h)*(e==="heart"?.25:.18);return{x0:f-S,x1:u+S,y0:h-b,y1:y+b}}),Hn=e0(p.SEATS,Ct),Kn=e0(p.SEATS,Jt);let Ho=-1;const Vn={};function qn(e,n,c){if(e-Ho<.2)return;Ho=e,he.globalCompositeOperation="source-over",he.fillStyle="#04020a",he.fillRect(0,0,Ze,Ue),he.globalCompositeOperation="lighter";const i=e/V,f=n.card>0,u=n.card===3?Kn:Hn,h=n.card===3?Jt[1]-Jt[0]+1:Ct[1]-Ct[0]+1,y=n.card===3?-19:-24,S=n.card===3?18:23,b=Ze/(S-y+1),g=Ue/(h+2),T=Gn[n.card],B=Ze/(T.x1-T.x0),I=Math.min(Ue/(T.y1-T.y0),B*2.4),F=(Ue-(T.y1-T.y0)*I)/2,N=f?Math.min(b,g)*.5:Math.max(1.4,Math.min(4,B*.006)),H=f?.6:.24,at=f?b*.46:Math.max(1.6,B*.0095),ze=f?g*.44:Math.max(1.6,I*.013);for(let ue=0;ue<ce;ue++){let Pe,Ee;if(f){const fe=u[ue];if(!fe||fe[0]<y||fe[0]>S)continue;Pe=(fe[0]-y+.5)*b,Ee=(fe[1]+1.5)*g}else if(Pe=(mt[ue*2]-T.x0)*B,Ee=Ue-F-(mt[ue*2+1]-T.y0)*I,Pe<-N*2||Pe>Ze+N*2||Ee<-N*2||Ee>Ue+N*2)continue;const k=Math.floor(Ot[ue]/Z.uCardBit.value)%2,R=xo(Vn,le[ue*3],le[ue*3+2],De[ue*4],De[ue*4+1],De[ue*4+2],e,n.w,c,i,k,Z.uCardBit.value),yt=Math.min(1,R.k*H),gt=fe=>`rgb(${Math.round(255*Math.min(1,R.r*yt*fe))},${Math.round(255*Math.min(1,R.g*yt*fe))},${Math.round(255*Math.min(1,R.b*yt*fe))})`;he.fillStyle=gt(.3),he.beginPath(),he.ellipse(Pe,Ee,at*1.7,ze*1.5,0,0,Math.PI*2),he.fill(),he.fillStyle=gt(1),he.beginPath(),he.ellipse(Pe,Ee,at,ze,0,0,Math.PI*2),he.fill()}To.needsUpdate=!0}const jn=D(new t.MeshBasicMaterial({color:d("#2bd46a").multiplyScalar(1.4)})),Ko=[[(p.DOOR.x0+p.DOOR.x1)/2,4.85,p.CONCERT.z0+.2,0],[ae.back.x0+.4,At+2.4,p.CONCERT.z0+.2,0],[p.CONCERT.x1-.2,At+2.4,26,-Math.PI/2],[p.CONCERT.x0+.2,2.6,70,Math.PI/2],[p.CONCERT.x1-.2,2.6,70,-Math.PI/2]],Vo=new t.InstancedMesh(new t.BoxGeometry(.62,.24,.05),jn,Ko.length);Ko.forEach(([e,n,c,i],f)=>{w.setFromAxisAngle(O,i),v.compose(M.set(e,n,c),w,z.set(1,1,1)),Vo.setMatrixAt(f,v)}),m(Vo);const qo=(e,n,c)=>{e.fillStyle="#ffffff",pt(e,"RESCENE",800,210,n*.8),e.fillText("RESCENE",n/2,c*.34),pt(e,Vt,600,64,n*.86),e.fillText(Vt,n/2,c*.62),pt(e,no,500,46,n*.8),e.fillText(no,n/2,c*.8)},Xn=D(a0(1536,768,qo));$.uBanT.value=D(Co(256,128,(e,n,c)=>{e.save(),e.scale(n/1536,c/768),qo(e,1536,768),e.restore()},[.6,1.2,2.4],[.7,1.4,2.8,5.6,8]));const d0=new t.Mesh(new t.PlaneGeometry(6.4,3.2),D(new t.ShaderMaterial({uniforms:{uTex:{value:Xn},uTime:te.uTime},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform sampler2D uTex; uniform float uTime; varying vec2 vUv;
      void main(){
        vec3 bg = mix(vec3(0.05, 0.03, 0.10), vec3(0.32, 0.12, 0.42), smoothstep(0.0, 1.2, vUv.y + 0.15 * sin(vUv.x * 3.0 + uTime * ${W(_e(.2))})));
        float t = texture2D(uTex, vUv).a;
        gl_FragColor = vec4(mix(bg, vec3(1.0, 0.95, 1.0) * 1.15, t), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})));if(d0.position.set(p.BANNER.x,p.BANNER.y,p.BANNER.z),d0.rotation.y=p.BANNER.a,d0.name="concert:banner",m(d0),o.textAtlas&&o.Geo&&o.textMat&&o.addJob){const e=p.DOOR,n={x:(e.x0+e.x1)/2,z:p.DOOR_GAP.z0-.17,a:Math.PI,w:2.6,h:.34,y:e.h+.36},c="콘서트 체험관",i="";o.addJob(n.x,n.z,async()=>{if(await Promise.race([o.fontJob,new Promise(y=>setTimeout(y,2500))]),o.disposed&&o.disposed())return;const f=o.textAtlas([{w:Math.round(n.w*400),h:Math.round(n.h*400),draw:(y,S,b,g,T)=>{y.textAlign="left",y.font=`700 ${T*.62}px ${o.SERIF}`;const B=y.measureText(c).width;y.font=`500 ${T*.32}px ${o.SANS}`;const I=i?y.measureText(i).width+T*.28:0,F=S+(g-B-I)/2;y.font=`700 ${T*.62}px ${o.SERIF}`,y.fillText(c,F,b+T*.72),y.globalAlpha=.7,y.font=`500 ${T*.32}px ${o.SANS}`,i&&y.fillText(i,F+B+T*.28,b+T*.7),y.globalAlpha=1}}]),u=new o.Geo;u.wallQuad(n,0,n.y,n.w,n.h,o.WALL_N+.004,f.uv(0),[1,1,1,1]);const h=m(new t.Mesh(u.build(),o.textMat(f.tex,"#eadfca",1.05)));h.renderOrder=3,h.name="concert:door-sign"},!0)}const x0=new t.InstancedMesh(new t.PlaneGeometry(1,1).rotateX(-Math.PI/2),U0(1.5),ut.pools.length);ut.pools.forEach((e,n)=>{w.setFromAxisAngle(O,e.a),v.compose(M.set(e.x,e.y,e.z),w,z.set(e.sx,1,e.sz)),x0.setMatrixAt(n,v),x0.setColorAt(n,St.set(e.warm?mo.lobby:mo.pool).multiplyScalar(Ra*e.k))}),x0.name="concert:warm-pools",m(x0);const P=it,ie=e=>e.toFixed(4),jo=P.folds*Math.PI*2,ht=P.xc+P.overlap,Ft={uOpen:{value:new t.Vector2(0,0)},uKeyN:{value:new t.Vector3(P.xc,4.1,P.z-.8)},uKeyNc:{value:d("#ffe0c2").multiplyScalar(.75)},uKeyS:{value:new t.Vector3(P.xc+.4,3,P.z+2.2)},uKeySc:{value:d("#a491ea").multiplyScalar(1.15)},uLeak:{value:d(qt.spread[0])},uLeakK:{value:1},uLamp:{value:d("#ffd9b0").multiplyScalar(.85)},uPool:{value:d("#ffc890").multiplyScalar(.3)}},Yn=(()=>{const e=[],n=[],c=[],i=[],f=(g,T)=>{const B=e.length/3,I=g.getAttribute("position"),F=g.getAttribute("normal");for(let N=0;N<I.count;N++)e.push(I.getX(N),I.getY(N),I.getZ(N)),n.push(F.getX(N),F.getY(N),F.getZ(N)),c.push(T[0],T[1],T[2],T[3]);if(g.index)for(let N=0;N<g.index.count;N++)i.push(B+g.index.getX(N));else for(let N=0;N<I.count;N++)i.push(B+N);g.dispose()},u=P.folds*(a?4:6),h=6;for(const g of[-1,1]){const T=e.length/3,B=g<0?P.x0:P.x1,I=P.xc-g*P.overlap;for(let F=0;F<=h;F++)for(let N=0;N<=u;N++)e.push(B+(I-B)*N/u,P.hem+(P.top-P.hem)*F/h,P.z),n.push(0,0,1),c.push(N/u,F/h,g,0);for(let F=0;F<h;F++)for(let N=0;N<u;N++){const H=T+F*(u+1)+N;i.push(H,H+1,H+u+2,H,H+u+2,H+u+1)}}const y=P.x0-.16,S=P.x1+.16;f(new t.CylinderGeometry(.017,.017,S-y,8,1).rotateZ(Math.PI/2).translate((y+S)/2,P.rod,P.z),[0,0,0,1]);for(const[g,T]of[[y,.07],[S,-.07]])f(new t.SphereGeometry(.032,8,6).translate(g,P.rod,P.z),[0,0,0,1]),f(new t.BoxGeometry(.03,.05,P.z-P.wall).translate(g+T,P.rod,(P.z+P.wall)/2),[0,0,0,1]);for(const g of[-1,1])for(let T=0;T<=P.folds;T++)f(new t.TorusGeometry(.03,.0055,4,a?6:8).rotateY(Math.PI/2),[T/P.folds,1,g,2]);const b=new t.BufferGeometry;return b.setAttribute("position",new t.Float32BufferAttribute(e,3)),b.setAttribute("normal",new t.Float32BufferAttribute(n,3)),b.setAttribute("aC",new t.Float32BufferAttribute(c,4)),b.setIndex(i),b.boundingSphere=new t.Sphere(new t.Vector3(P.xc,2.25,P.z),3.3),b})(),j0=new t.Mesh(Yn,D(new t.ShaderMaterial({uniforms:Ft,vertexShader:`attribute vec4 aC; uniform vec2 uOpen;
      varying vec3 vWp; varying vec3 vNr; varying float vPh; varying float vK; varying float vV; varying float vPart;
      void main(){
        float side = aC.z;
        vPart = aC.w; vNr = normal; vPh = 0.0; vK = 0.0; vV = aC.y;
        vec3 p = position;
        if (aC.w < 0.5 || aC.w > 1.5) {
          float v = aC.w < 0.5 ? aC.y : 1.0;
          float o = clamp(mix(uOpen.y, uOpen.x, v * v * (3.0 - 2.0 * v)), -0.06, 1.05); // 밑자락은 늦게
          float outer = side < 0.0 ? ${ie(P.x0)} : ${ie(P.x1)};
          float shut = ${ie(P.xc)} - side * ${ie(P.overlap)};
          float open = side < 0.0 ? ${ie(P.open0)} : ${ie(P.open1)};
          float w = mix(shut, open, o) - outer; // 이 폭의 지금 너비(부호 = 바깥 → 안쪽)
          float x = outer + w * aC.x;
          if (aC.w < 0.5) {
            float u = aC.x;
            // 주름: 고리에 매달린 위는 고르게, 아래로 갈수록 간격 · 깊이가 조금씩 흐트러짐(손으로 건 천처럼)
            float jA = 0.1 + 0.9 * (1.0 - v);
            float ph = u * ${ie(jo)} + jA * (0.8 * sin(u * 14.45 + side * 1.7) + 0.45 * sin(u * 35.8 + 0.4 + side));
            float dph = ${ie(jo)} + jA * (11.56 * cos(u * 14.45 + side * 1.7) + 16.11 * cos(u * 35.8 + 0.4 + side));
            float deep = 0.78 + 0.44 * (0.5 + 0.5 * sin(u * 19.5 + side * 2.3) * sin(u * 10.7 + 0.9));
            float amp = mix(0.04, 0.1, clamp(o, 0.0, 1.0)) * (0.88 + 0.22 * (1.0 - v)) * deep; // 모일수록 깊은 주름 · 아래가 조금 더 깊게(무게)
            amp *= mix(0.3, 1.0, smoothstep(0.03, 0.09, 1.0 - u)); // 안쪽 끝(두 폭이 겹치는 곳)은 납작하게 — 서로 파고들지 않게
            p = vec3(x, mix(${ie(P.hem)}, ${ie(P.top)}, v), ${ie(P.z)} + side * 0.025 + amp * sin(ph)); // 두 폭은 앞뒤 2.5cm 어긋나게 겹침
            vPh = ph;
            vK = amp * dph / w; // 주름 기울기 dz/dx = vK · cos(ph)
          } else p = vec3(x, ${ie(P.rod)}, ${ie(P.z)}) + position;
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
          if (vs < 0.0) col += uLeak * uLeakK * exp(-abs(vWp.x - ${ie(ht)}) / 0.09) * 0.05 * (1.0 - vV) * (1.0 - vV); // 틈 아래쪽 곁 자락에 새는 빛이 살짝
        } else {
          vec3 N = normalize(vNr);
          float ndl = max(dot(N, L), 0.0);
          float sp = pow(max(dot(N, normalize(L + V)), 0.0), 20.0);
          col = vec3(0.05, 0.04, 0.032) * (0.3 + 2.5 * ndl * att) + Lc * att * sp * 0.5; // 검게 그을린 쇠
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,side:t.DoubleSide})));j0.name="concert:curtain",m(j0);const Zn=(()=>{const e=[],n=[],c=[],i=[],f=(b,g)=>{const T=e.length/3;b.forEach((B,I)=>{e.push(B[0],B[1],B[2]),n.push(I===1||I===2?1:0,I>=2?1:0),c.push(g)}),i.push(T,T+1,T+2,T,T+2,T+3)},u=p.DOOR,h=P.z-.095;f([[ht+.25,P.hem,h],[ht-.25,P.hem,h],[ht-.25,u.h,h],[ht+.25,u.h,h]],0),f([[u.x0,.009,P.z-.08],[u.x1,.009,P.z-.08],[u.x1,.009,P.z-1.7],[u.x0,.009,P.z-1.7]],1);const y=P.z-.8;f([[P.xc+.1,u.h-.006,y+.1],[P.xc-.1,u.h-.006,y+.1],[P.xc-.1,u.h-.006,y-.1],[P.xc+.1,u.h-.006,y-.1]],2),f([[P.xc-1.2,.006,P.z-.13],[P.xc+1.2,.006,P.z-.13],[P.xc+1.2,.006,P.z-2.03],[P.xc-1.2,.006,P.z-2.03]],3);const S=new t.BufferGeometry;return S.setAttribute("position",new t.Float32BufferAttribute(e,3)),S.setAttribute("uv",new t.Float32BufferAttribute(n,2)),S.setAttribute("aK",new t.Float32BufferAttribute(c,1)),S.setIndex(i),S})(),X0=new t.Mesh(Zn,D(new t.ShaderMaterial({uniforms:Ft,vertexShader:"attribute float aK; varying vec2 vUv; varying float vKind; varying float vCamD; void main(){ vUv = uv; vKind = aK; vec4 wp = modelMatrix * vec4(position, 1.0); vCamD = distance(cameraPosition, wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }",fragmentShader:`uniform vec3 uLeak, uLamp, uPool; uniform float uLeakK; varying vec2 vUv; varying float vKind; varying float vCamD;
      void main(){
        vec3 c;
        if (vKind < 0.5) {
          float dx = (vUv.x - 0.5) * 0.5; // 틈에서 옆으로(m)
          float y = vUv.y;
          c = uLeak * uLeakK * (exp(-dx * dx / 0.00006) * 0.5 + exp(-dx * dx / 0.006) * 0.05) * pow(1.0 - y, 2.6); // 아래쪽만(무게로 살짝 벌어진 곳) — 위로 가며 사라짐
        } else if (vKind < 1.5) {
          float dz = vUv.y * 1.62 + 0.08; // 커튼에서 북쪽으로(m)
          float dx = (vUv.x - 0.5) * ${ie(p.DOOR.x1-p.DOOR.x0)} - ${ie(ht-P.xc)};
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
      }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending})));X0.name="concert:curtain-light",m(X0);const Ge=new t.Color,Ne=new t.Color,Ut=new t.Color,xe=new t.Color,Qn=d(rt[0]),m0=Object.fromEntries(Object.entries(qt).map(([e,n])=>[e,n.map(c=>d(c))])),Xo=(e,n,c)=>e+(n-e)*c,Ae=new t.Vector3,Dt=new t.Vector3,$t=new t.Quaternion,ge=[0,0,0],Yo=[0,0,0,0],h0={pan:0,tilt:0,level:0},He={},Jn={},ne={w:[0,0,0,0,0],swayA:[.22,8],swayB:[.22,8],swayK:0,card:0,sway:.22,swayBeats:8,name:"twinkle"},we={w:0,ring:0,band:-9,breath:0},X={};let be=null;const w0=[0,0,0],Zo=d("#ff6fb0"),ea=d("#a68cff"),Y0=d("#fff2e2"),Qo=d("#ffc79a"),wt={},Gt=[[0,0,0],[0,0,0],[0,0,0]],ta=rt.map(e=>{const n=d(e);return[n.r,n.g,n.b]});let y0=0,tt=null,me=0,ot=null,Z0=null,Ke=null;const Jo=o.clock==="local",en=()=>typeof performance<"u"&&performance.now?performance.now():Date.now();let Q0=Date.now()-en(),tn=0;const oa=e=>(e%Me+Me)%Me;let J0=0,g0=!1;function b0(e){if(Jo)return e;const n=en(),c=Date.now();return Math.abs(c-(n+Q0))>250&&(Q0=c-n),la(n+Q0,tn)}const on=e=>Jo?b0(e)+y0:oa(b0(e)+y0);let We=null,Ve=-1;const nn=(e,n,c,i,f)=>{if(i[1]>-.05)return null;let u=0,h=0;for(let y=0;y<4;y++){h=(u-n)/i[1];const S=p.concertHeight(e+i[0]*h,c+i[2]*h);u=S??0}return!(h>0)||h>60?null:(f[0]=e+i[0]*h,f[1]=u,f[2]=c+i[2]*h,f[3]=h,f)};function nt(e){const n=e/V,c=(n%qe+qe)%qe;let i=He;tt?(He.cue=tt,He.next=tt,He.k=0,He.t=e%30,He.beat=He.t/V):i=pn(e,He);const{cue:f,next:u,k:h}=i,y=m0[f.pal],S=m0[u.pal];Ge.copy(y[0]).lerp(S[0],h),Ne.copy(y[1]).lerp(S[1],h),Ut.copy(y[2]).lerp(S[2],h);const b=k=>Xo(f[k],u[k],h);We===!1?Ve=-1:typeof We=="number"?(Ve=((n-We)%ke+ke)%ke,Ve>=Be.beats&&(We=null,Ve=lo(n))):Ve=lo(n),va(Ve,we);const g=we.w,T=f.strobe?ca(i.beat):0,B=f.name==="bloom"?.45*Math.max(0,1-i.t/1.6):0;te.uTime.value=e,te.uBeat.value=n,te.uA.value.copy(Ge),te.uB.value.copy(Ne),te.uC.value.copy(Ut),te.uLevel.value=b("led")*(1-.5*g),te.uMode.value=b("ledMode"),te.uFlash.value=T*.5+B*1.2,te.uWash.value.copy(Ge).lerp(Ne,.35).multiplyScalar((.05+.24*b("spill"))*(1-.6*g)),E.uSpill.value.copy(Ge).lerp(Ut,.4).multiplyScalar((.55*b("spill")+B*.8)*(1-.5*g));const I=b("sweep")*(1-g),F=K(c,32);E.uSweep.value.set(s.x+Math.sin(F)*18,40+Math.cos(F*2)*8,Math.cos(F),Math.sin(F)),E.uSweepCol.value.copy(Ne).multiplyScalar(.22*I+T*.25),t0.uniforms.uCol.value.copy(Ge).lerp(Ut,.3).multiplyScalar((.3+.32*b("spill"))*(1-.45*g)),q0?gn(0,q0,ne):gn(n,null,ne),Z.uTime.value=e,Z.uBeat.value=n,Z.uSwayBeats.value=ne.swayBeats,Z.uW.value.set(ne.w[0],ne.w[1],ne.w[2],ne.w[3]),Z.uWHeart.value=ne.w[4],Z.uCardBit.value=2**ne.card,Z.uLevel.value=f.name==="breath"?1.1:1,Z.uSway.value=ne.sway,Z.uSwayA.value.set(ne.swayA[0],ne.swayA[1],ne.swayK),Z.uSwayB.value.set(ne.swayB[0],ne.swayB[1],0),Z.uMobA.value.set(g,we.ring,we.band,we.breath),Z.uScale.value=(typeof window<"u"?window.innerHeight:800)*(o.PR||1)*sa.value*.5*1.25;for(let k=0;k<3;k++){const R=k===0?Z.uP0.value:k===1?Z.uP1.value:Z.uP2.value;Gt[k][0]=R.r,Gt[k][1]=R.g,Gt[k][2]=R.b}E.uSea.value.copy(Z.uP0.value).lerp(Z.uP1.value,.5).multiplyScalar(.05);const N=!Ke||!Ke.space||Ke.space==="concert",H=ne.w[4];s0.uCamMix.value+=(H-s0.uCamMix.value)*.08,s0.uCamMix.value>.02&&N&&qn(e,ne,Gt),N&&(ot?Go(e,ot.position):Ke&&Go(e,Dt.set(Ke.x,2,Ke.z)));const at=1-.72*g;ot&&$t.copy(ot.quaternion);for(let k=0;k<ve.length;k++){const R=ve[k];fa(R,tt?n:c,h0,tt?tt.name:null),ua(h0.pan,h0.tilt,ge),Ae.set(ge[0],ge[1],ge[2]),w.setFromUnitVectors(C,Ae);const yt=R.kind==="floor"?16:R.kind==="back"?18:26,gt=(R.kind==="front"?.5:R.kind==="mid"?.85:.42)*(yt/20);v.compose(M.set(R.x,R.y,R.z),w,z.set(gt,yt,gt)),re.setMatrixAt(k,v);const fe=h0.level*at*(1+T*.6)+(R.kind==="mid"?0:B*.6),ln=R.kind==="back"?Ut:R.kind==="floor"||k%3===0?Ne:Ge;xe.copy(ln).multiplyScalar(fe*(R.kind==="mid"?.8:1)),B>0&&xe.lerp(Ne,B*.7),g>0&&xe.lerp(Qn,.5*g*Math.min(1,fe)),re.setColorAt(k,xe);const Kt=fe>.01?nn(R.x,R.y,R.z,ge,Yo):null;if(Kt){const un=Math.min(6,.5+Kt[3]*gt*.09);v.compose(M.set(Kt[0],Kt[1]+.03,Kt[2]),w.identity(),z.set(un,1,un)),de.setMatrixAt(k,v),de.setColorAt(k,xe.multiplyScalar(.45))}else v.compose(M.set(0,-50,0),w.identity(),z.set(.001,1,.001)),de.setMatrixAt(k,v);const oo=fe>.01?.75+.35*Math.min(1.2,fe):.001;v.compose(Dt.set(R.x,R.y-.12,R.z),$t,z.set(oo,oo,oo)),se.setMatrixAt(k,v),xe.copy(ln).multiplyScalar(Math.min(2.2,fe*1.4)),se.setColorAt(k,xe)}if(ha(n,X),be){const k=((n-be.at)%ke+ke)%ke,R=be.name==="all";(R||be.name==="co2")&&(X.co2=k<5?k*V:X.co2),(R||be.name==="sparks")&&(X.spark=k<A0+3?k*V:X.spark),(R||be.name==="confetti")&&(X.confetti=k<io?k*V:X.confetti),(R||be.name==="lasers")&&(X.laser=Math.max(X.laser,ee(k/2)*(1-ee((k-12)/2)))),(R||be.name==="blind")&&(X.blind=Math.max(X.blind,k<.5?ee(k/.5):1-ee((k-.5)/3))),(R||be.name==="petal")&&(X.petal=Math.max(X.petal,ee(k)*(1-ee((k-14)/2)))),k>io&&(be=null)}const ze=1-g,ue=X.laser*ze;for(let k=0;k<r0;k++)ue>.004?(wa(k,r0,c,ge),Ae.set(ge[0],ge[1],ge[2]),w.setFromUnitVectors(C,Ae),v.compose(M.set(bt[0],bt[1],bt[2]),w,z.set(.08,46,.08)),xe.copy(k%2?ea:Zo).multiplyScalar(ue*.9)):(v.compose(M.set(0,-50,0),w.identity(),z.set(1e-4,1e-4,1e-4)),xe.setRGB(0,0,0)),re.setMatrixAt(Eo+k,v),re.setColorAt(Eo+k,xe);v.compose(Dt.set(bt[0],bt[1],bt[2]),$t,z.setScalar(ue>.004?.5:.001)),se.setMatrixAt(Bo,v),se.setColorAt(Bo,xe.copy(Zo).multiplyScalar(ue*.6));const Pe=X.follow*(1-.8*g);if(Pe>.004){ya(c,w0),Ae.set(w0[0]-Se[0],w0[1]-Se[1],w0[2]-Se[2]);const k=Ae.length()+3;Ae.normalize(),ge[0]=Ae.x,ge[1]=Ae.y,ge[2]=Ae.z,w.setFromUnitVectors(C,Ae),v.compose(M.set(Se[0],Se[1],Se[2]),w,z.set(1.05,k,1.05)),re.setMatrixAt(F0,v),re.setColorAt(F0,xe.copy(Y0).multiplyScalar(Pe*.5));const R=nn(Se[0],Se[1],Se[2],ge,Yo);R&&(v.compose(M.set(R[0],R[1]+.035,R[2]),w.identity(),z.set(2.3,1,2.3)),de.setMatrixAt(ve.length,v),de.setColorAt(ve.length,xe.copy(Y0).multiplyScalar(Pe*.55))),v.compose(Dt.set(Se[0],Se[1],Se[2]),$t,z.setScalar(.75)),se.setMatrixAt(D0,v),se.setColorAt(D0,xe.copy(Y0).multiplyScalar(Pe*.9))}else v.compose(M.set(0,-50,0),w.identity(),z.set(1e-4,1e-4,1e-4)),re.setMatrixAt(F0,v),de.setMatrixAt(ve.length,v),se.setMatrixAt(D0,v);const Ee=X.blind*ze;for(let k=0;k<c0.length;k++){const R=c0[k];v.compose(Dt.set(R[0],R[1],R[2]),$t,z.setScalar(Ee>.004?.8+.5*Ee:.001)),se.setMatrixAt(ko+k,v),se.setColorAt(ko+k,xe.copy(Qo).multiplyScalar(Ee*.85))}E.uBlind.value.copy(Qo).multiplyScalar(Ee*.1),kt.uSpark.value.x=X.spark,kt.uCO2.value=X.co2,kt.uConf.value=X.confetti,kt.uHazeC.value.copy(Ge).lerp(Ne,.3).multiplyScalar((.022+.03*b("spill"))*(1-.5*g)),i0.uWall.value=X.wall*(1-.6*g),i0.uWA.value.copy(Ge).multiplyScalar(.7),i0.uWB.value.copy(Ne).multiplyScalar(.85),te.uPetal.value=X.petal,re.instanceMatrix.needsUpdate=!0,re.instanceColor.needsUpdate=!0,de.instanceMatrix.needsUpdate=!0,de.instanceColor.needsUpdate=!0,se.instanceMatrix.needsUpdate=!0,se.instanceColor.needsUpdate=!0}nt(0);const Te={top:0,bot:0,vt:0,vb:0};let M0=null,eo=0,to=null,an=-1e9,C0=0,Ht=null,sn=-1e9;function na(e){if(Math.abs(e-an)<.15)return C0;if(an=e,C0=0,to){for(const i of to()||[])if(E0(i.x,i.z)<P.near)return C0=1;return 0}if(!Ht&&e-sn>3){sn=e;let i=o.group;for(;i&&i.parent;)i=i.parent;Ht=i&&i.children.find(f=>f.isPoints&&f.material&&f.material.isPointsMaterial&&!f.material.vertexColors&&f.material.size===.5)||null}if(!Ht)return 0;const n=Ht.geometry.getAttribute("position").array,c=Math.min(Ht.geometry.drawRange.count,n.length/3);for(let i=0;i<c;i++)if(E0(n[i*3],n[i*3+2])<P.near)return C0=1;return 0}const rn=new t.Color,cn=new t.Color;function aa(e,n,c){if(!c||c.space!=="concert"&&c.space!=="stage")return;M0?[Te.top,Te.bot,Te.vt,Te.vb]=[M0[0],M0[1],0,0]:(eo=Wa(c,ot?ot.position:null)||na(n)?1:0,_a(Te,eo,e)),Ft.uOpen.value.set(Te.top,Te.bot);const i=pn(c.space==="concert"?me:on(n),Jn),f=m0[i.cue.pal],u=m0[i.next.pal];rn.copy(f[0]).lerp(u[0],i.k),cn.copy(f[1]).lerp(u[1],i.k),Ft.uLeak.value.copy(rn).lerp(cn,.45).multiplyScalar(.6+.6*Xo(i.cue.spill,i.next.spill,i.k)),Ft.uLeakK.value=1-zt(0,.12,Math.max(Te.top,Te.bot))}return{update(e,n,c){if(aa(e,n,c),!(c&&c.space&&c.space!=="concert"&&c.space!=="stage")){if(Ke=c||Ke,!g0){const i=Z0?Z0():null;J0=n,me=i!=null?i*V:on(n)}nt(me)}},hold(e){return!e&&g0&&(y0=me-b0(J0)),g0=!!e,g0},syncClock(e){Number.isFinite(e)&&(tn=e-Date.now())},beat:()=>me/V,fxNow(e){return e!==void 0&&(be=e?{name:e,at:me/V}:null,nt(me)),{...X,forced:be?be.name:null}},flashmob(e){return e===!0?We=me/V:e===!1?We=!1:e===null&&(We=null),e!==void 0&&nt(me),{on:Ve>=0,beat:Ve,w:we.w,next:We===!1?null:pa(me/V)*V,auto:We==null}},setBeatClock(e){Z0=typeof e=="function"?e:null},setCamera(e){ot=e},setCue(e){tt=e&&G.find(n=>n.name===e)||null,nt(me)},setOccupied(e){const n=e?p.seatById(e):null;v0=n?n.idx:-1,p0=-1},setOccupiedSeats(e){const n=It.update(e);return n&&(p0=-1),n},occupiedSeats:()=>It.count,setStickMode(e){q0=e||null,nt(me)},stickAt(e,n,c,i=0,f=null){const u=f||{},h=$n(e,n,c),y=2**ne.card,S=h>=0?Math.floor(Ot[h]/y)%2:0;return xo(u,e,c,h>=0?De[h*4]:.5,h>=0?De[h*4+1]:.25,i,me,ne.w,Gt,me/V,S,y),we.w>0?(da(e,c,we,ta,wt),u.r+=(wt.r-u.r)*we.w,u.g+=(wt.g-u.g)*we.w,u.b+=(wt.b-u.b)*we.w,u.k+=(wt.k-u.k)*we.w,u.lift=wt.lift*we.w):u.lift=0,u.mob=we.w,u.seat=h,u},jump(e){y0=e-b0(J0),me=e,nt(e)},setCurtain(e,n=e){M0=e==null?null:[e,n]},curtain:()=>({top:Te.top,bot:Te.bot,want:eo}),setPeople(e){to=typeof e=="function"?e:null},meshes:{boxMesh:Re,chairs:Tt,beams:re,sticks:f0,nearMesh:u0,pools:de,main:ye,curtain:j0,leak:X0},near:()=>$e};function D(e){return o.own?o.own(e):e}}export{Qt as CARDS,Ct as CARD_ROWS,Jt as CARD_ROWS_KO,ma as CO2_SEC,Vt as CONCERT_TITLE,no as CONCERT_WHEN,Zt as CONF_AT,io as CONF_BEATS,G as CUES,jt as CUE_AT,it as CURTAIN,ao as CYCLE,qe as CYCLE_BEATS,Se as FOLLOW_SRC,hn as FX_LEVEL,ct as HEART_EYE,fo as HEART_FIT,ba as HEART_LOOK,Ba as HOUSE,bt as LASER_SRC,La as LOBBY_LIGHT,Da as LOOKS,Me as MASTER,ke as MASTER_BEATS,Be as MOB,S0 as MOB_ARC,je as MOB_AXIS,z0 as MOB_ORIGIN,rt as MOB_PAL,Ie as MOB_PERIOD,qt as PALETTES,vn as QF,_e as QW,mn as RIG,A0 as SPARK_BEATS,$a as STICK_BEAT_HZ,po as STICK_CYCLE_BEATS,ga as STICK_DIM,yn as STICK_HAND,T0 as STICK_LANTERN,uo as STICK_PAL,P0 as STICK_SCENES,so as STROBE,mo as WALK_COL,Oa as WALK_LED,Ra as WALK_POOL,Ha as buildConcertHall,Aa as cardBits,pn as cueAt,E0 as curtainDist,_a as curtainStep,Wa as curtainWant,ua as dirInto,ka as fixtures,ya as followTarget,ha as fxState,Cn as heartAxes,wa as laserDir,Ua as layoutConcert,lo as mobAt,da as mobColor,va as mobState,pa as mobWait,Ea as occupiedSet,fa as rigState,la as showTime,e0 as standCells,Ga as stickColor,xo as stickColorTo,gn as stickScene,ca as strobeAt,Ca as textGrid,Na as walkLights};
