import*as o from"three";const u={uFireAt:{value:new o.Vector3(-14.7,-.35,-2)},uFireCol:{value:new o.Color(0,0,0)},uMarkGlow:{value:0},uLampAt:{value:[new o.Vector3(0,-99,0),new o.Vector3(0,-99,0)]},uLampCol:{value:[new o.Color(0,0,0),new o.Color(0,0,0)]}},l=`
uniform vec3 uFireAt; uniform vec3 uFireCol;
// 불빛: 면이 불을 보는 정도 × 거리(가까운 곳이 타지 않게 눌림) — 화실 입구 앞쪽(+x)으로만
vec3 fireOn(vec3 p, vec3 n) {
  vec3 d = uFireAt - p; float r2 = dot(d, d); vec3 l = d / sqrt(r2 + 1e-4);
  float face = smoothstep(-0.15, 0.55, -l.x);
  float k = max(0.0, dot(n, l) * 0.82 + 0.18) * face / (1.0 + 0.55 * r2) * (1.0 - smoothstep(60.0, 110.0, r2));
  return uFireCol * k;
}`,f=`
uniform vec3 uLampAt[2]; uniform vec3 uLampCol[2];
vec3 lampOn(vec3 p, vec3 n) {
  vec3 s = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    vec3 d = uLampAt[i] - p; float r2 = dot(d, d);
    if (r2 < 9.0) { float w = 1.0 - r2 / 9.0; s += uLampCol[i] * (max(0.0, dot(n, d / sqrt(r2 + 1e-4)) * 0.85 + 0.15) * w * w / (1.0 + 9.0 * r2)); }
  }
  return s;
}`;function v(e,{glow:t=0,lamps:n=!1}={}){if(e.userData.fire)return e;e.userData.fire=!0;const i=e.onBeforeCompile,a=e.customProgramCacheKey;return e.onBeforeCompile=(r,c)=>{i&&i.call(e,r,c),Object.assign(r.uniforms,u),r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vFireW;`).replace("#include <project_vertex>",`#include <project_vertex>
  vFireW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vFireW;
${t?`uniform float uMarkGlow;
`:""}${l}${n?f:""}`).replace("#include <opaque_fragment>",`{
    vec3 fN = normalize(cross(dFdx(vFireW), dFdy(vFireW)));
    #ifdef SNOW_GRAIN
    fN = snowN; // 눈: 결 · 언덕의 기울기로
    #endif
    outgoingLight += diffuseColor.rgb * fireOn(vFireW, fN);
    ${n?"outgoingLight += diffuseColor.rgb * lampOn(vFireW, fN);":""}
    ${t?`outgoingLight += diffuseColor.rgb * vec3(1.0, 0.76, 0.6) * uMarkGlow * ${t.toFixed(3)};`:""}
  }
#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`${a?a.call(e):""}|fire-${t}${n?"-l":""}`,e.needsUpdate=!0,e}export{l as FIRE_GLSL,u as FIRE_U,f as LAMP_GLSL,v as firePatch};
