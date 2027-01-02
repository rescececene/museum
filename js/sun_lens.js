import*as s from"three";import{RISE as y}from"./sunrise_count.js?v=6b95bd040b";const k=y-5*6e4,S=y+10*6e4,C=e=>Math.max(0,Math.min(1,(e-k)/1500,(S-e)/1500)),R=`precision highp float; varying vec2 q; uniform vec3 uSun, uGlow, uHs, uHa, uSea, uFogC; uniform float uT, uFog, uDisk, uK, uPx, uRing; uniform vec2 uAim; uniform sampler2D uSky;
  float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), f.x), f.y); }
  float fb(vec2 p){ return vn(p) * .55 + vn(p * 2.1 + 3.7) * .3 + vn(p * 4.3 + 9.1) * .15; }
  vec3 baked(float az, float h){ return texture2D(uSky, vec2(az / 6.2831853 + .5, sqrt(clamp(h, 0., 1.)))).rgb; }
  void main(){
    float r = length(q), aa = 2. / uPx; if (r > 1.) discard;
    const float DEG = .01745329; float FOV = 1.95, dip = -.19; // 여기서는 모두 '도'
    float az = uAim.x + q.x * FOV, el = uAim.y + q.y * FOV, dx = az - atan(uSun.x, -uSun.z) / DEG, sel = asin(uSun.y) / DEG;
    float h = max(el - dip, 0.), low = exp(-h / .55), up = smoothstep(.6, 4., sel), wet = smoothstep(-1., .8, sel);
    float hz = dip + (vn(vec2(az * 6. + uT * .10, uT * .22)) - .5) * .016;
    // 하늘: 눈부심을 줄인 망원경처럼 깊은 주황 → 위로 갈수록 가라앉은 장밋빛. 큰 화면의 하늘빛도 섞음
    vec3 bk = baked(az * DEG, h * DEG), sky = mix(vec3(.86, .285, .062), vec3(.47, .150, .115), smoothstep(0., 3.4, h)); sky = mix(sky, bk * vec3(.86, .52, .36), .30 + .45 * up); sky *= .72 + .28 * wet;
    float ln = fb(vec2(az * .42 + 4., h * 6.5 + 1.3)), band = smoothstep(.50, .74, ln) * smoothstep(.10, .45, h) * (1. - .7 * up); sky = mix(sky, sky * vec3(.74, .62, .74), band * .55); // 얇은 구름 띠
    // 해: 가운데는 밝은 금빛, 가장자리로 갈수록 붉은 주황 · 낮게 걸리면 세로로 살짝 눌리고 공기에 일렁임
    float sh = (vn(vec2(h * 10. - uT * .8, uT * .45)) - .5) * .040 * low, sq = 1. + .08 * exp(-max(sel + .35, 0.) / 1.1), sd = length(vec2(dx + sh, (el - sel) * sq));
    float mu = sqrt(max(1. - sd * sd, 0.)); vec3 sun = mix(vec3(1., .46, .085), vec3(1., .86, .50), pow(mu, .62)); sun = mix(sun, vec3(1., .95, .80), up * .75); sun *= mix(vec3(1., .74, .48), vec3(1.), smoothstep(.0, 1.3, h)); sun = mix(sun, sun * vec3(.93, .70, .55), band * .55);
    sky += uGlow * uDisk * (.30 * exp(-sd * .85) + .26 * exp(-max(sd - 1., 0.) * 5.)) * vec3(1., .66, .42) * smoothstep(-1.4, -.4, sel);
    sky = mix(sky, sun, smoothstep(1. + aa * FOV, 1. - aa * FOV, sd) * uDisk);
    // 바다: 가로로 길게 누운 물결, 멀수록 촘촘하고 옅게
    float dn = max(hz - el, 0.), far = exp(-dn * 2.2), y = log(dn + .09); vec2 p = vec2(az * (1.1 + 1.5 * far), y * 5.2);
    float wv = fb(p * vec2(1., 1.) + vec2(uT * .07, uT * .34)) * .6 + fb(p * vec2(2.4, 1.9) + vec2(-uT * .11, uT * .52)) * .4, am = 1. - .72 * far;
    vec3 lit = mix(vec3(.66, .235, .085), bk * vec3(.80, .50, .36), .35), deep = mix(vec3(.150, .062, .060), uSea, .30); vec3 sea = mix(deep, lit, clamp(.5 + (wv - .47) * 3.4 * am + .42 * far, 0., 1.)); sea *= .74 + .26 * wet;
    float wd = .34 + dn * .34, path = exp(-pow(dx / wd, 2.)) * wet * uDisk, brk = smoothstep(.44, .60, wv + .10 * far); sea = mix(sea, vec3(1., .66, .26), path * (.16 + .74 * brk)); // 해 아래로 난 빛길: 물결 사이로 끊어짐
    vec3 col = mix(sea, sky, smoothstep(hz - aa * FOV, hz + aa * FOV, el)); col *= 1. - .10 * exp(-abs(el - hz) * 34.) * (1. - path); // 먼 수평선은 가는 선으로
    col = mix(max(col, 0.), uFogC, uFog * .92); col *= 1. - .30 * smoothstep(.60, 1., r); // 렌즈 가장자리는 살짝 어둡게
    float ring = smoothstep(1. - uRing - aa, 1. - uRing + aa, r); col = mix(col, vec3(.90, .80, .66), ring * .85); col += (h1(gl_FragCoord.xy) - .5) / 255.;
    gl_FragColor = vec4(col, smoothstep(1., 1. - 2. * aa, r) * uK);
    #include <colorspace_fragment>
  }`;function V({renderer:e,hud:b=document.querySelector("#hud")}){const u=document.createElement("div");u.id="sunLens",u.hidden=!0,u.setAttribute("aria-hidden","true"),b.append(u);let o=null,i=null,m=!1,n=0,v=0,a=null,p=!1;const h=new s.OrthographicCamera(-1,1,1,-1,0,1),x=new s.Vector4,d=new s.Vector2,F=t=>{o=new s.ShaderMaterial({transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,fog:!1,uniforms:{uSun:t.uSun,uGlow:t.uGlow,uHs:t.uHs,uHa:t.uHa,uSea:t.uSea,uFogC:t.uFogC,uT:t.uT,uFog:t.uFog,uDisk:t.uDisk,uSky:t.uSky,uK:{value:0},uPx:{value:256},uRing:{value:.02},uAim:{value:d}},vertexShader:"varying vec2 q; void main(){ q = position.xy; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:R}),i=new s.Scene;const l=new s.Mesh(new s.PlaneGeometry(2,2),o);l.frustumCulled=!1,i.add(l),e.compileAsync(i,h).then(()=>m=!0,()=>m=!0)};return{draw(t,l,r){const z=l&&r?C(t):0;if(p=!1,!o){l&&r&&t>k-4e4&&t<S&&F(r.back.userData.U);return}if(n=z,u.hidden!==!(n>0)&&(u.hidden=!(n>0),a=null,v=0),!n||!m)return;if(v++%8===0){const c=u.getBoundingClientRect(),w=e.domElement.getBoundingClientRect();a=getComputedStyle(u).visibility==="hidden"||c.width<8?null:{x:c.left-w.left,y:w.bottom-c.bottom,w:c.width}}if(!a)return;const f=o.uniforms.uSun.value,g=Math.PI/180,D=Math.asin(f.y)/g;d.set(Math.atan2(f.x,-f.z)/g,Math.max(.62,D-.35)),o.uniforms.uK.value=n,o.uniforms.uPx.value=a.w*e.getPixelRatio(),o.uniforms.uRing.value=5/a.w;const T=e.autoClear;e.getViewport(x),e.autoClear=!1,e.setRenderTarget(null),e.setViewport(a.x,a.y,a.w,a.w),e.render(i,h),e.setViewport(x),e.autoClear=T,p=!0},state:()=>p?{k:n,...a}:null}}export{k as LENS_FROM,S as LENS_TO,V as createSunLens,C as lensAt};
