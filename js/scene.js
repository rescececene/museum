// 공간 · 빛(T4) — 블렌더 Cycles 로 빛을 미리 구운 공간(scene/<id>.glb + scene/<id>_lm.webp)을 three.js 에 얹는다.
// 정적 메시 = MeshBasicMaterial(map = 재질 사진(uv0, 반복) · lightMap = 빛 그림(uv1)) — 휴대폰에서 가볍게(빛 계산 없음).
// 움직이는 것(사람 · 전시물)은 moodLights 의 반구광 · 방향광으로, 빛 계산을 안 받는 사진 · 빛 상자 면은 photoGain 을 곱해 맞춤.
// glb 가 아직 없으면 plan.js 로 임시 상자 방을 그림(다른 담당이 먼저 일할 수 있게).
//
// 쓰는 법(웹 화면 담당):
//   setupRenderer(renderer)                  — 처음 한 번
//   const g = await loadSpace('garden', scene) — 그 공간 묶음을 장면에 넣고 돌려줌(좌표는 plan.js 그대로, 세계 좌표)
//   moodLights('garden')                     — 공간이 바뀔 때(부드럽게 바뀜). 안 부르면 카메라 자리로 알아서 고름
//   updateScene(dt, t, camera)               — 매 프레임(물결 · 빛 바뀜)
//   photoGain('story')                       — 사진 · 빛 상자 면 MeshBasic 색에 곱할 값
import * as THREE from 'three';
import * as P from './plan.js';

// ── 파일 목록(빌드가 자동으로 고쳐 씀 — check_scene.py 가 실제 파일과 맞춰 봄) ──
// <SCENE_FILES>
export const SCENE_FILES = {
  garden: [],
  story: [],
  wall: [],
  room1000: [],
  lounge: [],
};
// </SCENE_FILES>

const BASE = new URL('../scene/', import.meta.url);

// ── 공간마다 빛 분위기 ──
// hemi: 움직이는 것의 바탕 빛(위 · 아래 색, 세기) · dir: 주 빛(색 · 세기 · 오는 쪽) · gain: 사진 밝기 · bg: 빈 곳 색
const MOOD = {
  garden: { sky: 0xf3eee4, ground: 0xc9bba3, hemi: 1.9, dir: 0xfff0d8, dirI: 1.6, from: [-0.32, 1, 0.38], gain: 1.0, bg: 0xe8e2d6 },
  story: { sky: 0x8d8780, ground: 0x2a2724, hemi: 0.55, dir: 0xffe2bd, dirI: 0.9, from: [0.2, 1, 0.3], gain: 0.92, bg: 0x111012 },
  wall: { sky: 0xb4c2ff, ground: 0x2b2f52, hemi: 0.8, dir: 0xdfe6ff, dirI: 1.0, from: [-1, 0.5, 0], gain: 1.0, bg: 0x0d0f1c },
  room1000: { sky: 0x4a3a30, ground: 0x1a120d, hemi: 0.45, dir: 0xffc88e, dirI: 0.7, from: [0, 1, 0.2], gain: 0.8, bg: 0x070605 },
  lounge: { sky: 0xf1e3cf, ground: 0x9b8063, hemi: 1.2, dir: 0xffe1bb, dirI: 1.0, from: [0.3, 1, -0.2], gain: 0.95, bg: 0x2b2520 },
};

export function setupRenderer(renderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  _renderer = renderer;
}

export function photoGain(spaceId) {
  return (MOOD[spaceId] || MOOD.garden).gain;
}

// ── 움직이는 것을 위한 빛(장면에 하나씩, 공간이 바뀌면 부드럽게 옮겨 감) ──
let _scene = null;
let _renderer = null;
let _moodId = null;
let _moodAuto = true;
const rig = { hemi: null, dir: null, to: null };

function ensureRig() {
  if (rig.hemi || !_scene) return;
  rig.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  rig.hemi.name = 'scene:hemi';
  rig.dir = new THREE.DirectionalLight(0xffffff, 1);
  rig.dir.name = 'scene:dir';
  rig.dir.target.name = 'scene:dir-target';
  _scene.add(rig.hemi, rig.dir, rig.dir.target);
  applyMood(MOOD.garden, 1);
}

