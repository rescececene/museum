import*as f from"three";const K=typeof location<"u"?new URLSearchParams(location.search):new URLSearchParams,$=K.get("env")!=="0",s=(o,t,a,n,c,m,v,h)=>({x0:o,x1:t,z0:a,z1:n,h:c,x:m,y:v,z:h,r:0}),p={story:[s(-23.9,-12.1,-35.9,-14.1,6.5,-18,1.7,-24),s(-11.9,-.1,-35.9,-14.1,6.5,-6,1.7,-26),s(.1,11.9,-35.9,-14.1,6.5,6,1.7,-24),s(12.1,23.9,-35.9,-14.1,6.5,18,1.7,-26)],wall:[s(18.1,35.9,-11.9,11.9,12,26,3.6,0)],room1000:[{x0:-9.9,x1:9.9,z0:16.1,z1:35.9,h:9,x:0,y:2.7,z:24.4,r:9.86,cx:0,cz:26}],yeonsu:[s(-43.4,-11.1,16.1,23.9,5.6,-27,1.7,20),s(-43.4,-11.1,24.1,31.9,5.6,-27,1.7,28)],ads:[s(11.1,34.9,16.1,33.9,5.6,23,1.7,24.5)],stage:[s(38.1,63.9,-13.9,13.9,7,51,2,0)]},E=new f.CubeTexture,g=new Map;function y(o){return g.has(o)||g.set(o,{uEnv:{value:E},uEnvK:{value:0},uBox0:{value:new f.Vector3},uBox1:{value:new f.Vector3},uProbe:{value:new f.Vector3},uCyl:{value:new f.Vector4(0,0,0,0)}}),g.get(o)}const P=`
uniform samplerCube uEnv; uniform float uEnvK; uniform vec3 uBox0; uniform vec3 uBox1; uniform vec3 uProbe;
vec3 hallReflect(vec3 w, vec3 R, float lod) {
  vec3 far = max((uBox1 - w) / R, (uBox0 - w) / R);
  return textureLod(uEnv, w + R * min(min(far.x, far.y), far.z) - uProbe, lod).rgb * uEnvK;
}`,r=o=>Number(o).toFixed(4);function L(o,t,a,{mobile:n=!1,relief:c=null}={}){const m=y(a),v=$&&p[a]&&t.gloss||0,h=c?t.rel??.6:0,x=[a,t.uv0?1:0,t.turn?1:0,r(t.size||1),r(h),r(t.mac??0),r(v),r(t.f0??.04),r(t.rough??.4),r(t.rk??0),r(t.wet??0),n?1:0,c?1:0].join("|");return o.userData.hall=a,o.onBeforeCompile=u=>{Object.assign(u.uniforms,m),c&&(u.uniforms.uRel={value:c}),u.vertexShader=u.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vHw;`).replace("#include <project_vertex>",`#include <project_vertex>
  vHw = (modelMatrix * vec4(transformed, 1.0)).xyz;`);let w=u.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vHw;
${c?"uniform sampler2D uRel;":""}
${v>0?"uniform samplerCube uEnv; uniform float uEnvK; uniform vec3 uBox0; uniform vec3 uBox1; uniform vec3 uProbe; uniform vec4 uCyl;":""}
${t.wet?`float hH(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float hNo(vec2 p) { vec2 i = floor(p), q = fract(p); q = q * q * (3.0 - 2.0 * q); return mix(mix(hH(i), hH(i + vec2(1, 0)), q.x), mix(hH(i + vec2(0, 1)), hH(i + vec2(1, 1)), q.x), q.y); }`:""}`).replace("#include <map_fragment>",`
  vec3 hN = normalize(cross(dFdx(vHw), dFdy(vHw)));
  if (dot(hN, cameraPosition - vHw) < 0.0) hN = -hN;
  vec3 hA = abs(hN);
  vec2 hP = ${t.uv0?`vMapUv * ${r(t.uvk||1)}`:`(hA.y > 0.6 ? ${t.turn?"vHw.zx":"vHw.xz"} : hA.x > hA.z ? vec2(vHw.z, vHw.y) : vec2(vHw.x, vHw.y)) * ${r(1/(t.size||1))}`};
  vec3 hC = texture2D(map, hP).rgb;
  ${t.mac?`{ // 큰 얼룩: 같은 그림을 아주 크게 한 번 더 — 되풀이가 안 보이게
    float mc = texture2D(map, hP * 0.173 + vec2(0.31, 0.57)).g;
    float mm = textureLod(map, vec2(0.5), 9.0).g;
    hC *= 1.0 + (mc / max(mm, 0.02) - 1.0) * ${r(t.mac)};
  }`:""}
  ${c?`vec3 hD = texture2D(uRel, hP).xyz;
  vec2 hS = (hD.xy - 0.5) * 2.0 * ${r(h)};
  float hRg = hD.z;
  hC *= hA.y > 0.6 ? clamp(1.0 + (hS.x + hS.y) * 0.35, 0.55, 1.45) : clamp(1.0 + hS.y * 1.15 + hS.x * 0.3, 0.35, 1.75); // 벽 등은 위에서 — 위를 보는 결이 밝음`:"vec2 hS = vec2(0.0); float hRg = 0.5;"}
  diffuseColor.rgb *= hC;`);if(v>0){const d=n?1:3;w=w.replace("#include <opaque_fragment>",`
  if (uEnvK > 0.001) {
    vec3 hV = normalize(vHw - cameraPosition);
    vec3 hM = normalize(hA.y > 0.6 ? vec3(hS.x * 0.5, sign(hN.y), hS.y * 0.5) : hN + vec3(0.0, hS.y * 0.4, 0.0));
    float rgh = clamp(${r(t.rough??.4)} + (hRg - 0.5) * ${r(t.rk??0)}, 0.02, 1.0);
    float wetK = 0.0;
    ${t.wet?`{ // 비 갠 길: 넓게 젖어 반질한 자리(가장자리는 알갱이를 따라 천천히 마름) + 그 안 낮은 곳에 얇게 고인 물(거울)
      float w = hNo(vHw.xz * 0.33 + 3.7) * 0.6 + hNo(vHw.xz * 0.95 + 9.1) * 0.26 + hNo(vHw.xz * 3.1) * 0.09 + (hRg - 0.5) * 0.12;
      float damp = smoothstep(0.34, 0.6, w) * ${r(t.wet)};
      wetK = smoothstep(0.56, 0.68, w) * ${r(t.wet)};
      rgh = mix(mix(rgh, 0.36, damp), 0.06, wetK);
      hM = normalize(mix(hM, vec3(0.0, 1.0, 0.0), wetK * 0.95));
      outgoingLight *= 1.0 - 0.16 * damp - 0.1 * wetK;
    }`:""}
    vec3 R0 = reflect(hV, hM);
    float nv = clamp(dot(-hV, hN), 0.0, 1.0);
    float fr = ${r(t.f0??.04)} + (max(1.0 - rgh, ${r(t.f0??.04)}) - ${r(t.f0??.04)}) * pow(1.0 - nv, 5.0);
    vec3 acc = vec3(0.0);
    for (int i = 0; i < ${d}; i++) { // 거친 바닥일수록 비친 빛이 보는 쪽으로 길게 늘어짐
      float st = ${d===1?"1.0":"i == 0 ? 1.0 : (i == 1 ? 1.0 - 0.55 * rgh : 1.0 + 0.9 * rgh)"};
      vec3 R = normalize(vec3(R0.x, R0.y * st, R0.z));
      vec3 far = max((uBox1 - vHw) / R, (uBox0 - vHw) / R);
      float t = min(min(far.x, far.y), far.z);
      if (uCyl.z > 0.0) {
        vec2 o = vHw.xz - uCyl.xy;
        float qa = dot(R.xz, R.xz), qb = dot(o, R.xz), qc = dot(o, o) - uCyl.z * uCyl.z;
        t = min((-qb + sqrt(max(0.0, qb * qb - qa * qc))) / max(qa, 1e-5), far.y);
      }
      vec3 d = vHw + R * t - uProbe;
      float lod = rgh * ${n?"5.0":"6.0"} * (0.4 + 0.6 * smoothstep(0.0, 5.0, t));
      acc += textureLod(uEnv, vec3(d.x, d.y, d.z), lod).rgb;
    }
    acc *= ${r(1/d)};
    vec3 ins = smoothstep(vec3(-0.6), vec3(0.0), vHw - uBox0) * smoothstep(vec3(-0.6), vec3(0.0), uBox1 - vHw);
    float k = clamp(fr * ${r(v)} * (1.0 + wetK), 0.0, 1.0) * uEnvK * ins.x * ins.z;
    outgoingLight = outgoingLight * (1.0 - k * 0.7) + acc * k;
  }
  #include <opaque_fragment>`)}u.fragmentShader=w},o.customProgramCacheKey=()=>`hall3|${x}`,o}const H=[.8,3.5,9,22],e={id:null,i:-1,since:0,shot:0,face:-1,work:null,cam:null,target:null},z=new Map,M=o=>new f.WebGLCubeRenderTarget(o,{type:f.HalfFloatType,generateMipmaps:!0,minFilter:f.LinearMipmapLinearFilter,magFilter:f.LinearFilter,depthBuffer:!0});function B(o,t,a){const n=p[o];if(!n)return-1;let c=0,m=1/0;return n.forEach((v,h)=>{const x=Math.max(v.x0-t,t-v.x1,0)+Math.max(v.z0-a,a-v.z1,0);x<m-1e-6&&(m=x,c=h)}),c}function C(o,t,a){const n=p[o][t],c=y(o);c.uEnv.value=a.texture,c.uBox0.value.set(n.x0,0,n.z0),c.uBox1.value.set(n.x1,n.h,n.z1),c.uProbe.value.set(n.x,n.y,n.z),c.uCyl.value.set(n.cx||0,n.cz||0,n.r||0,0)}function N(o,t,{id:a,x:n,z:c,dt:m,mobile:v=!1,keep:h,now:x=!1}){if(!$||!o)return;const u=B(a,n,c);if((a!==e.id||u!==e.i)&&(e.id=a,e.i=u,e.since=0,e.shot=0,e.face=-1,u>=0)){const i=z.get(`${a}:${u}`),l=y(a);i?(l.uEnv.value!==i.rt.texture&&(l.uEnvK.value=0),C(a,u,i.rt),e.shot=Math.max(0,H.length-2)):l.uEnvK.value=0}for(const[i,l]of g)l.uEnv.value!==E&&(l.uEnvK.value=Math.min(1,l.uEnvK.value+(m||.016)*1.6));if(u<0)return;if(e.since+=m||.016,x&&e.face<0&&(e.shot=0,e.since=99),e.face<0){if(e.shot>=H.length||e.since<H[e.shot])return;e.shot++,e.face=0;const i=v?128:256;e.work||(e.work=M(i)),e.cam||(e.cam=new f.CubeCamera(.15,90,e.work),e.cam.coordinateSystem=o.coordinateSystem,e.cam.updateCoordinateSystem());const l=p[a][u];e.cam.position.set(l.x,l.y,l.z),e.cam.updateMatrixWorld(!0)}const w=[];for(const i of t.children)i.visible&&!i.isLight&&!h(i)&&(i.visible=!1,w.push(i));const d=o.getRenderTarget(),k=o.getActiveCubeFace(),S=o.getActiveMipmapLevel();e.work.texture.generateMipmaps=e.face===5,o.setRenderTarget(e.work,e.face),o.clear(),o.render(t,e.cam.children[e.face]),o.setRenderTarget(d,k,S);for(const i of w)i.visible=!0;if(++e.face<6)return;e.face=-1;const b=`${a}:${u}`,R=z.get(b);z.set(b,{rt:e.work});const q=!R;C(a,u,e.work),q&&(y(a).uEnvK.value=0),e.work=R?R.rt:null}const F=()=>({id:e.id,i:e.i,shot:e.shot,face:e.face,done:[...z.keys()],k:e.id&&g.has(e.id)?g.get(e.id).uEnvK.value:0});export{$ as ENV_ON,p as PROBES,P as REFLECT,L as dressHall,y as hallUniforms,F as probeInfo,N as tickProbes};
