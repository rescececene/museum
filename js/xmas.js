import*as c from"three";import*as d from"./plan.js?v=e600b6ad83";const tt=Date.parse("2027-01-01T00:00:00+09:00"),ot=!0;function et(t=Date.now(),o=typeof location<"u"?location.search:"",e=ot){const a=new URLSearchParams(o).get("xmas");return a==="1"?!0:a==="0"?!1:e&&t<tt}const xt=et(),f={x0:-16,x1:16,z0:-12,z1:12,res:8};function P(t,o){let e=t*374761393+o*668265263|0;return e=Math.imul(e^e>>>13,1274126177),((e^e>>>16)>>>0)/4294967296}function y(t,o){const e=Math.floor(t),a=Math.floor(o);let n=t-e,s=o-a;n=n*n*(3-2*n),s=s*s*(3-2*s);const r=P(e,a),m=P(e+1,a),p=P(e,a+1),x=P(e+1,a+1);return r+(m-r)*n+(p-r)*s+(r-m-p+x)*n*s}const B=(t,o,e)=>{const a=Math.min(1,Math.max(0,(e-t)/(o-t)));return a*a*(3-2*a)};function nt(t,o,e,a){const n=a[0]-e[0],s=a[1]-e[1],r=Math.max(0,Math.min(1,((t-e[0])*n+(o-e[1])*s)/(n*n+s*s||1)));return Math.hypot(t-e[0]-n*r,o-e[1]-s*r)}const at=t=>{const o=d.DOORS.find(e=>e.a==="garden"&&e.b===t);return o?[(o.x0+o.x1)/2,(o.z0+o.z1)/2]:null},R=d.SLOTS.find(t=>t.id==="guestbook"),rt=(()=>{const t=[d.SPAWN.x,d.SPAWN.z],o=(n,...s)=>{const r=at(n);return r?[t,...s,r]:null},e=d.REST,a=[];for(let n=0;n<=24;n++)a.push([e.x+2.45*Math.sin(n/24*Math.PI*2),e.z+2.45*Math.cos(n/24*Math.PI*2)]);return[o("room1000"),o("yeonsu",[-6,9.4]),o("ads",[6,9.4]),o("lounge",[-6,9.4]),o("wall",[8.6,3.2]),o("story",[-3.8,1.2],[-6.6,-8.6]),R?[t,[R.x,R.z+1.4]]:null,[t,[e.x-1.4,e.z+2]],a,d.GUIDE?[[-6,9.4],[d.GUIDE.x+.3,d.GUIDE.z-.9]]:null,[[-2.6,2.9],[-5.6,.2],[d.STEPS.x1+.1,-1.6]]].filter(Boolean)})();function j(t,o){let e=1/0;for(const a of rt)for(let n=1;n<a.length;n++)e=Math.min(e,nt(t,o,a[n-1],a[n]));return e}const st=d.DOORS.filter(t=>t.a==="garden"||t.b==="garden");function q(t,o){const e=f;let a=0;for(const n of st){let s,r;if(n.z0<e.z0)[s,r]=[Math.max(n.x0-t,t-n.x1,0),o-e.z0];else if(n.z1>e.z1)[s,r]=[Math.max(n.x0-t,t-n.x1,0),e.z1-o];else if(n.x1>e.x1)[s,r]=[Math.max(n.z0-o,o-n.z1,0),e.x1-t];else if(n.x0<e.x0)[s,r]=[Math.max(n.z0-o,o-n.z1,0),t-e.x0];else continue;a=Math.max(a,(1-B(.2,.9,s))*(1-B(1.6,2.6,r)))}return a}function it(t,o){const e=f,a=Math.max(0,Math.min(t-e.x0,e.x1-t,o-e.z0,e.z1-o));let n=.9+.14*(y(t/5.5+3.1,o/5.5-7.4)-.5)+.08*(y(t/2.1-1.7,o/2.1+4.2)-.5)+.05*(y(t/.9+5.3,o/.9-2.6)-.5);const s=B(3.5,.5,Math.min(t-e.x0,e.x1-t))*B(3.5,.5,Math.min(o-e.z0,e.z1-o));n+=.3*B(2.2,.2,a)+.12*s;const r=d.STEPS;if(t>=r.x0&&t<=r.x1&&o>=r.z0&&o<=r.z1){const g=(r.x1-r.x0)/r.n,h=Math.min(r.n,Math.floor((r.x1-t)/g)+1),M=r.x1-g*h,w=Math.min(1,Math.max(0,(t-M)/g));n=Math.max(n,1-.2*w)}const m=d.REST,p=Math.hypot(t-m.x,o-m.z);p<m.r+.6&&(n=Math.max(n,.95-.25*B(1.9,1.2,p)));const x=1-B(.6,1.45,j(t,o));return n=n+(.62-n)*x,n+=(.45-n)*q(t,o),Math.min(1,Math.max(0,n))}function ct(t=f.res){const o=f,e=Math.round((o.x1-o.x0)*t),a=Math.round((o.z1-o.z0)*t),n=new Uint8Array(e*a);for(let s=0;s<a;s++)for(let r=0;r<e;r++)n[s*e+r]=Math.round(255*it(o.x0+(r+.5)/t,o.z0+(s+.5)/t));return{w:e,h:a,data:n}}let z=null;function ut(){if(z)return z;const{w:t,h:o,data:e}=ct();return z=new c.DataTexture(e,t,o,c.RedFormat,c.UnsignedByteType),z.magFilter=c.LinearFilter,z.minFilter=c.LinearFilter,z.generateMipmaps=!1,z.wrapS=z.wrapT=c.ClampToEdgeWrapping,z.needsUpdate=!0,z}const D={uSnowMask:{value:null},uSnowBox:{value:new c.Vector4(f.x0,f.z0,1/(f.x1-f.x0),1/(f.z1-f.z0))},uSnowOn:{value:1},uSnowCol:{value:new c.Color(.86,.9,.97)},uSnowSun:{value:new c.Vector2(-.3,.95).normalize()},uSnowMoon:{value:new c.Color(0,0,0)}},U=new c.Vector2(-.3,.95).normalize(),lt=new c.Color().setRGB(.05,.066,.108);function ht(t){D.uSnowSun.value.copy(U).multiplyScalar(1-Math.min(1,Math.max(0,t))),D.uSnowMoon.value.copy(lt).multiplyScalar(Math.min(1,Math.max(0,t)))}const ft=`
float snowHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float snowNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = snowHash(i); float b = snowHash(i + vec2(1.0, 0.0)); float c = snowHash(i + vec2(0.0, 1.0)); float d = snowHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}`;function wt(t,o={}){if(t.userData.snow)return t;t.userData.snow=!0;const e=o.amt==null?1:o.amt,a=o.raised||0;D.uSnowMask.value||(D.uSnowMask.value=ut());const n=t.onBeforeCompile,s=t.customProgramCacheKey;return t.onBeforeCompile=(r,m)=>{n&&n.call(t,r,m),Object.assign(r.uniforms,D),r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vSnowW;`).replace("#include <project_vertex>",`#include <project_vertex>
  vSnowW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
uniform sampler2D uSnowMask; uniform vec4 uSnowBox; uniform float uSnowOn; uniform vec3 uSnowCol; uniform vec2 uSnowSun; uniform vec3 uSnowMoon;
varying vec3 vSnowW;
${ft}`).replace("#include <color_fragment>",`#include <color_fragment>
  float snowK = 0.0;
  float snowSh = 1.0; // 언덕 볕 · 그늘(눈 판만 바꿈)
  {
    vec3 sdx = dFdx(vSnowW); vec3 sdy = dFdy(vSnowW);
    float sUp = smoothstep(0.86, 0.97, abs(normalize(cross(sdx, sdy)).y)); // 윗면만(벽 · 단 옆면은 안 쌓임)
    vec2 suv = (vSnowW.xz - uSnowBox.xy) * uSnowBox.zw;
    float sm0 = textureLod(uSnowMask, suv, 0.0).r;
    float sm = max(sm0, ${a.toFixed(3)} * smoothstep(0.25, 0.4, vSnowW.y));
    float sc = sm + (snowNoise(vSnowW.xz * 1.7) - 0.5) * 0.17 + (snowNoise(vSnowW.xz * 6.1 + 11.0) - 0.5) * 0.09;
    sc += (snowNoise(vSnowW.xz * 9.0 + 3.7) - 0.5) * 0.07 * (1.0 - smoothstep(0.45, 0.7, sm)); // 다져진 길: 잔 얼룩(세면 문 앞이 모자이크처럼 거칠게 끊겨 보임)
    float cov = smoothstep(0.2, 0.62, sc) * sUp * uSnowOn * ${e.toFixed(3)};
    float wet = (1.0 - smoothstep(0.2, 0.62, sc)) * sUp * uSnowOn; // 안 덮인 돌: 젖어서 조금 짙음
    // 큰 눈 언덕(벽 밑 · 길 가장자리)의 기울기 — 볕 쪽 비탈은 조금 밝게, 반대쪽은 조금 어둡게
    float e = 0.15;
    float smx = textureLod(uSnowMask, suv + vec2(e * uSnowBox.z, 0.0), 0.0).r;
    float smz = textureLod(uSnowMask, suv + vec2(0.0, e * uSnowBox.w), 0.0).r;
    float relief = clamp(-dot(vec2(smx - sm0, smz - sm0) / e, uSnowSun) * 1.4, -0.28, 0.28); // 해 쪽으로 낮아지는 비탈 = 볕을 받음(수북한 언덕이 보이게 — 12-24 새벽)
    float deep = smoothstep(0.46, 0.8, sc);
    vec3 snowA = mix(uSnowCol * vec3(0.76, 0.78, 0.82), uSnowCol, deep) * (1.0 + relief * deep); // 얕은 눈 = 다져진 회색 눈
    diffuseColor.rgb *= 1.0 - 0.13 * wet;
    diffuseColor.rgb = mix(diffuseColor.rgb, snowA, cov);
    snowK = cov;
  }`).replace("vec3 outgoingLight = reflectedLight.indirectDiffuse;",`vec3 outgoingLight = reflectedLight.indirectDiffuse;
  if (snowK > 0.001) {
    // 그늘진 눈은 푸르스름하게, 볕 든 눈은 그대로 + 아주 작은 반짝임(보는 자리가 움직이면 깜빡)
    float sLum = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
    outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.86, 0.93, 1.08), snowK * (1.0 - smoothstep(0.25, 0.95, sLum)));
    vec2 sCell = floor(vSnowW.xz * 34.0);
    float sH = snowHash(sCell + 5.3);
    float sTw = step(0.986, sH) * pow(max(0.0, sin(dot(cameraPosition, vec3(2.3, 1.1, 1.7)) + sH * 97.0)), 8.0);
    outgoingLight += vec3(sTw * snowK * 0.8 * clamp(sLum, 0.12, 1.0));
    outgoingLight += uSnowMoon * snowK * snowSh * snowSh; // 밤: 흰 눈은 달빛 · 하늘빛을 받아 어둠 속에서도 희푸르게(12-24 새벽 — 밤 로비 눈이 눈으로 안 보였음)
  }`)},t.customProgramCacheKey=()=>`${s?s.call(t):""}|snow-${e}-${a}`,t.needsUpdate=!0,t}const vt={g_floor:{},g_step:{raised:.62},g_rest:{},g_rim:{raised:.62},g_bench:{raised:.72},g_cushion:{amt:.75,raised:.56}},b={box:22,top:12.4,size:.045,desk:3200,phone:1600};function St({mobile:t=!1}={}){const o=t?b.phone:b.desk,e=new Float32Array(o*4);let a=20261225;const n=()=>(a=a*16807%2147483647)/2147483647;for(let w=0;w<o*4;w++)e[w]=n();const s=new c.BufferGeometry;s.setAttribute("position",new c.BufferAttribute(new Float32Array(o*3),3)),s.setAttribute("seed",new c.BufferAttribute(e,4));const r={uT:{value:0},uCam:{value:new c.Vector3},uBox:{value:b.box},uTop:{value:b.top},uScale:{value:600},uSize:{value:b.size},uColor:{value:new c.Color(1,1,1)},uAlpha:{value:.92},uBounds:{value:new c.Vector4(f.x0,f.x1,f.z0,f.z1)}},m=new c.ShaderMaterial({transparent:!0,depthWrite:!1,uniforms:r,vertexShader:`
      attribute vec4 seed;
      uniform float uT; uniform vec3 uCam; uniform float uBox; uniform float uTop; uniform float uScale; uniform float uSize; uniform vec4 uBounds;
      varying float vA;
      void main() {
        float sp = mix(0.55, 1.0, seed.w);                         // 떨어지는 빠르기(m/s)
        vec3 p;
        p.y = uTop - mod(seed.y * uTop + uT * sp, uTop);
        float sw = 0.6 + 0.6 * seed.w;
        p.x = seed.x * uBox + uT * 0.12 + 0.32 * sin(uT * sw + seed.z * 41.0);   // 살짝 동쪽 바람 + 흔들림
        p.z = seed.z * uBox + 0.32 * cos(uT * sw * 0.8 + seed.x * 37.0);
        vec2 lo = uCam.xz - 0.5 * uBox;
        p.xz = lo + mod(p.xz - lo, vec2(uBox));
        float inside = step(uBounds.x, p.x) * step(p.x, uBounds.y) * step(uBounds.z, p.z) * step(p.z, uBounds.w);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = max(-mv.z, 0.05);
        gl_PointSize = inside * clamp(uScale * uSize * (0.65 + 0.7 * fract(seed.w * 7.13)) / d, 0.0, 28.0);
        vA = inside * smoothstep(0.0, 0.5, p.y) * smoothstep(0.3, 1.1, d) * (1.0 - smoothstep(15.0, 21.0, d));
      }`,fragmentShader:`
      uniform vec3 uColor; uniform float uAlpha; varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float a = (1.0 - smoothstep(0.2, 0.5, r)) * vA * uAlpha;
        if (a < 0.02) discard;
        gl_FragColor = vec4(uColor, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),p=new c.Points(s,m);p.frustumCulled=!1,p.renderOrder=7,p.name="garden:snowfall";const x=new c.Color(1,1,1),g=new c.Color(.62,.67,.8),h=new c.Vector3,M=new c.Vector2;return p.userData.update=(w,v,S,A=0)=>{if(r.uT.value+=Math.min(w||0,.1),v){v.getWorldPosition(h),r.uCam.value.copy(h);const C=Math.max(f.x0-h.x,h.x-f.x1,f.z0-h.z,h.z-f.z1,0);p.visible=C<b.box*.5,S&&v.isPerspectiveCamera&&(S.getDrawingBufferSize(M),r.uScale.value=M.y/(2*Math.tan(v.fov*Math.PI/360)))}r.uColor.value.copy(x).lerp(g,A)},p}const X={path:.03,open:.16,ridge:.12,bank:.3,lip:.3,max:.46};function mt(t,o){const e=f;if(t<d.STEPS.x1&&o>d.STEPS.z0&&o<d.STEPS.z1||t<e.x0||t>e.x1||o<e.z0||o>e.z1)return 0;const a=d.REST,n=(Math.hypot(t-a.x,o-a.z)-a.r-Q)/X.lip;if(n<=0)return 0;const s=X,r=j(t,o)+.3*(y(t/1.15-4.4,o/1.15+8.8)-.5)+.14*(y(t/.45+1.2,o/.45-6.6)-.5),m=1-q(t,o),p=n>=1?1:Math.sqrt(1-(1-n)**2),x=B(.62,1.12,r),g=Math.max(0,Math.min(t-e.x0,e.x1-t,o-e.z0,e.z1-o)),h=s.open+.06*(y(t/1.6+2.2,o/1.6-5.1)-.5)+.025*(y(t/.7-3.3,o/.7+1.9)-.5),M=s.ridge*Math.exp(-(((r-1.42)/.36)**2))*(.55+.9*y(t/.85+7.7,o/.85+.4)),w=s.bank*B(1.45,.12,g)*(.5+1*y(t/2.2-6.1,o/2.2+3.7));return Math.min(s.max,.008+m*(s.path+x*(h-s.path+M+w)))*p}const Q=.06;function pt(t=.2){const o=f,e=Math.round((o.x1-o.x0)/t),a=Math.round((o.z1-o.z0)/t),n=e+1,s=(o.x1-o.x0)/e,r=(o.z1-o.z0)/a,m=n*(a+1),p=new Float32Array(m);for(let i=0;i<=a;i++)for(let u=0;u<n;u++)p[i*n+u]=mt(o.x0+u*s,o.z0+i*r);const x=new Float32Array(m*3),g=new Float32Array(m*2),h=new Float32Array(m*2),M=new Float32Array(m*2),w=[U.x*.78,.62,U.y*.78],v=(i,u)=>p[Math.min(a,Math.max(0,u))*n+Math.min(e,Math.max(0,i))],S=d.REST,A=S.r+Q,C=new Uint8Array(m);for(let i=0;i<=a;i++)for(let u=0;u<n;u++){const l=i*n+u;let T=o.x0+u*s,_=o.z0+i*r;const K=(v(u+1,i)-v(u-1,i))/(2*s),V=(v(u,i+1)-v(u,i-1))/(2*r),Z=Math.hypot(K,1,V),J=Math.max(0,(-K*w[0]+w[1]-V*w[2])/Z)/w[1];M[l*2]=Math.min(1.16,Math.max(.5,1+(J-1)*.95));const O=2,Y=(v(u+O,i)+v(u-O,i)+v(u,i+O)+v(u,i-O))/4;M[l*2+1]=1-Math.min(.26,Math.max(0,Y-p[l])*4.2);const F=Math.hypot(T-S.x,_-S.z);let $=p[l];Math.abs(F-A)<Math.max(s,r)*.62&&(T=S.x+(T-S.x)*A/F,_=S.z+(_-S.z)*A/F,$=0,C[l]=1),x[l*3]=T,x[l*3+1]=$,x[l*3+2]=_,g[l*2]=T/3,g[l*2+1]=(_+3)/3,h[l*2]=W.u0+(Math.min(15.85,Math.max(-15.85,T))+15.85)*W.k,h[l*2+1]=W.v0+(Math.min(11.85,Math.max(-11.85,_))-4)*W.k}const k=d.STEPS,H=i=>x[i*3],N=i=>x[i*3+2],E=i=>Math.hypot(H(i)-S.x,N(i)-S.z)<A-.001||H(i)<k.x1-s*1.01&&N(i)>k.z0+r*1.01&&N(i)<k.z1-r*1.01,I=[],G=(i,u,l)=>{E(i)||E(u)||E(l)||C[i]&&C[u]&&C[l]||I.push(i,u,l)};for(let i=0;i<a;i++)for(let u=0;u<e;u++){const l=i*n+u;G(l,l+n,l+1),G(l+1,l+n,l+n+1)}const L=new c.BufferGeometry;return L.setAttribute("position",new c.BufferAttribute(x,3)),L.setAttribute("uv",new c.BufferAttribute(g,2)),L.setAttribute("uv1",new c.BufferAttribute(h,2)),L.setAttribute("aShade",new c.BufferAttribute(M,2)),L.setIndex(I),L}const W={u0:.0029,v0:.8912,k:.01349};function dt(t,o=!1){const e=t.clone();return e.name="snow_blanket",e.userData={dn:!0,snow:!0},e.onBeforeCompile=(a,n)=>{t.onBeforeCompile.call(t,a,n),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aShade;
varying vec2 vShade;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vShade = aShade;`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vShade;`).replace(/float sUp = smoothstep\([^;]*;/,"float sUp = 1.0;").replace("vec3 outgoingLight = reflectedLight.indirectDiffuse;",`vec3 outgoingLight = reflectedLight.indirectDiffuse;
  { // 언덕 · 파인 길의 볕과 그늘(꼭짓점) + 잔 둔덕(잡음 기울기). 그늘은 푸르스름하게
    vec2 q = vSnowW.xz;
    const vec2 LD = vec2(-0.301, 0.953);
    float lump = (snowNoise(q * 2.1) - snowNoise((q + LD * 0.16) * 2.1)) * 0.3;
    ${o?"":"lump += (snowNoise(q * 5.3 + 4.0) - snowNoise((q + LD * 0.07) * 5.3 + 4.0)) * 0.16;"}
    float sh = clamp((vShade.x + lump) * vShade.y, 0.42, 1.18);
    snowSh = sh;
    outgoingLight *= mix(vec3(0.80, 0.90, 1.06), vec3(1.0), smoothstep(0.55, 1.0, sh)) * sh;
  }`)},e.customProgramCacheKey=()=>`${t.customProgramCacheKey()}|blanket-${o?"m":"d"}`,e.needsUpdate=!0,e}function gt(t,o=!1){if(!t)return null;let e=null;if(t.traverse(n=>{!e&&n.isMesh&&n.material&&!Array.isArray(n.material)&&n.material.name==="g_floor"&&(e=n.material)}),!e)return null;const a=new c.Mesh(pt(o?.25:.16),dt(e,o));return a.name="snow-blanket",a.renderOrder=-1,t.add(a),a}export{b as SNOWFALL,f as SNOW_BOX,X as SNOW_DEPTH,vt as SNOW_MATS,rt as SNOW_PATHS,D as SNOW_U,xt as XMAS,ot as XMAS_LIVE,tt as XMAS_UNTIL,gt as addSnowBlanket,St as createSnowfall,ht as setSnowLight,pt as snowBlanketGeometry,dt as snowBlanketMaterial,mt as snowDepth,it as snowField,ct as snowMaskData,ut as snowMaskTexture,wt as snowPatch,et as xmasOn};
