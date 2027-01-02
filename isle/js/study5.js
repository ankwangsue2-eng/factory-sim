/* study5.js — 새 메뉴의 배움 화면(소장클로드, 2027-01-03 새벽). 나무 그림 대신: 지금 배우는 것 그림 한 장, 다음에 배울 것 셋, 배운 것 그림 모음.
   셈은 World.studyList·setStudy 그대로. 그림은 card_te<배움>(art_sojang 묶음). civui.js tree()가 부름. 끄기: ISLE.STUDY5 = false */
(function () {
  if (typeof document === 'undefined') return; const I = window.ISLE; if (I.STUDY5 == null) I.STUDY5 = true;
  const S = () => I.S, W = () => I.World, safe = f => { try { return f(); } catch (e) { return null; } }, num = n => Math.round(n).toLocaleString('ko-KR');
  const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; for (const x of k.flat()) if (x != null && x !== '') e.append(x); return e; }, B = (c, f, ...k) => { const b = el('button', c, ...k); b.type = 'button'; b.addEventListener('click', f); return b; };
  const has = k => I.Menu5 && I.Menu5.hasArt('te' + k), pic = (k, c) => has(k) ? I.Menu5.art('te' + k, c) : el('span', c + ' no');
  let box = null, sure = '', sp = 0;
  const gain = id => { const g = safe(() => I.Nums.get('tech', id)); return g && g.rows && g.rows.length ? g.rows.slice(0, 2).map(x => String(x.text).replace(/\s*\([^)]*\)/g, '')).join(' · ') : ''; };
  function close() { if (!box) return; box.remove(); box = null; sure = ''; if (sp) I.UI.setSpeed(sp); sp = 0; }
  function draw() {
    const L = safe(() => W().studyList(S()), []) || [], now = L.find(t => t.now), can = L.filter(t => t.can && !t.have && !t.now).sort((a, b) => a.y - b.y).slice(0, 3), got = L.filter(t => t.have).reverse(), top = box.firstChild ? box.firstChild.scrollTop : 0;
    const b = el('div', 'sb5'); b.append(el('div', 'sh5', el('b', '', '배움'), B('sx5', close, '✕')));
    if (now) { const g = gain(now.id), bar = el('i'); bar.style.width = now.pct + '%'; b.append(pic(now.id, 'sp5'), el('h1', '', `${I.josa(now.name, '을', '를')} 배우고 있어요`), g ? el('p', '', '배우면 ' + g) : '', el('div', 'sr5', bar), el('small', 'sc5', now.pct + '%')); }
    if (can.length) { b.append(el('h2', '', now ? '다른 것을 먼저 배울까요?' : '무엇을 배울까요?')); for (const t of can) { const z = sure === t.id && safe(() => W().setStudy(S(), t.id, true)); b.append(B('sl5' + (z ? ' on' : ''), () => { const q = safe(() => W().setStudy(S(), t.id, true)); if (q && q.ok && q.a - q.b > 4 && sure !== t.id) { sure = t.id; return draw(); } const r = safe(() => W().setStudy(S(), t.id)) || {}; sure = ''; if (r.ok && I.UI.save) I.UI.save(); draw(); box.firstChild.scrollTop = 0; }, pic(t.id, 'st5'), el('span', '', el('b', '', t.name), el('small', '', z ? `배우던 것이 ${z.a}%에서 ${z.b}%로 줄어요. 한 번 더 눌러요` : gain(t.id) || t.say)))); } }
    if (got.length) b.append(el('h2', '', `배운 것 ${got.length}가지`), el('div', 'sg55', got.map(t => el('figure', '', pic(t.id, 'st5'), el('figcaption', '', t.name)))));
    box.replaceChildren(b); b.scrollTop = top;
  }
  function open() { if (!S() || S().player < 0) return; close(); if (I.Menu5) I.Menu5.sub(null); safe(() => I.UI.debug && I.ManageUI && I.ManageUI.close && I.ManageUI.close()); sp = I.UI.state().speed; if (sp) I.UI.setSpeed(0); box = el('div'); box.id = 'sw5'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '배움'); box.addEventListener('pointerdown', e => e.stopPropagation()); document.body.append(box); draw(); }
  // 세상이 크게 바뀐 배움은 그 자리에서 그림 한 장
  const BIG = { write: '이제 기억을 남길 수 있어요', iron: '단단한 연장과 무기가 생겨요', compass: '먼바다로 나갈 수 있어요', press: '책이 집집마다 퍼져요', steam: '물과 불로 기계가 움직여요', elec: '밤이 낮처럼 밝아져요', plane: '하늘길이 열려요', sat: '하늘에서 섬을 내려다봐요', net: '온 세상이 이어져요' };
  I.on('tech', e => { const s = S(); if (I.MENU5 !== true || !I.STUDY5 || !s || e.nation !== s.player || !BIG[e.id] || !has(e.id) || s.clock.mode === 'gap' || s.clock.hold || I.UI.state().mode !== 'game') return; const go = n => { if (document.querySelector('#modal,#mo5,#eos,.ld-s,.ld-f')) return n && setTimeout(() => go(n - 1), 3000); I.Menu5.moment({ t: `${I.josa(W().techName(e.id), '을', '를')} 배웠어요`, d: BIG[e.id], art: 'te' + e.id }); }; setTimeout(() => go(5), 900); });
  I.Study5 = { open, close, isOpen: () => !!box };
})();
