// 서버 주소와 개발용 값(개발용 값은 이 컴퓨터 주소에서만)
const q = new URLSearchParams(location.search);
export const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
export const DEV = LOCAL && q.get('dev') === '1';
const PROD_WS = 'wss://rescene-walk.get943.workers.dev/ws';
export const WS_URL = DEV && q.get('srv') ? q.get('srv') : PROD_WS;
export const STATS_URL = WS_URL.replace(/^ws/, 'http').replace(/\/ws$/, '/stats');
export const FAST = DEV && q.get('fast') ? Math.max(1, Number(q.get('fast')) || 1) : 1;
export const AUTO = DEV && q.get('auto') === '1';
export const Q = q;
