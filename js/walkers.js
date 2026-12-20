// 같이 걷는 다른 리마인 — 한 번에 그림(InstancedMesh), 가까운 6명만 이름표
import * as THREE from 'three';
import { avatarParts, COLORS, LANTERN } from './avatar.js';
import { posAt } from './walkmodel.js';
import { dotTexture } from './gfx.js';

const CAP = 64;

function laneOf(wid) {
  let h = 2166136261;
  for (const ch of String(wid)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (((h >>> 0) % 1000) / 1000 - 0.5) * 1.1; // 길 폭 안에서 -0.55 ~ 0.55m
}

export function createWalkers(scene, trail, labelsEl) {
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
  const glowMat = new THREE.PointsMaterial({ color: '#ffcf8a', map: dotTexture(64), size: 0.9, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending });
  const glow = new THREE.Points(glowGeo, glowMat);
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

  const list = new Map(); // wid → {name, col, day0, t0, w, sp, lane, ph}
  const tmp = new THREE.Object3D();
  const c = new THREE.Color();
  const lp = new THREE.Vector3();
  const sp = new THREE.Vector3();

  function update(nowSrv, camera, stops, top, dt, night = 0) {
    let i = 0;
    const near = [];
    for (const [, w] of list) {
      if (i >= CAP) break;
      const day = posAt(w, nowSrv, stops, top);
      const moving = Math.abs(day - posAt(w, nowSrv - 120, stops, top)) > 1e-4;
      const p = trail.pointAt(day);
      const dir = trail.dirAt(day);
      const x = p.x - dir.z * w.lane;
      const z = p.z + dir.x * w.lane;
      if (moving) w.ph += dt * 7.5;
      tmp.position.set(x, p.y + 0.05 + (moving ? 0.045 * Math.abs(Math.sin(w.ph)) : 0), z);
      tmp.rotation.set(0, Math.atan2(dir.x, dir.z), moving ? 0.05 * Math.sin(w.ph) : 0);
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
      if (d2 < 25 * 25) near.push({ x, y: p.y + 1.45, z, name: w.name, d2 });
      i++;
    }
    for (const m of [body, head, frame, core]) {
      m.count = i;
      m.instanceMatrix.needsUpdate = true;
    }
    if (body.instanceColor) body.instanceColor.needsUpdate = true;
    glowGeo.setDrawRange(0, i);
    glowGeo.getAttribute('position').needsUpdate = true;
    glowMat.opacity = 0.2 + 0.5 * night;

    near.sort((a, b) => a.d2 - b.d2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    tags.forEach((el, k) => {
      const n = near[k];
      if (!n) {
        el.style.display = 'none';
        return;
      }
      sp.set(n.x, n.y, n.z).project(camera);
      if (sp.z > 1 || Math.abs(sp.x) > 1.1 || Math.abs(sp.y) > 1.1) {
        el.style.display = 'none';
        return;
      }
      el.style.display = 'block';
      if (el.textContent !== n.name) el.textContent = n.name;
      el.style.transform = `translate(${((sp.x + 1) / 2) * W}px, ${((1 - sp.y) / 2) * H}px) translate(-50%, -100%)`;
      el.style.opacity = String(Math.max(0.35, 1 - Math.sqrt(n.d2) / 25));
    });
  }

  return {
    set(wid, info) {
      const old = list.get(wid);
      list.set(wid, { ...(old || {}), ...info, lane: old ? old.lane : laneOf(wid), ph: old ? old.ph : Math.random() * 6 });
    },
    remove(wid) {
      list.delete(wid);
    },
    clear() {
      list.clear();
    },
    count: () => list.size,
    days: (nowSrv, stops, top) => [...list.values()].map((w) => posAt(w, nowSrv, stops, top)),
    update,
  };
}
