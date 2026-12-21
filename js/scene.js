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
  garden: [
    {url: "garden.glb", bytes: 111012},
    {url: "garden_lm.webp", bytes: 126274, lmScale: 2.64208},
    {url: "garden_night_lm.webp", bytes: 125134, lmScale: 0.78615, night: true},
    {url: "tex/limestone.webp", bytes: 45862},
    {url: "tex/stone_panel.webp", bytes: 5126}
  ],
  story: [
    {url: "story.glb", bytes: 105512},
    {url: "story_lm.webp", bytes: 128722, lmScale: 2.72575},
    {url: "tex/concrete.webp", bytes: 28024},
    {url: "tex/plaster_dark.webp", bytes: 16018}
  ],
  wall: [
    {url: "wall.glb", bytes: 80044},
    {url: "wall_lm.webp", bytes: 118538, lmScale: 2.60135},
    {url: "tex/granite.webp", bytes: 85044},
    {url: "tex/plaster_dark.webp", bytes: 16018}
  ],
  room1000: [
    {url: "room1000.glb", bytes: 144436},
    {url: "room1000_lm.webp", bytes: 25822, lmScale: 6.73658},
    {url: "tex/clay_red.webp", bytes: 18826},
    {url: "tex/wood_dark.webp", bytes: 73298}
  ],
  lounge: [
    {url: "lounge.glb", bytes: 28900},
    {url: "lounge_lm.webp", bytes: 35140, lmScale: 7.20351},
    {url: "tex/fabric.webp", bytes: 6606},
    {url: "tex/plaster_beige.webp", bytes: 888},
    {url: "tex/wood_oak.webp", bytes: 80000}
  ],
};
// </SCENE_FILES>

const BASE = new URL('../scene/', import.meta.url);

// ── 밤 정원: 한국 시간 저녁 7시 ~ 아침 6시(들어올 때 한 번 정함). ?night=1 · ?night=0 으로 강제 ──
const QS = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export function isNight(date = new Date()) {
  if (QS.get('night') === '1') return true;
  if (QS.get('night') === '0') return false;
  const kst = (date.getUTCHours() + 9) % 24;
  return kst >= 19 || kst < 6;
}
export const NIGHT = isNight();

// 빛 번짐(블룸) 추천값 — 웹 화면 담당이 gfx.js 에서(UnrealBloom: 선형 HDR 값 기준 문턱)
// 빛나는 면 밝기: 빛 상자 1.6 · 칸 벽 2.3~2.6 · 1000일 방 고리 3 · 쉼터 천장 판 3.5 · 정원 햇살 무늬 최대 ~2.3
export const BLOOM = {
  garden: { strength: 0.32, radius: 0.55, threshold: 1.7 },
  garden_night: { strength: 0.7, radius: 0.7, threshold: 0.9 },
  story: { strength: 0.6, radius: 0.6, threshold: 1.05 },
  wall: { strength: 0.75, radius: 0.75, threshold: 1.2 },
  room1000: { strength: 0.85, radius: 0.8, threshold: 0.85 },
  lounge: { strength: 0.4, radius: 0.5, threshold: 1.6 },
};
export function bloomFor(spaceId) {
  return (spaceId === 'garden' && NIGHT ? BLOOM.garden_night : BLOOM[spaceId]) || BLOOM.garden;
}

// 움직이는 빛(숨쉬기 · 흔들림)이 함께 쓰는 시간
const UT = { value: 0 };
const pulses = { wall: 1, room1000: 1 };
// 빛의 벽 칸 · 1000일 방 띠 빛의 지금 세기(1 = 구운 그대로) — 전시물 쪽 빛을 맞출 때
export function glowPulse(spaceId) {
  return pulses[spaceId] ?? 1;
}

// 1000일 방 둥근 천장(구운 판과 임시 판이 같은 모양) — 별은 이 안쪽에(전시물 담당이 씀)
// 벽 높이 y0 까지 붉은 흙벽, 그 위 띠 조명 가림 턱 안쪽(r)에서 꼭대기(top)까지 반타원
export const DOME = { x: 0, z: 26, r: 9.43, y0: 4.4, top: 9.0 };

