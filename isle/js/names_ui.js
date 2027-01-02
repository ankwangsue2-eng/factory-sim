// ISLE.NamesUI — 여섯 길 화면 (셈은 names.js). 새 창 없음: [마을] 판 맨 윗줄에서 여는 첫 왕의 물음 창 위쪽에 함께. 이름을 처음 얻은 날과 하나가 된 날은 그 창과 같은 틀(.qs)로 한 번
(function () {
  'use strict'; if (typeof document === 'undefined') return;
  const ISLE = window.ISLE, L = ISLE.LateUI, el = L._el, ic = L._icon, N = () => ISLE.Names, S = () => ISLE.S, J = (w, a, b) => ISLE.josa(w, a, b), on = () => N() && N().on() && S() && S().player >= 0, info = () => on() ? N().info(S()) : null, Y = y => y < 0 ? `기원전 ${-y}년` : `${y}년`;
  const star = (r, z) => el('span', { cls: 'nms' }, Array.from({ length: r.need }, (_, j) => { const c = ic('star', z || 20); c.className = j < r.n ? '' : j === r.n && r.good ? 'h' : 'o'; return c; })), stars = k => { const i = info(), r = i && i.rows.find(r => r.k === k); return r ? star(r) : null; };
  const note = r => el('p', { cls: 'nmn' }, r.got != null ? [el('b', {}, `‘${r.title}’`), ` 이름을 ${Y(r.got)}에 얻었어요.`] : [`${r.name}: ${r.t} ${r.k === 'one' ? '별이 켜져요' : '이 시대 별이 켜져요'}.`, el('br'), r.now]);
  function grid() { // 물음 창 맨 위
    const i = info(); if (!i) return null; let cur = i.near || i.rows[0].k; const box = el('div', { cls: 'nmg' }), nt = el('div'), draw = () => { box.replaceChildren(...i.rows.map(r => el('button', { cls: (r.got != null ? 'dn ' : r.good ? 'on ' : '') + (r.k === cur ? 'pk' : ''), id: 'nm-' + r.k, 'aria-label': `${r.name}의 길, 별 ${r.need}개 가운데 ${r.n}개`, 'aria-pressed': String(r.k === cur), on: () => { cur = r.k; draw(); } }, ic(r.icon, 28), el('b', {}, r.name + (r.got != null ? ' · 이름 얻음' : '')), star(r)))); nt.replaceChildren(note(i.rows.find(r => r.k === cur))); }; draw();
    return [el('h2', {}, '섬은 우리를 무엇으로 기억할까?'), el('p', { cls: 'qs-s' }, i.first ? '첫 이름은 책 제목이 돼요. 더 모을 수 있어요' : '한 길만 별을 다 켜도 이름이 남아요'), box, nt];
  }
  function row(open) { const i = info(); if (!i) return null; const r = i.rows.find(r => r.k === i.near) || i.rows.find(r => r.k === i.first); return el('button', { cls: 'lt-row', id: 'quest-row', on: open }, ic(r.icon, 24), el('span', { css: 'flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis' }, i.first ? `‘${N().P[i.first][2]}’` : `${r.name}의 길이 가까워요`), i.near ? star(r) : ic('star', 20)); }
  function fin() { const l = on() ? N().names(S()) : []; if (!on()) return null; if (!l.length) { const i = info(), r = i && i.rows.slice().sort((a, b) => b.n / b.need - a.n / a.need)[0]; return r && r.n ? el('div', { cls: 'nmf' }, '아직 이름은 없지만', el('b', {}, `‘${J(r.title, '이', '가')} 되려던 나라’`.replace('나라이 ', '나라가 ')), '로 기억해요') : null; } return el('div', { cls: 'nmf', id: 'nmf' }, '섬은 우리를', el('b', {}, `‘${l[0].t}’`), '로 기억해요', l.length > 1 ? el('div', {}, '또 ' + l.slice(1).map(q => N().P[q.k][0]).join(', ') + '의 길도 다 걸었어요') : null); }
  /* 한 번 보이는 장면 둘. ui.js pump 가 할 일이 없을 때 부름 */
  const gap = () => { const c = S().clock; return c && (c.mode === 'gap' || c.hold); }, due = () => on() && !gap() && !L.isOpen() && ((S().flags.names && S().flags.names.show || []).length > 0 || ISLE.OneUI && ISLE.OneUI.due());
  function shell(k, label, kids, done) { const box = el('div', { cls: 'qs px' }, kids), ro = el('div', { cls: 'qs-o', role: 'dialog', 'aria-modal': 'true', 'aria-label': label }, box); L.set({ root: ro, k, done }); (document.getElementById('ui') || document.body).append(ro); }
  function show() {
    if (!due()) return false; const s = S(), one = ISLE.OneUI && ISLE.OneUI.due(), shut = () => L.close(); if (one) { shell('one', '하나가 된 날', ISLE.OneUI.day(shut), () => { s.flags.bond.show.shift(); ISLE.UI.pump(); }); L._snd('win'); return true; }
    const f = s.flags.names, k = f.show[0], p = N().P[k], pic = ISLE.UI.filePic({ pow: 'card_big_win', gold: 'card_fin_gold', know: 'card_hl_school', song: 'card_fin_fame', happy: 'card_hl_feast', one: 'card_big_union' }[k], Math.min(innerWidth - 70, 300)); pic.style.margin = '8px auto';
    shell('name', '이름을 얻은 날', [el('h2', {}, f.first === k ? '첫 이름을 얻었어요' : '이름을 또 얻었어요'), el('p', { cls: 'qs-s' }, `${Y(f.got[k])} · ${p[0]}의 길`), pic, el('div', { cls: 'nmf' }, '섬은 우리를', el('b', {}, `‘${p[2]}’`), '로 기억해요'), el('p', { cls: 'o1c' }, f.first === k ? '온 마을이 사흘 동안 노래했어요. 이야기는 2030년까지 이어져요.' : '역사책에 한 줄이 더 적혔어요.'), el('button', { cls: 'btn blue', id: 'name-ok', on: shut }, '계속하기')], () => { f.show.shift(); ISLE.UI.pump(); }); L._snd('win'); return true;
  }
  ISLE.on('names', e => { if (e.k === 'star' && on() && document.getElementById('four') && !S().over) L.band('star', `${N().P[e.p][0]}의 길에 별이 켜졌어요`, `${e.need}개 가운데 ${e.n}개`, () => ISLE.QuestUI.open()); });
  ISLE.NamesUI = { grid, row, fin, due, show, stars };
})();
