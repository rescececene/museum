// 관람객 — '사유의 방' 사진 속 사람처럼 차분한 그림자 사람(키 1.65m, 짙은 무광, 빛 쪽 가장자리만 살짝 밝음).
// 오른손에 빛나는 리센느 공식 응원봉(공식 사진 '꽃처럼 피어난 리센느의 새 응원봉'): 우윳빛 골진 양파 돔 · 장밋빛 겹꽃 · 흰 띠 · 긴 흰 손잡이.
// 팔은 어깨, 다리는 엉덩이에서 돌아감: 걸을 때 앞뒤로, 박수 = 두 손을 가슴 앞에서 맞부딪침, 인사 = 왼손을 머리 위로 들어 흔듦.
// 앉기: 윗몸이 내려와 몸통 아래끝이 앉는 면에 닿고, 다리는 접힘(의자 · 계단 · 소파) 또는 앞으로 폄(바닥).
// 나(Group)와 다른 사람(InstancedMesh)이 같은 모양 · 같은 자세 계산(poseParts)을 씀.
import * as THREE from 'three';
import { merge, paint } from './gfx.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const COLORS = ['#e9a5b8', '#a9c7e8', '#f2d58a', '#b8dfc0', '#c9b5e6', '#f3b38f', '#9fd3d1', '#e8e1d4'];
export const HEAD_Y = 1.535; // 머리 가운데
export const HEAD_TOP = 1.65; // 서 있을 때 머리 꼭대기(키)
export const PELVIS = 0.84; // 몸통 아래끝 — 앉으면 이 높이가 앉는 면에 닿음
export const SIT_DROP = PELVIS;
// +z 를 보는 몸의 오른쪽 = −x(three.js) — 뒤에서 보면 화면 오른쪽
export const SHOULDER_R = V(-0.185, 1.37, 0);
export const SHOULDER_L = V(0.185, 1.37, 0);
const HIP_R = V(-0.09, 0.9, 0);
const HIP_L = V(0.09, 0.9, 0);
const ELBOW_R = V(-0.215, 1.1, -0.01);
const HAND_R = V(-0.2, 0.97, 0.24); // 오른손 = 응원봉 손잡이(아래팔을 앞으로 들어 가슴 앞에)
const HAND_L = V(0.235, 0.8, 0.03); // 왼손 = 옆에 내림
// 응원봉 높이(손 = 0 기준, m) — 공식 사진을 줄마다 재서: 손잡이 위 폭 73px = 0.045m 로 잡으면
// 컵 테두리 163px(가장 넓음 · 손잡이의 2.2배) · 컵 아래 96px · 종 아래 123px · 목 고리 38px · 꽃 72px(컵의 0.44배) · 띠 88px, 몸통 높이 155px(컵 폭의 0.95배)
// 손잡이 아래끝 −0.125 · 손잡이 위 0.065 · 띠 위 0.0742 · 컵 테두리 0.1167 · 종 꼭대기 0.165 · 목 고리 위 0.176 · 꽃 위 약 0.195
const SY = { hb: -0.125, ht: 0.065, bt: 0.0742, rim: 0.1297, nb: 0.1704, nt: 0.1815 };
export const LANTERN = V(HAND_R.x, HAND_R.y + 0.118, HAND_R.z); // 빛나는 가운데(컵 · 종 속)
// 큰 받침 응원봉에 'RESCENE' 을 쓸 띠 자리(몸 기준)
export const STICK_BAND = { x: HAND_R.x, z: HAND_R.z, y0: HAND_R.y + SY.ht, y1: HAND_R.y + SY.bt, r: 0.0277 };
export const GLOW = '#ffb6cb'; // 응원봉 빛(분홍)

