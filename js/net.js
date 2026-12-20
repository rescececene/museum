// 서버 연결 — 끊기면 1 · 2 · 4 · 8 · 15초 뒤 다시, 붙을 때마다 내 자리(hi)부터 알림.
// 'm'(걷기 시작/멈춤)은 250ms 에 한 번까지만, 마지막 것만 보냄.
export function connect({ url, dev, getState }) {
  const handlers = new Map();
  const backoff = [1, 2, 4, 8, 15];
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
      sock.send(JSON.stringify({ t: 'hi', ...getState() }));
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

  function retry() {
    if (stopped) return;
    const wait = backoff[Math.min(tries, backoff.length - 1)] * 1000;
    tries++;
    setTimeout(open, wait);
  }

  function rawSend(obj) {
    if (ws && status === 'open') {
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
