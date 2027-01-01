// ISLE.WarPlan — 내 대답 없이 끝나지 않는 전쟁, 약속 깨기 (여러 곳 차례로 치기는 campaign.js)
//  askHeir(S)→true면 카드가 떠서 세월을 미룸(world.js beginGap 첫머리)  heirSays(S)→'fight'|'peace'|null
//  breakInfo(x)→{kind,t,lose:{them,all,trust,unity}}  agree(x)=깨기로 마음먹음(아직 아무것도 안 잃음)  pay(S,x)=정말 전쟁을 걸 때 잃음
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, J = (w, a, b) => ISLE.josa(w, a, b), P = () => ISLE.People, W = () => ISLE.World, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const V = { truce: { them: 20, all: 5, trust: 10, unity: 5 }, vassal: { them: 25, all: 5, trust: 10, unity: 6 }, ally: { them: 30, all: 8, trust: 15, unity: 8 }, keep: 1 }; // 깨면 잃는 것(사이는 화면의 수 그대로)
  const wars = S => P().wars(S).filter(w => w.a === S.player || w.b === S.player), foe = (S, w) => S.nations[w.a === S.player ? w.b : w.a], names = l => l.length > 2 ? `${l[0]} 말고도 ${l.length - 1}나라` : l.join(', ');
  /* ───────── 전쟁 이어받기 ───────── */
  const CARD = { id: 'war_heir', own: 1, tag: '전쟁·외교', art: 'war', era: [0, 6], need: [], w: 0, title: '전쟁은 어떻게 할까요?', cond: () => false, make: S => { const l = wars(S).map(w => foe(S, w).name), n = S.nations[S.player], k = S.people.find(p => p.id === n.ruler); return { title: '전쟁은 어떻게 할까요?', text: `${J(names(l), '과', '와')} 아직 싸우는 중이다. ${k ? `새로 자리에 앉은 ${J(k.name, '이', '가')}` : '새 지도자가'} 먼저 이 일을 정해야 한다. 이어받으면 세월이 흐르지 않고, 화해하면 몇 해가 훌쩍 지나간다.`, opts: [{ t: '이어받아 싸운다', hint: [], icon: 'war' }, { t: '화해하고 넘긴다', hint: [], icon: 'peace' }], data: {} }; }, act: (S, n, i) => { S.clock.war = i ? 'peace' : 'fight'; return i ? '사절이 흰 깃발을 들고 떠났다.' : '새 지도자가 군대 앞에 섰다. 싸움은 계속된다.'; } };
  let ready = false; function reg() { if (ready || !ISLE.Events || !ISLE.Events.register) return ready; ISLE.Events.register([CARD]); return ready = true; }
  function askHeir(S) { const c = S.clock; if (S.player < 0 || c.focus !== S.player || c.war || !wars(S).length || !reg()) return false; const k = ISLE.Events.pushOwn(S, S.nations[S.player], 'war_heir'); return !!k; }
  function heirSays(S) { const a = S.clock.war; delete S.clock.war; return a || null; }
  /* ───────── 약속 깨기 ───────── */
  const rel = (S, x) => P().rel(S, S.player, x);
  function kindOf(S, x) { const T = S.nations[x], r = rel(S, x); return !T || r.state === 'war' ? null : T.vassalOf === S.player ? 'vassal' : r.state === 'ally' ? 'ally' : S.year < r.truce ? 'truce' : null; }
  const pactText = (S, r) => { const left = Math.max(1, Math.ceil(r.truce - S.year)); return `${r.ty != null ? ISLE.yearText(Math.floor(r.ty)) + ' ' : ''}${r.tw || '화해할 때'} 한 약속, ${left}년 남음`; };
  function breakInfo(x) { const S = ISLE.S; if (!S || S.player < 0) return null; const k = kindOf(S, x); if (!k || P().raft(S, S.player, x) /* 통나무배로는 못 침 */) return null; const v = V[k]; return { kind: k, t: k === 'vassal' ? '우리 속국이에요' : k === 'ally' ? '우리 동맹이에요' : pactText(S, rel(S, x)), btn: k === 'vassal' ? '속국 치기' : k === 'ally' ? '동맹 깨고 치기' : '약속 깨고 치기', lose: v, n: S.nations.filter(n => n.alive && n.id !== S.player && n.id !== x).length }; }
  const agreed = (S, x) => { const b = S.flags.brk; return !!b && b.x === x && S.year - b.y < V.keep; };
  function agree(x) { const S = ISLE.S, q = breakInfo(x); if (!q) return false; S.flags.brk = { x, y: S.year, k: q.kind }; return true; }
  function pay(S, x) { // 전쟁을 거는 바로 그때
    const b = S.flags.brk, k = b && b.x === x ? kindOf(S, x) : null; delete S.flags.brk; if (!k) return false; const me = S.player, M = S.nations[me], T = S.nations[x], v = V[k], r = rel(S, x), t = k === 'truce' ? '약속을 깬 일' : k === 'vassal' ? '따르던 나라를 친 일' : '동맹을 친 일';
    P().api.why(S, me, x, t, -v.them / .6); for (const n of S.nations) if (n.alive && n.id !== me && n.id !== x) { P().api.why(S, n.id, me, t, -v.all / .6); const q = P().rel(S, n.id, me); q.trust = cl(q.trust - v.trust, 0, 100); } M.unity = cl((M.unity || 0) - v.unity, 0, 100); if (k === 'vassal') { T.vassalOf = -1; T.freeY = S.year; } r.truce = -99999; if (k !== 'ally') P().remember(S, { by: me, to: x, k: '원한', t: k === 'truce' ? `${J(M.name, '이', '가')} 약속한 해가 남았는데 쳐들어온 일` : `${J(M.name, '이', '가')} 공물을 받으면서 쳐들어온 일`, w: 8, person: M.ruler });
    W().log(S, { t: k === 'truce' ? `${J(M.name, '이', '가')} ${J(T.name, '과', '와')}의 약속을 깼다.` : k === 'vassal' ? `${J(M.name, '이', '가')} 따르던 나라 ${J(T.name, '을', '를')} 치기로 했다.` : `${J(M.name, '이', '가')} 동맹 ${J(T.name, '을', '를')} 치기로 했다.`, k: 'betray', n: [me, x], big: 2 }); return true;
  }
  // 세월 속에서 저절로 맺힌 약속은 내가 한 것이 아니니 세월이 끝나면 없음(속국은 그대로)
  if (ISLE.on) ISLE.on('era-gap-end', () => { const S = ISLE.S; if (!S || S.player < 0) return; for (const n of S.nations) { if (!n.alive || n.id === S.player || n.vassalOf === S.player) continue; const r = S.rel[Math.min(n.id, S.player) + '_' + Math.max(n.id, S.player)] || null; if (r && r.truce > S.year && (r.ty == null || r.ty >= S.clock.from)) r.truce = S.year; } });
  /* ───────── 저쪽의 쉼 ───────── 한 전쟁에서 저쪽이 얻는 마을은 한 번에 둘(원한이면 셋, 우리가 넷 이하면 하나)까지. 그러면 여덟 해 쉬며 화해를 청함. 져도 세 해 쉼 */
  const REST = { won: 8, lost: 3 };
  if (ISLE.on) ISLE.on('battle-done', e => {
    const S = ISLE.S, q = e && e.req; if (!S || !q || q.small || q.def !== S.player || q.att < 0 || S.clock.mode === 'gap') return; const w = P().wars(S).find(z => z.id === q.war); if (!w) return; const r = e.res || {}, win = r.winner === q.att || r.winner === 'att'; if (!win) { w.rest = Math.max(w.rest || 0, S.year + REST.lost); return; } if (!e.took) return; w.got = (w.got || 0) + 1;
    const own = S.cities.filter(c => c.nation === S.player && !c.ruined).length, most = own <= 4 ? 1 : w.k === '원한' ? 3 : 2; if (w.got < most) return; w.got = 0; w.rest = S.year + REST.won; S.nations[S.player].mend = w.rest; /* 우리 병사가 빨리 모임(world.js) */ for (const a of S.armies) if (a.camp && a.nation === q.att && a.war === w.id) ISLE.Campaign.home(S, a); const E = S.nations[q.att]; if (!E || !E.alive) return; const A = P().api; if (A.offer) A.offer(S, 'peace', E.id, `${E.name}의 사절이 왔다. “우리는 얻을 만큼 얻었소. 이쯤에서 그만합시다.” 받으면 싸움이 바로 끝난다. 받지 않으면 몇 해 뒤 다시 쳐들어올 수 있다.`);
  });
  /* ───────── 전쟁 형편 한 줄 ───────── 이웃 판에서 '지금 싸우는 중이에요' 자리. 지금 정말 그럴 때만, 누를 곳이 있는 말만. 없으면 '' */
  function mood(S, id) {
    const me = S.player, w = P().wars(S).find(z => z.a === me && z.b === id || z.b === me && z.a === id); if (!w) return ''; const n = S.nations[me], E = S.nations[id], s = w.a === me ? w.score : -w.score, yr = Math.floor(S.year - w.y0), pick = l => l[(w.n || 0) % l.length];
    if ((S.flags.ppl && S.flags.ppl.offers || []).some(o => o.k === 'peace' && o.from === id)) return '저쪽이 화해를 청했어요'; if (!w.n) return w.a === me ? '싸움이 시작됐어요. 먼저 칠 수 있어요' : `${J(E.name, '이', '가')} 먼저 걸어 온 싸움이에요`; if (w.rest > S.year && s < 0) return '저쪽이 숨을 고르고 있어요. 지금 병사를 모아요';
    const hurt = P().generals ? P().generals(S, me).filter(p => p.wounded && S.year - p.wounded < 3).length : 0, pm = P().peaceMood(id), ok = pm && pm.ok;
    if (s > 14) return pick([hurt > 1 ? `우리가 앞서요. 다친 장수가 ${hurt}명 있어요` : '우리가 앞서요. 다음 마을을 칠 때예요', n.weary > 30 ? '우리가 앞서지만 모두 지쳤어요' : '우리가 앞서요', ok ? '우리가 앞서요. 화해도 받아 줄 것 같아요' : '우리가 앞서요. 저쪽은 아직 버텨요']);
    if (s < -14) return ok ? '우리가 밀려요. 화해는 받아 줄 것 같아요' : pick(['우리가 밀려요. 병사부터 모아요', '우리가 밀려요. 국경 성벽을 살펴요']); return yr > 9 ? `${yr}년째 싸우고 있어요. 서로 팽팽해요` : '서로 팽팽해요';
  }
  ISLE.WarPlan = { mood, REST, V, askHeir, heirSays, breakInfo, agree, agreed, pay, pactText, wars };
  reg();
})(typeof window !== 'undefined' ? window : globalThis);
