// 잔잔한 박물관 배경음악의 음 고르기(소리 없이 계산만) — sound.js 가 이 음으로 소리를 만듦.
// F장조 쪽의 부드러운 화음을 천천히 돌고, 가끔 화음 안의 맑은 음(옥타브 위)이 하나씩 울림.

export const midiHz = (m) => 440 * 2 ** ((m - 69) / 12);

// Fmaj9 → Dm9 → B♭maj7 → C6sus → Am7 → B♭maj9 → Gm9 → Csus4 (MIDI, 가운데 C = 60)
export const PROGRESSION = [
  [53, 60, 64, 67, 69], // F  C  E  G  A
  [50, 57, 60, 64, 65], // D  A  C  E  F
  [46, 58, 62, 65, 69], // B♭ B♭ D  F  A
  [48, 55, 60, 65, 67], // C  G  C  F  G
  [45, 55, 60, 64, 67], // A  G  C  E  G
  [46, 57, 60, 62, 65], // B♭ A  C  D  F
  [55, 58, 62, 65, 69], // G  B♭ D  F  A
  [48, 55, 60, 65, 70], // C  G  C  F  B♭
];
// F 장조 펜타토닉(F G A C D) — 어느 화음 위에서도 부딪히지 않는 음
export const SCALE = [5, 7, 9, 0, 2];

/** i 번째 화음 위에서 울릴 맑은 음 하나(MIDI 69~93): 화음 음이나 펜타토닉에서 고름 */
export function pickNote(i, rand = Math.random) {
  const ch = PROGRESSION[((i % PROGRESSION.length) + PROGRESSION.length) % PROGRESSION.length];
  const pool = rand() < 0.6 ? ch.map((n) => n % 12) : SCALE;
  const pc = pool[Math.floor(rand() * pool.length) % pool.length];
  const oct = rand() < 0.65 ? 72 : 84; // 다섯째 · 여섯째 옥타브
  let n = oct + pc;
  while (n < 69) n += 12;
  while (n > 93) n -= 12;
  return n;
}

// 공간마다 분위기: 화음 길이(초) · 맑은 음 사이(초 범위) · 밝기(필터) — 모두 느리고 작게
export const MOODS = {
  garden: { chordSec: 9, noteGap: [2.4, 4.8], bright: 1500 }, // 밝고 고요함(물소리와 같이)
  story: { chordSec: 10, noteGap: [2.6, 5.0], bright: 1200 }, // 어둡고 깊음
  wall: { chordSec: 8, noteGap: [1.8, 3.4], bright: 1900 }, // 빛남
  room1000: { chordSec: 11, noteGap: [3.0, 6.0], bright: 1000 }, // 별 천장: 더 느리고 어둡게
  lounge: { chordSec: 7, noteGap: [1.2, 2.6], bright: 2300 }, // 안원잘부관: 따뜻하고 살짝 경쾌한 스튜디오(그래도 은은하게)
};
MOODS.studio = MOODS.lounge; // 배치의 분위기 이름(mood: 'studio')으로 불러도 같게
export const mood = (space) => MOODS[space] || MOODS.garden;
