function le(t,o,s,v,c){const i=o.length,e=t.w/Math.max(1,i),m=i>1?(t.h-t.low)/(i-1):0,M=o.map((p,w)=>{const y=s(p.show),z=c(y),F=(w-(i-1)/2)*e,B=Math.min(t.k,e*.84/z.w);return{win:p,kind:y,text:v(y,p),u:F,x:t.x+Math.cos(t.a)*F,y:t.low+w*m,z:t.z-Math.sin(t.a)*F,a:t.a,k:B,wide:z.w*B,tall:z.h*B}});return{slot:t,pitch:e,rise:m,items:M}}function re(t,o,s=1){const v=(o.x-t.x)*Math.sin(t.a)+(o.z-t.z)*Math.cos(t.a);return v>t.d/2?1:v<-t.d/2?-1:s}function fe({slot:t,pitch:o,items:s}){const[v,c]=[Math.cos(t.a),Math.sin(t.a)],i=[];for(const e of[1,-1])for(const m of s){const M=e*t.d/4,[p,w]=[o/2,t.d/4];i.push({x:m.x+c*M,z:m.z+v*M,a:t.a+(e>0?0:Math.PI),y:m.y,box:[Math.abs(v)*p+Math.abs(c)*w,Math.abs(c)*p+Math.abs(v)*w,m.y+m.tall]})}return i}const[T,q]=["리센느 공식 인스타그램","박물관 트로피 모형"],ve={"2026-07-14":{file:"photos/win/20260714.webp",credit:T},"2026-07-25":{file:"photos/win/20260725.webp",credit:q},"2026-07-26":{file:"photos/win/20260726.webp",credit:T},"2026-08-08":{file:"photos/win/20260808.webp",credit:q},"2026-08-15":{file:"photos/win/20260815.webp",credit:q},"2026-08-16":{file:"photos/win/20260816.webp",credit:q},"2026-11-10":{file:"photos/pool/20261110_ig_18091744430702650_01.webp",credit:T},"2026-11-11":{file:"photos/pool/20261111_ig_18119892533063904_01.webp",credit:T},"2026-11-14":{file:"photos/win/20261114.webp",credit:T},"2026-11-15":{file:"photos/pool/20261115_ig_18111873554349038_01.webp",credit:T},"2026-11-22":{file:"photos/win/20261122.webp",credit:q}},g=.045;function de(t,o){const{THREE:s,own:v}=t,c=o.slot,i=c.w/2,e=c.d/2,[m,M]=[Math.cos(c.a),Math.sin(c.a)],p=(a,f,r)=>[m*a+M*r,f,-M*a+m*r],w=new s.Group;w.name="wall:win-stairs",w.position.set(c.x,0,c.z);const y=(a,f,r,u=0)=>{const n=new s.Mesh(v(a),v(f));return n.name=`win:${r}`,n.renderOrder=u,w.add(n),n},z={value:t.gainOf()};t.onGain(a=>z.value=a);const F=[],B=[],Y=[],E=(a,f,r)=>{const u=p(f[0],f[1],f[2]);for(const n of[0,1,2,0,2,3])F.push(...p(...a[n])),B.push(...u),Y.push(...r(...a[n]))},K=[],J=[],G=(a,f,r)=>{const[u,n,d]=[p(...a),p(...f),p(...r)];for(const[A,S]of[[u,-1],[n,-1],[n,1],[u,-1],[n,1],[u,1]])K.push(...A),J.push(d[0]*S,d[1]*S,d[2]*S)},_=.0015,x=.0055;o.items.forEach((a,f)=>{const r=a.u-o.pitch/2,u=a.u+o.pitch/2,n=a.y,d=f?o.items[f-1].y:g,A=(h,P)=>[h-a.u,n-P,0,0],S=(h,P)=>[9,n-P,0,0];E([[r,g,e],[u,g,e],[u,n,e],[r,n,e]],[0,0,1],A),E([[u,g,-e],[r,g,-e],[r,n,-e],[u,n,-e]],[0,0,-1],A),E([[r,n,e],[u,n,e],[u,n,-e],[r,n,-e]],[0,1,0],(h,P,W)=>[h-a.u,W,1,a.wide/2]),E([[r,d,-e],[r,d,e],[r,n,e],[r,n,-e]],[-1,0,0],S);const b=n+_;for(const h of[1,-1])G([r,n,h*(e+_)],[u,n,h*(e+_)],[0,x,0]),G([r,b,h*(e-x)],[u,b,h*(e-x)],[0,0,x]),f&&G([r+x,d,h*(e+_)],[r+x,n,h*(e+_)],[x,0,0]);G([r-_,n,-e],[r-_,n,e],[0,x,0]),G([r+x,b,-e],[r+x,b,e],[x,0,0]),f===o.items.length-1&&(E([[u,g,e],[u,g,-e],[u,n,-e],[u,n,e]],[1,0,0],S),G([u+_,n,e],[u+_,n,-e],[0,x,0]),G([u-x,b,e],[u-x,b,-e],[x,0,0]))});const l=.05,V=()=>[9,9,0,0];E([[-i+l,0,e-l],[i-l,0,e-l],[i-l,g,e-l],[-i+l,g,e-l]],[0,0,1],V),E([[i-l,0,l-e],[-i+l,0,l-e],[-i+l,g,l-e],[i-l,g,l-e]],[0,0,-1],V),E([[-i+l,0,l-e],[-i+l,0,e-l],[-i+l,g,e-l],[-i+l,g,l-e]],[-1,0,0],V),E([[i-l,0,e-l],[i-l,0,l-e],[i-l,g,l-e],[i-l,g,e-l]],[1,0,0],V);const D=new s.BufferGeometry;D.setAttribute("position",new s.Float32BufferAttribute(F,3)),D.setAttribute("normal",new s.Float32BufferAttribute(B,3)),D.setAttribute("aEdge",new s.Float32BufferAttribute(Y,4)),y(D,ue(t,z,o),"body");const $=new s.BufferGeometry;$.setAttribute("position",new s.Float32BufferAttribute(K,3)),$.setAttribute("aWide",new s.Float32BufferAttribute(J,3)),y($,se(t),"lines",1.5);const H={uFace:{value:c.a},uSway:{value:0},uNear:{value:0}},N=t.buildTrophies(s,t.trophyKit,o.items.map(a=>({kind:a.kind,text:a.text,x:0,y:a.y,z:0,a:0,k:a.k}))),j=[];for(const a of[N.mesh,N.glass]){if(!a)continue;const f=v(a.geometry),r=f.getAttribute("position").count,u=new Float32Array(r*3),n=new Float32Array(r*2);a.userData.ranges.forEach(([d,A],S)=>{const b=o.items[S],[h,,P]=p(b.u,0,0);for(let W=d;W<d+A;W++)u.set([h,P,S*.42],W*3),n.set([b.y,b.u],W*2)}),f.setAttribute("aPiv",new s.BufferAttribute(u,3)),f.setAttribute("aDeck",new s.BufferAttribute(n,2)),f.boundingSphere=new s.Sphere(new s.Vector3(0,(c.low+c.h)/2+.4,0),i+1),v(a.material),ie(a.material,H),a.material.uniforms.uAura&&a.material.uniforms.uAura.value.set(.34,.2,.22),j.push(a.material),t.onGain(d=>a.material.uniforms.uGain.value=d),w.add(a)}if(!t.MOBILE){const a=v(t.mirrorMat(N.mesh.material,{mid:[c.x,c.z],ax:[m,-M],half:[o.pitch/2,e]}));j.push(a),t.onGain(r=>a.uniforms.uGain.value=r);const f=new s.Mesh(N.mesh.geometry,a);f.name="win:mirror",f.renderOrder=1,w.add(f)}const Z=t.MOBILE?560:900,L=o.pitch*.92,k=.2,ee=t.textAtlas(o.items.map(a=>({w:L*Z,h:k*Z,draw:(f,r,u,n,d)=>ce(t,f,r,u,n,d,a.win)})),2048),te=[],ae=[];o.items.forEach((a,f)=>{const[r,u,n,d]=ee.uv(f),A=a.y-.022,S=A-k;for(const b of[1,-1]){const h=b*(e+.002),[P,W]=[a.u-b*L/2,a.u+b*L/2],C=[[P,S,h,r,u],[W,S,h,n,u],[W,A,h,n,d],[P,A,h,r,d]];for(const O of[0,1,2,0,2,3])te.push(...p(C[O][0],C[O][1],C[O][2])),ae.push(C[O][3],C[O][4])}});const U=new s.BufferGeometry;U.setAttribute("position",new s.Float32BufferAttribute(te,3)),U.setAttribute("uv",new s.Float32BufferAttribute(ae,2)),y(U,new s.MeshBasicMaterial({alphaMap:ee.tex,color:new s.Color("#f5f1ea"),transparent:!0,depthWrite:!1,toneMapped:!1}),"names",2);const X=1.5;y(new s.PlaneGeometry(1,1).rotateX(-Math.PI/2).scale(c.w+2*X,1,c.d+2*X).rotateY(c.a).translate(0,.006,0),new s.ShaderMaterial({uniforms:{uGain:z,uHalf:{value:new s.Vector2(i,e)},uAx:{value:new s.Vector2(m,-M)}},transparent:!0,depthWrite:!1,blending:s.AdditiveBlending,vertexShader:"varying vec2 vQ; void main() { vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
        uniform float uGain; uniform vec2 uHalf; uniform vec2 uAx; varying vec2 vQ;
        void main() {
          vec2 q = vec2(dot(vQ, uAx), dot(vQ, vec2(-uAx.y, uAx.x)));
          float d = length(max(abs(q) - uHalf, vec2(0.0)));
          float a = (0.045 * exp(-d * 6.0) + 0.012 * exp(-d * 2.0)) * smoothstep(${X.toFixed(1)}, 0.7, d);
          gl_FragColor = vec4(vec3(1.0, 0.66, 0.72) * a * uGain, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}),"floor",3);const oe=typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,R=new s.Vector3;let Q=0,I=0,ne=0;return{root:w,update(a,f,r=null){const u=Math.min(.1,Math.max(0,a-ne));if(ne=a,oe||(H.uSway.value=a*Math.PI*2/11),!f)return;f.getWorldPosition(R),H.uNear.value=r?Math.max(0,Math.min(2.8,Math.hypot(R.x-r.x,R.z-r.z)-.5)):0;const n=!Q;Q=re(c,R,Q||1);const d=Q>0?0:Math.PI;I=n||oe?d:I+(d-I)*(1-Math.exp(-u*3.2)),H.uFace.value=c.a+I;for(const A of j)A.uniforms.uYaw.value=c.a+I},tris:N.tris,atlas:N.atlas}}function ie(t,o){return t.uniforms={...t.uniforms,...o},t.vertexShader=t.vertexShader.replace("void main() {",`attribute vec3 aPiv; uniform float uFace; uniform float uSway; uniform float uNear; varying float vFade;
      vec3 yawBy(vec3 p, float a) { float c = cos(a); float q = sin(a); return vec3(p.x * c + p.z * q, p.y, p.z * c - p.x * q); }
      void main() {`).replace("vec3 pos = position; vec3 nor = normal;","float face = uFace + 0.2 * sin(uSway - aPiv.z); vec3 stand = vec3(aPiv.x, 0.0, aPiv.y); vec3 pos = yawBy(position, face) + stand; vec3 nor = yawBy(normal, face); vFade = uNear < 0.2 ? 1.0 : smoothstep(uNear * 0.72, uNear, distance((modelMatrix * vec4(stand, 1.0)).xz, cameraPosition.xz));"),t.fragmentShader=t.fragmentShader.replace("void main() {",`varying float vFade;
      void main() {
        if (vFade < 0.999 && vFade <= fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;`),t}function se(t){const{THREE:o}=t;return new o.ShaderMaterial({uniforms:{uFocal:t.FOCAL,uCol:{value:new o.Vector3(.86,.68,.53)}},transparent:!0,depthWrite:!1,side:o.DoubleSide,vertexShader:`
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
      }`})}function ce(t,o,s,v,c,i,e){const m=B=>"letterSpacing"in o&&(o.letterSpacing=`${B}px`);o.textAlign="center",m(i*.012),t.fit(o,e.show,400,i*.33,t.SERIF,c*.96),o.fillText(e.show,s+c/2,v+i*.45);let M=i*.17;const p=t.fmtDate(e.date),w=()=>o.font=`400 ${M}px ${t.SANS}`,y=()=>o.measureText(p).width+o.measureText(e.song).width+M*.9;m(i*.006),w(),y()>c&&(M*=c/y(),w());const z=o.measureText(p).width,F=s+(c-y())/2;o.textAlign="left",o.fillStyle="rgb(168,168,168)",o.fillText(p,F,v+i*.74),o.fillStyle="rgb(224,224,224)",o.fillText(e.song,F+z+M*.9,v+i*.74),m(0)}function ue(t,o,s){const{THREE:v}=t,c=t.wallSlot,i=c?c.show:{back:1,roof:1,depth:0};return new v.ShaderMaterial({uniforms:{uGain:o,uMap:{value:t.wallMap||null},uWall:{value:new v.Vector4(c?c.x-i.depth:0,c?c.z:0,i.back,i.roof)},uHas:{value:t.wallMap?1:0},uHalf:{value:s.pitch/2}},vertexShader:`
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
      }`})}export{ve as WIN_PICS,de as buildWinStairs,ce as drawTag,re as facing,le as layoutWinStairs,fe as stairSpots};