// ── 공간마다 빛 분위기(움직이는 것 · MeshStandard 용) ──
// 구운 빛과 같은 단위(three r155+ 물리 단위: 방향광 세기 = 블렌더 해 세기, 반구광 세기 = π × 구운 바탕 밝기)
// sky · ground: 반구광 위 · 아래 색(선형) · hemi: 세기 · dir: 주 빛 색(선형) · dirI: 세기 · from: 빛이 오는 쪽 · gain: 사진 밝기 · bg: 빈 곳 색
const MOOD = {
  garden: { sky: [0.92, 0.93, 0.96], ground: [0.52, 0.5, 0.47], hemi: 1.9, dir: [1.0, 0.93, 0.84], dirI: 1.5, from: [-0.15, 0.866, 0.477], gain: 0.6, bg: 0xe9e7e2 },
  story: { sky: [0.5, 0.46, 0.42], ground: [0.16, 0.14, 0.12], hemi: 0.55, dir: [1.0, 0.84, 0.66], dirI: 1.6, from: [0.25, 1, 0.15], gain: 1.0, bg: 0x0d0c0c },
  wall: { sky: [0.16, 0.16, 0.28], ground: [0.55, 0.62, 0.92], hemi: 1.7, dir: [0.86, 0.9, 1.0], dirI: 2.4, from: [1, 0.25, 0], gain: 1.3, bg: 0x070915 },
  room1000: { sky: [0.16, 0.08, 0.04], ground: [0.04, 0.025, 0.015], hemi: 1.0, dir: [1.0, 0.72, 0.46], dirI: 0.9, from: [0, 1, 0.05], gain: 0.8, bg: 0x050404 },
  lounge: { sky: [0.95, 0.86, 0.74], ground: [0.45, 0.31, 0.2], hemi: 2.3, dir: [1.0, 0.86, 0.7], dirI: 1.3, from: [0.2, 1, -0.1], gain: 1.1, bg: 0x2b2520 },
  garden_night: { sky: [0.05, 0.065, 0.12], ground: [0.16, 0.11, 0.07], hemi: 1.1, dir: [0.62, 0.72, 1.0], dirI: 0.3, from: [0.55, 0.77, -0.32], gain: 0.55, bg: 0x04060c },
};
const moodOf = (id) => (id === 'garden' && NIGHT ? MOOD.garden_night : MOOD[id]);

export function setupRenderer(renderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  _renderer = renderer;
}

export function photoGain(spaceId) {
  return (moodOf(spaceId) || MOOD.garden).gain;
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
  applyMood(moodOf('garden'), 1);
}

function applyMood(m, k) {
  const c = (v) => (Array.isArray(v) ? new THREE.Color(v[0], v[1], v[2]) : new THREE.Color(v));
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
  rig.to = moodOf(spaceId);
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
  if (id === 'wall') addWallExtras(group);
  loaded.set(id, group);
  if (scene) scene.add(group);
  return group;
}