// 두 점 사이를 잇는 매끈한 관(팔 · 다리): 굵기가 radii(0→1 구간 [t, r])를 따라 바뀌고 두 끝은 둥긂
function tube(a, b, radii) {
  const len = a.distanceTo(b);
  const rAt = (t) => {
    for (let i = 1; i < radii.length; i++) {
      const [t0, r0] = radii[i - 1];
      const [t1, r1] = radii[i];
      if (t <= t1) return r0 + ((r1 - r0) * (t - t0)) / Math.max(1e-6, t1 - t0);
    }
    return radii[radii.length - 1][1];
  };
  const r0 = radii[0][1];
  const r1 = radii[radii.length - 1][1];
  const pts = [];
  for (let k = 0; k <= 4; k++) {
    const th = -Math.PI / 2 + (k / 4) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(1e-4, r0 * Math.cos(th)), r0 * Math.sin(th)));
  }
  for (let k = 1; k < 10; k++) pts.push(new THREE.Vector2(rAt(k / 10), (k / 10) * len));
  for (let k = 0; k <= 4; k++) {
    const th = (k / 4) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(1e-4, r1 * Math.cos(th)), len + r1 * Math.sin(th)));
  }
  const g = new THREE.LatheGeometry(pts, 12);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()));
  return g.translate(a.x, a.y, a.z);
}
const LEG = [[0, 0.072], [0.35, 0.062], [0.5, 0.052], [0.62, 0.056], [1, 0.036]]; // 허벅지 → 무릎 → 종아리 → 발목
const THIGH = [[0, 0.072], [1, 0.054]];
const SHIN = [[0, 0.052], [0.25, 0.056], [1, 0.036]];
const ARM = [[0, 0.046], [0.45, 0.038], [0.55, 0.036], [1, 0.03]];

// 두 점 사이를 잇는 둥근 막대(발 · 응원봉)
function limb(a, b, r) {
  const len = a.distanceTo(b);
  const g = new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 3, 10);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()));
  const m = a.clone().add(b).multiplyScalar(0.5);
  return g.translate(m.x, m.y, m.z);
}

