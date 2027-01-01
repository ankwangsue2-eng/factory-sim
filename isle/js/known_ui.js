// 구름 화면: "?"를 누르면 나오는 밑 판(소문 한 줄 + 사람 보내기)과 한 줄 소식. 규칙은 known.js, 창은 manage_ui.js 의 것
(function () {
  'use strict';
  if (typeof document === 'undefined') return; const ISLE = window.ISLE, P = ISLE.People, MU = ISLE.ManageUI; if (!P.unmet || !MU) return; const { shell, el, ic, close, done } = MU, num = v => ISLE.World.num(Math.round(v));
  function tap(id) { const S = ISLE.S; if (ISLE.FOG !== true || P.met(S, S.player, id)) return false; const q = P.unmet(S).find(q => q.id === id); if (!q) return false; const z = q.go, e = shell('모르는 땅'); e.classList.add('claim'); const sh = document.querySelector('#mshade'); if (sh) sh.style.background = 'none';
    e.append(el('div', { cls: 'ch' }, ic('spy', 48), el('h2', {}, '아직 모르는 땅', el('small', {}, q.hint)), el('button', { cls: 'btn pale', id: 'mclose', on: () => close() }, '닫기')), el('div', { cls: 'cl' + (z.ok ? '' : ' b') }, ic('wait', 24), el('span', {}, el('small', {}, z.ok ? '사람을 보내면' : '지금은 못 보내요'), z.ok ? `${z.years}년쯤 뒤에 누가 사는지 알아요` : z.why)),
      el('div', { cls: 'qb' }, el('button', { cls: 'btn green', id: 'kngo', disabled: z.ok ? null : '', on: () => { const r = P.go(ISLE.S, id); close(); if (r.ok) done(); ISLE.QolUI.say(r.msg, [], 4000); } }, '사람 보내기', el('small', {}, z.free ? '첫 번은 그냥 가요' : `${z.unit} ${num(z.cost)}`)))); return true; }
  ISLE.on('known-say', e => ISLE.QolUI && ISLE.QolUI.tell && ISLE.QolUI.tell(e.t)); ISLE.KnownUI = { tap };
})();
