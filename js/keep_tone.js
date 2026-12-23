const f={uKeep:{value:0},uKeepE:{value:1},uKeepB:{value:0}},i=`
vec3 keepTone(vec3 c, float kp) {
  float mn = max(0.0, min(c.r, min(c.g, c.b)));
  float cut = mn < 0.08 ? mn - 6.25 * mn * mn : 0.04;
  float lt = max(dot(c, vec3(0.2126, 0.7152, 0.0722)) - cut, 1e-5);
  float m = clamp(mn - cut, 0.0, lt);
  float q = 1.0 - kp;
  float o = cut; // 되돌린 색이 새 곡선에서 잃을 밝기 — 뉴턴법 세 번이면 모임
  for (int i = 0; i < 3; i++) {
    float A = lt + o;
    float B = m + q * o;
    float C = lt + q * o;
    float x = A * B / C;
    float f = (x < 0.08 ? x - 6.25 * x * x : 0.04) - o;
    float d = (x < 0.08 ? 1.0 - 12.5 * x : 0.0) * (B * C + A * q * (lt - m)) / (C * C) - 1.0;
    o = clamp(o - f / min(d, -0.02), 0.0, 0.04);
  }
  float k = (lt + o) / (lt + q * o);
  return max(vec3(0.0), lt + o + (c - cut - lt) * k);
}`;function p(e,t="solid"){const n=e.onBeforeCompile,l=e.customProgramCacheKey(),a=o=>`outgoingLight = keepTone(outgoingLight * uKeepE, ${o}) / uKeepE;`,u=t==="add"?`
#ifdef TONE_MAPPING
  ${a("uKeep")}
#else
  { float ka = max(diffuseColor.a, 1e-4) * uKeepE; outgoingLight = keepTone(outgoingLight * ka, uKeep) / ka; }
#endif`:a(t==="dark"?"uKeepB":"uKeep");return e.onBeforeCompile=(o,c)=>{n.call(e,o,c),Object.assign(o.uniforms,f),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
uniform float uKeep; uniform float uKeepE; uniform float uKeepB;
${i}`).replace("#include <opaque_fragment>",`${u}
#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`${l}|keep-${t}`,e}export{f as KEEP,i as KEEP_GLSL,p as keepLook};
