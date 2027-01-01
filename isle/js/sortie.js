// ISLE.Sortie — 출전 준비 셈 (화면은 sortie_ui.js). meet/출전/결론.md
//  마을 수 → 나가는 사람 수, 이름 있는 병사(n.men, 우리 나라만 많아야 24명), 싸울 곳, 이 모두를 싸움 부탁(req.sortie)에 적음.
//  보기 함수(seats view places mods chance)는 상태·난수를 안 바꿈. 바꾸는 것은 muster·go·start·settle뿐.
//  seats(S,나라)→수  spots(S,마을)→[{k,t,cap,field,x,y,good,win}]  plan(S,나라,마을)→계획  chance(S,계획)→0~1  go(S,계획)→싸움이 날 때까지 적어 둠
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, J = (w, a, b) => ISLE.josa(w, a, b), cl = (v, a, b) => v < a ? a : v > b ? b : v, P = () => ISLE.People;
  const SEATS = [[20, 12], [13, 10], [8, 9], [4, 7], [0, 6]], HEROES = 4, KEEP = 24, OLD = 50; // [마을 수, 나가는 사람]
  const PARTS = [['few', '적게', .5], ['mid', '중간', .75], ['all', '모두', 1]];
  // 싸울 곳: cap 한꺼번에 서는 수. wide=사람 많은 쪽이 얻는 몫(마이너스면 적은 쪽), rest는 지키는 쪽 몫
  const SPOT = {
    front: { t: '마을 앞', cap: 8, d: '지키는 쪽이 유리해요' }, field: { t: '넓은 들', cap: 8, f: 'plain', love: 'fast', d: '사람 많은 쪽, 말 탄 쪽이 유리' }, pass: { t: '좁은 고개', cap: 6, f: 'hill', love: 'range', d: '사람 적은 쪽, 활 든 쪽이 유리' },
    forest: { t: '숲', cap: 8, f: 'forest', love: 'range', d: '활 든 쪽, 숨는 쪽이 유리' }, coast: { t: '바닷가', cap: 8, f: 'coast', d: '지키는 쪽이 유리해요' }
  };
  const nat = (S, i) => S.nations[i], towns = (S, n) => S.cities.filter(c => c.nation === n && !c.ruined), town = (S, i) => S.cities.find(c => c.id === i);
  const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
  const war = (S, c) => ISLE.Paths && ISLE.Paths.level ? ISLE.Paths.level(S, c, 'war') : c.path === 'war' ? 2 : 0;
  const seatsOf = n => SEATS.find(q => n >= q[0])[1], seats = (S, n) => seatsOf(towns(S, n).length);
  const sendMax = (S, n) => { const N = nat(S, n), a = N.army || 0; let m = null; try { m = P().sendMax && S === ISLE.S ? P().sendMax(n) : null; } catch (e) { } return m && m.send != null ? m : { send: Math.round(a * .6), stay: Math.round(a) - Math.round(a * .6), guard: Math.round(a * .7) }; };

  /* ───────── 이름 있는 병사 ───────── 한 사람 {i 번호, n 이름, x 성별, c 마을, b 태어난 해, k 병과, v 싸운 수, w 다친 해, l:[[해,글 번호,말]]} */
  const SYL = [['가바도고무두브그하보다우', '르라로그단벤스몬딘갈', ['크', '단', '렌', '몬', '빈'], ['아', '나', '린', '하', '네']], ['리세미나아이오유로벨시에', '에리레엘솔노비네안르', ['르', '손', '론', '덴', '빈'], ['루', '나', '메', '사', '엘']], ['해달솔별늘새참온빛들물한', '마루나래바람솔찬결샘이', ['돌', '찬', '범', '겸', '울'], ['비', '꽃', '슬', '봄', '연']], ['카쿠타자키토니우차파', '투나비카루무렐자코리', ['트', '칸', '릭', '딘', '한'], ['야', '린', '샤', '니', '이']], ['세시사셀수신소자슈스', '나온브리에테레벨르아', ['크', '반', '빈', '턴', '드'], ['라', '네', '린', '하', '메']], ['마오이아모우나레와누하', '누로무아레와이히나루', ['투', '키', '탄', '빈', '온'], ['에', '리', '히', '미', '엘']], ['페벨팔베필브파보폴플바', '르트루른렌엘리스도로', ['도', '겐', '온', '슨', '몬'], ['타', '나', '메', '네', '니']], ['호치차훈초헤하찬히추홀체', '란무테아추드엘린루마', ['투', '곤', '단', '진', '빈'], ['이', '화', '아', '린', '은']]];
  const BAD = /시바|시발|보지|자지|병신|새끼|지랄|니미|섹스|자위|성기|창녀|히틀|나치|네로|시저|간디|(.)\1/;
  const KIN = ['어머니, 누이동생 하나', '아버지, 형 둘', '할머니 한 분', '아내, 어린 딸 하나', '아내, 아들 둘', '어머니, 남동생 둘', '혼자 살아요', '부모님, 누나 하나'], KINF = ['어머니, 남동생 하나', '아버지, 오빠 둘', '할머니 한 분', '남편, 어린 딸 하나', '남편, 아들 둘', '어머니, 여동생 둘', '혼자 살아요', '부모님, 언니 하나'];
  const WORK = { war: ['마을 파수꾼', '활 만드는 집 일꾼', '무술 배우는 사람', '말 돌보는 사람'], learn: ['글 배우는 사람', '종이 만드는 사람', '집 짓는 사람', '노래하는 사람'], trade: ['짐꾼', '뱃사람', '시장 일꾼', '수레 모는 사람'], grow: ['농부', '양치기', '방앗간 일꾼', '어부'] }, WORK0 = ['사냥꾼', '열매 모으는 사람', '돌 다듬는 사람', '고기잡이'];
  const LINE = ['처음 싸움에 나갔다', '이기고 돌아왔다', '지고도 살아 돌아왔다', '별을 하나 더 받았다', '다쳐서 한 해를 쉬었다', '쓰러진 형제의 뒤를 이었다'];
  const styleOf = N => (N && N.sty != null ? N.sty : N ? N.id : 0) % SYL.length;
  // 살아 있는 사람과 겹치지 않게, 되도록 첫 두 글자도 다르게
  function nameFor(S, N, sex, seed, used) { const y = SYL[styleOf(N)], e = y[sex === 'f' ? 3 : 2], h2 = new Set([...used].map(t => t.slice(0, 2))); let ok = ''; for (let k = 0; k < 80; k++) { const a = hash(seed + '/' + k), s = y[0][a % y[0].length] + y[1][(a >>> 7) % y[1].length] + e[(a >>> 15) % e.length]; if (BAD.test(s) || used.has(s)) continue; ok = ok || s; if (!h2.has(s.slice(0, 2))) { ok = s; break; } } ok = ok || y[0].slice(0, 2) + (hash(seed) % 90 + 10); used.add(ok); return ok; }
  const Un = () => ISLE.Units && ISLE.Units.on() ? ISLE.Units : null, mineM = (S, m) => S.player >= 0 && (nat(S, S.player).men || []).includes(m); // 부대 뽑기(units.js). 꺼져 있으면 아래 모두 옛 그대로
  const stars = m => Un() && ISLE.S && mineM(ISLE.S, m) ? (u => u ? Un().starOf(u, ISLE.S) : 0)(Un().unitOf(ISLE.S, m.i)) : P() && P().stars ? P().stars({ vet: m.v || 0, kills: 0 }) : m.v > 4 ? 2 : m.v > 1 ? 1 : 0;
  const ageOf = (S, m) => Math.max(0, Math.floor(S.year) - m.b), hurt = (S, m) => m.w != null && S.year - m.w < 1, fit = (S, m) => ageOf(S, m) < OLD && !hurt(S, m) && !(Un() && mineM(S, m) && !Un().unitOf(S, m.i));
  const KINDS = ['guard', 'range', 'melee', 'fast', 'guard', 'siege', 'range', 'melee', 'medic'];
  const canK = (S, N, k) => k === 'range' ? N.era > 0 || !P().bow || P().bow(S, 0) : k === 'siege' ? N.era > 0 : true;
  // 명부 채우기: 마을마다 한 사람(전쟁 마을 3칸부터 둘). 세월이 훌쩍 흐르면 저절로 모두 새 사람
  function muster(S, nid) {
    const N = nat(S, nid), want = Un() && nid === S.player ? Un().seats(S, nid) + 6 : Math.min(KEEP, seats(S, nid) + 6), ts = towns(S, nid).sort((a, b) => war(S, b) - war(S, a) || b.pop - a.pop || a.id - b.id); if (!ts.length) return N.men || [];
    const l = (N.men || []).filter(m => ageOf(S, m) < OLD && ts.some(c => c.id === m.c)), used = new Set(S.people.filter(p => p.died == null).map(p => p.name).concat(l.map(m => m.n))); let g = 0;
    const has = c => l.filter(m => m.c === c.id).length; for (let round = 1; l.length < want && round < 9; round++) for (const c of ts) { if (l.length >= want) break; if (has(c) >= round + (war(S, c) > 2 ? 1 : 0) || g++ > 80) continue; l.push(fresh(S, N, c, used, l)); }
    if (Un() && nid === S.player) Un().seat(S, N, l, (c, k) => fresh(S, N, c, used, l, { k }));
    return N.men = l;
  }
  function fresh(S, N, c, used, l, o) { const i = N.menI = (N.menI || 0) + 1, h = hash(S.seed + '|' + N.id + '|' + c.id + '|' + i), x = h % 5 < 2 ? 'f' : 'm', ks = KINDS.filter(k => canK(S, N, k)), cnt = k => l.filter(m => m.k === k).length / KINDS.filter(q => q === k).length; return Object.assign({ i, n: nameFor(S, N, x, h, used), x, c: c.id, b: Math.floor(S.year) - 17 - (h >>> 7) % 20, k: ks.slice().sort((a, b) => cnt(a) - cnt(b) || KINDS.indexOf(a) - KINDS.indexOf(b))[0], v: 0, l: [] }, o); }
  // 한 사람의 모든 것(화면용)
  function about(S, m, nid) { const N = nat(S, nid == null ? S.player : nid), c = town(S, m.c), h = hash(m.n + m.i), w = N.era < 1 ? WORK0 : WORK[c && c.path] || WORK.grow, lv = c ? war(S, c) : 0, st = stars(m); return { name: m.n, age: ageOf(S, m), home: c ? c.name : '', homeS: c && lv ? `전쟁 마을 ${lv}칸` : '', kin: (m.x === 'f' ? KINF : KIN)[m.kin != null ? m.kin : h % 8], work: w[(h >>> 5) % w.length], fights: m.v || 0, stars: st, job: ISLE.clsName(m.k, N.era), k: m.k, hurt: hurt(S, m), life: (m.l || []).map(e => ({ y: e[0], t: LINE[e[1]] + (e[2] ? ` (${e[2]})` : '') })) }; }

  /* ───────── 대장간과 무기 ───────── n.arms={melee,guard,range} 쌓은 몫, 말은 n.herd. c.forge=1, 짓는 중 c.forgeUp={y0,y1}, n.armsY 마지막으로 센 해, n.make 만들 무기('auto') */
  const ARM = { most: 12, towns: 3, cost: .6, years: 3, gift: 2, per: [2, 2, 2, 1.5, 1.5, 1], noOre: 2, gap: 10, keep: .5 }; // per: 전쟁 마을 칸마다 한 사람 몫에 걸리는 해
  const WK = ['melee', 'guard', 'range', 'fast'], ORE = [0, 1, 2, 2, 3, 4, 4], ORET = ['', '구리', '쇠', '석탄', '석유'], FNAME = ['돌 다듬는 터', '대장간', '대장간', '대장간', '무기 공장', '군수 공장', '군수 공장'];
  const WN = { melee: ['돌도끼', '칼', '칼', '칼', '총검', '기관총', '소총'], guard: ['돌창', '창', '창', '긴 창', '총과 방패벽', '기관총 진지', '미사일'], range: ['활', '활', '석궁', '총', '소총', '저격총', '저격총'], fast: ['사냥개', '말', '말', '말', '말', '차', '장갑차'] }, BEAT = { melee: 'guard', guard: 'fast', fast: 'range', range: 'melee' }, FOE = { melee: '칼 든 사람', guard: '창 든 사람', range: '활 든 사람', fast: '말 탄 사람' };
  const wname = (S, k) => WN[k][me_(S).era], me_ = S => nat(S, S.player), forgeName = S => FNAME[me_(S).era], oreOf = N => { const k = ORE[N.era]; return { k, t: ORET[k] || '', n: k ? (N.ores || [])[k] || 0 : 0, ok: !k || (N.ores || [])[k] > 0 }; };
  const forges = (S, nid) => towns(S, nid).filter(c => c.forge || c.forgeUp && S.year >= c.forgeUp.y1), perOf = (S, N, c, lv) => ARM.per[cl(lv == null ? war(S, c) : lv, 0, 5)] * (oreOf(N).ok ? 1 : ARM.noOre);
  const stock = (S, k) => { const N = me_(S); return k === 'fast' ? horseOk(S, N) ? N.herd || 0 : 0 : Math.floor((arsenal(S).arms || {})[k] || 0); }, horseOk = (S, N) => N.era > 0 && (!N.techs || N.techs.includes('horse') || N.techs.includes('cav'));
  // 지금까지 만든 것을 셈(상태는 안 바꿈). 세월이 흐른 때는 많아야 열 해
  function arsenal(S) { const N = me_(S), A = Object.assign({ melee: ARM.gift, guard: ARM.gift, range: ARM.gift }, N.arms || {}), fs = forges(S, N.id); let old = N.armsE != null && N.armsE < N.era; if (old) for (const k in A) A[k] = Math.floor(A[k] * ARM.keep); if (!canK(S, N, 'range')) A.range = 0; const ks = ['melee', 'guard', 'range'].filter(k => canK(S, N, k)), sum = () => ks.reduce((a, k) => a + A[k], 0); let w = 0; for (const c of fs) { const y0 = Math.max(N.armsY != null ? N.armsY : S.year, c.forge ? -1e9 : c.forgeUp.y1); w += Math.min(ARM.gap, Math.max(0, S.year - y0)) / perOf(S, N, c); } let left = w + (N.armsF || 0); while (left >= 1 && sum() < ARM.most) { const k = ks.includes(N.make) ? N.make : ks.slice().sort((a, b) => A[a] - A[b])[0]; A[k]++; left--; } return { arms: A, rest: sum() >= ARM.most ? 0 : left }; }
  function tally(S) { const N = me_(S), q = arsenal(S); N.arms = q.arms; N.armsF = q.rest; N.armsY = S.year; N.armsE = N.era; for (const c of towns(S, N.id)) if (c.forgeUp && S.year >= c.forgeUp.y1) { c.forge = 1; delete c.forgeUp; } return N.arms; }
  function setMake(S, k) { tally(S); me_(S).make = k; }
  function forgeInfo(S, cid) { // 마을 판의 단추와 대장간 화면이 읽음. 보기만
    const c = town(S, cid), N = me_(S), Wd = ISLE.World, t = forgeName(S); if (!c || c.nation !== N.id) return { ok: false, why: '우리 마을이 아니에요.', t }; const has = !!(c.forge || c.forgeUp && S.year >= c.forgeUp.y1), up = !has && c.forgeUp ? { left: Math.max(1, Math.ceil(c.forgeUp.y1 - S.year)) } : null, n = towns(S, N.id).filter(z => z.forge || z.forgeUp).length, lv = war(S, c), per = perOf(S, N, c), nx = [lv + 1, lv + 2].find(l => l < 6 && ARM.per[l] < ARM.per[lv]), cost = Wd && Wd.income ? Math.round(Wd.income(S, N.id) * ARM.cost) : 0;
    let why = ''; if (has) why = '벌써 있어요.'; else if (up) why = `${up.left}년 뒤에 다 지어요.`; else if (N.camp) why = '먼저 첫 움막을 지어요.'; else if (!c.capital && lv < 2) why = '전쟁 마을 2칸이나 도읍에만 지을 수 있어요.'; else if (n >= ARM.towns) why = `한 나라에 ${ARM.towns}곳까지예요.`; else if (Wd && Wd.pay) { const e = Wd.pay(S, N.id, ARM.cost, true); if (e) why = e; }
    const o = oreOf(N), a10 = 10 / per, all = forges(S, N.id).reduce((a, z) => a + 10 / perOf(S, N, z), 0); return { ok: !why, why, has, up, t, city: cid, cost, years: ARM.years, lv, per, next: nx ? { lv: nx, per: perOf(S, N, c, nx) } : null, ore: o, oreX: ARM.noOre, n, most: ARM.towns, ten: a10, tenAll: all, sub: has ? `무기 하나에 ${per}년` : up ? `${up.left}년 남음` : `10년에 무기 ${Math.round(all * 10) / 10} → ${Math.round((all + a10) * 10) / 10}개` };
  }
  function buildForge(S, cid) { const q = forgeInfo(S, cid); if (!q.ok) return { ok: false, msg: q.why }; tally(S); const e = ISLE.World.pay(S, S.player, ARM.cost); if (e) return { ok: false, msg: e }; const c = town(S, cid); c.forgeUp = { y0: S.year, y1: S.year + ARM.years }; ISLE.emit('city', { id: cid, how: 'work', kind: 'forge' }); return { ok: true, msg: `${c.name}에 ${J(q.t, '을', '를')} 짓기 시작했어요. ${ARM.years}년 걸려요.` }; }
  // 저쪽 병과 수(살펴본 나라만)
  function foeKinds(S, q, force) { const me = sideOf(S, q), o = me === 'att' ? 'def' : 'att', id = q[o]; let ok = force || me === 'def'; if (!ok) try { const f = P().nationFacts(id); ok = f && f.lv !== 'none'; } catch (e) { } const c = { melee: 0, guard: 0, range: 0, fast: 0 }; for (const k of (q.sortie.men[o] || []).map(m => m.k).concat((q[o + 'Heroes'] || []).map(i => (P().get(S, i) || {}).cls))) if (c[k] != null) c[k]++; return { ok, c, top: WK.slice().sort((a, b) => c[b] - c[a])[0] }; }
  // 무기 나누기. p.give={melee:2,…} 없으면 저절로: 저쪽에 강한 무기부터, 안 살폈으면 고르게
  function giveAuto(S, p) { const have = {}, g = {}; for (const k of WK) { have[k] = stock(S, k); g[k] = 0; } const men = p.men.map(i => manOf(S, i)).filter(m => m && WK.includes(m.k)); let w = null; const z = Object.assign({}, p, { give: g }), q = draft(S, z), f = foeKinds(S, q); if (f.ok) w = f.c; for (let i = 0; i < men.length; i++) { const ks = WK.filter(k => have[k] > g[k]); if (!ks.length) break; const sc = k => (w ? (w[BEAT[k]] || 0) * 1.2 - WK.filter(b => BEAT[b] === k).reduce((a, b) => a + (w[b] || 0), 0) * .6 : 0) - g[k] * (w ? 1.1 : 2) + men.filter(m => m.k === k).length * .3; g[ks.sort((a, b) => sc(b) - sc(a))[0]]++; } return g; }
  function armed(S, p) { // {사람 번호: [병과, 새 무기인가]}. 제 무기를 쓰던 사람부터 받음
    if (Un()) { const o = {}; for (const i of p.men) { const m = manOf(S, i), u = m && Un().unitOf(S, i); if (m) o[i] = [m.k, u && Un().fresh(S, u) ? 1 : 0]; } return o; }
    const o = {}, men = p.men.map(i => manOf(S, i)).filter(Boolean), g = Object.assign({}, p.give || {}); for (const m of men) if (!WK.includes(m.k)) o[m.i] = [m.k, 1]; for (const m of men) if (!o[m.i] && g[m.k] > 0) { g[m.k]--; o[m.i] = [m.k, 1]; } for (const m of men) if (!o[m.i]) { const k = WK.find(k => g[k] > 0); if (k) { g[k]--; o[m.i] = [k, 1]; } else o[m.i] = [m.k, 0]; } return o; }

  /* ───────── 싸울 곳 ───────── */
  const KIND = { 2: 'coast', 3: 'field', 4: 'forest', 5: 'pass', 6: 'pass' }; // S.terrain 값
  function spots(S, cid) { // 마을 앞 + 둘레 네 칸에서 가장 많은 땅 둘
    const c = town(S, cid), W = ISLE.W, n = {}, at = {}; if (!c) return []; if (S.terrain) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const X = c.x + x, Y = c.y + y, i = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= ISLE.H) continue; const k = S.river && S.river[i] ? 'field' : KIND[S.terrain[i]] || (S.terrain[i] > 7 && S.terrain[i] < 10 ? 'field' : 0); if (!k) continue; n[k] = (n[k] || 0) + 1; if (!at[k]) at[k] = [X, Y]; }
    return ['front'].concat(Object.keys(n).filter(k => n[k] > 2).sort((a, b) => n[b] - n[a] || a.localeCompare(b)).slice(0, 2)).map(k => Object.assign({ k, n: n[k] || 0 }, SPOT[k], k === 'front' && c.wall ? { t: '마을 앞 성벽' } : null));
  }

  /* ───────── 계획 ───────── {x 상대, city, pct 'few|mid|all', place, lead, ids:[장수], men:[병사 번호]} 또는 지킬 때 {q} */
  const sendOf = (S, p) => { const t = sendMax(S, S.player); return Math.round(t.send * part(p)); }, spotOf = p => p.place && p.place !== 'front' ? { k: p.place, field: SPOT[p.place].f, t: SPOT[p.place].t } : null;
  // 치러 갈 때의 싸움 부탁: people.js 것이 있으면 그대로(확률이 치기 창과 같게)
  function req0(S, p) { const opt = { send: sendOf(S, p), spot: spotOf(p), raw: 1 }, D = nat(S, p.x), A = nat(S, S.player), c = town(S, p.city); let q = null; try { q = P().hitReq ? P().hitReq(p.x, p.city, p.lead, opt) : null; } catch (e) { console.error('출전', e); } if (q) return JSON.parse(JSON.stringify(q)); const h = (n, k) => P().generals(S, n).filter(g => !g.wounded && !(g.captiveOf >= 0) && !g.ruler && S.year - g.born >= 16 && S.year - g.born < 68).sort((a, b) => b.level + b.fame * .3 - a.level - a.fame * .3).slice(0, k).map(g => g.id); return { att: A.id, def: p.x, city: opt.spot ? null : p.city, attHeroes: h(A.id, 4), defHeroes: h(p.x, 4), attTroops: opt.send, defTroops: opt.spot ? Math.round(D.army * .6) : sendMax(S, p.x).guard, eraA: A.era, eraD: D.era, field: opt.spot ? opt.spot.field : D.era >= 5 && c.wall ? 'trench' : 'plain' }; }
  const sideOf = (S, q) => q.att === S.player ? 'att' : 'def';
  function plan(S, x, cid) { muster(S, S.player); const q = req0(S, { x, city: cid, pct: 'all', place: 'front' }); return fill(S, { x, city: cid, pct: 'all', place: 'front', ids: q.attHeroes.slice(0, HEROES), men: null }); }
  function planDef(S, q) { return fill(S, { q, pct: 'all', place: 'front', ids: q.defHeroes.slice(0, HEROES), men: null }); }
  const part = p => (PARTS.find(a => a[0] === p.pct) || PARTS[2])[2], count = (S, p, pct) => Math.max(3, Math.ceil(seats(S, S.player) * part(pct ? { pct } : p)));
  function fill(S, p) { // 사람 자리를 저절로 채움: 병과가 고르게, 그다음 별 많은 사람
    const n = p.only || count(S, p), all = (nat(S, S.player).men || []).filter(m => fit(S, m) && (!Un() || p.q && p.q.camp || !Un().away(S, m.i))); p.ids = p.ids.slice(0, Math.min(HEROES, n)); const k = n - p.ids.length, pick = []; const old = (p.men || []).map(i => all.find(m => m.i === i)).filter(Boolean); for (const m of old) if (pick.length < k) pick.push(m);
    const rest = all.filter(m => !pick.includes(m)).sort((a, b) => stars(b) - stars(a) || b.v - a.v || a.i - b.i), c = q => pick.filter(m => m.k === q).length + p.ids.filter(i => (P().get(S, i) || {}).cls === q).length; while (pick.length < k && rest.length) { const m = rest.reduce((b, q) => c(q.k) * 2 - stars(q) < c(b.k) * 2 - stars(b) ? q : b, rest[0]); pick.push(m); rest.splice(rest.indexOf(m), 1); }
    p.men = pick.map(m => m.i); if (!p.hand) p.give = giveAuto(S, p); return p;
  }
  const manOf = (S, i) => (nat(S, S.player).men || []).find(m => m.i === i), bench = (S, p) => (nat(S, S.player).men || []).filter(m => fit(S, m) && !p.men.includes(m.i));
  function swap(S, p, out, into) { const k = p.men.indexOf(out); if (k < 0 || !bench(S, p).some(m => m.i === into)) return false; p.men[k] = into; return true; }
  const card = (S, m, a) => ({ id: m.i, name: m.n, k: a ? a[0] : m.k, star: stars(m), home: (town(S, m.c) || {}).name || '', sex: m.x, arm: a ? a[1] : 1 });
  // 상대 병사: 저장하지 않고 그 자리에서
  function foeMen(S, nid, n, seed) { const N = nat(S, nid), ts = N ? towns(S, nid) : []; if (!ts.length) return []; const used = new Set(S.people.filter(p => p.died == null).map(p => p.name).concat((nat(S, S.player) || {}).men ? nat(S, S.player).men.map(m => m.n) : [])), ks = Un() ? Un().mix(S, nid) : KINDS.filter(k => canK(S, N, k)), off = hash(nid + '|' + seed) % ks.length, guns = Math.max(2, towns(S, nid).filter(c => war(S, c) > 0 && c.path === 'war').length); let g = 0; return Array.from({ length: n }, (_, i) => { const h = hash(nid + '|' + seed + '|' + i), x = h % 5 < 2 ? 'f' : 'm'; return { id: -1 - i - nid * 20, name: nameFor(S, N, x, h, used), k: ks[(off + i) % ks.length], star: 0, home: ts[h % ts.length].name, sex: x, arm: WK.includes(ks[(off + i) % ks.length]) ? g++ < guns ? 1 : 0 : 1 }; }); }
  // 계획을 싸움 부탁에 적음. 난수 없음
  const BASE = ['city', 'near', 'field', 'attTroops', 'defTroops'], baseOf = q => { const o = {}; for (const k of BASE) if (q[k] !== undefined) o[k] = q[k]; return o; };
  const clean = q => { const z = JSON.parse(JSON.stringify(q)), b = q.sortie && q.sortie.base; if (b) { for (const k of BASE) if (b[k] === undefined) delete z[k]; else z[k] = b[k]; } delete z.sortie; delete z.mods; return z; }; // 곳을 고르기 전의 처음 부탁
  function apply(S, q, p) {
    const me = sideOf(S, q), o = me === 'att' ? 'def' : 'att', s = { n: {}, men: {}, place: p ? p.place : 'front', cap: SPOT[p ? p.place : 'front'].cap, v: 1, base: baseOf(q) }, oh = q[o + 'Heroes'];
    if (p) q[me + 'Heroes'] = p.ids.slice();
    s.n[me] = p ? p.ids.length + p.men.length : seats(S, q[me]); { const a = p ? armed(S, p) : null; s.men[me] = p ? p.men.map(i => manOf(S, i)).filter(Boolean).map(m => card(S, m, a[m.i])) : []; } s.n[o] = nat(S, q[o]) ? seats(S, q[o]) : Math.max(4, oh.length); s.men[o] = foeMen(S, q[o], Math.max(0, s.n[o] - Math.min(oh.length, s.n[o])), (q.city != null ? q.city : p && p.city != null ? p.city : q.near));
    if (s.place !== 'front') { if (q.city != null) { q.near = q.city; q.city = null; if (me === 'def') q.defTroops = Math.max(10, Math.round(q.defTroops * 6 / 7)); } q.field = SPOT[s.place].f; } s.air = { att: airOf(S, q.att, q), def: airOf(S, q.def, q) }; if (ISLE.Seasky) s.air = ISLE.Seasky.air(S, q, s.air); q.sortie = s; q.mods = mods(S, q); return q;
  }
  // 하늘 도움: 대전 시대부터, 싸울 곳에서 20칸 안의 우리 편 비행장 수
  function airOf(S, nid, q) { const N = nat(S, nid), c = town(S, q.city != null ? q.city : q.near); return !N || N.era < 5 || !c ? 0 : towns(S, nid).filter(t => (t.specials || []).includes('airport') && Math.hypot(t.x - c.x, t.y - c.y) <= MOD.fly).length; }
  // 이길 확률 셈에 곱할 몫(people.js calc·견주기 표가 q.mods를 읽음, v=우리 힘에 곱함). 사람 수는 병사 수로 이미 들어 있어 따로 안 곱함
  function mods(S, q) {
    const s = q && q.sortie, l = []; if (!s || !s.n) return l; const me = sideOf(S, q), o = me === 'att' ? 'def' : 'att', sp = SPOT[s.place]; weapon(S, q, l); if (Un()) { const a = Un().forge(S, q[me]), b = Un().forge(S, q[o]), v = a / b; if (Math.abs(v - 1) > .002) l.push({ k: 'forge', t: '대장간', us: a > 1 ? '있어요' : '없어요', them: b > 1 ? '있어요' : '없어요', v }); const ra = Un().armorOf(S, q[me]), rb = Un().armorOf(S, q[o]), w = Math.exp((ra - rb) * Un().RULE.armorX); if (Math.abs(w - 1) > .002) l.push({ k: 'armor', t: '갑옷', us: Math.round(ra * 100) + '%', them: Math.round(rb * 100) + '%', v: w }); } { const a = s.air || {}, z = n => n > 0 ? Math.min(8, 4 + n) / 6 : 0, v = (z(a[me]) - z(a[o])) * MOD.air; if (Math.abs(v) > .002) l.push({ k: 'air', t: '비행장', us: (a[me] || 0) + '곳', them: (a[o] || 0) + '곳', v: Math.exp(v) }); } if (s.place === 'front') return l; const r = cl(Math.log2(s.n[me] / s.n[o]), -1.5, 1.5);
    const lv = d => { const a = (s.men[d] || []).map(m => m.k).concat((q[d + 'Heroes'] || []).map(i => (P().get(S, i) || {}).cls)); return a.length ? a.filter(k => k === sp.love).length / a.length : 0; }; let v = 0; if (s.place === 'field') v += r * MOD.crowd; if (s.place === 'pass') v -= r * MOD.crowd; if (sp.love) v += (lv(me) - lv(o)) * MOD.love;
    if (Math.abs(v) > .002) l.push({ k: 'place', t: sp.t, us: s.n[me] + '명', them: s.n[o] + '명', v: Math.exp(v) }); return l;
  }
  // 무기: 새 무기 든 사람 몫과, 무기끼리 이기고 지는 몫
  function weapon(S, q, l) { const s = q.sortie, me = sideOf(S, q), o = me === 'att' ? 'def' : 'att', W1 = d => (s.men[d] || []).filter(m => WK.includes(m.k)), sh = d => s.n[d] ? W1(d).filter(m => !m.arm).length / s.n[d] : 0, ks = d => (s.men[d] || []).map(m => m.k).concat((q[d + 'Heroes'] || []).map(i => (P().get(S, i) || {}).cls)), A = ks(me), B = ks(o); let n = 0; for (const a of A) for (const b of B) n += BEAT[a] === b ? 1 : BEAT[b] === a ? -1 : 0; n /= Math.max(1, A.length * B.length);
    const e = nat(S, q[me]).era < 1 ? 0 : 1, v = (sh(o) - sh(me)) * MOD.arm * (e || .5), c = d => W1(d).filter(m => m.arm).length + '명'; if (Math.abs(v) > .002) l.push({ k: 'arms', t: '새 무기', us: c(me), them: c(o), v: Math.exp(v) }); if (Math.abs(n * MOD.ring) > .002) l.push({ k: 'ring', t: '무기 짝', us: n > 0 ? '우리가 이겨요' : '밀려요', them: '', v: Math.exp(n * MOD.ring) }); }
  const MOD = { crowd: .12, love: .3, arm: .9, ring: 2.5, air: .16, fly: 20 };
  const chanceQ = (S, q) => { let c = .5; try { c = P().preview(q).chance; } catch (e) { } return q.att === S.player ? c : 1 - c; };
  // 출전 준비를 처음 열었을 때의 몫. 확인 창·공격표가 같은 값을 보이게. 상태는 그대로 되돌림
  let bm = new Map(), bk = ''; function baseMods(S, x, cid, opt) {
    const N = S.player >= 0 && nat(S, S.player); if (!N || !nat(S, x)) return undefined; const k = [S.seed, S.tick, S.year, S.player, N.army, N.era, N.herd, N.make, JSON.stringify(N.arms || 0), (N.men || []).length, S.people.length].join(); if (k !== bk) { bk = k; bm.clear(); } const key = x + '/' + cid + '/' + (opt && opt.spot ? opt.spot.k : ''); if (bm.has(key)) return bm.get(key);
    const old = ['men', 'menI', 'units', 'unitI'].map(q => [q, N[q] === undefined ? undefined : JSON.stringify(N[q])]); let m; try { const p = plan(S, x, cid); if (opt && opt.spot && opt.spot.k) p.place = opt.spot.k; m = draft(S, p).mods; } catch (e) { console.error('출전 몫', e); } finally { for (const [q, v] of old) if (v === undefined) delete N[q]; else N[q] = JSON.parse(v); } bm.set(key, m); return m;
  }
  const draft = (S, p) => apply(S, p.q ? clean(p.q) : req0(S, p), p), chance = (S, p) => chanceQ(S, draft(S, p));

  /* ───────── 나가기와 싸움 뒤 ───────── */
  const warOf = (S, x) => ((S.flags && S.flags.ppl || {}).wars || P().wars && P().wars(S) || []).find(w => w.a === S.player && w.b === x || w.b === S.player && w.a === x);
  // [이대로 출발]: people.attack에 넘길 opt를 돌려주고, 사람 고른 것은 싸움이 날 때까지 나라에 적어 둠
  const optOf = (S, p) => ({ send: sendOf(S, p), spot: spotOf(p), mods: draft(S, p).mods });
  function go(S, p) { tally(S); const N = nat(S, S.player), o = optOf(S, p); N.sortie = { x: p.x, city: p.city, pct: p.pct, place: p.place, ids: p.ids, men: p.men, give: p.give, hand: p.hand, y: S.year }; N.food = Math.max(0, (N.food || 0) - foodCost(S, p)); return o; }
  const FOOD = .04, SAD = .5; // 나간 마을 한 해 곡식, 한 사람 쓰러질 때 나라 행복
  const foodCost = (S, p) => Math.round([...new Set(p.men.map(i => (manOf(S, i) || {}).c))].reduce((a, c) => a + ((town(S, c) || {}).pop || 0) * FOOD, 0));
  const enough = (S, g) => WK.every(k => (g && g[k] || 0) <= stock(S, k));
  function start(S, q) { // 큰 싸움이 시작될 때 한 번. ui보다 먼저 들음
    if (!q || q.small || q.sortie || q.att < 0 || q.def < 0 || S.player < 0 || (q.att !== S.player && q.def !== S.player)) return; muster(S, S.player); tally(S); const N = nat(S, S.player), z = N.sortie; let p = null; if (q.camp && q.att === S.player) { const men = (q.camp.men || []).filter(i => { const m = manOf(S, i); return m && fit(S, m); }); p = fill(S, { q, pct: 'all', only: 1 + men.length, place: 'front', ids: q.attHeroes.slice(0, 1), men }); apply(S, q, p); q.sortie.n.att = Math.max(q.sortie.n.att, Math.min(seats(S, S.player), 1 + Math.ceil(q.attTroops / Math.max(1, q.defTroops) * q.sortie.n.def))); q.sortie.plan = { pct: 'all', place: 'front', ids: p.ids, men: p.men, give: p.give }; return; } /* 여러 곳 치기(campaign.js) */
    if (q.att === S.player) { const ok = z && z.x === q.def && S.year - z.y < 30, al = i => q.attHeroes.includes(i) || P().generals(S, S.player).some(g => g.id === i && !g.wounded && !(g.captiveOf >= 0)); const same = ok && (z.city === q.city || z.city === q.near); p = fill(S, { q, pct: 'all', only: ok ? count(S, z) : 0, place: same && q.spot && q.spot.k ? q.spot.k : 'front', ids: (ok && z.ids.filter(al).length ? z.ids.filter(al) : q.attHeroes).slice(0, HEROES), men: ok ? z.men : null, hand: ok && z.hand && enough(S, z.give), give: ok && z.hand ? z.give : null }); } else p = planDef(S, q);
    apply(S, q, p); q.sortie.plan = { pct: p.pct, place: p.place, ids: p.ids, men: p.men, give: p.give, hand: p.hand };
  }
  function replan(S, q, p) { const z = clean(q); for (const k of BASE) if (z[k] === undefined) delete q[k]; else q[k] = z[k]; delete q.sortie; delete q.mods; apply(S, q, p); q.sortie.plan = { pct: p.pct, place: p.place, ids: p.ids, men: p.men, give: p.give, hand: p.hand }; return q; }
  function settle(S, q, r) { // 살아 돌아온 사람, 쓰러진 사람
    const s = q.sortie, N = S.player >= 0 && nat(S, S.player); if (!s || !s.men || !N || !N.men) return null; const me = sideOf(S, q), win = r.winner === q[me] || r.winner === me, loss = me === 'att' ? r.lossA : r.lossD, y = Math.floor(S.year), place = (town(S, q.city != null ? q.city : q.near) || {}).name || ''; const out = { dead: [], wound: [], up: null, heir: [] };
    for (const c of s.men[me] || []) { const m = N.men.find(z => z.i === c.id); if (!m) continue; const h = hash(q.id + '|' + m.i + '|' + y) % 1000 / 1000, f = r.men ? r.men[m.i] || 'ok' : h < (loss || 0) * .4 ? 'dead' : h < (loss || 0) ? 'wound' : 'ok', t = town(S, m.c);
      if (f === 'dead') { out.dead.push(m); if (Un()) { /* 아래에서 부대째로 셈 */ } else if (c.arm && !s.small) { if (c.k === 'fast') N.herd = Math.max(0, (N.herd || 0) - 1); else if (N.arms && N.arms[c.k] > 0) { N.arms[c.k]--; out.lost = (out.lost || 0) + 1; } } N.men = N.men.filter(z => z !== m); if (N.happy != null) N.happy = Math.max(0, N.happy - SAD); if (t && t.nation === N.id && h * 7 % 1 < .34 && ageOf(S, m) < 40) { const k = fresh(S, N, t, new Set(S.people.filter(p => p.died == null).map(p => p.name).concat(N.men.map(z => z.n), m.n)), N.men, { k: m.k, kin: 0 }); k.b = Math.max(m.b + 2, y - 22); if (y - k.b < 17) k.b = y - 17; k.l.push([y, 5, m.n]); N.men.push(k); out.heir.push(k); const u = Un() && Un().unitOf(S, m.i); if (u) u.m = k.i; } else if (Un()) Un().lose(S, [m.i]); continue; }
      if (Un() && !s.small) Un().fought(S, [m.i]); const s0 = stars(m); if (!m.v) m.l.push([y, 0, place]); m.v = (m.v || 0) + 1; if (stars(m) > s0) m.l.push([y, 3]); else if (m.v > 1) m.l.push([y, win ? 1 : 2, place]); if (f === 'wound') { m.w = S.year; m.l.push([y, 4]); out.wound.push(m); } while (m.l.length > 4) m.l.splice(1, 1); }
    const l = N.men.filter(m => (s.men[me] || []).some(c => c.id === m.i) && stars(m) > 0).sort((a, b) => b.v - a.v || a.i - b.i)[0]; // 별을 받았고 장수가 여섯보다 적으면 한 사람만 장수로
    if (!s.small && l && P().generals(S, N.id).filter(p => !p.ruler).length < 6 && P().addPerson) { const R = ISLE.rng(hash(S.seed + '|up|' + l.i)), p = P().addPerson(S, N.id, R, { general: true, name: l.n, sex: l.x, cls: l.k, age: ageOf(S, l), level: 4 + l.v }); p.vet = l.v; p.hist = (l.l || []).map(e => ({ y: e[0], t: `${(town(S, l.c) || {}).name || ''}에서 온 병사로 ${LINE[e[1]]}` })); N.men = N.men.filter(m => m !== l); out.up = p; }
    ISLE.emit('sortie-done', { req: q, out }); return out;
  }
  // 작은 싸움: 사람 수는 그대로, 이름만
  function small(S, q) { if (q.sortie || S.player < 0) return; muster(S, S.player); const me = sideOf(S, q), o = me === 'att' ? 'def' : 'att', l = (nat(S, S.player).men || []).filter(m => fit(S, m)).sort((a, b) => a.v - b.v || a.i - b.i).slice(0, 4).map(m => card(S, m)), s = { small: 1, men: {} }; s.men[me] = l; s.men[o] = nat(S, q[o]) ? foeMen(S, q[o], 4, q.id) : []; q.sortie = s; }
  if (ISLE.on) { ISLE.on('battle', q => { const S = ISLE.S; if (S && q) q.small ? small(S, q) : start(S, q); }); ISLE.on('battle-done', d => { const S = ISLE.S; if (S && d && d.req && d.req.sortie) settle(S, d.req, d.res || {}); }); }
  ISLE.Sortie = { baseMods, SEATS, PARTS, SPOT, MOD, seatsOf, seats, sendMax, muster, about, stars, ageOf, fit, spots, plan, planDef, fill, count, part, swap, bench, manOf, optOf, sendOf, clean, apply, draft, chance, chanceQ, mods, go, start, replan, settle, small, ARM, WK, BEAT, FOE, wname, forgeName, oreOf, forges, stock, arsenal, tally, setMake, forgeInfo, buildForge, foeKinds, giveAuto, armed, foodCost, foeMen, war, airOf };
})(typeof window !== 'undefined' ? window : globalThis);
