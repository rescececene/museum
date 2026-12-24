import*as m from"three";import{ENV_MAPS as K}from"./env_maps.js?v=6e538988f7";const Q=typeof location<"u"?new URLSearchParams(location.search):new URLSearchParams,W=Q.get("env")!=="0",$=(t,e,o,h,r,s,a,i)=>({x0:t,x1:e,z0:o,z1:h,h:r,x:s,y:a,z:i,r:0}),B={story:[$(-23.9,-12.1,-35.9,-14.1,6.5,-18,1.7,-24),$(-11.9,-.1,-35.9,-14.1,6.5,-6,1.7,-26),$(.1,11.9,-35.9,-14.1,6.5,6,1.7,-24),$(12.1,23.9,-35.9,-14.1,6.5,18,1.7,-26)],wall:[$(18.1,35.9,-11.9,11.9,12,26,3.6,0)],room1000:[{x0:-9.9,x1:9.9,z0:16.1,z1:35.9,h:9,x:0,y:2.7,z:24.4,r:9.86,cx:0,cz:26}],yeonsu:[$(-43.4,-11.1,16.1,23.9,5.6,-27,1.7,20),$(-43.4,-11.1,24.1,31.9,5.6,-27,1.7,28)],ads:[$(11.1,34.9,16.1,33.9,5.6,23,1.7,24.5)],stage:[$(38.1,63.9,-13.9,13.9,7,51,2,0)]},n=t=>Number(t).toFixed(4).replace(/(\.\d*?)0+$/,"$1");function J(t,e){const o=t.attributes.uv;if(e.uv0){const c=e.uvk||1;if(c!==1&&o){const l=new Float32Array(o.count*2);for(let u=0;u<o.count;u++)l[u*2]=o.getX(u)*c,l[u*2+1]=o.getY(u)*c;t.setAttribute("uv",new m.BufferAttribute(l,2))}return t}const h=t.attributes.position,r=h.array,s=h.count,a=t.index,i=a?a.count:s,b=1/(e.size||1),p=new Int8Array(s).fill(-1),x=[],f=new Map,d=new Uint32Array(i),M=[];for(let c=0;c+2<i;c+=3){const l=a?a.getX(c):c,u=a?a.getX(c+1):c+1,v=a?a.getX(c+2):c+2,g=r[u*3]-r[l*3],S=r[u*3+1]-r[l*3+1],w=r[u*3+2]-r[l*3+2],P=r[v*3]-r[l*3],L=r[v*3+1]-r[l*3+1],N=r[v*3+2]-r[l*3+2],F=Math.abs(S*N-w*L),T=Math.abs(w*P-g*N),I=Math.abs(g*L-S*P),A=T>.6*Math.hypot(F,T,I)?0:F>I?1:2;[l,u,v].forEach((y,O)=>{if(p[y]<0&&(p[y]=A),p[y]===A){d[c+O]=y;return}const k=`${y}|${A}`;let G=f.get(k);G===void 0&&(G=s+x.length,x.push(y),M.push(A),f.set(k,G)),d[c+O]=G})}const R=s+x.length;if(x.length||!a)for(const[c,l]of Object.entries(t.attributes)){if(c==="uv"||!x.length)continue;const u=l.itemSize,v=new l.array.constructor(R*u);v.set(l.array.subarray(0,s*u)),x.forEach((g,S)=>{for(let w=0;w<u;w++)v[(s+S)*u+w]=l.array[g*u+w]}),t.setAttribute(c,new m.BufferAttribute(v,u,l.normalized))}a&&t.setIndex(new m.BufferAttribute(R>65535?d:new Uint16Array(d),1));const U=t.attributes.position.array,_=new Float32Array(R*2);for(let c=0;c<R;c++){const l=c<s?p[c]:M[c-s],u=U[c*3],v=U[c*3+1],g=U[c*3+2];_[c*2]=(l===2?u:l===1||e.turn?g:u)*b,_[c*2+1]=(l>0?v:e.turn?u:g)*b}return t.setAttribute("uv",new m.BufferAttribute(_,2)),t}const q=new m.DataTexture(new Uint8Array([0,0,0,255]),1,1);q.needsUpdate=!0;const z=new Map;function D(t){return z.has(t)||z.set(t,{uEnv:{value:q},uEnvS:{value:q},uWet:{value:q},uEnvK:{value:0}}),z.get(t)}const E=new Map,j=new m.TextureLoader,H=t=>j.loadAsync(t).then(e=>(e.flipY=!1,e.colorSpace=m.NoColorSpace,e.generateMipmaps=!1,e.minFilter=e.magFilter=m.LinearFilter,e.wrapS=e.wrapT=m.ClampToEdgeWrapping,e));function Z(t,e){const o=K[t];if(!W||!o||E.has(t))return;const h={d:null,n:null};E.set(t,h);const r=D(t),s=(a,i)=>H(e(`env/${a}.webp`)).then(i,()=>{});s(`${t}_d`,a=>h.d=a),o.b[1]&&s(`${t}_n`,a=>h.n=a),o.s&&s(`${t}_s_d`,a=>r.uEnvS.value=a),o.s&&s(`${t}_wet`,a=>r.uWet.value=a)}function tt(t,e=!1,o=!1){for(const[h,r]of E){const s=e&&r.n||r.d||r.n;if(!s)continue;const a=D(h);a.uEnv.value=s,a.uEnvK.value<1&&(a.uEnvK.value=o?1:Math.min(1,a.uEnvK.value+(t||.016)*1.6))}}const et=t=>({id:t,k:z.has(t)?z.get(t).uEnvK.value:0,got:E.has(t)&&!!E.get(t).d}),X=t=>{const e=B[t],o=e[0],h=e[1]||o,r=h.x0-o.x0,s=h.z0-o.z0,a=e.length,i=r?`(w.x - ${n(o.x1+(h.x0-o.x1)/2)}) * ${n(1/r)}`:`(w.z - ${n(o.z1+(h.z0-o.z1)/2)}) * ${n(1/(s||1))}`;return`  float hI = ${a>1?`clamp(floor(${i}) + 1.0, 0.0, ${n(a-1)})`:"0.0"};
  vec4 hB = vec4(${n(o.x0)}, ${n(o.z0)}, ${n(o.x1)}, ${n(o.z1)})${a>1?` + vec4(${n(r)}, ${n(s)}, ${n(r)}, ${n(s)}) * hI`:""};`},C=t=>{const e=B[t][0],o=B[t].length,h=t==="wall"?512:256,r=e.r?`vec2(${n(e.cx)}, ${n(e.cz)})`:"(hB.xy + hB.zw) * 0.5";return`${X(t)}
  vec2 hF = max((hB.zw - w.xz) / R.xz, (hB.xy - w.xz) / R.xz);
  float hT = min(${e.r?"1e4":"min(hF.x, hF.y)"}, (${n(e.h)} - w.y) / R.y);
  vec2 hO = w.xz - ${r};
${e.r?`  { float qa = dot(R.xz, R.xz), qb = dot(hO, R.xz), qc = dot(hO, hO) - ${n(e.r*e.r)};
    hT = min(hT, (-qb + sqrt(max(0.0, qb * qb - qa * qc))) / max(qa, 1e-5)); }
`:""}  vec3 hD = vec3(hO + R.xz * hT, w.y + R.y * hT);
  vec2 hQ = hD.xy / (abs(hD.x) + abs(hD.y) + hD.z);
  vec2 hUv = clamp(vec2(hQ.x + hQ.y, hQ.x - hQ.y) * 0.5 + 0.5, ${n(.5/h)}, ${n(1-.5/h)});
${o>1?`  hUv.x = (hUv.x + hI) * ${n(1/o)};
`:""}`},nt=t=>`
uniform sampler2D uEnv; uniform float uEnvK;
vec3 hallReflect(vec3 w, vec3 R) {
${C(t)}
  vec3 e = textureLod(uEnv, hUv, 0.0).rgb;
  return e * e * e * ${n(K[t].b[0])} * uEnvK;
}`,V={f_stone:[5.048,2.4,.5],f_oak:[3.678,.8,.12],f_herring:[2.99,.6,.1],f_road:[7.698,.75,.4],granite:[9.775,0,0]};function ot(t,e,o){if(!W||!e.gloss||!K[o])return t;const h=D(o),r=e.f0??.04,s=f=>Math.max(1-f,r)-r,a=K[o],i=e.wet||0,[b,p,x]=V[e.tex]||[1,0,0];return t.onBeforeCompile=f=>{Object.assign(f.uniforms,h),f.vertexShader=f.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vHw;`).replace("#include <project_vertex>",`#include <project_vertex>
  vHw = (modelMatrix * vec4(transformed, 1.0)).xyz;`),f.fragmentShader=f.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vHw;
uniform sampler2D uEnv; uniform float uEnvK;${i?" uniform sampler2D uEnvS; uniform sampler2D uWet;":""}`).replace("#include <opaque_fragment>",`
  { // 바닥 비침: 보는 눈길이 바닥에서 튀어 닿는 벽을 미리 찍은 그림에서 읽음
  vec3 w = vHw;
  vec3 R = vec3(w.x - cameraPosition.x, cameraPosition.y - w.y, w.z - cameraPosition.z);
${i?`  // 비 갠 길: 넓게 젖어 반질한 자리(가장자리는 알갱이를 따라 천천히 마름) + 그 안 낮은 곳에 얇게 고인 물(거울)
  float hW = texture2D(uWet, vec2((w.x + 44.0) * ${n(1/33)}, (w.z - 16.0) * 0.0625)).g + (sampledDiffuseColor.g - 0.13) * 0.35;
  float damp = clamp((hW - 0.36) * 4.6, 0.0, 1.0) * ${n(i)};
  float pool = smoothstep(0.56, 0.68, hW) * ${n(i)};`:""}
${p?`  float hGr = sampledDiffuseColor.g * ${n(b)} - 1.0;${i?" hGr *= 1.0 - 0.9 * pool;":""}
  R.xz += vec2(${n(x)}, ${n(-x*.7)}) * (hGr * R.y);`:""}
${C(o)}
  float hG = 1.0 - R.y * inversesqrt(dot(R, R));
  float hG2 = hG * hG;
  float hP5 = hG2 * hG2 * hG;
  vec3 hE = textureLod(uEnv, hUv, 0.0).rgb;
  hE = hE * hE * hE * ${n(a.b[0])};
${i?`  if (pool > 0.004) {
    vec3 hS = textureLod(uEnvS, hUv, 0.0).rgb;
    hE = mix(hE, hS * hS * hS * ${n(a.s[0])}, pool);
  }
  outgoingLight *= 1.0 - 0.16 * damp - 0.1 * pool;
  float hK = (${n(r)} + mix(mix(${n(s(e.rough))}, ${n(s(.36))}, damp), ${n(s(.06))}, pool) * hP5) * ${n(e.gloss)} * (1.0 + pool);`:`  float hK = (${n(r)} + ${n(s(e.rough??.4))} * hP5) * ${n(e.gloss)};`}
  vec2 hN = clamp(min(w.xz - hB.xy, hB.zw - w.xz) * 1.6667 + 1.0, 0.0, 1.0); // 문턱 너머로는 사라짐
  hK = min(hK${p?` * max(0.25, 1.0 + hGr * ${n(p)})`:""}, 1.0) * uEnvK * hN.x * hN.y;
  outgoingLight = outgoingLight * (1.0 - hK * 0.7) + hE * hK;
  }
  #include <opaque_fragment>`)},t.customProgramCacheKey=()=>`floor4|${o}|${[e.gloss,r,e.rough,i].join("|")}`,t}export{W as ENV_ON,B as PROBES,ot as dressFloor,et as envInfo,D as hallUniforms,J as layUv,Z as loadEnv,nt as reflectGlsl,tt as tickEnv};
