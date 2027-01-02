// ISLE.Pacts — 우리가 맺은 것(장사·동맹)이 끊기면 누가 왜 끊었는지 적고 알림. 스위치 ISLE.PACTS(기본 켬). 광수 2027-01-02 "끊으면 끊은 이유를 내가 알 수 있거나"
//  모든 끊김은 people.js setState 한 곳을 지나고, 거기서 change() 를 부름. 까닭은 셈에 쓰인 것만(부른 곳이 준 말, 없으면 배신 낌새의 까닭, 없으면 사이를 가장 깎은 것)
//  저장: 두 나라 사이 r.cut = {y 해, k 'trade'|'ally', t 까닭, own 우리가 끊음} · r.pw 미리 알린 해. 옛 저장에는 없어도 됨. 난수 안 씀
//  of(S, 나라) → {on:[{k, t}], warn, brk}   panel(나라) → 이웃 판에 넣는 조각   last 마지막에 본 이웃
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, P = () => ISLE.People, W = () => ISLE.World, J = (w, a, b) => ISLE.josa(w, a, b), NM = { trade: '장사', ally: '동맹' }; if (ISLE.PACTS == null) ISLE.PACTS = true;
  const on = () => ISLE.PACTS === true, inGap = S => S.clock && S.clock.mode === 'gap', rel = (S, x) => S.rel[Math.min(x, S.player) + '_' + Math.max(x, S.player)], Q = [];
  const worst = (S, x) => { const q = (P().whyRel(S, S.player, x) || []).map(t => typeof t === 'string' ? t : t.t).find(t => / −\d+$/.test(t)); return q ? q.replace(/ −\d+$/, '') : ''; };
  function change(S, a, b, was, st, cause) {
    if (!on() || S !== ISLE.S || S.player < 0 || a !== S.player && b !== S.player || was !== 'trade' && was !== 'ally' || st === 'ally') return; const x = a === S.player ? b : a, n = S.nations[x], r = rel(S, x); if (!n || !r) return;
    r.cut = { y: Math.floor(S.year), k: was, t: cause || worst(S, x) }; if (/^우리가 /.test(cause || "")) r.cut.own = 1; if (!inGap(S) && !r.cut.own && st !== 'war' && n.alive) Q.push({ id: x, t: `${J(n.name, '과', '와')} ${J(NM[was], '이', '가')} 끊겼어요.` + (r.cut.t ? ` 까닭: ${r.cut.t}` : '') });
  }
  const OWN = '우리가 끊음', canTrade = (S, x, r) => r && r.state === 'peace' && r.like > -6 && !P().apart(S, S.player, x) && S.nations[S.player].vassalOf !== x && S.nations[x].vassalOf !== S.player;
  // 세월 동안 끊긴 것은 "그동안 있었던 일" 맨 앞에 한 줄로. 사이가 괜찮은 장사는 새 왕이 저절로 다시 이음
  ISLE.on('era-gap-end', () => { const S = ISLE.S, c = S && S.clock; if (!on() || !c || !c.recap || S.player < 0) return; const cut = [], again = []; for (const n of S.nations) { const r = n.id !== S.player && rel(S, n.id); if (!r || !r.cut || r.cut.y < Math.floor(c.from) || r.state === 'ally' || r.state === r.cut.k) continue; if (!n.alive) { cut.push(`${n.name} ${NM[r.cut.k]}(나라가 사라짐)`); continue; } if (r.cut.k === 'trade' && !r.cut.own && canTrade(S, n.id, r)) { P().api.setState(S, S.player, n.id, 'trade'); again.push(n.name); continue; } cut.push(`${n.name} ${NM[r.cut.k]}` + (r.cut.t ? `(${r.cut.t})` : '')); }
    if (again.length) c.recap.unshift(`끊겼던 장사를 새 왕이 다시 이었어요: ${again.slice(0, 4).join(', ')}`); if (cut.length) c.recap.unshift(`끊긴 약속: ${cut.slice(0, 3).join(', ')}${cut.length > 3 ? ` 밖에 ${cut.length - 3}곳` : ''}`); });
  // 한 해에 한 번: 끊기 전에 미리 알리고, 사이가 풀리면 장사는 저절로 다시 이음
  ISLE.addSys({ name: 'pacts', order: 53, tick(S) {
    if (!on() || S.player < 0 || inGap(S) || S.tick % 4 !== 2 || !S.nations[S.player].alive) return; for (const n of S.nations) { const r = n.alive && n.id !== S.player && rel(S, n.id); if (!r) continue; ends(S, n, r);
      if (r.state === 'trade' && r.like < 0 && S.year - (r.pw == null ? -99 : r.pw) > 10 && P().likeAim(S, S.player, n.id) < -20) { r.pw = Math.floor(S.year); const w = worst(S, n.id); Q.push({ id: n.id, t: `${J(n.name, '과', '와')} 장사가 곧 끊기겠어요. 사절을 보내면 막을 수 있어요.` + (w ? ` 까닭: ${w}` : '') }); }
      if (r.cut && r.cut.k === 'trade' && !r.cut.own && r.state === 'peace' && r.like > 0 && S.year > r.cut.y + 3 && canTrade(S, n.id, r)) { P().api.setState(S, S.player, n.id, 'trade'); Q.push({ id: n.id, t: `${J(n.name, '과', '와')} 사이가 풀려 장사를 다시 이었어요.` }); } } flush(S); } });
  // 기한이 끝난 것(안 싸우기 약속·정찰): 5년쯤 모아 한 줄. 사이가 나쁜 나라의 약속이 끝나면 바로
  const over = (S, y) => y > S.year - 1 && y <= S.year, scoutLen = () => ISLE.FOG === true ? 10 : 5;
  function ends(S, n, r) { const B = S.flags.pactEnd = S.flags.pactEnd || { y: S.year, l: [] };
    if (r.state !== 'war' && over(S, r.truce)) { if (r.like < -15) Q.push({ id: n.id, t: `${J(n.name, '과', '와')} 안 싸우기로 한 해가 끝났어요. 사이가 나쁘니 조심하세요.` }); else B.l.push([n.id, `${n.name} 안 싸우기`]); }
    if (r.scout && r.state === 'peace' && over(S, r.scout.y + scoutLen())) B.l.push([n.id, `${n.name} 정찰`]); }
  function flush(S) { const B = S.flags.pactEnd; if (!B || S.year - B.y < 5) return; if (B.l.length) Q.push({ id: B.l[0][0], t: `기한이 끝났어요: ${B.l.slice(0, 3).map(q => q[1]).join(', ')}${B.l.length > 3 ? ` 밖에 ${B.l.length - 3}가지` : ''}` }); B.y = S.year; B.l = []; }
  ISLE.on('culture', e => { const S = ISLE.S; if (on() && e && e.me && e.type === 'lost' && S && !inGap(S)) Q.push({ t: `${J(e.name, '이', '가')} 잊혔어요. 내정의 문화에서 볼 수 있어요.` }); });
  function of(S, x) {
    const r = rel(S, x), l = [], y = S.year; if (!on() || !r) return null; const since = Math.max(0, Math.floor(y - r.since)); if (r.state === 'trade' || r.state === 'ally') l.push({ k: r.state, t: `${NM[r.state]} ${since ? since + '년째' : '올해부터'}` }); if (r.kin != null && y - r.kin < 60) l.push({ k: 'wed', t: `사돈 ${Math.floor(y - r.kin)}년째` }); if (r.truce > y && r.state !== 'war') l.push({ k: 'letter', t: `안 싸우기 ${Math.ceil(r.truce - y)}년 남음` }); if (r.state === 'ally' && r.tr) l.splice(1, 0, { k: 'trade', t: '장사' });
    const o = r.omen && r.omen.by === x ? r.omen : null, warn = o ? `동맹이 흔들려요: ${o.why}. 사이가 28을 넘으면 괜찮아요` : r.state === 'trade' && P().likeAim(S, S.player, x) < -20 ? `장사가 곧 끊기겠어요: ${worst(S, x)}. 사절을 보내세요` : r.state === 'trade' ? '장사는 사이가 −20 아래로 가면 끊겨요' : '';
    const c = r.cut, brk = c && r.state !== c.k && r.state !== 'ally' ? `${ISLE.yearText(c.y)}에 ${J(NM[c.k], '이', '가')} 끊겼어요` + (c.t ? `: ${c.t}` : '') : ''; return { on: l, warn, bad: !!o || /곧 끊기/.test(warn), brk };
  }
  ISLE.Pacts = { change, of, OWN, Q, last: -1 };
  if (typeof document === 'undefined') return;
  const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; e.append(...k.filter(Boolean)); return e; }, pic = n => { const i = ISLE.IMG && ISLE.IMG['tie_' + n]; if (!i || !i.width) return null; const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); c.setAttribute('aria-hidden', 'true'); return c; };
  ISLE.Pacts.panel = id => { const S = ISLE.S, z = S.player >= 0 && id !== S.player && of(S, id); if (!z || !z.on.length && !z.brk) return null; return el('div', 'pacts', ...z.on.map(q => el('span', 'pact', pic(q.k), q.t)), z.brk && !z.bad ? el('p', 'pbrk', z.brk) : z.warn && (z.bad || innerHeight >= 720) ? el('p', z.bad ? 'pbrk' : 'pbrk ok', z.warn) : null); };
  ISLE.Pacts.hint = L => { const k = ISLE.Pacts.last, n = L.find(q => q.id === k); return on() && n ? n.id : null; };
  setInterval(() => { try { const U = ISLE.UI && ISLE.UI.state && ISLE.UI.state(), S = ISLE.S; if (!S || !U || U.mode !== 'game') { Q.length = 0; return; } if (!Q.length || U.modal || U.sheet || inGap(S) || !ISLE.QolUI || document.querySelector('#qchip,#mpick')) return; const q = Q.shift(); if (q.id != null && (!S.nations[q.id] || !S.nations[q.id].alive)) return; ISLE.QolUI.say(q.t, q.id == null ? [] : [{ t: '보기', c: 'green', id: 'pactgo', on: () => ISLE.UI.debug.mode('ally', q.id) }], 8000); } catch (e) { console.error('맺은 것', e); } }, 600);
})(typeof window !== 'undefined' ? window : globalThis);
