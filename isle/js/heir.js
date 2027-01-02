// 이어받는 이름(스위치 ISLE.HEIR): 나라에서 한 길 다섯 칸(사백 년쯤)에 처음 닿은 마을이 이름을 남김. 전쟁 깃발, 문화 노래, 장사 장날, 농사 씨앗. 나라에 많아야 넷
// 다른 마을이 그 길 다섯 칸이 되면 이름을 이어받음. 잇는 마을이 하나도 없으면 이름은 남고 좋은 점만 쉼. 안은 meet/소장클로드/성취_이름.md
// 좋은 점은 나쁜 날에만: 깃발 = 마을을 빼앗긴 뒤 네 해 병사가 빨리 모임, 노래 = 한 왕에 한 번 갈라질 나라를 붙듦, 장날 = 싸우는 이웃과도 조금 장사, 씨앗 = 한 왕에 한 번 흉년을 그냥 넘김
// 난수 안 씀. 컴퓨터 나라도 같은 규칙. 저장: n.heir = {길: {c 고향 마을, t 이름, y 해, n 일한 수, by 마지막으로 일한 때의 왕}}
(function (root) {
  'use strict';
  const ISLE = root.ISLE = root.ISLE || {}, P = ['war', 'learn', 'trade', 'grow'], END = { war: '깃발', learn: '노래', trade: '장날', grow: '씨앗' }, J = (w, a, b) => ISLE.josa(w, a, b); if (ISLE.HEIR == null) ISLE.HEIR = true;
  const BORN = { war: '사백 년 지킨 마을에 깃발이 섰어요. 마을을 잃으면 병사가 빨리 모여요', learn: '모두가 아는 노래가 생겼어요. 나라가 갈라질 때 한 번 붙들어 줘요', trade: '이날만은 모두 여기로 모여요. 싸우는 이웃과도 장사해요', grow: '가장 잘 자란 씨앗을 모았어요. 흉년을 한 번 그냥 넘겨요' };
  const on = () => ISLE.HEIR === true && ISLE.Paths, lv = (S, c, p) => ISLE.Paths.level(S, c, p), kept = (S, n, p) => S.cities.filter(c => !c.ruined && c.nation === n.id && c.path === p && lv(S, c, p) >= 5), q = [];
  const say = (S, n, t, art, d) => { if (S.player === n.id) q.push({ t, art, d }); }, AR = { war: 'flag', learn: 'song', trade: 'market', grow: 'seed' };
  // 처음 닿은 마을 = 그 길을 가장 오래 걸은 마을
  function make(S, n, p) { const l = kept(S, n, p); if (!l.length || n.heir && n.heir[p]) return null; const c = l.reduce((a, b) => ISLE.Paths.years(b, p) > ISLE.Paths.years(a, p) ? b : a); n.heir = n.heir || {}; return n.heir[p] = { c: c.id, t: `${c.name} ${END[p]}`, y: Math.round(S.year), n: 0 }; }
  const awake = (S, n, p) => !!(on() && n && n.heir && n.heir[p] && kept(S, n, p).length);
  const once = (S, n, p) => { if (!awake(S, n, p)) return null; const h = n.heir[p]; if (h.by === n.ruler) return null; h.by = n.ruler; h.n++; return h; };
  const write = (S, n, t) => { const L = ISLE.World && ISLE.World.log; if (L) L(S, { t, k: '문화', n: [n.id] }); };
  const seed = (S, n) => { const h = once(S, n, 'grow'); if (!h) return false; say(S, n, `${J(h.t, '으로', '로')} 흉년을 넘겼어요`, 'nhseed', `${h.y < 0 ? '기원전 ' + -h.y : h.y}년부터 아껴 온 씨앗이에요`); write(S, n, `${J(n.name, '은', '는')} 아껴 둔 ${J(h.t, '을', '를')} 심어 흉년을 넘겼다.`); return true; };
  const song = (S, n, l) => { const h = once(S, n, 'learn'); if (!h) return false; n.unity = Math.min(100, n.unity + 12); for (const c of l || []) if (c.loyal < 55) c.loyal = Math.min(55, c.loyal + 20); say(S, n, `${J(h.t, '으로', '로')} 마음을 모았어요`, 'nhsong', '갈라질 뻔한 나라가 하나로 남았어요'); write(S, n, `${n.name} 사람들이 ${J(h.t, '을', '를')} 함께 부르고 갈라서지 않기로 했다.`); return true; };
  const flag = (S, n) => { if (!awake(S, n, 'war') || n.mend > S.year + 3) return; const h = n.heir.war; n.mend = Math.max(n.mend || 0, S.year + 4); h.n++; say(S, n, `${h.t} 아래 다시 모여요`, 'nhflag', '네 해 동안 병사가 빨리 모여요'); };
  const fair = (S, n) => awake(S, n, 'trade') ? .02 : 0;
  // 한 해에 한 번만 봄. 옛 저장은 처음에 조용히 넣음
  function tick(S) { if (!on() || S.tick % 4 !== 2) return; const quiet = !S.flags.heir; S.flags.heir = 1; for (const n of S.nations) if (n.alive && !n.camp) for (const p of P) { const h = make(S, n, p); if (h && !quiet) { say(S, n, `${h.t}!`, 'nm' + AR[p], BORN[p]); write(S, n, `${n.name}의 ${J(h.t, '이', '가')} 이름을 남겼다.`); } } show(S); }
  function show(S) { if (!q.length || S.clock && S.clock.mode === 'gap') return; const U = ISLE.UI; if (!U || !U.toast || typeof document === 'undefined') { q.length = 0; return; } if (document.querySelector('#modal,.uwin,.ld-s,#mo5') || document.body.classList.contains('lfon')) return; const m = q.shift(); if (ISLE.Menu5 && ISLE.MENU5 === true && ISLE.Menu5.moment) ISLE.Menu5.moment(m); else U.toast(m.t); }
  // 마을에 적을 한 줄. 고향이면 "○○ 깃발의 고향", 잇는 마을이면 "○○ 깃발을 이어요"
  const line = (S, c) => { const n = S.nations[c.nation]; if (!on() || !n || lv(S, c, c.path) < 5) return ''; const h = n.heir && n.heir[c.path]; return !h ? '' : h.c === c.id ? `${h.t}의 고향` : `${J(h.t, '을', '를')} 이어요`; };
  const list = (S, n) => !on() || !n || !n.heir ? [] : P.filter(p => n.heir[p]).map(p => ({ p, t: n.heir[p].t, y: n.heir[p].y, n: n.heir[p].n, k: kept(S, n, p).length }));
  // 역사책 끝 장의 한 줄: 깨어 있는 것 가운데 가장 오래된 것
  const LAST = { war: (h, m) => h.n ? `${J(h.t, '은', '는')} ${h.n}번 지고도 ${m} 나부낀다.` : `${J(h.t, '은', '는')} ${m} 나부낀다.`, learn: (h, m) => `${J(h.t, '은', '는')} ${m} 들린다.${h.n ? ` 나라는 ${h.n}번 하나로 남았다.` : ''}`, trade: (h, m) => `${J(h.t, '은', '는')} 싸움 속에서도 ${m} 열린다.`, grow: (h, m) => h.n ? `${J(h.t, '은', '는')} 흉년을 ${h.n}번 넘기고 ${m} 자란다.` : `${J(h.t, '은', '는')} ${m} 자란다.` };
  const last = (S, n) => { const l = list(S, n); if (!l.length) return ''; const a = l.filter(h => h.k).sort((x, y) => x.y - y.y)[0]; return a ? LAST[a.p](a, `마을 ${a.k}곳에서`) : `${J(l[0].t, '은', '는')} 잠들었지만 이름은 이 책에 남았다.`; };
  if (ISLE.addSys) ISLE.addSys({ name: 'heir', order: 18.5, tick }); ISLE.Heir = { on, seed, song, flag, fair, line, list, last, make, awake, END };
})(typeof window !== 'undefined' ? window : globalThis);
