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
    if (got.length) b.append(el('h2', '', `배운 것 ${got.length}가지`), el('div', 'sg55', got.map(t => { const f = el('figure', '', pic(t.id, 'st5'), el('figcaption', '', t.name)); f.addEventListener('click', () => I.UI.toast(`${t.name}: ${t.say || '배웠어요'}`)); return f; })));
    box.replaceChildren(b); b.scrollTop = top;
  }
  function open() { if (!S() || S().player < 0) return; close(); if (I.Menu5) I.Menu5.sub(null); safe(() => I.UI.debug && I.ManageUI && I.ManageUI.close && I.ManageUI.close()); sp = I.UI.state().speed; if (sp) I.UI.setSpeed(0); box = el('div'); box.id = 'sw5'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '배움'); box.addEventListener('pointerdown', e => e.stopPropagation()); document.body.append(box); draw(); }
  // 세상이 크게 바뀐 배움은 그 자리에서 그림 한 장
  const BIG = { write: '이제 기억을 남길 수 있어요', iron: '단단한 연장과 무기가 생겨요', compass: '먼바다로 나갈 수 있어요', press: '책이 집집마다 퍼져요', steam: '물과 불로 기계가 움직여요', elec: '밤이 낮처럼 밝아져요', plane: '하늘길이 열려요', sat: '하늘에서 섬을 내려다봐요', net: '온 세상이 이어져요' };
  I.on('tech', e => { const s = S(); if (I.MENU5 !== true || !I.STUDY5 || !s || e.nation !== s.player || !BIG[e.id] || !has(e.id) || s.clock.mode === 'gap' || s.clock.hold || I.UI.state().mode !== 'game') return; const go = n => { if (document.querySelector('#modal,#mo5,#eos,.ld-s,.ld-f')) return n && setTimeout(() => go(n - 1), 3000); I.Menu5.moment({ t: `${I.josa(W().techName(e.id), '을', '를')} 배웠어요`, d: BIG[e.id], art: 'te' + e.id }); }; setTimeout(() => go(5), 900); });
  // ── 문화: 고를 것이 있으면 맨 위에, 아래는 우리 문화 그림 모음. 누르면 자라 온 길 ──
  const GOOD = { eat: '식량', craft: '돈', learn: '배움', brave: '군사', play: '행복', heart: '이웃', day: '행복' };
  function culture() {
    const C = I.Culture, U = I.CultureUI; if (!S() || S().player < 0 || !C || !U || !U.choose) return false; close(); if (I.Menu5) I.Menu5.sub(null); const l = safe(() => C.mine()) || [], o = safe(() => C.offer()), f = safe(() => C.info()) || {}; safe(() => I.UI.debug.close()); sp = I.UI.state().speed; if (sp) I.UI.setSpeed(0);
    const b = el('div', 'sb5', el('div', 'sh5', el('b', '', '문화'), B('sx5', close, '✕'))); if (o) b.append(B('sb55', () => { close(); U.choose(); }, el('b', '', '새 문화를 골라요'), el('small', '', '셋 가운데 하나예요'))); else b.append(el('p', 'tp5', f.next == null ? '때가 되면 새 문화를 골라요' : `${Math.max(1, Math.ceil(f.next))}년 뒤에 새 문화를 골라요`));
    if (l.length) b.append(el('h2', '', `우리 문화 ${l.length}가지`), el('div', 'cg5', l.map(m => { const F = m.day ? null : safe(() => C.force(m.line, true)), cv = I.Menu5.art(m.art, 'st5'); return B('', () => { if (m.day) return; close(); U.road(m.line); }, cv, el('b', '', m.name), el('small', F && F[0] && F[0].good === false ? 'm' : '', F && F[0] ? F[0].text : m.day ? '잔칫날' : GOOD[m.branch] || '')); })));
    else b.append(el('p', 'tp5', '아직 우리 문화가 없어요. 하나 고르면 먼 훗날까지 자라요'));
    box = el('div', '', b); box.id = 'sw5'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '문화'); box.addEventListener('pointerdown', e => e.stopPropagation()); document.body.append(box); return true;
  }
  // ── 길잡이: 지금 가는 길 하나와 할 일 하나, 아래는 여섯 길 ──
  const RA = { pow: 'mdwin', gold: 'mdcart', know: 'teprint', song: 'mdfeast', happy: 'mdpeace', one: 'mdpeace' };
  function guide() {
    const N = I.Names, n = S() && S().nations[S().player]; if (!n || n.camp || !N || !N.on()) return false; const f = safe(() => N.info(S())); if (!f || !f.rows) return false; close(); safe(() => I.UI.debug.close()); sp = I.UI.state().speed; if (sp) I.UI.setSpeed(0);
    const a = f.near && f.rows.find(r => r.k === f.near), t = a && I.Menu4.next4 ? I.Menu4.next4(a.k) : null, b = el('div', 'sb5', el('div', 'sh5', el('b', '', '길잡이'), B('sx5', close, '✕')));
    const row = r => { const bar = el('i'); bar.style.width = Math.min(100, r.got != null ? 100 : r.n / Math.max(1, r.need) * 100) + '%'; return bar; };
    if (a) b.append(el('h1', '', `${a.name}의 길을 가고 있어요`), el('p', 'tp5', String(a.now || '').replace(/ · /g, ', ')), t ? B('sb55 mid', () => { close(); t[1](); }, el('b', '', t[0])) : ''); else b.append(el('h1', '', '마음대로 가도 돼요'), el('p', 'tp5', '아래 길 가운데 하나를 걸으면 역사책에 이름이 남아요'));
    b.append(el('h2', '', '여섯 갈래 길'), el('div', 'gg5', f.rows.map(r => el('div', r === a ? 'on' : '', el('b', '', r.name), el('small', '', r.got != null ? '이름을 얻었어요' : `${r.need}걸음 가운데 ${r.n}걸음`), el('div', 'sr5', row(r))))), el('p', 'tp5', '길을 다 걸으면 역사책에 이름이 남아요'));
    box = el('div', '', b); box.id = 'sw5'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '길잡이'); box.addEventListener('pointerdown', e => e.stopPropagation()); document.body.append(box); return true;
  }
  // ── 잔치와 건물: 지금 되는 것만 그림 두 칸씩. 누르면 바로 되고, 건물은 가장 큰 마을에 지음 ──
  const FA = { festival: ['mdfeast'], relief: ['mvsoup'], market: ['csmarket', 'lfmarket'], temple: ['antemple'], univ: ['csscholar', 'teschool'], aqueduct: ['anaqueduct'], harbor: ['tesail', 'teocean'], factory: ['temfg', 'lffactory'], station: ['lftrain'], airport: ['teplane'], palace: ['csking'] };
  function feast() {
    const n = S() && S().nations[S().player]; if (!n || n.camp) return false; close(); safe(() => I.UI.debug.close()); sp = I.UI.state().speed; if (sp) I.UI.setSpeed(0);
    box = el('div'); box.id = 'sw5'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '잔치'); box.addEventListener('pointerdown', e => e.stopPropagation()); document.body.append(box);
    const M = I.Menu5, late = n.era > 3 ? 1 : 0, big = x => (x.can || []).map(i => S().cities.find(c => c.id === i)).filter(Boolean).sort((a, b) => b.pop - a.pop || a.id - b.id)[0];
    const paint = () => {
      const l = safe(() => W().cultureList()) || [], ok = l.filter(x => x.type === 'now' || x.ok), b = el('div', 'sb5', el('div', 'sh5', el('b', '', '잔치와 건물'), B('sx5', close, '✕')));
      b.append(el('div', 'cg5 fe5', ok.map(x => { const c = x.type === 'city' ? big(x) : null, g = safe(() => I.Nums.get(x.k, c ? c.id : null)), q = FA[x.k] || [], art = [q[late], q[0]].find(k => k && M.hasArt(k)), t = g && g.rows && g.rows[0] ? String(g.rows[0].text).replace(/\s*\([^)]*\)/g, '') : '', name = x.k === 'relief' ? '식량 나누기' : x.name;
        return B(x.ok ? '' : 'off', () => { if (!x.ok) return I.QolUI && I.QolUI.tell(x.why || '지금은 안 돼요'); const r = safe(() => x.type === 'now' ? W().order(x.k) : W().order('build', { city: c.id, kind: x.k })) || {}; if (r.ok === false) return I.QolUI && I.QolUI.tell(r.msg || '지금은 안 돼요'); safe(() => I.MapView.setState(S())); if (I.UI.save) I.UI.save(); close(); M.moment({ t: x.k === 'festival' ? '잔치를 열었어요' : x.k === 'relief' ? '식량을 나눠 줬어요' : `${I.josa(name, '을', '를')} 지어요`, d: x.type === 'now' ? '온 나라가 웃어요' : `${c.name}에 지어요`, art: art || 'mdfeast' }); },
          art ? M.art(art, 'st5') : el('span', 'st5 no'), el('b', '', name), el('small', '', t), el('em', '', `${x.k === 'relief' ? '식량' : x.unit || '돈'} ${x.cost >= 1e5 ? Math.round(x.cost / 1e4) + '만' : x.cost >= 1e4 ? (x.cost / 1e4).toFixed(1).replace('.0', '') + '만' : num(x.cost)}`)); })));
      box.replaceChildren(b); };
    paint(); return true;
  }
  I.Study5 = { guide, culture, feast, open, close, isOpen: () => !!box };
})();
