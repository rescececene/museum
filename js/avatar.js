// 걷는 사람 — 둥근 몸 · 머리 · 손에 든 작은 등불. 얼굴 없이 단순하게.
import * as THREE from 'three';
import { merge, paint } from './gfx.js';

export const COLORS = ['#e9a5b8', '#a9c7e8', '#f2d58a', '#b8dfc0', '#c9b5e6', '#f3b38f', '#9fd3d1', '#e8e1d4'];
export const LANTERN = new THREE.Vector3(0.3, 0.56, 0.1); // 몸 기준 등불 자리

// 여러 사람을 한 번에 그릴 때도 같은 모양을 씀
export function avatarParts() {
  const body = new THREE.CapsuleGeometry(0.2, 0.42, 3, 10);
  body.translate(0, 0.42, 0);
  const head = new THREE.SphereGeometry(0.19, 14, 10);
  head.translate(0, 0.98, 0);
  const frame = merge([
    paint(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 6).translate(LANTERN.x, LANTERN.y, LANTERN.z), '#3b2c22'),
    paint(new THREE.TorusGeometry(0.05, 0.008, 4, 8, Math.PI).translate(LANTERN.x, LANTERN.y + 0.1, LANTERN.z), '#3b2c22'),
    paint(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 3).rotateZ(0.9).translate(0.2, 0.66, 0.06), '#5a4a3a'),
  ]);
  const core = new THREE.SphereGeometry(0.06, 8, 6);
  core.translate(LANTERN.x, LANTERN.y, LANTERN.z);
  return { body, head, frame, core };
}

export function createAvatar(col = 0) {
  const p = avatarParts();
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color: COLORS[col % COLORS.length] });
  const body = new THREE.Mesh(p.body, bodyMat);
  const head = new THREE.Mesh(p.head, new THREE.MeshLambertMaterial({ color: '#f7ece0' }));
  const lantern = new THREE.Group();
  lantern.add(new THREE.Mesh(p.frame, new THREE.MeshLambertMaterial({ vertexColors: true })));
  const coreMat = new THREE.MeshBasicMaterial({ color: '#ffd38a' });
  lantern.add(new THREE.Mesh(p.core, coreMat));
  const inner = new THREE.Group(); // 흔들리는 부분
  inner.add(body, head, lantern);
  g.add(inner);
  g.userData.step = (phase, walking) => {
    const k = walking ? 1 : 0;
    inner.position.y = 0.045 * Math.abs(Math.sin(phase)) * k;
    inner.rotation.z = 0.05 * Math.sin(phase) * k;
    lantern.rotation.x = 0.12 * Math.sin(phase * 0.5 + 0.6) * k;
  };
  g.userData.setColor = (c) => bodyMat.color.set(COLORS[c % COLORS.length]);
  return g;
}
