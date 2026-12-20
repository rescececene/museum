// 산 아래 불빛 — 지금까지 전망대에 오른 리마인 수만큼. 산 밑부터 바깥으로 차오름, 바다 위엔 떠 있는 등불.
import * as THREE from 'three';
import { dotTexture } from './gfx.js';

const CAP = 30000;
const WARM = ['#ffc46b', '#ffd79a', '#ffb48e', '#fff0c8', '#ffcf7a'].map((h) => new THREE.Color(h));

const hash = (n) => {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const SPREAD = 1.75; // 전망대가 바라보는 쪽 ±100° — 산 뒤쪽은 꼭대기에서 안 보여서 거기엔 두지 않음

export function valleyPos(i, trail) {
  // 등불 무리: 6개씩 한 무리, 무리 자리는 전망대 앞 반원에 고르게 퍼지되 무리 안은 제멋대로
  const g = Math.floor(i / 6);
  const face = Math.atan2(trail.summit.z, trail.summit.x);
  const a0 = face + (((g * 0.6180339887) % 1) - 0.5) * 2 * SPREAD + (hash(g * 3 + 1) - 0.5) * 0.06;
  // 길(반지름 100 안쪽)보다 넉넉히 바깥(140m)부터 차오름 → 전망대에서 데크 바닥에 안 가리고 첫 불빛부터 보임
  const r0 = 140 + 190 * Math.sqrt((g + 0.5) / (CAP / 6)) + hash(g * 3 + 2) * 6;
  const k = i % 6;
  const ang = hash(i * 7 + 5) * Math.PI * 2;
  const rad = k === 0 ? 0 : 1.2 + hash(i * 7 + 6) * 3.2;
  let x = r0 * Math.cos(a0) + Math.cos(ang) * rad;
  let z = r0 * Math.sin(a0) + Math.sin(ang) * rad;
  let r = Math.hypot(x, z);
  if (r < 108 && trail.pathDist(x, z) < 2.2) {
    const aa = Math.atan2(z, x);
    r += 3.5;
    x = r * Math.cos(aa);
    z = r * Math.sin(aa);
  }
  const onSea = x > 95;
  return new THREE.Vector3(x, onSea ? -0.3 : trail.heightAt(x, z) + 0.35, z);
}

function pointsMat(dot, pr, size) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 }, uPR: { value: pr }, uSize: { value: size }, uTex: { value: dot } },
    vertexShader: `attribute vec3 aColor; attribute float aPhase; uniform float uTime; uniform float uPR; uniform float uSize;
      varying vec3 vC; varying float vT; varying float vD;
      void main(){
        vC = aColor; vT = 0.78 + 0.22 * sin(uTime * (0.8 + aPhase) + aPhase * 50.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(3.0 * uPR, uSize * uPR * (300.0 / max(1.0, -mv.z)));
      }`,
    fragmentShader: `uniform float uOpacity; uniform sampler2D uTex; varying vec3 vC; varying float vT; varying float vD;
      void main(){
        // 가운데는 하얗게 타고 둘레는 따뜻하게 번지는 등불
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float core = smoothstep(0.35, 0.0, r);
        float halo = texture2D(uTex, gl_PointCoord).a;
        float a = (halo * 0.75 + core * 0.6) * uOpacity * vT * (0.6 + 0.4 * exp(-vD * 0.004));
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vC, vec3(1.0, 0.97, 0.9), core * 0.7), a);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createValley(scene, trail, pr = 1) {
  const dot = dotTexture(64);
  const pos = new Float32Array(CAP * 3);
  const colr = new Float32Array(CAP * 3);
  const ph = new Float32Array(CAP);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aColor', new THREE.BufferAttribute(colr, 3));
  g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  g.setDrawRange(0, 0);
  const mat = pointsMat(dot, pr, 3.4);
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  scene.add(pts);

  // 내 불빛(조금 더 크고 숨 쉬듯)과 날아가는 불빛
  const one = (size) => {
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute([0, -999, 0], 3));
    gg.setAttribute('aColor', new THREE.Float32BufferAttribute([1, 0.86, 0.6], 3));
    gg.setAttribute('aPhase', new THREE.Float32BufferAttribute([0.3], 1));
    const m = pointsMat(dot, pr, size);
    const p = new THREE.Points(gg, m);
    p.frustumCulled = false;
    p.visible = false;
    scene.add(p);
    return p;
  };
  const mine = one(8);
  const flyer = one(4);

  let built = 0;
  let total = 0;
  let time = 0;
  let fly = null;
  let mineN = 0; // 내 불빛 번호(전망대 카메라 · 결과 그림이 그쪽을 봄)

  function setTotal(n) {
    total = Math.max(0, n | 0);
    const want = Math.min(CAP, total);
    for (; built < want; built++) {
      const v = valleyPos(built, trail);
      pos[built * 3] = v.x;
      pos[built * 3 + 1] = v.y;
      pos[built * 3 + 2] = v.z;
      const c = WARM[built % WARM.length];
      colr[built * 3] = c.r;
      colr[built * 3 + 1] = c.g;
      colr[built * 3 + 2] = c.b;
      ph[built] = ((built * 0.6180339887) % 1) * 1.6;
    }
    g.getAttribute('position').needsUpdate = true;
    g.getAttribute('aColor').needsUpdate = true;
    g.getAttribute('aPhase').needsUpdate = true;
    g.setDrawRange(0, want);
  }

  function setMine(n) {
    if (!n) return;
    mineN = n;
    const v = valleyPos(n - 1, trail);
    mine.geometry.getAttribute('position').setXYZ(0, v.x, v.y + 0.2, v.z);
    mine.geometry.getAttribute('position').needsUpdate = true;
    mine.visible = true;
  }

  function lightMine(n, from) {
    mineN = n;
    return new Promise((resolve) => {
      const to = valleyPos(n - 1, trail);
      const ctrl = from.clone().lerp(to, 0.35);
      ctrl.y = Math.max(from.y, to.y) + 18;
      fly = { from: from.clone(), ctrl, to, t: 0, n, resolve };
      flyer.visible = true;
    });
  }

  function update(dt, night = 1) {
    time += dt;
    mat.uniforms.uTime.value = time;
    mat.uniforms.uOpacity.value = 0.12 + 0.88 * night;
    mine.material.uniforms.uTime.value = time * 2.2;
    flyer.material.uniforms.uTime.value = time;
    if (fly) {
      fly.t = Math.min(1, fly.t + dt / 2.5);
      const t = fly.t;
      const e = t * t * (3 - 2 * t);
      const a = fly.from.clone().lerp(fly.ctrl, e);
      const b = fly.ctrl.clone().lerp(fly.to, e);
      const p = a.lerp(b, e);
      flyer.geometry.getAttribute('position').setXYZ(0, p.x, p.y, p.z);
      flyer.geometry.getAttribute('position').needsUpdate = true;
      if (t >= 1) {
        flyer.visible = false;
        setTotal(Math.max(total, fly.n));
        setMine(fly.n);
        const r = fly.resolve;
        fly = null;
        r();
      }
    }
  }

  return {
    setTotal,
    setMine,
    lightMine,
    update,
    total: () => total,
    minePos: () => (mineN ? valleyPos(mineN - 1, trail) : null),
    mineShown: () => mine.visible,
  };
}
