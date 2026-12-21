// 3D 공통 도구 — 모양 합치기, 색 칠하기, 부드러운 점 그림
import * as THREE from 'three';

// 한 가지 색을 꼭짓점 색으로
export function paint(geom, color) {
  const g = geom.index ? geom.toNonIndexed() : geom;
  const c = new THREE.Color(color);
  const n = g.getAttribute('position').count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

// 여러 모양을 한 모양으로(같은 속성을 가진 것끼리) — draw call 줄이기
export function merge(geoms) {
  const parts = geoms.map((g) => (g.index ? g.toNonIndexed() : g));
  const names = ['position', 'normal', 'uv', 'color'].filter((n) => parts.every((p) => p.getAttribute(n)));
  const out = new THREE.BufferGeometry();
  for (const n of names) {
    const size = parts[0].getAttribute(n).itemSize;
    const total = parts.reduce((s, p) => s + p.getAttribute(n).count, 0);
    const arr = new Float32Array(total * size);
    let o = 0;
    for (const p of parts) {
      const a = p.getAttribute(n).array;
      arr.set(a, o);
      o += a.length;
    }
    out.setAttribute(n, new THREE.BufferAttribute(arr, size));
  }
  return out;
}

// 가운데가 밝고 가장자리가 사라지는 동그란 점
export function dotTexture(size = 64, soft = 0.0) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(Math.min(0.9, 0.25 + soft), 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// 발밑 그림자: 가운데가 진하고 가장자리로 사라지는 둥근 그림(사람이 바닥에 떠 보이지 않게)
export function contactShadowMaterial(opacity = 0.42) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(0,0,0,1)');
  grd.addColorStop(0.45, 'rgba(0,0,0,0.55)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  return new THREE.MeshBasicMaterial({ map: t, color: '#000000', transparent: true, opacity, depthWrite: false, toneMapped: false });
}
export const contactShadowGeometry = () => new THREE.PlaneGeometry(0.95, 0.75).rotateX(-Math.PI / 2);

// 응원봉이 바닥을 비추는 빛(가운데가 밝고 가장자리로 사라짐) — 더하기로 그려 여럿이 모이면 반딧불처럼
export function floorGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// 빛 번짐(블룸): 장면 → 밝은 곳만 작게 흐려 더하기 → 톤 매핑 · sRGB(OutputPass). 휴대폰은 더 작게 · 더 약하게.
// three.js 공식 부품(vendor/addons, r187 그대로). 값은 scene.bloomFor(공간) — 바뀌면 천천히 따라감
export async function createBloom(renderer, scene, camera, { mobile = false } = {}) {
  const url = (f) => new URL(`../vendor/addons/postprocessing/${f}`, import.meta.url).href;
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all(
    ['EffectComposer.js', 'RenderPass.js', 'UnrealBloomPass.js', 'OutputPass.js'].map((f) => import(url(f))),
  );
  const size = renderer.getSize(new THREE.Vector2());
  const composer = new EffectComposer(renderer);
  if (!mobile && renderer.capabilities.isWebGL2) composer.renderTarget1.samples = composer.renderTarget2.samples = 4; // 계단 현상 줄이기(컴퓨터만)
  const pass = new RenderPass(scene, camera);
  const SCALE = mobile ? 0.4 : 0.6; // 번짐은 작은 그림에서 계산
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x * SCALE, size.y * SCALE), 0.5, 0.6, 1.2);
  const setBloomSize = bloom.setSize.bind(bloom);
  bloom.setSize = (w, h) => setBloomSize(Math.max(64, Math.round(w * SCALE)), Math.max(64, Math.round(h * SCALE)));
  composer.addPass(pass);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(size.x, size.y);
  const K = mobile ? 0.8 : 1; // 휴대폰은 조금 약하게
  const cur = { strength: 0.5, radius: 0.6, threshold: 1.2 };
  let want = { ...cur };
  return {
    set(v) {
      if (v) want = { strength: v.strength ?? cur.strength, radius: v.radius ?? cur.radius, threshold: v.threshold ?? cur.threshold };
    },
    snap() {
      Object.assign(cur, want);
    },
    update(dt) {
      const k = 1 - Math.exp(-dt * 2);
      for (const key of ['strength', 'radius', 'threshold']) cur[key] += (want[key] - cur[key]) * k;
      bloom.strength = cur.strength * K;
      bloom.radius = cur.radius;
      bloom.threshold = cur.threshold;
    },
    render() {
      composer.render();
    },
    setSize(w, h) {
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
    },
    // 결과 그림: 다른 카메라 · 크기로 한 번(캔버스 크기는 부르는 쪽이 맞춰 둠)
    renderWith(cam, w, h) {
      const pr = composer._pixelRatio;
      composer.setPixelRatio(1);
      composer.setSize(w, h);
      pass.camera = cam;
      composer.render();
      pass.camera = camera;
      composer.setPixelRatio(pr);
      const s = renderer.getSize(new THREE.Vector2());
      composer.setSize(s.x, s.y);
    },
    values: () => ({ ...cur, strength: cur.strength * K }),
    dispose() {
      composer.dispose();
      bloom.dispose();
    },
  };
}
