// 문화 화면: ISLE.CultureUI. 첫 판(그림 18), 셋 중 하나(19), 자라 온 길(20), 이웃으로 퍼짐(21), 역사책 한 장(22)
// 규칙은 ISLE.Culture(meet/문화/약속.md). 여기서는 묻고 그리기만 함. ui.js가 부르는 것: open(판) · mark(네 단추) · page() · close() · isOpen()
(function () {
  'use strict';
  const ISLE = window.ISLE, J = ISLE.josa, WR = { willReadFrequently: true }, UI = ISLE.CultureUI = {};
  const GOOD = { eat: ['food', '식량'], craft: ['gold', '돈'], learn: ['know', '배움'], brave: ['army', '군사'], play: ['happy', '행복'], heart: ['ally', '외교'], day: ['happy', '행복'] };
  const LINE = { soup: 'food', bread: 'food', keep: 'food', pot: 'trade', cloth: 'flag', house: 'city', book: 'book', star: 'star', cure: 'medic', hunt: 'range', game: 'power', hero: 'shield', song: 'festival', toy: 'happy', mask: 'festival', guest: 'gift', elder: 'rumor', tree: 'heart' };
  const BAND = { grow: 'g', path: 'w', land: 'b', event: 'r', kin: 'g', near: 'n', story: 'b', old: 'w', day: 'r', none: 'b' }; // 까닭 종류마다 띠 색
  const PATH = { trade: ['trade', '장사', '장사 마을이 많아요'], war: ['war', '싸움', '전쟁 마을이 많아요'], learn: ['culture', '책과 배움', '문화 마을이 많아요'], grow: ['food', '농사', '농사 마을이 많아요'] };
  const q = (f, ...a) => { const C = ISLE.Culture; if (!C || !C[f]) return null; try { return C[f](...a); } catch (e) { console.error('문화', f, e); return null; } };
  const Y = y => y < 0 ? `기원전 ${-Math.round(y)}년` : `${Math.round(y)}년`, root = () => document.getElementById('ui'), snd = k => ISLE.Sound?.play?.(k), nat = i => ISLE.S.nations.find(n => n.id === i);

  /* ── 작은 도구 ── */
  function el(t, c, ...k) { const e = document.createElement(t); if (c) e.className = c; for (const x of k.flat(9)) if (x != null && x !== false) e.append(x); return e; }
  const btn = (c, f, ...k) => { const b = el('button', c, ...k); b.type = 'button'; b._on = f; return b; }; // 누름은 ui.js의 귀 하나가 _on을 부름
  function ic(n, z) { const c = document.createElement('canvas'); c.width = c.height = 16; try { c.getContext('2d', WR).drawImage(ISLE.ART.icon(n, 16), 0, 0, 16, 16); } catch (e) { } c.className = 'cuic'; c.style.cssText = `width:${z}px;height:${z}px`; c.setAttribute('aria-hidden', 'true'); return c; }
  function pic(art, cx) { // 카드 그림(240×120)을 늘리지 않고 cx(0~1, 없으면 가운데) 둘레만. 아직 안 왔으면 오는 대로
    const c = document.createElement('canvas'), k = 'card_' + art; c.width = 240; c.height = 120; c.className = 'cupic'; if (cx != null && cx !== .5) c.style.cssText = `left:clamp(calc(100% - 240px),calc(50% - ${Math.round(240 * cx)}px),0px);margin-left:0`; c.setAttribute('aria-hidden', 'true');
    const go = () => { const im = ISLE.IMG && ISLE.IMG[k]; if (!im || !im.width || !c.width) return false; const g = c.getContext('2d', WR); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, 240, 120); return true; };
    if (!go()) { const g = c.getContext('2d', WR); g.fillStyle = '#dcbf86'; g.fillRect(0, 0, 240, 120); ISLE.imgLate?.then?.(go); } return el('div', 'qpc', c);
  }
  function wipe(e) { if (!e) return; const l = [...e.querySelectorAll('canvas')]; e.remove(); l.forEach(c => { c.width = c.height = 0; }); }
  // 진짜 힘(규칙이 섬을 베껴 잰 숫자): 좋으면 초록, 나쁘면 빨강
  const num = x => el('b', 'cun' + (x.good === true ? ' ok' : x.good === false ? ' no' : ''), x.text), nums = l => l.map((x, i) => [i ? ' ' : null, num(x)]);
  const dots = n => el('span', 'cudots', [1, 2, 3].map(i => el('i', i <= n ? 'on' : '')));
  function tell(t, good) { const T = document.getElementById('toasts'); snd(good ? 'good' : 'bad'); if (!T) return; const d = el('div', 'px', t); d.setAttribute('role', 'status'); T.replaceChildren(d); setTimeout(() => d.remove(), 2600); }

  let top = null, key = null, api = null; // top: 온 화면 창
  function full(id, name) { close(); top = el('div', 'cufull'); top.id = id; top.setAttribute('role', 'dialog'); top.setAttribute('aria-modal', 'true'); top.setAttribute('aria-label', name); root().append(top); key = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); } }; addEventListener('keydown', key, true); return top; }
  function close() { if (!top) return; wipe(top); top = null; removeEventListener('keydown', key, true); }

  /* ── 18: 문화를 누르면 ── */
  function open(a) { // a = {build(): 짓기와 잔치로, draw(): 판 다시, save()}. 규칙이 없으면 null → 옛 판 그대로
    if (!ISLE.Culture) return null; api = a || {}; const l = q('mine') || [], o = q('offer'), I = q('info') || {}, wait = I.next == null ? '아직 때가 안 됐어요' : `${Math.max(1, Math.ceil(I.next))}년 뒤에 골라요`;
    const cell = m => { const g = GOOD[m.branch] || GOOD.day, F = q('force', m.line, true) || [], b = btn('cult cu', () => m.day ? tell(`${m.text}. ${m.good}`, true) : road(m.line), el('span', 'fr im', pic(m.art, m.cx)), el('b', '', m.name), el('span', 'cud', F[0] ? num(F[0]) : el('em', '', g[1]), m.day ? null : dots(m.power))); b.dataset.c = m.k; b.setAttribute('aria-label', `${m.full || m.name}, ${F[0] ? F[0].text : m.good}`); return b; };
    const hs = el('div', 'hs cuh', l.length ? l.map(cell) : el('p', 'cunone', '아직 우리 문화가 없어요.', el('br'), '하나 고르면 먼 훗날까지 자라요.'));
    const pick = btn('k a ' + (o ? 'green' : 'off'), () => o ? choose() : tell(wait + '.'), el('span', 'cui', ic('culture', 32), o ? el('i', 'bng', '!') : null), el('b', '', '새 문화 고르기'), el('small', '', o ? '셋 가운데 하나' : wait)); pick.id = 'cupick'; if (!o) pick.setAttribute('aria-disabled', 'true');
    const bd = btn('k a', () => api.build?.(), ic('city', 32), el('b', '', '건물과 잔치'), el('small', '', '사원, 시장, 잔치')); bd.id = 'cubuild';
    return [el('div', 'cucb', `문화 ${l.length}가지`, l.length > 3 ? el('small', '', '옆으로 밀어 보기') : null), hs, el('div', 'acts two', pick, bd)];
  }
  function mark(four) { // [문화] 단추의 !. 바뀔 때마다 불러도 됨
    const b = four?.querySelector('[data-k=culture]'); if (b) { const on = !!q('offer'), e = b.querySelector('.cumk'); if (on && !e) b.append(el('i', 'bng cumk', '!')); else if (!on && e) e.remove(); } flush();
  }

  /* ── 19: 셋 가운데 하나 ── */
  function choose() {
    const o = q('offer'); if (!o) return tell('지금은 고를 문화가 없어요.'); const p = full('pick3', '어떤 문화를 키울까요?');
    p.append(el('div', 'cuh2', el('div', '', el('h2', '', '어떤 문화를 키울까요?'), el('p', '', '우리가 걸어온 길에 맞는 셋이에요')), later()),
      ...o.cards.map(c => { const g = GOOD[c.branch] || GOOD.day, F = q('cardForce', c.k) || { gain: [], lose: [] }, say = F.gain.concat(F.lose).map(x => x.text).join(', '), b = btn('cd', () => { if (c.bye && !b.sure) { b.sure = 1; b.querySelector('.bye span').textContent = `한 번 더 누르면 ${J(c.bye, '을', '를')} 잊어요`; return; } take(c.k); }, el('span', 'cubd ' + (BAND[c.whyKind] || 'b'), ic(c.whyKind === 'grow' ? 'up' : c.whyIcon || 'star', 20), el('span', '', c.why)), el('span', 'cm', pic(c.art, c.cx), el('span', 'cutx', el('b', '', c.name), el('span', 'tl', c.text), el('span', 'pw3', ic(g[0], 22), el('span', '', F.gain.length ? nums(F.gain) : '힘은 그대로')))), c.bye ? el('span', 'bye', el('span', '', `대신 ${J(c.bye, '을', '를')} 잊어요`), F.lose.length ? el('span', '', nums(F.lose)) : null) : null); b.dataset.k = c.k; b.setAttribute('aria-label', `${c.name}. ${c.why}. ${c.text}. ${say || c.good}${c.bye ? `. ${J(c.bye, '이', '가')} 잊혀요` : ''}`); return b; }));
  }
  function later() { const b = btn('btn pale culater', () => close(), ic('close', 20)); b.setAttribute('aria-label', '나중에 고르기'); return b; }
  function take(k) {
    const r = q('pick', k) || { ok: false }; close(); if (r.ok) api?.save?.(); api?.draw?.(); tell(r.msg || (r.ok ? '우리 문화가 됐어요.' : '지금은 고를 수 없어요.'), r.ok); if (!r.ok) return;
    const c = [...document.querySelectorAll('#dock .cult.cu')].find(b => b.dataset.c === k); if (c) { c.classList.add('fresh'); const h = c.parentNode; h.scrollLeft = c.offsetLeft - h.offsetLeft - (h.clientWidth - c.offsetWidth) / 2; }
  }

  /* ── 20: 자라 온 길 ── */
  const WORD = { pick: '내가 골랐어요', folk: '백성이 골랐어요', lost: '잊혔어요', back: '다시 돌아왔어요' }, NUM = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱'];
  function road(line) {
    const r = q('road', line); if (!r || !r.steps?.length) return tell('아직 걸어온 길이 없어요.'); const now = (q('mine') || []).find(m => m.line === r.line), N = r.steps.length, sp = r.spread || [], g = GOOD[r.branch] || GOOD.day;
    const word = (s, i) => { if (i === N - 1 && i > 0 && s.how !== 'lost') { if (sp.length) return sp.length === 1 ? `${nat(sp[0].id)?.name || sp[0].name}도 따라 해요` : `이웃 ${NUM[sp.length] || sp.length}도 따라 해요`; if (now?.power > 2) return '이제 안 잊혀요'; } const b = r.steps[i - 1]; if (i && b.how !== 'lost' && s.how !== 'lost' && s.how !== 'back' && s.name !== b.name) return `${b.name}에서 자랐어요`; return s.how === 'copy' ? s.why || '이웃에게 배웠어요' : WORD[s.how] || s.why || ''; };
    const end = r.lost ? '지금은 잊혔어요' : /6$/.test(r.now) ? '지금도 이어지고 있어요' : `다음은 어떤 ${J(r.name, '이', '가')} 될까요?`, p = full('root4', r.name + '의 길');
    const shut = btn('btn pale', () => close(), '닫기'); shut.id = 'cushut';
    const ln = el('div', 'culn' + (N > 4 ? ' many' : N < 4 ? ' few' : ''), r.steps.map((s, i) => el('div', 'cus' + (s.how === 'pick' && !i ? ' me' : s.how === 'lost' ? ' lo' : ''), pic(s.art, s.cx), el('div', '', el('small', '', s.yt || Y(s.y)), el('b', '', s.name), el('p', '', word(s, i))))), el('div', 'cus fu', el('div', 'fut', end)));
    p.append(el('div', 'cuhd', ic('culture', 32), el('h2', '', `${J(r.name, '이', '가')} 자란 길`), shut), el('div', 'cug', ic(g[0], 24), el('span', '', (F => F.length ? nums(F) : now?.good || g[1])(now ? q('force', r.line) || [] : []), r.extra ? el('small', '', r.extra) : null)), el('div', 'lnw', ln));
  }

  /* ── 21: 이웃으로 퍼짐 ── */
  let wait = [], seed = null, ban = null;
  const DOC = typeof document !== 'undefined'; // 화면 없는 시험(node)에서는 아무것도 안 함
  ISLE.on('culture', e => { if (DOC && e && e.type === 'spread' && e.me && e.show && e.from === ISLE.S?.player) { wait.push(e); if (wait.length > 2) wait.shift(); soon(); } }); // 셈하는 동안에는 줄만 세움
  let tm = 0; const soon = () => { if (!tm) tm = setTimeout(() => { tm = 0; flush(); if (wait.length) soon(); }, 500); }; // 이야기 카드·싸움이 끝날 때까지 조금씩 기다렸다가 날림
  const free = () => DOC && !top && !ISLE.S?.pending?.length && !ISLE.S?.battles?.length && !document.querySelector('#modal,#sheet,#book,#ban,#skirm,#gap,.screen,.cufull') && !ISLE.BattleView?.isOpen?.();
  function flush() {
    const s = ISLE.S; if (!DOC || !s) return; if (seed !== s.seed) { seed = s.seed; wait = wait.filter(e => nat(e.to)); } if (!wait.length || ban || s.clock?.mode === 'gap' || !free()) return; const hud = document.getElementById('hud'), bar = document.getElementById('top'); if (!hud || !bar) return;
    const e = wait.shift(), n = nat(e.to); if (!n || !n.alive) return; const k = LINE[e.line] || 'culture';
    ban = el('div', 'px cuban', ic(k, 32), el('span', '', el('b', '', `${J(n.name, '이', '가')} ${J(e.name, '을', '를')} 따라 ${/춤$/.test(e.name) ? '춰요' : '해요'}`), el('small', '', '우리를 더 좋아하게 됐어요'))); ban.setAttribute('role', 'status'); ban.style.top = bar.offsetHeight + 12 + 'px'; hud.append(ban); snd('good');
    try { ISLE.MapView?.play?.('spread', { from: e.from, to: e.to, icon: k }); } catch (x) { console.error('퍼짐', x); } const b = ban, t0 = Date.now(), off = () => { clearInterval(iv); wipe(b); if (ban === b) ban = null; }, iv = setInterval(() => { const t = Date.now() - t0; if (t > 6000) return off(); if (ISLE.S !== s) return off(); if (t < 3000 && !e.again && (top || document.querySelector('#modal') || s.pending?.length)) { e.again = 1; off(); wait.unshift(e); soon(); } }, 200); // 나는 동안 카드가 덮으면 닫힌 뒤 한 번 더
  }

  /* ── 22: 역사책 한 장 ── */
  function look() { // 우리 나라가 정말 어떤 길이었나: 가장 많은 마을 길 + 땅
    const s = ISLE.S, l = s.cities.filter(c => c.nation === s.player && !c.ruined), n = {}; if (!l.length) return null; for (const c of l) { let p = c.path; try { p = ISLE.World.pathInfo(c.id).path; } catch (e) { } n[p] = (n[p] || 0) + 1; }
    const k = Object.keys(n).filter(p => PATH[p]).sort((a, b) => n[b] - n[a])[0] || 'grow', T = ISLE.T, hill = c => { let h = 0; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) { const t = s.base?.[(c.y + y) * ISLE.W + c.x + x]; if (t === T.HILL || t === T.MOUNT) h++; } return h > 5; }, sea = l.filter(c => c.port).length * 2 > l.length, hi = l.filter(hill).length * 2 > l.length;
    return { k, t: (sea ? '바다와 ' : hi ? '산과 ' : '') + (sea || hi ? PATH[k][1].replace('책과 ', '') : PATH[k][1]), i: PATH[k][0], s: PATH[k][2] };
  }
  function page() { // null이면 그 장을 안 넣음
    const l = (q('mine') || []).filter(m => !m.day), w = l.length && look(); if (!w) return null; let f = null; for (const m of l) { const s = q('road', m.line)?.steps?.[0]; if (s && (!f || s.y < f.y)) f = s; }
    const tile = m => el('div', 'cuti', pic(m.art, m.cx), el('b', '', m.name));
    return el('div', 'cubk', el('h2', '', '우리 문화'), el('div', 'cutop', pic('hill_a'), el('div', '', el('b', '', '처음'), el('p', '', Y(ISLE.START)), el('p', '', '언덕 하나, 움막 몇 채'))),
      el('div', 'cuwy cp-' + w.k, el('div', 'cuhh', ic(w.i, 28), w.t), el('p', '', w.s), f ? [el('div', 'bigp', pic(f.art, f.cx)), el('b', 'fn', f.name), el('small', '', `${f.yt || Y(f.y)}에 처음 생겼어요`)] : null, el('div', 'cuyr', Y(ISLE.S.year)), el('div', 'cugr', l.slice().sort((a, b) => b.power - a.power).slice(0, 9).map(tile))));
  }
  Object.assign(UI, { open, mark, page, close, road, choose, isOpen: () => !!top });
})();