// ── 매 프레임 ──
const _v = new THREE.Vector3();
export function updateScene(dt, t, camera) {
  UT.value = t;
  for (const w of waters) {
    w.uniforms.uTime.value = t;
    if (camera) w.uniforms.uCam.value.copy(camera.getWorldPosition(_v));
  }
  // 빛의 벽: 칸 벽 쪽이 아주 천천히 숨쉬듯(9초)
  const wall = loaded.get('wall');
  if (wall && wall.userData.baked) {
    const k = 1 + 0.07 * Math.sin((t * Math.PI * 2) / 9);
    pulses.wall = k;
    for (const m of wall.userData.lmMats) m.lightMapIntensity = m.userData.lmBase * (1 + (k - 1) * 0.8);
    const e = wall.userData.emit;
    if (e.e_cell) e.e_cell.color.copy(e.e_cell.userData.colorBase).multiplyScalar(k);
    if (e.e_ceilgrid) e.e_ceilgrid.color.copy(e.e_ceilgrid.userData.colorBase).multiplyScalar(k);
    if (e.e_floor) e.e_floor.color.copy(e.e_floor.userData.colorBase).multiplyScalar(1 + (k - 1) * 0.5);
  }
  // 1000일 방: 벽 띠 빛이 촛불처럼 아주 미세하게
  const room = loaded.get('room1000');
  if (room && room.userData.baked) {
    const f = 1 + 0.016 * Math.sin(t * 7.3) + 0.011 * Math.sin(t * 12.9 + 1.7) + 0.009 * Math.sin(t * 3.1 + 0.4);
    pulses.room1000 = f;
    for (const m of room.userData.lmMats) m.lightMapIntensity = m.userData.lmBase * f;
  }
  if (!rig.hemi) return;
  if (_moodAuto && camera) {
    camera.getWorldPosition(_v);
    const sid = P.spaceAt(_v.x, _v.z);
    if (sid && sid !== _moodId) {
      _moodId = sid;
      rig.to = moodOf(sid);
    }
  }
  if (rig.to) applyMood(rig.to, 1 - Math.exp(-(dt || 0.016) * 2.5));
}

// ───────────────────────── 구운 공간(glb) ─────────────────────────
// 재질 이름(블렌더에서 붙임) → three.js 재질. tex = scene/tex/<tex>.webp(uv0) × tint, color = 그림 없는 색(선형),
// emit = 빛나는 면(빛 그림 없이 그 밝기 그대로), unlit = 빛 그림 없는 단색(차양 등). post_scene.py 가 materials.json 에서 씀
// <MATS>
const MATS = {
  g_wall: { tex: 'stone_panel', tint: [1.0, 1.0, 1.0] },
  g_floor: { tex: 'limestone', tint: [0.94, 0.98, 1.06] },
  g_step: { tex: 'limestone', tint: [0.99, 1.03, 1.11] },
  g_rim: { tex: 'limestone', tint: [1.05, 1.09, 1.17] },
  g_basin: { tex: 'limestone', tint: [0.5, 0.8, 0.8] },
  g_cube: { tex: 'stone_panel', tint: [1.0, 1.0, 1.0] },
  s_wall: { tex: 'plaster_dark', tint: [2.1, 2.0, 1.92] },
  s_floor: { tex: 'concrete', tint: [0.86, 1.08, 1.4] },
  s_ceil: { color: [0.06, 0.058, 0.056] },
  s_part: { tex: 'plaster_dark', tint: [2.1, 2.0, 1.92] },
  s_beam: { tex: 'plaster_dark', tint: [1.2, 1.15, 1.1] },
  black: { color: [0.018, 0.018, 0.02] },
  rail: { color: [0.03, 0.03, 0.032] },
  w_wall: { tex: 'plaster_dark', tint: [0.62, 0.66, 1.25] },
  w_floor: { tex: 'granite', tint: [0.62, 0.68, 1.25] },
  w_ceil: { color: [0.01, 0.011, 0.02] },
  w_cell: { color: [0.62, 0.64, 0.72] },
  r_wall: { tex: 'clay_red', tint: [0.85, 0.85, 0.85] },
  r_floor: { tex: 'wood_dark', tint: [0.9, 0.9, 0.9] },
  r_dome: { color: [0.006, 0.0055, 0.005] },
  r_ped: { color: [0.025, 0.021, 0.018] },
  r_bench: { tex: 'wood_dark', tint: [1.2, 1.15, 1.1] },
  l_wall: { tex: 'plaster_beige', tint: [1.3, 1.55, 1.95] },
  l_floor: { tex: 'wood_oak', tint: [0.82, 0.9, 1.0] },
  l_ceil: { tex: 'plaster_beige', tint: [1.4, 1.75, 2.4] },
  l_sofa: { tex: 'fabric', tint: [1.4, 1.35, 1.25] },
  l_wood: { tex: 'wood_oak', tint: [0.6, 0.55, 0.5] },
  e_box: { emit: [1.6, 1.552, 1.488] },
  e_cell: { emit: [2.236, 2.34, 2.6] },
  e_line: { emit: [2.25, 2.4, 3.0] },
  e_floor: { emit: [0.558, 0.63, 0.9] },
  e_text: { emit: [0.814, 0.77, 1.1] },
  e_ceilgrid: { emit: [1.12, 1.216, 1.6] },
  e_cove: { emit: [36.0, 22.32, 12.24] },
  e_ring: { emit: [3.0, 1.98, 1.14] },
  e_panel: { emit: [3.5, 3.01, 2.45] },
  e_screen: { emit: [0.225, 0.23, 0.25] },
  canopy0: { color: [0.12, 0.117, 0.112], unlit: true },
  canopy1: { color: [0.09, 0.087, 0.083], unlit: true },
  canopy2: { color: [0.07, 0.068, 0.065], unlit: true },
};
// </MATS>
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
  const lms = files.filter((f) => f.url.includes('_lm.'));
  const lmF = (NIGHT && lms.find((f) => f.night)) || lms.find((f) => !f.night) || lms[0];
  group.userData.night = !!(lmF && lmF.night);
  group.userData.lmMats = [];
  group.userData.emit = {};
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
    lm.needsUpdate = true;
  }
  const parts = parseGlb(buf);
  const cache = new Map();
  for (const part of parts) {
    const hasLm = !!part.geometry.attributes.uv1 && !!lm;
    const key = `${part.material}|${hasLm}`;
    if (!cache.has(key)) cache.set(key, makeMaterial(part.material, hasLm ? lm : null, lmF ? lmF.lmScale : 1));
    const mat = await cache.get(key);
    const mesh = new THREE.Mesh(part.geometry, mat);
    mesh.name = part.name;
    if (mat.lightMap && !group.userData.lmMats.includes(mat)) group.userData.lmMats.push(mat);
    if (MATS[mat.name] && MATS[mat.name].emit) group.userData.emit[mat.name] = mat;
    if (MATS[mat.name] && MATS[mat.name].unlit) mesh.userData.unlit = true;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    mesh.userData.static = true;
    group.add(mesh);
  }
}

