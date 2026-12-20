// 3D 세계 — 땅(산 · 평지 · 바닷가) · 길 · 나무 · 시대별 풍경 · 표지판 · 전망대 · 하늘 · 안개 · 카메라
import * as THREE from 'three';
import { rng, smooth, paint, merge, dotTexture, signAtlas } from './gfx.js';
import { createAvatar } from './avatar.js';
import { dateIso } from './days.js';

const col = (h) => new THREE.Color(h);
const SKY = {
  duskTop: col('#3d4a7a'),
  duskHor: col('#f0a58a'),
  nightTop: col('#0b1030'),
  nightHor: col('#2a2f5c'),
};
const FLOWER_COLORS = ['#f2a7c0', '#f7f0e2', '#cdb8ee', '#f3d36b', '#f6c2a8'].map(col);

function eraIndexAt(eras, day) {
  let k = 0;
  for (let i = 0; i < eras.length; i++) if (eras[i].start <= day) k = i;
  return k;
}

export async function createWorld({ canvas, trail, eras, scenes, isMobile }) {
  const N = trail.N;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
  scene.fog = new THREE.FogExp2(SKY.duskHor.clone(), 0.018);
  const dot = dotTexture(64);
  const eraAt = (day) => eras[eraIndexAt(eras, day)];

  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  const restoredCbs = [];
  canvas.addEventListener('webglcontextrestored', () => restoredCbs.forEach((f) => f()));

  // ── 하늘 · 별 · 빛 ──────────────────────────────────────────
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      top: { value: SKY.duskTop.clone() },
      hor: { value: SKY.duskHor.clone() },
      sunDir: { value: new THREE.Vector3(0.876, 0.12, -0.482).normalize() },
      sunCol: { value: col('#ffc896') },
      sunAmt: { value: 1 },
    },
    vertexShader: `varying vec3 vDir;
      void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunAmt; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(hor, top, pow(h, 0.5));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        c += sunCol * (pow(s, 48.0) * 1.2 + pow(s, 6.0) * 0.22) * sunAmt;
        if (d.y < 0.0) c = mix(hor, hor * 0.7, clamp(-d.y * 4.0, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat);
  sky.renderOrder = -2;
  scene.add(sky);

  const R0 = rng(3);
  const starPos = [];
  for (let i = 0; i < 1400; i++) {
    const u = R0() * Math.PI * 2;
    const v = 0.06 + R0() * 0.94;
    const rr = Math.sqrt(1 - v * v);
    starPos.push(Math.cos(u) * rr * 850, v * 850, Math.sin(u) * rr * 850);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const stars = new THREE.Points(starGeo, starMat);
  stars.renderOrder = -1;
  scene.add(stars);

  const hemi = new THREE.HemisphereLight('#ffe7cf', '#3b4a30', 1.25);
  scene.add(hemi);
  // 해는 처음 걷는 방향 앞쪽에서 지고 있음(입구에서 노을을 바라보며 출발)
  const sun = new THREE.DirectionalLight('#ffc896', 1.25);
  sun.position.set(260, 36, -143);
  scene.add(sun);

  // 구름: 부드러운 점 여러 개를 겹쳐 길쭉한 구름 덩어리
  const cloudMat = new THREE.PointsMaterial({ color: '#f6c3a8', map: dot, size: 120, sizeAttenuation: true, transparent: true, opacity: 0.38, depthWrite: false, fog: false });
  {
    const R = rng(13);
    const cp = [];
    for (let k = 0; k < 14; k++) {
      const a = R() * Math.PI * 2;
      const dist = 560 + R() * 180;
      const y = 60 + R() * 150;
      const n = 5 + Math.floor(R() * 5);
      for (let i = 0; i < n; i++) {
        const aa = a + (i - n / 2) * 0.045 + (R() - 0.5) * 0.03;
        cp.push(Math.cos(aa) * dist, y + (R() - 0.5) * 14, Math.sin(aa) * dist);
      }
    }
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
    var clouds = new THREE.Points(cg, cloudMat);
    clouds.renderOrder = -1;
    clouds.frustumCulled = false;
    scene.add(clouds);
  }

  // 먼 산 능선(전망대에서 보이는 둘레)
  {
    const SEG = 160;
    const pos = [];
    const idx = [];
    const R = rng(17);
    for (let j = 0; j <= SEG; j++) {
      const a = (j / SEG) * Math.PI * 2;
      const h = 30 + 45 * (0.5 + 0.5 * Math.sin(a * 3 + 1.1)) * (0.6 + 0.4 * Math.sin(a * 7.3)) + R() * 12;
      pos.push(Math.cos(a) * 760, -5, Math.sin(a) * 760, Math.cos(a) * 640, h, Math.sin(a) * 640);
    }
    for (let j = 0; j < SEG; j++) {
      const k = j * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#3d5050', side: THREE.DoubleSide, flatShading: true })));
  }
  const moon = new THREE.DirectionalLight('#a9bcff', 0);
  moon.position.set(160, 220, 130);
  scene.add(moon);

  // ── 땅: 산 가운데를 중심으로 한 둥근 그물(길 옆을 1m 간격으로 촘촘히) ──
  {
    const rings = [];
    for (let r = 0; r <= 130; r++) rings.push(r);
    for (let r = 135; r <= 250; r += 5) rings.push(r); // 바닷가가 계단처럼 안 보이게
    for (let r = 262; r <= 370; r += 12) rings.push(r);
    const SEG = 300;
    const nv = rings.length * SEG;
    const pos = new Float32Array(nv * 3);
    const colr = new Float32Array(nv * 3);
    const R = rng(11);
    const cMeadow = col('#7d9b57');
    const cForest = col('#4a6a39');
    const cSand = col('#d4bf94');
    const cDeep = col('#5d6957');
    const cRock = col('#8d8b7d');
    const c = new THREE.Color();
    let v = 0;
    for (const r of rings) {
      for (let j = 0; j < SEG; j++) {
        const a = (j / SEG) * Math.PI * 2;
        const x = r * Math.cos(a);
        const z = r * Math.sin(a);
        const y = trail.heightAt(x, z);
        pos[v * 3] = x;
        pos[v * 3 + 1] = y;
        pos[v * 3 + 2] = z;
        c.copy(cMeadow).lerp(cForest, smooth(82, 46, r));
        c.lerp(cSand, smooth(81, 89, x) * smooth(66, 78, r));
        c.lerp(cDeep, smooth(-0.6, -1.6, y));
        c.lerp(cRock, smooth(18, 9, r));
        // 크게 번지는 얼룩(풀밭이 한 색으로 밋밋하지 않게) + 작은 흔들림
        const patch = 0.1 * Math.sin(x * 0.05 + 1.3) * Math.cos(z * 0.045 - 0.4) + 0.06 * Math.sin(x * 0.13 + z * 0.11) + 0.04 * Math.cos(x * 0.31 - z * 0.27);
        const j1 = 0.95 + patch + R() * 0.07;
        colr[v * 3] = c.r * j1;
        colr[v * 3 + 1] = c.g * j1;
        colr[v * 3 + 2] = c.b * j1;
        v++;
      }
    }
    const idx = [];
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < SEG; j++) {
        const a = i * SEG + j;
        const b = i * SEG + ((j + 1) % SEG);
        const cc = (i + 1) * SEG + j;
        const d = (i + 1) * SEG + ((j + 1) % SEG);
        idx.push(a, b, cc, b, d, cc);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colr, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    scene.add(ground);
  }

  // ── 길: 1.9m 폭 흙길 ─────────────────────────────────────────
  {
    const step = 0.5;
    const PRE = 24; // 1일 앞으로 12일치만큼 길을 더 깔아 둠(입구가 뚝 끊기지 않게)
    const count = Math.floor((N - 1) / step) + 2 + PRE;
    const pos = [];
    const colr = [];
    const R = rng(21);
    const cMid = col('#a58a66');
    const cEdge = col('#806a4f');
    const c = new THREE.Color();
    const d1 = trail.dirAt(1);
    const p1 = trail.pointAt(1);
    for (let k = 0; k < count; k++) {
      const d = Math.min(N, 1 + (k - PRE) * step);
      let p = trail.pointAt(d);
      const dir = trail.dirAt(d);
      if (k < PRE) {
        const back = (PRE - k) * step * 0.55;
        p = { x: p1.x - d1.x * back, y: p1.y, z: p1.z - d1.z * back };
      }
      const nx = -dir.z;
      const nz = dir.x;
      pos.push(p.x + nx * 0.95, p.y + 0.05, p.z + nz * 0.95, p.x - nx * 0.95, p.y + 0.05, p.z - nz * 0.95);
      const j1 = 0.92 + R() * 0.14;
      c.copy(cMid).lerp(cEdge, 0.55);
      colr.push(c.r * j1, c.g * j1, c.b * j1);
      c.copy(cMid);
      colr.push(c.r * j1, c.g * j1, c.b * j1);
    }
    const idx = [];
    for (let k = 0; k < count - 1; k++) {
      const L = k * 2;
      const Rr = L + 1;
      idx.push(L, L + 2, Rr, Rr, L + 2, Rr + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    scene.add(new THREE.Mesh(g, mat));
  }

  // ── 바다(동쪽) ───────────────────────────────────────────────
  const seaMat = new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      { uTime: { value: 0 }, uDeep: { value: col('#173f50') }, uShallow: { value: col('#3e7f86') }, uGlint: { value: col('#ffd7a6') }, uNight: { value: 0 } },
    ]),
    vertexShader: `#include <fog_pars_vertex>
      varying vec3 vW;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `#include <fog_pars_fragment>
      uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uGlint; uniform float uNight; varying vec3 vW;
      void main(){
        vec3 c = mix(uShallow, uDeep, smoothstep(94.0, 160.0, vW.x));
        float w = sin(vW.x * 0.35 + uTime * 0.8) * sin(vW.z * 0.27 - uTime * 0.6) + 0.35 * sin((vW.x + vW.z) * 0.9 + uTime * 1.7);
        c += uGlint * smoothstep(0.95, 1.3, w) * mix(0.32, 0.16, uNight);
        float foam = 1.0 - smoothstep(0.0, 2.2, vW.x - 93.6 - sin(vW.z * 0.21 + uTime * 0.9) * 0.6);
        c = mix(c, vec3(0.86, 0.88, 0.85), foam * 0.55);
        c *= mix(1.0, 0.5, uNight);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  {
    const g = new THREE.PlaneGeometry(900, 1100, 1, 1);
    g.rotateX(-Math.PI / 2);
    const sea = new THREE.Mesh(g, seaMat);
    sea.position.set(83 + 450, -0.55, 0);
    scene.add(sea);
  }

  // ── 나무 · 소품 (InstancedMesh 로 한 번에) ──────────────────
  const pine = merge([
    paint(new THREE.CylinderGeometry(0.11, 0.16, 0.9, 5).translate(0, 0.45, 0), '#5b4330'),
    paint(new THREE.ConeGeometry(1.0, 1.9, 7).translate(0, 1.55, 0), '#3c6542'),
    paint(new THREE.ConeGeometry(0.72, 1.5, 7).translate(0, 2.45, 0), '#46724f'),
  ]);
  const round = merge([
    paint(new THREE.CylinderGeometry(0.1, 0.15, 1.3, 5).translate(0, 0.65, 0), '#5f4732'),
    paint(new THREE.IcosahedronGeometry(1.15, 0).translate(0, 2.0, 0), '#6a9050'),
  ]);
  const birch = merge([
    paint(new THREE.CylinderGeometry(0.07, 0.1, 2.4, 5).translate(0, 1.2, 0), '#ebe7dc'),
    paint(new THREE.IcosahedronGeometry(0.85, 0).translate(0, 2.6, 0), '#a7c870'),
  ]);
  // 꽃: 다섯 잎 꽃송이(하늘을 봄) + 노란 가운데 + 줄기
  const flower = merge([
    paint(new THREE.CylinderGeometry(0.01, 0.012, 0.2, 3).translate(0, 0.1, 0), '#5d8a44'),
    paint(new THREE.CircleGeometry(0.085, 5).rotateX(-Math.PI / 2 + 0.25).translate(0, 0.205, 0), '#ffffff'),
    paint(new THREE.CircleGeometry(0.03, 5).rotateX(-Math.PI / 2 + 0.25).translate(0, 0.212, 0.002), '#f6d77a'),
  ]);
  // 풀 포기: 길가에 촘촘히
  const tuft = merge([
    paint(new THREE.ConeGeometry(0.05, 0.32, 3).translate(0.04, 0.16, 0).rotateZ(-0.25), '#6f8f48'),
    paint(new THREE.ConeGeometry(0.05, 0.38, 3).translate(-0.03, 0.19, 0.02).rotateZ(0.2), '#7a9a50'),
    paint(new THREE.ConeGeometry(0.045, 0.28, 3).translate(0, 0.14, -0.04).rotateX(0.25), '#668844'),
  ]);
  const rock = paint(new THREE.DodecahedronGeometry(0.5, 0), '#8f8c84');
  const stoneLantern = merge([
    paint(new THREE.BoxGeometry(0.5, 0.22, 0.5).translate(0, 0.11, 0), '#8d8a82'),
    paint(new THREE.CylinderGeometry(0.1, 0.13, 0.7, 6).translate(0, 0.57, 0), '#8a877f'),
    paint(new THREE.BoxGeometry(0.44, 0.08, 0.44).translate(0, 0.95, 0), '#85827a'),
    paint(new THREE.ConeGeometry(0.42, 0.3, 4).rotateY(Math.PI / 4).translate(0, 1.38, 0), '#7c7971'),
  ]);
  const lanternWin = new THREE.BoxGeometry(0.3, 0.26, 0.3).translate(0, 1.1, 0);

  const items = { pine: [], round: [], birch: [], flower: [], rock: [], lantern: [], tuft: [] };
  const bubbles = [];
  const puddles = [];
  const mist = [];
  const smoke = [];
  const flies = [];
  const sm = trail.summit;
  const out0 = new THREE.Vector2(sm.x, sm.z).normalize();
  const deckC = new THREE.Vector3(sm.x + out0.x * 2.5, sm.y, sm.z + out0.y * 2.5);

  // 배경 나무
  {
    const R = rng(5);
    for (let k = 0; k < 2800; k++) {
      const r = 6 + Math.sqrt(R()) * 175;
      const a = R() * Math.PI * 2;
      const x = r * Math.cos(a);
      const z = r * Math.sin(a);
      if (x > 80 && r > 64) continue;
      if (Math.hypot(x - deckC.x, z - deckC.z) < 9) continue;
      if (trail.pathDist(x, z) < 2.8) continue;
      const plain = r > 80;
      if (plain && R() > 0.32) continue;
      const y = trail.heightAt(x, z) - 0.05;
      const s = 0.75 + R() * 0.85;
      const tint = new THREE.Color().setHSL(0, 0, 0.88 + R() * 0.22);
      const kind = plain ? (R() < 0.65 ? 'round' : 'pine') : r < 34 || R() < 0.78 ? 'pine' : 'round';
      items[kind].push({ x, y, z, s, ry: R() * 6.283, c: tint });
    }
  }

  // 시대별 소품: 길을 따라가며 놓음
  {
    const R = rng(9);
    let along = 0;
    let nextLantern = 0;
    let prev = trail.pointAt(1);
    for (let d = 1; d <= N; d += 0.8) {
      const e = eraAt(d);
      const p = trail.pointAt(d);
      along += Math.hypot(p.x - prev.x, p.z - prev.z);
      prev = p;
      const dir = trail.dirAt(d);
      const nx = -dir.z;
      const nz = dir.x;
      const side = () => (R() < 0.5 ? 1 : -1);
      const place = (off, s = side()) => {
        const t = (R() - 0.5) * 0.8;
        const x = p.x + nx * off * s + dir.x * t;
        const z = p.z + nz * off * s + dir.z * t;
        return { x, z, y: trail.heightAt(x, z) };
      };
      // 길가 풀 포기(바닷가 · 꼭대기 바위 빼고)
      if (e.look !== 'sea' && R() < 0.85) {
        const q = place(1.05 + R() * 2.4);
        if (trail.pathDist(q.x, q.z) > 1.0) items.tuft.push({ ...q, s: 0.7 + R() * 0.8, ry: R() * 6.283, c: new THREE.Color().setHSL(0, 0, 0.85 + R() * 0.3) });
      }
      if (e.look === 'floral') {
        // 꽃은 무더기로: 한 무더기에 5~9송이, 같은 색 위주
        if (R() < 0.45) {
          const cq = place(1.3 + R() * 6.5);
          const base = FLOWER_COLORS[Math.floor(R() * FLOWER_COLORS.length)];
          const k = 5 + Math.floor(R() * 5);
          for (let i = 0; i < k; i++) {
            const x = cq.x + (R() - 0.5) * 1.3;
            const z = cq.z + (R() - 0.5) * 1.3;
            if (trail.pathDist(x, z) < 1.1 || x > 84) continue;
            const c = R() < 0.8 ? base : FLOWER_COLORS[Math.floor(R() * FLOWER_COLORS.length)];
            items.flower.push({ x, z, y: trail.heightAt(x, z), s: 0.8 + R() * 0.7, ry: R() * 6.283, c });
          }
        }
      } else if (e.look === 'sea') {
        if (R() < 0.12) {
          const q = place(2 + R() * 6);
          if (trail.pathDist(q.x, q.z) > 1.6) items.rock.push({ ...q, s: 0.4 + R() * 0.9, ry: R() * 6.283, c: null });
        }
      } else if (e.look === 'bubbles') {
        if (R() < 0.5) {
          const q = place(1.4 + R() * 7);
          bubbles.push({ x: q.x, y: q.y + 0.3 + R() * 2.2, z: q.z, s: 0.12 + R() * 0.22, ph: R() });
        }
        if (R() < 0.25) {
          const q = place(3 + R() * 8);
          if (trail.pathDist(q.x, q.z) > 2.6) items.birch.push({ ...q, s: 0.8 + R() * 0.5, ry: R() * 6.283, c: null });
        }
      } else if (e.look === 'rain') {
        if (R() < 0.22) {
          const onPath = R() < 0.45;
          const q = onPath ? place(R() * 0.5) : place(1.3 + R() * 2.5);
          puddles.push({ x: q.x, y: (onPath ? p.y + 0.065 : q.y + 0.03), z: q.z, s: onPath ? 0.3 + R() * 0.35 : 0.5 + R() * 0.7 });
        }
        if (R() < 0.35) {
          const q = place(2 + R() * 10);
          mist.push(q.x, q.y + 0.4 + R() * 1.2, q.z);
        }
      } else if (e.look === 'forest') {
        if (R() < 0.3) {
          const q = place(3 + R() * 7);
          if (trail.pathDist(q.x, q.z) > 2.6) items.pine.push({ ...q, s: 0.8 + R() * 0.7, ry: R() * 6.283, c: new THREE.Color().setHSL(0, 0, 0.85 + R() * 0.2) });
        }
      } else if (e.look === 'incense') {
        if (along >= nextLantern) {
          nextLantern = along + 25;
          const q = place(1.7, items.lantern.length % 2 ? 1 : -1);
          items.lantern.push({ ...q, s: 1, ry: Math.atan2(dir.x, dir.z), c: null });
          for (let k = 0; k < 4; k++) smoke.push(q.x + (R() - 0.5) * 0.3, q.y + 1.45, q.z + (R() - 0.5) * 0.3);
        }
        if (R() < 0.3) {
          const q = place(2 + R() * 9);
          mist.push(q.x, q.y + 0.6 + R() * 1.6, q.z);
        }
      } else if (e.look === 'night') {
        if (R() < 0.7) {
          const q = place(1 + R() * 8);
          flies.push(q.x, q.y + 0.4 + R() * 1.9, q.z);
        }
      }
    }
    // 꼭대기 둘레 반딧불
    for (let k = 0; k < 120; k++) {
      const a = R() * Math.PI * 2;
      const r = 4 + R() * 14;
      const x = deckC.x + Math.cos(a) * r;
      const z = deckC.z + Math.sin(a) * r;
      flies.push(x, trail.heightAt(x, z) + 0.5 + R() * 2.2, z);
    }
  }

  const tmp = new THREE.Object3D();
  const instanced = (geom, mat, list) => {
    const m = new THREE.InstancedMesh(geom, mat, Math.max(1, list.length));
    m.count = list.length;
    list.forEach((it, i) => {
      tmp.position.set(it.x, it.y, it.z);
      tmp.rotation.set(0, it.ry || 0, 0);
      tmp.scale.setScalar(it.s || 1);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
      if (it.c) m.setColorAt(i, it.c);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const treeMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  instanced(pine, treeMat, items.pine);
  instanced(round, treeMat, items.round);
  instanced(birch, treeMat, items.birch);
  instanced(flower, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), items.flower);
  instanced(tuft, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), items.tuft);
  instanced(rock, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), items.rock);
  instanced(stoneLantern, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), items.lantern);
  instanced(lanternWin, new THREE.MeshBasicMaterial({ color: '#ffc36a' }), items.lantern);

  // 비눗방울(Glow Up): 천천히 떠오름
  const bubbleMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 12, 8),
    new THREE.MeshPhongMaterial({ color: '#eaf6ff', specular: '#ffffff', shininess: 90, transparent: true, opacity: 0.3, depthWrite: false }),
    Math.max(1, bubbles.length),
  );
  bubbleMesh.count = bubbles.length;
  bubbleMesh.frustumCulled = false;
  scene.add(bubbleMesh);

  // 웅덩이(Dearest): 비 갠 길 위
  instanced(
    new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2),
    new THREE.MeshPhongMaterial({ color: '#56697a', specular: '#d8e6ff', shininess: 120, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    puddles.map((q) => ({ ...q, ry: 0 })),
  );

  // 떠다니는 점들(안개 · 향 연기 · 반딧불) — 화면 쪽을 보는 점 하나로 그림
  const pr = renderer.getPixelRatio();
  const drift = (arr, o) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr.length ? arr : [0, -999, 0], 3));
    const n = g.getAttribute('position').count;
    const ph = new Float32Array(n);
    const R = rng(o.seed || 1);
    for (let i = 0; i < n; i++) ph[i] = R();
    g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: col(o.color) },
        uSize: { value: o.size },
        uOpacity: { value: o.opacity },
        uRise: { value: o.rise || 0 },
        uWob: { value: o.wobble || 0 },
        uSpeed: { value: o.speed || 0.2 },
        uTw: { value: o.twinkle || 0 },
        uPR: { value: pr },
        uTex: { value: dot },
      },
      vertexShader: `attribute float aPhase; uniform float uTime; uniform float uSize; uniform float uRise; uniform float uWob; uniform float uSpeed; uniform float uPR;
        varying float vA; varying float vD; varying float vP;
        void main(){
          vec3 p = position; float t = uTime * uSpeed + aPhase * 7.0;
          float f = uRise > 0.0 ? fract(t) : 0.0;
          p.y += f * uRise;
          p.x += sin(t * 2.1 + aPhase * 9.0) * uWob;
          p.z += cos(t * 1.7 + aPhase * 5.0) * uWob;
          vA = uRise > 0.0 ? sin(f * 3.14159) : 1.0; vP = aPhase;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); vD = -mv.z;
          gl_Position = projectionMatrix * mv;
          gl_PointSize = max(1.5, uSize * uPR * (300.0 / max(0.5, -mv.z)));
        }`,
      fragmentShader: `uniform vec3 uColor; uniform float uOpacity; uniform float uTw; uniform float uTime; uniform sampler2D uTex;
        varying float vA; varying float vD; varying float vP;
        void main(){
          float tw = 1.0 - uTw * 0.5 * (1.0 + sin(uTime * 2.7 + vP * 40.0));
          float a = texture2D(uTex, gl_PointCoord).a * uOpacity * vA * tw * exp(-vD * 0.018);
          if (a < 0.003) discard;
          gl_FragColor = vec4(uColor, a);
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const pts = new THREE.Points(g, mat);
    pts.frustumCulled = false;
    scene.add(pts);
    return mat;
  };
  const driftMats = [
    drift(mist, { color: '#dfe6ec', size: 9, opacity: 0.1, wobble: 0.6, speed: 0.05, seed: 2 }),
    drift(smoke, { color: '#cfcac4', size: 1.4, opacity: 0.22, rise: 2.6, wobble: 0.25, speed: 0.12, seed: 3 }),
    drift(flies, { color: '#eaff9c', size: 0.16, opacity: 0.95, wobble: 0.5, speed: 0.12, twinkle: 0.8, additive: true, seed: 4 }),
  ];

  // ── 표지판: 입구 '1일' · 100일마다(산 쪽) · 장면 날(골짜기 쪽) · 전망대 ──
  const labels = [{ big: '1일', small: dateIso(1) }];
  const signs = [{ day: 3.5, side: 1, li: 0 }]; // 출발하자마자 보이게 조금 앞에
  for (let d = 100; d < N; d += 100) {
    signs.push({ day: d, side: -1, li: labels.length });
    labels.push({ big: `${d}일`, small: dateIso(d) });
  }
  for (const s of scenes) {
    if (s.day <= 1 || s.day >= N) continue;
    signs.push({ day: s.day, side: 1, li: labels.length });
    labels.push({ big: s.title, small: s.date });
  }
  const deckLabel = labels.length;
  labels.push({ big: '1000일 전망대' });
  const atlas = await signAtlas(labels);
  {
    const posts = [];
    const fronts = [];
    const m4 = new THREE.Matrix4();
    const addSign = (pos, ry, li, h = 1.15) => {
      m4.makeRotationY(ry).setPosition(pos.x, pos.y, pos.z);
      for (const sx of [-0.4, 0.4]) {
        posts.push(paint(new THREE.BoxGeometry(0.08, h + 0.2, 0.08).translate(sx, (h + 0.2) / 2, -0.09), '#5a3f28').applyMatrix4(m4));
      }
      posts.push(paint(new THREE.BoxGeometry(1.06, 0.56, 0.05).translate(0, h, -0.03), '#4e3622').applyMatrix4(m4));
      const f = new THREE.PlaneGeometry(1.0, 0.5).translate(0, h, 0.0);
      const [u0, v0, u1, v1] = atlas.uv(li);
      const uv = f.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0);
      fronts.push(f.applyMatrix4(m4));
    };
    for (const s of signs) {
      const p = trail.pointAt(s.day);
      const dir = trail.dirAt(s.day);
      const out = new THREE.Vector2(p.x, p.z).normalize().multiplyScalar(s.side);
      const x = p.x + out.x * 1.75;
      const z = p.z + out.y * 1.75;
      addSign({ x, y: trail.heightAt(x, z), z }, Math.atan2(-dir.x, -dir.z), s.li);
    }
    // 전망대 표지판: 데크 들어오는 쪽(산 안쪽) 끝에 서서 올라오는 사람을 봄 — 골짜기 풍경은 안 가림
    {
      const ry = Math.atan2(-out0.x, -out0.y);
      addSign({ x: deckC.x - out0.x * 4.3, y: deckC.y + 0.15, z: deckC.z - out0.y * 4.3 }, ry, deckLabel, 1.25);
    }
    scene.add(new THREE.Mesh(merge(posts), new THREE.MeshLambertMaterial({ vertexColors: true })));
    scene.add(new THREE.Mesh(merge(fronts.map((f) => paint(f, '#ffffff'))), new THREE.MeshLambertMaterial({ map: atlas.texture, vertexColors: true })));
  }

  // ── 전망대 데크 ──────────────────────────────────────────────
  {
    const parts = [];
    const wood = '#8a6a4a';
    const dark = '#5c4430';
    parts.push(paint(new THREE.CylinderGeometry(5, 5, 0.28, 8).translate(deckC.x, deckC.y + 0.02, deckC.z), wood));
    const rim = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      rim.push(new THREE.Vector3(deckC.x + Math.cos(a) * 4.8, deckC.y, deckC.z + Math.sin(a) * 4.8));
    }
    // 올라오는 길 쪽(안쪽)은 열어 둠
    const inward = Math.atan2(-out0.y, -out0.x);
    rim.forEach((q, i) => {
      const nq = rim[(i + 1) % 8];
      const mid = q.clone().add(nq).multiplyScalar(0.5);
      const a = Math.atan2(mid.z - deckC.z, mid.x - deckC.x);
      const open = Math.abs(Math.atan2(Math.sin(a - inward), Math.cos(a - inward))) < 0.5;
      parts.push(paint(new THREE.BoxGeometry(0.12, 1.0, 0.12).translate(q.x, q.y + 0.6, q.z), dark));
      if (open) return;
      const len = q.distanceTo(nq);
      const rail = new THREE.BoxGeometry(len, 0.08, 0.08);
      rail.rotateY(-Math.atan2(nq.z - q.z, nq.x - q.x));
      rail.translate(mid.x, mid.y + 1.05, mid.z);
      parts.push(paint(rail, dark));
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      parts.push(paint(new THREE.CylinderGeometry(0.18, 0.22, 6, 6).translate(deckC.x + Math.cos(a) * 3.6, deckC.y - 3, deckC.z + Math.sin(a) * 3.6), dark));
    }
    // 긴 의자(골짜기를 봄)
    const bx = deckC.x + out0.x * 1.4;
    const bz = deckC.z + out0.y * 1.4;
    const bench = [
      paint(new THREE.BoxGeometry(1.8, 0.08, 0.45).translate(0, 0.48, 0), wood),
      paint(new THREE.BoxGeometry(0.08, 0.46, 0.4).translate(-0.8, 0.23, 0), dark),
      paint(new THREE.BoxGeometry(0.08, 0.46, 0.4).translate(0.8, 0.23, 0), dark),
    ];
    const bm = new THREE.Matrix4().makeRotationY(Math.atan2(-out0.x, -out0.y)).setPosition(bx, deckC.y + 0.16, bz);
    bench.forEach((b) => parts.push(b.applyMatrix4(bm)));
    scene.add(new THREE.Mesh(merge(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
  }

  // ── 나(걷는 사람) + 등불 빛 ───────────────────────────────────
  const me = createAvatar(0);
  scene.add(me);
  const myLight = new THREE.PointLight('#ffcf8a', 0.3, 9, 1.6);
  scene.add(myLight);
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const glowMat = new THREE.PointsMaterial({ color: '#ffcf8a', map: dot, size: 1.1, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
  const myGlow = new THREE.Points(glowGeo, glowMat);
  myGlow.frustumCulled = false;
  scene.add(myGlow);
  const lanternPos = new THREE.Vector3();

  // ── 하늘 · 빛 · 안개를 진행(s)에 맞춤 ─────────────────────────
  let phase = 'entry';
  let night = 0;
  const tmpC = new THREE.Color();
  function setEnv(s) {
    night = smooth(0.3, 0.93, s);
    const dusk = smooth(0.0, 0.55, s);
    skyMat.uniforms.top.value.copy(SKY.duskTop).lerp(SKY.nightTop, night);
    skyMat.uniforms.hor.value.copy(SKY.duskHor).lerp(tmpC.set('#6f7e98'), dusk).lerp(SKY.nightHor, night);
    skyMat.uniforms.sunAmt.value = 1 - smooth(0.15, 0.6, s);
    skyMat.uniforms.sunDir.value.set(0.876, 0.1 - 0.3 * s, -0.482).normalize();
    cloudMat.color.set('#f6c3a8').lerp(tmpC.set('#262c48'), night);
    cloudMat.opacity = 0.38 - 0.2 * night;
    scene.fog.color.copy(skyMat.uniforms.hor.value).lerp(SKY.nightTop, night * 0.35);
    scene.fog.density = phase === 'summit' ? 0.0035 : 0.017 - 0.004 * night;
    hemi.intensity = 1.25 - 0.85 * night;
    hemi.color.set('#ffe7cf').lerp(tmpC.set('#93a3d6'), night);
    sun.intensity = 1.25 * (1 - smooth(0.1, 0.62, s));
    moon.intensity = 0.55 * night;
    starMat.opacity = smooth(0.5, 0.92, s);
    seaMat.uniforms.uNight.value = night;
    myLight.intensity = 0.3 + 2.4 * night;
    glowMat.opacity = 0.25 + 0.5 * night;
  }

  // ── 카메라 ───────────────────────────────────────────────────
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  let camReady = false;
  let orbit = 0;
  const v3 = new THREE.Vector3();
  function fovTo(f, dt) {
    const k = camReady ? 1 - Math.exp(-dt * 1.2) : 1;
    const nf = camera.fov + (f - camera.fov) * k;
    if (Math.abs(nf - camera.fov) > 0.01) {
      camera.fov = nf;
      camera.updateProjectionMatrix();
    }
  }
  function follow(target, dir, dt) {
    fovTo(60, dt);
    const want = v3.set(target.x - dir.x * 6.2, target.y + 3.1, target.z - dir.z * 6.2);
    const gy = trail.heightAt(want.x, want.z) + 1.0;
    if (want.y < gy) want.y = gy;
    const look = new THREE.Vector3(target.x + dir.x * 9, target.y + 0.4, target.z + dir.z * 9);
    const k = camReady ? 1 - Math.exp(-dt * 4) : 1;
    camPos.lerp(want, k);
    camLook.lerp(look, k);
    camReady = true;
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }
  // 전망대: 데크 가장자리(바라보는 쪽)에 선 나를 어깨 너머로 보며 골짜기를 천천히 둘러봄(넓게 70°).
  // 불빛을 켜면 내 불빛이 떨어진 쪽으로 데크를 따라 걸어가 돌아섬.
  const standAt = new THREE.Vector3();
  const standFor = (a, out) => out.set(deckC.x + Math.cos(a) * 3.7, deckC.y + 0.16, deckC.z + Math.sin(a) * 3.7);
  let focusA = Math.atan2(out0.y, out0.x); // 둘러보는 가운데 방향
  let focusTarget = focusA;
  let turning = false;
  standFor(focusA, standAt);
  function summitCam(dt) {
    fovTo(70, dt);
    orbit += dt * 0.05;
    // 가운데 방향을 천천히 돌려 맞춤(짧은 쪽으로)
    const diff = Math.atan2(Math.sin(focusTarget - focusA), Math.cos(focusTarget - focusA));
    focusA += diff * (1 - Math.exp(-dt * 0.8));
    turning = Math.abs(diff) > 0.03;
    standFor(focusA, standAt);
    const a = focusA + Math.sin(orbit) * 0.75;
    const o = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const want = new THREE.Vector3(standAt.x - o.x * 2.6, standAt.y + 3.0, standAt.z - o.z * 2.6);
    const look = new THREE.Vector3(standAt.x + o.x * 40, standAt.y + 3.0 - 40 * Math.tan(0.47), standAt.z + o.z * 40);
    const k = camReady ? 1 - Math.exp(-dt * 1.5) : 1;
    camPos.lerp(want, k);
    camLook.lerp(look, k);
    camReady = true;
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  // ── 바깥에 주는 손잡이 ───────────────────────────────────────
  let stepPhase = 0;
  let curDay = 1;
  let walkingNow = false;
  function setPlayer(day, walking, dt) {
    curDay = day;
    walkingNow = walking;
    if (walking) stepPhase += dt * 7.5;
    if (phase === 'summit') {
      summitCam(dt);
      if (turning) stepPhase += dt * 7.5;
      me.position.copy(standAt);
      me.rotation.y = Math.atan2(Math.cos(focusA), Math.sin(focusA));
      me.userData.step(stepPhase, turning);
    } else {
      const p = trail.pointAt(day);
      const dir = trail.dirAt(day);
      me.position.set(p.x, p.y + 0.05, p.z);
      me.rotation.y = Math.atan2(dir.x, dir.z);
      me.userData.step(stepPhase, walking);
      follow(me.position, dir, dt);
    }
    me.updateMatrixWorld();
    lanternPos.set(0.3, 0.56, 0.1).applyMatrix4(me.matrixWorld);
    myLight.position.copy(lanternPos);
    myGlow.position.copy(lanternPos);
    setEnv(phase === 'summit' ? 1 : (day - 1) / Math.max(1, N - 1));
  }

  let time = 0;
  function render(dt) {
    time += dt;
    seaMat.uniforms.uTime.value = time;
    for (const m of driftMats) m.uniforms.uTime.value = time;
    // 비눗방울은 내 근처에 있을 때만 움직임
    if (bubbles.length) {
      bubbles.forEach((b, i) => {
        const f = (time * 0.12 + b.ph) % 1;
        tmp.position.set(b.x + Math.sin(time * 0.6 + b.ph * 9) * 0.25, b.y + f * 2.6, b.z + Math.cos(time * 0.5 + b.ph * 7) * 0.25);
        tmp.rotation.set(0, 0, 0);
        tmp.scale.setScalar(b.s * Math.sin(Math.min(1, f * 1.2) * Math.PI) + 0.001);
        tmp.updateMatrix();
        bubbleMesh.setMatrixAt(i, tmp.matrix);
      });
      bubbleMesh.instanceMatrix.needsUpdate = true;
    }
    sky.position.copy(camera.position);
    stars.position.copy(camera.position);
    renderer.render(scene, camera);
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  // 결과 그림용: 내 뒤 위쪽에서 골짜기 불빛을 넓게(가로 그림). 잠깐 캔버스 크기를 바꿔 한 번 그리고 되돌림.
  // target(내 불빛 자리)이 있으면 그쪽을 바라봄 → 결과 그림에 내 불빛이 들어감
  function snapshot(w, h, target) {
    const pr = renderer.getPixelRatio();
    const size = renderer.getSize(new THREE.Vector2());
    const cam = new THREE.PerspectiveCamera(56, w / h, 0.1, 2000);
    const o = target ? new THREE.Vector3(target.x - deckC.x, 0, target.z - deckC.z).normalize() : new THREE.Vector3(out0.x, 0, out0.y);
    const sa = standFor(Math.atan2(o.z, o.x), new THREE.Vector3());
    cam.position.set(sa.x - o.x * 4.2, sa.y + 5.6, sa.z - o.z * 4.2);
    let pitch = 0.3;
    if (target) {
      // 내 불빛이 그림 아래쪽 1/3 안에 오도록 조금 더 내려다봄
      const dx = Math.hypot(target.x - cam.position.x, target.z - cam.position.z);
      const down = Math.atan2(cam.position.y - target.y, dx);
      pitch = Math.min(0.42, Math.max(0.3, down - 0.12));
    }
    cam.lookAt(cam.position.x + o.x * 40, cam.position.y - 40 * Math.tan(pitch), cam.position.z + o.z * 40);
    const ry = me.rotation.y;
    const mp = me.position.clone();
    me.position.copy(sa);
    me.rotation.y = Math.atan2(o.x, o.z);
    me.updateMatrixWorld();
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    sky.position.copy(cam.position);
    stars.position.copy(cam.position);
    renderer.render(scene, cam);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(renderer.domElement, 0, 0, w, h);
    renderer.setPixelRatio(pr);
    renderer.setSize(size.x, size.y, false);
    me.rotation.y = ry;
    me.position.copy(mp);
    return c;
  }

  function lookToward(target) {
    if (target) focusTarget = Math.atan2(target.z - deckC.z, target.x - deckC.x);
  }

  return {
    renderer,
    scene,
    camera,
    trail,
    deck: deckC,
    snapshot,
    lookToward,
    setPlayer,
    setPhase(p) {
      phase = p;
    },
    phase: () => phase,
    night: () => night,
    render,
    lanternPos: () => lanternPos.clone(),
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
    eraAt,
    onContextRestored: (cb) => restoredCbs.push(cb),
    myColor: (c) => me.userData.setColor(c),
    day: () => curDay,
    walking: () => walkingNow,
  };
}
