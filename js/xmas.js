import*as u from"three";import*as c from"./plan.js?v=8703dc31f7";const L=Date.parse("2027-01-01T00:00:00+09:00"),A=!0;function O(o=Date.now(),t=typeof location<"u"?location.search:"",e=A){const s=new URLSearchParams(t).get("xmas");return s==="1"?!0:s==="0"?!1:e&&o<L}const I=O(),i={x0:-16,x1:16,z0:-12,z1:12,res:8};function M(o,t){let e=o*374761393+t*668265263|0;return e=Math.imul(e^e>>>13,1274126177),((e^e>>>16)>>>0)/4294967296}function y(o,t){const e=Math.floor(o),s=Math.floor(t);let n=o-e,r=t-s;n=n*n*(3-2*n),r=r*r*(3-2*r);const a=M(e,s),f=M(e+1,s),l=M(e,s+1),w=M(e+1,s+1);return a+(f-a)*n+(l-a)*r+(a-f-l+w)*n*r}const d=(o,t,e)=>{const s=Math.min(1,Math.max(0,(e-o)/(t-o)));return s*s*(3-2*s)};function b(o,t,e,s){const n=s[0]-e[0],r=s[1]-e[1],a=Math.max(0,Math.min(1,((o-e[0])*n+(t-e[1])*r)/(n*n+r*r||1)));return Math.hypot(o-e[0]-n*a,t-e[1]-r*a)}const D=o=>{const t=c.DOORS.find(e=>e.a==="garden"&&e.b===o);return t?[(t.x0+t.x1)/2,(t.z0+t.z1)/2]:null},C=c.SLOTS.find(o=>o.id==="guestbook"),W=(()=>{const o=[c.SPAWN.x,c.SPAWN.z],t=(n,...r)=>{const a=D(n);return a?[o,...r,a]:null},e=c.REST,s=[];for(let n=0;n<=24;n++)s.push([e.x+2.45*Math.sin(n/24*Math.PI*2),e.z+2.45*Math.cos(n/24*Math.PI*2)]);return[t("room1000"),t("yeonsu",[-6,9.4]),t("ads",[6,9.4]),t("lounge",[-6,9.4]),t("wall",[8.6,3.2]),t("story",[-3.8,1.2],[-6.6,-8.6]),C?[o,[C.x,C.z+1.4]]:null,[o,[e.x-1.4,e.z+2]],s,c.GUIDE?[[-6,9.4],[c.GUIDE.x+.3,c.GUIDE.z-.9]]:null].filter(Boolean)})();function P(o,t){let e=1/0;for(const s of W)for(let n=1;n<s.length;n++)e=Math.min(e,b(o,t,s[n-1],s[n]));return e}const k=c.DOORS.filter(o=>o.a==="garden"||o.b==="garden");function N(o,t){const e=i;let s=0;for(const n of k){let r,a;if(n.z0<e.z0)[r,a]=[Math.max(n.x0-o,o-n.x1,0),t-e.z0];else if(n.z1>e.z1)[r,a]=[Math.max(n.x0-o,o-n.x1,0),e.z1-t];else if(n.x1>e.x1)[r,a]=[Math.max(n.z0-t,t-n.z1,0),e.x1-o];else if(n.x0<e.x0)[r,a]=[Math.max(n.z0-t,t-n.z1,0),o-e.x0];else continue;s=Math.max(s,(1-d(.2,.9,r))*(1-d(1.6,2.6,a)))}return s}function U(o,t){const e=i,s=Math.max(0,Math.min(o-e.x0,e.x1-o,t-e.z0,e.z1-t));let n=.9+.14*(y(o/5.5+3.1,t/5.5-7.4)-.5)+.08*(y(o/2.1-1.7,t/2.1+4.2)-.5)+.05*(y(o/.9+5.3,t/.9-2.6)-.5);const r=d(3.5,.5,Math.min(o-e.x0,e.x1-o))*d(3.5,.5,Math.min(t-e.z0,e.z1-t));n+=.3*d(2.2,.2,s)+.12*r;const a=c.STEPS;if(o>=a.x0&&o<=a.x1&&t>=a.z0&&t<=a.z1){const h=(a.x1-a.x0)/a.n,p=Math.min(a.n,Math.floor((a.x1-o)/h)+1),S=a.x1-h*p,x=Math.min(1,Math.max(0,(o-S)/h));n=Math.max(n,1-.2*x)}const f=c.REST,l=Math.hypot(o-f.x,t-f.z);l<f.r+.6&&(n=Math.max(n,.95-.25*d(1.9,1.2,l)));const w=1-d(.6,1.45,P(o,t));return n=n+(.62-n)*w,n+=(.3-n)*N(o,t),Math.min(1,Math.max(0,n))}function F(o=i.res){const t=i,e=Math.round((t.x1-t.x0)*o),s=Math.round((t.z1-t.z0)*o),n=new Uint8Array(e*s);for(let r=0;r<s;r++)for(let a=0;a<e;a++)n[r*e+a]=Math.round(255*U(t.x0+(a+.5)/o,t.z0+(r+.5)/o));return{w:e,h:s,data:n}}let m=null;function E(){if(m)return m;const{w:o,h:t,data:e}=F();return m=new u.DataTexture(e,o,t,u.RedFormat,u.UnsignedByteType),m.magFilter=u.LinearFilter,m.minFilter=u.LinearFilter,m.generateMipmaps=!1,m.wrapS=m.wrapT=u.ClampToEdgeWrapping,m.needsUpdate=!0,m}const z={uSnowMask:{value:null},uSnowBox:{value:new u.Vector4(i.x0,i.z0,1/(i.x1-i.x0),1/(i.z1-i.z0))},uSnowOn:{value:1},uSnowCol:{value:new u.Color(.86,.9,.97)},uSnowSun:{value:new u.Vector2(-.3,.95).normalize()}},R=new u.Vector2(-.3,.95).normalize();function V(o){z.uSnowSun.value.copy(R).multiplyScalar(1-Math.min(1,Math.max(0,o)))}const H=`
float snowHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float snowNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = snowHash(i); float b = snowHash(i + vec2(1.0, 0.0)); float c = snowHash(i + vec2(0.0, 1.0)); float d = snowHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}`;function K(o,t={}){if(o.userData.snow)return o;o.userData.snow=!0;const e=t.amt==null?1:t.amt,s=t.raised||0;z.uSnowMask.value||(z.uSnowMask.value=E());const n=o.onBeforeCompile,r=o.customProgramCacheKey;return o.onBeforeCompile=(a,f)=>{n&&n.call(o,a,f),Object.assign(a.uniforms,z),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vSnowW;`).replace("#include <project_vertex>",`#include <project_vertex>
  vSnowW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
uniform sampler2D uSnowMask; uniform vec4 uSnowBox; uniform float uSnowOn; uniform vec3 uSnowCol; uniform vec2 uSnowSun;
varying vec3 vSnowW;
${H}`).replace("#include <color_fragment>",`#include <color_fragment>
  float snowK = 0.0;
  {
    vec3 sdx = dFdx(vSnowW); vec3 sdy = dFdy(vSnowW);
    float sUp = smoothstep(0.86, 0.97, abs(normalize(cross(sdx, sdy)).y)); // 윗면만(벽 · 단 옆면은 안 쌓임)
    vec2 suv = (vSnowW.xz - uSnowBox.xy) * uSnowBox.zw;
    float sm0 = textureLod(uSnowMask, suv, 0.0).r;
    float sm = max(sm0, ${s.toFixed(3)} * smoothstep(0.25, 0.4, vSnowW.y));
    float sc = sm + (snowNoise(vSnowW.xz * 1.7) - 0.5) * 0.17 + (snowNoise(vSnowW.xz * 6.1 + 11.0) - 0.5) * 0.09;
    sc += (snowNoise(vSnowW.xz * 15.0 + 3.7) - 0.5) * 0.16 * (1.0 - smoothstep(0.45, 0.7, sm)); // 다져진 길: 발자국 같은 잔 얼룩
    float cov = smoothstep(0.27, 0.6, sc) * sUp * uSnowOn * ${e.toFixed(3)};
    float wet = (1.0 - smoothstep(0.27, 0.6, sc)) * sUp * uSnowOn; // 안 덮인 돌: 젖어서 조금 짙음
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
  }`)},o.customProgramCacheKey=()=>`${r?r.call(o):""}|snow-${e}-${s}`,o.needsUpdate=!0,o}const G={g_floor:{},g_step:{raised:.62},g_rest:{},g_rim:{raised:.62},g_bench:{raised:.72},g_cushion:{amt:.75,raised:.56}},v={box:22,top:12.4,size:.045,desk:3200,phone:1600};function $({mobile:o=!1}={}){const t=o?v.phone:v.desk,e=new Float32Array(t*4);let s=20261225;const n=()=>(s=s*16807%2147483647)/2147483647;for(let x=0;x<t*4;x++)e[x]=n();const r=new u.BufferGeometry;r.setAttribute("position",new u.BufferAttribute(new Float32Array(t*3),3)),r.setAttribute("seed",new u.BufferAttribute(e,4));const a={uT:{value:0},uCam:{value:new u.Vector3},uBox:{value:v.box},uTop:{value:v.top},uScale:{value:600},uSize:{value:v.size},uColor:{value:new u.Color(1,1,1)},uAlpha:{value:.92},uBounds:{value:new u.Vector4(i.x0,i.x1,i.z0,i.z1)}},f=new u.ShaderMaterial({transparent:!0,depthWrite:!1,uniforms:a,vertexShader:`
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
      }`}),l=new u.Points(r,f);l.frustumCulled=!1,l.renderOrder=7,l.name="garden:snowfall";const w=new u.Color(1,1,1),h=new u.Color(.62,.67,.8),p=new u.Vector3,S=new u.Vector2;return l.userData.update=(x,g,B,T=0)=>{if(a.uT.value+=Math.min(x||0,.1),g){g.getWorldPosition(p),a.uCam.value.copy(p);const _=Math.max(i.x0-p.x,p.x-i.x1,i.z0-p.z,p.z-i.z1,0);l.visible=_<v.box*.5,B&&g.isPerspectiveCamera&&(B.getDrawingBufferSize(S),a.uScale.value=S.y/(2*Math.tan(g.fov*Math.PI/360)))}a.uColor.value.copy(w).lerp(h,T)},l}export{v as SNOWFALL,i as SNOW_BOX,G as SNOW_MATS,W as SNOW_PATHS,z as SNOW_U,I as XMAS,A as XMAS_LIVE,L as XMAS_UNTIL,$ as createSnowfall,V as setSnowLight,U as snowField,F as snowMaskData,E as snowMaskTexture,K as snowPatch,O as xmasOn};