function applyMood(m, k) {
  const c = (hex) => new THREE.Color(hex);
  rig.hemi.color.lerp(c(m.sky), k);
  rig.hemi.groundColor.lerp(c(m.ground), k);
  rig.hemi.intensity += (m.hemi - rig.hemi.intensity) * k;
  rig.dir.color.lerp(c(m.dir), k);
  rig.dir.intensity += (m.dirI - rig.dir.intensity) * k;
  const v = new THREE.Vector3(...m.from).normalize();
  const cur = rig.dir.position.clone().sub(rig.dir.target.position);
  if (cur.lengthSq() < 1e-6) cur.copy(v);
  cur.normalize().lerp(v, k).normalize();
  rig.dir.position.copy(rig.dir.target.position).addScaledVector(cur, 30);
}

export function moodLights(spaceId, scene) {
  if (scene) _scene = scene;
  ensureRig();
  if (!MOOD[spaceId]) return rig;
  _moodAuto = false;
  _moodId = spaceId;
  rig.to = MOOD[spaceId];
  return rig;
}

// ── 공간 불러오기 ──
const loaded = new Map(); // id → Group
const waters = []; // 물결 셰이더 재질

export async function loadSpace(id, scene) {
  if (scene) _scene = scene;
  ensureRig();
  if (loaded.has(id)) {
    const g = loaded.get(id);
    if (scene && g.parent !== scene) scene.add(g);
    return g;
  }
  const group = new THREE.Group();
  group.name = `space:${id}`;
  group.userData.space = id;
  let baked = false;
  if ((SCENE_FILES[id] || []).length) {
    try {
      await loadBaked(id, group);
      baked = true;
    } catch (e) {
      console.warn(`[scene] ${id} 구운 공간을 못 읽음 → 임시 상자`, e);
      group.clear();
    }
  }
  if (!baked) buildFallback(id, group);
  group.userData.baked = baked;
  if (id === 'garden') addGardenExtras(group);
  loaded.set(id, group);
  if (scene) scene.add(group);
  return group;
}

// ── 매 프레임 ──
const _v = new THREE.Vector3();
export function updateScene(dt, t, camera) {
  for (const w of waters) {
    w.uniforms.uTime.value = t;
    if (camera) w.uniforms.uCam.value.copy(camera.getWorldPosition(_v));
  }
  if (!rig.hemi) return;
  if (_moodAuto && camera) {
    camera.getWorldPosition(_v);
    const sid = P.spaceAt(_v.x, _v.z);
    if (sid && sid !== _moodId) {
      _moodId = sid;
      rig.to = MOOD[sid];
    }
  }
  if (rig.to) applyMood(rig.to, 1 - Math.exp(-(dt || 0.016) * 2.5));
}

// ───────────────────────── 구운 공간(glb) ─────────────────────────
// 재질 이름(블렌더에서 붙임) → three.js 재질. tex = scene/tex/<tex>.webp(uv0), emit = 빛나는 면(빛 그림 없음)
const MATS = {};
const texCache = new Map();
function loadTex(url, srgb = true) {
  if (texCache.has(url)) return texCache.get(url);
  const p = new Promise((res, rej) => {
    new THREE.TextureLoader().load(
      url,
      (t) => {
        t.flipY = false;
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = Math.min(8, _renderer ? _renderer.capabilities.getMaxAnisotropy() : 4);
        res(t);
      },
      undefined,
      rej,
    );
  });
  texCache.set(url, p);
  return p;
}

async function loadBaked(id, group) {
  const files = SCENE_FILES[id];
  const glbF = files.find((f) => f.url.endsWith('.glb'));
  const lmF = files.find((f) => f.url.includes('_lm.'));
  const [buf, lm] = await Promise.all([
    fetch(new URL(glbF.url, BASE)).then((r) => {
      if (!r.ok) throw new Error(`${glbF.url} ${r.status}`);
      return r.arrayBuffer();
    }),
    lmF ? loadTex(new URL(lmF.url, BASE).href, true) : null,
  ]);
  if (lm) {
    lm.wrapS = lm.wrapT = THREE.ClampToEdgeWrapping;
    lm.channel = 1;
    lm.generateMipmaps = true;
  }
  const meta = files.find((f) => f.lmScale) || {};
  const parts = parseGlb(buf);
  for (const part of parts) {
    const mesh = new THREE.Mesh(part.geometry, await makeMaterial(part.material, lm, meta.lmScale || 1, id));
    mesh.name = part.name;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    group.add(mesh);
  }
}

