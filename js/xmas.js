import*as u from"three";import*as g from"./plan.js?v=eace19d73f";import{PIT as E,pitLevel as J}from"./pit.js?v=eace19d73f";import{pitSnow as $,pitSnowShape as se,rimSnow as ce,sink as ie,lipK as le,rimOff as j}from"./snow_pit.js?v=eace19d73f";import{firePatch as ue}from"./fire_glow.js?v=eace19d73f";import{XMAS as fe}from"./xmas_on.js?v=eace19d73f";import{XMAS_UNTIL as Ee,XMAS_LIVE as qe,xmasOn as Re,XMAS as Ke}from"./xmas_on.js?v=eace19d73f";const S={x0:-16,x1:16,z0:-12,z1:12,res:8};function q(e,o){let t=e*374761393+o*668265263|0;return t=Math.imul(t^t>>>13,1274126177),((t^t>>>16)>>>0)/4294967296}function T(e,o){const t=Math.floor(e),a=Math.floor(o);let n=e-t,r=o-a;n=n*n*(3-2*n),r=r*r*(3-2*r);const s=q(t,a),i=q(t+1,a),f=q(t,a+1),x=q(t+1,a+1);return s+(i-s)*n+(f-s)*r+(s-i-f+x)*n*r}const N=(e,o,t)=>{const a=Math.min(1,Math.max(0,(t-e)/(o-e)));return a*a*(3-2*a)};function me(e,o,t,a){const n=a[0]-t[0],r=a[1]-t[1],s=Math.max(0,Math.min(1,((e-t[0])*n+(o-t[1])*r)/(n*n+r*r||1)));return Math.hypot(e-t[0]-n*s,o-t[1]-r*s)}const pe=e=>{const o=g.DOORS.find(t=>t.a==="garden"&&t.b===e);return o?[(o.x0+o.x1)/2,(o.z0+o.z1)/2]:null},K=g.SLOTS.find(e=>e.id==="guestbook"),ve=(()=>{const e=[g.SPAWN.x,g.SPAWN.z],o=(n,...r)=>{const s=pe(n);return s?[e,...r,s]:null},t=g.REST,a=[];for(let n=0;n<=24;n++)a.push([t.x+2.45*Math.sin(n/24*Math.PI*2),t.z+2.45*Math.cos(n/24*Math.PI*2)]);return[o("room1000"),o("yeonsu",[-6,9.4]),o("ads",[6,9.4]),o("lounge",[-6,9.4]),o("wall",[8.6,3.2]),o("story",[-3.8,1.2],[-6.6,-8.6]),K?[e,[K.x,K.z+1.4]]:null,[e,[t.x-1.4,t.z+2]],a,g.GUIDE?[[-6,9.4],[g.GUIDE.x+.3,g.GUIDE.z-.9]]:null,[[-2.6,2.9],[-5.3,.55],[-7.2,-.75],[-8.35,-1.15]]].filter(Boolean)})();function X(e,o){let t=1/0;for(const a of ve)for(let n=1;n<a.length;n++)t=Math.min(t,me(e,o,a[n-1],a[n]));return t}const de=g.DOORS.filter(e=>e.a==="garden"||e.b==="garden");function Y(e,o){const t=S;let a=0;for(const n of de){let r,s;if(n.z0<t.z0)[r,s]=[Math.max(n.x0-e,e-n.x1,0),o-t.z0];else if(n.z1>t.z1)[r,s]=[Math.max(n.x0-e,e-n.x1,0),t.z1-o];else if(n.x1>t.x1)[r,s]=[Math.max(n.z0-o,o-n.z1,0),t.x1-e];else if(n.x0<t.x0)[r,s]=[Math.max(n.z0-o,o-n.z1,0),e-t.x0];else continue;a=Math.max(a,(1-N(.2,.9,r))*(1-N(1.6,2.6,s)))}return a}function we(e,o){const t=S;if(e<g.NOOK.x1&&J(e,o))return N(.004,.05,$(e,o));const a=Math.max(0,Math.min(e-t.x0,t.x1-e,o-t.z0,t.z1-o));let n=.9+.14*(T(e/5.5+3.1,o/5.5-7.4)-.5)+.08*(T(e/2.1-1.7,o/2.1+4.2)-.5)+.05*(T(e/.9+5.3,o/.9-2.6)-.5);const r=N(3.5,.5,Math.min(e-t.x0,t.x1-e))*N(3.5,.5,Math.min(o-t.z0,t.z1-o));n+=.3*N(2.2,.2,a)+.12*r;const s=g.REST,i=Math.hypot(e-s.x,o-s.z);i<s.r+.6&&(n=Math.max(n,.95-.25*N(1.9,1.2,i)));const f=1-N(.6,1.45,X(e,o));return n=n+(.62-n)*f,n+=(.45-n)*Y(e,o),Math.min(1,Math.max(0,n))}function xe(e=S.res){const o=S,t=(s,i)=>s<g.NOOK.x1&&j(s,i)<.45?.95:we(s,i),a=Math.round((o.x1-o.x0)*e),n=Math.round((o.z1-o.z0)*e),r=new Uint8Array(a*n);for(let s=0;s<n;s++)for(let i=0;i<a;i++)r[s*a+i]=Math.round(255*t(o.x0+(i+.5)/e,o.z0+(s+.5)/e));return{w:a,h:n,data:r}}let z=null;function he(){if(z)return z;const{w:e,h:o,data:t}=xe();return z=new u.DataTexture(t,e,o,u.RedFormat,u.UnsignedByteType),z.magFilter=u.LinearFilter,z.minFilter=u.LinearFilter,z.generateMipmaps=!1,z.wrapS=z.wrapT=u.ClampToEdgeWrapping,z.needsUpdate=!0,z}const _={uSnowMask:{value:null},uSnowTex:{value:null},uSnowBox:{value:new u.Vector4(S.x0,S.z0,1/(S.x1-S.x0),1/(S.z1-S.z0))},uSnowOn:{value:1},uSnowCol:{value:new u.Color(.9,.93,.975)},uSnowMoon:{value:new u.Color(0,0,0)},uSnowNight:{value:0}},Q=new u.Vector2(-.3,.95).normalize(),Se=new u.Color().setRGB(.092,.118,.182);function Le(e){const o=Math.min(1,Math.max(0,e));_.uSnowNight.value=o,_.uSnowMoon.value.copy(Se).multiplyScalar(o)}const ge=()=>typeof window<"u"&&!!window.matchMedia&&(window.matchMedia("(pointer: coarse)").matches||Math.min(screen.width||9999,screen.height||9999)<=820);function ye(e){if(_.uSnowTex.value)return;const o=new u.DataTexture(new Uint8Array([128,128,128,255]),1,1);if(o.needsUpdate=!0,_.uSnowTex.value=o,typeof document>"u")return;const t=new URL("../scene/tex/snow_nh.webp",import.meta.url),a=new URL(import.meta.url).searchParams.get("v");a&&t.searchParams.set("v",a),new u.TextureLoader().load(t.href,n=>{n.flipY=!1,n.colorSpace=u.NoColorSpace,n.wrapS=n.wrapT=u.RepeatWrapping,n.anisotropy=e?2:4,_.uSnowTex.value=n,o.dispose()})}const Me=`
#define SNOW_GRAIN
uniform sampler2D uSnowMask; uniform sampler2D uSnowTex; uniform vec4 uSnowBox; uniform float uSnowOn; uniform vec3 uSnowCol; uniform vec3 uSnowMoon; uniform float uSnowNight;
varying vec3 vSnowW; varying vec3 vSnowN;
const vec3 SNOW_SUN = vec3(-0.232, 0.638, 0.734);  // 해 쪽(결 · 언덕이 도드라지게 실제보다 조금 낮게)
const vec3 SNOW_LUNA = vec3(0.671, 0.590, -0.448); // 달 쪽(scene.js 밤 빛과 같은 쪽, 조금 낮게)
// 결 한 겹: r = 돌린 쪽(cos, sin) · k = 1/타일(m) → (동 · 남 기울기, 높이 -0.5~0.5)
vec3 snowLayer(vec2 q, vec2 r, float k) {
  vec3 t = texture2D(uSnowTex, vec2(r.x * q.x - r.y * q.y, r.y * q.x + r.x * q.y) * k).rgb;
  vec2 g = t.xy * 2.0 - 1.0;
  return vec3(r.x * g.x + r.y * g.y, r.x * g.y - r.y * g.x, t.z - 0.5);
}
// 가파른 비탈: 옆에서 붙인 결(위에서 붙이면 길게 늘어남) — if 안에서 쓰니 미분값을 밖에서 받음
vec3 snowSide(vec2 q, vec2 dx, vec2 dy, float k) {
  vec3 t = textureGrad(uSnowTex, q * k, dx * k, dy * k).rgb;
  return vec3(t.xy * 2.0 - 1.0, t.z - 0.5);
}
// 잡음(난롯가 안 눈의 녹은 가장자리가 씀)
float snowHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float snowNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(snowHash(i), snowHash(i + vec2(1.0, 0.0)), f.x), mix(snowHash(i + vec2(0.0, 1.0)), snowHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec4 snowHash4(vec2 p) {
  vec4 p4 = fract(vec4(p.xyxy) * vec4(0.1031, 0.1030, 0.0973, 0.1099));
  p4 += dot(p4, p4.wzxy + 33.33);
  return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}
// 가루 반짝임 한 단계: 칸(c m)마다 얼음 알 하나 — 자리 · 기울기가 제각각이라 빛과 딱 맞을 때만. J = 화면 한 점 ↔ 바닥(m)
float snowGlint(vec2 q, float c, mat2 J, float dt, vec3 n, vec3 h) {
  vec2 id = floor(q / c);
  vec4 r = snowHash4(id + c * 311.7);
  vec2 d = q - (id + 0.22 + 0.56 * r.xy) * c;
  vec2 s = vec2(J[1].y * d.x - J[1].x * d.y, J[0].x * d.y - J[0].y * d.x) / dt; // 화면에서 몇 점 떨어졌나(늘 둥근 점)
  float dotK = 1.0 - smoothstep(0.35, 1.25, length(s));
  vec3 f = normalize(n + vec3(r.z - 0.5, 0.0, r.w - 0.5) * 1.5);
  return dotK * smoothstep(0.9945, 0.9993, dot(f, h)) * (0.35 + 1.3 * r.x * r.x);
}
`;function Ue(e,o={}){if(e.userData.snow)return e;e.userData.snow=!0;const t=o.amt==null?1:o.amt,a=o.raised||0,n=o.lite==null?ge():!!o.lite;_.uSnowMask.value||(_.uSnowMask.value=he()),ye(n);const r=e.onBeforeCompile,s=e.customProgramCacheKey;return e.onBeforeCompile=(i,f)=>{r&&r.call(e,i,f),Object.assign(i.uniforms,_),i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vSnowW; varying vec3 vSnowN;`).replace("#include <project_vertex>",`#include <project_vertex>
  vSnowW = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vSnowN = mat3(modelMatrix) * normal;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
${Me}`).replace(/texture2D\( (uLmD|uLmN|lightMap), vLightMapUv \)/g,"texture2D( $1, snowLmUv )").replace("#include <color_fragment>",`#include <color_fragment>
  float snowK = 0.0;    // 눈이 덮은 몫
  float snowDeep = 0.0; // 0 = 다져진 길 … 1 = 소복한 눈
  float snowH = 0.0;    // 결의 높이(오목 -, 볼록 +)
  float snowWide = 1.0; // 넓은 물결(달빛이 고르지 않게)
  float snowAo = 1.0;   // 파인 곳 그늘(눈 판만 바꿈)
  vec3 snowN = vec3(0.0, 1.0, 0.0);
  vec2 snowG = vec2(0.0);
  {
    vec3 px3 = dFdx(vSnowW);
    vec3 py3 = dFdy(vSnowW);
    vec3 fN = normalize(cross(px3, py3));
    if (dot(fN, cameraPosition - vSnowW) < 0.0) fN = -fN;
    float sUp = smoothstep(0.86, 0.97, fN.y); // 윗면만(벽 · 단 옆면은 안 쌓임)
    float nl = length(vSnowN);
    vec3 gN = nl > 0.3 && dot(vSnowN, fN) > 0.5 * nl ? vSnowN / nl : fN; // 꼭짓점 법선이 없으면 면 법선
    float sm = max(textureLod(uSnowMask, (vSnowW.xz - uSnowBox.xy) * uSnowBox.zw, 0.0).r, ${a.toFixed(3)} * smoothstep(0.25, 0.4, vSnowW.y));
    vec2 q = vSnowW.xz;
    vec3 a = snowLayer(q, vec2(0.8829, 0.4695), 0.41);                 // 주먹만 한 둔덕(2.4m 한 장)
    vec3 b = snowLayer(q + 3.7, vec2(-0.3420, 0.9397), 1.43);          // 고운 가루 결(0.7m)
    ${n?"vec3 c = vec3(0.0);":"vec3 c = snowLayer(q - 5.1, vec2(0.9511, -0.3090), 0.113);       // 넓은 물결(8.8m)"}
    float sc = sm + a.z * 0.2 + b.z * 0.1;
    float snowThin = 1.0; // 얇아져 돌이 드러나는 몫(난롯가 안쪽 눈이 바꿔 끼움)
    snowK = smoothstep(0.22, 0.45, sc) * sUp * uSnowOn * ${t.toFixed(3)} * snowThin;
    snowDeep = smoothstep(0.46, 0.8, sc);
    snowH = a.z * 0.62 + b.z * 0.38;
    snowWide = 0.5 + c.z;
    float ka = mix(0.62, 0.46, snowDeep);
    float kb = mix(0.75, 0.56, snowDeep);
    snowG = a.xy * ka + b.xy * kb + c.xy * 0.5;
    vec3 dN = vec3(-snowG.x, 0.0, -snowG.y);
    float steep = smoothstep(0.86, 0.62, gN.y);
    if (steep > 0.0) {
      vec2 w = gN.xz * gN.xz; w *= w; w /= w.x + w.y + 1e-6;
      vec3 e = snowSide(vSnowW.zy + 1.3, px3.zy, py3.zy, 0.83); // 동 · 서로 선 면
      vec3 f = snowSide(vSnowW.xy + 6.1, px3.xy, py3.xy, 0.83); // 남 · 북으로 선 면
      dN = mix(dN, (vec3(0.0, -e.y, -e.x) * w.x + vec3(-f.x, -f.y, 0.0) * w.y) * (ka + kb) * 0.8, steep);
      snowH = mix(snowH, e.z * w.x + f.z * w.y, steep);
    }
    snowN = normalize(gN + dN - gN * dot(dN, gN));
    diffuseColor.rgb *= 1.0 - 0.13 * (1.0 - snowK) * sUp * uSnowOn; // 안 덮인 돌: 젖어서 조금 짙음
  }
  #ifdef USE_LIGHTMAP
    vec2 snowLmUv = vLightMapUv + snowG * 0.0016 * snowK;
  #endif`).replace("#include <aomap_fragment>",`#include <aomap_fragment>
  vec3 snowE = reflectedLight.indirectDiffuse; // 구운 빛(바닥이 받는 몫)`).replace("vec3 outgoingLight = reflectedLight.indirectDiffuse;",`vec3 outgoingLight = reflectedLight.indirectDiffuse;
  if (snowK > 0.001) {
    const vec3 WR = vec3(0.10, 0.17, 0.32); // 빛이 눈 속으로 번짐: 파랑이 가장 멀리(그늘 경계가 푸르게 부드러움)
    vec3 V = normalize(cameraPosition - vSnowW);
    float lE = dot(snowE, vec3(0.2126, 0.7152, 0.0722));
    float cav = (1.0 + snowH * 0.2) * snowAo;
    float fre = pow(1.0 - clamp(dot(snowN, V), 0.0, 1.0), 4.0);
    vec3 alb = mix(uSnowCol * vec3(0.84, 0.86, 0.9), uSnowCol, snowDeep); // 다져진 길은 조금 짙게
    // 그늘 몫: 하늘빛 — 해 쪽 비탈이 조금 더 밝고, 등진 쪽 · 오목한 데는 푸르게
    float nS = dot(snowN, SNOW_SUN);
    vec3 lam = clamp((nS + WR) / (SNOW_SUN.y + WR), 0.0, 1.5);
    vec3 amb = mix(vec3(lE), snowE, mix(0.3, 1.0, uSnowNight)); // 낮 빛그림의 얼룩덜룩한 색(압축 자국)은 눈에서 티가 나서 거의 뺌
    amb *= mix(vec3(1.0), vec3(0.66, 0.92, 1.22), uSnowNight * (1.0 - smoothstep(0.045, 0.11, lE))); // 밤 그늘은 깊은 남색(조명 가까이는 따뜻한 그대로)
    amb *= min(1.0, 0.8 / max(lE, 1e-3));
    float hemi = mix(1.0, lam.g, 0.62) * cav * (0.7 + 0.3 * snowN.y);
    vec3 col = amb * alb * hemi * mix(vec3(0.79, 0.905, 1.12), vec3(0.985, 1.02, 1.075), smoothstep(0.62, 1.06, hemi));
    // 햇살 몫(구운 빛에서 밝은 자리)
    vec3 sunK = smoothstep(vec3(0.98, 0.94, 0.86), vec3(1.86, 1.84, 1.80), vec3(lE + snowH * 0.4));
    vec3 hS = normalize(V + SNOW_SUN);
    float spS = pow(max(dot(snowN, hS), 0.0), 22.0) * (0.35 + 0.65 * fre);
    float grit = 1.0 + snowH * 0.35; // 볕에서는 알갱이 사이 그늘이 또렷
    col *= 1.0 - 0.27 * sunK;
    col += sunK * alb * grit * (vec3(0.60, 0.55, 0.46) * lam * lam * cav + vec3(0.22, 0.2, 0.17) * spS);
    // 달빛(밤): 구운 밤빛에서 푸른 자리(차양 사이로 든 달빛)는 환하게, 나머지는 은은하게
    float nM = dot(snowN, SNOW_LUNA);
    vec3 lamM = clamp((nM + WR) / (SNOW_LUNA.y + WR), 0.0, 1.9);
    vec3 hM = normalize(V + SNOW_LUNA);
    float lit = smoothstep(0.072, 0.118, lE + snowH * 0.02) * smoothstep(-0.2, 0.15, (snowE.b - snowE.r) / max(lE, 1e-3)); // 밝고 붉지 않은 자리
    lit *= 1.0 - 0.8 * smoothstep(0.5, 0.2, abs(vSnowW.x - 8.87)); // 차양 틈으로 든 달빛 한 줄 — 눈 위에 흰 선을 그은 것처럼 보여 약하게
    float gob = mix(0.78, 1.12, smoothstep(0.3, 0.7, snowWide)) * mix(0.72, 1.45, lit);
    float spM = pow(max(dot(snowN, hM), 0.0), 26.0);
    col += uSnowMoon * cav * (vec3(0.13, 0.17, 0.25) + lamM * mix(vec3(1.0), lamM, 0.8) * gob * vec3(0.85, 0.82, 0.76) + (spM * 1.0 + fre * 0.45) * gob);
    // 가루 반짝임: 화면 점 크기에 맞춘 두 단계를 섞음(멀어져도 · 다가가도 1~2점)
    vec2 q = vSnowW.xz;
    mat2 J = mat2(dFdx(q), dFdy(q));
    float dt = J[0].x * J[1].y - J[1].x * J[0].y;
    float px = sqrt(abs(dt)) + 1e-6;
    float lv = log2(px * 15.0 / 0.01);
    float c0 = 0.01 * exp2(floor(lv));
    vec3 hG = uSnowMoon.b > 0.01 ? hM : hS;
    dt = abs(dt) < 1e-12 ? 1e-12 : dt;
    float gl = ${n?"snowGlint(q, c0, J, dt, snowN, hG)":"mix(snowGlint(q, c0, J, dt, snowN, hG), snowGlint(q, c0 * 2.0, J, dt, snowN, hG), fract(lv))"};
    gl *= 1.0 - smoothstep(9.0, 16.0, length(cameraPosition - vSnowW));
    col += gl * (vec3(1.0, 0.97, 0.92) * (0.10 + 0.9 * sunK) * step(uSnowMoon.b, 0.01) + uSnowMoon * 5.0 * gob);
    outgoingLight = mix(outgoingLight, col, snowK);
    diffuseColor.rgb = mix(diffuseColor.rgb, alb, snowK); // 뒤에 더하는 빛(난롯가 불빛)이 흰 눈에 닿게
  }`)},e.customProgramCacheKey=()=>`${s?s.call(e):""}|snow-${t}-${a}${n?"-l":""}`,e.needsUpdate=!0,e}const De={g_floor:{},g_rest:{},g_rim:{raised:.62},g_bench:{raised:.72},g_cushion:{amt:.75,raised:.56}},P={box:22,top:12.4,size:.045,desk:3200,phone:1600};function ke({mobile:e=!1}={}){const o=e?P.phone:P.desk,t=new Float32Array(o*4);let a=20261225;const n=()=>(a=a*16807%2147483647)/2147483647;for(let d=0;d<o*4;d++)t[d]=n();const r=new u.BufferGeometry;r.setAttribute("position",new u.BufferAttribute(new Float32Array(o*3),3)),r.setAttribute("seed",new u.BufferAttribute(t,4));const s={uT:{value:0},uCam:{value:new u.Vector3},uBox:{value:P.box},uTop:{value:P.top},uScale:{value:600},uSize:{value:P.size},uColor:{value:new u.Color(1,1,1)},uAlpha:{value:.92},uBounds:{value:new u.Vector4(S.x0,S.x1,S.z0,S.z1)}},i=new u.ShaderMaterial({transparent:!0,depthWrite:!1,uniforms:s,vertexShader:`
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
      }`}),f=new u.Points(r,i);f.frustumCulled=!1,f.renderOrder=7,f.name="garden:snowfall";const x=new u.Color(1,1,1),y=new u.Color(.62,.67,.8),m=new u.Vector3,v=new u.Vector2;return f.userData.update=(d,w,M,b=0)=>{if(s.uT.value+=Math.min(d||0,.1),w){w.getWorldPosition(m),s.uCam.value.copy(m);const O=Math.max(S.x0-m.x,m.x-S.x1,S.z0-m.z,m.z-S.z1,0);f.visible=O<P.box*.5,M&&w.isPerspectiveCamera&&(M.getDrawingBufferSize(v),s.uScale.value=v.y/(2*Math.tan(w.fov*Math.PI/360)))}s.uColor.value.copy(x).lerp(y,b)},f}const Z={path:.03,open:.16,ridge:.12,bank:.3,lip:.3,max:.46};function Ne(e,o){if(e<g.NOOK.x1+.6){const t=J(e,o);return t?$(e,o,t):H(e,o)*le(j(e,o))}return H(e,o)}function H(e,o){const t=S;if(e<t.x0||e>t.x1||o<t.z0||o>t.z1)return 0;const a=g.REST,n=(Math.hypot(e-a.x,o-a.z)-a.r-ee)/Z.lip;if(n<=0)return 0;const r=Z,s=X(e,o)+.3*(T(e/1.15-4.4,o/1.15+8.8)-.5)+.14*(T(e/.45+1.2,o/.45-6.6)-.5),i=1-Y(e,o),f=n>=1?1:Math.sqrt(1-(1-n)**2),x=N(.62,1.12,s),y=Math.max(0,Math.min(e-t.x0,t.x1-e,o-t.z0,t.z1-o)),m=r.open+.06*(T(e/1.6+2.2,o/1.6-5.1)-.5)+.025*(T(e/.7-3.3,o/.7+1.9)-.5),v=r.ridge*Math.exp(-(((s-1.42)/.36)**2))*(.55+.9*T(e/.85+7.7,o/.85+.4)),d=r.bank*N(1.45,.12,y)*(.5+1*T(e/2.2-6.1,o/2.2+3.7));return Math.min(r.max,.008+i*(r.path+x*(m-r.path+v+d)))*f}const ee=.06;function V(e,o,t){const a=Math.max(0,(-e*Q.x*.78+.62-o*Q.y*.78)/Math.hypot(e,1,o))/.62;return[Math.min(1.16,Math.max(.5,1+(a-1)*.95)),1-Math.min(.26,Math.max(0,t)*4.2)]}function ze(e,o){if(!fe)return 1;const t=Math.max(0,Math.hypot(e-g.SNOWMAN.x,o-g.SNOWMAN.z)-.46);return 1-.36*Math.exp(-((t/.27)**2))}function te(e,o,t){const a=[];e.updateMatrixWorld(!0);const n=new u.Vector3;e.traverse(s=>{if(!s.isMesh||!s.material||s.material.name!==o||!s.geometry.attributes.uv1)return;const{position:i,uv1:f}=s.geometry.attributes,x=s.geometry.index,y=x?x.count:i.count;for(let m=0;m+2<y;m+=3){const v=[];for(let d=0;d<3;d++){const w=x?x.getX(m+d):m+d;if(n.fromBufferAttribute(i,w).applyMatrix4(s.matrixWorld),Math.abs(n.y-t)>.002)break;v.push(n.x,n.z,f.getX(w),f.getY(w))}v.length===12&&a.push({q:v,a:Math.abs((v[4]-v[0])*(v[9]-v[1])-(v[8]-v[0])*(v[5]-v[1]))/2})}}),a.sort((s,i)=>i.a-s.a);let r=null;for(const s of a.slice(0,16)){const[i,f,x,y,m,v,d,w,M,b,O,G]=s.q,C=(m-i)*(b-f)-(M-i)*(v-f);if(Math.abs(C)<1e-6)continue;const L=(h,A,c)=>{const l=((A-h)*(b-f)-(c-h)*(v-f))/C,p=((c-h)*(m-i)-(A-h)*(M-i))/C;return[l,p,h-l*i-p*f]},W=L(x,d,O),B=L(y,w,G);let U=0;for(const{q:h,a:A}of a)[0,4,8].every(c=>Math.abs(W[0]*h[c]+W[1]*h[c+1]+W[2]-h[c+2])<6e-4&&Math.abs(B[0]*h[c]+B[1]*h[c+1]+B[2]-h[c+3])<6e-4)&&(U+=A);(!r||U>r.area)&&(r={U:W,V:B,area:U})}return r&&((s,i)=>[r.U[0]*s+r.U[1]*i+r.U[2],r.V[0]*s+r.V[1]*i+r.V[2]])}const be=e=>(o,t)=>e(Math.min(15.85,Math.max(-15.85,o)),Math.min(11.85,Math.max(-11.85,t)));function Ae(e=.2,o=()=>[0,0]){const t=S,a=Math.round((t.x1-t.x0)/e),n=Math.round((t.z1-t.z0)/e),r=a+1,s=(t.x1-t.x0)/a,i=(t.z1-t.z0)/n,f=r*(n+1),x=new Float32Array(f);for(let c=0;c<=n;c++)for(let l=0;l<r;l++)x[c*r+l]=Ne(t.x0+l*s,t.z0+c*i);const y=new Float32Array(f*3),m=new Float32Array(f*2),v=new Float32Array(f*2),d=(c,l)=>x[Math.min(n,Math.max(0,l))*r+Math.min(a,Math.max(0,c))],w=g.REST,M=w.r+ee,b=new Uint8Array(f);for(let c=0;c<=n;c++)for(let l=0;l<r;l++){const p=c*r+l;let D=t.x0+l*s,k=t.z0+c*i;const ne=(d(l+1,c)-d(l-1,c))/(2*s),ae=(d(l,c+1)-d(l,c-1))/(2*i),F=2,re=(d(l+F,c)+d(l-F,c)+d(l,c+F)+d(l,c-F))/4;[v[p*2],v[p*2+1]]=V(ne,ae,re-x[p]),v[p*2+1]*=ze(D,k);const R=Math.hypot(D-w.x,k-w.z);let I=x[p];Math.abs(R-M)<Math.max(s,i)*.62&&(D=w.x+(D-w.x)*M/R,k=w.z+(k-w.z)*M/R,I=0,b[p]=1),y[p*3]=D,y[p*3+1]=I,y[p*3+2]=k,[m[p*2],m[p*2+1]]=o(D,k)}const O=g.NOOK,G=c=>x[c]>=0&&C(c)<O.x1+1e-4&&L(c)>O.z0-1e-4&&L(c)<O.z1+1e-4,C=c=>y[c*3],L=c=>y[c*3+2],W=c=>Math.hypot(C(c)-w.x,L(c)-w.z)<M-.001,B=[],U=(c,l,p)=>{W(c)||W(l)||W(p)||G(c)&&G(l)&&G(p)||b[c]&&b[l]&&b[p]||B.push(c,l,p)};for(let c=0;c<n;c++)for(let l=0;l<a;l++){const p=c*r+l;U(p,p+r,p+1),U(p+1,p+r,p+r+1)}const h=ie(),A=(c,l)=>{for(let p=0;p<l.length;p++)c.push(l[p])};A(h.pos,y),A(h.uv1,m),A(h.shade,v);for(let c=0;c<f;c++)h.thin.push(1),h.glow.push(0);return A(h.idx,B),ce(h,{x0:t.x0,st:e,depth:H,shade:V,lm:o,node:(c,l)=>Math.round((l-t.z0)/i)*r+Math.round((c-t.x0)/s),rows:e>.2?11:18}),oe(h)}function oe(e,o=!1){const t=e.thin.length,a=new u.BufferGeometry;if(o){const r=new Float32Array(t*2);for(let s=0;s<t;s++)r[s*2]=e.thin[s],r[s*2+1]=e.glow[s];a.setAttribute("aThin",new u.BufferAttribute(r,2))}const n=new Float32Array(t*2);for(let r=0;r<t;r++)n[r*2]=e.pos[r*3]/3,n[r*2+1]=(e.pos[r*3+2]+3)/3;return a.setAttribute("position",new u.Float32BufferAttribute(e.pos,3)),a.setAttribute("uv",new u.BufferAttribute(n,2)),a.setAttribute("uv1",new u.Float32BufferAttribute(e.uv1,2)),a.setAttribute("aShade",new u.Float32BufferAttribute(e.shade,2)),a.setIndex(e.idx),a.computeVertexNormals(),a}function Te(e){const o=e.clone();return o.name="snow_pit",o.userData={...e.userData},o.onBeforeCompile=(t,a)=>{e.onBeforeCompile.call(e,t,a),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aThin;
varying vec2 vThin;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vThin = aThin;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vThin;
uniform float uMarkGlow;`).replace("float snowThin = 1.0;",`float snowThin = 1.0;
    if (vThin.x < 0.04 && vThin.x + a.z * 0.03 + b.z * 0.022 < 0.0) discard; // 얇은 가장자리는 눈 결을 따라 부슬부슬 끊김`).replace("outgoingLight += diffuseColor.rgb * fireOn(vFireW, fN);",`outgoingLight += diffuseColor.rgb * fireOn(vFireW, fN);
    outgoingLight += diffuseColor.rgb * vec3(1.0, 0.8, 0.68) * uMarkGlow * vThin.y * exp(-13.0 * max(vThin.x, 0.0));`)},o.customProgramCacheKey=()=>`${e.customProgramCacheKey()}|pit`,o.needsUpdate=!0,o}function We(e,o=!1){const t=e.clone();return t.name="snow_blanket",t.userData={dn:!0,snow:!0},t.onBeforeCompile=(a,n)=>{e.onBeforeCompile.call(e,a,n),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aShade;
varying vec2 vShade;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vShade = aShade;`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vShade;`).replace(/float sUp = smoothstep\([^;]*;/,"float sUp = 1.0;").replace("float snowAo = 1.0;","float snowAo = vShade.y > 0.01 ? vShade.y : 1.0;")},t.customProgramCacheKey=()=>`${e.customProgramCacheKey()}|blanket-${o?"m":"d"}`,t.needsUpdate=!0,t}function Pe(e,o=!1){if(!e)return null;let t=null;if(e.traverse(m=>{!t&&m.isMesh&&m.material&&!Array.isArray(m.material)&&m.material.name==="g_floor"&&(t=m.material)}),!t)return null;const a=o?.25:.16,n=te(e,"g_floor",0);if(!n)return null;const r=be(n),s=We(t,o);ue(s,{lamps:!0});const i=(m,v,d)=>{const w=new u.Mesh(m,v);return w.name=d,w.renderOrder=-1,e.add(w),w},f=i(Ae(a,r),s,"snow-blanket"),x=(m,v)=>te(e,m,v),y=se({lm:{1:x("g_pit1",E.ys[1]),2:x("g_pit2",E.ys[2]),3:x("g_pit3",E.ys[3]),mark:x("g_mark",E.markTop)},shade:V,mobile:o});return y.idx.length&&i(oe(y,!0),Te(s),"snow-pit"),f}export{P as SNOWFALL,S as SNOW_BOX,Z as SNOW_DEPTH,De as SNOW_MATS,ve as SNOW_PATHS,_ as SNOW_U,Ke as XMAS,qe as XMAS_LIVE,Ee as XMAS_UNTIL,Pe as addSnowBlanket,ke as createSnowfall,be as inFloor,te as lmPlane,Le as setSnowLight,Ae as snowBlanketGeometry,We as snowBlanketMaterial,Ne as snowDepth,we as snowField,xe as snowMaskData,he as snowMaskTexture,Ue as snowPatch,ze as snowmanShade,Re as xmasOn};
