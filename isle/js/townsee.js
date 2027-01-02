// ISLE.TownSee — 돈 들여 지은 것을 마을 둘레에 보이게: 큰 공사(works.js) + 시장·배움집(c.specials). map.js 가 list(c, 마을 시대)를 그리고, 누르면 open(마을, 번호)
// 지은 시대가 아니라 지금 마을 시대의 모습. 저장에 더하는 것: c.spy={건물: 지은 해}(world.js raise). 상태·난수 안 바꿈
(function () {
  'use strict';
  const ISLE = window.ISLE, S = () => ISLE.S, IM = n => ISLE.IMG && ISLE.IMG[n];
  const B = { market: { n: e => e > 4 ? '큰 시장' : '시장', t: '물건을 사고팔아 나라 벌이가 늘어요', p: e => `wks_market_${e}_day` }, univ: { n: e => e > 2 ? '대학' : '배움집', t: '학자가 모여 새것을 더 빨리 배워요', p: e => `wks_school_${e}_day` } };
  const on = () => ISLE.TOWNSEE !== false; // 스위치. false 면 시장·배움집은 안 그리고 큰 공사만
  // [{id 자리 이름, pic, k 크기, y 바닥 여백, w 큰 공사 번호 | b 건물 이름}]
  function list(c, era) { const l = ISLE.WORKS === true && ISLE.Works ? (c.drm || []).map((q, i) => ({ id: 'drm' + q.e + q.i, pic: ISLE.Works.pic(q.e, q.i, q.p, era), k: .62, y: 8, w: i })) : []; if (on()) for (const b of c.specials || []) if (B[b] && IM(B[b].p(era))) l.push({ id: 'see_' + b, pic: B[b].p(era), k: .55, y: 4, b }); return l; }
  function open(cid, i) { const c = S() && S().cities[cid], U = ISLE.ManageUI, e = c ? c.era == null ? (S().nations[c.nation] || {}).era || 0 : c.era : 0, q = c && list(c, e)[i]; if (!q || !U) return false; if (q.w != null) return ISLE.WorksUI.card(cid, q.w); const d = B[q.b], y = (c.spy || {})[q.b], el = (t, k, ...z) => { const o = document.createElement(t); if (k) o.className = k; o.append(...z); return o; }, box = U.shell(d.n(e)); box.classList.add('wkcard'); box.append(el('div', 'wkbox', el('div', 'wknow', el('div', 'wkp', ISLE.MinesUI.pic(q.pic, 96)), el('div', '', el('b', '', d.n(e)), el('small', '', c.name + (y != null ? ` · ${ISLE.yearText(y)}에 지음` : '')), el('small', '', d.t))))); return true; }
  ISLE.TownSee = { list, open };
})();
