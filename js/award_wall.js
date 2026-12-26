const B=(t,u)=>t<u?-1:t>u?1:0;function $(t){const u=new Map;return t.forEach((n,l)=>{u.has(n.event)||u.set(n.event,[]),u.get(n.event).push({a:n,i:l})}),[...u.entries()].map(([n,l])=>{l.sort((e,r)=>B(e.a.date,r.a.date)||e.i-r.i);const s=l.map(e=>e.a);return{event:n,awards:s,dates:[...new Set(s.map(e=>e.date))],first:s[0].date,last:s[s.length-1].date}}).sort((n,l)=>B(l.last,n.last)||B(l.first,n.first)||B(n.event,l.event))}function H(t,u){const n=(s,e)=>{let r=0;for(let o=s;o<e;o++)r+=t[o];return r*u.pitch+(e-s)*2*u.pad+(e-s-1)*u.gap},l=t.length;for(let s=1;s<=l;s++){const e=Array.from({length:s+1},()=>new Array(l+1).fill(1/0)),r=Array.from({length:s+1},()=>new Array(l+1).fill(0));e[0][0]=0;for(let o=1;o<=s;o++)for(let a=1;a<=l;a++)for(let c=0;c<a;c++){const m=Math.max(e[o-1][c],n(c,a));m<e[o][a]&&(e[o][a]=m,r[o][a]=c)}if(e[s][l]<=u.w+1e-9||s===l){const o=[];for(let a=s,c=l;a>0;c=r[a][c],a--)o.unshift([r[a][c],c]);return o}}return[]}function _(t,u,n,l,s){const e=t.show,r=$(u),o=Math.cos(t.a),a=-Math.sin(t.a),c=Math.sin(t.a),m=Math.cos(t.a),g=(d,E)=>({x:t.x+o*d+c*E,z:t.z+a*d+m*E}),i=H(r.map(d=>d.awards.length),e),f=[];i.forEach(([d,E],N)=>{const x=r.slice(d,E),P=x.reduce((S,K)=>S+K.awards.length,0),M=(e.w-x.length*2*e.pad-(x.length-1)*e.gap)/P,b=e.shelf+N*e.step;let F=-e.w/2;x.forEach((S,K)=>{const R=S.awards.length*M+2*e.pad,G=S.awards.map((h,A)=>{const L=F+e.pad+(A+.5)*M,v=n(h),p=s(v),w=Math.min(e.tall/p.h,2,M*.96/p.w);return{type:"award",...h,award:h,kind:v,text:l(v,h),u:L,...g(L,e.stand),y:b+.002,a:t.a,k:w,wide:p.w*w,tall:p.h*w}});f.push({event:S.event,dates:S.dates,row:N,col:K,u0:F,u1:F+R,w:R,pitch:M,y:b,u:F+R/2,...g(F+R/2,0),a:t.a,items:G}),F+=R+e.gap})});const y=e.shelf+Math.max(0,i.length-1)*e.step+e.open+e.brow;return{slot:t,cases:f,rows:i.length,top:y}}function D(t){return Number.isInteger(t)&&t>=1&&t<=99?t===20?"스무":["","열","스물","서른","마흔","쉰","예순","일흔","여든","아흔"][Math.floor(t/10)]+["","한","두","세","네","다섯","여섯","일곱","여덟","아홉"][t%10]:String(t)}function O(t){return{title:`${D(t.awards+t.wins)} 개의 트로피`,lines:[`시상식에서 ${D(t.awards)} 개`,`음악방송 1위로 ${D(t.wins)} 개`]}}function j(t,u){const{THREE:n,own:l,at:s}=t,e=u.slot,r=e.show,o=r.depth,a=.03,c=r.w/2,m=new n.Group;m.name="wall:award-wall";const g=[Math.sin(e.a),0,Math.cos(e.a)],i=[Math.cos(e.a),0,-Math.sin(e.a)],f=[],y=[],d=[],E=[],N=[],x=(h,A,L,v=[0,0],p=[0,0])=>{const w=[i[0]*A[0]+g[0]*A[2],A[1],i[2]*A[0]+g[2]*A[2]];for(const z of[0,1,2,0,2,3]){const[C,W,T]=h[z];f.push(...s(e,C,W,T)),y.push(...w),d.push(C-v[0],W-v[1],T),E.push(...p),N.push(L)}};for(let h=0;h<u.rows;h++){const A=u.cases.filter(w=>w.row===h),L=A.flatMap(w=>w.items),v=r.shelf+h*r.step,p=h?v-(r.step-r.open):0;x([[-c,p,o],[c,p,o],[c,v,o],[-c,v,o]],[0,0,1],1),x([[-c,p,a],[-c,p,o],[-c,v,o],[-c,v,a]],[-1,0,0],1),x([[c,p,o],[c,p,a],[c,v,a],[c,v,o]],[1,0,0],1),h&&x([[-c,p,a],[c,p,a],[c,p,o],[-c,p,o]],[0,-1,0],3),L.forEach((w,z)=>{const C=z?(L[z-1].u+w.u)/2:-c,W=z<L.length-1?(L[z+1].u+w.u)/2:c;x([[C,v,o],[W,v,o],[W,v,a],[C,v,a]],[0,1,0],0,[w.u,v],[W-C,w.wide/2])});for(const w of A)x([[w.u0,v-.01,o+.002],[w.u1,v-.01,o+.002],[w.u1,v,o+.002],[w.u0,v,o+.002]],[0,0,1],2,[w.u,v],[w.w,0])}const P=f.length/3,M=r.back/2;x([[-M,0,a-.012],[M,0,a-.012],[M,r.roof,a-.012],[-M,r.roof,a-.012]],[0,0,1],4);const b=l(new n.BufferGeometry);b.setAttribute("position",new n.Float32BufferAttribute(f,3)),b.setAttribute("normal",new n.Float32BufferAttribute(y,3)),b.setAttribute("aLoc",new n.Float32BufferAttribute(d,3)),b.setAttribute("aPar",new n.Float32BufferAttribute(E,2)),b.setAttribute("aKind",new n.Float32BufferAttribute(N,1)),b.setDrawRange(0,P);const F={value:t.gainOf()};t.onGain(h=>F.value=h);const S=l(new n.ShaderMaterial({uniforms:{uScent:{value:V(t)},uGain:F,uTime:t.TIME,uFocal:t.FOCAL,uR:{value:new n.Vector3(...i)},uF:{value:new n.Vector3(...g)}},vertexShader:`
        attribute vec3 aLoc; attribute vec2 aPar; attribute float aKind; uniform vec3 uR; uniform vec3 uF; uniform float uFocal;
        varying float vA; varying vec3 vW; varying vec3 vL; varying vec2 vP; varying float vK; varying vec3 vN; varying vec3 vV;
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          vec3 v = cameraPosition - w.xyz;
          vL = aLoc; vP = aPar; vK = aKind; vA = 1.0;
          if (aKind > 1.5 && aKind < 2.5) {
            // 빛 줄(1cm)이 멀어서 화면 한 점보다 얇아지면 한 점 남짓으로 넓히고 그만큼 옅게
            float want = max(0.01, 1.4 * length(v) / uFocal);
            vA = 0.3 + 0.7 * 0.01 / want;
            w.y -= step(aLoc.y, -0.005) * (want - 0.01);
          }
          vW = vec3(dot(w.xyz, uR), w.y, dot(w.xyz, uF));
          vN = vec3(dot(normal, uR), normal.y, dot(normal, uF));
          vV = vec3(dot(v, uR), v.y, dot(v, uF));
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,fragmentShader:`
        uniform float uGain; uniform float uTime; uniform sampler2D uScent;
        varying float vA; varying vec3 vW; varying vec3 vL; varying vec2 vP; varying float vK; varying vec3 vN; varying vec3 vV;
        // 새벽하늘: p = 벽 위 자리(옆 · 높이)
        vec3 dawn(vec2 p) {
          float fog = 0.5 + 0.25 * sin(p.x * 0.31 + uTime * 0.05) + 0.25 * sin(p.x * 0.17 - uTime * 0.035 + p.y * 0.35 + 1.7);
          vec3 s = texture2D(uScent, vec2(p.x * 0.045 + uTime * 0.0012, 0.5)).rgb;
          float y = p.y + (fog - 0.5) * 1.5;
          vec3 low = mix(vec3(0.5, 0.185, 0.2), s * 0.42, 0.24);
          vec3 mid = mix(vec3(0.215, 0.07, 0.235), s * 0.2, 0.14);
          vec3 c = mix(low, mid, smoothstep(0.5, 4.3, y));
          vec2 e = vec2(p.x / 5.6, (y - 0.7) / 1.9);
          c += vec3(0.3, 0.155, 0.085) * exp(-dot(e, e)); // 밝아 오는 쪽(가운데 아래)
          c = mix(c, vec3(0.04, 0.02, 0.125), smoothstep(3.4, 7.2, y));
          return mix(c, vec3(0.0012, 0.001, 0.0118), smoothstep(5.8, 11.0, y));
        }
        void main() {
          vec3 n = normalize(vN); vec3 v = normalize(vV); vec3 col;
          if (vK > 3.5) {
            col = mix(vec3(0.0012, 0.001, 0.0118), dawn(vW.xy), smoothstep(0.0, 2.2, ${M.toFixed(3)} - abs(vL.x)));
            col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.0016 * (0.3 + 4.0 * col); // 고운 알갱이(어두운 색이 층져 보이지 않게)
          } else if (vK > 2.5) col = vec3(0.005, 0.0035, 0.006);
          else if (vK > 1.5) col = vec3(0.5, 0.43, 0.4) * vA * smoothstep(0.0, 0.5, vP.x * 0.5 - abs(vL.x)); // 시상식마다 가는 빛 줄(양 끝은 스러짐)
          else if (vK > 0.5) col = vec3(0.0045, 0.0045, 0.0085) + vec3(0.075, 0.075, 0.15) * (0.04 + 0.96 * pow(max(0.0, 1.0 - max(dot(n, v), 0.0)), 5.0));
          else {
            // 검은 유광 선반: 뒤 하늘이 비치고 트로피 발밑은 어둑
            float q = length(vec2(vL.x, vL.z - ${r.stand.toFixed(3)}));
            float t = (vL.z - ${a.toFixed(3)}) / max(v.z, 0.05);
            vec3 b = dawn(vec2(vW.x - v.x * t, vW.y + v.y * t));
            col = (vec3(0.0035, 0.003, 0.0055) + b * (0.07 + 0.9 * pow(max(0.0, 1.0 - v.y), 3.0))) * mix(0.12, 1.0, smoothstep(vP.y * 0.7, vP.y * 1.9 + 0.06, q));
          }
          gl_FragColor = vec4(col * uGain, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`})),K=new n.Mesh(b,S);K.name="wall:award-shelves";const R=l(b.clone());R.setDrawRange(P,6);const G=new n.Mesh(R,S);return G.name="wall:award-back",m.add(K,G),{root:m,map:I(t,u),tris:f.length/9}}function I(t,u){const n=u.slot.show,l=256,s=128,e=t.canvas(l,s),r=e.getContext("2d"),o=i=>(i+n.back/2)/n.back*l,a=i=>s-i/n.roof*s,c=r.createLinearGradient(0,s,0,0);[[0,"rgb(214,140,138)"],[.2,"rgb(200,126,140)"],[.34,"rgb(146,88,154)"],[.55,"rgb(60,42,104)"],[.9,"rgb(6,5,26)"],[1,"rgb(4,3,20)"]].forEach(([i,f])=>c.addColorStop(i,f)),r.fillStyle=c,r.fillRect(0,0,l,s);const m=r.createLinearGradient(0,0,l,0);[[0,1],[.05,.9],[.24,0],[.76,0],[.95,.9],[1,1]].forEach(([i,f])=>m.addColorStop(i,`rgba(4,3,20,${f})`)),r.fillStyle=m,r.fillRect(0,0,l,s),r.fillStyle="#07060b";for(let i=0;i<u.rows;i++){const f=n.shelf+i*n.step,y=i?f-(n.step-n.open):0;r.fillRect(o(-n.w/2),a(f),o(n.w/2)-o(-n.w/2),a(y)-a(f))}let g=e;for(let i=l/2,f=s/2;i>=64;i/=2,f/=2){const y=t.canvas(i,f),d=y.getContext("2d");d.imageSmoothingEnabled=!0,d.drawImage(g,0,0,i,f),g=y}return t.texOf(g,{mip:!1})}function V(t){const n=t.canvas(256,1),l=n.getContext("2d"),s=l.createImageData(256,1),e=(t.scents||["#C9A3AA"]).map(o=>{const a=new t.THREE.Color(o),c={};return a.getHSL(c),a.setHSL(c.h,Math.min(1,c.s*1.9+.1),.64),[a.r,a.g,a.b]});for(let o=0;o<256;o++){let a=0;const c=[0,0,0];e.forEach((m,g)=>{let i=Math.abs((o+.5)/256-(g+.5)/e.length);i=Math.min(i,1-i)*e.length;const f=Math.exp(-(i*i)/.9);a+=f,m.forEach((y,d)=>c[d]+=y*f)}),s.data.set([...c.map(m=>Math.round(255*Math.min(1,m/a)**(1/2.2))),255],o*4)}l.putImageData(s,0,0);const r=t.texOf(n);return r.wrapS=t.THREE.RepeatWrapping,r}export{$ as awardGroups,j as buildAwardWall,D as koCount,_ as layoutAwardWall,H as splitRows,O as wallTitle};
