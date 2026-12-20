// 결과 그림 1000×1250 — 위 900 = 전망대 화면, 아래 350 = 글(모든 글씨 34px 이상, 갤에서 휴대폰으로 읽히게)
export async function makeShareImage(view, { n, day, dateText }) {
  await Promise.all([
    document.fonts.load('700 58px "Gowun Batang"'),
    document.fonts.load('500 34px "Pretendard"'),
  ]).catch(() => {});
  const W = 1000;
  const H = 1250;
  const TOP = 900;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#121a33';
  g.fillRect(0, 0, W, H);
  if (view && view.width && view.height) {
    const s = Math.max(W / view.width, TOP / view.height);
    const dw = view.width * s;
    const dh = view.height * s;
    g.save();
    g.beginPath();
    g.rect(0, 0, W, TOP);
    g.clip();
    g.drawImage(view, (W - dw) / 2, (TOP - dh) / 2, dw, dh);
    g.restore();
  }
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#f4e8d2';
  g.font = '700 58px "Gowun Batang", serif';
  g.fillText('1000일 전망대에', 64, TOP + 96);
  g.fillText(n ? `${n.toLocaleString('ko-KR')}번째로 올랐어요` : '올랐어요', 64, TOP + 170);
  g.font = '500 34px "Pretendard", sans-serif';
  g.fillStyle = 'rgba(244,232,210,0.85)';
  g.fillText(`${dateText} · 데뷔 ${day.toLocaleString('ko-KR')}일`, 64, TOP + 236);
  g.fillStyle = 'rgba(244,232,210,0.62)';
  g.fillText('리센느 1000일 산책 · rescececene.github.io/walk', 64, TOP + 298);
  return new Promise((res) => c.toBlob((b) => res(b), 'image/png'));
}