async function makeMaterial(name, lm, lmScale, id) {
  const key = name.replace(/\.\d+$/, '');
  const spec = MATS[key] || { color: 0xbbb6ad };
  if (spec.emit) {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(spec.emit).multiplyScalar(spec.power || 1) });
    m.name = key;
    return m;
  }
  const m = new THREE.MeshBasicMaterial({ color: spec.color ?? 0xffffff });
  m.name = key;
  if (spec.tex) m.map = await loadTex(new URL(`tex/${spec.tex}.webp`, BASE).href, true);
  if (lm) {
    m.lightMap = lm;
    m.lightMapIntensity = Math.PI * lmScale; // three: indirectDiffuse += lightMap · intensity / π
  }
  return m;
}

// 작은 glb 읽기(블렌더가 내보낸 것만 — 메시 · uv0 · uv1 · 재질 이름). GLTFLoader 를 안 싣기 위해
function parseGlb(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('glb 아님');
  let off = 12;
  let json = null;
  let bin = null;
  while (off < buf.byteLength) {
    const len = dv.getUint32(off, true);
    const type = dv.getUint32(off + 4, true);
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, len)));
    else if (type === 0x004e4942) bin = buf.slice(off + 8, off + 8 + len);
    off += 8 + len;
  }
  const COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const acc = (i) => {
    const a = json.accessors[i];
    const bv = json.bufferViews[a.bufferView];
    const T = COMP[a.componentType];
    const n = SIZE[a.type];
    const start = (bv.byteOffset || 0) + (a.byteOffset || 0);
    const stride = bv.byteStride || 0;
    if (stride && stride !== n * T.BYTES_PER_ELEMENT) {
      const out = new T(a.count * n);
      const src = new DataView(bin);
      for (let k = 0; k < a.count; k++)
        for (let c = 0; c < n; c++) {
          const o = start + k * stride + c * T.BYTES_PER_ELEMENT;
          out[k * n + c] = T === Float32Array ? src.getFloat32(o, true) : T === Uint16Array ? src.getUint16(o, true) : src.getUint32(o, true);
        }
      return { array: out, n, normalized: !!a.normalized };
    }
    return { array: new T(bin, start, a.count * n), n, normalized: !!a.normalized };
  };
  const out = [];
  const visit = (ni, parentM) => {
    const node = json.nodes[ni];
    const m = new THREE.Matrix4();
    if (node.matrix) m.fromArray(node.matrix);
    else
      m.compose(
        new THREE.Vector3(...(node.translation || [0, 0, 0])),
        new THREE.Quaternion(...(node.rotation || [0, 0, 0, 1])),
        new THREE.Vector3(...(node.scale || [1, 1, 1])),
      );
    const world = parentM.clone().multiply(m);
    if (node.mesh !== undefined) {
      const mesh = json.meshes[node.mesh];
      mesh.primitives.forEach((pr, k) => {
        const g = new THREE.BufferGeometry();
        const map = { POSITION: 'position', TEXCOORD_0: 'uv', TEXCOORD_1: 'uv1', NORMAL: 'normal', COLOR_0: 'color' };
        for (const [attr, name] of Object.entries(map)) {
          if (pr.attributes[attr] === undefined) continue;
          const a = acc(pr.attributes[attr]);
          g.setAttribute(name, new THREE.BufferAttribute(a.array, a.n, a.normalized));
        }
        if (pr.indices !== undefined) {
          const a = acc(pr.indices);
          g.setIndex(new THREE.BufferAttribute(a.array, 1));
        }
        g.applyMatrix4(world);
        g.computeBoundingSphere();
        const matName = pr.material !== undefined ? json.materials[pr.material].name || 'mat' : 'mat';
        out.push({ name: `${mesh.name || 'mesh'}:${k}`, geometry: g, material: matName });
      });
    }
    for (const c of node.children || []) visit(c, world);
  };
  const sc = json.scenes[json.scene || 0];
  for (const ni of sc.nodes) visit(ni, new THREE.Matrix4());
  return out;
}

