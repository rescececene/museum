import*as t from"three";const o={x0:-16,z0:-12,w:32,d:24},y=()=>{const e=new t.DataTexture(new Uint8Array([0,0,0,255]),1,1);return e.needsUpdate=!0,e},g={uBellAt:{value:new t.Vector4(5,-4,0,1)},uBellR1:{value:new t.Vector4(0,1,0,0)},uBellR2:{value:new t.Vector4(0,1,0,0)},uBellLamp:{value:y()},uBellLampK:{value:0},uBellFeet:{value:y()},uBellFeetK:{value:0},uBellRaw:{value:1}},A=`
uniform vec4 uBellAt, uBellR1, uBellR2; uniform sampler2D uBellLamp, uBellFeet; uniform float uBellLampK, uBellFeetK, uBellRaw;
#ifdef BELL_RAW
#define BELL_OUT uBellRaw
#else
#define BELL_OUT uBellAt.w
#endif
float bellRing(float d, vec4 r) {
  float a = (d - r.x) / r.y;
  float tail = d < r.x ? exp((d - r.x) / (r.y * 5.0)) * 0.32 : 0.0; // 물결 안쪽에 남는 빛
  return r.z * max(exp(-min(a * a, 40.0)), tail) / (1.0 + 0.0105 * r.x * r.x);
}
vec3 bellLight(vec3 p, vec3 c) {
  float mx = max(max(c.r, c.g), c.b);
  vec3 tint = clamp(c / (mx + 0.02), 0.0, 1.0) * 0.20 * smoothstep(0.006, 0.05, mx) + c * 1.7 + 0.006; // 그 면의 색 · 결을 따라
  vec2 uv = (p.xz - vec2(${o.x0.toFixed(1)}, ${o.z0.toFixed(1)})) / vec2(${o.w.toFixed(1)}, ${o.d.toFixed(1)});
  vec3 add = vec3(0.0);
  if (uBellR1.z + uBellR2.z > 0.002) {
    float d = distance(p.xz, uBellAt.xy);
    add += (bellRing(d, uBellR1) + bellRing(d, uBellR2)) * vec3(1.0, 0.72, 0.40) * (p.y < 7.5 ? 1.0 : exp(-(p.y - 7.5) * 0.5));
  }
  if (uBellLampK > 0.002) add += texture2D(uBellLamp, uv).r * uBellLampK * vec3(1.0, 0.63, 0.33);
  add *= tint;
  #ifdef BELL_FLOOR
  if (uBellFeetK > 0.002) add += texture2D(uBellFeet, uv).r * 2.0 * uBellFeetK * vec3(1.0, 0.56, 0.52) * (0.012 + c * 2.7);
  #endif
  float al = max(max(add.r, add.g), add.b);
  return add / (1.0 + max(0.0, al - 0.34) * 1.9) * BELL_OUT; // 하얗게 날지 않게
}`;function R(e,{floor:f=!1}={}){if(e.userData.bell)return e;const u=e.toneMapped===!1;e.userData.bell=!0;const l=e.onBeforeCompile,i=e.customProgramCacheKey;return e.onBeforeCompile=(a,c)=>{l&&l.call(e,a,c),!a.fragmentShader.includes("vec3 bellLight(")&&(Object.assign(a.uniforms,g),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vBellW;`).replace("#include <project_vertex>",`#include <project_vertex>
  { vec4 bw = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  bw = instanceMatrix * bw;
  #endif
  vBellW = (modelMatrix * bw).xyz; }`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vBellW;
${f?`#define BELL_FLOOR
`:""}${u?`#define BELL_RAW
`:""}${A}`).replace("#include <opaque_fragment>",`if (uBellAt.z > 0.0) outgoingLight += bellLight(vBellW, outgoingLight);
#include <opaque_fragment>`))},e.customProgramCacheKey=()=>`${i?i.call(e):""}|bell${f?"-f":""}${u?"-r":""}`,e.needsUpdate=!0,e}function S(e){const l=new Float32Array(3072),i=new Uint16Array(3072),a=new t.DataTexture(i,64,48,t.RedFormat,t.HalfFloatType);a.minFilter=a.magFilter=t.LinearFilter,a.needsUpdate=!0,g.uBellLamp.value=a;const c=new Float32Array(e.length);function p(n,d){const v=d-c[n];if(Math.abs(v)<.004&&d!==0||v===0)return!1;c[n]=d;const[h,m,L]=e[n].p,s=m-.45;for(let x=0;x<48;x++){const B=o.z0+(x+.5)/48*o.d-L;for(let r=0;r<64;r++){const w=o.x0+(r+.5)/64*o.w-h,F=w*w+B*B;l[x*64+r]+=v*(.46*Math.exp(-F/3.4)/(1+.05*s*s)+.13/Math.pow(1+.55*(F+.384*s*s),1.7))}}return!0}return{set:p,flush(){for(let n=0;n<l.length;n++)i[n]=t.DataUtils.toHalfFloat(Math.max(0,l[n]));a.needsUpdate=!0},at:(n,d)=>l[Math.floor((d-o.z0)/o.d*48)*64+Math.floor((n-o.x0)/o.w*64)]}}const b=64;function C(e,f){const u=new t.WebGLRenderTarget(f?512:1024,f?384:768,{depthBuffer:!1,generateMipmaps:!1,minFilter:t.LinearFilter,magFilter:t.LinearFilter});g.uBellFeet.value=u.texture;const l=new t.InstancedBufferGeometry;l.setAttribute("position",new t.BufferAttribute(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),l.setIndex([0,1,2,0,2,3]);const i=new t.InstancedBufferAttribute(new Float32Array(b*3),3);i.setUsage(t.DynamicDrawUsage),l.setAttribute("aFoot",i),l.instanceCount=0;const a=o,c=new t.ShaderMaterial({transparent:!0,depthTest:!1,depthWrite:!1,blending:t.AdditiveBlending,side:t.DoubleSide,uniforms:{uBellAt:g.uBellAt,uK:{value:0}},vertexShader:`attribute vec3 aFoot; uniform vec4 uBellAt; uniform float uK; varying vec3 vS; varying vec2 vD;
      void main() { vec2 d = uBellAt.xy - aFoot.xy; float len = max(length(d), 0.001); d /= len; float e = max(len - 3.9, 0.0);
        vS = vec3(position.x * e, position.y * 0.55, min(1.0, uK + aFoot.z) * e); vec2 w = aFoot.xy + d * vS.x + vec2(-d.y, d.x) * vS.y; vD = vec2(len - vS.x, e);
        gl_Position = vec4((w.x - (${a.x0.toFixed(1)})) / ${(a.w/2).toFixed(1)} - 1.0, (w.y - (${a.z0.toFixed(1)})) / ${(a.d/2).toFixed(1)} - 1.0, 0.0, 1.0); }`,fragmentShader:`varying vec3 vS; varying vec2 vD;
      void main() { float s = vS.x, o2 = vS.y * vS.y, head = vS.z; if (vD.y <= 0.0) discard;
        float g = exp(-o2 / 0.012) * smoothstep(head - 6.5, head, s) * (1.0 - smoothstep(head, head + 0.12, s));
        g += exp(-o2 / 0.06) * 0.30 * smoothstep(head - 2.2, head, s) * (1.0 - smoothstep(head, head + 0.3, s));
        g *= smoothstep(3.6, 6.5, vD.x); gl_FragColor = vec4(vec3(g * 0.5), 1.0); }`}),p=new t.Mesh(l,c);p.frustumCulled=!1;const n=new t.Scene;n.add(p);const d=new t.Camera,v=new t.Color;function h(m,L){const s=Math.min(b,m.length);for(let r=0;r<s;r++)i.setXYZ(r,m[r][0],m[r][1],r*37%11/60);i.needsUpdate=!0,l.instanceCount=s,c.uniforms.uK.value=L;const x=e.getRenderTarget(),B=e.getClearAlpha();e.getClearColor(v),e.setClearColor(0,1),e.setRenderTarget(u),e.clear(),e.render(n,d),e.setRenderTarget(x),e.setClearColor(v,B)}return{draw:h,rt:u}}export{o as BELL_BOX,A as BELL_GLSL,g as BELL_U,R as bellPatch,C as createFeet,S as createLampPools};