const at = (g, dy) => g.translate(HAND_R.x, HAND_R.y + dy, HAND_R.z);
const smooth01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// 몸통 두 단 ① 크리스털 컵: 아래가 좁고 위로 벌어져 테두리(입술)가 가장 넓음, 굵은 세로 물결 주름 16
function cupGeometry() {
  // 사진 줄마다 잰 폭(아래 → 테두리): 아래는 둥글게 오므리고 위쪽 벽은 거의 곧게
  const prof = [[0.0296, 0], [0.0302, 0.0037], [0.0308, 0.0074], [0.0326, 0.0111], [0.0394, 0.0148], [0.0419, 0.0185], [0.0456, 0.0222], [0.0468, 0.0259],
    [0.048, 0.0296], [0.0499, 0.0333], [0.0499, 0.0407], [0.0502, 0.0481], [0.0505, 0.0518], [0.0502, 0.0548], [0.0488, 0.0556], [0.046, 0.0545], [0.0, 0.049]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(prof, 64);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (Math.hypot(x, z) < 1e-6 || y > 0.0535) continue; // 테두리 입술은 매끈
    const k = 1 + 0.08 * smooth01(0.0, 0.008, y) * (Math.abs(Math.cos(Math.atan2(z, x) * 8)) - 0.5);
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return paint(at(g, SY.bt), '#eef2f6'); // 맑은 크리스털(살짝 차가운 흰빛)
}
// ② 컵 안에서 솟은 작은 우윳빛 종: 위로 좁아져 목으로(가는 골)
function bellGeometry() {
  // 사진 줄마다 잰 폭: 테두리 바로 위에서 가장 넓고(0.038) 금방 오므라든 뒤 오목하게 길게 좁아져 목으로
  const R = SY.rim;
  const prof = [[0.0, R - 0.012], [0.035, R - 0.01], [0.0385, R], [0.0379, R + 0.0037], [0.0317, R + 0.0074], [0.028, R + 0.011], [0.0246, R + 0.0148], [0.0222, R + 0.0185],
    [0.0197, R + 0.0222], [0.0179, R + 0.0259], [0.0166, R + 0.0296], [0.0148, R + 0.0333], [0.0136, R + 0.037], [0.011, R + 0.0393], [0.0092, SY.nb], [0.0, SY.nb + 0.0005]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(prof, 48);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (Math.hypot(x, z) < 1e-6) continue;
    const k = 1 + 0.025 * smooth01(R, R + 0.006, y) * smooth01(SY.nb, SY.nb - 0.008, y) * (Math.abs(Math.cos(Math.atan2(z, x) * 12)) - 0.5);
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return paint(at(g, 0), '#fffafb'); // 우윳빛 흰
}
// ③ 꽃 밑 투명 크리스털 고리(각진 짧은 원기둥)
function ringGeometry() {
  const g = new THREE.CylinderGeometry(0.0117, 0.0117, SY.nt - SY.nb, 12);
  return paint(at(g.toNonIndexed(), (SY.nb + SY.nt) / 2), '#f5e9ee');
}
function domeGeometry() {
  return merge([cupGeometry(), bellGeometry(), ringGeometry()]);
}

// 꽃: 둥근 꽃잎이 겹겹이 컵처럼 모인 장미 · 작약 — 진한 장밋빛 빨강, 안쪽일수록 조금 밝게
function flowerParts() {
  const parts = [];
  const petal = (w, h, ring, tilt, turn, y, color) => {
    const g = new THREE.SphereGeometry(1, 10, 8).scale(w, h, w * 0.45).translate(0, h * 0.8, 0).rotateX(tilt).translate(0, 0, ring).rotateY(turn);
    parts.push(paint(at(g, y), color));
  };
  for (let k = 0; k < 7; k++) petal(0.0095, 0.0095, 0.0112, 0.55, (k * Math.PI * 2) / 7, SY.nt, '#b5133a');
  for (let k = 0; k < 5; k++) petal(0.008, 0.009, 0.0062, 0.25, (k * Math.PI * 2) / 5 + 0.3, SY.nt + 0.002, '#d4204c');
  parts.push(paint(at(new THREE.SphereGeometry(0.0068, 10, 8).scale(1, 0.85, 1), SY.nt + 0.0105), '#ec4870'));
  return parts;
}

// 손잡이: 길고 아래로 살짝 가늘어지는 흰 · 연회색 무광, 위쪽 앞면에 작은 네 갈래 별 / 흰 띠(돔 아래)
function handleParts() {
  // 위가 굵고 아래로 가늘어지다 맨 아래가 살짝 벌어짐
  const prof = [[0, SY.hb], [0.0195, SY.hb], [0.0206, SY.hb + 0.003], [0.0192, SY.hb + 0.012], [0.0183, SY.hb + 0.03], [0.0205, 0.0], [0.0222, 0.05], [0.0228, SY.ht], [0, SY.ht]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const handle = at(new THREE.LatheGeometry(prof, 28), 0);
  const star = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 0.0021 : 0.0075;
    const t = (i * Math.PI) / 4 + Math.PI / 2;
    if (i) star.lineTo(Math.cos(t) * r, Math.sin(t) * r);
    else star.moveTo(Math.cos(t) * r, Math.sin(t) * r);
  }
  const starG = at(new THREE.ShapeGeometry(star).translate(0, 0, 0.0226), 0.044);
  const band = at(new THREE.CylinderGeometry(0.0277, 0.0277, SY.bt - SY.ht, 32), (SY.ht + SY.bt) / 2);
  const lip = at(new THREE.CylinderGeometry(0.0284, 0.0284, 0.0022, 32), SY.bt - 0.0011);
  return [paint(handle, '#e8e5e2'), paint(starG, '#bab3ad'), paint(band, '#f7f5f3'), paint(lip, '#ffffff')];
}

// 몸통: 캡슐을 어깨는 넓고 허리는 조금 좁게, 앞뒤는 얇게
function torsoGeometry() {
  const g = new THREE.CapsuleGeometry(0.15, 0.3, 4, 14);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i); // −0.3 ~ 0.3
    const t = (y + 0.3) / 0.6;
    const wide = 1.05 + 0.2 * Math.min(1, Math.max(0, (t - 0.45) / 0.4)) - 0.08 * Math.exp(-(((t - 0.42) / 0.16) ** 2));
    pos.setX(i, pos.getX(i) * 1.18 * wide);
    pos.setZ(i, pos.getZ(i) * 0.72);
  }
  g.computeVertexNormals();
  return g.translate(0, PELVIS + 0.3, 0);
}