// ───────────────────────── 정원: 물 · 하늘 ─────────────────────────
function addGardenExtras(group) {
  // 하늘(차양 구멍 사이로 보임) — 빛 계산 없이 밝게
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 80),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xeef3f6).multiplyScalar(1.4), side: THREE.DoubleSide, fog: false }),
  );
  sky.rotation.x = Math.PI / 2;
  sky.position.set(0, 16, 0);
  sky.name = 'garden:sky';
  group.add(sky);
  // 얕은 물(물 바닥 돌은 구워 둔 것, 그 위에 반투명 물결 면)
  const pool = P.POOL;
  const geo = new THREE.PlaneGeometry(pool.x1 - pool.x0, pool.z1 - pool.z0, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = waterMaterial();
  const water = new THREE.Mesh(geo, mat);
  water.position.set((pool.x0 + pool.x1) / 2, WATER_Y, (pool.z0 + pool.z1) / 2);
  water.name = 'garden:water';
  water.renderOrder = 2;
  group.add(water);
}
export const WATER_Y = -0.04;

function waterMaterial() {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uCam: { value: new THREE.Vector3(0, 1.6, 8) },
      uSky: { value: new THREE.Color(0xf4f1ea) },
      uDeep: { value: new THREE.Color(0x6f7c76) },
      uSun: { value: new THREE.Vector3(-0.32, 1, 0.38).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uCam; uniform vec3 uSky; uniform vec3 uDeep; uniform vec3 uSun;
      varying vec3 vW;
      vec2 wave(vec2 p, vec2 d, float f, float s, float a) {
        float ph = dot(p, d) * f + uTime * s;
        return d * cos(ph) * a * f;
      }
      void main() {
        vec2 p = vW.xz;
        vec2 g = wave(p, normalize(vec2(1.0, 0.35)), 2.1, 0.9, 0.010)
               + wave(p, normalize(vec2(-0.4, 1.0)), 3.3, 1.3, 0.006)
               + wave(p, normalize(vec2(0.8, -0.7)), 5.7, 1.9, 0.003)
               + wave(p, normalize(vec2(-1.0, -0.2)), 9.1, 2.6, 0.0016);
        vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
        vec3 v = normalize(uCam - vW);
        float fr = 0.02 + 0.98 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
        vec3 r = reflect(-v, n);
        vec3 refl = mix(uSky * 0.85, uSky * 1.25, smoothstep(0.0, 0.6, r.y));
        float spec = pow(max(dot(r, uSun), 0.0), 220.0) * 6.0;
        vec3 col = mix(uDeep, refl, fr) + spec;
        float alpha = clamp(0.16 + fr * 0.8 + spec, 0.0, 0.92);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  m.name = 'water';
  waters.push(m);
  return m;
}

// ───────────────────────── 임시 상자 방(glb 가 없을 때) ─────────────────────────
const FB = {
  garden: { floor: 0xe9e4da, wall: 0xf1ede5, ceil: null },
  story: { floor: 0x3a3634, wall: 0x55524f, ceil: 0x1d1c1c },
  wall: { floor: 0x1b1e2e, wall: 0x22263a, ceil: 0x111320 },
  room1000: { floor: 0x2e2620, wall: 0x7a4632, ceil: 0x0b0908 },
  lounge: { floor: 0x8a6c51, wall: 0xe8dcc8, ceil: 0xefe6d8 },
};
function std(color, rough = 0.85) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
}
function box(group, mat, x0, x1, y0, y1, z0, z1) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  const m = new THREE.Mesh(g, mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  group.add(m);
  return m;
}
// 벽 한 줄(축에 나란한 선)에서 문 구멍을 뺀 구간
function wallRuns(axis, at, a0, a1) {
  const holes = [];
  for (const d of P.DOORS) {
    const crosses = axis === 'x' ? d.z0 < at && d.z1 > at : d.x0 < at && d.x1 > at;
    if (!crosses) continue;
    holes.push(axis === 'x' ? [d.x0, d.x1, d.h] : [d.z0, d.z1, d.h]);
  }
  holes.sort((p, q) => p[0] - q[0]);
  const runs = [];
  let cur = a0;
  for (const [h0, h1, h] of holes) {
    if (h1 <= a0 || h0 >= a1) continue;
    if (h0 > cur) runs.push([cur, h0, null]);
    runs.push([Math.max(h0, a0), Math.min(h1, a1), h]);
    cur = Math.max(cur, h1);
  }
  if (cur < a1) runs.push([cur, a1, null]);
  return runs;
}
function buildFallback(id, group) {
  const s = P.SPACES.find((q) => q.id === id);
  if (!s) return;
  const c = FB[id];
  const T = P.WALL_T / 2;
  const fl = std(c.floor, 0.7);
  const wl = std(c.wall, 0.95);
  if (s.shape === 'rect') {
    box(group, fl, s.x0, s.x1, -0.1, 0, s.z0, s.z1);
    for (const [axis, at] of [
      ['x', s.z0],
      ['x', s.z1],
      ['z', s.x0],
      ['z', s.x1],
    ]) {
      for (const [a0, a1, hole] of wallRuns(axis, at, axis === 'x' ? s.x0 - T : s.z0 - T, axis === 'x' ? s.x1 + T : s.z1 + T)) {
        const y0 = hole ? hole : 0;
        if (y0 >= s.ceil) continue;
        if (axis === 'x') box(group, wl, a0, a1, y0, s.ceil, at - T, at + T);
        else box(group, wl, at - T, at + T, y0, s.ceil, a0, a1);
      }
    }
    if (c.ceil !== null) box(group, std(c.ceil), s.x0 - T, s.x1 + T, s.ceil, s.ceil + 0.2, s.z0 - T, s.z1 + T);
  } else {
    // 둥근 방: 바닥(비탈) · 둥근 벽(북쪽 문 구멍) · 돔
    const r = P.RAMP;
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const rr = (s.r * i) / 24;
      pts.push(new THREE.Vector2(rr, P.heightAt(s.x + rr, s.z)));
    }
    pts.push(new THREE.Vector2(s.r, -0.1));
    const floor = new THREE.Mesh(new THREE.LatheGeometry(pts.reverse(), 64), fl);
    floor.position.set(s.x, 0, s.z);
    group.add(floor);
    const gapHalf = Math.asin(2.2 / s.r);
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(s.r + T, s.r + T, s.ceil * 0.6, 72, 1, true, Math.PI + gapHalf, Math.PI * 2 - gapHalf * 2),
      new THREE.MeshStandardMaterial({ color: c.wall, roughness: 1, side: THREE.DoubleSide }),
    );
    wall.position.set(s.x, (s.ceil * 0.6) / 2, s.z);
    group.add(wall);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(s.r + T, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: c.ceil, roughness: 1, side: THREE.BackSide }),
    );
    dome.scale.y = (s.ceil * 0.4) / (s.r + T);
    dome.position.set(s.x, s.ceil * 0.6, s.z);
    group.add(dome);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(P.PEDESTAL.r, P.PEDESTAL.r, P.PEDESTAL.h, 48), std(0x1a1614, 0.6));
    ped.position.set(P.PEDESTAL.x, r.h + P.PEDESTAL.h / 2, P.PEDESTAL.z);
    group.add(ped);
    for (const b of P.BENCHES) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(b.len, b.top + 0.3, b.depth), std(0x3b2a20, 0.6));
      m.position.set(b.x, (b.top - 0.3) / 2, b.z);
      m.rotation.y = b.a;
      group.add(m);
    }
  }
  // 문 통로(정원 쪽 공간이 그림): 바닥 · 옆벽 · 천장
  for (const d of P.DOORS) {
    if (d.a !== id) continue;
    box(group, fl, d.x0, d.x1, -0.1, 0, d.z0, d.z1);
  }
  if (id === 'story')
    for (const w of P.WALLS) box(group, std(0x4a4744, 0.95), w.x0, w.x1, 0, w.h, w.z0, w.z1);
  if (id === 'garden') {
    const st = P.STEPS;
    const w = (st.x1 - st.x0) / st.n;
    for (let i = 1; i <= st.n; i++) box(group, std(0xe4ded2, 0.8), st.x1 - w * i, st.x1 - w * (i - 1), 0, i * st.rise, st.z0, st.z1);
    const pl = P.POOL;
    const rim = std(0xdcd5c8, 0.7);
    box(group, rim, pl.x0 - pl.rim, pl.x1 + pl.rim, 0, 0.12, pl.z0 - pl.rim, pl.z0);
    box(group, rim, pl.x0 - pl.rim, pl.x1 + pl.rim, 0, 0.12, pl.z1, pl.z1 + pl.rim);
    box(group, rim, pl.x0 - pl.rim, pl.x0, 0, 0.12, pl.z0, pl.z1);
    box(group, rim, pl.x1, pl.x1 + pl.rim, 0, 0.12, pl.z0, pl.z1);
    box(group, std(0x7d8882, 0.4), pl.x0, pl.x1, -0.3, -0.2, pl.z0, pl.z1);
  }
  if (id === 'lounge') for (const so of P.SOFAS) box(group, std(0xcdb79c, 0.9), so.x0, so.x1, 0, P.BENCH_H, so.z0, so.z1);
}
