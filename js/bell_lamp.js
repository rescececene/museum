import*as a from"three";import{BELL_GLSL as $,BELL_U as q}from"./bell_light.js?v=cb3561aafb";const C={w:.37,h:.6,on:1.25,rest:.56},D={uT:{value:0},uDay:{value:0},uOn:{value:C.on}},k=11,G=.1,L=10,N=.045,W=.022,T=C.h-2*W;function H(u){const S=C.w/2,M=u?18:24,A=u?1:2,r=[],d=[],p=[],f=[],y=-G,z=y-C.h,m=t=>.8+.2*(1-Math.abs(2*t-1)**2.3),x=(t,n,e=M)=>{const i=r.length/3;for(let s=0;s<t.length;s++){const h=t[Math.max(0,s-1)],U=t[Math.min(t.length-1,s+1)],F=h[1]-U[1],V=U[0]-h[0],I=Math.hypot(F,V)||1;for(let P=0;P<=e;P++){const B=P/e*2*Math.PI;r.push(t[s][0]*Math.sin(B),t[s][1],t[s][0]*Math.cos(B)),d.push(F/I*Math.sin(B),V/I,F/I*Math.cos(B)),p.push(P/e,t[s][2],n)}}for(let s=0;s<t.length-1;s++)for(let h=0;h<e;h++){const U=i+s*(e+1)+h,F=U+e+1;f.push(U,F,U+1,F,F+1,U+1)}},R=[];for(let t=0;t<=L*A;t++){const n=t/(L*A),e=t%A?(m((t-1)/(L*A))+m((t+1)/(L*A)))/2+.011:m(n);R.push([S*e,y-W-n*T,n])}x(R,0);const o=S*m(0),g=[[o-.012,.006,0],[o+.009,.002,.18],[o+.013,-.024,.8],[o+.002,-.036,1]];u&&g.splice(1,2,[o+.012,-.004,.3]),x(g.map(([t,n,e])=>[t,y+n,e]),1),x(g.map(([t,n,e])=>[t,z-n,e]).reverse(),1);for(const[t,n]of[[y+.005,1],[z-.005,-1]]){const e=r.length/3;r.push(0,t,0),d.push(0,n,0),p.push(0,0,2);for(let i=0;i<=M;i++){const s=i/M*2*Math.PI;r.push((o-.01)*Math.sin(s),t,(o-.01)*Math.cos(s)),d.push(0,n,0),p.push(Math.sin(s),Math.cos(s),2),i&&f.push(e,e+i,e+i+1)}}x([[.004,.022,0],[.022,.008,.3],[.021,-.012,.7],[.0064,-.026,1],[.0062,-.05,1.6]],5,5);{const t=u?6:12,n=r.length/3;for(let e=0;e<=t;e++){const i=e/t*Math.PI;for(const[s,h]of[[-1,0],[0,1],[1,0],[0,-1]]){const U=.05+s*.005;r.push(Math.cos(i)*U,y+.002+Math.sin(i)*U,h*.005),d.push(Math.cos(i)*s,Math.sin(i)*s,h),p.push(e/t,0,6)}}for(let e=0;e<t;e++)for(let i=0;i<4;i++){const s=n+e*4+i,h=n+e*4+(i+1)%4;f.push(s,s+4,h,h,s+4,h+4)}}const w=z+.004,c=.118,v=c*(264/192);for(const t of[1,-1]){const n=r.length/3;for(const[e,i]of[[-1,0],[1,0],[1,1],[-1,1]])r.push(e*c*.3536,w-i*v,e*c*.3536*t),d.push(.7071,0,-.7071*t),p.push((e+1)/2,1-i,3);f.push(n,n+2,n+1,n,n+3,n+2)}const l=w-v+.012;x([[.004,l+.006,1],[.0135,l,.985],[.0145,l-.03,.83],[.0175,l-.05,.74],[.0235,l-.17,0]].slice(u?1:0),4,u?7:10);const b=new a.InstancedBufferGeometry;return b.setAttribute("position",new a.Float32BufferAttribute(r,3)),b.setAttribute("normal",new a.Float32BufferAttribute(d,3)),b.setAttribute("aUv",new a.Float32BufferAttribute(p,3)),b.setIndex(f),b}const _=`attribute vec4 aPos; attribute float aLit; uniform float uT;
float lampR(float k) { return fract(sin(dot(aPos.xz, vec2(12.9898, 78.233)) + k) * 43758.5453); }
mat3 lampM(float lag) { float ph = aPos.x * 1.7 + aPos.z;
  float a = 0.020 * sin(uT * 0.80 + ph - lag) + 0.009 * sin(uT * 1.7 + ph * 2.3 - lag * 1.6) + (lampR(1.0) - 0.5) * 0.045;
  float b = 0.016 * sin(uT * 0.67 + ph * 1.4 - lag) + (lampR(2.0) - 0.5) * 0.045;
  float y = aPos.w + 0.05 * sin(uT * 0.31 + ph * 1.9);
  float ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), cy = cos(y), sy = sin(y);
  return mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy) * mat3(1.0, 0.0, 0.0, 0.0, cb, sb, 0.0, -sb, cb) * mat3(ca, sa, 0.0, -sa, ca, 0.0, 0.0, 0.0, 1.0); }
vec3 lampAt(vec3 p, mat3 m) { p.y -= lampR(3.0) * 0.05 * smoothstep(-0.026, -0.05, p.y); return aPos.xyz + m * p; }
float lampFlick() { float k = clamp(aLit - 1.0, 0.0, 1.0); float ph = aPos.x * 3.1 + aPos.z * 5.3; // 막 켜진 등은 일렁이다가 멎음
  return 1.0 + k * (0.10 * sin(uT * 11.0 + ph) + 0.07 * sin(uT * 17.3 + ph * 1.7)) + 0.012 * sin(uT * 2.1 + ph) + 0.008 * sin(uT * 5.3 + ph * 2.0); }`,j=u=>`${$}
uniform sampler2D uInk, uHanji; uniform float uDay, uOn; varying vec3 vU; varying vec3 vW; varying vec3 vN; varying vec3 vS; varying float vAxZ; flat varying vec2 vCell; flat varying vec4 vR;
float ink(vec2 cell, vec2 q, vec2 dx, vec2 dy) { vec2 k = vec2(1.0 / ${k}.0, 1.0 / ${u}.0); return textureGrad(uInk, cell + clamp(q, 0.008, 0.992) * k, dx * k, dy * k).r; }
void main() {
  vec3 V = normalize(cameraPosition - vW); vec3 N = normalize(vN); float nv = dot(N, V); int part = int(vU.z + 0.5);
  if (nv < 0.0) { N = -N; nv = -nv; }
  float lit = min(vR.x, 1.0) * mix(1.0, 0.55, uDay) + max(0.0, vR.x - 1.0) * 0.42; float on = uOn * lit * vR.y;
  // 둘레 빛: 밤 = 아래에서 올라오는 전시장 조명(따뜻) + 위의 밤하늘 · 낮 = 하늘빛
  vec3 amb = mix(mix(vec3(0.170, 0.122, 0.078), vec3(0.092, 0.088, 0.100), 0.5 + 0.5 * N.y), mix(vec3(0.62, 0.58, 0.52), vec3(0.88, 0.94, 1.04), 0.5 + 0.5 * N.y), uDay);
  amb *= 0.72 + 0.62 * max(0.0, dot(N, normalize(vec3(0.35, 0.42, 0.84))));
  vec3 H = reflect(-V, N); float spec = pow(max(0.0, dot(H, normalize(vec3(0.35, 0.72, 0.60)))), 26.0) + 0.22 * pow(max(0.0, dot(H, normalize(vec3(-0.5, 0.35, -0.7)))), 9.0);
  vec2 dU = dFdx(vU.xy), dV = dFdy(vU.xy), dSx = dFdx(vS.xy), dSy = dFdy(vS.xy);
  float hz = texture2D(uHanji, part == 0 ? vec2(vU.x * 2.0 + vR.z, vU.y + vR.w) : vec2(vU.x * 0.5 + vR.z, vU.y * 0.35 + vR.w)).r - 0.5; // 종이 결(나무 테에서는 길게 늘임)
  vec3 c;
  if (part == 0) {
    float t = vU.y; float d = 1.0 - ink(vCell, vec2(vS.x > 1.25 ? vS.x - 1.5 : vS.x, vS.y), dSx, dSy); d = 1.0 - pow(max(0.0, 1.0 - d), 1.35);
    float wob = sin(vU.x * 12.566 + vR.z * 6.0) * 0.0016 + sin(vU.x * 31.416 + vR.w * 9.0) * 0.0009 + hz * 0.004; float ly = min(abs(t - 0.036 + wob), abs(t - 0.966 - wob)); float lw = 0.0024 + 0.0012 * sin(vU.x * 18.85 + vR.w * 5.0) + hz * 0.002; float la = abs(dU.y) + abs(dV.y);
    d = max(d, (1.0 - smoothstep(lw, lw + 0.0025 + la, ly)) * (0.62 + hz * 1.4) * min(1.0, lw * 2.2 / (la + 0.001))); // 위아래에 붓으로 그은 가는 먹선 한 줄
    // 살: 칸마다 하나 · 멀면 옅어져서 어른거리지 않게
    float x = t * ${L}.0; float fw = abs(dU.y) + abs(dV.y); fw *= ${L}.0; float e = abs(fract(x + 0.5) - 0.5); float far = 1.0 - smoothstep(0.3, 0.8, fw);
    float rib = (1.0 - smoothstep(0.035, 0.075 + fw, e)) * far; float shade = exp(-e * 9.0) * far; d *= 1.0 - rib * 0.20;
    float seam = 1.0 - smoothstep(0.009, 0.013 + (abs(dU.x) + abs(dV.x)) * 2.0, abs(fract(vU.x * 2.0 + 0.5) - 0.5) + hz * 0.012); // 한지 이음매 둘: 두 겹
    hz = hz * 1.25; float th = 1.0 - hz * 1.5 + seam * 0.42 + shade * 0.16; // 두께(1 = 보통)
    float dy = (t - 0.56) * 3.0; float fall = 0.17 + 0.80 * pow(max(1.0, 1.0 + dy * dy * 0.95), -1.5); // 속 전구(가운데보다 조금 아래)에서 종이까지
    vec3 oc = vec3(vS.z, vW.y + (t - 0.56) * ${T.toFixed(3)}, vAxZ) - vW; float miss = length(oc + V * dot(oc, -V)); float hot = exp(-miss * miss * 105.0); // 눈길이 전구에서 비껴간 만큼
    float path = th * (0.62 + 0.38 / max(0.24, nv)); // 비스듬히 볼수록 종이를 길게 지남
    vec3 glow = exp(-vec3(0.20, 0.70, 1.62) * path) * (fall + hot * vec3(0.62, 0.60, 0.50));
    glow *= 1.0 - rib * 0.46; glow *= mix(vec3(1.0), vec3(0.060, 0.036, 0.028), d);
    vec3 paper = mix(vec3(0.93, 0.84, 0.69), vec3(0.92, 0.81, 0.61), vR.w) * (1.0 + hz * 0.34) * (1.0 - rib * 0.13 - shade * 0.05 + seam * 0.03); paper = mix(paper, vec3(0.055, 0.048, 0.045), d * 0.98);
    vec3 back = amb * (1.0 - (fract(x) - 0.5) * 0.16 * far); // 살 사이가 볼록해서 생기는 옅은 명암
    back += vec3(0.95, 0.80, 0.60) * mix(0.020, 0.10, uDay) * (1.0 - rib * 0.5) * (1.0 - 0.5 * t); // 건너편 종이를 지나 스며든 빛
    float ends = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.95, t);
    c = paper * back * (0.70 + 0.30 * ends); if (uBellAt.z > 0.0) c += bellLight(vW, c) * 0.3; c += glow * (0.62 + 0.38 * ends) * on * (1.08 + 0.16 * vR.z);
  } else if (part == 1 || part == 2) {
    // 먹칠한 나무: 결이 비치고 모서리만 살짝 윤남(장식 없음)
    vec3 wood = mix(vec3(0.040, 0.026, 0.018), vec3(0.085, 0.052, 0.032), clamp(0.45 + hz * 2.2, 0.0, 1.0)); c = wood * amb * 1.9 + (spec * 0.16 + pow(1.0 - clamp(nv, 0.0, 1.0), 4.0) * 0.14) * amb;
    if (part == 1) {
      c += wood * vec3(1.0, 0.68, 0.44) * on * 0.9 * smoothstep(0.55, 1.0, vU.y); // 종이 불빛이 테에 걸림
      c *= 1.0 - 0.5 * (1.0 - smoothstep(0.03, 0.06 + abs(dU.y) + abs(dV.y), abs(vU.y - 0.30))); // 가는 홈 한 줄
    } else { // 십자 나무 살 사이로 등 속이 보임
      float r = length(vU.xy); float fr = abs(dU.x) + abs(dV.x) + abs(dU.y) + abs(dV.y); float hole = 1.0 - smoothstep(0.70, 0.71 + fr, r); float bar = 1.0 - smoothstep(0.075, 0.085 + fr, min(abs(vU.x), abs(vU.y)));
      c = mix(c, vec3(0.50, 0.44, 0.34) * amb + vec3(1.0, 0.66, 0.34) * on * (0.34 + 0.52 * exp(-r * r * 6.0)), hole * (1.0 - bar));
    }
  } else if (part == 6) c = vec3(0.16, 0.13, 0.10) * amb * (1.2 + 2.4 * spec);
  else {
    float s = part == 5 ? 0.62 + 0.2 * sin((vU.x * 3.0 + vU.y * 5.0) * 6.2832) : ink(vec2((part == 4 ? ${k-2}.0 : ${k-1}.0) / ${k}.0, 0.0), vU.xy, dU, dV); if (s < 0.2) discard;
    vec3 silk = part == 5 ? vec3(0.26, 0.17, 0.10) : vec3(0.185, 0.040, 0.034); float up = part == 3 ? 0.55 + 0.45 * vU.y : part == 4 ? 0.15 + 0.35 * vU.y : 0.12; // 등에 가까울수록 불빛을 받음
    c = silk * s * s * (amb * 2.0 + vec3(1.0, 0.64, 0.36) * on * 0.42 * up) + pow(max(0.0, 1.0 - abs(nv - 0.72) * 2.4), 2.0) * s * silk * amb * 0.9; // 명주실 윤기
  }
  if (uBellAt.z > 0.0 && part > 0) c += bellLight(vW, c) * 0.6;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function O(u,S,M,A){const r=u.length,d=Math.ceil((r+2)/k),p=H(A);p.instanceCount=r;const f=(c=>()=>(c=c*16807%2147483647)/2147483647)(20270101),y=new Float32Array(r*4),z=new Float32Array(r*2);u.forEach((c,v)=>{y.set([c.p[0],c.p[1]-N,c.p[2],c.face===void 0?c.dir+.7*(f()-.5):c.face+.3*(f()-.5)],v*4),z.set([v%k/k,1-(Math.floor(v/k)+1)/d],v*2)}),p.setAttribute("aPos",new a.InstancedBufferAttribute(y,4)),p.setAttribute("aCell",new a.InstancedBufferAttribute(z,2));const m=new a.InstancedBufferAttribute(new Float32Array(r),1);m.setUsage(a.DynamicDrawUsage),p.setAttribute("aLit",m),S.format=M.format=a.RedFormat;const x=new a.ShaderMaterial({side:a.DoubleSide,uniforms:{uInk:{value:S},uHanji:{value:M},...D,...q},vertexShader:`${_}
