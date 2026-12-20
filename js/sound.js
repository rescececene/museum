// 소리 — 전부 그 자리에서 만들어 냄(파일 없음): 바람 · 비 갠 뒤 나뭇잎 물방울 · 풀벌레 · 발소리 · 바닷가 파도.
// 누른 뒤에만 켜지고(브라우저 규칙), 작게 시작함. 켜고 끔은 이 기기에 기억.
export function createSound() {
  let ctx = null;
  let master = null;
  let ready = false;
  let on = localStorage.getItem('walk.sound') !== '0';
  let scene = { look: 'floral', night: 0, walking: false };
  const layers = {};
  let stepBuf = null;

  function noiseBuffer(brown) {
    const len = ctx.sampleRate * 2;
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      } else d[i] = w;
    }
    return b;
  }

  function loopNoise(freq) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(true);
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(f).connect(g).connect(master);
    src.start();
    return g;
  }

  function apply() {
    if (!ready) return;
    const t = ctx.currentTime;
    layers.wind.gain.setTargetAtTime(0.16 + 0.1 * (1 - scene.night), t, 0.6);
    layers.sea.gain.setTargetAtTime(scene.look === 'sea' ? 0.5 : 0, t, 1.2);
  }

  function drip() {
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f0 = 900 + Math.random() * 900;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.45, t + 0.05);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.04 + Math.random() * 0.05, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.1);
  }

  function chirp() {
    const t0 = ctx.currentTime;
    const n = 3 + Math.floor(Math.random() * 3);
    const f = 4200 + Math.random() * 700;
    const vol = 0.01 + 0.03 * scene.night;
    for (let i = 0; i < n; i++) {
      const t = t0 + i * 0.07;
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.05);
    }
  }

  function step() {
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = stepBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 240 + Math.random() * 90;
    f.Q.value = 1.1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    src.connect(f).connect(g).connect(master);
    src.start(t);
    src.stop(t + 0.14);
  }

  function schedule() {
    const loop = (fn, min, spread, when) => {
      const tick = () => {
        if (on && ctx.state === 'running' && when()) fn();
        setTimeout(tick, min + Math.random() * spread);
      };
      tick();
    };
    loop(drip, 160, 900, () => Math.random() < (scene.look === 'rain' ? 1 : 0.3));
    loop(chirp, 600, 1800, () => scene.night > 0.15 || scene.look === 'floral');
    loop(step, 420, 0, () => scene.walking);
  }

  async function enable() {
    if (ready) {
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    layers.wind = loopNoise(420);
    layers.sea = loopNoise(700);
    stepBuf = noiseBuffer(false);
    ready = true;
    setOn(on);
    apply();
    schedule();
  }

  function setOn(v) {
    on = v;
    localStorage.setItem('walk.sound', v ? '1' : '0');
    if (!ready) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(v ? 0.25 : 0, t, 0.35);
    if (v && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  return {
    enable,
    setOn,
    isOn: () => on,
    setScene(s) {
      const before = scene;
      scene = { ...scene, ...s };
      if (before.look !== scene.look || Math.abs(before.night - scene.night) > 0.05) apply();
    },
    duck(v) {
      if (!ready) return;
      master.gain.setTargetAtTime(on ? (v ? 0.06 : 0.25) : 0, ctx.currentTime, 0.4);
    },
  };
}
