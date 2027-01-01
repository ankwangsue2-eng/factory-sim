/* ISLE.Under — 밑 창 하나(화면기준.md). 놀이 중에 저절로 나오는 창과 고르는 창은 모두 이것을 씀. 위에는 늘 지도가 보임(높이 절반까지)
  Under.open({
    icon:'peace' 또는 pic: 그림 마디,  title:'제목 한 줄',  text:'두 줄까지',
    facts:[{t:'돈 +40', good:true}],           얻는 것 초록, 잃는 것 빨강(good:false), 그냥 알림(good 없음)
    picks:[{id, t:'이름', s:'작은 줄', pic:마디 또는 ()=>마디, icon, facts:[…], off:'못 고르는 까닭', group:'갈래', danger:true}],  몇 개든 됨. 있는 대로 다 나옴
    random:true,                                첫 칸에 [랜덤] [직접 고르기]. 고를 것이 많은 창(땅, 포로)에만. 답이 둘셋뿐인 물음(화해, 싸움)에는 안 씀
    (칸이 넷까지고 그림이 없으면 누르는 대로 바로 됨. danger:true 인 칸만 아래에 빨간 단추로 한 번 더 물음.
     칸이 많거나 그림 칸이면 누르고 → 얻는 것을 보고 → 아래 초록 단추)
    body: 마디,                                 제목과 고를 것 사이에 넣을 그림·숫자(되도록 비움)
    go:'이걸로 하기' 또는 (고른 것)=>글,        on(id, 고른 것) 이 끝나면 저절로 닫힘. {t, facts, title} 를 돌려주면 같은 자리에 결과 한 장
    close: 함수 | true | false,                 오른쪽 위 X. false = 꼭 골라야 함
    at: 마을 번호,                              위 지도가 그 마을을 비춤
    done: 함수 })                               다 끝나고(결과까지) 닫힌 뒤
  Under.close()  Under.isOpen()   열려 있으면 시간이 멈춤(ui.js busy). 한 번에 하나, 또 열면 차례를 기다림 */
