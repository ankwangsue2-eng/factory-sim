// 바다 건너 첫 만남: 나뉜 땅(S.wide)에서 배가 생겨 처음 오갈 수 있게 된 순간을 카드 한 장으로 알림. 못 만난 나라인지는 P.apart(people.js)만 봄
// 저장: S.flags.seaMet = { ids: [아직 못 만난 나라], q: [알릴 나라] }. 난수 안 씀
(function (root) {
  const ISLE = root.ISLE, E = () => ISLE.Events, P = () => ISLE.People, W = () => ISLE.World, J = (w, k) => ISLE.josa(w, k);
  const list = l => l.length < 3 ? l.join(', ') : `${l[0]}, ${l[1]} 밖에 ${l.length - 2}나라`, live = S => S.clock.mode === 'live' && !S.clock.hold;
  const say = (us, S, l, who) => { const t = ISLE.MEET_TEXT[l.some(i => P().raft(S, S.player, i)) ? 'near' : us ? 'us' : 'they']; return t[(Math.abs(Math.round(S.year)) + (l[0] || 0) * 3 + S.seed) % t.length].replace('{사람들}', who) + ' 이제 서로 오갈 수 있다.'; }; // 글은 events_data25.js
  const CARD = { id: 'sea_first_meet', own: 1, tag: '바깥 이웃', art: 'ship', era: [0, 6], need: [], w: 0, title: '바다 건너 첫 만남', cond: () => false,
    make(S, n) { const F = S.flags.seaMet, l = F.q.filter(i => S.nations[i] && S.nations[i].alive), nm = l.map(i => S.nations[i].name), us = W().hasTech(n, 'sail'); F.q = [];
      return { title: '바다 건너 첫 만남', n: [n.id, ...l], text: say(us, S, l, list(nm)),
        opts: [{ t: '선물을 건넨다', hint: [{ k: '이웃들', d: 2 }, { k: '식량', d: -1 }] }, { t: '손을 흔들어 인사한다', hint: [{ k: '이웃들', d: 1 }] }], data: { l } }; },
    act(S, n, i, R, d) { const l = (d.l || []).filter(x => S.nations[x] && S.nations[x].alive); for (const x of l) E().touch(S, n.id, x, i ? 6 : 16, '바다 건너 첫 만남', i ? 2 : 6); if (!i) n.food *= .94; return i ? '저쪽에서도 누군가 손을 흔들었다.' : '말은 안 통했지만, 선물을 받은 사람이 웃었다.'; } };
  E().register([CARD]);
  ISLE.addSys({ name: 'seaMeet', order: 52, tick(S) {
    if (!S.wide || S.player < 0 || ISLE.FOG === true /* 첫 만남 카드는 known_ui.js 하나로 */) return; const n = S.nations[S.player]; if (!n || !n.alive) return; const now = S.nations.filter(o => o.alive && o.id !== n.id && P().apart(S, n.id, o.id)).map(o => o.id), F = S.flags.seaMet = S.flags.seaMet || { ids: now, q: [] };
    F.met = F.met || []; for (const i of F.ids) if (!now.includes(i) && S.nations[i].alive && !F.met.includes(i)) { F.met.push(i); F.q.push(i); } F.ids = now; if (!F.q.length) return;
    if (!live(S)) return; if (S.pending.length || S.battles.length) return; F.q = F.q.filter(i => S.nations[i].alive && !P().apart(S, n.id, i)); if (F.q.length) E().pushOwn(S, n, CARD.id); } });
})(typeof window !== 'undefined' ? window : globalThis);