attribute vec2 aCell; attribute vec3 aUv; varying vec3 vU; varying vec3 vW; varying vec3 vN; varying vec3 vS; varying float vAxZ; flat varying vec2 vCell; flat varying vec4 vR;
void main() { vU = aUv; mat3 m = lampM(smoothstep(-0.72, -1.0, position.y) * 0.9); vW = lampAt(position, m); vN = m * normal; vec3 ax = lampAt(vec3(0.0, position.y, 0.0), m);
  vS = vec3((aUv.x * 2.0 - 0.5) * 1.5 + 0.5, (0.5 - aUv.y) * ${(T/.536).toFixed(4)} + 0.5, ax.x); vAxZ = ax.z; // 이름은 앞뒤 두 번: 반 바퀴의 가운데 120도에 한 칸
  vCell = aCell; vR = vec4(aLit, lampFlick(), lampR(5.0), lampR(6.0)); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,fragmentShader:j(d)}),R=new a.Mesh(p,x);R.frustumCulled=!1,R.name="bell:lamps";const o=new a.InstancedBufferGeometry;o.setAttribute("position",new a.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),o.setIndex([0,1,2,0,2,3]),o.setAttribute("aPos",p.attributes.aPos),o.setAttribute("aLit",m),o.instanceCount=r;const g=new a.ShaderMaterial({transparent:!0,depthWrite:!1,blending:a.AdditiveBlending,uniforms:{...D},vertexShader:`${_}
uniform float uDay, uOn; varying vec2 q; varying float vA;
void main() { q = position.xy; vec4 v = viewMatrix * vec4(lampAt(vec3(0.0, -0.43, 0.0), lampM(0.0)), 1.0);
  vA = (aLit > 1.0 ? 0.10 + (aLit - 1.0) * 0.36 : 0.10 * aLit) * (1.0 - uDay) * smoothstep(1.4, 4.0, -v.z) * uOn * 1.25 * lampFlick();
  v.xy += q * (vA > 0.002 ? 0.80 + 0.34 * clamp(aLit - 1.0, 0.0, 1.0) : 0.0); gl_Position = projectionMatrix * v; }`,fragmentShader:`varying vec2 q; varying float vA;
void main() { float u = min(1.0, length(q)); float a = 0.5 * pow(max(0.0, 1.0 - u), 2.6) * vA; gl_FragColor = vec4(vec3(1.0, mix(0.58, 0.36, u), mix(0.27, 0.09, u)) * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`}),w=new a.Mesh(o,g);return w.frustumCulled=!1,w.renderOrder=5,w.name="bell:lamp-halo",{lamps:R,halo:w,lit:m}}function Y(u,S,M,A){const r=[],d=[],p=[],f=(o,g)=>new a.Vector3(...S(o,g)),y=new a.Color("#4a3626"),z=(o,g)=>{const w=r.length/3,c=o.attributes.position;for(let v=0;v<c.count;v++){const l=g(v);r.push(c.getX(v),c.getY(v),c.getZ(v)),d.push(y.r*l,y.g*l,y.b*l)}for(const v of o.index.array)p.push(v+w)},m=A?3:5;for(const o of u){const g=f(o,0).distanceTo(f(o,1)),w=M.map(l=>f(o,0).setY(0).distanceTo(new a.Vector3(l.p[0],0,l.p[2]))/f(o,0).setY(0).distanceTo(f(o,1).setY(0))).filter((l,b)=>l<1&&f(o,l).distanceTo(new a.Vector3(...M[b].p))<.02),c=A?96:130,v=new a.CatmullRomCurve3(Array.from({length:c+1},(l,b)=>{const t=f(o,b/c);return t.y-=N*Math.max(0,...w.map(n=>Math.exp(-Math.abs(b/c-n)*g/.16))),t}));z(new a.TubeGeometry(v,c,.0125,m),l=>.7+.21*((Math.floor(l/(m+1))+l%(m+1))%3));for(const[l,b]of[[.003,.036],[.01,.027],[.997,.036],[.99,.027]]){const t=f(o,l);z(new a.SphereGeometry(b,6,4).scale(1,1.15,1).translate(t.x,t.y,t.z),()=>.85)}}const x=new a.BufferGeometry;x.setAttribute("position",new a.Float32BufferAttribute(r,3)),x.setAttribute("color",new a.Float32BufferAttribute(d,3)),x.setIndex(p);const R=new a.Mesh(x,new a.MeshBasicMaterial({vertexColors:!0}));return R.name="bell:wires",R}export{C as LAMP,D as LAMP_U,O as buildLamps,Y as buildWires};
