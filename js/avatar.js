// 걷는 사람 — 둥근 몸 · 머리 · 두 팔과 손 · 오른손에 쥔 리센느 응원봉
// (공식 응원봉 V2 모양: 흰 손잡이 · 골이 진 투명 향수병 몸통 · 분홍 꽃 뚜껑). 얼굴 없이 단순하게.
// 팔은 어깨에서 돌아감: 걸을 때 살짝 흔들고, 박수 = 두 손을 가슴 앞에서 맞부딪침, 인사 = 왼손을 들어 흔듦.
// 응원봉은 오른손을 따라 움직이되 늘 똑바로 섬.
import * as THREE from 'three';
import { merge, paint } from './gfx.js';

export const COLORS = ['#e9a5b8', '#a9c7e8', '#f2d58a', '#b8dfc0', '#c9b5e6', '#f3b38f', '#9fd3d1', '#e8e1d4'];
const SX = 0.3; // 몸 기준 응원봉 자리(오른쪽 · 조금 앞)
const SZ = 0.1;
const BOTTLE_Y = 0.6; // 병 몸통 아래끝
const BOTTLE_H = 0.22;
const SIZE = 1.16; // 병 · 꽃 크기 배율
export const LANTERN = new THREE.Vector3(SX, BOTTLE_Y + 0.08, SZ); // 빛나는 가운데(병 속) — 이름은 예전 등불 그대로
export const GLOW = '#ffb6cb'; // 응원봉 빛(분홍)

export const SIT_DROP = 0.3; // 앉으면 윗몸(머리 · 팔 · 응원봉)이 이만큼 내려옴 — 다리는 접혀 앞으로
export const SHOULDER_R = new THREE.Vector3(0.16, 0.7, 0.02);
export const SHOULDER_L = new THREE.Vector3(-0.16, 0.7, 0.0);
const HAND_R = new THREE.Vector3(SX, BOTTLE_Y - 0.12, SZ); // 오른손 = 응원봉 손잡이를 쥔 자리
const HAND_L = new THREE.Vector3(-0.25, 0.44, 0.03); // 왼손 = 옆에 내림

// 병 몸통: 아래가 넓고 위가 좁은 종 모양 + 아래쪽에 세로 골(꽃잎 치마처럼)
function bottleGeometry() {
  const prof = [
    [0.034, 0], [0.07, 0.012], [0.086, 0.045], [0.082, 0.085], [0.066, 0.118],
    [0.044, 0.15], [0.03, 0.172], [0.026, 0.186], [0.0, 0.19],
  ].map(([r, y]) => new THREE.Vector2(r * SIZE, (y * BOTTLE_H) / 0.19));
  const g = new THREE.LatheGeometry(prof, 32);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (Math.hypot(x, z) < 1e-6) continue;
    const depth = 0.14 * Math.max(0, 1 - y / (BOTTLE_H * 0.74)); // 아래일수록 골이 깊음
    const k = 1 + depth * (Math.abs(Math.cos(Math.atan2(z, x) * 4)) - 0.5); // 골 8개
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g.translate(SX, BOTTLE_Y, SZ);
}

// 꽃 뚜껑: 바깥으로 벌어진 꽃잎 다섯 장 + 가운데
function flowerCap() {
  const top = BOTTLE_Y + BOTTLE_H - 0.008;
  const parts = [];
  for (let k = 0; k < 5; k++) {
    const p = new THREE.SphereGeometry(0.026 * SIZE, 10, 8)
      .scale(1, 1.35, 0.5)
      .translate(0, 0.035, 0) // 꽃잎 밑동을 가운데에
      .rotateX(0.62) // 바깥으로 벌어짐
      .translate(0, 0, 0.01)
      .rotateY((k / 5) * Math.PI * 2)
      .translate(SX, top, SZ);
    parts.push(paint(p, '#e8497a'));
  }
  parts.push(paint(new THREE.SphereGeometry(0.016 * SIZE, 8, 6).translate(SX, top + 0.014, SZ), '#f58aa8'));
  return parts;
}

// 두 점 사이를 잇는 둥근 막대(팔)
function limb(a, b, r) {
  const len = a.distanceTo(b);
  const g = new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 3, 8);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
  const m = a.clone().add(b).multiplyScalar(0.5);
  return g.translate(m.x, m.y, m.z);
}

