// 부대 뽑기 판(그림 60·61). 숫자는 ISLE.Units.info 에서만. 누르기는 ui.js 의 귀 하나가 _on 을 부름
// UnitsUI.panel({say, draw}) → [군사 판 속]. 켜지지 않았으면 null. 병과 하나를 누르면 그 병과 이야기, 거기서 뽑기(군사 → 병과 → 뽑기, 세 번)
(function () {
  'use strict';
  const ISLE = window.ISLE, WR = { willReadFrequently: true }, U = () => ISLE.Units, S = () => ISLE.S, J = (w, a, b) => ISLE.josa(w, a, b); let pick = null, swap = false;
  const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; for (const x of k.flat(9)) if (x != null && x !== false) e.append(x); return e; }, btn = (c, f, ...k) => { const b = el('button', c, ...k); b.type = 'button'; b._on = f; return b; };
  const icn = (n, z) => { const c = document.createElement('canvas'); c.width = c.height = 16; try { c.getContext('2d', WR).drawImage(ISLE.ART.icon(n, 16), 0, 0, 16, 16); } catch (e) { } c.className = 'upic'; c.style.width = c.style.height = z + 'px'; c.setAttribute('aria-hidden', 'true'); return c; };
  const num = v => v >= 1e5 ? (v / 1e4).toFixed(1).replace('.0', '') + '만' : Math.round(v).toLocaleString('ko-KR'), SAY = { melee: '가까이서 베어요. 싸고 빨라요', guard: '줄지어 막아요. 싸고 빨라요', range: '멀리서 쏴요', fast: '멀리 달려가 쳐요. 비싸요', siege: '성벽과 참호를 부숴요. 가장 비싸요' };
  const cut = new Map();
  function art(k, era, z, act) { // 둘레 빈 곳을 잘라 크게. 우리 나라 색
    const n = S().nations[S().player], name = `unit_${k}_${era}_${act || 'idle'}`, fo = ISLE.Folk && ISLE.Folk.of(S(), n.id), key = name + n.color + (fo && ISLE.Folk.ready() ? 'f' : ''); let c = cut.get(key); if (!c) { let im = ISLE.IMG && ISLE.IMG[name]; if (!im || !im.width) return icn(k, z); try { if (fo) im = ISLE.Folk.unit(im, name, fo); if (ISLE.ART.recolor) im = ISLE.ART.recolor(im, ISLE.COLORS[n.color % 8]) || im; } catch (e) { } const d = document.createElement('canvas'), g = d.getContext('2d', WR); d.width = im.width; d.height = im.height; g.drawImage(im, 0, 0); const p = g.getImageData(0, 0, d.width, d.height).data; let a = 999, b = 999, x1 = 0, y1 = 0; for (let y = 0; y < d.height; y++) for (let x = 0; x < d.width; x++) if (p[(y * d.width + x) * 4 + 3] > 40) { a = Math.min(a, x); x1 = Math.max(x1, x); b = Math.min(b, y); y1 = Math.max(y1, y); } c = document.createElement('canvas'); c.width = Math.max(1, x1 - a + 1); c.height = Math.max(1, y1 - b + 1); c.getContext('2d', WR).drawImage(d, -a, -b); cut.set(key, c); }
    const q = document.createElement('canvas'), s = Math.min(z / c.width, z / c.height); q.width = c.width; q.height = c.height; q.getContext('2d', WR).drawImage(c, 0, 0); q.className = 'upic'; q.style.width = Math.round(c.width * s) + 'px'; q.style.height = Math.round(c.height * s) + 'px'; q.setAttribute('aria-hidden', 'true'); return q;
  }
  const low = () => innerHeight < 720, star = n => n ? el('s', '', '★'.repeat(n)) : null;
  const toggle = (I, o) => { const b = btn('uauto' + (I.auto ? ' on' : ''), () => { o.say(U().auto(S(), !I.auto)); o.draw(); }, icn('auto', 24), el('span', '', I.old ? '알아서' : '빈자리는 알아서 채우기'), el('u')); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(I.auto)); return b; };
  function main(I, o) {
    const z = low() ? 38 : 48, go = k => () => { pick = k; swap = false; o.draw(); }, cells = I.groups.map(g => { const b = btn('ucell', go(g.k), art(g.k, g.era, z), el('b', '', '×' + g.n), star(g.star)); b.dataset.k = g.k; b.setAttribute('aria-label', `${g.name} ${g.n}부대`); return b; });
    const Q = I.queue.length, q0 = I.queue[0]; if (q0) { const i = el('i'), c = btn('ucell uwait', () => { pick = 'queue'; o.draw(); }, art(q0.k, I.era, z), el('b', '', q0.left + '년'), Q > 1 ? el('s', '', '+' + (Q - 1)) : null, i); i.style.width = q0.pct + '%'; c.setAttribute('aria-label', '만드는 중 ' + Q); cells.push(c); } if (I.empty > 0) cells.push(el('div', 'ucell unone', el('small', '', '빈자리'), el('b', '', String(I.empty))));
    return [el('div', 'uhead', icn('army', 32), el('span', '', `우리 부대 ${I.used} / ${I.seats}`, el('small', '', `한 부대에 병사 ${num(I.per)}명`)), el('em', '', `병사 ${num(I.army)}명`)), el('div', 'ucells', cells),
      el('div', 'ucards', I.cards.map(c => { const b = btn('ucard' + (c.ok ? '' : ' uoff'), go(c.k), el('div', 'up', art(c.k, I.era, low() ? 42 : 56)), el('b', '', c.name), c.ok ? el('small', '', `${c.unit} ${num(c.cost)}`) : el('small', 'uno', c.no)); b.dataset.k = c.k; return b; })),
      el('div', I.old ? 'upair' : '', I.old ? btn('k urenew', () => { o.say(U().renew(S())); o.draw(); }, icn('up', 24), el('span', '', `옛 무기 ${I.old}부대`, el('small', '', `새 무기로 · ${I.renew.unit} ${num(I.renew.cost)}`))) : null, toggle(I, o))];
  }
  const head = (t, s, k, back) => el('div', 'uhead', btn('k uback', back, icn('play', 24)), el('span', '', t, el('small', '', s)), k);
  function one(I, o) { // 한 병과: 누구에게 센가, 값, 뽑기
    const c = I.cards.find(c => c.k === pick), g = I.groups.find(g => g.k === pick), era = I.era, row = (i, a, t, v, cls) => el('div', 'urow ' + (cls || ''), icn(i, 24), a, el('span', '', t), el('em', '', v)), nm = k => U().NAME[k], ask = swap && c.ok;
    const order = all => () => { const r = U().order(S(), c.k, { all, swap }); if (r.full) { swap = r; o.draw(); return; } o.say(r); if (r.ok) { pick = null; swap = false; } o.draw(); };
    return [head(c.title, SAY[c.k], el('em', '', `지금 ${c.n}${c.cap != null ? ' / ' + c.cap : ''}`), () => { pick = null; swap = false; o.draw(); }),
      el('div', 'uone', el('div', 'upic1', art(c.k, era, low() ? 76 : 108, 'attack')), el('div', '', c.win === 'wall' ? row('up', icn('shield', 28), '성벽에 세요', '강함', 'ug') : row('up', art(c.win, era, 28), `${nm(c.win)}에 세요`, '강함', 'ug'), row('down', art(c.lose, era, 28), `${nm(c.lose)}에 약해요`, '약함', 'ur'), c.folk ? row('heart', null, '백성에서', num(c.folk) + '명') : null, row('gold', null, '해마다', '돈 ' + num(c.fee)))),
      ask ? el('p', 'uask', swap.msg) : null,
      c.ok ? el('div', 'ugo' + (I.empty > 1 && !ask ? ' utwo' : ''), btn('k go', order(false), ask ? '바꾸기' : `${c.name} 한 부대 뽑기`, el('small', '', `${c.unit} ${num(c.cost)} · ${c.years}년`)), I.empty > 1 && !ask ? btn('k', order(true), '빈자리 모두', el('small', '', `${I.empty}부대까지`)) : null) : el('p', 'uask', c.why),
      g && I.used > 1 && !ask ? btn('k uhome', () => { o.say(U().dismiss(S(), c.k)); o.draw(); }, `${c.name} 한 부대 집으로 보내기`) : null];
  }
  function queue(I, o) { return [head('만드는 중', `한꺼번에 ${I.slots}부대씩. 전쟁 마을이 많으면 빨라요`, null, () => { pick = null; o.draw(); }), el('div', 'uq', I.queue.map(q => el('div', 'urow', art(q.k, I.era, 32), el('span', '', `${q.name} ${q.up ? '새 무기' : q.rep ? '바꾸기' : '새 부대'}`, el('small', '', q.now ? `${q.left}년 남음` : '기다리는 중')), btn('k', () => { o.say(U().cancel(S(), q.i)); o.draw(); }, '그만'))))]; }
  function panel(o) { if (!U() || !U().on() || !S() || S().player < 0) return null; const I = U().info(S()); if (pick === 'queue' && !I.queue.length) pick = null; const l = pick === 'queue' ? queue(I, o) : pick ? one(I, o) : main(I, o); return [el('div', 'ubox' + (pick ? ' usub' : ''), l)]; }
  ISLE.UnitsUI = { panel, art, sub: () => !!pick, reset: () => { pick = null; swap = false; }, debug: { set pick(v) { pick = v; } } };
})();
