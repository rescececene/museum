import{ART_DOT as ve,ART_N as ce,ART_URL as fe,KINDS as M}from"./show_react.js?v=f9b216d4fc";const oe=4.6,N=6.13,xe='system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif',pe=5;function me(u){const{THREE:r,own:g,S:T}=u,y=new r.Group;y.name="concert:show",y.visible=!1,u.group.add(y);const G=e=>new r.Color(e),h={value:0},K="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",Y=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`,V=`uniform float uT; varying vec2 vUv;
    float led(vec2 n) { vec2 g = fract(vUv * n) - 0.5; float k = clamp(1.25 - fwidth(vUv.x * n.x) * 1.9, 0.0, 1.0); return mix(1.0, 0.72 + 0.5 * smoothstep(0.6, 0.2, length(g)), k); }
    vec3 night(float side) {
      vec2 p = vec2(vUv.x * side, vUv.y);
      float a = sin(p.x * 2.3 + uT * 0.17 + 1.6 * sin(p.y * 2.4 - uT * 0.12));
      float b = sin(p.x * 3.1 - p.y * 2.6 - uT * 0.14 + sin(p.x * 1.3 + uT * 0.09));
      vec3 c = mix(vec3(0.012, 0.007, 0.034), vec3(0.085, 0.026, 0.13), smoothstep(-0.7, 1.0, a) * (1.0 - 0.6 * vUv.y));
      return c + vec3(0.022, 0.03, 0.115) * smoothstep(-0.2, 1.0, b) * (0.25 + 0.75 * vUv.y);
    }`,s={uT:h,uLv:{value:0},uLvC:{value:G(M[0].col)},uHit:{value:0},uHitC:{value:G(M[0].col)},uHot:{value:0},uTxt:{value:null},uTip:{value:0}},J=(e,t,a)=>(e.position.copy(t.position),e.quaternion.copy(t.quaternion),e.translateZ(a),e.updateMatrixWorld(!0),e),L=J(new r.Mesh(g(new r.PlaneGeometry(oe,N)),g(new r.ShaderMaterial({uniforms:s,vertexShader:K,fragmentShader:`${V}
      uniform float uLv, uHit, uHot, uTip; uniform vec3 uLvC, uHitC; uniform sampler2D uTxt;
      void main(){
        vec3 c = night(1.0) * (1.0 + 0.9 * uHot);
        float h = uLv * 0.94 + (0.010 * sin(vUv.x * 7.0 + uT * 1.2) + 0.007 * sin(vUv.x * 15.0 - uT * 1.7)) * smoothstep(0.0, 0.06, uLv);
        float in1 = smoothstep(h + 0.006, h - 0.006, vUv.y) * step(0.003, uLv);
        float up = clamp(vUv.y / max(h, 0.02), 0.0, 1.0);
        c += uLvC * in1 * (0.05 + 0.3 * up * up);
        c += uLvC * exp(-abs(vUv.y - h) * 46.0) * 0.4 * smoothstep(0.0, 0.03, uLv);
        c += uHitC * uHit * (0.08 + 0.55 * exp(-vUv.y * 2.4));
        vec4 tx = texture2D(uTxt, vUv);
        c = mix(c, tx.rgb, tx.a * uTip);
        gl_FragColor = vec4(c * led(vec2(184.0, 245.0)), 1.0);${Y}}`}))),u.sides[0],.012);L.name="concert:show-left",y.add(L);const E=u.mobile?72:110,C=g(new r.InstancedBufferGeometry);C.setAttribute("position",new r.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)),C.setIndex([0,1,2,0,2,3]);const W=(e,t)=>{const a=new r.InstancedBufferAttribute(new Float32Array(E*t),t).setUsage(r.DynamicDrawUsage);return C.setAttribute(e,a),a},b=W("iA",4),ee=W("iB",4),te=W("iP",3);b.array.fill(-1e6),C.instanceCount=E;const j={uT:h,uMap:{value:null},uM:{value:L.matrixWorld}},k=new r.Mesh(C,g(new r.ShaderMaterial({uniforms:j,vertexShader:`attribute vec4 iA, iB; attribute vec3 iP; uniform float uT; uniform mat4 uM; varying vec2 vQ; varying float vA, vLow;
      void main(){
        float t = (uT - iA.x) / iA.y;
        vQ = vec2((position.x + 0.5 + iA.w) / ${ce.toFixed(1)}, position.y + 0.5);
        vA = 0.0; vLow = 1.0;
        if (t <= 0.0 || t >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float s = iA.z * 6.2832;
        float age = uT - iA.x;
        float born = min(1.0, age / 0.32);
        float pop = born * (1.0 + 0.42 * sin(born * 3.1416)); // 통 튀며 커짐
        float k = iA.w; // 0 · 1 하트 · 2 반짝임 · 3 폭죽 · 4 물방울 · 5 빛 방울
        float beat = k < 1.5 ? 1.0 + 0.07 * pow(max(0.0, sin(age * 4.6 + s)), 3.0) // 하트는 두근
          : k < 2.5 ? 0.82 + 0.26 * abs(sin(age * 2.7 + s)) // 반짝임은 반짝
          : k < 3.5 ? 0.42 + 0.72 * smoothstep(0.06, 0.34, t) // 폭죽은 올라가며 활짝
          : 1.0;
        float rot = k < 1.5 ? 0.17 * sin(s + age * 1.4) : k < 2.5 ? 0.22 * sin(s + age * 0.7) : k < 3.5 ? s + age * 0.22 : 0.07 * sin(s + age * 1.1);
        vec2 q = position.xy * iB.y * pop * beat;
        q = vec2(q.x * cos(rot) - q.y * sin(rot), q.x * sin(rot) + q.y * cos(rot));
        float rise = t * (0.72 + 0.28 * t);
        vA = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.78, 1.0, t));
        if (iB.w < 0.5) {
          vec3 l = vec3(iB.x * ${oe.toFixed(2)} + iB.z * sin(s + age * 1.25), mix(${(-N/2-.55).toFixed(3)}, ${(N/2+2.3).toFixed(3)}, rise), 0.06 + 1.1 * t * t); // 위로 갈수록 스크린 밖으로 살짝 나옴
          l.xy += q;
          vLow = l.y + ${(N/2).toFixed(3)}; // 스크린 아래 끝에서 솟아남
          gl_Position = projectionMatrix * viewMatrix * uM * vec4(l, 1.0);
        } else {
          vec3 c = iP + vec3(iB.z * 1.5 * sin(s + age * 0.9), rise * 9.5, 0.4 * cos(s + age * 0.7));
          vec4 mv = viewMatrix * vec4(c, 1.0);
          mv.xy += q;
          gl_Position = projectionMatrix * mv;
        }
      }`,fragmentShader:`uniform sampler2D uMap; varying vec2 vQ; varying float vA, vLow;
      void main(){
        if (vLow < 0.0) discard;
        vec4 c = texture2D(uMap, vQ);
        float a = c.a * vA * smoothstep(0.0, 0.25, vLow);
        if (a < 0.004) discard;
        gl_FragColor = vec4(c.rgb * 0.94, a);
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1})));k.frustumCulled=!1,k.renderOrder=6,k.name="concert:show-shapes",y.add(k);let O=!1;function ie(){if(j.uMap.value)return;const e=g(new r.TextureLoader().load(fe,()=>O=!0));e.colorSpace=r.SRGBColorSpace,e.anisotropy=4,j.uMap.value=e}let Q=0,I=0;const c=(e,t)=>e+Math.random()*(t-e);function R(e,{delay:t=0,side:a=!1,x:l=c(-.34,.34),size:n=c(1.9,2.5),dot:o=!1}={}){const A=o?[ve]:M[e].art,i=Q;Q=(Q+1)%E;const d=a?c(5.5,7.5):c(4.4,5.8);b.setXYZW(i,h.value+t,d,Math.random(),A[Math.floor(Math.random()*A.length)]),ee.setXYZW(i,l,n,c(.1,.34),a?1:0);const S=Math.random()<.5;te.setXYZ(i,S?c(T.x1-3.4,T.x1+.8):c(T.x0-.8,T.x0+3.4),T.h-.6,c(T.z0-.4,T.z0+2.4)),b.needsUpdate=ee.needsUpdate=te.needsUpdate=!0,I=Math.max(I,h.value+t+d)}function re(e,t){const a=c(-.32,.32);R(e,{x:a});for(let l=0;l<t;l++)R(e,{x:Math.max(-.44,Math.min(.44,a+c(-.24,.24))),size:l%2?c(.5,.85):c(.85,1.35),delay:.12+l*.13+Math.random()*.1,dot:l%2===1})}const x=768,f=1024,p={uT:h,uTxt:{value:null},uBar:{value:new r.Vector4(0,0,0,0)},uP:{value:0},uIn:{value:1}},X=J(new r.Mesh(L.geometry,g(new r.ShaderMaterial({uniforms:p,vertexShader:K,fragmentShader:`${V}
      uniform sampler2D uTxt; uniform vec4 uBar; uniform float uP, uIn;
      void main(){
        vec3 c = night(-1.0);
        vec4 tx = texture2D(uTxt, vUv);
        c = mix(c, tx.rgb * 0.95, tx.a * uIn);
        if (uBar.w > 0.0) { // 얼마나 지났나(가는 줄)
          float y = smoothstep(uBar.w, uBar.w * 0.4, abs(vUv.y - uBar.z)) * step(uBar.x, vUv.x) * step(vUv.x, uBar.y);
          c = mix(c, vUv.x < mix(uBar.x, uBar.y, uP) ? vec3(1.0, 0.36, 0.62) : vec3(0.16, 0.13, 0.24), y * uIn);
        }
        gl_FragColor = vec4(c * led(vec2(184.0, 245.0)), 1.0);${Y}}`}))),u.sides[1],.012);X.name="concert:show-right",y.add(X);const ae=u.canvas(x,f),le=u.canvas(x,f);p.uTxt.value=g(u.tex(ae)),s.uTxt.value=g(u.tex(le));const w=(e,t)=>`${e} ${t}px ${xe}`;function H(e,t,a,l){const n=[];for(const A of String(t).split(`
`)){let i="";for(const d of A.split(/(\s+)/))for(e.measureText(i+d).width<=a||!i.trim()?i+=d:(n.push(i.trimEnd()),i=d.trimStart());e.measureText(i).width>a;){let S=i.length-1;for(;S>1&&e.measureText(i.slice(0,S)).width>a;)S--;n.push(i.slice(0,S)),i=i.slice(S)}n.push(i.trimEnd())}if(n.length<=l)return n;let o=n[l-1];for(;o&&e.measureText(`${o}…`).width>a;)o=o.slice(0,-1);return[...n.slice(0,l-1),`${o}…`]}const U=64;function se(e){const t=ae.getContext("2d");t.clearRect(0,0,x,f),t.textBaseline="alphabetic",t.textAlign="left",p.uBar.value.w=0;const a=x-U*2;if(e.say){let n=168,o;do n-=8,t.font=w(800,n),o=H(t,e.say,a,99);while(n>60&&(o.length*n*1.24>f-250||o.some(d=>t.measureText(d).width>a)));o=H(t,e.say,a,Math.max(1,Math.floor((f-250)/(n*1.24)))),t.fillStyle="#fff6ee",t.textAlign="center";let A=(f-150)/2-o.length*n*1.24/2+n*.98;for(const d of o)t.fillText(d,x/2,A),A+=n*1.24;const i=e.next[0]||e.title;i&&(t.font=w(500,46),t.fillStyle="#b9a9d6",t.fillText(H(t,`${e.next[0]?"다음":"지금"}  ${i}`,a,1)[0],x/2,f-78));return}let l=128;t.font=w(700,48),t.fillStyle="#ff9ec8",t.fillText(e.top||"지금",U,l),l+=36,t.font=w(800,92),t.fillStyle="#ffffff";for(const n of H(t,e.title||"리센느 영상",a,3))l+=104,t.fillText(n,U,l);if(e.bar&&(l+=70,p.uBar.value.set(U/x,1-U/x,1-l/f,.0062)),e.next.length){l=Math.max(l+150,610),t.font=w(700,48),t.fillStyle="#ff9ec8",t.fillText("다음",U,l),t.font=w(500,60),t.fillStyle="#e6dcf4",l+=14;for(const n of e.next.slice(0,Math.min(3,Math.floor((f-60-l)/88))))l+=88,t.fillText(H(t,n,a,1)[0],U,l)}}let ne="",P=null;function ue(){const e=le.getContext("2d");e.clearRect(0,0,x,f),e.textAlign="center",e.fillStyle="#efe4ff",e.font=w(700,66),e.fillText("마음에 드는 순간",x/2,f*.45),e.fillText("이모티콘을 눌러 보세요",x/2,f*.45+92),e.font=w(500,46),e.fillStyle="#b9a9d6",e.fillText("모이면 무대 효과가 나와요",x/2,f*.45+186),s.uTxt.value.needsUpdate=!0}const B=[];let v=null,_=0;const m=[0,0,0,0];let q=0,$=0,D=0,Z=G(M[0].col),F=0,z=!1;return{root:y,left:L,right:X,set(e){e!==z&&(z=e,y.visible=e,e?(ie(),ue(),F=h.value-60):(B.length=0,v&&u.fx.stop(),v=null,_=0,m.fill(0),b.array.fill(-1e6),b.needsUpdate=!0,I=0,s.uHit.value=s.uLv.value=s.uHot.value=D=$=0))},pop(e,t=1){m[e]=Math.min(26,m[e]+t)},level(e,t){D=e==null?0:Math.max(.02,t),e!=null&&(Z=Z.set(M[e].col))},burst(e,t=1){const a=B.find(l=>l[0]===e);a?a[1]=Math.max(a[1],t):B.length<2&&B.push([e,t])},board(e){e.bar!=null&&(p.uP.value=Math.min(1,Math.max(0,e.bar)));const t=JSON.stringify([e.say||"",e.top,e.title,e.next,e.bar!=null]);t!==ne&&(ne=t,P={...e,bar:e.bar!=null})},busy:()=>!!v,running:()=>v?M[v.kind].id:null,ready:()=>O,moving:()=>z&&(!!v||h.value<I||m.some(e=>e>0)),live:()=>b.array.reduce((e,t,a)=>e+(a%4===0&&h.value>t&&h.value<t+b.array[a+1]?1:0),0),step(e){if(!z)return;h.value+=e;const t=h.value;for(q=Math.min(3,q+e*pe);O&&q>=1&&m.some(a=>a>0);){let a=0;for(const o of m)a+=o;let l=Math.random()*a,n=0;for(;n<3&&(l-=m[n])>0;)n++;m[n]<=0&&(n=m.findIndex(o=>o>0)),m[n]--,q--,$=Math.min(1,$+.16),re(n,Math.round((a>12?1:a>5?3:6)*(u.mobile?.7:1))),F=t}if($*=Math.exp(-e*.45),s.uHot.value=$,s.uLv.value+=(D-s.uLv.value)*(1-Math.exp(-e*(D<s.uLv.value?5:2.4))),s.uLvC.value.lerp(Z,1-Math.exp(-e*3)),s.uTip.value+=((t-F>14&&!v?1:0)-s.uTip.value)*(1-Math.exp(-e*2.2)),s.uHit.value*=Math.exp(-e*1.1),P?(p.uIn.value=Math.max(0,p.uIn.value-e*3.2),p.uIn.value<=0&&(se(P),p.uTxt.value.needsUpdate=!0,P=null)):p.uIn.value<1&&(p.uIn.value=Math.min(1,p.uIn.value+e*2.4)),v)u.fx.step(t-v.at)===!1&&(u.fx.stop(),v=null,_=6);else if(_>0)_-=e;else if(B.length){const[a,l]=B.shift();v={kind:a,lv:l,at:t},u.fx.start(M[a].id,l),s.uHitC.value.set(M[v.kind].col),s.uHit.value=1;const n=Math.round((v.kind?14:28)*(u.mobile?.6:1)*(.7+.3*l));for(let o=0;o<n;o++)R(v.kind,{side:!0,size:c(1.3,2.5),delay:o*3.6/n+Math.random()*.2,dot:o%4===3});for(let o=0;o<10;o++)R(v.kind,{delay:o*.14,size:c(1.4,2.7),dot:o%4===3});F=t}}}}export{me as createHallShow};