// 여러 사람을 한 번에 그릴 때도 같은 모양을 씀(모두 몸 기준 좌표 — 팔은 어깨를 축으로 돌려서 씀)
export function avatarParts() {
  const body = new THREE.CapsuleGeometry(0.2, 0.42, 3, 10).translate(0, 0.42, 0);
  const head = new THREE.SphereGeometry(0.19, 14, 10).translate(0, 0.98, 0);
  const armR = limb(SHOULDER_R, HAND_R.clone().add(new THREE.Vector3(-0.01, 0.03, -0.01)), 0.048);
  const armL = limb(SHOULDER_L, HAND_L.clone().add(new THREE.Vector3(0.01, 0.03, 0)), 0.048);
  const handR = new THREE.SphereGeometry(0.05, 10, 8).scale(1, 1.15, 1).translate(HAND_R.x, HAND_R.y, HAND_R.z); // 손잡이를 감쌈
  const handL = new THREE.SphereGeometry(0.048, 10, 8).translate(HAND_L.x, HAND_L.y, HAND_L.z);
  // 응원봉의 불투명한 부분(손잡이 · 이음새 고리 · 꽃 뚜껑)
  const frame = merge([
    paint(new THREE.CylinderGeometry(0.021, 0.025, 0.24, 12).translate(SX, BOTTLE_Y - 0.12, SZ), '#f4f0ea'),
    paint(new THREE.CylinderGeometry(0.037, 0.03, 0.03, 16).translate(SX, BOTTLE_Y - 0.004, SZ), '#ffffff'),
    ...flowerCap(),
  ]);
  const glass = bottleGeometry(); // 투명한 병(따로 반투명 재질)
  const core = new THREE.SphereGeometry(0.05, 12, 10).scale(1, 1.15, 1).translate(LANTERN.x, LANTERN.y, LANTERN.z);
  // 앉은 몸: 몸통이 짧아지고(엉덩이 = 앉는 면), 다리가 접힘
  const sitBody = new THREE.CapsuleGeometry(0.2, 0.12, 3, 10).translate(0, 0.26, 0);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // 의자: 허벅지는 의자 위로 앞으로, 종아리는 의자 앞으로 내려옴(발이 바닥 쪽)
  const legsBench = merge([-1, 1].flatMap((k) => [
    limb(V(0.09 * k, 0.09, 0.04), V(0.1 * k, 0.08, 0.36), 0.066),
    limb(V(0.1 * k, 0.08, 0.37), V(0.1 * k, -0.19, 0.42), 0.058),
  ]));
  // 방석 · 바닥: 다리를 앞으로 펴고 앉음
  const legsFloor = merge([-1, 1].map((k) => limb(V(0.09 * k, 0.08, 0.04), V(0.11 * k, 0.04, 0.42), 0.066)));
  return { body, head, armL, armR, handL, handR, frame, glass, core, sitBody, legsBench, legsFloor };
}

// 투명한 병 재질(사람마다 같은 것) — 속 빛이 비쳐 밝은 유리로 보이게
export function glassMaterial() {
  return new THREE.MeshPhongMaterial({
    color: '#fbf3f6', transparent: true, opacity: 0.55, shininess: 120, specular: '#ffffff', emissive: '#b493a2', depthWrite: false,
  });
}

// ── 팔 자세 ────────────────────────────────────────────────
const ease = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _q = new THREE.Quaternion();
const restR = HAND_R.clone().sub(SHOULDER_R).normalize();
const restL = HAND_L.clone().sub(SHOULDER_L).normalize();
const XAXIS = new THREE.Vector3(1, 0, 0);
// 손을 target 쪽으로 뻗는 회전(팔 길이는 그대로)
function aim(out, rest, shoulder, tx, ty, tz) {
  _v.set(tx, ty, tz).sub(shoulder).normalize();
  return out.setFromUnitVectors(rest, _v);
}

/**
 * 행동(k: 0 인사 · 2 박수, 그 밖은 없음) · 지난 시간 t(초) · 걸음 phase 로 팔 자세를 정함.
 * out = { qL, qR (어깨 축 회전), stick (응원봉이 옮겨 갈 만큼), handL, handR (손 자리, 몸 기준) } — 새 객체를 만들지 않음
 */
export function armPose(out, k, t, phase, walking) {
  const on = (k === 0 || k === 2) && t < 1.25 ? ease(0, 0.15, t) * (1 - ease(1.05, 1.25, t)) : 0;
  // 걸을 때: 왼팔은 앞뒤로, 응원봉 든 오른팔은 조금만
  const sw = walking ? Math.sin(phase) : 0;
  out.qL.setFromAxisAngle(XAXIS, -0.32 * sw);
  out.qR.setFromAxisAngle(XAXIS, 0.12 * sw);
  if (on > 0) {
    if (k === 2) {
      // 박수: 오른손(응원봉)은 가슴 앞 가운데, 왼손이 다가와 맞부딪침(1초에 3.5번)
      const w = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 * 3.5);
      aim(_q, restR, SHOULDER_R, 0.05, 0.66, 0.3);
      out.qR.slerp(_q, on);
      aim(_q, restL, SHOULDER_L, -0.22 + 0.2 * w, 0.68 - 0.02 * w, 0.26 + 0.04 * w);
      out.qL.slerp(_q, on);
    } else {
      // 인사: 왼손을 머리 옆으로 들어 좌우로 흔듦
      aim(_q, restL, SHOULDER_L, -0.24 + 0.07 * Math.sin(t * Math.PI * 2 * 2.5), 1.12, 0.06);
      out.qL.slerp(_q, on);
    }
  }
  out.handR.copy(HAND_R).sub(SHOULDER_R).applyQuaternion(out.qR).add(SHOULDER_R);
  out.handL.copy(HAND_L).sub(SHOULDER_L).applyQuaternion(out.qL).add(SHOULDER_L);
  out.stick.copy(out.handR).sub(HAND_R);
  return out;
}
export const newPose = () => ({ qL: new THREE.Quaternion(), qR: new THREE.Quaternion(), stick: new THREE.Vector3(), handL: new THREE.Vector3(), handR: new THREE.Vector3() });
// 어깨를 축으로 q 만큼 돌린 행렬(몸 기준): x' = S + q(x − S)
const ONE = new THREE.Vector3(1, 1, 1);
export function armMatrix(out, shoulder, q) {
  return out.compose(_w.copy(shoulder).sub(_v.copy(shoulder).applyQuaternion(q)), q, ONE);
}

