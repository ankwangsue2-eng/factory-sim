// ISLE.QuestUI — 이 섬의 물음(그림 59)과 왕들의 탁자(그림 58). 셈은 ISLE.Quest. 새 메뉴 없음: 역사책 첫 장·우리 방패 판·외교 판의 한 줄과 띠에서 열림
(function () {
  'use strict';
  const ISLE = window.ISLE, L = ISLE.LateUI, el = L._el, icon = L._icon, face = L._face, say = L._say, snd = L._snd, S = () => ISLE.S, Qs = () => ISLE.Quest, num = n => Math.round(n).toLocaleString('ko-KR'), Y = y => y < 0 ? `기원전 ${-y}년` : `${y}년`, EN = () => ISLE.Paths && ISLE.Paths.ENAME || ['원시', '고대', '중세', '화약', '산업', '대전', '현대'];
  const ok = () => S() && S().player >= 0 && !S().over;
  function shell(k, label, kids) { L.close(); const box = el('div', { cls: 'qs px' }, kids), ro = el('div', { cls: 'qs-o', role: 'dialog', 'aria-modal': 'true', 'aria-label': label }, box); ro.addEventListener('click', e => { if (e.target === ro) L.close(); }); const host = document.getElementById('ui') || document.body, v = { root: ro, k }; L.set(v); host.append(ro); return box; }
  const shut = () => el('button', { cls: 'btn pale', id: 'qs-x', on: () => L.close() }, '닫기');
  function row() { if (!ok()) return null; if (!S().flags.quest) Qs().look(S(), 1); const q = Qs().info(S()); if (!q) return null; const nm = ISLE.NamesUI && ISLE.NamesUI.row(open); if (nm) return nm; const w = q.work; return el('button', { cls: 'lt-row', id: 'quest-row', on: open }, icon('book', 24), el('span', { css: 'flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis' }, q.ask), el('em', {}, w ? `${w.n}/10칸` : `${q.got}조각`)); }
  function rows(q) {
    return q.rows.map(r => el(r.got ? 'button' : 'div', { cls: 'qs-r' + (r.got ? '' : r.now ? ' now' : ' wait'), on: r.got ? () => show1(q, r.e) : null }, icon(r.got || r.now ? r.icon : 'wait', 32), el('span', {}, (r.now ? '지금: ' : '') + r.t, el('small', {}, EN()[r.e] + (r.got && r.y != null ? ` · ${Y(r.y)}` : r.now ? ' · 하면 바로 차요' : ''))), r.got || r.now ? icon(r.got ? 'star' : 'wait', 24) : null));
  }
  function work(q) {
    const w = q.work; if (!w) return [el('div', { cls: 'qs-r wait' }, icon('wait', 32), el('span', {}, '마지막 큰일: ' + q.workName, el('small', {}, EN()[6])))]; const pu = w.push, pc = p => Math.round((p.v - 1) * 100);
    return [el('div', { cls: 'qs-r' + (w.done ? '' : ' now') }, el('span', {}, q.workName, el('small', {}, w.done ? '열 칸이 다 찼어요. 2030년에 답이 나와요.' : `한 칸에 ${Math.round(w.per)}년 · 지금 칸 ${Math.round(w.f * 100)}%`), el('div', { cls: 'qs-c' }, Array.from({ length: 10 }, (_, i) => el('i', {}, i < w.n ? el('u', { css: 'right:0' }) : i === w.n && w.f > 0 ? el('u', { css: `width:${w.f * 100}%` }) : null))))),
      w.done ? null : el('div', { cls: 'qs-w' }, w.parts.map(p => [el('span', {}, p.t), el('b', { cls: p.v < 1 ? 'r' : 'g' }, `${pc(p) > 0 ? '+' : '−'}${Math.abs(pc(p))}%`)])),
      pu ? el('button', { cls: 'btn green', id: 'qs-push', disabled: !pu.ok, on: () => { const r = Qs().push(S()); say(r.msg); snd(r.ok ? 'good' : 'bad'); open(); } }, el('span', {}, '돈 보태기', el('small', {}, pu.ok ? `한 칸의 ${Math.round(pu.add * 100)}% · 돈 −${num(pu.cost)}` : pu.why))) : null];
  }
  /* 물음 그림: 지금 시대 그림 한 장. 채운 조각을 누르면 그 시대 그림으로(그림은 까닭화면이 이음) */
  const pic = (q, e) => { const n = `card_ask${q.k}${e}`; return ISLE.UI.filePic && ISLE.IMG_LIST && ISLE.IMG_LIST.includes(n) ? ISLE.UI.filePic(n, Math.min(innerWidth - 60, 360)) : null; };
  const show1 = (q, e) => { const o = document.querySelector('.qs .fpic'), n = pic(q, e); if (o && n) { o.replaceWith(n); n.closest('.qs').scrollTop = 0; } };
  function open() {
    if (!ok()) return; const q = Qs().info(S()); if (!q) return; const w = q.work, old = document.querySelector('.qs'), top = old ? old.scrollTop : 0; const note = w ? null : el('div', { cls: 'qs-n' }, icon('book', 32), el('span', {}, `채운 조각마다 마지막 큰일이 한 칸 먼저 차 있어요. 지금까지 ${q.got}칸.`));
    const nm = ISLE.NamesUI && ISLE.NamesUI.grid(); const b = shell('quest', q.ask, [nm, el('h2', { cls: nm ? 'nmq' : null }, nm ? `첫 왕의 물음: ${q.ask}` : q.ask), el('p', { cls: 'qs-s' }, '첫 왕이 물었고, 2030년에 답이 나와요'), pic(q, w && w.done ? 'full' : Math.max(0, Math.min(6, S().nations[S().player].era))), w ? work(q) : null, rows(q), w ? null : work(q), note, shut()]); b.scrollTop = top;
  }

  /* ───────── 왕들의 탁자 ───────── */
  function tableRow() { if (!ok()) return null; const t = Qs().table(S()); if (!t || (t.k && !t.can)) return null; return el('button', { cls: 'lt-row', id: 'table-row', on: table }, icon('crown', 24), el('span', { css: 'flex:1;text-align:left' }, t.k ? '왕들의 탁자를 다시 열 수 있어요' : '이웃들이 마주 앉자고 해요'), el('em', {}, '보기')); }
  function table() {
    if (!ok()) return; const s = S(), t = Qs().table(s); if (!t) return; const me = s.nations[s.player], near = s.nations.filter(n => n.alive && n.id !== me.id && !ISLE.People.apart(s, me.id, n.id)).sort((a, b) => b.land - a.land).slice(0, 2), man = i => s.people.find(p => p.id === s.nations[i].ruler) || {}, z = Math.min(96, Math.floor((Math.min(innerWidth, 440) - 90) / 3));
    const far = near.length ? [] : s.cities.filter(c => c.nation === me.id && !c.ruined && !c.capital).slice(-2), who = [[me.id, '우리']].concat(near.map(n => [n.id, n.name]));
    const go = k => () => { const r = Qs().pickTable(s, k); say(r.msg); snd(r.ok ? 'win' : 'bad'); if (r.ok) { L.close(); ISLE.emit('table-done', { k }); document.getElementById('table-row')?.remove(); } }, card = (k, ic, a, b, g) => el('button', { cls: 'qs-r' + (t.k === k ? ' on' : ''), id: 'tb-' + k, disabled: !t.can, on: go(k) }, icon(ic, 32), el('span', {}, a, el('small', { cls: g ? 'g' : '' }, b)));
    shell('table', '왕들의 탁자', [el('h2', {}, `섬 땅의 ${t.share}%가 우리 땅이에요`), el('p', { cls: 'qs-s' }, near.length ? '이웃들이 마주 앉자고 해요' : '먼 마을 사람들이 마주 앉자고 해요'), el('div', { cls: 'qs-f' }, who.map(([i, n]) => el('div', {}, face(i, z), man(i).name || '', el('br'), n)), far.map(c => el('div', {}, icon('city', Math.min(64, z)), c.name, el('br'), '마을 대표'))),
      card('lead', 'crown', '섬 모임을 이끈다', `마지막 큰일이 ${t.lead}% 빨라져요 · 이웃 사이 +${t.like}`, 1), card('towns', 'flag', '먼 마을에 맡긴다', `부패가 ${t.rot}% 천천히 늘어요 · 돈 −${t.tax}%`), card('same', 'shield', '지금처럼 간다', '아무것도 안 바뀌어요'), el('div', { cls: 'qs-n' }, icon('star', 32), el('span', {}, '무엇을 골라도 땅과 군사는 안 줄어요. 50년 뒤에 다시 고를 수 있어요.')), shut()]);
  }
  ISLE.on('quest', e => {
    if (!e || typeof document === 'undefined' || !ok() || !document.getElementById('four')) return; const q = Qs().info(S()); if (e.k === 'ask') L.band('book', e.t, '첫 왕이 물었어요', open); else if (e.k === 'piece') L.band('star', '물음의 한 조각이 찼어요', e.t, open); else if (e.k === 'far') L.band('ship', '더 먼 섬 셋이 보여요', '[≡] 바다 건너에서 배를 보내요'); else if (e.k === 'table') L.band('crown', '이웃들이 마주 앉자고 해요', `섬 땅의 ${Math.round(Qs().share(S()))}%가 우리 땅이에요`, table); else if (e.k === 'cell' && q && q.work) L.band('book', e.n > 9 ? '마지막 큰일이 다 됐어요' : `마지막 큰일 ${e.n}칸`, q.ask, open);
  });
  ISLE.QuestUI = { row, open, tableRow, table };
})();
