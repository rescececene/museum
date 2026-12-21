// 같은 방에 있는 다른 관람객 — 그림자 사람(나와 같은 모양 · 같은 자세 계산), 이름표 없음(조용한 박물관).
// 받은 자리로 부드럽게 따라가고, 앉기 · 인사 · 박수를 보여 줌. 바닥 높이(계단 · 비탈)는 plan.heightAt.
// 걷는 사람은 다음 신호(1.5초마다)가 올 때까지 바라보는 쪽으로 계속 걷는 것으로 어림(벽 · 전시물은 피해서).
import * as THREE from 'three';
import { avatarParts, shadowMaterial, tint, glassMaterial, coreMaterial, floorGlowMaterial, floorGlowGeometry, poseParts, newPose, longHair, bodyScale, LANTERN, GLOW, HEAD_TOP, SIT_DROP } from './avatar.js';
import { dotTexture, contactShadowMaterial, contactShadowGeometry, floorGlowTexture } from './gfx.js';
import { move, heightAt } from './plan.js';
import { followY, seatNear, jumpY, JUMP } from './walk.js';

const SPEED = 2.6; // m/s — main.js 의 걷는 빠르기와 같게
const STRIDE = (Math.PI * 2) / 1.6; // 한 걸음 주기(두 발) = 1.6m — main.js 와 같게
const AHEAD = 1.7; // 마지막 신호 뒤로 이만큼(초)만 앞질러 그림
const CAP = 64;