// 모양(모두 몸 기준 좌표, 서 있을 때 발바닥 = 0). 앉은 다리는 앉는 면 = 0 기준
export function avatarParts() {
  const torso = torsoGeometry();
  const neck = new THREE.CylinderGeometry(0.048, 0.055, 0.12, 10).translate(0, 1.43, 0);
  const head = new THREE.SphereGeometry(0.105, 16, 12).scale(0.95, 1.12, 1.02).translate(0, HEAD_Y, 0.005);
  // 머리카락: 정수리 · 뒤통수를 덮는 둥근 모양 — 짧은 머리 / 어깨까지 오는 긴 머리(그림자 모양이 사람답게)
  const cap = () => new THREE.SphereGeometry(0.116, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(1.0, 1.02, 1.08).translate(0, HEAD_Y + 0.012, -0.012);
  const nape = () => new THREE.SphereGeometry(0.1, 12, 8).scale(1.06, 0.9, 0.8).translate(0, HEAD_Y - 0.045, -0.04);
  const longBack = new THREE.CapsuleGeometry(0.07, 0.2, 3, 10).scale(1.55, 1, 0.55).translate(0, HEAD_Y - 0.17, -0.06);
  const upper = merge([torso, neck, head, cap(), nape()]);
  const upperLong = merge([torso, neck, head, cap(), nape(), longBack]);
  const armL = merge([tube(SHOULDER_L, HAND_L, ARM), new THREE.SphereGeometry(0.04, 10, 8).scale(0.8, 1.2, 0.9).translate(HAND_L.x, HAND_L.y - 0.03, HAND_L.z)]);
  const armR = merge([
    tube(SHOULDER_R, ELBOW_R, [[0, 0.046], [1, 0.037]]),
    tube(ELBOW_R, HAND_R, [[0, 0.037], [1, 0.03]]),
    new THREE.SphereGeometry(0.042, 10, 8).translate(HAND_R.x, HAND_R.y, HAND_R.z),
  ]);
  const leg = (hip, s) =>
    merge([
      tube(hip, V(hip.x + 0.008 * s, 0.075, 0), LEG),
      limb(V(hip.x + 0.008 * s, 0.045, -0.03), V(hip.x + 0.01 * s, 0.045, 0.14), 0.04), // 발
    ]);
  const legL = leg(HIP_L, Math.sign(HIP_L.x));
  const legR = leg(HIP_R, Math.sign(HIP_R.x));
  // 의자 · 계단 · 소파: 허벅지는 앉는 면 위로 앞으로, 종아리는 앞으로 내려와 발이 아래 바닥(0.45 아래)에 닿음
  const legsSit = merge([-1, 1].flatMap((k) => [
    tube(V(0.09 * k, 0.075, 0.02), V(0.1 * k, 0.07, 0.44), THIGH),
    tube(V(0.1 * k, 0.06, 0.45), V(0.1 * k, -0.37, 0.47), SHIN),
    limb(V(0.1 * k, -0.405, 0.42), V(0.1 * k, -0.405, 0.6), 0.04),
  ]));
  // 바닥: 다리를 앞으로 폄
  const legsFloor = merge([-1, 1].flatMap((k) => [
    tube(V(0.09 * k, 0.075, 0.02), V(0.12 * k, 0.06, 0.82), LEG),
    limb(V(0.12 * k, 0.06, 0.84), V(0.12 * k, 0.17, 0.87), 0.04),
  ]));
  // 응원봉의 불투명한 부분(손잡이 · 별 · 흰 띠 · 꽃) — 돔은 따로 반투명
  const frame = merge([...handleParts(), ...flowerParts()]);
  const glass = domeGeometry();
  const core = new THREE.SphereGeometry(0.026, 12, 10).scale(1, 0.85, 1).translate(LANTERN.x, LANTERN.y, LANTERN.z);
  return { upper, upperLong, armL, armR, legL, legR, legsSit, legsFloor, frame, glass, core };
}

// ── 그림자 재질: 짙은 무광 + 빛을 받는 쪽 가장자리만 살짝(공간마다 빛 색 · 쪽) ──
export const RIM = {
  uRim: { value: new THREE.Color('#d9b48a').multiplyScalar(0.55) },
  uRimDir: { value: new THREE.Vector3(0.3, 1, 0.2).normalize() },
  uRimDirK: { value: 0.6 },
};
export function setRim(color, strength, dir, dirK = 0.6) {
  RIM.uRim.value.set(color).multiplyScalar(strength);
  if (dir) RIM.uRimDir.value.set(dir[0], dir[1], dir[2]).normalize();
  RIM.uRimDirK.value = dirK;
}
// toneMapped: false — 장면의 NeutralToneMapping 은 아주 어두운 색에서 가장 작은 채널을 빼서(발끝) 옅은 색 기운을
// 빨강 · 올리브처럼 진하게 만듦 → 그림자 사람은 톤 매핑 없이 그대로(어두워서 필요 없음)
export function shadowMaterial(color = '#ffffff') {
  const m = new THREE.MeshLambertMaterial({ color, toneMapped: false });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, RIM);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRim;\nuniform vec3 uRimDir;\nuniform float uRimDirK;')
      .replace(
        '#include <opaque_fragment>',
        `{ float fr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.4);
           vec3 ld = normalize((viewMatrix * vec4(uRimDir, 0.0)).xyz);
           float side = mix(1.0, saturate(dot(normal, ld) * 0.8 + 0.3), uRimDirK);
           outgoingLight += uRim * fr * side; }
         #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'shadow-rim-1';
  return m;
}
// 사람마다 머리 모양(긴 머리 · 짧은 머리)과 키 · 어깨가 조금씩 다름(서버가 준 색 번호 · 사람 번호로 늘 같게)
export const longHair = (col) => ((col % 8) + 8) % 8 % 2 === 0;
export function bodyScale(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r1 = ((h >>> 0) % 1000) / 1000;
  const r2 = ((Math.imul(h, 2654435761) >>> 0) % 1000) / 1000;
  return { y: 0.95 + 0.09 * r1, xz: 0.96 + 0.08 * r2 };
}

// 사람마다 아주 옅은 색 기운만(거의 검정)
const INK = new THREE.Color('#090909');
// 색 기운은 넣지 않음: 빛 번짐을 켜면 마지막 톤 매핑이 아주 어두운 색의 작은 색 차이를 진하게 만듦(빨강 · 올리브) — 사람마다 다른 건 머리 모양 · 키로
export const tint = (col, out = new THREE.Color()) => out.copy(INK);

// 응원봉 속 빛: 1 보다 밝게(빛 번짐에 잡히게) — 화면엔 톤 매핑으로 분홍빛 흰색
export const coreMaterial = () => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe3ea').multiplyScalar(2.0) });

// 바닥 빛(응원봉이 발 근처 바닥을 분홍빛으로): 모두 한 재질 — 공간이 어두울수록 진하게(setFloorGlow)
let floorMat = null;
export function floorGlowMaterial(tex) {
  if (!floorMat) floorMat = new THREE.MeshBasicMaterial({ map: tex, color: GLOW, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  return floorMat;
}
let floorWant = 0;
export function setFloorGlow(level) {
  floorWant = level;
}
export function stepFloorGlow(dt) {
  if (floorMat) floorMat.opacity += (floorWant - floorMat.opacity) * (1 - Math.exp(-dt * 2));
  return floorMat ? floorMat.opacity : 0;
}
export const floorGlowGeometry = () => new THREE.PlaneGeometry(1.8, 1.8).rotateX(-Math.PI / 2);

// 투명한 병 재질 — 속 빛이 비쳐 밝은 유리로 보이게
export function glassMaterial() {
  // 컵 · 종 · 목 고리: 꺼져 있으면 우윳빛 흰 · 맑은 크리스털(꼭짓점 색), 켜면 안쪽이 은은한 분홍 — 겉은 흰빛 유지
  return new THREE.MeshPhongMaterial({
    color: '#ffffff', vertexColors: true, transparent: true, opacity: 0.78, shininess: 90, specular: '#ffffff', emissive: '#e7d6dc', depthWrite: false,
  });
}

// ── 자세 ────────────────────────────────────────────────────
const ease = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const restR = HAND_R.clone().sub(SHOULDER_R).normalize();
const restL = HAND_L.clone().sub(SHOULDER_L).normalize();
const XAXIS = new THREE.Vector3(1, 0, 0);
const ONE = new THREE.Vector3(1, 1, 1);
function aim(out, rest, shoulder, tx, ty, tz) {
  _v.set(tx, ty, tz).sub(shoulder).normalize();
  return out.setFromUnitVectors(rest, _v);
}
// 관절(joint)을 축으로 q 만큼 돌린 행렬: x' = J + q(x − J)
function jointMatrix(out, joint, q) {
  return out.compose(_w.copy(joint).sub(_v.copy(joint).applyQuaternion(q)), q, ONE);
}

export const EMOTE_SEC = 1.25; // 인사 · 박수가 이어지는 시간
export const newPose = () => ({
  qL: new THREE.Quaternion(), qR: new THREE.Quaternion(), qLegL: new THREE.Quaternion(), qLegR: new THREE.Quaternion(),
  upper: new THREE.Matrix4(), armL: new THREE.Matrix4(), armR: new THREE.Matrix4(), legL: new THREE.Matrix4(), legR: new THREE.Matrix4(), stick: new THREE.Matrix4(),
  handL: new THREE.Vector3(), handR: new THREE.Vector3(), bob: 0, sway: 0, sit: null,
});

/**
 * 자세 계산(몸 기준 행렬들). st = { k: 행동(0 인사 · 2 박수), t: 행동 뒤 지난 초, phase: 걸음, walking, sit: null | 'bench'|'step'|'sofa'|'floor' }
 * out = newPose() — 새 객체를 만들지 않음
 */
export function poseParts(out, st) {
  const sitting = !!st.sit;
  const on = (st.k === 0 || st.k === 2) && st.t < EMOTE_SEC ? ease(0, 0.15, st.t) * (1 - ease(EMOTE_SEC - 0.2, EMOTE_SEC, st.t)) : 0;
  const sw = st.walking && !sitting ? Math.sin(st.phase) : 0;
  out.bob = st.walking && !sitting ? 0.022 * Math.abs(Math.sin(st.phase)) : 0;
  out.sway = st.walking && !sitting ? 0.025 * Math.sin(st.phase) : 0;
  // 팔: 걸을 때 다리와 엇갈려 흔듦(응원봉 든 오른팔은 조금만)
  out.qL.setFromAxisAngle(XAXIS, 0.34 * sw);
  out.qR.setFromAxisAngle(XAXIS, -0.08 * sw);
  if (on > 0) {
    if (st.k === 2) {
      // 박수: 오른손(응원봉)은 가슴 앞 가운데, 왼손이 다가와 맞부딪침(1초에 3.5번)
      const w = Math.min(1, 1.35 * (0.5 - 0.5 * Math.cos(st.t * Math.PI * 2 * 3.5))); // 손이 닿으면 잠깐 머묾(짝)
      aim(_q, restR, SHOULDER_R, -0.05, 1.15, 0.32);
      out.qR.slerp(_q, on);
      aim(_q, restL, SHOULDER_L, 0.2 - 0.18 * w, 1.16, 0.26 + 0.04 * w);
      out.qL.slerp(_q, on);
    } else {
      // 인사: 왼손을 머리 위로 들어 좌우로 흔듦
      aim(_q, restL, SHOULDER_L, 0.32 + 0.1 * Math.sin(st.t * Math.PI * 2 * 2.2), 1.78, 0.08);
      out.qL.slerp(_q, on);
    }
  }
  // 다리: 걸을 때 엉덩이를 축으로 앞뒤로
  out.qLegL.setFromAxisAngle(XAXIS, -0.46 * sw);
  out.qLegR.setFromAxisAngle(XAXIS, 0.46 * sw);
  // 점프: 공중(air 0~1)에선 두 팔을 살짝 위 · 옆으로, 착지(land 0~1) 때 몸이 살짝 내려앉음(무릎 굽힘 느낌)
  if (st.air >= 0 && !sitting) {
    const a = Math.sin(Math.PI * Math.min(1, st.air)) * 0.75;
    aim(_q, restL, SHOULDER_L, 0.42, 1.22, 0.1);
    out.qL.slerp(_q, a);
    aim(_q, restR, SHOULDER_R, -0.34, 1.22, 0.24);
    out.qR.slerp(_q, a * 0.8);
  }
  if (st.land >= 0 && st.land < 1 && !sitting) out.bob -= 0.05 * Math.sin(Math.PI * st.land);
  const drop = sitting ? -SIT_DROP : 0;
  out.upper.makeTranslation(0, drop + out.bob, 0);
  out.armL.multiplyMatrices(out.upper, jointMatrix(_m, SHOULDER_L, out.qL));
  out.armR.multiplyMatrices(out.upper, jointMatrix(_m, SHOULDER_R, out.qR));
  jointMatrix(out.legL, HIP_L, out.qLegL);
  jointMatrix(out.legR, HIP_R, out.qLegR);
  out.legL.premultiply(_m.makeTranslation(0, out.bob, 0));
  out.legR.premultiply(_m.makeTranslation(0, out.bob, 0));
  // 손 자리(몸 기준) · 응원봉은 오른손을 따라 옮겨 감(늘 똑바로)
  out.handR.copy(HAND_R).applyMatrix4(out.armR);
  out.handL.copy(HAND_L).applyMatrix4(out.armL);
  out.stick.makeTranslation(out.handR.x - HAND_R.x, out.handR.y - HAND_R.y, out.handR.z - HAND_R.z);
  out.sit = sitting ? st.sit : null;
  return out;
}

// 나: 같은 모양 · 같은 자세 계산으로 그리는 Group
export function createAvatar(col = 0) {
  const p = avatarParts();
  const g = new THREE.Group();
  const body = shadowMaterial(tint(col).getStyle());
  const mesh = (geom, mat) => {
    const m = new THREE.Mesh(geom, mat);
    m.matrixAutoUpdate = false;
    g.add(m);
    return m;
  };
  const upper = mesh(longHair(col) ? p.upperLong : p.upper, body);
  const armL = mesh(p.armL, body);
  const armR = mesh(p.armR, body);
  const legL = mesh(p.legL, body);
  const legR = mesh(p.legR, body);
  const legsSit = mesh(p.legsSit, body);
  const legsFloor = mesh(p.legsFloor, body);
  const frame = mesh(p.frame, new THREE.MeshLambertMaterial({ vertexColors: true }));
  const core = mesh(p.core, coreMaterial());
  const glass = mesh(p.glass, glassMaterial());
  glass.renderOrder = 2;
  const pose = newPose();
  let sitKind = null;
  g.userData.pose = (st) => {
    poseParts(pose, { ...st, sit: sitKind });
    upper.matrix.copy(pose.upper);
    armL.matrix.copy(pose.armL);
    armR.matrix.copy(pose.armR);
    legL.matrix.copy(pose.legL);
    legR.matrix.copy(pose.legR);
    for (const m of [frame, core, glass]) m.matrix.multiplyMatrices(pose.upper, pose.stick);
    legL.visible = legR.visible = !sitKind;
    legsSit.visible = !!sitKind && sitKind !== 'floor';
    legsFloor.visible = sitKind === 'floor';
    g.rotation.z = pose.sway;
  };
  g.userData.setSitting = (kind) => {
    sitKind = kind || null;
  };
  g.userData.hands = () => ({ gap: pose.handL.distanceTo(pose.handR), leftY: pose.handL.y, bodyY: pose.bob });
  g.userData.legsShown = () => legsSit.visible || legsFloor.visible;
  g.userData.headLocalY = () => HEAD_TOP + (sitKind ? -SIT_DROP : 0);
  g.userData.lantern = (out) => out.copy(LANTERN).applyMatrix4(core.matrix).applyMatrix4(g.matrixWorld);
  g.userData.setColor = (c) => {
    body.color.copy(tint(c));
    upper.geometry = longHair(c) ? p.upperLong : p.upper;
  };
  return g;
}
