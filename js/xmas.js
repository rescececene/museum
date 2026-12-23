import*as f from"three";import*as h from"./plan.js?v=9c32fc9228";import{PIT as F,pitLevel as $}from"./pit.js?v=9c32fc9228";import{pitSnow as j,pitSnowShape as se,rimSnow as ie,sink as ce,lipK as le,rimOff as X}from"./snow_pit.js?v=9c32fc9228";import{firePatch as ue}from"./fire_glow.js?v=9c32fc9228";import{XMAS as fe}from"./xmas_on.js?v=9c32fc9228";import{XMAS_UNTIL as Re,XMAS_LIVE as qe,xmasOn as Ke,XMAS as He}from"./xmas_on.js?v=9c32fc9228";const y={x0:-16,x1:16,z0:-12,z1:12,res:8};function R(e,o){let t=e*374761393+o*668265263|0;return t=Math.imul(t^t>>>13,1274126177),((t^t>>>16)>>>0)/4294967296}function k(e,o){const t=Math.floor(e),r=Math.floor(o);let n=e-t,a=o-r;n=n*n*(3-2*n),a=a*a*(3-2*a);const s=R(t,r),l=R(t+1,r),u=R(t,r+1),w=R(t+1,r+1);return s+(l-s)*n+(u-s)*a+(s-l-u+w)*n*a}const W=(e,o,t)=>{const r=Math.min(1,Math.max(0,(t-e)/(o-e)));return r*r*(3-2*r)};function me(e,o,t,r){const n=r[0]-t[0],a=r[1]-t[1],s=Math.max(0,Math.min(1,((e-t[0])*n+(o-t[1])*a)/(n*n+a*a||1)));return Math.hypot(e-t[0]-n*s,o-t[1]-a*s)}const pe=e=>{const o=h.DOORS.find(t=>t.a==="garden"&&t.b===e);return o?[(o.x0+o.x1)/2,(o.z0+o.z1)/2]:null},K=h.SLOTS.find(e=>e.id==="guestbook"),de=(()=>{const e=[h.SPAWN.x,h.SPAWN.z],o=(n,...a)=>{const s=pe(n);return s?[e,...a,s]:null},t=h.REST,r=[];for(let n=0;n<=24;n++)r.push([t.x+2.45*Math.sin(n/24*Math.PI*2),t.z+2.45*Math.cos(n/24*Math.PI*2)]);return[o("room1000"),o("yeonsu",[-6,9.4]),o("ads",[6,9.4]),o("lounge",[-6,9.4]),o("wall",[8.6,3.2]),o("story",[-3.8,1.2],[-6.6,-8.6]),K?[e,[K.x,K.z+1.4]]:null,[e,[t.x-1.4,t.z+2]],r,h.GUIDE?[[-6,9.4],[h.GUIDE.x+.3,h.GUIDE.z-.9]]:null,[[-2.6,2.9],[-5.3,.55],[-7.2,-.75],[-8.35,-1.15]]].filter(Boolean)})();function Y(e,o){let t=1/0;for(const r of de)for(let n=1;n<r.length;n++)t=Math.min(t,me(e,o,r[n-1],r[n]));return t}const ve=h.DOORS.filter(e=>e.a==="garden"||e.b==="garden");function Q(e,o){const t=y;let r=0;for(const n of ve){let a,s;if(n.z0<t.z0)[a,s]=[Math.max(n.x0-e,e-n.x1,0),o-t.z0];else if(n.z1>t.z1)[a,s]=[Math.max(n.x0-e,e-n.x1,0),t.z1-o];else if(n.x1>t.x1)[a,s]=[Math.max(n.z0-o,o-n.z1,0),t.x1-e];else if(n.x0<t.x0)[a,s]=[Math.max(n.z0-o,o-n.z1,0),e-t.x0];else continue;r=Math.max(r,(1-W(.2,.9,a))*(1-W(1.6,2.6,s)))}return r}function xe(e,o){const t=y;if(e<h.NOOK.x1&&$(e,o))return W(.004,.05,j(e,o));const r=Math.max(0,Math.min(e-t.x0,t.x1-e,o-t.z0,t.z1-o));let n=.9+.14*(k(e/5.5+3.1,o/5.5-7.4)-.5)+.08*(k(e/2.1-1.7,o/2.1+4.2)-.5)+.05*(k(e/.9+5.3,o/.9-2.6)-.5);const a=W(3.5,.5,Math.min(e-t.x0,t.x1-e))*W(3.5,.5,Math.min(o-t.z0,t.z1-o));n+=.3*W(2.2,.2,r)+.12*a;const s=h.REST,l=Math.hypot(e-s.x,o-s.z);l<s.r+.6&&(n=Math.max(n,.95-.25*W(1.9,1.2,l)));const u=1-W(.6,1.45,Y(e,o));return n=n+(.62-n)*u,n+=(.45-n)*Q(e,o),Math.min(1,Math.max(0,n))}function we(e=y.res){const o=y,t=(s,l)=>s<h.NOOK.x1&&X(s,l)<.45?.95:xe(s,l),r=Math.round((o.x1-o.x0)*e),n=Math.round((o.z1-o.z0)*e),a=new Uint8Array(r*n);for(let s=0;s<n;s++)for(let l=0;l<r;l++)a[s*r+l]=Math.round(255*t(o.x0+(l+.5)/e,o.z0+(s+.5)/e));return{w:r,h:n,data:a}}let _=null;function he(){if(_)return _;const{w:e,h:o,data:t}=we();return _=new f.DataTexture(t,e,o,f.RedFormat,f.UnsignedByteType),_.magFilter=f.LinearFilter,_.minFilter=f.LinearFilter,_.generateMipmaps=!1,_.wrapS=_.wrapT=f.ClampToEdgeWrapping,_.needsUpdate=!0,_}const C={uSnowMask:{value:null},uSnowTex:{value:null},uSnowBox:{value:new f.Vector4(y.x0,y.z0,1/(y.x1-y.x0),1/(y.z1-y.z0))},uSnowOn:{value:1},uSnowCol:{value:new f.Color(.9,.93,.975)},uSnowMoon:{value:new f.Color(0,0,0)},uSnowNight:{value:0}},Z=new f.Vector2(-.3,.95).normalize(),ge=new f.Color().setRGB(.092,.118,.182);function Le(e){const o=Math.min(1,Math.max(0,e));C.uSnowNight.value=o,C.uSnowMoon.value.copy(ge).multiplyScalar(o)}const Se=()=>typeof window<"u"&&!!window.matchMedia&&(window.matchMedia("(pointer: coarse)").matches||Math.min(screen.width||9999,screen.height||9999)<=820);function ye(e){if(C.uSnowTex.value)return;const o=new f.DataTexture(new Uint8Array([128,128,128,255]),1,1);if(o.needsUpdate=!0,C.uSnowTex.value=o,typeof document>"u")return;const t=new URL("../scene/tex/snow_nh.webp",import.meta.url),r=new URL(import.meta.url).searchParams.get("v");r&&t.searchParams.set("v",r),new f.TextureLoader().load(t.href,n=>{n.flipY=!1,n.colorSpace=f.NoColorSpace,n.wrapS=n.wrapT=f.RepeatWrapping,n.anisotropy=e?2:4,C.uSnowTex.value=n,o.dispose()})}const Me=`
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
`;function Ue(e,o={}){if(e.userData.snow)return e;e.userData.snow=!0;const t=o.amt==null?1:o.amt,r=o.raised||0,n=o.lite==null?Se():!!o.lite;C.uSnowMask.value||(C.uSnowMask.value=he()),ye(n);const a=e.onBeforeCompile,s=e.customProgramCacheKey;return e.onBeforeCompile=(l,u)=>{a&&a.call(e,l,u),Object.assign(l.uniforms,C),l.vertexShader=l.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vSnowW; varying vec3 vSnowN;`).replace("#include <project_vertex>",`#include <project_vertex>
  vSnowW = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vSnowN = mat3(modelMatrix) * normal;`),l.fragmentShader=l.fragmentShader.replace("#include <common>",`#include <common>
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
    float sm = max(textureLod(uSnowMask, (vSnowW.xz - uSnowBox.xy) * uSnowBox.zw, 0.0).r, ${r.toFixed(3)} * smoothstep(0.25, 0.4, vSnowW.y));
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
    float fre = 1.0 - clamp(dot(snowN, V), 0.0, 1.0);
    fre *= fre; fre *= fre;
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
    if (sunK.b > 0.0) { // 볕 드는 점만 셈(그늘 · 밤은 건너뜀 — 휴대폰 부담 줄이기)
      float spS = pow(max(dot(snowN, normalize(V + SNOW_SUN)), 0.0), 22.0) * (0.35 + 0.65 * fre);
      float grit = 1.0 + snowH * 0.35; // 볕에서는 알갱이 사이 그늘이 또렷
      col *= 1.0 - 0.27 * sunK;
      col += sunK * alb * grit * (vec3(0.60, 0.55, 0.46) * lam * lam * cav + vec3(0.22, 0.2, 0.17) * spS);
    }
    // 달빛(밤): 구운 밤빛에서 푸른 자리(차양 사이로 든 달빛)는 환하게, 나머지는 은은하게
    bool moon = uSnowMoon.b > 0.0;
    float gob = 1.0;
    vec3 hG = normalize(V + (moon ? SNOW_LUNA : SNOW_SUN));
    if (moon) {
    vec3 lamM = clamp((dot(snowN, SNOW_LUNA) + WR) / (SNOW_LUNA.y + WR), 0.0, 1.9);
    float lit = smoothstep(0.072, 0.118, lE + snowH * 0.02) * smoothstep(-0.2, 0.15, (snowE.b - snowE.r) / max(lE, 1e-3)); // 밝고 붉지 않은 자리
    lit *= 1.0 - 0.8 * smoothstep(0.5, 0.2, abs(vSnowW.x - 8.87)); // 차양 틈으로 든 달빛 한 줄 — 눈 위에 흰 선을 그은 것처럼 보여 약하게
    gob = mix(0.78, 1.12, smoothstep(0.3, 0.7, snowWide)) * mix(0.72, 1.45, lit);
    float spM = pow(max(dot(snowN, hG), 0.0), 26.0);
    col += uSnowMoon * cav * (vec3(0.13, 0.17, 0.25) + lamM * mix(vec3(1.0), lamM, 0.8) * gob * vec3(0.85, 0.82, 0.76) + (spM * 1.0 + fre * 0.45) * gob);
    }
    // 가루 반짝임: 화면 점 크기에 맞춘 두 단계를 섞음(멀어져도 · 다가가도 1~2점)
    vec2 q = vSnowW.xz;
    mat2 J = mat2(dFdx(q), dFdy(q));
    float dt = J[0].x * J[1].y - J[1].x * J[0].y;
    float px = sqrt(abs(dt)) + 1e-6;
    float gd = length(cameraPosition - vSnowW);
    if (gd < 16.0${n?" && (moon || sunK.b > 0.0)":""}) {
    float lv = log2(px * 15.0 / 0.01);
    float c0 = 0.01 * exp2(floor(lv));
    dt = abs(dt) < 1e-12 ? 1e-12 : dt;
    float gl = ${n?"snowGlint(q, c0, J, dt, snowN, hG)":"mix(snowGlint(q, c0, J, dt, snowN, hG), snowGlint(q, c0 * 2.0, J, dt, snowN, hG), fract(lv))"};
    gl *= 1.0 - smoothstep(9.0, 16.0, gd);
    col += gl * (vec3(1.0, 0.97, 0.92) * (0.10 + 0.9 * sunK) * step(uSnowMoon.b, 0.01) + uSnowMoon * 5.0 * gob);
    }
    // 눈 색은 고른 그대로(푸른 밤눈): 새 색 곡선(scene.js CustomToneMapping — 어두운 곳을 덜 진하게)을 거친 뒤 예전 곡선과 같은 색이 되게 미리 되돌림
    {
      const vec3 LW = vec3(0.2126, 0.7152, 0.0722);
      float mn = max(0.0, min(col.r, min(col.g, col.b)));
      vec3 t = col - (mn < 0.08 ? mn - 6.25 * mn * mn : 0.04); // 예전 곡선이 내던 색
      float lt = max(dot(t, LW), 1e-5);
      float m = min(t.r, min(t.g, t.b));
      float o = 0.0;
      float m2 = m;
      float k = 1.0;
      for (int i = 0; i < 3; i++) {
        o = m2 < 0.08 ? m2 - 6.25 * m2 * m2 : 0.04;
        k = 1.0 / (1.0 - 0.85 * o / (lt + o));
        m2 = max(0.0, lt + o + (m - lt) * k);
      }
      col = max(vec3(0.0), lt + o + (t - lt) * k);
    }
    outgoingLight = mix(outgoingLight, col, snowK);
    diffuseColor.rgb = mix(diffuseColor.rgb, alb, snowK); // 뒤에 더하는 빛(난롯가 불빛)이 흰 눈에 닿게
  }`)},e.customProgramCacheKey=()=>`${s?s.call(e):""}|snow-${t}-${r}${n?"-l":""}`,e.needsUpdate=!0,e}const De={g_floor:{},g_rest:{},g_rim:{raised:.62},g_bench:{raised:.72},g_cushion:{amt:.75,raised:.56}},P={box:22,top:12.4,size:.045,desk:3200,phone:1600};function Ge({mobile:e=!1}={}){const o=e?P.phone:P.desk,t=new Float32Array(o*4);let r=20261225;const n=()=>(r=r*16807%2147483647)/2147483647;for(let m=0;m<o*4;m++)t[m]=n();const a=new f.BufferGeometry;a.setAttribute("position",new f.BufferAttribute(new Float32Array(o*3),3)),a.setAttribute("seed",new f.BufferAttribute(t,4));const s={uT:{value:0},uCam:{value:new f.Vector3},uBox:{value:P.box},uTop:{value:P.top},uScale:{value:600},uSize:{value:P.size},uColor:{value:new f.Color(1,1,1)},uAlpha:{value:.92},uBounds:{value:new f.Vector4(y.x0,y.x1,y.z0,y.z1)}},l=new f.ShaderMaterial({transparent:!0,depthWrite:!1,uniforms:s,vertexShader:`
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
      }`}),u=new f.Points(a,l);u.frustumCulled=!1,u.renderOrder=7,u.name="garden:snowfall";const w=new f.Color(1,1,1),g=new f.Color(.62,.67,.8),d=new f.Vector3,c=new f.Vector2;return u.userData.update=(m,v,M,z=0)=>{if(s.uT.value+=Math.min(m||0,.1),v){v.getWorldPosition(d),s.uCam.value.copy(d);const b=Math.max(y.x0-d.x,d.x-y.x1,y.z0-d.z,d.z-y.z1,0);u.visible=b<P.box*.5,M&&v.isPerspectiveCamera&&(M.getDrawingBufferSize(c),s.uScale.value=c.y/(2*Math.tan(v.fov*Math.PI/360)))}s.uColor.value.copy(w).lerp(g,z)},u}const ee={path:.03,open:.16,ridge:.12,bank:.3,lip:.3,max:.46};function ze(e,o){if(e<h.NOOK.x1+.6){const t=$(e,o);return t?j(e,o,t):H(e,o)*le(X(e,o))}return H(e,o)}function H(e,o){const t=y;if(e<t.x0||e>t.x1||o<t.z0||o>t.z1)return 0;const r=h.REST,n=(Math.hypot(e-r.x,o-r.z)-r.r-V)/ee.lip;if(n<=0)return 0;const a=ee,s=Y(e,o)+.3*(k(e/1.15-4.4,o/1.15+8.8)-.5)+.14*(k(e/.45+1.2,o/.45-6.6)-.5),l=1-Q(e,o),u=n>=1?1:Math.sqrt(1-(1-n)**2),w=W(.62,1.12,s),g=Math.max(0,Math.min(e-t.x0,t.x1-e,o-t.z0,t.z1-o)),d=a.open+.06*(k(e/1.6+2.2,o/1.6-5.1)-.5)+.025*(k(e/.7-3.3,o/.7+1.9)-.5),c=a.ridge*Math.exp(-(((s-1.42)/.36)**2))*(.55+.9*k(e/.85+7.7,o/.85+.4)),m=a.bank*W(1.45,.12,g)*(.5+1*k(e/2.2-6.1,o/2.2+3.7));return Math.min(a.max,.008+l*(a.path+w*(d-a.path+c+m)))*u}const V=.06;function I(e,o,t){const r=Math.max(0,(-e*Z.x*.78+.62-o*Z.y*.78)/Math.hypot(e,1,o))/.62;return[Math.min(1.16,Math.max(.5,1+(r-1)*.95)),1-Math.min(.26,Math.max(0,t)*4.2)]}function Ne(e,o){if(!fe)return 1;const t=Math.max(0,Math.hypot(e-h.SNOWMAN.x,o-h.SNOWMAN.z)-.46);return 1-.36*Math.exp(-((t/.27)**2))}function te(e,o,t){const r=[];e.updateMatrixWorld(!0);const n=new f.Vector3;e.traverse(s=>{if(!s.isMesh||!s.material||s.material.name!==o||!s.geometry.attributes.uv1)return;const{position:l,uv1:u}=s.geometry.attributes,w=s.geometry.index,g=w?w.count:l.count;for(let d=0;d+2<g;d+=3){const c=[];for(let m=0;m<3;m++){const v=w?w.getX(d+m):d+m;if(n.fromBufferAttribute(l,v).applyMatrix4(s.matrixWorld),Math.abs(n.y-t)>.002)break;c.push(n.x,n.z,u.getX(v),u.getY(v))}c.length===12&&r.push({q:c,a:Math.abs((c[4]-c[0])*(c[9]-c[1])-(c[8]-c[0])*(c[5]-c[1]))/2})}}),r.sort((s,l)=>l.a-s.a);let a=null;for(const s of r.slice(0,16)){const[l,u,w,g,d,c,m,v,M,z,b,T]=s.q,N=(d-l)*(z-u)-(M-l)*(c-u);if(Math.abs(N)<1e-6)continue;const O=(S,B,i)=>{const p=((B-S)*(z-u)-(i-S)*(c-u))/N,x=((i-S)*(d-l)-(B-S)*(M-l))/N;return[p,x,S-p*l-x*u]},A=O(w,m,b),L=O(g,v,T);let U=0;for(const{q:S,a:B}of r)[0,4,8].every(i=>Math.abs(A[0]*S[i]+A[1]*S[i+1]+A[2]-S[i+2])<6e-4&&Math.abs(L[0]*S[i]+L[1]*S[i+1]+L[2]-S[i+3])<6e-4)&&(U+=B);(!a||U>a.area)&&(a={U:A,V:L,area:U})}return a&&((s,l)=>[a.U[0]*s+a.U[1]*l+a.U[2],a.V[0]*s+a.V[1]*l+a.V[2]])}const be=e=>(o,t)=>e(Math.min(15.85,Math.max(-15.85,o)),Math.min(11.85,Math.max(-11.85,t)));function Ae(e=.2,o=()=>[0,0]){const t=y,r=Math.round((t.x1-t.x0)/e),n=Math.round((t.z1-t.z0)/e),a=r+1,s=(t.x1-t.x0)/r,l=(t.z1-t.z0)/n,u=a*(n+1),w=new Float32Array(u);for(let i=0;i<=n;i++)for(let p=0;p<a;p++)w[i*a+p]=ze(t.x0+p*s,t.z0+i*l);const g=new Float32Array(u*3),d=new Float32Array(u*2),c=new Float32Array(u*2),m=(i,p)=>w[Math.min(n,Math.max(0,p))*a+Math.min(r,Math.max(0,i))],v=h.REST,M=v.r+V,z=new Uint8Array(u);for(let i=0;i<=n;i++)for(let p=0;p<a;p++){const x=i*a+p;let D=t.x0+p*s,G=t.z0+i*l;const ne=(m(p+1,i)-m(p-1,i))/(2*s),re=(m(p,i+1)-m(p,i-1))/(2*l),E=2,ae=(m(p+E,i)+m(p-E,i)+m(p,i+E)+m(p,i-E))/4;[c[x*2],c[x*2+1]]=I(ne,re,ae-w[x]),c[x*2+1]*=Ne(D,G);const q=Math.hypot(D-v.x,G-v.z);let J=w[x];Math.abs(q-M)<Math.max(s,l)*.62&&(D=v.x+(D-v.x)*M/q,G=v.z+(G-v.z)*M/q,J=0,z[x]=1),g[x*3]=D,g[x*3+1]=J,g[x*3+2]=G,[d[x*2],d[x*2+1]]=o(D,G)}const b=h.NOOK,T=i=>w[i]>=0&&N(i)<b.x1+1e-4&&O(i)>b.z0-1e-4&&O(i)<b.z1+1e-4,N=i=>g[i*3],O=i=>g[i*3+2],A=i=>Math.hypot(N(i)-v.x,O(i)-v.z)<M-.001,L=[],U=(i,p,x)=>{A(i)||A(p)||A(x)||T(i)&&T(p)&&T(x)||z[i]&&z[p]&&z[x]||L.push(i,p,x)};for(let i=0;i<n;i++)for(let p=0;p<r;p++){const x=i*a+p;U(x,x+a,x+1),U(x+1,x+a,x+a+1)}const S=ce(),B=(i,p)=>{for(let x=0;x<p.length;x++)i.push(p[x])};B(S.pos,g),B(S.uv1,d),B(S.shade,c);for(let i=0;i<u;i++)S.thin.push(1),S.glow.push(0);return B(S.idx,L),ie(S,{x0:t.x0,st:e,depth:H,shade:I,lm:o,node:(i,p)=>Math.round((p-t.z0)/l)*a+Math.round((i-t.x0)/s),rows:e>.2?11:18}),oe(S)}function oe(e,o=!1){const t=e.thin.length,r=new f.BufferGeometry;if(o){const a=new Float32Array(t*2);for(let s=0;s<t;s++)a[s*2]=e.thin[s],a[s*2+1]=e.glow[s];r.setAttribute("aThin",new f.BufferAttribute(a,2))}const n=new Float32Array(t*2);for(let a=0;a<t;a++)n[a*2]=e.pos[a*3]/3,n[a*2+1]=(e.pos[a*3+2]+3)/3;return r.setAttribute("position",new f.Float32BufferAttribute(e.pos,3)),r.setAttribute("uv",new f.BufferAttribute(n,2)),r.setAttribute("uv1",new f.Float32BufferAttribute(e.uv1,2)),r.setAttribute("aShade",new f.Float32BufferAttribute(e.shade,2)),r.setIndex(e.idx),r.computeVertexNormals(),r}function Te(e){const o=e.clone();return o.name="snow_pit",o.userData={...e.userData},o.onBeforeCompile=(t,r)=>{e.onBeforeCompile.call(e,t,r),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aThin;
varying vec2 vThin;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vThin = aThin;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vThin;
uniform float uMarkGlow;`).replace("float snowThin = 1.0;",`float snowThin = 1.0;
    if (vThin.x < 0.04 && vThin.x + a.z * 0.03 + b.z * 0.022 < 0.0) discard; // 얇은 가장자리는 눈 결을 따라 부슬부슬 끊김`).replace("outgoingLight += diffuseColor.rgb * fireOn(vFireW, fN);",`outgoingLight += diffuseColor.rgb * fireOn(vFireW, fN);
    outgoingLight += diffuseColor.rgb * vec3(1.0, 0.8, 0.68) * uMarkGlow * vThin.y * exp(-13.0 * max(vThin.x, 0.0));`)},o.customProgramCacheKey=()=>`${e.customProgramCacheKey()}|pit`,o.needsUpdate=!0,o}function We(e,o=!1){const t=e.clone();return t.name="snow_blanket",t.userData={dn:!0,snow:!0},t.onBeforeCompile=(r,n)=>{e.onBeforeCompile.call(e,r,n),r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aShade;
varying vec2 vShade;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vShade = aShade;`),r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vShade;`).replace(/float sUp = smoothstep\([^;]*;/,"float sUp = 1.0;").replace("float snowAo = 1.0;","float snowAo = vShade.y > 0.01 ? vShade.y : 1.0;")},t.customProgramCacheKey=()=>`${e.customProgramCacheKey()}|blanket-${o?"m":"d"}`,t.needsUpdate=!0,t}function _e(e,o,t){const r=y,n=new f.Vector3,a=[];e.traverse(c=>{c.isMesh&&c.material&&c.material.name==="g_floor"&&a.push(c)});let s=null;for(const c of a){const m=c.geometry,v=m.attributes.position,M=N=>(n.fromBufferAttribute(v,N).applyMatrix4(c.matrixWorld),Math.abs(n.y)<.002&&n.x>r.x0-.001&&n.x<r.x1+.001&&n.z>r.z0-.001&&n.z<r.z1+.001),z=m.index?m.index.count:v.count,b=[];for(let N=0;N+2<z;N+=3){const O=[0,1,2].map(A=>m.index?m.index.getX(N+A):N+A);O.every(M)||b.push(...O)}if(b.length>=z)continue;const T=new f.BufferGeometry;for(const N of Object.keys(m.attributes))T.setAttribute(N,m.attributes[N]);T.setIndex(b),T.computeBoundingSphere(),c.geometry=T,s=c.material}if(!s)return;const l=96,u={position:[],normal:[],uv:[],uv1:[]},w=[];for(let c=0;c<=l;c++)for(const m of[h.REST.r-.08,h.REST.r+V+t*2.2]){const v=c/l*Math.PI*2,M=h.REST.x+Math.cos(v)*m,z=h.REST.z+Math.sin(v)*m;u.position.push(M,0,z),u.normal.push(0,1,0),u.uv.push(M/3,(z+3)/3),u.uv1.push(...o(M,z))}for(let c=0;c<l;c++)w.push(c*2,c*2+2,c*2+1,c*2+1,c*2+2,c*2+3);const g=new f.BufferGeometry;for(const c of Object.keys(u))g.setAttribute(c,new f.Float32BufferAttribute(u[c],c==="position"||c==="normal"?3:2));g.setIndex(w);const d=new f.Mesh(g,s);d.name="rest-edge",e.add(d)}function Pe(e,o=!1){if(!e)return null;let t=null;if(e.traverse(d=>{!t&&d.isMesh&&d.material&&!Array.isArray(d.material)&&d.material.name==="g_floor"&&(t=d.material)}),!t)return null;const r=o?.25:.16,n=te(e,"g_floor",0);if(!n)return null;const a=be(n),s=We(t,o);ue(s,{lamps:!0});const l=(d,c,m)=>{const v=new f.Mesh(d,c);return v.name=m,v.renderOrder=-1,e.add(v),v},u=l(Ae(r,a),s,"snow-blanket"),w=(d,c)=>te(e,d,c),g=se({lm:{1:w("g_pit1",F.ys[1]),2:w("g_pit2",F.ys[2]),3:w("g_pit3",F.ys[3]),mark:w("g_mark",F.markTop)},shade:I,mobile:o});return g.idx.length&&l(oe(g,!0),Te(s),"snow-pit"),u.userData.lm=a,_e(e,a,r),u}export{P as SNOWFALL,y as SNOW_BOX,ee as SNOW_DEPTH,De as SNOW_MATS,de as SNOW_PATHS,C as SNOW_U,He as XMAS,qe as XMAS_LIVE,Re as XMAS_UNTIL,Pe as addSnowBlanket,Ge as createSnowfall,be as inFloor,te as lmPlane,Le as setSnowLight,Ae as snowBlanketGeometry,We as snowBlanketMaterial,ze as snowDepth,xe as snowField,we as snowMaskData,he as snowMaskTexture,Ue as snowPatch,Ne as snowmanShade,Ke as xmasOn};