export function createWalkers(scene) {
  const parts = avatarParts();
  const mk = (geom, mat) => {
    const m = new THREE.InstancedMesh(geom, mat, CAP);
    m.count = 0;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const bodyMat = shadowMaterial('#ffffff'); // 사람마다 옅은 색 기운은 instanceColor 로
  const upper = mk(parts.upper, bodyMat);
  const upperLong = mk(parts.upperLong, bodyMat);
  const shadow = mk(contactShadowGeometry(), contactShadowMaterial());
  shadow.renderOrder = 1;
  const armL = mk(parts.armL, bodyMat);
  const armR = mk(parts.armR, bodyMat);
  const legL = mk(parts.legL, bodyMat);
  const legR = mk(parts.legR, bodyMat);
  const legsSit = mk(parts.legsSit, bodyMat);
  const legsFloor = mk(parts.legsFloor, bodyMat);
  const frame = mk(parts.frame, new THREE.MeshLambertMaterial({ vertexColors: true }));
  const core = mk(parts.core, coreMaterial());
  const floor = mk(floorGlowGeometry(), floorGlowMaterial(floorGlowTexture()));
  floor.renderOrder = 1;
  const glass = mk(parts.glass, glassMaterial());
  glass.renderOrder = 2;
  const tinted = [upper, upperLong, armL, armR, legL, legR, legsSit, legsFloor];
  const all = [...tinted, frame, core, glass, shadow, floor];
  const glowGeo = new THREE.BufferGeometry();
  const glowPos = new Float32Array(CAP * 3);
  glowGeo.setAttribute('position', new THREE.BufferAttribute(glowPos, 3));
  glowGeo.setDrawRange(0, 0);
  const glow = new THREE.Points(glowGeo, new THREE.PointsMaterial({ color: GLOW, map: dotTexture(64), size: 0.5, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.frustumCulled = false;
  scene.add(glow);

  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  // wid → {col, x, z, a, v, s, px, pz, pt(어림한 자리 · 신호 뒤 지난 초), cx, cz, cy, ca(그리는 자리), ph, ek, et, seat}
  const list = new Map();
  const root = new THREE.Object3D();
  const S = new THREE.Matrix4();
  const pose = newPose();
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  const lp = new THREE.Vector3();
  let clock = 0;

  let shown = -1;
  function update(dt) {
    clock += dt;
    if (!list.size && shown === 0) return; // 아무도 없으면 버퍼를 다시 올리지 않음
    let i = 0;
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
      // 앉은 사람: 가까운 앉는 자리(0.8m 안) 면 위 · 그 자리가 보는 쪽, 없으면 그 자리 바닥
      if (w.s && !w.seat) {
        const s = seatNear(w.px, w.pz, 0.8);
        w.seat = s ? { kind: s.kind, top: s.top, a: s.a, x: s.x, z: s.z } : { kind: 'floor', top: heightAt(w.px, w.pz), a: w.a };
      }
      if (!w.s) w.seat = null;
      const wantA = w.seat ? w.seat.a : w.a;
      const da = Math.atan2(Math.sin(wantA - w.ca), Math.cos(wantA - w.ca));
      w.ca += da * k;
      const moving = !w.s && (gap > 0.06 || ahead);
      if (moving) w.ph += dt * Math.min(14, (ahead ? SPEED : Math.min(SPEED, (gap * 6) / 1)) * STRIDE); // 걸음 빠르기 = 다가가는 빠르기
      // 앉은 높이 · 앉은 자세는 자리에 거의 닿은 뒤에(그 전엔 걸어가는 모습 — 떠서 날아가지 않게)
      const at = w.seat && Math.hypot(w.cx - (w.seat.x ?? w.px), w.cz - (w.seat.z ?? w.pz)) < 0.25;
      const floorY = at ? w.seat.top : heightAt(w.cx, w.cz);
      w.cy = w.cy == null ? floorY : at ? floorY : followY(w.cy, floorY, dt);
      const jt = w.jt == null ? -1 : clock - w.jt;
      const jy = jt >= 0 && jt < JUMP.dur && !at ? jumpY(jt) : 0;
      w.jy = jy;
      const et = clock - w.et;
      poseParts(pose, {
        k: w.ek, t: et, phase: w.ph, walking: (moving || (w.seat && !at)) && !jy, sit: at ? w.seat.kind : null,
        air: jy ? jt / JUMP.dur : -1, land: jt >= JUMP.dur ? (jt - JUMP.dur) / 0.2 : -1,
      });
      root.position.set(w.cx, w.cy + jy, w.cz);
      root.rotation.set(0, w.ca, pose.sway);
      root.updateMatrix();
      const R = root.matrix.multiply(S.makeScale(w.sc.xz, w.sc.y, w.sc.xz)); // 사람마다 키 · 어깨 조금씩
      const long = longHair(w.col || 0);
      upper.setMatrixAt(i, long ? ZERO : m.multiplyMatrices(R, pose.upper));
      upperLong.setMatrixAt(i, long ? m.multiplyMatrices(R, pose.upper) : ZERO);
      // 발밑 그림자: 바닥(앉아도 바닥) 바로 위
      shadow.setMatrixAt(i, m.makeTranslation(w.cx, heightAt(w.cx, w.cz) + 0.02, w.cz).multiply(S.makeRotationY(w.ca)));
      armL.setMatrixAt(i, m.multiplyMatrices(R, pose.armL));
      armR.setMatrixAt(i, m.multiplyMatrices(R, pose.armR));
      legL.setMatrixAt(i, at ? ZERO : m.multiplyMatrices(R, pose.legL));
      legR.setMatrixAt(i, at ? ZERO : m.multiplyMatrices(R, pose.legR));
      legsSit.setMatrixAt(i, at && w.seat.kind !== 'floor' ? R : ZERO);
      legsFloor.setMatrixAt(i, at && w.seat.kind === 'floor' ? R : ZERO);
      m.multiplyMatrices(R, pose.upper).multiply(pose.stick);
      frame.setMatrixAt(i, m);
      core.setMatrixAt(i, m);
      glass.setMatrixAt(i, m);
      lp.copy(LANTERN).applyMatrix4(m);
      // 바닥 빛: 응원봉 아래 바닥, 사람마다 다른 박자로 아주 천천히 숨 쉼
      floor.setMatrixAt(i, m.makeTranslation(lp.x, heightAt(lp.x, lp.z) + 0.03, lp.z));
      floor.setColorAt(i, c.setScalar(0.82 + 0.18 * Math.sin(clock * 1.3 + w.ph * 0.7)));
      glowPos[i * 3] = lp.x;
      glowPos[i * 3 + 1] = lp.y;
      glowPos[i * 3 + 2] = lp.z;
      tint(w.col || 0, c);
      for (const t of tinted) t.setColorAt(i, c);
      w.head = w.cy + HEAD_TOP - (at ? SIT_DROP : 0);
      i++;
    }
    for (const x of all) {
      x.count = i;
      x.instanceMatrix.needsUpdate = true;
      if (x.instanceColor) x.instanceColor.needsUpdate = true;
    }
    glowGeo.setDrawRange(0, i);
    glowGeo.getAttribute('position').needsUpdate = true;
    shown = i;
  }

  return {
    set(wid, info) {
      const old = list.get(wid);
      const w = { ek: -1, et: -9, ph: Math.random() * 6, s: 0, v: 0, x: 0, z: 0, a: 0, col: 0, ...(old || {}), ...info };
      if (!old) {
        w.cx = w.x;
        w.cz = w.z;
        w.ca = w.a;
        w.cy = null;
        w.sc = bodyScale(wid);
      }
      if ('x' in info) {
        // 받은 자리에서 다시 어림
        w.px = w.x;
        w.pz = w.z;
        w.pt = 0;
        if (w.s) w.seat = null; // 앉은 채 자리가 오면 그 자리에서 의자를 다시 찾음
      }
      list.set(wid, w);
    },
    emote(wid, k) {
      const w = list.get(wid);
      if (!w) return;
      if (k === 4) {
        if (!w.s && (w.jt == null || clock - w.jt > JUMP.dur)) w.jt = clock; // 점프(공중에서 또는 앉은 채는 무시)
        return;
      }
      w.ek = k;
      w.et = clock;
      if (k === 1) {
        w.s = 1;
        w.seat = null;
      }
      if (k === 3) w.s = 0;
    },
    remove(wid) {
      list.delete(wid);
    },
    clear() {
      list.clear();
    },
    count: () => list.size,
    // 가장 가까운 다른 관람객까지 거리(없으면 Infinity) — 점프를 알릴지 정할 때
    nearestDist(x, z) {
      let d = Infinity;
      for (const w of list.values()) d = Math.min(d, Math.hypot(w.cx - x, w.cz - z));
      return d;
    },
    // 시험용: 그리는 자리 · 높이 · 앉음 · 마지막 행동(지난 초)
    positions: () => [...list.values()].map((w) => ({ x: w.cx, z: w.cz, y: w.cy ?? 0, s: w.s, seat: w.seat ? w.seat.kind : null, ek: w.ek, eAge: clock - w.et, head: w.head ?? 0, jy: w.jy || 0 })),
    update,
  };
}
