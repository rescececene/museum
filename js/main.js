// 시작 파일 — 세계를 만들고 그림을 돌림. (화면 흐름은 5단계에서 붙임)
import { makeTrail } from './trail.js';
import { dayAt } from './days.js';
import { createWorld } from './world.js';
import { createWalkers } from './walkers.js';
import { createValley } from './valley.js';

let C;
try {
  C = await import('./content.js');
} catch {
  C = await import('./content.stub.js');
}

const q = new URLSearchParams(location.search);
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const dev = local && q.get('dev') === '1';
const N = Math.max(2, dayAt(Date.now()));
const trail = makeTrail(N);
const isMobile = matchMedia('(pointer: coarse)').matches || window.innerWidth < 700;
const stops = C.SCENES.map((s) => s.day).filter((d) => d > 1 && d < N);

const world = await createWorld({ canvas: document.getElementById('scene'), trail, eras: C.ERAS, scenes: C.SCENES, isMobile });
const walkers = createWalkers(world.scene, trail, document.getElementById('labels'));
const valley = createValley(world.scene, trail, world.renderer.getPixelRatio());

let day = 1;
if (dev && q.get('shot')) {
  day = Math.min(N, Math.max(1, Number(q.get('shot'))));
  world.setPhase('walk');
}
if (dev && q.get('summit') === '1') {
  day = N;
  world.setPhase('summit');
}
if (dev && q.get('total')) valley.setTotal(Number(q.get('total')));
if (dev && q.get('others')) {
  const k = Number(q.get('others'));
  for (let i = 0; i < k; i++) {
    walkers.set('t' + i, { name: `시험 손님 ${i + 1}`, col: i % 8, day0: Math.max(1, day - 1 - i * 1.5), t0: 0, w: 0, sp: 4 });
  }
}

let frames = 0;
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  world.setPlayer(day, false, dt);
  walkers.update(Date.now(), world.camera, stops, N, dt, world.night());
  valley.update(dt, world.night());
  world.render(dt);
  frames++;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if (dev) {
  window.__walk = {
    ready: () => frames > 8,
    info: () => world.info(),
    eras: () => C.ERAS,
    N: () => N,
  };
}
