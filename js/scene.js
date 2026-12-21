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
    {url: "garden.glb", bytes: 222488},
    {url: "garden_lm.webp", bytes: 140860, lmScale: 3.51264},
    {url: "garden_lm_1k.webp", bytes: 64554, lmScale: 3.51264, lowres: true},
    {url: "garden_night_lm.webp", bytes: 150562, lmScale: 0.86053, night: true},
    {url: "garden_night_lm_1k.webp", bytes: 66774, lmScale: 0.86053, night: true, lowres: true},
    {url: "tex/fabric.webp", bytes: 6606},
    {url: "tex/limestone.webp", bytes: 45862},
    {url: "tex/stone_panel.webp", bytes: 5126},
    {url: "tex/wood_oak.webp", bytes: 80000}
  ],
  story: [
    {url: "story.glb", bytes: 105512},
    {url: "story_lm.webp", bytes: 129242, lmScale: 2.71986},
    {url: "story_lm_1k.webp", bytes: 51194, lmScale: 2.71986, lowres: true},
    {url: "tex/concrete.webp", bytes: 28024},
    {url: "tex/plaster_dark.webp", bytes: 16018}
  ],
  wall: [
    {url: "wall.glb", bytes: 65440},
    {url: "wall_lm.webp", bytes: 119832, lmScale: 2.1201},
    {url: "wall_lm_1k.webp", bytes: 50060, lmScale: 2.1201, lowres: true},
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
    {url: "lounge.glb", bytes: 157952},
    {url: "lounge_lm.webp", bytes: 148952, lmScale: 3.27331},
    {url: "lounge_lm_1k.webp", bytes: 62130, lmScale: 3.27331, lowres: true},
    {url: "tex/fabric.webp", bytes: 6606},
    {url: "tex/plaster_dark.webp", bytes: 16018},
    {url: "tex/wood_dark.webp", bytes: 73298},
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

// 휴대폰(작은 화면 · 손가락 · 메모리 4GB 이하): 빛 그림 1024 판 · 이방성 2 · 이야기 바닥 비침 끔. ?lm=2k · ?lm=1k 로 강제
export const IS_PHONE = (() => {
  if (QS.get('lm') === '2k') return false;
  if (QS.get('lm') === '1k') return true;
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const small = Math.min(screen.width || 9999, screen.height || 9999) <= 820;
  const mem = navigator.deviceMemory && navigator.deviceMemory <= 4;
  return !!(coarse || small || mem);
})();

// 빛 번짐(블룸) 추천값 — 웹 화면 담당이 gfx.js 에서(UnrealBloom: 선형 HDR 값 기준 문턱)
// 빛나는 면 밝기: 빛 상자 1.6 · 칸 벽 2.3~2.6 · 1000일 방 고리 3 · 쉼터 천장 판 3.5 · 정원 햇살 무늬 최대 ~2.3
export const BLOOM = {
  garden: { strength: 0.32, radius: 0.55, threshold: 1.7 },
  garden_night: { strength: 0.7, radius: 0.7, threshold: 0.9 },
  story: { strength: 0.6, radius: 0.6, threshold: 1.05 },
  wall: { strength: 0.45, radius: 0.6, threshold: 1.9 },
  room1000: { strength: 0.85, radius: 0.8, threshold: 0.85 },
  lounge: { strength: 0.45, radius: 0.55, threshold: 1.4 },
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
  lounge: { sky: [0.42, 0.34, 0.27], ground: [0.13, 0.1, 0.08], hemi: 1.0, dir: [1.0, 0.8, 0.6], dirI: 1.5, from: [0.3, 1, 0.15], gain: 1.0, bg: 0x0e0c0b },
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

const _mv = new THREE.Vector3();
function moodCache(m) {
  if (!m._c) {
    const c = (v) => (Array.isArray(v) ? new THREE.Color(v[0], v[1], v[2]) : new THREE.Color(v));
    m._c = { sky: c(m.sky), ground: c(m.ground), dir: c(m.dir), from: new THREE.Vector3(...m.from).normalize() };
  }
  return m._c;
}
function applyMood(m, k) {
  const mc = moodCache(m);
  rig.hemi.color.lerp(mc.sky, k);
  rig.hemi.groundColor.lerp(mc.ground, k);
  rig.hemi.intensity += (m.hemi - rig.hemi.intensity) * k;
  rig.dir.color.lerp(mc.dir, k);
  rig.dir.intensity += (m.dirI - rig.dir.intensity) * k;
  _mv.copy(rig.dir.position).sub(rig.dir.target.position);
  if (_mv.lengthSq() < 1e-6) _mv.copy(mc.from);
  _mv.normalize().lerp(mc.from, k).normalize();
  rig.dir.position.copy(rig.dir.target.position).addScaledVector(_mv, 30);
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
  if (id === 'garden') {
    addGardenExtras(group);
    for (const d of P.DOORS) if (d.closed && (d.a === 'garden' || d.b === 'garden')) addClosedDoor(group, d);
  }
  if (id === 'wall') addWallExtras(group);
  if (id === 'story' && group.userData.baked && !IS_PHONE) addStoryExtras(group);
  loaded.set(id, group);
  if (scene) scene.add(group);
  return group;
}

// ── 매 프레임 ──
const _v = new THREE.Vector3();
export function updateScene(dt, t, camera) {
  UT.value = t;
  // 빛의 벽: 칸 벽 쪽이 아주 천천히 숨쉬듯(9초)
  const wall = loaded.get('wall');
  if (wall && wall.userData.baked) {
    const k = 1 + 0.07 * Math.sin((t * Math.PI * 2) / 9);
    pulses.wall = k;
    for (const m of wall.userData.lmMats) m.lightMapIntensity = m.userData.lmBase * (1 + (k - 1) * 0.8);
    const e = wall.userData.emit;
    if (e.e_cell) e.e_cell.color.copy(e.e_cell.userData.colorBase).multiplyScalar(k);
    if (wall.userData.cellUniforms) wall.userData.cellUniforms.uK.value = k;
    if (e.e_ceilgrid) e.e_ceilgrid.color.copy(e.e_ceilgrid.userData.colorBase).multiplyScalar(k);
    if (e.e_line) e.e_line.color.copy(e.e_line.userData.colorBase).multiplyScalar(1 + (k - 1) * 0.5);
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
  g_rest: { tex: 'limestone', tint: [0.98, 1.02, 1.1] },
  g_bench: { tex: 'limestone', tint: [1.12, 1.15, 1.2] },
  g_cushion: { tex: 'fabric', tint: [3.1, 1.85, 2.3] },
  g_frame: { color: [0.7, 0.69, 0.67] },
  g_inlay: { color: [0.43, 0.32, 0.3] },
  g_wood: { tex: 'wood_oak', tint: [1.05, 1.0, 0.95] },
  s_wall: { tex: 'plaster_dark', tint: [2.1, 2.0, 1.92] },
  s_floor: { tex: 'concrete', tint: [0.6, 0.82, 1.24] },
  s_ceil: { color: [0.06, 0.058, 0.056] },
  s_part: { tex: 'plaster_dark', tint: [2.1, 2.0, 1.92] },
  s_beam: { tex: 'plaster_dark', tint: [1.2, 1.15, 1.1] },
  black: { color: [0.018, 0.018, 0.02] },
  rail: { color: [0.03, 0.03, 0.032] },
  w_wall: { tex: 'plaster_dark', tint: [0.66, 0.6, 1.32] },
  w_floor: { tex: 'granite', tint: [0.17, 0.19, 0.42] },
  w_ceil: { color: [0.01, 0.011, 0.02] },
  w_cell: { color: [0.022, 0.024, 0.045] },
  r_wall: { tex: 'clay_red', tint: [0.85, 0.85, 0.85] },
  r_floor: { tex: 'wood_dark', tint: [0.9, 0.9, 0.9] },
  r_dome: { color: [0.006, 0.0055, 0.005] },
  r_ped: { color: [0.025, 0.021, 0.018] },
  r_bench: { tex: 'wood_dark', tint: [1.2, 1.15, 1.1] },
  l_wall: { tex: 'plaster_dark', tint: [1.5, 1.42, 1.32] },
  l_floor: { tex: 'wood_dark', tint: [1.1, 1.02, 0.95] },
  l_ceil: { color: [0.028, 0.026, 0.025] },
  l_sofa: { tex: 'fabric', tint: [1.4, 1.35, 1.25] },
  l_wood: { tex: 'wood_oak', tint: [0.6, 0.55, 0.5] },
  l_path: { tex: 'wood_oak', tint: [0.62, 0.5, 0.42] },
  e_box: { emit: [1.6, 1.552, 1.488] },
  e_cell: { emit: [0.44, 0.473, 0.55] },
  e_line: { emit: [0.0754, 0.0832, 0.13] },
  e_floor: { emit: [0.558, 0.63, 0.9] },
  e_text: { emit: [0.814, 0.77, 1.1] },
  e_ceilgrid: { emit: [0.315, 0.342, 0.45] },
  e_cove: { emit: [36.0, 22.32, 12.24] },
  e_ring: { emit: [3.0, 1.98, 1.14] },
  e_panel: { emit: [3.5, 3.01, 2.45] },
  e_screen: { emit: [0.63, 0.644, 0.7] },
  e_tv: { emit: [0.28, 0.2975, 0.35] },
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
        t.anisotropy = Math.min(IS_PHONE ? 2 : 4, _renderer ? _renderer.capabilities.getMaxAnisotropy() : 4);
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
  const lms = files.filter((f) => /_lm(_1k)?\.webp$/.test(f.url));
  const wantNight = NIGHT && lms.some((f) => f.night);
  const pool = lms.filter((f) => !!f.night === wantNight);
  const lmF = (IS_PHONE && pool.find((f) => f.lowres)) || pool.find((f) => !f.lowres) || pool[0] || lms[0];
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
  if (key === 'g_rest') {
    m.polygonOffset = true;
    m.polygonOffsetFactor = -1;
    m.polygonOffsetUnits = -2;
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
  if (night) {
    // 밤: 차양 사이 별 같은 작은 빛 · 차양은 어둡게
    group.traverse((o) => {
      if (o.isMesh && /^canopy/.test(o.material && o.material.name)) o.material.color.multiplyScalar(0.18);
    });
    group.add(sparkles({ n: 420, x0: -17.5, x1: 17.5, y0: 12.93, y1: 12.97, z0: -13.8, z1: 14.6, size: 3.4, color: [1.0, 0.93, 0.8], power: 4.0, drift: 0, seed: 7 }));
  } else {
    // 낮: 차양 틈으로 내려오는 빛줄기 몇 개 + 그 안을 떠다니는 먼지 반짝임 + 햇살 무늬가 숨쉬듯
    group.add(lightShafts());
    { const R0 = P.REST || { x: 5, z: -4, r: 3.6 }; group.add(sparkles({ n: 220, x0: R0.x - R0.r, x1: R0.x + R0.r, y0: 0.6, y1: 7.5, z0: R0.z - R0.r, z1: R0.z + R0.r, size: 1.6, color: [1.0, 0.95, 0.85], power: 0.55, drift: 0.45, seed: 3, lean: [SUN_TO.x / SUN_TO.y, SUN_TO.z / SUN_TO.y] })); }
    for (const m of group.userData.lmMats || []) breathe(m);
  }
}

// 닫힌 문(공사 중): 정원 쪽 벽 면 바로 앞 연회색 임시 가림벽 + 차분한 글씨 + 낮은 차단 줄(봉 둘 + 끈).
// 굽지 않은 움직이는 메시(MeshStandard) — 낮 · 밤 분위기 빛(moodLights)을 그대로 받음
function addClosedDoor(group, d) {
  const g = new THREE.Group();
  g.name = `closed:${d.b}`;
  const night = !!group.userData.night; // 밤엔 크림 글씨가 은은히 빛나 읽히게
  // 문이 정원의 어느 벽에 있는지(서 · 동 · 남 · 북) → 판 자리 · 방향
  const gs = P.SPACES.find((q) => q.id === 'garden');
  const T = P.WALL_T / 2;
  let pos, rotY, span;
  if (d.x0 < gs.x0 && gs.x0 < d.x1) { pos = [gs.x0 + T + 0.05, 0, (d.z0 + d.z1) / 2]; rotY = Math.PI / 2; span = d.z1 - d.z0; }
  else if (d.x0 < gs.x1 && gs.x1 < d.x1) { pos = [gs.x1 - T - 0.05, 0, (d.z0 + d.z1) / 2]; rotY = -Math.PI / 2; span = d.z1 - d.z0; }
  else if (d.z0 < gs.z1 && gs.z1 < d.z1) { pos = [(d.x0 + d.x1) / 2, 0, gs.z1 - T - 0.05]; rotY = Math.PI; span = d.x1 - d.x0; }
  else { pos = [(d.x0 + d.x1) / 2, 0, gs.z0 + T + 0.05]; rotY = 0; span = d.x1 - d.x0; }
  g.position.set(...pos);
  g.rotation.y = rotY; // 로컬 +z = 정원 쪽(앞)
  const W = span + 0.2;
  const H = d.h + 0.1;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.06), new THREE.MeshStandardMaterial({ color: new THREE.Color(0.6, 0.585, 0.56), roughness: 0.92 }));
  board.position.set(0, H / 2, 0);
  g.add(board);
  // 아래 굽도리(짙은 회색 띠) — 임시 벽 느낌
  const base = new THREE.Mesh(new THREE.BoxGeometry(W, 0.12, 0.07), new THREE.MeshStandardMaterial({ color: new THREE.Color(0.12, 0.115, 0.11), roughness: 0.8 }));
  base.position.set(0, 0.06, 0.005);
  g.add(base);
  // 글씨(판 없이 가림벽 위에 바로) — 고운바탕, 짙은 회색 + 크림 가는 줄
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const draw = () => {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = night ? '#efe4d0' : '#34302c';
    c.font = "700 150px 'Gowun Batang', 'Walk Sans', serif";
    c.fillText('공사 중', 512, 205);
    c.fillStyle = '#f3ead8';
    c.fillRect(392, 312, 240, 3);
    c.fillStyle = night ? '#d9cdb8' : '#4a4540';
    c.font = "400 46px 'Gowun Batang', 'Walk Sans', serif";
    c.fillText('안원잘부 라운지를 준비하고 있어요', 512, 380);
    tex.needsUpdate = true;
  };
  draw();
  if (typeof document !== 'undefined' && document.fonts) {
    Promise.all([document.fonts.load("700 150px 'Gowun Batang'"), document.fonts.load("400 46px 'Gowun Batang'")]).then(draw, () => {});
  }
  const tw = Math.min(W - 0.3, 3.4);
  const tm = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95, depthWrite: false });
  if (night) {
    tm.emissive = new THREE.Color(1, 1, 1);
    tm.emissiveMap = tex;
    tm.emissiveIntensity = 0.32;
  }
  const text = new THREE.Mesh(new THREE.PlaneGeometry(tw, tw / 2), tm);
  text.position.set(0, Math.min(H - 0.5, 2.15), 0.032);
  g.add(text);
  // 차단 줄: 봉 둘 + 살짝 처진 끈(가림벽 앞 0.55m)
  const metal = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.08, 0.075, 0.07), roughness: 0.45, metalness: 0.6 });
  const halfS = Math.min(span / 2 - 0.25, 1.7);
  const posts = [-halfS, halfS];
  for (const x of posts) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 16), metal);
    post.position.set(x, 0.46 + 0.02, 0.55);
    g.add(post);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.03, 24), metal);
    foot.position.set(x, 0.015, 0.55);
    g.add(foot);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 10), metal);
    cap.position.set(x, 0.95, 0.55);
    g.add(cap);
  }
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(posts[0], 0.9, 0.55), new THREE.Vector3(0, 0.66, 0.55), new THREE.Vector3(posts[1], 0.9, 0.55));
  const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.013, 8, false), new THREE.MeshStandardMaterial({ color: new THREE.Color(0.86, 0.8, 0.7), roughness: 0.85 }));
  g.add(rope);
  group.add(g);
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
    uniforms: { uT: UT, uColor: { value: new THREE.Color(1.0, 0.95, 0.86) }, uK: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vW; varying float vS;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vS = uv.y;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uT; uniform vec3 uColor; uniform float uK;
      varying vec3 vN; varying vec3 vW; varying float vS;
      void main() {
        vec3 v = normalize(cameraPosition - vW);
        float edge = pow(abs(dot(normalize(vN), v)), 2.2);
        float along = sin(3.14159 * clamp(vS, 0.0, 1.0));
        float near = smoothstep(1.2, 5.0, distance(cameraPosition, vW));
        float flick = 0.85 + 0.15 * sin(uT * 0.6 + vW.x * 0.7 + vW.z * 0.5);
        float a = 0.048 * uK * edge * along * near * flick;
        gl_FragColor = vec4(uColor * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const up = SUN_TO.clone();
  const R0 = P.REST || { x: 5, z: -4, r: 3.6 };
  const spots = [
    [R0.x, R0.z, R0.r * 0.82, 0.38],
    [R0.x + 1.2, R0.z + 0.9, 0.42, 1],
    [R0.x - 1.4, R0.z - 0.6, 0.36, 1],
    [R0.x + 0.3, R0.z - 1.8, 0.3, 1],
    [R0.x - 0.6, R0.z + 1.7, 0.34, 1],
    [-7.5, -8.5, 0.28, 0.8],
    [-11.2, -10.6, 0.24, 0.8],
  ];
  for (const [x, z, r, k] of spots) {
    const y0 = 0;
    const len = (12.9 - y0) / up.y;
    const geo = new THREE.CylinderGeometry(r, r * 1.08, len, 18, 1, true);
    geo.translate(0, len / 2, 0);
    const mm = k === 1 ? mat : mat.clone();
    if (k !== 1) mm.uniforms = { ...mat.uniforms, uK: { value: k } };
    const m = new THREE.Mesh(geo, mm);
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
    const yy = o.y0 + (o.y1 - o.y0) * rnd();
    const lx = o.lean ? o.lean[0] * yy : 0;
    const lz = o.lean ? o.lean[1] * yy : 0;
    pos[i * 3] = o.x0 + (o.x1 - o.x0) * rnd() + lx;
    pos[i * 3 + 1] = yy;
    pos[i * 3 + 2] = o.z0 + (o.z1 - o.z0) * rnd() + lz;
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


// 빛의 벽 빈 칸은 희미하게: 전시물 담당이 setCellFill(채운 칸 번호 배열 — plan.cells 의 k = row*cols+col) 또는 true/false 84개
let pendingFill = null;
function applyFill(arr, f) {
  if (f.length === arr.length && typeof f[0] === 'boolean') f.forEach((v, i) => (arr[i] = v ? 1 : 0));
  else {
    arr.fill(0);
    for (const k of f) if (k >= 0 && k < arr.length) arr[k] = 1;
  }
}
export function setCellFill(f) {
  pendingFill = f;
  const g = loaded.get('wall');
  if (g && g.userData.cellUniforms) applyFill(g.userData.cellUniforms.uFill.value, f);
}
// 빛의 벽: 칸 벽이 짙은 남색 매끈한 바닥에 길게 비침(바닥에서 꺾인 시선이 칸 벽에 닿는 곳을 계산, 세로로 번지게)
// + 칸마다 가운데 밝고 가장자리 살짝 어두운 빛(칸 뒤 빛나는 면을 셰이더로)
function addWallExtras(group) {
  const cw = P.SLOTS.find((q) => q.kind === 'cellwall');
  if (!cw) return;
  const X1 = 35.85;
  const Z0 = cw.z - cw.w / 2;
  const base = new THREE.Color(...(MATS.e_cell ? MATS.e_cell.emit : [1.2, 1.29, 1.5]));
  const fill = new Array(cw.cols * cw.rows).fill(1);
  if (pendingFill) applyFill(fill, pendingFill);
  const U = { uK: { value: 1 }, uZ0: { value: Z0 }, uY0: { value: cw.y0 }, uCell: { value: cw.cell }, uCols: { value: cw.cols }, uRows: { value: cw.rows }, uX1: { value: X1 }, uColor: { value: base }, uFill: { value: fill } };
  group.userData.cellUniforms = U;
  const cellMat = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: /* glsl */ `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uZ0; uniform float uY0; uniform float uCell; uniform vec3 uColor; uniform float uFill[84];
      varying vec3 vW;
      void main() {
        vec2 cu = vec2((vW.z - uZ0) / uCell, (vW.y - uY0) / uCell);
        vec2 f = fract(cu) - 0.5;
        int k = clamp(int(floor(cu.y)) * 12 + int(floor(cu.x)), 0, 83);
        float d = mix(length(f), max(abs(f.x), abs(f.y)), 0.5);
        float g = mix(1.0, 0.3, smoothstep(0.05, 0.5, d)) * mix(0.28, 1.0, uFill[k]);
        gl_FragColor = vec4(uColor * g * uK, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  cellMat.name = 'e_cell';
  group.traverse((o) => {
    if (o.isMesh && o.material && o.material.name === 'e_cell') o.material = cellMat;
  });
  group.userData.emit.e_cell = null;
  const geo = new THREE.PlaneGeometry(X1 - 18.15, 23.7, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: U,
    vertexShader: /* glsl */ `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uZ0; uniform float uY0; uniform float uCell; uniform float uCols; uniform float uRows; uniform float uX1; uniform vec3 uColor;
      varying vec3 vW;
      void main() {
        vec3 V = normalize(vW - cameraPosition);
        vec3 R = vec3(V.x, -V.y, V.z);
        float c = 0.0;
        if (R.x > 0.001) {
          float t = (uX1 - vW.x) / R.x;
          vec3 H = vW + R * t;
          float u = (H.z - uZ0) / uCell;
          float v = (H.y - uY0) / uCell;
          float fu = fract(u) - 0.5;
          float soft = 0.22 + t * 0.03;
          float col = mix(1.0, 0.55, smoothstep(0.0, 0.5, abs(fu))) * smoothstep(0.62, 0.5 - soft, abs(fu));
          float inZ = smoothstep(-soft, soft, u) * smoothstep(uCols + soft, uCols - soft, u);
          float env = smoothstep(-0.2, 0.6 + t * 0.08, v) * smoothstep(uRows + 0.2, uRows - 1.2 - t * 0.08, v);
          c = col * inZ * env * exp(-t * 0.05);
        }
        float fres = 0.05 + 0.95 * pow(1.0 - abs(V.y), 5.0);
        gl_FragColor = vec4(uColor * c * (0.07 + 0.3 * fres) * uK, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.set((X1 + 18.15) / 2, 0.0025, 0);
  m.renderOrder = 3;
  m.name = 'wall:floor-reflection';
  group.add(m);
}

// 이야기: 짙은 회색 매끈한 바닥에 레일 조명 웅덩이 · 빛 상자가 살짝 비침(바닥에서 꺾인 시선이 같은 줄 벽에 닿는 곳)
function addStoryExtras(group) {
  const walls = [];
  const boxes = [];
  const lane = (x) => Math.floor((x + 24) / 12);
  for (const sl of P.SLOTS) {
    if (sl.space !== 'story') continue;
    const dir = Math.sin(sl.a) > 0 ? 1 : -1; // 벽이 보는 쪽(+x/−x)
    const xw = sl.x - dir * 0.02;
    const ln = lane(sl.x + dir * 0.5);
    if (sl.kind === 'cluster') {
      const n = Math.max(2, Math.round(sl.len / 2.4));
      walls.push(new THREE.Vector4(xw, dir, ln, 0), new THREE.Vector4(sl.z, sl.len / n, n, 0));
    } else if (sl.kind === 'lightbox') {
      boxes.push(new THREE.Vector4(xw, dir, ln, 0), new THREE.Vector4(sl.z, sl.w / 2, sl.y, sl.h / 2));
    }
  }
  while (walls.length < 16) walls.push(new THREE.Vector4(0, 0, -9, 0));
  while (boxes.length < 32) boxes.push(new THREE.Vector4(0, 0, -9, 0));
  const lbE = MATS.e_box ? MATS.e_box.emit[1] : 1.6;
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uW: { value: walls.slice(0, 16) }, uB: { value: boxes.slice(0, 32) }, uBox: { value: lbE }, uPool: { value: new THREE.Color(1.0, 0.86, 0.7) } },
    vertexShader: /* glsl */ `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec4 uW[16]; uniform vec4 uB[32]; uniform float uBox; uniform vec3 uPool;
      varying vec3 vW;
      void main() {
        vec3 V = normalize(vW - cameraPosition);
        vec3 R = vec3(V.x, -V.y, V.z);
        float myLane = floor((vW.x + 24.0) / 12.0);
        float pool = 0.0; float box = 0.0;
        for (int i = 0; i < 8; i++) {
          vec4 a = uW[i * 2]; vec4 b = uW[i * 2 + 1];
          if (a.z != myLane || R.x * a.y > -0.001) continue;
          float t = (a.x - vW.x) / R.x;
          if (t < 0.0) continue;
          vec3 H = vW + R * t;
          float wide = 0.38 + 0.36 * max(0.0, 4.4 - H.y) + t * 0.05;
          float top = smoothstep(4.8, 3.9, H.y) * (0.45 + 0.55 * smoothstep(0.0, 3.0, H.y)) * step(0.0, H.y);
          for (int k = 0; k < 3; k++) {
            float zs = b.x + (float(k) + 0.5 - b.z * 0.5) * b.y;
            float d = (H.z - zs) / wide;
            pool += top * exp(-d * d) * step(float(k), b.z - 0.5) / (1.0 + t * 0.12);
          }
        }
        for (int i = 0; i < 16; i++) {
          vec4 a = uB[i * 2]; vec4 b = uB[i * 2 + 1];
          if (a.z != myLane || R.x * a.y > -0.001) continue;
          float t = (a.x - vW.x) / R.x;
          if (t < 0.0) continue;
          vec3 H = vW + R * t;
          float sz = 0.05 + t * 0.02;
          float inside = smoothstep(b.y + sz, b.y - sz, abs(H.z - b.x)) * smoothstep(b.w + sz * 2.0, b.w - sz, abs(H.y - b.z));
          box += inside / (1.0 + t * 0.1);
        }
        float fres = 0.04 + 0.96 * pow(1.0 - abs(V.y), 5.0);
        float k = 0.06 + 0.4 * fres;
        vec3 c = uPool * pool * 0.16 * k + vec3(1.0, 0.97, 0.93) * box * uBox * 0.6 * k;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const geo = new THREE.PlaneGeometry(47.7, 21.7, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(0, 0.002, -25);
  m.renderOrder = 3;
  m.name = 'story:floor-sheen';
  group.add(m);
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
    // 임시 쉼터: 벤치 · 안락의자(분홍 방석)
    const pink = std(0xd9a3ae, 0.9);
    for (const b of P.GARDEN_BENCHES || []) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(b.len, b.top, b.depth), std(0xe9e5de, 0.8));
      m.position.set(b.x, b.top / 2, b.z);
      m.rotation.y = b.a;
      group.add(m);
      const c = new THREE.Mesh(new THREE.BoxGeometry(b.len - 0.07, 0.07, b.depth - 0.07), pink);
      c.position.set(b.x, b.top - 0.03, b.z);
      c.rotation.y = b.a;
      group.add(c);
    }
    for (const ch of P.CHAIRS || []) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ch.w, ch.top, ch.depth), pink);
      m.position.set(ch.x, ch.top / 2, ch.z);
      m.rotation.y = ch.a;
      group.add(m);
    }
  }
  if (id === 'lounge') for (const so of P.SOFAS) box(group, std(0xcdb79c, 0.9), so.x0, so.x1, 0, P.BENCH_H, so.z0, so.z1);
}
