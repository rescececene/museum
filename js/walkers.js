// 같은 방에 있는 다른 관람객 — 받은 자리로 부드럽게 따라가고, 앉기 · 인사 · 박수를 보여 줌. 가까운 6명만 이름표.
// 걷는 사람은 다음 신호(1.5초마다)가 올 때까지 바라보는 쪽으로 계속 걷는 것으로 어림(벽 · 전시물은 피해서)
import * as THREE from 'three';
import { avatarParts, COLORS, LANTERN, GLOW, glassMaterial, armPose, armMatrix, newPose, SHOULDER_L, SHOULDER_R, SIT_DROP } from './avatar.js';
import { dotTexture } from './gfx.js';
import { move } from './plan.js';

const SPEED = 2.6; // m/s — main.js 의 걷는 빠르기와 같게
const AHEAD = 1.7; // 마지막 신호 뒤로 이만큼(초)만 앞질러 그림

const CAP = 64;
const EMOTE_WORD = { 0: '인사', 2: '박수' };

// seatTopAt(x, z): 그 자리 의자 · 방석 { top, kind }(없으면 { top: 0, kind: 'floor' } — 바닥에 앉음)
export function createWalkers(scene, labelsEl, seatTopAt = () => ({ top: 0, kind: 'floor' })) {
  const parts = avatarParts();
  const mk = (geom, mat) => {
    const m = new THREE.InstancedMesh(geom, mat, CAP);
    m.count = 0;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const body = mk(parts.body, new THREE.MeshLambertMaterial({ color: '#ffffff' }));
  const skinMat = new THREE.MeshLambertMaterial({ color: '#f7ece0' });
  const head = mk(parts.head, skinMat);
  const armL = mk(parts.armL, new THREE.MeshLambertMaterial({ color: '#ffffff' })); // 팔은 몸 색
  const armR = mk(parts.armR, new THREE.MeshLambertMaterial({ color: '#ffffff' }));
  const handL = mk(parts.handL, skinMat);
  const handR = mk(parts.handR, skinMat);
  // 앉았을 때만(아니면 크기 0): 짧은 몸통 · 의자 다리 · 바닥 다리
  const sitBody = mk(parts.sitBody, new THREE.MeshLambertMaterial({ color: '#ffffff' }));
  const legsB = mk(parts.legsBench, new THREE.MeshLambertMaterial({ color: '#ffffff' }));
  const legsF = mk(parts.legsFloor, new THREE.MeshLambertMaterial({ color: '#ffffff' }));
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const mDrop = new THREE.Matrix4();
  const mUp = new THREE.Matrix4();
  const frame = mk(parts.frame, new THREE.MeshLambertMaterial({ vertexColors: true }));
  const core = mk(parts.core, new THREE.MeshBasicMaterial({ color: '#ffe6ee' }));
  const glass = mk(parts.glass, glassMaterial()); // 응원봉 투명 병
  glass.renderOrder = 2;
  const glowGeo = new THREE.BufferGeometry();
  const glowPos = new Float32Array(CAP * 3);
  glowGeo.setAttribute('position', new THREE.BufferAttribute(glowPos, 3));
  glowGeo.setDrawRange(0, 0);
  const glow = new THREE.Points(glowGeo, new THREE.PointsMaterial({ color: GLOW, map: dotTexture(64), size: 0.8, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.frustumCulled = false;
  scene.add(glow);

  const tags = [];
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('div');
    el.className = 'walker-name';
    el.style.display = 'none';
    labelsEl.appendChild(el);
    tags.push(el);
  }

  // wid → {name, col, x, z, a, v, s, px, pz, pt(어림한 자리 · 신호 뒤 지난 초), cx, cz, ca(그리는 자리), ph, ek, et}
  const list = new Map();
  const tmp = new THREE.Object3D();
  const pose = newPose();
  const mA = new THREE.Matrix4();
  const mB = new THREE.Matrix4();
  const c = new THREE.Color();
  const lp = new THREE.Vector3();
  const sp = new THREE.Vector3();
  let clock = 0;

  function update(camera, dt) {
    clock += dt;
    let i = 0;
    const near = [];
    const k = 1 - Math.exp(-dt * 6);
    for (const [, w] of list) {
      if (i >= CAP) break;
      const ahead = w.v === 1 && !w.s && w.pt < AHEAD;
      if (ahead) {
        const q = move({ x: w.px, z: w.pz }, Math.sin(w.a) * SPEED * dt, Math.cos(w.a) * SPEED * dt);
        w.px = q.x;
        w.pz = q.z;
        w.pt += dt;
      }
      const dx = w.px - w.cx;
      const dz = w.pz - w.cz;
      const gap = Math.hypot(dx, dz);
      w.cx += dx * k;
      w.cz += dz * k;
      const da = Math.atan2(Math.sin(w.a - w.ca), Math.cos(w.a - w.ca));
      w.ca += da * k;
      const moving = gap > 0.06 || ahead;
      if (moving && !w.s) w.ph += dt * 8;
      if (w.s && w.seat == null) w.seat = seatTopAt(w.cx, w.cz);
      if (!w.s) w.seat = null;
      const y = w.s ? w.seat.top : moving ? 0.045 * Math.abs(Math.sin(w.ph)) : 0;
      const rz = moving && !w.s ? 0.05 * Math.sin(w.ph) : 0;
      const et = clock - w.et;
      tmp.position.set(w.cx, y, w.cz);
      tmp.rotation.set(0, w.ca, rz);
      tmp.scale.setScalar(1);
      tmp.updateMatrix();
      // 앉으면: 짧은 몸통 + 접힌 다리, 머리 · 팔 · 응원봉은 SIT_DROP 만큼 아래로
      body.setMatrixAt(i, w.s ? ZERO : tmp.matrix);
      sitBody.setMatrixAt(i, w.s ? tmp.matrix : ZERO);
      legsB.setMatrixAt(i, w.s && w.seat.kind === 'bench' ? tmp.matrix : ZERO);
      legsF.setMatrixAt(i, w.s && w.seat.kind !== 'bench' ? tmp.matrix : ZERO);
      mUp.multiplyMatrices(tmp.matrix, mDrop.makeTranslation(0, w.s ? -SIT_DROP : 0, 0)); // 윗몸 기준
      head.setMatrixAt(i, mUp);
      // 팔(박수 = 손뼉 · 인사 = 손 흔들기 — 내 몸과 같은 자세 계산), 응원봉은 오른손을 따라 옮겨 감
      armPose(pose, w.ek, et, w.ph, moving && !w.s);
      mB.multiplyMatrices(mUp, armMatrix(mA, SHOULDER_L, pose.qL));
      armL.setMatrixAt(i, mB);
      handL.setMatrixAt(i, mB);
      mB.multiplyMatrices(mUp, armMatrix(mA, SHOULDER_R, pose.qR));
      armR.setMatrixAt(i, mB);
      handR.setMatrixAt(i, mB);
      mB.multiplyMatrices(mUp, mA.makeTranslation(pose.stick.x, pose.stick.y, pose.stick.z));
      frame.setMatrixAt(i, mB);
      core.setMatrixAt(i, mB);
      glass.setMatrixAt(i, mB);
      c.set(COLORS[w.col % COLORS.length]);
      body.setColorAt(i, c);
      armL.setColorAt(i, c);
      armR.setColorAt(i, c);
      sitBody.setColorAt(i, c);
      legsB.setColorAt(i, c);
      legsF.setColorAt(i, c);
      lp.copy(LANTERN).applyMatrix4(mB);
      glowPos[i * 3] = lp.x;
      glowPos[i * 3 + 1] = lp.y;
      glowPos[i * 3 + 2] = lp.z;
      const d2 = camera.position.distanceToSquared(tmp.position);
      if (d2 < 16 * 16) {
        const word = et < 1.6 && EMOTE_WORD[w.ek] ? ` · ${EMOTE_WORD[w.ek]}` : '';
        near.push({ x: w.cx, y: w.s ? w.seat.top + 0.95 : 1.45, z: w.cz, name: w.name + word, d2 }); // 이름표는 머리 위
      }
      i++;
    }
    for (const m of [body, sitBody, head, armL, armR, handL, handR, legsB, legsF, frame, core, glass]) {
      m.count = i;
      m.instanceMatrix.needsUpdate = true;
    }
    for (const m of [body, sitBody, armL, armR, legsB, legsF]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
    glowGeo.setDrawRange(0, i);
    glowGeo.getAttribute('position').needsUpdate = true;

    near.sort((a, b) => a.d2 - b.d2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    tags.forEach((el, n) => {
      const t = near[n];
      if (!t) {
        el.style.display = 'none';
        return;
      }
      sp.set(t.x, t.y, t.z).project(camera);
      if (sp.z > 1 || Math.abs(sp.x) > 1.1 || Math.abs(sp.y) > 1.1) {
        el.style.display = 'none';
        return;
      }
      el.style.display = 'block';
      if (el.textContent !== t.name) el.textContent = t.name;
      el.style.transform = `translate(${((sp.x + 1) / 2) * W}px, ${((1 - sp.y) / 2) * H}px) translate(-50%, -100%)`;
      el.style.opacity = String(Math.max(0.4, 1 - Math.sqrt(t.d2) / 16));
    });
  }

  return {
    set(wid, info) {
      const old = list.get(wid);
      const w = { ek: -1, et: -9, ph: Math.random() * 6, s: 0, v: 0, x: 0, z: 0, a: 0, ...(old || {}), ...info };
      if (!old) {
        w.cx = w.x;
        w.cz = w.z;
        w.ca = w.a;
      }
      if ('x' in info) {
        // 받은 자리에서 다시 어림
        w.px = w.x;
        w.pz = w.z;
        w.pt = 0;
      }
      list.set(wid, w);
    },
    emote(wid, k) {
      const w = list.get(wid);
      if (!w) return;
      w.ek = k;
      w.et = clock;
      if (k === 1) w.s = 1;
      if (k === 3) w.s = 0;
    },
    remove(wid) {
      list.delete(wid);
    },
    clear() {
      list.clear();
    },
    count: () => list.size,
    positions: () => [...list.values()].map((w) => ({ x: w.cx, z: w.cz, s: w.s })),
    update,
  };
}
