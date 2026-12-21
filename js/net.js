// 서버 연결 — 끊기면 1 · 2 · 4 · 8 · 16 · 32 · 60초(+흔들림) 뒤 다시, 붙을 때마다 내 자리(hi)부터 알림.
// GIVE_UP 번 이어서 실패하면 화면을 다시 보거나(visibilitychange) 망이 돌아올 때(online)까지 쉼 — 무료 한도 아끼기.
// 'm'(걷기 시작/멈춤)은 250ms 에 한 번까지만, 마지막 것만 보냄.
export const GIVE_UP = 6;

// tries 번째 다시 붙기까지 기다릴 ms. rand(0~1)로 흔들어 여럿이 한꺼번에 몰리지 않게.
export function backoffMs(tries, rand = Math.random()) {
  const base = Math.min(60000, 1000 * 2 ** Math.max(0, tries));
  return Math.min(60000, Math.round(base * (1 + 0.5 * rand)));
}

export function connect({ url, dev, getState, log = null }) {
  const handlers = new Map();
  // 시험용(개발 주소에서만 log 배열을 줌): 보낸 글 기록 {t, k, at}
  const note = (o) => {
    if (!log) return;
    log.push({ t: o.t, k: o.k, at: Math.round(performance.now()) });
    if (log.length > 400) log.shift();
  };
  let ws = null;
  let status = 'connecting';
  let tries = 0;
  let stopped = false;
  let pendingM = null;
  let mTimer = null;
  let lastM = 0;

  const emit = (type, msg) => (handlers.get(type) || []).forEach((cb) => cb(msg));

  function open() {
    if (stopped) return;
    status = 'connecting';
    let sock;
    try {
      sock = new WebSocket(`${url}?d=${dev}`);
    } catch {
      retry();
      return;
    }
    ws = sock;
    sock.onopen = () => {
      if (ws !== sock) return;
      status = 'open';
      tries = 0;
      const hi = { t: 'hi', ...getState() };
      note(hi);
      sock.send(JSON.stringify(hi));
      emit('open');
    };
    sock.onmessage = (e) => {
      if (ws !== sock || typeof e.data !== 'string' || e.data === 'pong') return;
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (m && typeof m.t === 'string') emit(m.t, m);
    };
    sock.onclose = (e) => {
      if (ws !== sock) return;
      status = 'closed';
      emit('close');
      // 4001 = 같은 기기 탭이 셋 넘게 열려 서버가 오래된 것을 닫음 → 다시 붙으면 탭끼리 밀어내니 멈춤
      if (e && e.code === 4001) {
        stopped = true;
        return;
      }
      retry();
    };
    sock.onerror = () => {};
  }

  let resting = false;
  function retry() {
    if (stopped) return;
    if (tries >= GIVE_UP) {
      resting = true; // 화면을 다시 보거나 망이 돌아오면 다시 시도
      return;
    }
    const wait = backoffMs(tries);
    tries++;
    setTimeout(open, wait);
  }
  const wake = () => {
    if (!resting || stopped || document.visibilityState === 'hidden') return;
    resting = false;
    tries = 0;
    open();
  };
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('online', wake);

  function rawSend(obj) {
    if (ws && status === 'open') {
      note(obj);
      ws.send(JSON.stringify(obj));
      return true;
    }
    return false;
  }

  function flushM() {
    mTimer = null;
    if (!pendingM) return;
    lastM = performance.now();
    rawSend(pendingM);
    pendingM = null;
  }

  setInterval(() => {
    if (ws && status === 'open') ws.send('ping');
  }, 25000);

  open();

  return {
    send(obj) {
      if (obj.t !== 'm') {
        // 기다리던 걷기 신호부터 보내야 순서가 맞음(꼭대기 m 다음에 top)
        if (pendingM) {
          clearTimeout(mTimer);
          flushM();
        }
        return rawSend(obj);
      }
      pendingM = obj;
      const wait = 250 - (performance.now() - lastM);
      if (wait <= 0) flushM();
      else if (!mTimer) mTimer = setTimeout(flushM, wait);
      return true;
    },
    on(type, cb) {
      if (!handlers.has(type)) handlers.set(type, []);
      handlers.get(type).push(cb);
    },
    status: () => status,
    drop() {
      // 시험용: 연결만 끊음(다시 붙기는 그대로)
      if (ws) ws.close();
    },
    close() {
      stopped = true;
      if (ws) ws.close();
    },
  };
}
