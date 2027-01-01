// ISLE.WarWarn — 지기 쉬운 전쟁을 걸기 전, 화해 제안이 왔을 때, 지금 얼마나 불리한지 한두 줄로 알려 줌. 보기만 하고 상태·난수를 안 바꿈
//  before(S, 나라) → null | {lv 1 조심 / 2 아주 조심, rows:[글], short}   peace(S, 나라) → null | {lv, t, then}   many(S, 나라) → '세 배쯤' 같은 말 또는 ''
//  군사 견줌은 people.js sizeOf 에 물음: 정찰 전에는 땅 크기로 어림한 수라 진짜 숫자를 흘리지 않음
(function (root) {
  if (root.ISLE && root.ISLE.WARWARN == null) root.ISLE.WARWARN = true; // 21판부터 켬. 끄려면 앞에서 false
  const ISLE = root.ISLE = root.ISLE || {}, on = () => ISLE.WARWARN === true, J = (w, a, b) => ISLE.josa(w, a, b), P = () => ISLE.People, C = { two: 1.75, three: 2.5, come: .2 }, nat = (S, i) => S.nations[i], rel = (S, a, b) => P().rel(S, a, b), HAN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱'];
  const q = (S, x) => Math.round(P().sizeOf ? P().sizeOf(x, S) : 0) / Math.max(1, Math.round(nat(S, S.player).army || 0)), many = (S, x) => { const v = q(S, x), z = rel(S, S.player, x).scout; if (z && S.year - z.y <= 5 && v >= C.two) return v > 7.4 ? '일곱 배가 넘어요' : `${HAN[Math.max(2, Math.round(v))]} 배쯤이에요`; /* 정찰했으면 더 또렷하게 */ return v >= C.three ? '두 배 반이 넘어요' : v >= C.two ? '두 배쯤이에요' : ''; };
  const foes = S => P().wars(S).filter(w => w.a === S.player || w.b === S.player).map(w => w.a === S.player ? w.b : w.a);
  // 저쪽 편에 설 수 있는 나라: 동맹 부르기(people.js declare)와 같은 셈이 C.come 을 넘는 나라, 그리고 저쪽을 거느린 나라
  function friends(S, x) { const me = S.player, out = []; for (const n of S.nations) { if (!n.alive || n.id === me || n.id === x || n.vassalOf === me) continue; const r = rel(S, n.id, x), m = rel(S, n.id, me); if (m.state === 'war') continue; if (nat(S, x).vassalOf === n.id) { out.push(n); continue; } if (r.state !== 'ally') continue; const p = .25 + r.trust / 160 + r.like / 200 - (m.state === 'ally' ? .5 : 0) - ((n.happy || 50) < 30 ? .2 : 0) - (n.era >= 6 ? .25 : 0); if (p > C.come) out.push(n); } return out; }
  function before(S, x) { if (!on() || S.player < 0 || !nat(S, x) || !nat(S, x).alive || rel(S, S.player, x).state === 'war') return null; const v = q(S, x), f = friends(S, x), w = foes(S).length, rows = []; if (v >= C.two) rows.push(`저쪽 군사가 우리의 ${many(S, x)}`); if (f.length) rows.push(f.length === 1 ? `${nat(S, x).name}의 편 ${J(f[0].name, '이', '가')} 같이 올 수 있어요` : `저쪽 편 ${HAN[Math.min(7, f.length)]} 나라도 올 수 있어요 (${f.slice(0, 2).map(n => n.name).join(', ')}${f.length > 2 ? '…' : ''})`); if (w) rows.push(`벌써 ${HAN[Math.min(7, w)]} 나라와 싸우는 중이에요`);
    if (!rows.length) return null; return { lv: v >= C.three || v >= C.two && (f.length || w) || w && f.length ? 2 : v >= C.two || w || f.length > 1 ? 1 : 0, /* 2 는 정말 지기 쉬울 때만(너무 잦으면 안 읽음) */ /* 0 = 편 하나뿐. 흔하니 작게 */ rows: rows.slice(0, 2), short: v >= C.two ? '우리보다 세요' : f.length ? '편이 있어요' : '싸우는 중' }; }
  function peace(S, x) { if (!on()) return null; const me = S.player, w = P().wars(S).find(w => w.a === me && w.b === x || w.b === me && w.a === x); if (!w) return null; const s = w.a === me ? w.score : -w.score, own = S.cities.filter(c => c.nation === me && !c.ruined).length, lost = Math.max(0, (w.cs0 || own) - own), no = w.no || 0, v = q(S, x), yr = Math.max(1, Math.round(S.year - w.y0)), bad = s < -14 || v >= C.two || lost > 1, good = !bad && s > 14;
    const a = lost ? `${yr}년 싸우는 동안 마을이 ${lost}곳 줄었어요.` : v >= C.two ? `저쪽 군사가 우리의 ${many(S, x)}.` : s < -14 ? '우리가 밀리고 있어요.' : good ? '우리가 앞서고 있어요.' : '서로 팽팽해요.';
    const b = !bad ? '' : own <= 2 ? `남은 마을은 ${own}곳뿐이에요. 거절하면 나라가 없어질 수 있어요.` : no > 1 ? `벌써 ${no}번 거절했어요. 이대로면 남은 ${own}곳도 위험해요.` : '거절하면 마을을 더 잃을 수 있어요.'; return { lv: bad ? own <= 2 || no > 1 ? 2 : 1 : 0, t: a, then: b }; }
  // ── 쳐들어온 전쟁의 까닭과 미리 알리기 ── 전쟁이 나는지는 안 바꿈(난수·사이·군사를 안 건드림). 적어 두는 것은 S.flags.ww = {무엇: 알린 해} 뿐
  //  알림은 emit('war-why', {kind, t, ids, early}). early 1 = 미리, 0 = 쳐들어온 바로 그때
  const live = S => S && S.player >= 0 && S.clock.mode === 'live' && !S.clock.hold && nat(S, S.player) && nat(S, S.player).alive && !nat(S, S.player).camp, say = (kind, t, ids, early) => ISLE.emit('war-why', { kind, t, ids, early: early ? 1 : 0 }), once = (S, k, y) => { const g = S.flags.ww = S.flags.ww || {}; if (g[k] != null && S.year - g[k] < y) return false; g[k] = Math.round(S.year); return true; };
  const list = l => l.slice(0, 2).join(', ') + (l.length > 2 ? ` 말고도 ${l.length - 2}나라` : ''), KIN = { 약속: 1, 은혜: 1, 속국: 1, 견제: 1 }; let inc = [], incS = null;
  const clean = c => String(c || '').replace(/^.{1,12}의 명으로 ?/, '').trim();
  function flush(S) { if (!inc.length) return; const l = incS === S ? inc : []; inc = []; const g = new Map(); for (const w of l) { const k = w.main ? '끼어듦' + w.cause : w.id; (g.get(k) || g.set(k, []).get(k)).push(w); } for (const v of g.values()) { const w = v[0], n = v.map(w => nat(S, w.a).name), c = clean(w.cause); say(w.main ? '끼어듦' : w.k || '보통', `${J(list(n), '이', '가')}${w.main ? ' 저쪽 편으로' : ''} 쳐들어와요.${c ? ` ${c}.` : ''}`, v.map(w => w.a), 0); } }
  if (ISLE.on) {
    ISLE.on('war', w => { const S = ISLE.S; if (!on() || !live(S) || w.b !== S.player) return; if (incS !== S) inc = []; incS = S; inc.push(w); }); // 같은 때 온 나라는 한 줄로(아래 tick)
    ISLE.on('warn', e => { const S = ISLE.S; if (!on() || !live(S) || e.k !== 'war' || !(e.lv > 1)) return; const f = friends(S, e.id); if (f.length && once(S, 'f' + e.id, 5)) say('끼어듦', `${nat(S, e.id).name}의 편 ${J(list(f.map(n => n.name)), '도', '도')} 같이 올 수 있어요.`, f.map(n => n.id), 1); });
    ISLE.on('era-gap-end', () => { const S = ISLE.S; inc = []; if (!on() || !S || S.player < 0 || !nat(S, S.player) || !nat(S, S.player).alive) return; const l = P().wars(S).filter(w => w.b === S.player && w.y0 >= (S.clock.from ?? 1e9)); if (l.length) say('세월', l.length > 1 ? `세월 사이 ${J(list(l.map(w => nat(S, w.a).name)), '이', '가')} 쳐들어왔어요.` : `세월 사이 ${J(nat(S, l[0].a).name, '이', '가')} 쳐들어왔어요. ${clean(l[0].cause)}.`, l.map(w => w.a), 0); });
  }
  function tick(S) { if (!on() || !live(S)) { inc = []; return; } flush(S); if (S.tick % 4) return; const me = S.player, M = nat(S, me);
    for (const n of S.nations) { if (!n.alive || n.id === me) continue; const r = rel(S, me, n.id);
      if (r.state === 'ally' && r.omen && r.omen.by === n.id && once(S, 'b' + n.id, 12)) say('배신', `동맹 ${n.name}의 눈치가 달라졌어요. 등을 돌릴 수 있어요.`, [n.id], 1); // 사절을 보내 사이가 28을 넘으면 낌새가 사라짐(people.js omen)
      if (n.vassalOf === me && S.year - (n.vasY ?? -9999) >= 6) { const v = P().power(S, n.id) / Math.max(.01, P().power(S, me)); if ((v > .75 || (M.unity || 60) < 35 || foes(S).length) && once(S, 'v' + n.id, 25)) say('독립', v > .75 ? `속국 ${J(n.name, '이', '가')} 우리만큼 세졌어요. 홀로 서려고 싸울 수 있어요.` : `우리가 흔들려요. 속국 ${J(n.name, '이', '가')} 홀로 서려고 싸울 수 있어요.`, [n.id], 1); } } }
  if (ISLE.addSys) ISLE.addSys({ name: 'warwhy', order: 28.5, tick });
  // 화면: qol_ui.js 의 차례 줄에 넣음(창이 떠 있으면 닫힌 뒤에 나옴)
  if (typeof document !== 'undefined' && ISLE.on) ISLE.on('war-why', e => ISLE.QolUI && ISLE.QolUI.tell && ISLE.QolUI.tell(e.t));
  ISLE.WarWarn = { C, before, peace, friends, many, ratio: q, tick };
})(typeof window !== 'undefined' ? window : globalThis);
