import{ART_DOT as he,ART_N as me,ART_URL as de,KINDS as P}from"./show_react.js?v=d3ccb4c64e";const ie=4.6,G=6.13,ge='system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif',ye=5;function we(r){const{THREE:o,own:g,S:y}=r,w=new o.Group;w.name="concert:show",w.visible=!1,r.group.add(w);const N=e=>new o.Color(e),d={value:0},b={value:1},ne="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",Q=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`,le=`uniform float uT, uOn; varying vec2 vUv;
    float led(vec2 n) { vec2 g = fract(vUv * n) - 0.5; float k = clamp(1.25 - fwidth(vUv.x * n.x) * 1.9, 0.0, 1.0); return mix(1.0, 0.72 + 0.5 * smoothstep(0.6, 0.2, length(g)), k); }
    vec3 night(float side) {
      vec2 p = vec2(vUv.x * side, vUv.y);
      float a = sin(p.x * 2.3 + uT * 0.17 + 1.6 * sin(p.y * 2.4 - uT * 0.12));
      float b = sin(p.x * 3.1 - p.y * 2.6 - uT * 0.14 + sin(p.x * 1.3 + uT * 0.09));
      vec3 c = mix(vec3(0.012, 0.007, 0.034), vec3(0.085, 0.026, 0.13), smoothstep(-0.7, 1.0, a) * (1.0 - 0.6 * vUv.y));
      return c + vec3(0.022, 0.03, 0.115) * smoothstep(-0.2, 1.0, b) * (0.25 + 0.75 * vUv.y);
    }`,v={uT:d,uOn:b,uLv:{value:0},uLvC:{value:N(P[0].col)},uHit:{value:0},uHitC:{value:N(P[0].col)},uHot:{value:0},uTxt:{value:null},uTip:{value:0}},X=(e,t,a)=>(e.position.copy(t.position),e.quaternion.copy(t.quaternion),e.translateZ(a),e.updateMatrixWorld(!0),e),B=X(new o.Mesh(g(new o.PlaneGeometry(ie,G)),g(new o.ShaderMaterial({uniforms:v,vertexShader:ne,fragmentShader:`${le}
      uniform float uLv, uHit, uHot, uTip; uniform vec3 uLvC, uHitC; uniform sampler2D uTxt;
      void main(){
        vec3 c = night(1.0) * (1.0 + 0.9 * uHot);
        float h = uLv * 0.94 + (0.010 * sin(vUv.x * 7.0 + uT * 1.2) + 0.007 * sin(vUv.x * 15.0 - uT * 1.7)) * smoothstep(0.0, 0.06, uLv);
        float in1 = smoothstep(h + 0.006, h - 0.006, vUv.y) * step(0.003, uLv);
        float up = clamp(vUv.y / max(h, 0.02), 0.0, 1.0);
        c += uLvC * in1 * (0.05 + 0.3 * up * up);
        c += uLvC * exp(-abs(vUv.y - h) * 46.0) * 0.4 * smoothstep(0.0, 0.03, uLv);
        c += uHitC * uHit * (0.08 + 0.55 * exp(-max(0.0, vUv.y) * 2.4));
        vec4 tx = texture2D(uTxt, vUv);
        c = mix(c, tx.rgb, tx.a * uTip);
        gl_FragColor = vec4(c * led(vec2(184.0, 245.0)) * uOn, 1.0);${Q}}`}))),r.sides[0],.012);B.name="concert:show-left",w.add(B);const Z=r.mobile?100:110,z=g(new o.InstancedBufferGeometry);z.setAttribute("position",new o.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)),z.setIndex([0,1,2,0,2,3]);const Y=(e,t)=>{const a=new o.InstancedBufferAttribute(new Float32Array(Z*t),t).setUsage(o.DynamicDrawUsage);return z.setAttribute(e,a),a},S=Y("iA",4),oe=Y("iB",4),K=Y("iP",3);S.array.fill(-1e6),z.instanceCount=Z;const $={uT:d,uMap:{value:null},uM:{value:B.matrixWorld},uEnd:{value:.2}},_=new o.Mesh(z,g(new o.ShaderMaterial({uniforms:$,vertexShader:`attribute vec4 iA, iB; attribute vec3 iP; uniform float uT, uEnd; uniform mat4 uM; varying vec2 vQ; varying float vA, vLow;
      void main(){
        float t = (uT - iA.x) / iA.y;
        vQ = vec2((position.x + 0.5 + iA.w) / ${me.toFixed(1)}, position.y + 0.5);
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
          vec3 l = vec3(iB.x * ${ie.toFixed(2)} + iB.z * sin(s + age * 1.25), mix(${(-G/2-.55).toFixed(3)}, ${(G/2+2.3).toFixed(3)}, rise), 0.06 + 1.1 * t * t); // 위로 갈수록 스크린 밖으로 살짝 나옴
          l.xy += q;
          vLow = l.y + ${(G/2).toFixed(3)}; // 스크린 아래 끝에서 솟아남
          gl_Position = projectionMatrix * viewMatrix * uM * vec4(l, 1.0);
        } else if (iB.w > 1.5) {
          float as = projectionMatrix[1][1] / projectionMatrix[0][0]; // 화면 가로 ÷ 세로
          vec2 one = vec2(2.0, 2.0 * as) / max(1.0, as);
          gl_Position = vec4(vec2(iP.x + iB.z * 0.42 * sin(s + age * 1.25), mix(-1.12, uEnd, rise)) + q * one, 0.0, 1.0);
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
      }`,transparent:!0,depthWrite:!1})));_.frustumCulled=!1,_.renderOrder=6,_.name="concert:show-shapes",w.add(_);let V=!1;function ve(){if($.uMap.value)return;const e=g(new o.TextureLoader().load(de,()=>V=!0));e.colorSpace=o.SRGBColorSpace,e.anisotropy=4,$.uMap.value=e}let J=0,R=0;const s=(e,t)=>e+Math.random()*(t-e);function U(e,{delay:t=0,side:a=!1,near:i=!1,x:n=s(-.34,.34),size:l=s(1.9,2.5),dot:x=!1}={}){const u=x?[he]:P[e].art,m=J;J=(J+1)%Z;const A=a?s(5.5,7.5):s(4.4,5.8);S.setXYZW(m,d.value+t,A,Math.random(),u[Math.floor(Math.random()*u.length)]),oe.setXYZW(m,n,l,s(.1,.34),i?2:a?1:0);const pe=Math.random()<.5;i?K.setXYZ(m,n,0,0):K.setXYZ(m,pe?s(y.x1-3.4,y.x1+.8):s(y.x0-.8,y.x0+3.4),y.h-.6,s(y.z0-.4,y.z0+2.4)),S.needsUpdate=oe.needsUpdate=K.needsUpdate=!0,R=Math.max(R,d.value+t+A)}function ce(e,t){if(r.mobile){const i=s(-.8,.8);U(e,{near:!0,x:i,size:s(.125,.165)});for(let n=0;n<t;n++)U(e,{near:!0,x:Math.max(-.94,Math.min(.94,i+s(-.34,.34))),size:s(.045,.08),delay:.12+n*.16+Math.random()*.1,dot:n%2===1});return}const a=s(-.32,.32);U(e,{x:a});for(let i=0;i<t;i++)U(e,{x:Math.max(-.44,Math.min(.44,a+s(-.24,.24))),size:i%2?s(.5,.85):s(.85,1.35),delay:.12+i*.13+Math.random()*.1,dot:i%2===1})}const p=768,f=1024,h={uT:d,uOn:b,uTxt:{value:null},uBar:{value:new o.Vector4(0,0,0,0)},uP:{value:0},uIn:{value:1}},I=X(new o.Mesh(B.geometry,g(new o.ShaderMaterial({uniforms:h,vertexShader:ne,fragmentShader:`${le}
      uniform sampler2D uTxt; uniform vec4 uBar; uniform float uP, uIn;
      void main(){
        vec3 c = night(-1.0);
        vec4 tx = texture2D(uTxt, vUv);
        c = mix(c, tx.rgb * 0.95, tx.a * uIn);
        if (uBar.w > 0.0) { // 얼마나 지났나(가는 줄)
          float y = smoothstep(uBar.w, uBar.w * 0.4, abs(vUv.y - uBar.z)) * step(uBar.x, vUv.x) * step(vUv.x, uBar.y);
          c = mix(c, vUv.x < mix(uBar.x, uBar.y, uP) ? vec3(1.0, 0.36, 0.62) : vec3(0.16, 0.13, 0.24), y * uIn);
        }
        gl_FragColor = vec4(c * led(vec2(184.0, 245.0)) * uOn, 1.0);${Q}}`}))),r.sides[1],.012);I.name="concert:show-right",w.add(I);const re=r.canvas(p,f),se=r.canvas(p,f);h.uTxt.value=g(r.tex(re)),v.uTxt.value=g(r.tex(se));const T=(e,t)=>`${e} ${t}px ${ge}`;function F(e,t,a,i){const n=[];for(const x of String(t).split(`
`)){let u="";for(const m of x.split(/(\s+)/))for(e.measureText(u+m).width<=a||!u.trim()?u+=m:(n.push(u.trimEnd()),u=m.trimStart());e.measureText(u).width>a;){let A=u.length-1;for(;A>1&&e.measureText(u.slice(0,A)).width>a;)A--;n.push(u.slice(0,A)),u=u.slice(A)}n.push(u.trimEnd())}if(n.length<=i)return n;let l=n[i-1];for(;l&&e.measureText(`${l}…`).width>a;)l=l.slice(0,-1);return[...n.slice(0,i-1),`${l}…`]}const L=64;function fe(e){const t=re.getContext("2d");t.clearRect(0,0,p,f),t.textBaseline="alphabetic",t.textAlign="left",h.uBar.value.w=0;const a=p-L*2;if(e.say){let n=168,l;do n-=8,t.font=T(800,n),l=F(t,e.say,a,99);while(n>60&&(l.length*n*1.24>f-250||l.some(m=>t.measureText(m).width>a)));l=F(t,e.say,a,Math.max(1,Math.floor((f-250)/(n*1.24)))),t.fillStyle="#fff6ee",t.textAlign="center";let x=(f-150)/2-l.length*n*1.24/2+n*.98;for(const m of l)t.fillText(m,p/2,x),x+=n*1.24;const u=e.next[0]||e.title;u&&(t.font=T(500,46),t.fillStyle="#b9a9d6",t.fillText(F(t,`${e.next[0]?"다음":"지금"}  ${u}`,a,1)[0],p/2,f-78));return}let i=128;t.font=T(700,48),t.fillStyle="#ff9ec8",t.fillText(e.top||"지금",L,i),i+=36,t.font=T(800,92),t.fillStyle="#ffffff";for(const n of F(t,e.title||"리센느 영상",a,3))i+=104,t.fillText(n,L,i);if(e.bar&&(i+=70,h.uBar.value.set(L/p,1-L/p,1-i/f,.0062)),e.next.length){i=Math.max(i+150,610),t.font=T(700,48),t.fillStyle="#ff9ec8",t.fillText("다음",L,i),t.font=T(500,60),t.fillStyle="#e6dcf4",i+=14;for(const n of e.next.slice(0,Math.min(3,Math.floor((f-60-i)/88))))i+=88,t.fillText(F(t,n,a,1)[0],L,i)}}let ue="",W=null;function xe(){const e=se.getContext("2d");e.clearRect(0,0,p,f),e.textAlign="center",e.fillStyle="#efe4ff",e.font=T(700,66),e.fillText("마음에 드는 순간",p/2,f*.45),e.fillText("이모티콘을 눌러 보세요",p/2,f*.45+92),e.font=T(500,46),e.fillStyle="#b9a9d6",e.fillText("모이면 무대 효과가 나와요",p/2,f*.45+186),v.uTxt.value.needsUpdate=!0}let E=!1,ee=!1;function te(){E=ee,[[B,r.sides[0],1],[I,r.sides[1],-1]].forEach(([e,t,a])=>{if(!E)return X(e,t,.012);e.position.set((y.x0+y.x1)/2+a*(7.645+.65+ie/2),6.4,y.z1-.32),e.rotation.set(0,Math.PI,0),e.updateMatrixWorld(!0)})}if(r.aisle?.length){const e=g(new o.InstancedBufferGeometry);e.setAttribute("position",new o.Float32BufferAttribute([0,0,-.5,1,0,-.5,1,0,.5,0,0,.5],3)),e.setIndex([0,2,1,0,3,2]),e.setAttribute("iQ",new o.InstancedBufferAttribute(new Float32Array(r.aisle.flatMap(a=>[a.x,a.y,a.z])),3)),e.setAttribute("iD",new o.InstancedBufferAttribute(new Float32Array(r.aisle.flatMap(a=>[a.dx,a.dz,a.w])),3)),e.instanceCount=r.aisle.length;const t=new o.Mesh(e,g(new o.ShaderMaterial({vertexShader:`attribute vec3 iQ, iD; varying vec2 vP; varying float vF, vW;
        void main(){
          vW = iD.z;
          vP = vW > 0.0 ? vec2(position.x * 0.34, position.z * vW) : vec2(position.x * 1.25, position.z * 1.2); // 계단 턱은 폭만큼 길게
          vec4 mv = viewMatrix * vec4(iQ + vec3(iD.x * vP.x - iD.y * vP.y, 0.03, iD.y * vP.x + iD.x * vP.y), 1.0);
          vF = exp(-max(0.0, -mv.z - 8.0) * 0.012); // 멀수록 옅게(먼 객석이 점으로 어지럽지 않게)
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`varying vec2 vP; varying float vF, vW;
        void main(){
          float k;
          if (vW > 0.0) k = (exp(-max(0.0, vP.x) * 11.0) * 0.16 + exp(-vP.x * vP.x / 0.000784) * 0.34) * smoothstep(0.5, 0.42, abs(vP.y) / vW);
          else {
            float r = length(vP * vec2(1.0, 1.15));
            k = exp(-r * 4.0) * smoothstep(1.25, 0.7, vP.x) * smoothstep(0.6, 0.34, abs(vP.y)) * 0.24 + exp(-vP.x * vP.x / 0.0016 - vP.y * vP.y / 0.009025) * 0.75;
          }
          gl_FragColor = vec4(vec3(1.0, 0.60, 0.32) * k * vF, 1.0);${Q}}`,transparent:!0,blending:o.AdditiveBlending,depthWrite:!1})));t.frustumCulled=!1,t.name="concert:show-aisle",w.add(t)}const C=[];let c=null,j=0;const M=[0,0,0,0];let q=0,H=0,O=0,ae=N(P[0].col),k=0,D=!1;return{root:w,left:B,right:I,set(e){e!==D&&(D=e,w.visible=e,e?(b.value=1,te(),ve(),xe(),k=d.value-60):(C.length=0,c&&r.fx.stop(),c=null,j=0,M.fill(0),S.array.fill(-1e6),S.needsUpdate=!0,R=0,v.uHit.value=v.uLv.value=v.uHot.value=O=H=0))},arrange(e){ee=!!e,D||te()},walled:()=>E,hide(e){B.visible=I.visible=!e},foot(e){$.uEnd.value=Math.min(1.1,Math.max(-.2,e))},pop(e,t=1){M[e]=Math.min(26,M[e]+t)},level(e,t){O=e==null?0:Math.max(.02,t),e!=null&&(ae=ae.set(P[e].col))},burst(e,t=1){const a=C.find(i=>i[0]===e);a?a[1]=Math.max(a[1],t):C.length<2&&C.push([e,t])},board(e){e.bar!=null&&(h.uP.value=Math.min(1,Math.max(0,e.bar)));const t=JSON.stringify([e.say||"",e.top,e.title,e.next,e.bar!=null]);t!==ue&&(ue=t,W={...e,bar:e.bar!=null})},busy:()=>!!c,running:()=>c?P[c.kind].id:null,ready:()=>V,moving:()=>D&&(!!c||d.value<R||M.some(e=>e>0)),live:()=>S.array.reduce((e,t,a)=>e+(a%4===0&&d.value>t&&d.value<t+S.array[a+1]?1:0),0),step(e){if(!D)return;d.value+=e;const t=d.value;for(ee!==E?(b.value=Math.max(0,b.value-e*5),b.value<=0&&te()):b.value<1&&(b.value=Math.min(1,b.value+e*3)),q=Math.min(3,q+e*ye);V&&q>=1&&M.some(a=>a>0);){let a=0;for(const l of M)a+=l;let i=Math.random()*a,n=0;for(;n<3&&(i-=M[n])>0;)n++;M[n]<=0&&(n=M.findIndex(l=>l>0)),M[n]--,q--,H=Math.min(1,H+.16),ce(n,Math.round((a>12?1:a>5?3:6)*(r.mobile?.7:1))),k=t}if(H*=Math.exp(-e*.45),v.uHot.value=H,v.uLv.value+=(O-v.uLv.value)*(1-Math.exp(-e*(O<v.uLv.value?5:2.4))),v.uLvC.value.lerp(ae,1-Math.exp(-e*3)),v.uTip.value+=((t-k>14&&!c?1:0)-v.uTip.value)*(1-Math.exp(-e*2.2)),v.uHit.value*=Math.exp(-e*1.1),W?(h.uIn.value=Math.max(0,h.uIn.value-e*3.2),h.uIn.value<=0&&(fe(W),h.uTxt.value.needsUpdate=!0,W=null)):h.uIn.value<1&&(h.uIn.value=Math.min(1,h.uIn.value+e*2.4)),c)r.fx.step(t-c.at)===!1&&(r.fx.stop(),c=null,j=6);else if(j>0)j-=e;else if(C.length){const[a,i]=C.shift();if(c={kind:a,lv:i,at:t},r.fx.start(P[a].id,i),v.uHitC.value.set(P[c.kind].col),v.uHit.value=1,r.mobile){const l=14+i*14;for(let x=0;x<l;x++)U(a,{near:!0,x:-.94+1.88*(x*.618%1),size:x%3?s(.06,.11):s(.13,.16+i*.025),delay:x*(2.4+i*.9)/l+Math.random()*.2,dot:x%5===4});k=t;return}const n=Math.round((c.kind?14:28)*(.7+.3*i));for(let l=0;l<n;l++)U(c.kind,{side:!0,size:s(1.3,2.5),delay:l*3.6/n+Math.random()*.2,dot:l%4===3});for(let l=0;l<10;l++)U(c.kind,{delay:l*.14,size:s(1.4,2.7),dot:l%4===3});k=t}}}}export{we as createHallShow};
