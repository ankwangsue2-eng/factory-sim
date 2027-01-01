// 큰 땅: ISLE.Big. 스위치 ISLE.BIGMAP(0이면 지금 섬만 고를 수 있음. 이미 만든 큰 땅은 스위치와 상관없이 열림)
// world.js 가 땅을 만들 때 shape()만 부름. 크기 없는 저장은 모두 지금 섬(96×112)
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}; if (ISLE.BIGMAP == null) ISLE.BIGMAP = 0;
  const SIZES = {
    small: { k: 'small', name: '섬', w: 96, h: 112, start: 5, towns: 62, say: '지금까지 하던 크기예요' },
    big: { k: 'big', name: '큰 대륙', w: 144, h: 168, start: 7, towns: 96, say: '땅이 두 배 넘게 넓어요' },
    earth: { k: 'earth', name: '여러 대륙', w: 160, h: 192, start: 8, towns: 112, say: '바다를 사이에 둔 대륙 다섯이에요' }
  };
  const of = k => SIZES[k] || SIZES.small, NUM = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  // 둥근 덩이들을 돌려줌: blobs [x, y, 반지름, 대륙 번호]. 다른 대륙끼리는 world.js 가 사이를 바다로 가름
  function shape(k, R, W, H, blobs, bites) {
    if (k !== 'earth') { const a = W / 96, b = H / 112, c = Math.sqrt(a * b); for (const q of blobs.concat(bites)) { q[0] *= a; q[1] *= b; q[2] *= c; } return null; }
    blobs.length = bites.length = 0; const sites = [[.27, .2], [.74, .25], [.27, .55], [.75, .59], [.46, .85]], size = [1.14, 1, .96, .86, .74]; if (R.chance(.5)) for (const s of sites) s[0] = 1 - s[0]; if (R.chance(.5)) for (const s of sites) s[1] = 1 - s[1];
    for (let i = 4; i; i--) { const j = R.int(i + 1); [size[i], size[j]] = [size[j], size[i]]; }
    sites.forEach((s, c) => { let x = (s[0] + R.range(-.03, .03)) * W, y = (s[1] + R.range(-.03, .03)) * H, a = R.range(0, 6.283); const r = size[c] * W * .145; blobs.push([x, y, r, c]); const n = 3 + R.int(3); for (let q = 0; q < n; q++) { a += R.range(1, 2.6); const d = r * R.range(.65, 1.1); blobs.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 1.1, r * R.range(.4, .72), c]); } if (R.chance(.6)) { const b = R.range(0, 6.283); for (let q = 0; q < 4; q++) bites.push([x + Math.cos(b) * (r * 1.3 - q * 4), y + Math.sin(b) * (r * 1.3 - q * 4), 8 - q]); } });
    return { desc: '큰 바다가 다섯 대륙을 갈라놓았다' };
  }
  ISLE.Big = { SIZES, of, shape, num: n => NUM[n] || n, on: () => !!ISLE.BIGMAP, list: () => ISLE.BIGMAP ? Object.values(SIZES) : [SIZES.small], dims: s => s && s.w && s.h ? [s.w, s.h] : [96, 112] };
})(typeof window !== 'undefined' ? window : globalThis);
