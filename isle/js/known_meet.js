// 첫 만남 카드(구름이 걷힌 다음 틱에) 와 한 줄 소식. 만났는지는 known.js 가 정함. 난수 안 씀
(function (root) {
  const ISLE = root.ISLE, E = () => ISLE.Events, P = () => ISLE.People, W = () => ISLE.World, J = (w, a, b) => ISLE.josa(w, a, b), nat = (S, i) => S.nations[i];
  const T = { near: ['들판 너머에서 낯선 연기가 올랐다. {N} 사람들이 이쪽을 보고 서 있었다.', '나물 캐던 아이가 낯선 말을 하는 사람을 만났다. {N에서} 왔다고 했다.', '샘터에서 두 마을 사람이 마주쳤다. 저쪽은 {N} 사람이라고 했다.'], border: ['새로 세운 울타리 맞은편에 {N}의 울타리가 있었다.', '밭 끝을 넓히다 보니 {N} 사람들의 밭과 맞닿았다.'], sea: ['수평선에서 배 한 척이 다가왔다. {N} 사람들이었다.', '바닷가에 처음 보는 배가 닿았다. {N에서} 왔다고 했다.'], go: ['보냈던 사람들이 돌아왔다. 산 너머에 {N이} 있었다고 한다.', '떠났던 사람이 낯선 선물을 들고 돌아왔다. {N} 사람들이 준 것이다.'] };
  const fill = (t, n) => t.replace('{N에서}', n + '에서').replace('{N이}', J(n, '이', '가')).replace(/\{N\}/g, n);
  const CARD = { id: 'known_meet', own: 1, tag: '바깥 이웃', art: 'treaty', era: [0, 6], need: [], w: 0, title: '처음 만난 사람들', cond: () => false,
    make(S, n) { const K = S.flags.known, q = K.card, m = q && nat(S, q.id); if (!m) return null; const l = T[q.how] || T.near; return { title: `처음 만난 ${m.name}`, n: [n.id, m.id], text: fill(l[(S.seed + m.id * 3 + n.id) % l.length], m.name) + ' 이제 서로 오갈 수 있다.', opts: [{ t: '선물을 건넨다', hint: [{ k: m.name, d: 2 }, { k: '식량', d: -1 }] }, { t: '손을 흔들어 인사한다', hint: [{ k: m.name, d: 1 }] }], data: { l: [m.id] } }; },
    act(S, n, i, R, d) { for (const x of (d && d.l || []).filter(x => nat(S, x) && nat(S, x).alive)) E().touch(S, n.id, x, i ? 6 : 16, '처음 만난 날', i ? 2 : 6); if (!i) n.food *= .94; return i ? '저쪽에서도 누군가 손을 흔들었다.' : '말은 안 통했지만, 선물을 받은 사람이 웃었다.'; } };
  E().register([CARD]); const say = t => ISLE.emit('known-say', { t });
  ISLE.addSys({ name: 'knownMeet', order: 52, tick(S) { const K = S.flags.known; if (ISLE.FOG !== true || !K || K.all || S.player < 0 || S.clock.mode !== 'live' || S.clock.hold) return; const n = nat(S, S.player); if (!n || !n.alive) return;
    if (K.gq) { say(K.gq > 1 ? `세월 사이 ${K.gq}나라를 새로 만났어요.` : '세월 사이 새 나라를 만났어요.'); delete K.gq; } if (!K.q || !K.q.length || K.q[0].t >= S.tick || S.pending.length || S.battles.length) return; const q = K.q.shift(), m = nat(S, q.id); if (!m || !m.alive) return;
    if (T[q.how]) { K.card = q; E().pushOwn(S, n, CARD.id); } else say(q.how === 'news' ? `전신과 신문으로 ${m.name} 소식이 왔어요.` : q.how === 'war' ? `${J(m.name, '이라는', '라는')} 나라를 알게 됐어요.` : `${m.name} 사람들이 먼저 찾아왔어요.`); } });
})(typeof window !== 'undefined' ? window : globalThis);