async function makeMaterial(name, lm, lmScale) {
  const key = name.replace(/\.\d+$/, '');
  const spec = MATS[key] || { color: [0.5, 0.5, 0.5] };
  if (spec.emit) {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(...spec.emit) });
    m.name = key;
    m.userData.colorBase = m.color.clone();
    return m;
  }
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(...(spec.tint || spec.color || [1, 1, 1])) });
  m.name = key;
  if (spec.tex) m.map = await loadTex(new URL(`tex/${spec.tex}.webp`, BASE).href, true);
  if (lm && !spec.unlit) {
    m.lightMap = lm;
    m.lightMapIntensity = Math.PI * lmScale; // three: indirectDiffuse += lightMap · intensity / π → 구운 빛 그대로
    m.userData.lmBase = m.lightMapIntensity;
  }
  m.userData.colorBase = m.color.clone();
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
// 하늘 · 해 · 차양은 build_scene.py 와 같은 값(구운 빛과 물에 비친 모습이 맞게)
const SKY = [0.72 * 4.0, 0.81 * 4.0, 0.95 * 4.0]; // 블렌더 하늘(선형) × 세기
const SUN_TO = new THREE.Vector3(-0.15, 0.866, 0.477).normalize(); // 해 쪽(빛이 오는 쪽)
const CANOPY = [
  [13.0, 0.8, 0.16, 0.0],
  [13.4, 1.3, 0.26, 21.0],
  [13.8, 2.6, 0.5, 41.0],
]; // 높이 · 간격 · 막대 폭 · 돌림(도)
const GARDEN_OUT = { x0: -17.75, x1: 17.75, z0: -13.9, z1: 14.75, top: 12.2 }; // 뒤 벽 둘레 · 높이(물에 비칠 때 벽인지 하늘인지)
const NIGHT_SKY = [0.006, 0.009, 0.022];
function addGardenExtras(group) {
  const night = group.userData.night || (!group.userData.baked && NIGHT);
  // 하늘(차양 구멍 · 벽 윗선과 차양 사이로 보임) — 정원을 크게 감싸는 상자, 빛 계산 없이
  const sky = new THREE.Mesh(
    new THREE.BoxGeometry(160, 80, 160),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(...(night ? NIGHT_SKY : SKY)), side: THREE.BackSide, fog: false, depthWrite: false }),
  );
  sky.position.set(0, 30, 0);
  sky.renderOrder = -10;
  sky.name = 'garden:sky';
  group.add(sky);
  // 얕은 물(물 바닥 돌은 구워 둔 것, 그 위에 반투명 물결 면)
  const pool = P.POOL;
  const geo = new THREE.PlaneGeometry(pool.x1 - pool.x0, pool.z1 - pool.z0, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(geo, waterMaterial(night));
  water.position.set((pool.x0 + pool.x1) / 2, WATER_Y, (pool.z0 + pool.z1) / 2);
  water.name = 'garden:water';
  water.renderOrder = 2;
  group.add(water);
  // 물빛 일렁임: 물 바닥 · 가까운 북벽 · 동벽에 움직이는 물무늬(더하기 섞기)
  const tint = night ? [0.45, 0.85, 1.0] : [1.0, 0.97, 0.9];
  addCaustic(group, 'floor', [(pool.x0 + pool.x1) / 2, -0.336, (pool.z0 + pool.z1) / 2], pool.x1 - pool.x0, pool.z1 - pool.z0, tint, night ? 0.55 : 0.5);
  addCaustic(group, 'north', [(pool.x0 + pool.x1) / 2, 2.1, -11.84], 12, 4.2, tint, night ? 0.1 : 0.26);
  addCaustic(group, 'east', [15.84, 1.9, (pool.z0 + pool.z1) / 2], 11, 3.8, tint, night ? 0.08 : 0.2);
  if (night) {
    // 밤: 차양 사이 별 같은 작은 빛 · 차양은 어둡게
    group.traverse((o) => {
      if (o.isMesh && /^canopy/.test(o.material && o.material.name)) o.material.color.multiplyScalar(0.18);
    });
    group.add(sparkles({ n: 420, x0: -17.5, x1: 17.5, y0: 12.93, y1: 12.97, z0: -13.8, z1: 14.6, size: 3.4, color: [1.0, 0.93, 0.8], power: 4.0, drift: 0, seed: 7 }));
  } else {
    // 낮: 차양 틈으로 내려오는 빛줄기 몇 개 + 그 안을 떠다니는 먼지 반짝임 + 햇살 무늬가 숨쉬듯
    group.add(lightShafts());
    group.add(sparkles({ n: 220, x0: -11, x1: 12, y0: 0.6, y1: 7.5, z0: -10.8, z1: 2, size: 1.6, color: [1.0, 0.95, 0.85], power: 0.5, drift: 0.45, seed: 3 }));
    for (const m of group.userData.lmMats || []) breathe(m);
  }
}

