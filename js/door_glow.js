import{DOORS as b}from"./plan.js?v=a2db5d6a1f";const p=1.25,m=3.4;function g(t,i){const n=i.axis==="x"?(t.z1-t.z0)/2:(t.x1-t.x0)/2,v=i.axis==="x"?(t.z0+t.z1)/2:(t.x0+t.x1)/2,a=t.h,e=(c,l,x)=>i.axis==="x"?[i.at+i.n*x,l,v+c]:[v+c,l,i.at+i.n*x],r=[],o=.012,s=n+p;r.push({k:0,p:[e(-s,0,o),e(s,0,o),e(s,a+p,o),e(-s,a+p,o)],uv:[[-s,0],[s,0],[s,a+p],[-s,a+p]]}),r.push({k:1,p:[e(-s,o,0),e(s,o,0),e(s,o,m),e(-s,o,m)],uv:[[-s,0],[s,0],[s,m],[-s,m]]});const u=i.deep;for(const c of[-1,1])r.push({k:2,p:[e(c*(n-o),0,0),e(c*(n-o),0,-u),e(c*(n-o),a,-u),e(c*(n-o),a,0)],uv:[[0,0],[u,0],[u,a],[0,a]]});return r.push({k:3,p:[e(-n,o,0),e(n,o,0),e(n,o,-u),e(-n,o,-u)],uv:[[-n,0],[n,0],[n,u],[-n,u]]}),{q:r,w:n,h:a}}function y(t,i,n=v=>v){const v=[{a:"wall",b:"stage",room:{axis:"x",at:35.82,n:-1,deep:2.36},col:"#ffd3a4",k:1},{a:"stage",b:"concert",room:{axis:"z",at:13.82,n:-1,deep:2.36},col:"#e6b0f2",k:.85}],a=[];for(const e of v){const r=b.find(f=>f.a===e.a&&f.b===e.b);if(!r||r.closed)continue;const{q:o,w:s,h:u}=g(r,e.room),c=[],l=[],x=[];for(const f of o)for(const w of[0,1,2,0,2,3])c.push(...f.p[w]),l.push(...f.uv[w]),x.push(f.k);const d=n(new t.BufferGeometry);d.setAttribute("position",new t.Float32BufferAttribute(c,3)),d.setAttribute("uv",new t.Float32BufferAttribute(l,2)),d.setAttribute("aK",new t.Float32BufferAttribute(x,1));const h=new t.Mesh(d,n(new t.ShaderMaterial({uniforms:{uC:{value:new t.Color(e.col).multiplyScalar(e.k)},uD:{value:new t.Vector2(s,u)}},vertexShader:"attribute float aK; varying vec2 vP; varying float vK; void main(){ vP = uv; vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform vec3 uC; uniform vec2 uD; varying vec2 vP; varying float vK;
        void main(){
          vec3 white = mix(uC, vec3(1.0, 0.95, 0.88), 0.55);
          vec3 c = vec3(0.0);
          if (vK < 0.5) {
            vec2 q = vec2(abs(vP.x) - uD.x, vP.y - uD.y); // 문 구멍까지(옆 · 위)
            if (q.x < 0.0 && q.y < 0.0) discard;
            float d = length(max(q, 0.0));
            float line = smoothstep(0.075, 0.055, d) * smoothstep(0.02, 0.035, d); // 문틀에서 조금 떨어진 가는 빛 줄
            float wash = exp(-d * 3.4) * 0.34 + exp(-d * 9.0) * 0.22;
            wash *= smoothstep(${p.toFixed(2)}, ${(p*.55).toFixed(2)}, d) * smoothstep(0.03, 0.08, d);
            c = white * line * 1.5 + uC * wash;
          } else if (vK < 1.5) {
            float side = max(abs(vP.x) - uD.x * (1.0 + 0.10 * vP.y), 0.0); // 문에서 새어 나온 빛이 앞으로 퍼짐
            c = uC * 0.17 * exp(-max(0.0, vP.y) * 0.9) * exp(-side * side * 5.0);
          } else if (vK < 2.5) {
            float up = vP.y / uD.y; // 통로 옆벽: 천장 틈에 숨은 빛이 벽을 타고 내려옴
            c = mix(uC, white, up * up) * (0.007 + 0.05 * up * up * up + 0.16 * smoothstep(0.95, 1.0, up)) * (0.35 + 0.65 * exp(-max(0.0, vP.x) * 0.9)); // 안쪽으로 갈수록 어둡게(지나갈 때 눈이 안 부시게)
          } else c = uC * 0.09 * exp(-max(0.0, vP.y) * 0.5) * (0.5 + 0.5 * pow(abs(vP.x) / uD.x, 2.0));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,transparent:!0,depthWrite:!1,blending:t.AdditiveBlending,side:t.DoubleSide})));h.name=`door-glow:${e.b}`,h.renderOrder=2,i(e.a,h),a.push(h)}return a}export{y as createDoorGlow,g as doorQuads};
