function ce(t,o,s,v,c){const i=o.length,e=t.w/Math.max(1,i),p=i>1?(t.h-t.low)/(i-1):0,M=o.map((m,x)=>{const b=s(m.show),z=c(b),F=(x-(i-1)/2)*e,G=Math.min(t.k,e*.84/z.w);return{win:m,kind:b,text:v(b,m),u:F,x:t.x+Math.cos(t.a)*F,y:t.low+x*p,z:t.z-Math.sin(t.a)*F,a:t.a,k:G,wide:z.w*G,tall:z.h*G}});return{slot:t,pitch:e,rise:p,items:M}}function oe(t,o,s=1){const v=(o.x-t.x)*Math.sin(t.a)+(o.z-t.z)*Math.cos(t.a);return v>t.d/2?1:v<-t.d/2?-1:s}function ue({slot:t,pitch:o,items:s}){const[v,c]=[Math.cos(t.a),Math.sin(t.a)],i=[];for(const e of[1,-1])for(const p of s){const M=e*t.d/4,[m,x]=[o/2,t.d/4];i.push({x:p.x+c*M,z:p.z+v*M,a:t.a+(e>0?0:Math.PI),y:p.y,box:[Math.abs(v)*m+Math.abs(c)*x,Math.abs(c)*m+Math.abs(v)*x,p.y+p.tall]})}return i}const g=.045;function le(t,o){const{THREE:s,own:v}=t,c=o.slot,i=c.w/2,e=c.d/2,[p,M]=[Math.cos(c.a),Math.sin(c.a)],m=(a,f,r)=>[p*a+M*r,f,-M*a+p*r],x=new s.Group;x.name="wall:win-stairs",x.position.set(c.x,0,c.z);const b=(a,f,r,u=0)=>{const n=new s.Mesh(v(a),v(f));return n.name=`win:${r}`,n.renderOrder=u,x.add(n),n},z={value:t.gainOf()};t.onGain(a=>z.value=a);const F=[],G=[],X=[],E=(a,f,r)=>{const u=m(f[0],f[1],f[2]);for(const n of[0,1,2,0,2,3])F.push(...m(...a[n])),G.push(...u),X.push(...r(...a[n]))},Y=[],K=[],_=(a,f,r)=>{const[u,n,d]=[m(...a),m(...f),m(...r)];for(const[A,S]of[[u,-1],[n,-1],[n,1],[u,-1],[n,1],[u,1]])Y.push(...A),K.push(d[0]*S,d[1]*S,d[2]*S)},B=.0015,w=.0055;o.items.forEach((a,f)=>{const r=a.u-o.pitch/2,u=a.u+o.pitch/2,n=a.y,d=f?o.items[f-1].y:g,A=(h,P)=>[h-a.u,n-P,0,0],S=(h,P)=>[9,n-P,0,0];E([[r,g,e],[u,g,e],[u,n,e],[r,n,e]],[0,0,1],A),E([[u,g,-e],[r,g,-e],[r,n,-e],[u,n,-e]],[0,0,-1],A),E([[r,n,e],[u,n,e],[u,n,-e],[r,n,-e]],[0,1,0],(h,P,W)=>[h-a.u,W,1,a.wide/2]),E([[r,d,-e],[r,d,e],[r,n,e],[r,n,-e]],[-1,0,0],S);const y=n+B;for(const h of[1,-1])_([r,n,h*(e+B)],[u,n,h*(e+B)],[0,w,0]),_([r,y,h*(e-w)],[u,y,h*(e-w)],[0,0,w]),f&&_([r+w,d,h*(e+B)],[r+w,n,h*(e+B)],[w,0,0]);_([r-B,n,-e],[r-B,n,e],[0,w,0]),_([r+w,y,-e],[r+w,y,e],[w,0,0]),f===o.items.length-1&&(E([[u,g,e],[u,g,-e],[u,n,-e],[u,n,e]],[1,0,0],S),_([u+B,n,e],[u+B,n,-e],[0,w,0]),_([u-w,y,e],[u-w,y,-e],[w,0,0]))});const l=.05,I=()=>[9,9,0,0];E([[-i+l,0,e-l],[i-l,0,e-l],[i-l,g,e-l],[-i+l,g,e-l]],[0,0,1],I),E([[i-l,0,l-e],[-i+l,0,l-e],[-i+l,g,l-e],[i-l,g,l-e]],[0,0,-1],I),E([[-i+l,0,l-e],[-i+l,0,e-l],[-i+l,g,e-l],[-i+l,g,l-e]],[-1,0,0],I),E([[i-l,0,e-l],[i-l,0,l-e],[i-l,g,l-e],[i-l,g,e-l]],[1,0,0],I);const O=new s.BufferGeometry;O.setAttribute("position",new s.Float32BufferAttribute(F,3)),O.setAttribute("normal",new s.Float32BufferAttribute(G,3)),O.setAttribute("aEdge",new s.Float32BufferAttribute(X,4)),b(O,se(t,z,o),"body");const Q=new s.BufferGeometry;Q.setAttribute("position",new s.Float32BufferAttribute(Y,3)),Q.setAttribute("aWide",new s.Float32BufferAttribute(K,3)),b(Q,re(t),"lines",1.5);const V={uFace:{value:c.a},uSway:{value:0},uNear:{value:0}},N=t.buildTrophies(s,t.trophyKit,o.items.map(a=>({kind:a.kind,text:a.text,x:0,y:a.y,z:0,a:0,k:a.k}))),R=[];for(const a of[N.mesh,N.glass]){if(!a)continue;const f=v(a.geometry),r=f.getAttribute("position").count,u=new Float32Array(r*3),n=new Float32Array(r*2);a.userData.ranges.forEach(([d,A],S)=>{const y=o.items[S],[h,,P]=m(y.u,0,0);for(let W=d;W<d+A;W++)u.set([h,P,S*.42],W*3),n.set([y.y,y.u],W*2)}),f.setAttribute("aPiv",new s.BufferAttribute(u,3)),f.setAttribute("aDeck",new s.BufferAttribute(n,2)),f.boundingSphere=new s.Sphere(new s.Vector3(0,(c.low+c.h)/2+.4,0),i+1),v(a.material),ne(a.material,V),a.material.uniforms.uAura&&a.material.uniforms.uAura.value.set(.34,.2,.22),R.push(a.material),t.onGain(d=>a.material.uniforms.uGain.value=d),x.add(a)}if(!t.MOBILE){const a=v(t.mirrorMat(N.mesh.material,{mid:[c.x,c.z],ax:[p,-M],half:[o.pitch/2,e]}));R.push(a),t.onGain(r=>a.uniforms.uGain.value=r);const f=new s.Mesh(N.mesh.geometry,a);f.name="win:mirror",f.renderOrder=1,x.add(f)}const U=t.MOBILE?560:900,$=o.pitch*.92,J=.2,Z=t.textAtlas(o.items.map(a=>({w:$*U,h:J*U,draw:(f,r,u,n,d)=>ie(t,f,r,u,n,d,a.win)})),2048),k=[],ee=[];o.items.forEach((a,f)=>{const[r,u,n,d]=Z.uv(f),A=a.y-.022,S=A-J;for(const y of[1,-1]){const h=y*(e+.002),[P,W]=[a.u-y*$/2,a.u+y*$/2],C=[[P,S,h,r,u],[W,S,h,n,u],[W,A,h,n,d],[P,A,h,r,d]];for(const q of[0,1,2,0,2,3])k.push(...m(C[q][0],C[q][1],C[q][2])),ee.push(C[q][3],C[q][4])}});const j=new s.BufferGeometry;j.setAttribute("position",new s.Float32BufferAttribute(k,3)),j.setAttribute("uv",new s.Float32BufferAttribute(ee,2)),b(j,new s.MeshBasicMaterial({alphaMap:Z.tex,color:new s.Color("#f5f1ea"),transparent:!0,depthWrite:!1,toneMapped:!1}),"names",2);const L=1.5;b(new s.PlaneGeometry(1,1).rotateX(-Math.PI/2).scale(c.w+2*L,1,c.d+2*L).rotateY(c.a).translate(0,.006,0),new s.ShaderMaterial({uniforms:{uGain:z,uHalf:{value:new s.Vector2(i,e)},uAx:{value:new s.Vector2(p,-M)}},transparent:!0,depthWrite:!1,blending:s.AdditiveBlending,vertexShader:"varying vec2 vQ; void main() { vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
        uniform float uGain; uniform vec2 uHalf; uniform vec2 uAx; varying vec2 vQ;
        void main() {
          vec2 q = vec2(dot(vQ, uAx), dot(vQ, vec2(-uAx.y, uAx.x)));
          float d = length(max(abs(q) - uHalf, vec2(0.0)));
          float a = (0.045 * exp(-d * 6.0) + 0.012 * exp(-d * 2.0)) * smoothstep(${L.toFixed(1)}, 0.7, d);
          gl_FragColor = vec4(vec3(1.0, 0.66, 0.72) * a * uGain, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),"floor",3);const te=typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,D=new s.Vector3;let H=0,T=0,ae=0;return{root:x,update(a,f,r=null){const u=Math.min(.1,Math.max(0,a-ae));if(ae=a,te||(V.uSway.value=a*Math.PI*2/11),!f)return;f.getWorldPosition(D),V.uNear.value=r?Math.max(0,Math.min(2.8,Math.hypot(D.x-r.x,D.z-r.z)-.5)):0;const n=!H;H=oe(c,D,H||1);const d=H>0?0:Math.PI;T=n||te?d:T+(d-T)*(1-Math.exp(-u*3.2)),V.uFace.value=c.a+T;for(const A of R)A.uniforms.uYaw.value=c.a+T},tris:N.tris,atlas:N.atlas}}function ne(t,o){return t.uniforms={...t.uniforms,...o},t.vertexShader=t.vertexShader.replace("void main() {",`attribute vec3 aPiv; uniform float uFace; uniform float uSway; uniform float uNear; varying float vFade;
      vec3 yawBy(vec3 p, float a) { float c = cos(a); float q = sin(a); return vec3(p.x * c + p.z * q, p.y, p.z * c - p.x * q); }
      void main() {`).replace("vec3 pos = position; vec3 nor = normal;","float face = uFace + 0.2 * sin(uSway - aPiv.z); vec3 stand = vec3(aPiv.x, 0.0, aPiv.y); vec3 pos = yawBy(position, face) + stand; vec3 nor = yawBy(normal, face); vFade = uNear < 0.2 ? 1.0 : smoothstep(uNear * 0.72, uNear, distance((modelMatrix * vec4(stand, 1.0)).xz, cameraPosition.xz));"),t.fragmentShader=t.fragmentShader.replace("void main() {",`varying float vFade;
      void main() {
        if (vFade < 0.999 && vFade <= fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;`),t}function re(t){const{THREE:o}=t;return new o.ShaderMaterial({uniforms:{uFocal:t.FOCAL,uCol:{value:new o.Vector3(.86,.68,.53)}},transparent:!0,depthWrite:!1,side:o.DoubleSide,vertexShader:`
      attribute vec3 aWide; uniform float uFocal; varying float vA;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        float half_ = length(aWide);
        float want = max(half_, 0.7 * distance(w.xyz, cameraPosition) / uFocal);
        vA = half_ / want;
        w.xyz += mat3(modelMatrix) * aWide * (want / half_);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,fragmentShader:`
      uniform vec3 uCol; varying float vA;
      void main() {
        gl_FragColor = vec4(uCol, 0.25 + 0.75 * vA);
        #include <colorspace_fragment>
      }`})}function ie(t,o,s,v,c,i,e){const p=G=>"letterSpacing"in o&&(o.letterSpacing=`${G}px`);o.textAlign="center",p(i*.012),t.fit(o,e.show,400,i*.33,t.SERIF,c*.96),o.fillText(e.show,s+c/2,v+i*.45);let M=i*.17;const m=t.fmtDate(e.date),x=()=>o.font=`400 ${M}px ${t.SANS}`,b=()=>o.measureText(m).width+o.measureText(e.song).width+M*.9;p(i*.006),x(),b()>c&&(M*=c/b(),x());const z=o.measureText(m).width,F=s+(c-b())/2;o.textAlign="left",o.fillStyle="rgb(168,168,168)",o.fillText(m,F,v+i*.74),o.fillStyle="rgb(224,224,224)",o.fillText(e.song,F+z+M*.9,v+i*.74),p(0)}function se(t,o,s){const{THREE:v}=t,c=t.wallSlot,i=c?c.show:{back:1,roof:1,depth:0};return new v.ShaderMaterial({uniforms:{uGain:o,uMap:{value:t.wallMap||null},uWall:{value:new v.Vector4(c?c.x-i.depth:0,c?c.z:0,i.back,i.roof)},uHas:{value:t.wallMap?1:0},uHalf:{value:s.pitch/2}},vertexShader:`
      attribute vec4 aEdge; varying vec4 vE; varying vec3 vN; varying vec3 vW;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vE = aEdge; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
      uniform float uGain; uniform sampler2D uMap; uniform vec4 uWall; uniform float uHas; uniform float uHalf; varying vec4 vE; varying vec3 vN; varying vec3 vW;
      // 동쪽 진열 벽을 흐리게
      vec3 wallAt(vec3 p, vec3 r) {
        if (uHas < 0.5 || r.x < 0.02) return vec3(0.0);
        vec3 h = p + r * ((uWall.x - p.x) / r.x);
        vec2 uv = vec2((h.z - uWall.y) / uWall.z + 0.5, h.y / uWall.w);
        vec2 e = smoothstep(vec2(-0.02), vec2(0.03), uv) * smoothstep(vec2(1.02), vec2(0.97), uv);
        return texture2D(uMap, uv).rgb * e.x * e.y;
      }
      void main() {
        vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);
        vec3 r = reflect(-v, n);
        float fr = 0.05 + 0.95 * pow(max(0.0, 1.0 - max(dot(n, v), 0.0)), 5.0);
        vec3 col = vec3(0.0075, 0.008, 0.0135) + wallAt(vW, r) * (0.16 + 1.1 * fr) + vec3(0.05, 0.055, 0.1) * fr * smoothstep(-0.2, 0.5, r.y);
        if (vE.z > 0.5) {
          float q = length(vE.xy);
          col *= mix(0.22, 1.0, smoothstep(vE.w * 0.75, vE.w * 1.8 + 0.05, q));
        } else {
          float e = max(0.0, vE.y);
          col += vec3(1.0, 0.77, 0.63) * (0.045 * exp(-e * 15.0) + 0.013 * exp(-e * 2.6));
          float px = max(fwidth(vE.x), 0.0008); // 칸 사이 가는 이음 선
          col *= 1.0 - 0.6 * smoothstep(px * 1.5, 0.0, abs(uHalf - abs(vE.x))) * step(vE.x, 5.0);
        }
        gl_FragColor = vec4(col * uGain, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}export{le as buildWinStairs,ie as drawTag,oe as facing,ce as layoutWinStairs,ue as stairSpots};