// 햇살 무늬가 아주 살짝 숨쉬듯: 밝은 곳(햇살)만 ±6% 천천히, 자리마다 조금씩 다르게
function breathe(m) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = UT;
    sh.fragmentShader = 'uniform float uT;\n' + sh.fragmentShader.replace(
      'vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );',
      'vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n\t\tlightMapTexel.rgb *= 1.0 + 0.06 * smoothstep( 0.42, 0.85, lightMapTexel.g ) * sin( uT * 0.85 + vLightMapUv.x * 37.0 + vLightMapUv.y * 23.0 );',
    );
  };
  m.customProgramCacheKey = () => 'lm-breathe';
  m.needsUpdate = true;
}

// 빛줄기: 해 쪽으로 기운 반투명 빛 기둥(가장자리 · 위아래로 옅어짐, 가까이 가면 사라짐)
function lightShafts() {
  const g = new THREE.Group();
  g.name = 'garden:shafts';
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uT: UT, uColor: { value: new THREE.Color(1.0, 0.95, 0.86) } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vW; varying float vS;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vS = uv.y;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uT; uniform vec3 uColor;
      varying vec3 vN; varying vec3 vW; varying float vS;
      void main() {
        vec3 v = normalize(cameraPosition - vW);
        float edge = pow(abs(dot(normalize(vN), v)), 2.2);
        float along = sin(3.14159 * clamp(vS, 0.0, 1.0));
        float near = smoothstep(1.2, 5.0, distance(cameraPosition, vW));
        float flick = 0.85 + 0.15 * sin(uT * 0.6 + vW.x * 0.7 + vW.z * 0.5);
        float a = 0.048 * edge * along * near * flick;
        gl_FragColor = vec4(uColor * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const up = SUN_TO.clone();
  const spots = [
    [-7.5, -8.5, 0.3], [-2.6, -5.6, 0.22], [1.2, -9.6, 0.36], [8.8, -7.4, 0.32], [12.4, -10.2, 0.24], [-11.2, -10.6, 0.28],
  ];
  for (const [x, z, r] of spots) {
    const y0 = 0;
    const len = (12.9 - y0) / up.y;
    const geo = new THREE.CylinderGeometry(r, r * 1.15, len, 14, 1, true);
    geo.translate(0, len / 2, 0);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y0, z);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
    m.renderOrder = 5;
    g.add(m);
  }
  return g;
}

// 반짝이는 작은 점들(먼지 · 별): 천천히 떠다니고(drift) 가끔 반짝
function sparkles(o) {
  const n = o.n;
  const pos = new Float32Array(n * 3);
  const ph = new Float32Array(n * 4);
  let s = o.seed || 1;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = o.x0 + (o.x1 - o.x0) * rnd();
    pos[i * 3 + 1] = o.y0 + (o.y1 - o.y0) * rnd();
    pos[i * 3 + 2] = o.z0 + (o.z1 - o.z0) * rnd();
    for (let k = 0; k < 4; k++) ph[i * 4 + k] = rnd() * 6.283;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('phase', new THREE.BufferAttribute(ph, 4));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uT: UT, uColor: { value: new THREE.Color(...o.color) }, uSize: { value: o.size * Math.min(2, typeof devicePixelRatio !== 'undefined' ? devicePixelRatio : 1) }, uDrift: { value: o.drift }, uPower: { value: o.power } },
    vertexShader: /* glsl */ `
      attribute vec4 phase; uniform float uT; uniform float uSize; uniform float uDrift;
      varying float vA;
      void main() {
        vec3 p = position + uDrift * vec3(sin(uT * 0.21 + phase.x), 0.6 * sin(uT * 0.17 + phase.y), cos(uT * 0.19 + phase.z));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.5 + 0.5 * sin(uT * (0.9 + phase.w * 0.25) + phase.x * 3.0);
        vA = 0.25 + 0.75 * pow(tw, 5.0);
        gl_PointSize = clamp(uSize * (9.0 / -mv.z), 1.0, uSize * 2.5);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uPower; varying float vA;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = 1.0 - smoothstep(0.0, 0.5, length(c));
        gl_FragColor = vec4(uColor * uPower * vA * d * d, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 6;
  pts.name = 'garden:sparkles';
  return pts;
}

// 물빛 일렁임(물에 비친 해 · 밤엔 물속 조명이 만든 무늬) — 판 하나, 더하기 섞기, 가장자리로 옅어짐
function addCaustic(group, where, c, w, h, tint, power) {
  const geo = new THREE.PlaneGeometry(w, h, 1, 1);
  if (where === 'floor') geo.rotateX(-Math.PI / 2);
  if (where === 'east') geo.rotateY(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    uniforms: { uT: UT, uTint: { value: new THREE.Color(...tint) }, uPower: { value: power }, uFloor: { value: where === 'floor' ? 1 : 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vW;
      void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform float uT; uniform vec3 uTint; uniform float uPower; uniform float uFloor;
      varying vec2 vUv; varying vec3 vW;
      float caustic(vec2 uv, float t) {
        vec2 p = mod(uv * 6.2832, 6.2832) - 250.0;
        vec2 i = p; float c = 1.0; float inten = 0.005;
        for (int n = 0; n < 4; n++) {
          float tt = t * (1.0 - (3.5 / float(n + 1)));
          i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
          c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
        }
        c /= 4.0;
        c = 1.17 - pow(c, 1.4);
        return pow(abs(c), 8.0);
      }
      void main() {
        vec2 q = (uFloor > 0.5 ? vW.xz : vec2(vW.x + vW.z, vW.y * 1.6)) * 0.28;
        float k = caustic(q, uT * 0.35);
        vec2 e = min(vUv, 1.0 - vUv);
        float fade = smoothstep(0.0, 0.18, e.x) * smoothstep(0.0, 0.2, e.y);
        if (uFloor < 0.5) fade *= 1.0 - smoothstep(0.15, 1.0, vUv.y);
        gl_FragColor = vec4(uTint * k * uPower * fade, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...c);
  m.renderOrder = 3;
  m.name = `garden:caustic-${where}`;
  group.add(m);
}

// 빛의 벽: 칸 벽 빛이 빛나는 바닥 격자에 비침(바닥 위 얇은 판, 칸 줄무늬 · 벽에서 멀어질수록 옅게)
function addWallExtras(group) {
  const cw = P.SLOTS.find((q) => q.kind === 'cellwall');
  if (!cw) return;
  const x1 = 35.85;
  const len = 9.0;
  const geo = new THREE.PlaneGeometry(len, cw.w + 1.2, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uT: UT, uZ0: { value: cw.z - cw.w / 2 }, uCell: { value: cw.cell }, uX1: { value: x1 }, uLen: { value: len }, uColor: { value: new THREE.Color(0.62, 0.68, 1.0) } },
    vertexShader: /* glsl */ `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform float uT; uniform float uZ0; uniform float uCell; uniform float uX1; uniform float uLen; uniform vec3 uColor;
      varying vec3 vW;
      void main() {
        float d = (uX1 - vW.x) / uLen;
        float fall = pow(1.0 - clamp(d, 0.0, 1.0), 2.2);
        float u = (vW.z - uZ0) / uCell;
        float col = smoothstep(0.03, 0.09, abs(fract(u) - 0.5) * -1.0 + 0.5) * step(0.0, u) * step(u, 12.0);
        float seam = smoothstep(0.012, 0.03, abs(fract((vW.x - 18.6) / 1.4 + 0.5) - 0.5) * 1.4) * smoothstep(0.012, 0.03, abs(fract((vW.z + 11.2) / 1.4 + 0.5) - 0.5) * 1.4);
        float breathe = 1.0 + 0.07 * sin(uT * 6.2832 / 9.0);
        float a = 0.55 * fall * (0.35 + 0.65 * col) * seam * breathe;
        gl_FragColor = vec4(uColor * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x1 - len / 2, 0.006, cw.z);
  m.renderOrder = 3;
  m.name = 'wall:floor-reflection';
  group.add(m);
}
export const WATER_Y = -0.04;

function waterMaterial(night = false) {
  const canopy = CANOPY.map((c) => `open *= layerOpen(o, r, ${c[0].toFixed(3)}, ${c[1].toFixed(3)}, ${c[2].toFixed(3)}, ${((c[3] * Math.PI) / 180).toFixed(5)});`).join('\n        ');
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uCam: { value: new THREE.Vector3(0, 1.6, 8) },
      uSky: { value: new THREE.Color(...(night ? NIGHT_SKY : SKY)) },
      uDeep: { value: night ? new THREE.Color(0.01, 0.05, 0.06) : new THREE.Color(0.02, 0.1, 0.095) },
      uWall: { value: night ? new THREE.Color(0.09, 0.065, 0.045) : new THREE.Color(0.62, 0.6, 0.57) },
      uCanopy: { value: night ? new THREE.Color(0.004, 0.004, 0.006) : new THREE.Color(0.06, 0.058, 0.055) },
      uSun: { value: SUN_TO.clone() },
      uSpecK: { value: night ? 0.0 : 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uCam; uniform vec3 uSky; uniform vec3 uDeep; uniform vec3 uWall; uniform vec3 uCanopy; uniform vec3 uSun; uniform float uSpecK;
      varying vec3 vW;
      vec2 wave(vec2 p, vec2 d, float f, float s, float a) {
        float ph = dot(p, d) * f + uTime * s;
        return d * cos(ph) * a * f;
      }
      // 차양 한 겹(세 방향 막대) 사이로 하늘이 보이는 정도 — build_scene.py 와 같은 무늬
      float bars(vec2 p, float ang, float sp, float w, float off) {
        vec2 n = vec2(-sin(ang), cos(ang));
        float d = dot(p, n) - off;
        float f = abs(fract(d / sp + 0.5) - 0.5) * sp;
        float aa = fwidth(d) * 0.8 + 0.015;
        return smoothstep(w * 0.5 - aa, w * 0.5 + aa, f);
      }
      float layerOpen(vec3 o, vec3 r, float y, float sp, float w, float rot) {
        vec2 p = o.xz + r.xz * ((y - o.y) / max(r.y, 0.02));
        float res = 1.0;
        for (int k = 0; k < 3; k++) {
          float off = mod(float(k) * 0.37 + y, sp);
          res *= bars(p, rot + float(k) * 1.0471976, sp, w, off);
        }
        return res;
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
        vec3 o = vW;
        float open = 1.0;
        ${canopy}
        vec2 hp = o.xz + r.xz * ((${GARDEN_OUT.top.toFixed(2)} - o.y) / max(r.y, 0.02));
        float inside = step(${GARDEN_OUT.x0.toFixed(2)}, hp.x) * step(hp.x, ${GARDEN_OUT.x1.toFixed(2)}) * step(${GARDEN_OUT.z0.toFixed(2)}, hp.y) * step(hp.y, ${GARDEN_OUT.z1.toFixed(2)});
        vec3 refl = mix(uWall, mix(uCanopy, uSky, open), inside);
        float spec = pow(max(dot(r, uSun), 0.0), 400.0) * 40.0 * open * inside * uSpecK;
        vec3 col = mix(uDeep, refl, fr) + spec;
        float alpha = clamp(0.2 + fr * 0.75 + spec, 0.0, 0.96);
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
      new THREE.CylinderGeometry(s.r - T, s.r - T, DOME.y0, 72, 1, true, Math.PI + gapHalf, Math.PI * 2 - gapHalf * 2),
      new THREE.MeshStandardMaterial({ color: c.wall, roughness: 1, side: THREE.DoubleSide }),
    );
    wall.position.set(s.x, DOME.y0 / 2, s.z);
    group.add(wall);
    const lid = new THREE.Mesh(new THREE.RingGeometry(DOME.r, s.r - T, 72), new THREE.MeshStandardMaterial({ color: c.ceil, roughness: 1, side: THREE.DoubleSide }));
    lid.rotation.x = Math.PI / 2;
    lid.position.set(s.x, DOME.y0, s.z);
    group.add(lid);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: c.ceil, roughness: 1, side: THREE.BackSide }),
    );
    dome.scale.set(DOME.r, DOME.top - DOME.y0, DOME.r);
    dome.position.set(DOME.x, DOME.y0, DOME.z);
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
  if (id === 'story') {
    for (const w of P.WALLS) box(group, std(0x4a4744, 0.95), w.x0, w.x1, 0, w.h, w.z0, w.z1);
    for (const sl of P.SLOTS) {
      if (sl.kind !== 'plinth') continue;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(sl.r, sl.r, sl.h, 32), std(0x141414, 0.6));
      m.position.set(sl.x, sl.h / 2, sl.z);
      group.add(m);
    }
  }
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
