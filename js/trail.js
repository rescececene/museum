// 길 모양 — 산 둘레를 1.5바퀴 감아 오르는 나선 길. three.js 없이 계산만.
// 1일 = 산 밑 평지(꽃밭), 바닷가(동쪽)를 지나 숲으로 오르고, 마지막 날 = 꼭대기 전망대.
const TURNS = 1.5;
const THETA0 = -0.66 * Math.PI;
const R0 = 100;
const SHRINK = 0.86;
const FLAT_R = 78; // 이보다 바깥은 평지
const TOP_R = 12; // 이보다 안쪽은 꼭대기
const H = 80;
const SEA_X = 95;
const CELL = 10;

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function mountainH(r) {
  return H * smooth(FLAT_R, TOP_R, r);
}

function bumps(x, z) {
  return (
    0.55 * Math.sin(0.093 * x + 0.4) * Math.cos(0.081 * z - 0.7) +
    0.3 * Math.sin(0.21 * x + 0.17 * z) +
    0.18 * Math.cos(0.37 * x - 0.29 * z)
  );
}

export function makeTrail(N) {
  const span = Math.max(1, N - 1);
  const dTheta = 2 * Math.PI * TURNS;
  const sOf = (day) => (Math.min(N, Math.max(1, day)) - 1) / span;

  const at = (s) => {
    const th = THETA0 + dTheta * s;
    const r = R0 * (1 - SHRINK * s);
    return { x: r * Math.cos(th), y: mountainH(r), z: r * Math.sin(th) };
  };

  const pointAt = (day) => at(sOf(day));

  const dirAt = (day) => {
    const s = sOf(day);
    const th = THETA0 + dTheta * s;
    const r = R0 * (1 - SHRINK * s);
    const dr = -R0 * SHRINK;
    const dx = -r * Math.sin(th) * dTheta + Math.cos(th) * dr;
    const dz = r * Math.cos(th) * dTheta + Math.sin(th) * dr;
    const len = Math.hypot(dx, dz) || 1;
    return { x: dx / len, z: dz / len };
  };

  // 하루에 두 점씩 미리 계산 → 길이 · 가까운 길 찾기용
  const PER = 2;
  const count = span * PER + 1;
  const px = new Float64Array(count);
  const py = new Float64Array(count);
  const pz = new Float64Array(count);
  let lengthM = 0;
  for (let i = 0; i < count; i++) {
    const p = at(i / (count - 1));
    px[i] = p.x;
    py[i] = p.y;
    pz[i] = p.z;
    if (i) lengthM += Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1], pz[i] - pz[i - 1]);
  }

  // 10m 칸 격자: 칸마다 그 칸에 걸친 길 조각 번호
  const grid = new Map();
  const key = (cx, cz) => cx * 4096 + cz;
  for (let i = 0; i < count - 1; i++) {
    const x0 = Math.min(px[i], px[i + 1]);
    const x1 = Math.max(px[i], px[i + 1]);
    const z0 = Math.min(pz[i], pz[i + 1]);
    const z1 = Math.max(pz[i], pz[i + 1]);
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) {
      for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) {
        const k = key(cx, cz);
        let list = grid.get(k);
        if (!list) grid.set(k, (list = []));
        list.push(i);
      }
    }
  }

  // 가까운 길까지의 거리와 그 자리의 길 높이(옆 칸까지만 봄 → 약 10m 넘으면 Infinity 일 수 있음)
  function nearest(x, z) {
    const cx = Math.floor(x / CELL);
    const cz = Math.floor(z / CELL);
    let best = Infinity;
    let bestY = 0;
    for (let ix = cx - 1; ix <= cx + 1; ix++) {
      for (let iz = cz - 1; iz <= cz + 1; iz++) {
        const list = grid.get(key(ix, iz));
        if (!list) continue;
        for (const i of list) {
          const ax = px[i];
          const az = pz[i];
          const bx = px[i + 1] - ax;
          const bz = pz[i + 1] - az;
          const l2 = bx * bx + bz * bz;
          let t = l2 > 0 ? ((x - ax) * bx + (z - az) * bz) / l2 : 0;
          t = Math.min(1, Math.max(0, t));
          const qx = ax + bx * t - x;
          const qz = az + bz * t - z;
          const d = qx * qx + qz * qz;
          if (d < best) {
            best = d;
            bestY = py[i] + (py[i + 1] - py[i]) * t;
          }
        }
      }
    }
    return { d: Math.sqrt(best), y: bestY };
  }

  function heightAt(x, z) {
    const r = Math.hypot(x, z);
    let h = mountainH(r) + bumps(x, z) * (0.6 + 1.0 * smooth(FLAT_R, 30, r));
    const n = nearest(x, z);
    if (n.d < 6) {
      const k = smooth(1.6, 6, n.d); // 길 폭 안은 길 높이 그대로(평평한 길바닥)
      h = n.y + (h - n.y) * k;
    }
    // 바다로 천천히 내려감(넓게 → 물가 선이 계단처럼 안 보임). 물가 선은 x ≈ 94.
    const sea = smooth(SEA_X - 9, SEA_X + 15, x);
    return h + (-2.2 - h) * sea;
  }

  return {
    N,
    lengthM,
    pointAt,
    dirAt,
    heightAt,
    pathDist: (x, z) => nearest(x, z).d,
    summit: pointAt(N),
    seaX: SEA_X,
  };
}
