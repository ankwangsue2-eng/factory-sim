// 그림 받는 차례(pack.sh 가 __M__ 그림 자리표, __F__ 첫 화면, __P__ 놀이에 들어가기 전, __S__ 그 뒤 쉬는 틈 을 채워 manifest.js 로 만듦)
// 카드 그림(card-시대-번호)은 쓸 때 받음: ISLE.IMG.card_… 를 읽으면 그때 그 조각을 청하고, 올 때까지는 undefined. imgLate = 지금 청해 둔 것이 다 오면 끝나는 약속
(function () {
  const I = window.ISLE = window.ISLE || {}, M = __M__, F = __F__, P = __P__, S = __S__; I.IMG = I.IMG || {}; I.IMG_LIST = Object.keys(M);
  const by = {}, got = {}, run = new Set(), Q = new Map(); for (const n in M) (by[M[n][0]] = by[M[n][0]] || []).push(n); const army = k => k.startsWith('army-'), late = k => !F.includes(k) && !P.includes(k) && !army(k);
  const cut = (i, m) => { const c = document.createElement('canvas'); c.width = m[3]; c.height = m[4]; c.getContext('2d', { willReadFrequently: true }).drawImage(i, -m[1], -m[2]); return c; };
  const def = (n, get) => Object.defineProperty(I.IMG, n, { configurable: true, enumerable: true, get, set: v => Object.defineProperty(I.IMG, n, { configurable: true, enumerable: true, writable: true, value: v }) });
  function need(k) { // 한 조각 받기. 못 받으면 false 이고 다음에 다시 청할 수 있음
    if (got[k]) return got[k]; const p = got[k] = new Promise(ok => { const i = new Image(); i.onload = () => { for (const n of by[k]) { const m = M[n]; if (late(k)) def(n, () => { let c = Q.get(n); if (c) Q.delete(n); else c = cut(i, m); Q.set(n, c); if (Q.size > 8) Q.delete(Q.keys().next().value); return c; }); else I.IMG[n] = cut(i, m); } ok(true); }; i.onerror = () => { delete got[k]; ok(false); }; i.src = 'assets/' + k + '.png'; });
    run.add(p); p.then(() => run.delete(p)); return p; }
  for (const k in by) if (late(k) || army(k)) for (const n of by[k]) def(n, () => { need(k); });
  Object.defineProperty(I, 'imgLate', { get: () => Promise.all([...run]) });
  const script = (u, n) => new Promise(ok => { const s = document.createElement('script'); s.src = u; s.onload = () => ok(true); s.onerror = () => { s.remove(); ok(false); }; document.head.append(s); });
  const line = async l => { for (const k of l) await need(k); }; let play = null, more = false; I.playOk = false;
  // 놀이에 들어가기 전에 꼭 있어야 하는 것: 이야기 글(more.js)과 얼굴·병사. 글을 못 받으면 false, 다시 부르면 다시 받음
  I.loadPlay = () => play = play || Promise.all([more || script('js/more.js').then(v => more = v), ...F.map(need), ...P.map(need)]).then(r => { if (!r[0]) { play = null; return false; } I.playOk = true; setTimeout(() => line(S), 300); return true; });
  // 첫 화면은 그림 한 장(assets/look/first.png)이라 단추 그림만 기다리고 바로 뜸. 지도 그림은 첫 화면을 보는 동안 받음
  const T = F.filter(k => k === 'ico' || k === 'btn'); I.loadImages = () => Promise.all(T.map(need)).then(() => { setTimeout(() => I.loadPlay(), 400); });
  // 병사 그림은 시대마다 한 조각: 지금 시대와 앞뒤를 미리, 싸움이 열리면 나온 시대를 바로. 새로 받은 것이 있으면 true
  const have = new Set(); I.armyArt = l => { const q = [...new Set(l)].map(e => 'army-' + e).filter(k => by[k] && !have.has(k)); return Promise.all(q.map(k => need(k).then(ok => { if (ok) have.add(k); return ok; }))).then(r => r.some(Boolean)); };
  let eras = Promise.resolve(); const asked = new Set(); I.eraCards = e => { I.armyArt([e]).then(() => I.armyArt([e - 1, e + 1])); for (const c of e === 3 ? ['g', 'c'] : ['abccdde'[e]]) { if (!c || asked.has(c)) continue; asked.add(c); eras = eras.then(() => line(Object.keys(by).filter(k => k.startsWith('card-' + c + '-')))); } };
})();
