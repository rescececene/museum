// 같은 방에 있는 다른 관람객 — 받은 자리로 부드럽게 따라가고, 앉기 · 인사 · 박수를 보여 줌. 가까운 6명만 이름표.
// 걷는 사람은 다음 신호(1.5초마다)가 올 때까지 바라보는 쪽으로 계속 걷는 것으로 어림(벽 · 전시물은 피해서)
import * as THREE from 'three';
import { avatarParts, COLORS, LANTERN } from './avatar.js';
import { dotTexture } from './gfx.js';
import { move } from './plan.js';

const SPEED = 2.6; // m/s — main.js 의 걷는 빠르기와 같게
const AHEAD = 1.7; // 마지막 신호 뒤로 이만큼(초)만 앞질러 그림

const CAP = 64;
const EMOTE_WORD = { 0: '인사', 2: '박수' };

export function createWalkers(scene, labelsEl) {
  const parts = avatarParts();
  const mk = (geom, mat) => {
    const m = new THREE.InstancedMesh(geom, mat, CAP);
    m.count = 0;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const body = mk(parts.body, new THREE.MeshLambertMaterial({ color: '#ffffff' }));
  const head = mk(parts.head, new THREE.MeshLambertMaterial({ color: '#f7ece0' }));
  const frame = mk(parts.frame, new THREE.MeshLambertMaterial({ vertexColors: true }));
  const core = mk(parts.core, new THREE.MeshBasicMaterial({ color: '#ffd38a' }));
  const glowGeo = new THREE.BufferGeometry();
  const glowPos = new Float32Array(CAP * 3);
  glowGeo.setAttribute('position', new THREE.BufferAttribute(glowPos, 3));
  glowGeo.setDrawRange(0, 0);
  const glow = new THREE.Points(glowGeo, new THREE.PointsMaterial({ color: '#ffcf8a', map: dotTexture(64), size: 0.8, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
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
      let y = w.s ? -0.32 : moving ? 0.045 * Math.abs(Math.sin(w.ph)) : 0;
      let rz = moving && !w.s ? 0.05 * Math.sin(w.ph) : 0;
      const et = clock - w.et;
      if (w.ek === 0 && et < 1.2) rz = Math.sin(et * 14) * 0.12;
      if (w.ek === 2 && et < 1.2) y += Math.abs(Math.sin(et * 12)) * 0.08;
      tmp.position.set(w.cx, y, w.cz);
      tmp.rotation.set(0, w.ca, rz);
      tmp.scale.setScalar(1);
      tmp.updateMatrix();
      body.setMatrixAt(i, tmp.matrix);
      head.setMatrixAt(i, tmp.matrix);
      frame.setMatrixAt(i, tmp.matrix);
      core.setMatrixAt(i, tmp.matrix);
      body.setColorAt(i, c.set(COLORS[w.col % COLORS.length]));
      lp.copy(LANTERN).applyMatrix4(tmp.matrix);
      glowPos[i * 3] = lp.x;
      glowPos[i * 3 + 1] = lp.y;
      glowPos[i * 3 + 2] = lp.z;
      const d2 = camera.position.distanceToSquared(tmp.position);
      if (d2 < 16 * 16) {
        const word = et < 1.6 && EMOTE_WORD[w.ek] ? ` · ${EMOTE_WORD[w.ek]}` : '';
        near.push({ x: w.cx, y: (w.s ? 1.1 : 1.45), z: w.cz, name: w.name + word, d2 });
      }
      i++;
    }
    for (const m of [body, head, frame, core]) {
      m.count = i;
      m.instanceMatrix.needsUpdate = true;
    }
    if (body.instanceColor) body.instanceColor.needsUpdate = true;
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
