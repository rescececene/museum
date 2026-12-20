// 공식 영상 — 누를 때만, 보이는 크기(200×200 이상)로. youtube-nocookie 주소.
export function openVideo(container, id) {
  container.innerHTML = '';
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0`;
  f.title = '공식 영상';
  f.allow = 'autoplay; encrypted-media; picture-in-picture';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  container.appendChild(f);
  container.hidden = false;
}

export function closeVideo(container) {
  container.innerHTML = '';
  container.hidden = true;
}