(function () {
  'use strict';
  if (typeof document === 'undefined') return; const ISLE = window.ISLE = window.ISLE || {}; let V = null; const line = [];
  const el = (t, a, ...k) => { const e = document.createElement(t); for (const n in a || {}) n === 'on' ? e.addEventListener('click', a.on) : a[n] != null && a[n] !== false && (n === 'cls' ? e.className = a[n] : e.setAttribute(n, a[n])); if (t === 'button') e.type = 'button'; k.flat(3).forEach(x => x != null && x !== false && e.append(x)); return e; };
  const ic = (n, z) => { const c = document.createElement('canvas'), im = ISLE.IMG && ISLE.IMG['ico_' + n], w = im ? 32 : 16; c.width = c.height = w; try { c.getContext('2d', { willReadFrequently: true }).drawImage(im || ISLE.ART.icon(n, 16), 0, 0, w, w); } catch (e) { } c.style.cssText = `width:${z}px;height:${z}px`; c.className = 'uic'; c.setAttribute('aria-hidden', 'true'); return c; };
  const snd = k => { try { ISLE.Sound && ISLE.Sound.play(k); } catch (e) { } }, node = p => { try { return typeof p === 'function' ? p() : p; } catch (e) { console.error('밑 창 그림', e); return null; } }, map = (f, ...a) => { try { ISLE.MapView && ISLE.MapView[f] && ISLE.MapView[f](...a); } catch (e) { } };
  const facts = l => l && l.length ? el('p', { cls: 'uf' }, l.map(f => el('span', { cls: f.good === true ? 'g' : f.good === false ? 'b' : '' }, f.t))) : null;
  function shell() { const e = el('section', { id: 'under', cls: 'px', role: 'dialog', 'aria-modal': 'true' }), s = el('div', { id: 'undershade' }); (document.getElementById('ui') || document.body).append(s, e); document.body.classList.add('under'); return { e, s }; }
  function open(o) { if (V) { line.push(o); return; } ISLE.UI && ISLE.UI.calm && ISLE.UI.calm(); V = Object.assign(shell(), { o, step: o.random && (o.picks || []).length > 1 ? 'ask' : 'pick', sel: null, grp: null, t0: performance.now() }); snd(o.sound || 'card'); draw(); requestAnimationFrame(look); }
  function look() { if (!V) return; const m = document.getElementById('map'), R = m && m.getBoundingClientRect(), T = document.getElementById('top'); if (R) map('pad', Math.max(0, (T ? T.getBoundingClientRect().bottom : 56) - R.top), Math.max(0, R.bottom - V.e.getBoundingClientRect().top)); /* 지도 판 안에서 가려진 만큼(위, 아래) */ const c = V.o.at != null && ISLE.S.cities.find(q => q.id === V.o.at); if (c) map('focus', c.x, c.y); else if (ISLE.S.player >= 0) map('fit', ISLE.S.player); /* 비출 마을이 없으면 우리 나라가 창 위에 다 보이게 */ }
  function close(fin) { if (!V) return; const o = V.o; V.e.remove(); V.s.remove(); V = null; document.body.classList.remove('under'); map('pad', null); if (fin !== false && o.done) try { o.done(); } catch (e) { console.error('밑 창', e); } if (!V && line.length) open(line.shift()); }
  function choose(p) { if (!V || performance.now() - V.t0 < 250) return; /* 막 올라온 창을 잘못 누르는 일 막기 */ let r; const o = V.o; snd('flip'); try { r = o.on && o.on(p ? p.id : null, p); } catch (e) { console.error('밑 창 고르기', e); } if (!V || V.o !== o) return; if (r && (r.t || r.facts)) { V.step = 'end'; V.res = r; V.t0 = performance.now(); draw(); requestAnimationFrame(look); } else close(); }
  function draw() {
    const o = V.o, all = o.picks || [], X = o.close ? el('button', { cls: 'btn pale', id: 'ux', 'aria-label': '닫기', on: () => { snd('tap'); const f = o.close; close(false); if (typeof f === 'function') f(); } }, ic('close', 24)) : null, r = V.res, end = V.step === 'end', T = end ? Object.assign({}, { icon: o.icon, pic: o.pic, title: o.title }, r, { text: r.t }) : o, y = V.e.querySelector('.ucs') ? V.e.querySelector('.ucs').scrollTop : 0;
    const head = el('div', { cls: 'uh' }, el('div', { cls: 'up' }, T.pic ? node(T.pic) : ic(T.icon || 'star', 48)), el('div', { cls: 'ut' }, el('h2', {}, T.title), T.text ? el('p', {}, T.text) : null, facts(T.facts)), end ? null : X); let body = [];
    if (end) body = [el('div', { cls: 'ub' }, el('button', { cls: 'btn green', id: 'ugo', on: () => close() }, '계속'))];
    else if (V.step === 'ask') body = [el('div', { cls: 'ub u2' }, el('button', { cls: 'btn pale', id: 'urand', on: () => { const l = all.filter(p => !p.off); if (l.length) choose(l[Math.random() * l.length | 0]); } }, '랜덤'), el('button', { cls: 'btn green', id: 'uself', on: () => { snd('tap'); V.step = 'pick'; V.t0 = 0; draw(); requestAnimationFrame(look); } }, '직접 고르기'))];
    else if (!all.length) body = [el('div', { cls: 'ub' }, el('button', { cls: 'btn green go', id: 'ugo', on: () => choose(null) }, typeof o.go === 'string' ? o.go : '알겠어요'))];
    else {
      const G = [...new Set(all.map(p => p.group).filter(Boolean))], many = G.length > 1 && all.length > 8; if (many && !V.grp) V.grp = G[0]; const l = many ? all.filter(p => p.group === V.grp) : all, pics = l.some(p => p.pic), few = !pics && l.length < 5, s = all.find(p => p.id === V.sel);
      const cell = p => el('button', { id: p.dom, cls: 'uc' + (p.danger ? ' danger' : ''), 'data-id': p.id, 'aria-pressed': String(V.sel === p.id), 'aria-disabled': p.off ? 'true' : null, on: () => { if (p.off) return ISLE.UI.toast(p.off); snd('tap'); if (few && !o.random && !p.danger) return choose(p); V.sel = V.sel === p.id ? null : p.id; draw(); } }, p.pic ? el('span', { cls: 'ucp' }, node(p.pic)) : p.icon ? ic(p.icon, 32) : null, el('span', { cls: 'uct' }, el('b', {}, p.t), p.s || p.off ? el('small', {}, p.off || p.s) : null, few ? facts(p.facts) : null));
      body = [many ? el('div', { cls: 'ug' }, G.map(g => el('button', { 'aria-pressed': String(V.grp === g), on: () => { V.grp = g; draw(); } }, g, el('small', {}, all.filter(p => p.group === g).length + '개')))) : null, el('div', { cls: 'ucs' + (few ? ' few' : pics ? ' pics' : '') }, l.map(cell)), s && !few ? facts(s.facts) : null,
        few && !o.random && !s ? null : el('div', { cls: 'ub' }, few && !o.random ? el('button', { cls: 'btn pale', id: 'uback', on: () => { snd('tap'); V.sel = null; draw(); } }, '그만') : o.random ? el('button', { cls: 'btn pale', id: 'uback', on: () => { snd('tap'); V.step = 'ask'; V.sel = null; draw(); requestAnimationFrame(look); } }, '뒤로') : null, el('button', { cls: 'btn ' + (s && s.danger ? 'red' : 'green'), id: 'ugo', disabled: s ? null : '', on: () => s && choose(s) }, s ? typeof o.go === 'function' ? o.go(s) : o.go || s.t : '골라 주세요'))]; }
    if (o.body && !end) body.unshift(el('div', { cls: 'ux2' }, node(o.body))); V.e.setAttribute('aria-label', T.title); V.e.className = 'px' + (end ? ' end' : ''); V.e.replaceChildren(head, ...body.filter(Boolean)); const c = V.e.querySelector('.ucs'); if (c) { c.scrollTop = y; c.classList.toggle('more', c.scrollHeight > c.clientHeight + 4); }
  }
  addEventListener('resize', () => V && requestAnimationFrame(look));
  ISLE.Under = { open, close, isOpen: () => !!V, wipe() { line.length = 0; if (V) close(false); }, el, icon: ic, debug: { get v() { return V; } } };
})();
