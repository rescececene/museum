import*as e from"three";import{OUT as X}from"./sea_glsl.js?v=6c970b9189";import{seenEl as te}from"./sea_sun.js?v=6c970b9189";import{BEAM as oe}from"./sea_light.js?v=6c970b9189";const ie=118,R=Math.PI/180,x=c=>new e.Color(c),Y=[x("#dfe3e2"),x("#2b3658")],A=[{u:-.6,el:-18,zen:"#040817",mid:"#0b1430",hs:"#162040",ha:"#141d3c",glow:"#2c3354",gk:.03,cl:"#1b2342",cs:"#080e20",sea:"#040a18",haze:"#182140",land:"#04060f",disk:0,star:1,amb:.14},{u:-.3,el:-12,zen:"#060c22",mid:"#111d42",hs:"#4a3a58",ha:"#1b2648",glow:"#8a5248",gk:.16,cl:"#2b2c4c",cs:"#0c132c",sea:"#050c1e",haze:"#2c3052",land:"#050813",disk:0,star:1,amb:.2},{u:0,el:-8,zen:"#0a1330",mid:"#1c2c58",hs:"#a85f5c",ha:"#2b3560",glow:"#c9684a",gk:.35,cl:"#5a4763",cs:"#141d40",sea:"#070f24",haze:"#5b5478",land:"#070b18",disk:0,star:1,amb:.3},{u:.3,el:-3.4,zen:"#1a2c5c",mid:"#4c5f92",hs:"#f0906a",ha:"#77709c",glow:"#ff8f5e",gk:.7,cl:"#f08a80",cs:"#3a406e",sea:"#101f3f",haze:"#a87f92",land:"#10162a",disk:0,star:.25,amb:.55},{u:.5,el:.25,zen:"#345285",mid:"#8a96bb",hs:"#ffb47c",ha:"#b8a3b6",glow:"#ffa25c",gk:1,cl:"#ffb38c",cs:"#6e6c94",sea:"#1c3354",haze:"#dfa892",land:"#1d2434",disk:1,star:0,amb:.8},{u:.72,el:2.6,zen:"#4a74aa",mid:"#a5b9d2",hs:"#ffd6a0",ha:"#cfc4cb",glow:"#ffc47a",gk:.95,cl:"#ffdcb8",cs:"#93a0bd",sea:"#254a6c",haze:"#f0cdb0",land:"#2f3a44",disk:1,star:0,amb:1},{u:1,el:9,zen:"#4f8cc6",mid:"#a6cbe4",hs:"#fff0d2",ha:"#d8e4ec",glow:"#ffe6b8",gk:.65,cl:"#fffaf0",cs:"#b9cadb",sea:"#2a6a8c",haze:"#dfe8ea",land:"#3d5548",disk:1,star:0,amb:1.25},{u:1.3,el:22,zen:"#3f7fc6",mid:"#92c2e6",hs:"#ecf2f2",ha:"#d2e3ee",glow:"#fff3dc",gk:.45,cl:"#ffffff",cs:"#c2d1df",sea:"#28719a",haze:"#dce8ee",land:"#44604a",disk:1,star:0,amb:1.32},{u:2,el:80,zen:"#3576c0",mid:"#84b8e4",hs:"#dcebf4",ha:"#cadeed",glow:"#fff9ee",gk:.34,cl:"#ffffff",cs:"#c8d6e2",sea:"#2a7ba4",haze:"#d9e7f0",land:"#48654d",disk:1,star:0,amb:1.42}],Z={hs:"#ff7a48",ha:"#a97a9a",glow:"#ff7436",cl:"#ff8a68",haze:"#d08c84",mid:"#7f7ba6"},_=["zen","mid","hs","ha","glow","cl","cs","sea","haze","land"],se=["el","gk","disk","star","amb"];function ce(c,g=0,C=0){let b=0;for(;b<A.length-2&&c>A[b+1].u;)b++;const d=A[b],v=A[b+1],u=Math.min(1,Math.max(0,(c-d.u)/(v.u-d.u))),h=u*u*(3-2*u),n={};for(const s of _)n[s]=x(d[s]).lerp(x(v[s]),h);for(const s of se)n[s]=d[s]+(v[s]-d[s])*(s==="el"?u:h);if(C){const s=.55*Math.max(0,1-Math.abs(n.el+.5)/8.5);for(const t in Z){const m=x(Z[t]),y=Math.max(n[t].r,n[t].g,n[t].b)/Math.max(m.r,m.g,m.b);n[t].lerp(m.multiplyScalar(y),s)}}const S=te(n.el)*R,T=g*R;return n.sun=new e.Vector3(Math.cos(S)*Math.sin(T),Math.sin(S),-Math.cos(S)*Math.cos(T)),n}const q=`
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
const mat2 RT = mat2(0.80, 0.60, -0.60, 0.80);
vec3 vnd(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.), du = 30.*f*f*(f*(f-2.)+1.); float a = h21(i), b = h21(i+vec2(1,0)), c = h21(i+vec2(0,1)), d = h21(i+vec2(1,1)), k = a-b-c+d; return vec3(a + (b-a)*u.x + (c-a)*u.y + k*u.x*u.y, du * (vec2(b-a, c-a) + k*u.yx)); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * vn(p); p = RT * p * 2.03 + 17.1; a *= .5; } return s; }
`,O=`
uniform vec3 uSun, uZen, uMid, uHs, uHa, uGlow, uCl, uCs; uniform float uGk, uDisk, uStar, uT;
vec3 skyBase(vec3 d){
  float h = max(d.y, 0.), c = dot(normalize(d.xz + 1e-6), normalize(uSun.xz)); float near = pow(max(.5 + .5 * c, 0.), 3.2);
  vec3 hor = mix(uHa, uHs, near);
  vec3 col = mix(hor, uMid, 1. - exp(-h * mix(9., 5.2, near)));
  col = mix(col, uZen, 1. - exp(-h * h * 3.4 - h * .5));
  float g = max(dot(d, uSun), 0.);
  col += uGlow * uGk * (.34 * pow(max(g, 0.), 7.) * exp(-h * 3.) + .30 * pow(max(g, 0.), 60.) + .34 * pow(max(g, 0.), 900.));
  return col;
}
vec3 clouds(vec3 d, vec3 col, float lite){
  float h = d.y; if (h < .004) return col;
  vec2 q = d.xz / (h + .10); q = vec2(q.x * .62, q.y * 1.15) + vec2(uT * .004, uT * .0016);
  float near = pow(abs(.5 + .5 * dot(normalize(d.xz), normalize(uSun.xz))), 2.);
  float w = fbm(q * .55 + 3.7); float a = fbm(q * 1.25 + w * 1.6);
  float den = smoothstep(.50, .80, a) * smoothstep(.02, .16, h) * (1. - smoothstep(.55, .95, h) * .6);
  float lit = clamp((a - fbm(q * 1.25 + w * 1.6 + vec2(0., .17))) * 5. + .55, 0., 1.);
  col = mix(col, mix(uCs, uCl, clamp(lit * (.45 + .75 * near), 0., 1.)), den * .82 * lite);
  // 수평선 가까운 얇은 구름 띠
  float az = atan(d.x, -d.z); float b = fbm(vec2(az * 3.1 + uT * .0011, h * 46.)); float band = smoothstep(.50, .72, b) * smoothstep(.012, .035, h) * (1. - smoothstep(.09, .19, h));
  col = mix(col, mix(uCs, uCl * 1.02, .25 + .75 * smoothstep(.62, .50, b) + .25 * near), band * .74 * lite);
  return col;
}
`,J=`
vec3 finish(vec3 c, vec2 px){ c = max(c, 0.); vec3 k = 1. - exp(-max(c - .72, 0.) / .28) * .28; c = mix(c, k, step(.72, c)); float n = fract(sin(dot(px, vec2(12.9898, 78.233))) * 43758.5453); return c + (n - .5) / 220.; }
`;async function fe({renderer:c,mobile:g=!1}){const C=a=>new URL(`../sea/${a}`,import.meta.url).href,d=new e.TextureLoader,v=g?"_ph":"",u=a=>d.loadAsync(C(a)).then(l=>(l.colorSpace=e.NoColorSpace,l.minFilter=e.LinearMipmapLinearFilter,l.anisotropy=g?2:4,l)),[h,n,S,T]=await Promise.all([fetch(C("mt.bin")).then(a=>a.arrayBuffer()),u(`mt_a${v}.jpg`),u(`mt_b${v}.jpg`),u(`mt_c${v}.webp`)]),s=new e.Group,t={uSun:{value:new e.Vector3(0,0,-1)},uT:{value:0},uEye:{value:40},tA:{value:n},tB:{value:S},tC:{value:T},uShore:{value:null},uSunEl:{value:0},uPh:{value:0},uNt:{value:0}};for(const a of _)t["u"+a[0].toUpperCase()+a.slice(1)]={value:x("#fff")};for(const a of["gk","disk","star"])t["u"+a[0].toUpperCase()+a.slice(1)]={value:0};Object.assign(t,{uFog:{value:0},uFogC:{value:x("#fff")},uSky:{value:null}});const m=g?1024:1792,y=g?288:448,F=6,k=new e.WebGLRenderTarget(m,y,{type:e.HalfFloatType,depthBuffer:!1,wrapS:e.RepeatWrapping,minFilter:e.LinearFilter,magFilter:e.LinearFilter});t.uSky.value=k.texture;const N=new e.Scene,Q=new e.OrthographicCamera(-1,1,1,-1,0,1);{const{uSky:a,...l}=t;N.add(new e.Mesh(new e.PlaneGeometry(2,2),new e.ShaderMaterial({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:l,vertexShader:"varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:`precision highp float; varying vec2 vU; ${q}${O} void main(){ float a = (vU.x - .5) * 6.2831853, h = vU.y * vU.y, c = sqrt(max(1. - h * h, 0.)); vec3 d = vec3(sin(a) * c, h, -cos(a) * c); gl_FragColor = vec4(clouds(d, skyBase(d), 1.), 1.); }`})))}let E=-1;const ee=a=>{const l=c.getRenderTarget(),w=c.toneMapping,z=c.autoClear;c.toneMapping=e.NoToneMapping,c.autoClear=!1;const p=a||E<0?F:1;for(let r=0;r<p;r++){E=(E+1)%F;const o=Math.floor(y/F*E),f=Math.ceil(y/F)+1;k.scissorTest=!0,k.scissor.set(0,o,m,f),k.viewport.set(0,0,m,y),c.setRenderTarget(k),c.render(N,Q)}c.setRenderTarget(l),c.toneMapping=w,c.autoClear=z},[D,B,V,i,L]=new Float32Array(h,0,5),H=new Float32Array(h,20,i),$=new Float32Array(h,20+i*4,i),M=a=>a.toFixed(4),U=new e.DataTexture(new Uint8Array(h,20+i*8,L*L),L,L,e.RedFormat);U.minFilter=U.magFilter=e.LinearFilter,U.needsUpdate=!0,t.uShore.value=U;const I=`uniform sampler2D tA, tB, tC; const vec3 EXT = vec3(.80, 1., 1.42) / 11000.;
  vec2 mtUV(vec3 d){ return vec2(1. - abs(1. - abs(atan(d.x, -d.z) * ${M(180/Math.PI/(2*D))} + .5)), (atan(d.y, length(d.xz)) * ${M(180/Math.PI)} - (${M(B)})) / ${M(V-B)}); }
  vec3 airCol(vec3 d){ return skyBase(normalize(vec3(d.x, .035, d.z))); }`,G=new e.Mesh(new e.SphereGeometry(500,48,32),new e.ShaderMaterial({side:e.BackSide,depthWrite:!1,depthTest:!1,fog:!1,uniforms:t,vertexShader:"varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }",fragmentShader:`precision highp float; varying vec3 vD; uniform float uEye, uFog; uniform vec3 uSea, uHaze, uLand, uFogC; uniform sampler2D uSky, uShore;
    ${q}${O}${J}${X}${I}
    vec3 baked(vec3 d){ return texture2D(uSky, vec2(atan(d.x, -d.z) / 6.2831853 + .5, sqrt(clamp(d.y, 0., 1.)))).rgb; }
    vec2 slope(vec2 p, float foot){ // 물결 기울기: 파장보다 발자국(픽셀 폭)이 크면 그 물결은 평평하게
      vec2 s = vec2(0.); float L = 26.; float a = .050; vec2 q = p * vec2(.58, 1.12);
      for (int i = 0; i < 8; i++) { float k = 1. - smoothstep(.25, .9, foot / L); if (k > 0.) { vec2 o = q / L + vec2(uT * .10, -uT * .16) * pow(max(26. / L, 0.), .5) + float(i) * 7.3; vec3 w = vnd(o + s * 1.6); s += k * a * w.yz * .92; } q = RT * q; L *= .52; a *= 1.02; }
      return s; }
    ${oe}
    void main(){
      vec3 d = normalize(vD); float dip = -.0033; vec3 col; float add = 0., wt = 1e5; vec2 ws = vec2(0.);
      if (d.y > dip) {
        vec3 e = normalize(vec3(d.x, d.y - dip, d.z)); col = baked(e);
        if (uStar > .01 && e.y > .05) { vec2 q = vec2(atan(e.x, -e.z), e.y) * 95.; vec2 i = floor(q); float r = h21(i); vec2 c = fract(q) - .5 - (vec2(h21(i + 3.), h21(i + 9.)) - .5) * .7; col += uStar * step(.90, r) * smoothstep(.10, .0, length(c)) * (.35 + .65 * h21(i + 5.)) * (.75 + .25 * sin(uT * 2. + r * 90.)) * smoothstep(.05, .4, e.y); }
        float sd = acos(clamp(dot(e, uSun), -1., 1.)); float R0 = .0175; float disk = uDisk * smoothstep(R0, R0 * .90, sd); // 해는 실제의 3.7배로(눈에는 크게 느껴지는 만큼)
        col += uGlow * uDisk * .55 * exp(-sd * 26.); add = disk; col = mix(col, vec3(1.), disk);
      } else {
        float t = max(cameraPosition.y + 38., 6.) / max(-d.y, 1e-4); vec2 P = d.xz * t + cameraPosition.xz + vec2(16., 107.); /* 물결은 바다에 붙어 있음(걸으면 발밑으로 지나감) */ float foot = t * .0011 / max(-d.y * 1.6, .02) * .35;
        vec2 s = slope(P, foot); wt = t; ws = s; float far = smoothstep(300., 9000., t);
        vec3 N = normalize(vec3(-s.x, 1., -s.y)); vec3 V = -d; vec3 r = reflect(d, N); r.y = abs(r.y) + .012 + .05 * far;
        r = normalize(r); float F = .02 + .98 * pow(max(1. - max(dot(N, V), 0.), 0.), 5.); F = clamp(F * .92 + .05, 0., .93);
        vec3 sky = mix(skyBase(r), baked(r), .55);
        // 산 그림자(비침)
        vec3 rr = reflect(d, normalize(vec3(-s.x * .42, 1., -s.y * .42))); float shade = 0.; { vec2 mu = mtUV(vec3(rr.x, 0., rr.z)); float md = exp2(textureLod(tC, mu, 3.).r * 9. + 8.), e0 = max(rr.y, .001) - 80. / md; for (int i = 0; i < 3; i++) { float f = float(i); shade += (.5 - f * .15) * textureLod(tC, vec2(mu.x + (f - 1.) * .0035, mu.y + (e0 + f * f * .011) * ${M(180/Math.PI/(V-B))}), 4.9 + f * .3).g; } shade *= smoothstep(0., .01, mu.x) * smoothstep(1., .99, mu.x) / 1.05; vec3 T = exp(-md * EXT * 1.15); sky = mix(sky, (uLand * .5 + mix(uMid, uHa, .5) * .06) * T + airCol(r) * (1. - T), shade * .9); } // 비친 산: 그쪽 산까지의 거리를 읽어 밑동부터 거꾸로, 물결만큼 위아래로 번짐
                float sd = t < 6000. ? texture2D(uShore, P / 10000. + .5).r : 0.; vec3 sea = mix(uSea, uSea * vec3(1.25, 1.7, 1.5) + uHaze * .05, smoothstep(.02, .42, sd) * .75); // 물가로 갈수록 얕은 물빛
        col = mix(sea * (1. + .35 * s.y), sky, F);
        // 윤슬: 해를 비추는 데 필요한 기울기의 확률 × 반짝임
        vec3 Hv = normalize(V + normalize(vec3(uSun.x, max(uSun.y, .012), uSun.z))); vec2 need = -Hv.xz / max(Hv.y, .05); float sg = .021 + .012 * far;
        float p = exp(-dot(need - s * .8, need - s * .8) / (2. * sg)); vec2 cell = P / max(foot * 2.4, .22); float tw = vn(cell + vec2(uT * 1.7, -uT * 1.1)) * vn(cell * 1.7 - uT * 1.3); float sp = smoothstep(.36, .62, tw);
        float up = smoothstep(-.02, .01, uSun.y); vec3 gl = mix(uGlow, vec3(1., .95, .82), .45);
        col += gl * up * p * (.30 + 2.3 * sp) * (1. - shade) * mix(.75, 1., far) * uGk * mix(1., .10, smoothstep(.06, .30, uSun.y)); /* 해가 높을 때 발밑 물의 점점이 반짝임은 거의 없앰 */
        col = mix(col, mix(uHa, uHs, pow(max(.5 + .5 * dot(normalize(d.xz), normalize(uSun.xz)), 0.), 3.2)), smoothstep(.022, .0, dip - d.y) * .62); // 먼 바다는 하늘빛으로 녹아듦
      }
      if (uNt > .01) col += beam(d, wt, ws, max(cameraPosition.y + 38., 6.)); /* 등대: 하늘을 가르고 바다를 훑는 빛 */
      col = finish(col, gl_FragCoord.xy); float fg = uFog * mix(.92, 1., smoothstep(.5, .0, abs(d.y))); col = mix(col, uFogC, fg); vec3 o = undo(col); o = mix(o, mix(vec3(4.6, 4.0, 2.9), vec3(6.5, 6.3, 5.9), smoothstep(.015, .10, uSun.y)), add * (1. - fg)); gl_FragColor = vec4(o, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));G.renderOrder=-100,G.frustumCulled=!1,s.add(G);{const a=[],l=[],w=Math.min(i-1,Math.floor((180-D)/(2*D)*(i-1))),z=o=>o<0?-o:o>=i?2*i-2-o:o;for(let o=-w,f=0;o<i+w;o++,f++){const P=z(o),K=z(o-1),j=(o/(i-1)*2-1)*D*R;for(const ae of[$[P],H[P]])a.push(Math.sin(j)*480,Math.tan(ae*R)*480,-Math.cos(j)*480);f&&H[P]+H[K]>$[P]+$[K]&&l.push(f*2-2,f*2,f*2-1,f*2-1,f*2,f*2+1)}const p=new e.BufferGeometry;p.setAttribute("position",new e.Float32BufferAttribute(a,3)),p.setIndex(l);const r=new e.Mesh(p,new e.ShaderMaterial({blending:e.CustomBlending,blendSrcAlpha:e.ZeroFactor,blendDstAlpha:e.OneFactor,side:e.DoubleSide,depthWrite:!1,depthTest:!1,uniforms:t,vertexShader:"varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }",fragmentShader:`precision highp float; varying vec3 vD; uniform vec3 uHaze, uLand, uFogC; uniform float uFog, uSunEl; ${q}${O}${J}${X}${I}
      void main(){
        vec3 d = normalize(vD); vec2 uv = mtUV(d); vec4 C = texture2D(tC, uv); float a = smoothstep(.06, .94, C.g); if (a < .01) discard;
        vec4 A = texture2D(tA, uv), B = texture2D(tB, uv); float R = exp2(C.r * 9. + 8.), h = 40. + R * d.y / length(d.xz) + R * R / 14865666.; a *= 1. - .75 * smoothstep(34000., 60000., R);
        vec3 n = vec3(A.r * 2. - 1., 0., 1. - A.g * 2.); n.y = sqrt(max(.03, 1. - dot(n, n))); n = normalize(n); float ao = A.b, hz = B.r * 18. - 4., tint = B.g, wood = B.b, near = pow(max(.5 + .5 * dot(normalize(d.xz), normalize(uSun.xz)), 0.), 2.6), el = d.y / length(d.xz);
        // 나무마다 다른 초록 · 드문드문 누런 나무 · 물가 바위(물에 젖은 발치는 어둡게)
        vec3 leaf = mix(vec3(.016, .030, .017), vec3(.062, .076, .030), smoothstep(.18, .82, tint)); leaf = mix(leaf, vec3(.088, .070, .036), smoothstep(.74, .90, tint) * .7);
        vec3 rock = vec3(.150, .128, .104) * (.65 + .7 * tint) * mix(.38, 1., smoothstep(.2, 2.4, h)); vec3 alb = mix(rock, leaf, smoothstep(.25, .7, wood));
        // 하늘빛 + 해(산에 가린 곳은 그늘) + 잎을 비쳐 나오는 빛
        vec3 up = mix(uMid, uZen, .35), hor = mix(uHa, uHs, near); float sky = ao * ao * (.35 + .65 * ao);
        // 멀수록 잔 나무 대신 큰 골과 등이 보이게: 넓게 본 면의 방향 + 골짜기 깊이. 물가에는 밝은 바위 띠
        vec3 M = textureLod(tA, uv, 3.2).rgb; vec2 vd = normalize(d.xz), sx = normalize(uSun.xz), tg = sx - vd * dot(sx, vd), mn = vec2(M.r * 2. - 1., 1. - M.g * 2.); float form = clamp(.5 + 1.25 * dot(mn, normalize(tg + sx * .35 + 1e-4)) + .35 * dot(mn, -vd), 0., 1.), deep = smoothstep(.47, .68, C.b), farK = smoothstep(900., 4200., R); sky *= mix(1., mix(.30, 1.95, form) * mix(1.2, .45, deep), .35 + .65 * farK);
        float sh = smoothstep(17., 5., h + 9. * (tint - .5)) * smoothstep(.3, 2.2, h); alb = mix(alb, vec3(.40, .35, .285) * (.6 + .8 * tint), sh * .85 * farK); vec3 c = alb * (up * (.75 + .55 * n.y) + hor * .55 * (1. - n.y * .5)) * sky * 1.55;
        float lit = mix(smoothstep(-.5, 5., uSunEl), smoothstep(-.35, .55, uSunEl - hz), smoothstep(.955, .985, -normalize(uSun.xz).y)) * smoothstep(-.4, .5, uSunEl); /* 해가 가리는 각(hz)은 118도 앞뒤로만 구워 둔 것 */ vec3 S = uSun; float nl = max(dot(n, S), 0.), thru = pow(max(dot(d, S), 0.), 3.) * wood;
        c += alb * uGlow * uGk * lit * (nl * 5.6 + thru * 1.6 * ao) * mix(.55, 1., ao);
        c += uGlow * uGk * smoothstep(.95, .25, textureLod(tC, uv + vec2(0., .006), 2.6).g) * smoothstep(-.6, .8, uSunEl) * near * wood * .085; // 해를 등진 능선 끝의 옅은 빛
        // 거리의 공기 + 골짜기 · 물가에 낮게 깔린 옅은 안개
        vec3 T = exp(-R * EXT), sc = airCol(d); c = c * T + sc * (1. - T) * .97;
        float val = smoothstep(.46, .74, C.b), w = vn(vec2(uv.x * 26. + uT * .004, el * 34.)) * .6 + vn(vec2(uv.x * 61. - uT * .006 + 7., el * 95.)) * .4; float low = exp(-max(h, 0.) / 38.) * .55 * mix(1., smoothstep(-4., 26., h), .7 * smoothstep(1., 6., uSunEl)) + exp(-max(h - 20., 0.) / 95.) * val * .75; float mist = 1. - exp(-R / 5200. * low * (.45 + 1.1 * w) * mix(1.05, .30, smoothstep(.2, 7., uSunEl)));
        c = mix(c, sc * .96 + uGlow * uGk * near * .05, min(mist, .72));
        c = mix(finish(c, gl_FragCoord.xy), uFogC, uFog); gl_FragColor = vec4(undo(c), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));r.frustumCulled=!1,r.renderOrder=-90,s.add(r)}let W=-9;return s.userData.set=(a,l,w=0,z=0,p=0)=>{const r=ce(a,z,p);t.uFog.value=w,t.uFogC.value.copy(Y[1]).lerp(Y[0],Math.min(1,Math.max(0,a*1.4))),t.uT.value=l,t.uSun.value.copy(r.sun),t.uSunEl.value=r.el;for(const o of _)t["u"+o[0].toUpperCase()+o.slice(1)].value.copy(r[o]);for(const o of["gk","disk","star"])t["u"+o[0].toUpperCase()+o.slice(1)].value=r[o];return ee(Math.abs(a-W)>.02),W=a,r},s.userData.U=t,s}export{ie as FACE,A as KEYS,fe as createBackdrop,ce as lookAt};
