// 소리 — 전부 그 자리에서 만들어 냄(파일 없음): 잔잔한 박물관 배경음악(부드러운 화음이 천천히 바뀌고, 가끔 맑은 음 하나)
// + 넓은 공간의 울림 + 아주 옅은 실내 공기 + 조용한 발소리 + 정원의 잔잔한 바람(천천히 불었다 잦아듦)과 아주 가끔 맑은 풍경 소리. 음은 music.js 가 고름.
// 누른 뒤에만 켜지고(브라우저 규칙), 작게 시작함. 켜고 끔은 이 기기에 기억. ?mute=1 이면 main 이 아예 켜지 않음.
import { PROGRESSION, midiHz, pickNote, mood } from './music.js';

export function createSound() {
  let ctx = null;
  let master = null;
  let padBus = null;
  let padFilter = null;
  let bellBus = null;
  let ready = false;
  let on = localStorage.getItem('walk.sound') !== '0';
  let scene = { space: 'garden', walking: false, garden: 0 };
  let windGain = null;
  let stepBuf = null;
  let chordI = 0;

  function noiseBuffer(brown, sec = 2) {
    const len = Math.floor(ctx.sampleRate * sec);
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

  // 넓은 홀의 울림(잔향): 점점 작아지는 잡음으로 만든 울림 응답
  function reverbNode(sec = 3.6) {
    const len = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
    }
    const cv = ctx.createConvolver();
    cv.buffer = b;
    return cv;
  }

  // 화음 하나: 음마다 사인 + 살짝 어긋난 세모파, 천천히 커졌다 천천히 사라짐(다음 화음과 겹침)
  function chord(i, sec) {
    const t = ctx.currentTime;
    const notes = PROGRESSION[i % PROGRESSION.length];
    for (const n of notes) {
      for (const [type, cents, vol] of [['sine', 0, 0.022], ['triangle', 5, 0.009]]) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = midiHz(n);
        o.detune.value = cents;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 3.2);
        g.gain.setValueAtTime(vol, t + sec);
        g.gain.exponentialRampToValueAtTime(0.0001, t + sec + 4.5);
        o.connect(g).connect(padFilter);
        o.start(t);
        o.stop(t + sec + 4.6);
      }
    }
  }

  // 맑은 음 하나(오르골 · 종 같은): 바로 울리고 천천히 사라짐
  function bell(n) {
    const t = ctx.currentTime;
    const f = midiHz(n);
    for (const [mul, vol, dec] of [[1, 0.05, 3.2], [2.01, 0.012, 1.6], [3.0, 0.004, 0.9]]) {
      const o = ctx.createOscillator();
      o.frequency.value = f * mul;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
      o.connect(g).connect(bellBus);
      o.start(t);
      o.stop(t + dec + 0.05);
    }
  }

  // 조용한 실내 발소리
  function step() {
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = stepBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 300 + Math.random() * 90;
    f.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    src.connect(f).connect(g).connect(master);
    src.start(t);
    src.stop(t + 0.12);
  }

  function schedule() {
    const alive = () => on && ctx.state === 'running';
    const nextChord = () => {
      const m = mood(scene.space);
      if (alive()) {
        padFilter.frequency.setTargetAtTime(m.bright, ctx.currentTime, 2);
        chord(chordI, m.chordSec);
        chordI = (chordI + 1) % PROGRESSION.length;
      }
      setTimeout(nextChord, m.chordSec * 1000);
    };
    const nextBell = () => {
      const m = mood(scene.space);
      if (alive()) bell(pickNote((chordI + PROGRESSION.length - 1) % PROGRESSION.length));
      setTimeout(nextBell, (m.noteGap[0] + Math.random() * (m.noteGap[1] - m.noteGap[0])) * 1000);
    };
    const nextStep = () => {
      if (alive() && scene.walking) step();
      setTimeout(nextStep, 430);
    };
    // 풍경 소리: 정원에서만, 아주 가끔(7~16초에 한 번쯤) 바람에 흔들린 듯 한두 번
    const nextChime = () => {
      if (alive() && scene.garden > 0.5 && Math.random() < 0.7) {
        chime();
        if (Math.random() < 0.45) setTimeout(() => alive() && chime(0.6), 260 + Math.random() * 420);
      }
      setTimeout(nextChime, 7000 + Math.random() * 9000);
    };
    nextChord();
    setTimeout(nextBell, 2500);
    nextStep();
    setTimeout(nextChime, 5000);
  }

  // 잔잔한 바람: 낮은 잡음을 부드럽게 깎고, 아주 느리게 불었다 잦아듦(돌풍 없이)
  function windBed() {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(true, 5);
    src.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 520;
    band.Q.value = 0.6;
    const swell = ctx.createGain();
    swell.gain.value = 0.65;
    const lfo = ctx.createOscillator(); // 세기: 약 11초에 한 번 숨
    lfo.frequency.value = 0.09;
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 0.35;
    lfo.connect(lfoAmt).connect(swell.gain);
    const lfo2 = ctx.createOscillator(); // 결: 바람 소리 높이가 천천히 흔들림
    lfo2.frequency.value = 0.045;
    const lfo2Amt = ctx.createGain();
    lfo2Amt.gain.value = 220;
    lfo2.connect(lfo2Amt).connect(band.frequency);
    windGain = ctx.createGain();
    windGain.gain.value = 0;
    src.connect(band).connect(swell).connect(windGain).connect(master);
    src.start();
    lfo.start();
    lfo2.start();
  }

  // 풍경(처마 끝 작은 종) 한 번: 맑은 음 + 어긋난 배음, 바로 울리고 천천히 사라짐(아주 작게)
  function chime(k = 1) {
    const t = ctx.currentTime;
    const notes = [84, 86, 88, 91, 93, 96]; // F 장조 쪽 높은 음
    const f = midiHz(notes[Math.floor(Math.random() * notes.length)]);
    for (const [mul, vol, dec] of [[1, 0.011, 3.6], [2.76, 0.004, 2.2], [5.4, 0.0018, 1.1]]) {
      const o = ctx.createOscillator();
      o.frequency.value = f * mul;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * k * Math.max(0.3, scene.garden), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
      o.connect(g).connect(bellBus);
      o.start(t);
      o.stop(t + dec + 0.05);
    }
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
    const rev = reverbNode();
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    rev.connect(wet).connect(master);
    // 화음: 부드럽게 깎은 소리 → 바로 + 울림
    padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 1400;
    padBus = ctx.createGain();
    padBus.gain.value = 1;
    padFilter.connect(padBus);
    padBus.connect(master);
    padBus.connect(rev);
    // 맑은 음: 울림을 더 많이
    bellBus = ctx.createGain();
    bellBus.gain.value = 0.8;
    bellBus.connect(master);
    const bellWet = ctx.createGain();
    bellWet.gain.value = 1.2;
    bellBus.connect(bellWet).connect(rev);
    // 아주 옅은 실내 공기(넓은 방의 '웅' 소리)
    const air = ctx.createBufferSource();
    air.buffer = noiseBuffer(true, 3);
    air.loop = true;
    const airF = ctx.createBiquadFilter();
    airF.type = 'lowpass';
    airF.frequency.value = 240;
    const airG = ctx.createGain();
    airG.gain.value = 0.035;
    air.connect(airF).connect(airG).connect(master);
    air.start();
    stepBuf = noiseBuffer(false, 0.3);
    windBed();
    ready = true;
    setOn(on);
    schedule();
  }

  function setOn(v) {
    on = v;
    localStorage.setItem('walk.sound', v ? '1' : '0');
    if (!ready) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(v ? 0.28 : 0, t, 0.6);
    if (v && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  return {
    enable,
    setOn,
    isOn: () => on,
    // space: 지금 공간(빠르기 · 밝기가 조금 다름), walking: 발소리, garden: 0~1 정원 바람 · 풍경(정원 밖은 0)
    setScene(s) {
      scene = { ...scene, ...s };
      if (ready && windGain) windGain.gain.setTargetAtTime(0.045 * (scene.garden || 0), ctx.currentTime, 1.5);
    },
    // 시험용: 'none'(만든 적 없음) · 'running' · 'suspended' …
    state: () => (ctx ? ctx.state : 'none'),
    // 화면이 다시 보이거나 누를 때: 켜 둔 소리가 멈춰 있으면 다시(아이폰 'interrupted') · 숨기면 쉼
    wake() {
      if (ready && on && ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    sleep() {
      if (ready && ctx.state === 'running') ctx.suspend().catch(() => {});
    },
    duck(v) {
      if (!ready) return;
      master.gain.setTargetAtTime(on ? (v ? 0.06 : 0.28) : 0, ctx.currentTime, 0.4);
    },
  };
}
