// ISLE.Saves — 섬 여러 칸 + 옛날로 돌아가기(그림 52). 화면은 ui.js 가 그림.
//  지금 섬은 예전 그대로 localStorage(isle_save·isle_ui). 쉬는 섬과 옛날 모습만 IndexedDB 에 둠(한 벌이 글자 70만이라 localStorage 에는 다 안 들어감).
//  head = 작은 쪽지 {id, g 섬, k 종류, name, year, at, pic}, body = 저장 글. 둘은 늘 한 번에 같이 적음 → 반쪽만 남는 일이 없음.
//  k: slot 쉬는 섬 / era 이 시대 처음 / era0 앞 시대 처음 / near 조금 앞 / next 다음에 near 가 될 것
(function () {
  'use strict';
  const ISLE = window.ISLE = window.ISLE || {}, MAX = 3, STEP = 20; let dbp = null, last = {}, work = Promise.resolve();
  const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, idOf = t => { const s = JSON.parse(t); return s.flags?.uiId || 's' + s.seed; }, live = () => { try { const i = JSON.parse(ls('isle_ui')), t = ls('isle_save'); return i && t ? Object.assign({ live: true }, i, { g: i.g || idOf(t) }) : null; } catch (e) { return null; } };
  const open = () => dbp || (dbp = new Promise((ok, no) => { let r; try { r = indexedDB.open('isle', 1); } catch (e) { return no(e); } r.onupgradeneeded = () => { r.result.createObjectStore('head', { keyPath: 'id' }); r.result.createObjectStore('body'); }; r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; ok(r.result); }; r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); }).catch(e => { dbp = null; throw e; }));
  const tx = async (rw, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(['head', 'body'], rw ? 'readwrite' : 'readonly'); let v; t.oncomplete = () => ok(v && 'result' in v ? v.result : v); t.onerror = t.onabort = () => no(t.error || new Error('abort')); v = f(t.objectStore('head'), t.objectStore('body')); }); };
  const heads = () => tx(0, h => h.getAll()), body = id => tx(0, (h, b) => b.get(id)), put = (o, t) => tx(1, (h, b) => { h.put(o); b.put(t, o.id); }), del = ids => tx(1, (h, b) => { ids.forEach(i => { h.delete(i); b.delete(i); }); });
  const line = f => { const p = work.then(f); work = p.catch(() => { }); return p; }; // 차례대로

  /* 작은 지도: 저장 글만 읽고 그림. 게임 상태는 안 건드림 */
  const dec = s => { if (typeof s !== 'string') return s; const a = []; for (const p of String(s).split(',')) { const q = p.split('x'); for (let n = +(q[1] || 1); n--;) a.push(+q[0]); } return a; };
  function pic(text) {
    try {
      const s = typeof text === 'string' ? JSON.parse(text) : text, W = s.w || 96, H = s.h || 112, t = dec(s.terrain), o = dec(s.owner), c = document.createElement('canvas'), x = (c.width = W, c.height = H, c.getContext('2d', { willReadFrequently: true })), col = i => s.nations[i] ? ISLE.COLORS[s.nations[i].color % 8].main : '#6d9a4c';
      x.fillStyle = '#2f7780'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < W * H; i++) { const X = i % W, Y = i / W | 0; if (t[i] < 2) { if ([i - 1, i + 1, i - W, i + W].some(j => t[j] > 1)) { x.fillStyle = '#6fb3ab'; x.fillRect(X, Y, 1, 1); } continue; } const n = o[i]; x.fillStyle = t[i] === 10 ? '#cfe6e4' : n >= 0 ? col(n) : t[i] === 2 ? '#e4cf96' : t[i] === 4 ? '#3f7038' : '#6d9a4c'; x.fillRect(X, Y, 1, 1); if (n >= 0 && (o[i + 1] !== n || o[i + W] !== n)) { x.fillStyle = 'rgba(20,16,24,.45)'; x.fillRect(X, Y, 1, 1); } }
      for (const q of s.cities) if (!q.ruined && q.capital) { x.fillStyle = '#1b1620'; x.fillRect(q.x - 2, q.y - 2, 5, 5); x.fillStyle = q.nation === s.player ? '#ffd75e' : '#fff6dc'; x.fillRect(q.x - 1, q.y - 1, 3, 3); }
      return c.toDataURL();
    } catch (e) { console.warn('작은 지도', e.message); return ''; }
  }

  /* 저장할 때마다 불림. 20년이 지났거나 시대가 바뀌었을 때만 옛날 모습을 남김 */
  function note(text, m) {
    const L = last[m.g]; if (L && L.era === m.era && m.year - L.year < STEP && m.year >= L.year) return; const first = !L; last[m.g] = { era: m.era, year: m.year };
    return line(async () => {
      const A = (await heads()).filter(h => h.g === m.g && h.k !== 'slot'), by = k => A.find(h => h.k === k), mk = k => ({ id: m.g + ':' + k, g: m.g, k, name: m.name, year: m.year, era: m.era, at: Date.now(), pic: P || (P = pic(m.S && m.S === ISLE.S && m.S.year === m.year ? m.S : text)) }); let P = '';
      const move = async (a, k) => { const b = await body(a.id); await put(Object.assign({}, a, { id: m.g + ':' + k, k }), b); }, e = by('era'), n = by('next');
      if (!e || e.era !== m.era) { if (e && e.year < m.year) await move(e, 'era0'); await put(mk('era'), text); }
      if (!n || m.year - n.year >= STEP || n.year > m.year) { if (n && n.year <= m.year) await move(n, 'near'); await put(mk('next'), text); } else if (first) last[m.g].year = n.year; // 껐다 켠 뒤에도 20년을 이어서 셈
    }).catch(e => { delete last[m.g]; console.warn('옛날 모습', e && e.message); });
  }

  /* 칸 목록: 지금 섬이 맨 앞. old = 돌아갈 수 있는 때 둘(먼 것, 가까운 것) */
  async function list() {
    await work; const A = await heads(), v = live(), o = v ? [v] : []; A.filter(h => h.k === 'slot' && !(v && v.g === h.g)).sort((a, b) => b.at - a.at).forEach(h => o.push(Object.assign({}, h)));
    if (v) v.pic = pic(ls('isle_save'));
    for (const s of o) { const q = A.filter(h => h.g === s.g && h.k !== 'slot'), g = k => q.find(h => h.k === k), ok = h => h && (h.ahead || s.year - h.year >= 2), near = ok(g('near')) ? g('near') : ok(g('next')) ? g('next') : null, far = [g('era'), g('era0')].find(h => ok(h) && !h.ahead && (!near || near.ahead || near.year - h.year >= STEP)); s.old = [far, near].filter(Boolean).sort((a, b) => a.year - b.year); }
    return o;
  }
  /* 지금 섬을 쉬는 칸에 옮겨 적음(지금 섬도 그대로 둠). 다 적힌 뒤에만 끝남 */
  const park = () => line(async () => { const v = live(); if (!v) return false; const t = ls('isle_save'); await put({ id: v.g + ':slot', g: v.g, k: 'slot', name: v.name, year: v.year, at: v.at || Date.now(), pic: pic(t) }, t); return true; });
  const lay = (t, h) => { const a = ls('isle_save'), b = ls('isle_ui'); try { localStorage.setItem('isle_save', t); localStorage.setItem('isle_ui', JSON.stringify({ name: h.name, year: h.year, at: Date.now(), g: h.g })); } catch (e) { try { a && localStorage.setItem('isle_save', a); b && localStorage.setItem('isle_ui', b); } catch (x) { } throw e; } delete last[h.g]; };
  /* 쉬는 섬 꺼내기: 지금 섬을 먼저 안전하게 적은 다음에만 바꿈 */
  async function wake(g) { const v = live(); if (v && v.g === g) return; if (v) await park(); return line(async () => { const h = (await heads()).find(h => h.id === g + ':slot'), t = h && await body(h.id); if (!t) throw new Error('없는 섬'); lay(t, h); }); }
  /* 옛날로: 떠나온 지금 모습을 near 에 남겨 다시 돌아올 수 있음 */
  const back = id => line(async () => {
    const A = await heads(), h = A.find(h => h.id === id), t = h && await body(id), v = live(); if (!t || !v || v.g !== h.g) throw new Error('없는 때'); const now = ls('isle_save');
    await put({ id: v.g + ':near', g: v.g, k: 'near', name: v.name, year: v.year, at: Date.now(), ahead: v.year > h.year, pic: pic(now) }, now); lay(t, h); await del(A.filter(q => q.g === h.g && q.k !== 'near' && q.k !== 'slot' && q.year > h.year).map(q => q.id));
  });
  const remove = g => line(async () => { await del((await heads()).filter(h => h.g === g).map(h => h.id)); delete last[g]; });
  /* 지금 저장이 망가졌을 때: 옛날 모습 가운데 가장 늦은 것을 꺼냄 */
  const rescue = g => line(async () => { const l = (await heads()).filter(h => h.g === g).sort((a, b) => b.year - a.year); for (const h of l) { const t = await body(h.id); if (t) { lay(t, h); return true; } } return false; });
  const count = async () => { const v = live(), A = (await heads()).filter(h => h.k === 'slot' && !(v && v.g === h.g)).map(h => h.g); return v ? [v.g, ...A] : A; }; // 섬 이름표만, 가벼움
  ISLE.Saves = { count, MAX, STEP, ready: () => open().then(() => true, () => false), list, note, park, wake, back, remove, rescue, pic, live, done: () => work };
})();