export function createAvatar(col = 0) {
  const p = avatarParts();
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color: COLORS[col % COLORS.length] });
  const skin = new THREE.MeshLambertMaterial({ color: '#f7ece0' });
  const inner = new THREE.Group(); // 흔들리는 부분
  const body = new THREE.Mesh(p.body, bodyMat);
  const sitBody = new THREE.Mesh(p.sitBody, bodyMat);
  const head = new THREE.Mesh(p.head, skin);
  const legsBench = new THREE.Mesh(p.legsBench, bodyMat);
  const legsFloor = new THREE.Mesh(p.legsFloor, bodyMat);
  sitBody.visible = legsBench.visible = legsFloor.visible = false;
  inner.add(body, sitBody, head, legsBench, legsFloor);
  let drop = 0; // 앉으면 SIT_DROP
  // 팔: 어깨를 축으로 돌도록, 모양을 어깨 기준으로 옮겨 둠
  const armGroup = (shoulder, arm, hand) => {
    const a = new THREE.Group();
    a.position.copy(shoulder);
    a.add(new THREE.Mesh(arm.clone().translate(-shoulder.x, -shoulder.y, -shoulder.z), bodyMat));
    a.add(new THREE.Mesh(hand.clone().translate(-shoulder.x, -shoulder.y, -shoulder.z), skin));
    inner.add(a);
    return a;
  };
  const armL = armGroup(SHOULDER_L, p.armL, p.handL);
  const armR = armGroup(SHOULDER_R, p.armR, p.handR);
  const stick = new THREE.Group(); // 오른손을 따라 옮겨 다님(늘 똑바로)
  stick.add(new THREE.Mesh(p.frame, new THREE.MeshLambertMaterial({ vertexColors: true })));
  stick.add(new THREE.Mesh(p.core, new THREE.MeshBasicMaterial({ color: '#ffe6ee' })));
  const glass = new THREE.Mesh(p.glass, glassMaterial());
  glass.renderOrder = 2; // 속 빛 다음에 그림
  stick.add(glass);
  inner.add(stick);
  g.add(inner);
  const pose = newPose();
  g.userData.step = (phase, walking) => {
    const k = walking ? 1 : 0;
    inner.position.y = 0.045 * Math.abs(Math.sin(phase)) * k;
    inner.rotation.z = 0.05 * Math.sin(phase) * k;
  };
  g.userData.pose = (k, t, phase, walking) => {
    armPose(pose, k, t, phase, walking);
    armL.quaternion.copy(pose.qL);
    armR.quaternion.copy(pose.qR);
    armL.position.set(SHOULDER_L.x, SHOULDER_L.y - drop, SHOULDER_L.z);
    armR.position.set(SHOULDER_R.x, SHOULDER_R.y - drop, SHOULDER_R.z);
    stick.position.set(pose.stick.x, pose.stick.y - drop, pose.stick.z);
  };
  g.userData.hands = () => ({ gap: pose.handL.distanceTo(pose.handR), leftY: pose.handL.y, bodyY: inner.position.y });
  g.userData.stick = stick; // 응원봉 빛 자리 계산용
  // 앉기: kind 'bench' 면 종아리가 내려오고, 방석 · 바닥이면 다리를 앞으로 폄
  g.userData.setSitting = (v, kind) => {
    drop = v ? SIT_DROP : 0;
    body.visible = !v;
    sitBody.visible = !!v;
    head.position.y = -drop;
    legsBench.visible = !!v && kind === 'bench';
    legsFloor.visible = !!v && kind !== 'bench';
  };
  g.userData.legsShown = () => legsBench.visible || legsFloor.visible;
  g.userData.headLocalY = () => 0.98 - drop;
  g.userData.setColor = (c) => bodyMat.color.set(COLORS[c % COLORS.length]);
  return g;
}
