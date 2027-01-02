// ISLE.Lost — 말없이 지나가던 잃은 것을 한 줄로(meet/튜튜/말없는일.md). 스위치 ISLE.LOST. 난수 없음, 규칙은 안 바꿈
//  ① 세월 뒤 "그동안 있었던 일" 맨 앞: "잃은 것: 마을 5곳(…), 군사 40%"  ② 여덟 단부터인 우리 장수가 떠나면 한 해에 한 줄
//  저장: 세월 동안만 S.clock.own={c 우리 마을 번호, a 군사, p 식구, u 단결, g 센 장수}. late.js·pacts.js 뒤에 실어야 맨 앞에 옴
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, J = (w, a, b) => ISLE.josa(w, a, b); if (ISLE.LOST == null) ISLE.LOST = true;
  const RULE = { lv: 8, army: .8, pop: .85, unity: 15, hero: 40 }; // hero 이보다 긴 세월에는 장수가 모두 늙는 것이 마땅해 안 셈
  const on = () => ISLE.LOST === true, me = S => S && S.player >= 0 ? S.nations[S.player] : null, towns = (S, n) => S.cities.filter(c => c.nation === n.id && !c.ruined);
  const strong = (S, n) => S.people.filter(p => p.nation === n.id && p.general && !p.ruler && p.died == null && p.level >= RULE.lv);
  ISLE.on('era-gap-start', () => { const S = ISLE.S, n = me(S), c = S && S.clock; if (!on() || !n || !n.alive || c.focus !== n.id) return; c.own = { c: towns(S, n).map(q => q.id), a: Math.round(n.army), p: Math.round(n.pop), u: Math.round(n.unity), g: strong(S, n).map(p => p.id) }; });
  function line(S) { // 세월이 끝났을 때. 잃은 것이 없으면 ''
    const n = me(S), o = S.clock.own; if (!n || !n.alive || !o) return ''; const gone = o.c.map(i => S.cities.find(q => q.id === i)).filter(q => !q || q.ruined || q.nation !== n.id), out = [], pct = (a, b) => Math.round((1 - a / Math.max(1, b)) * 100);
    if (gone.length) { const nm = gone.filter(Boolean).sort((a, b) => b.pop - a.pop || a.id - b.id).slice(0, 2).map(q => q.name); out.push(`마을 ${gone.length}곳(${nm.join(', ')}${gone.length > nm.length ? ` 밖에 ${gone.length - nm.length}곳` : ''})`); }
    if (n.army < o.a * RULE.army) out.push(`군사 ${pct(n.army, o.a)}%`); if (n.pop < o.p * RULE.pop) out.push(`식구 ${pct(n.pop, o.p)}%`); if (o.u - n.unity > RULE.unity) out.push(`단결 ${Math.round(o.u - n.unity)}`);
    const g = S.year - S.clock.from < RULE.hero ? o.g.filter(i => { const p = S.people.find(q => q.id === i); return !p || p.died != null || p.nation !== n.id || !p.general && !p.ruler; }).length : 0; if (g) out.push(`센 장수 ${g}명`);
    return out.length ? '잃은 것: ' + out.join(', ') : ''; }
  ISLE.on('era-gap-end', () => { const S = ISLE.S, c = S && S.clock; was = null; if (!c) return; const t = on() && c.recap ? line(S) : ''; delete c.own; if (t) c.recap.unshift(t); });
  // ② 지난 걸음의 센 장수와 견줌(people.js 를 안 건드림). 싸움에서 숨진 것과 붙잡힌 것은 그 화면이 말해 줌
  let was = null, of = null, wait = [], yr = null;
  const why = (S, p, n) => !p || p.how === 'battle' || p.captiveOf >= 0 || p.ruler ? '' : p.died != null ? (/맞붙/.test(p.cause || '') ? '겨루다 숨졌어요' : p.how === 'old' ? '늙어서 세상을 떠났어요' : p.how === 'sick' ? '병으로 세상을 떠났어요' : '갑자기 세상을 떠났어요') : p.nation !== n.id ? `${J((S.nations[p.nation] || {}).name || '다른 나라', '으로', '로')} 갔어요` : !p.general && S.year - p.born > 60 ? '나이 들어 물러났어요' : '';
  function tick(S) { const n = me(S); if (!on() || !n || !n.alive || S.clock.mode === 'gap' || S.clock.hold) { was = null; wait = []; return; } const l = strong(S, n); if (of !== S) { of = S; was = null; wait = []; yr = null; }
    if (was) { const now = new Set(l.map(p => p.id)); for (const id of was) if (!now.has(id)) { const p = S.people.find(q => q.id === id), t = why(S, p, n); if (t) wait.push({ lv: p.level, t: `장수 ${J(p.name, '이', '가')} ${t}. ${p.level}단이었어요` }); } } was = l.map(p => p.id);
    if (yr === null) yr = S.year - 1; if (wait.length && S.year - yr >= 1) { wait.sort((a, b) => b.lv - a.lv); const t = wait[0].t + (wait.length > 1 ? `. 떠난 장수가 ${wait.length - 1}명 더 있어요.` : '.'); wait = []; yr = S.year; ISLE.emit('hero-gone', { t }); } }
  ISLE.on('hero-gone', d => { if (ISLE.QolUI && ISLE.QolUI.tell) ISLE.QolUI.tell(d.t); });
  ISLE.addSys({ name: 'lost', order: 99, tick(S) { tick(S); } }); ISLE.Lost = { on, RULE, line, tick };
})(typeof window !== 'undefined' ? window : globalThis);
