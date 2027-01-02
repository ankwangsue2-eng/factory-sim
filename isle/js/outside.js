// 바깥세상. ISLE.Outside.send(섬id|null, 규모1~3, 나라id=플레이어) → {ok,msg}, ship(n) → {lv,name,range}, can(S,섬,규모) → {ok,msg,goal,cost,unit:'돈'|'식량',years,risk,closed:다 찾아 닫힘}
// 섬 항목: {id,name,x,y,size,kind,found,owner,pop,era,like,goods,secret, since(우리 땅 된 해), mood(개척지 마음)}
// 배 항목: {id,nation,isle|-1,leave,back,crew,ship(급),goal:'explore'|'settle'|'trade'|'conquer',size}
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {};
  const num = v => Number.isFinite(v) ? v : 0, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const EV = () => ISLE.Events, josa = (w, k) => EV().josa(w, k);
  const A = ['보라', '안개', '해무리', '검은모래', '긴파도', '솔바람', '너울', '아홉바위', '달그늘', '흰등', '먼북', '소금', '구름재', '물새', '타래', '노을', '굽은뿔', '깊은골', '첫별', '얼음꼬리'], B = ['섬', '도', '누리', '벌', '마루', '여울섬', '땅'];
  const GOODS = ['향료', '상아', '고무나무', '은', '모피', '설탕풀', '푸른 옷감', '유황', '진주', '감자', '단단한 나무', '찻잎'];
  const SECRET = ['바위에 새긴 우리 옛 글자가 있다', '두 번 가라앉은 배들이 쌓여 있다', '땅속에서 검은 기름이 샌다', '섬 가운데 빈 도시가 있다', '새가 떠나면 큰 물결이 온다', '그곳 노래가 우리 자장가와 같다', '해마다 같은 날 아무도 불을 켜지 않는다', '열병을 낫게 하는 나무껍질이 난다'];
  const SHIP = ['통나무배', '돛단배', '큰 돛배', '먼바다 배', '증기선', '큰 여객선', '화물선'];
  const nat = (S, id) => S.nations.find(n => n.id === id), log = (S, t, n, big) => EV().log(S, { t, k: 'sea', n: n == null ? [] : [n], big: big || 0 });
  const nid = l => l.reduce((m, e) => Math.max(m, e.id), -1) + 1;
  const eff = (S, n, e, why) => EV().apply(S, n && n.id != null ? n.id : n, e, {}, why || '바깥바다');
  function ship(n, S) {
    S = S || ISLE.S; const port = S.cities.some(c => c.nation === n.id && !c.ruined && c.port); let lv = clamp(num(n.era), 0, 6);
    const has = ISLE.World && ISLE.World.hasTech; if (has && lv >= 2 && lv < 4 && (has(n, 'compass') || has(n, 'ocean'))) lv = Math.max(lv, 3);
    if (!port && fly(S, n)) return { lv: 6, name: '비행기', range: 1.5, lost: .02, port: true }; if (!port) lv = Math.min(lv, 0); return { lv, name: SHIP[lv], range: [.4, .62, .85, 1.5, 1.5, 1.5, 1.5][lv], lost: [.4, .25, .2, .13, .05, .03, .01][lv], port };
  }
  const dist = i => Math.hypot(i.x, i.y), fly = (S, n) => num(n.era) >= 5 && S.cities.some(c => c.nation === n.id && !c.ruined && (c.specials || []).includes('airport')), open = (S, n, z) => !z.far || n.id === S.player && (!z.air || fly(S, n)); // 먼 섬(quest.js)은 우리만, 하나는 비행장이 있어야
  const goalOf = (i, size) => i.kind === '빈섬' ? 'settle' : size >= 3 ? 'conquer' : 'trade';
  function can(S, isle, size, n) {
    n = n || nat(S, S.player); size = clamp(size || 1, 1, 3); if (!n || !n.alive) return { ok: false, msg: '보낼 나라가 없다.' };
    const s = ship(n, S), i = isle == null || isle < 0 ? null : S.isles.find(z => z.id === isle);
    const raw = num(n.era) < 1, have = num(raw ? n.food : n.gold), cost = raw ? Math.max(1, num(n.pop) * .03 * size) : Math.max(2, have * .06 * size), out = { ok: false, ship: s.name, cost: Math.round(cost), unit: raw ? '식량' : '돈', goal: i ? goalOf(i, size) : 'explore', years: 0, risk: s.lost };
    const hid = i ? [] : S.isles.filter(z => !z.found && open(S, n, z)); if (i ? i.air : hid.length && hid.every(z => z.air)) { s.name = '비행기'; out.ship = s.name; } if (!i && !hid.some(z => dist(z) <= s.range)) { out.closed = true; out.msg = S.isles.some(z => !z.found && z.air) && !hid.length ? '하나 남은 섬은 비행장이 있어야 갈 수 있다.' : hid.length ? '이 배로 닿는 섬은 다 찾았다. 더 멀리 가는 배가 필요하다.' : '둘레 섬을 다 찾았다. 이제 모르는 바다가 없다.'; if (s.port || !hid.length) return out; }
    if (!s.port) { out.closed = false; out.msg = raw ? '바닷가 마을이 없어 배를 띄울 수 없어요.' : '항구가 없어 먼바다로 나갈 수 없다.'; return out; }
    if ((S.voyages || []).filter(v => v.nation === n.id).length >= 2) { out.msg = '배 두 척이 아직 돌아오지 않았다.'; return out; }
    if (have < (raw ? cost : 3 * size)) { out.msg = raw ? '배에 실을 먹을 것이 모자란다.' : '배를 꾸릴 돈이 모자란다.'; return out; }
    if (i) {
      if (!i.found) { out.msg = '아직 어디 있는지 모르는 섬이다.'; return out; }
      if (!open(S, n, i)) { out.msg = '비행장이 있어야 갈 수 있는 섬이다.'; return out; }
      if (i.owner === n.id) { out.msg = '이미 우리 개척지다.'; return out; }
      if (dist(i) > s.range) { out.msg = josa(s.name, '으로') + '는 거기까지 갈 수 없다.'; return out; }
    }
    out.ok = true; const d = i ? dist(i) : Math.min(1, s.range); out.years = Math.max(.25, d * [4, 3, 2.5, 2, .7, .4, .25][s.lv]); out.risk = clamp(s.lost * (.6 + d) - (i || !ISLE.Culture ? 0 : .04 * ISLE.Culture.pow(n, 'star')), .005, .6); /* 별 보기 문화: 모르는 바다에서 길을 덜 잃음 */ out.msg = josa(s.name, '이') + ' 떠난다.'; return out;
  }
  function send(isle, size, id) {
    const S = ISLE.S; if (!S) return { ok: false, msg: '아직 때가 아니다.' };
    return launch(S, nat(S, id == null ? S.player : id), isle, size);
  }
  // 내가 고른 길에 적을 이름과 한 줄
  const sayGo = (S, n, i, g) => g === 'explore' ? [S.isles.some(z => z.found) ? '뱃길' : '첫 배', '배를 띄우자'] : g === 'settle' ? ['새 섬', '섬에 가서 살자'] : g === 'trade' ? ['장삿배', '섬과 장사하자'] : ['섬 싸움', '섬을 차지하자'];
  const pstep = (S, n, p, t) => { if (p != null && EV().seaStep) EV().seaStep(S, n, p, t); };
  function launch(S, n, isle, size) {
    size = clamp(size || 1, 1, 3); const c = can(S, isle, size, n); if (!c.ok) return { ok: false, msg: c.msg };
    if (c.unit === '식량') n.food = Math.max(0, n.food - c.cost); else n.gold = Math.max(0, n.gold - c.cost); const i = isle == null || isle < 0 ? null : S.isles.find(z => z.id === isle);
    if (c.goal === 'conquer') { const a0 = num(n.army); n.army = Math.max(0, a0 * .9); if (ISLE.Folks) ISLE.Folks.away(S, n, a0 - n.army); }
    S.voyages.push({ id: nid(S.voyages) + 1 + Math.floor(num(S.tick)) * 10, nation: n.id, isle: i ? i.id : -1, leave: S.year, back: S.year + c.years, crew: 20 * size * (1 + num(n.era)), ship: num(n.era), goal: c.goal, size, risk: c.risk, p: EV().seaPath ? EV().seaPath(S, n, ...sayGo(S, n, i, c.goal), S.clock && S.clock.mode === 'gap') : undefined });
    const t = { explore: '모르는 바다로', settle: i && josa(i.name, '으로') + ' 살 사람들을 싣고', trade: i && josa(i.name, '으로') + ' 물건을 싣고', conquer: i && josa(i.name, '을') + ' 차지하려고 군사를 싣고' }[c.goal];
    log(S, `${n.name}의 ${josa(c.ship, '이')} ${t} 떠났다.`, n.id, 0); return { ok: true, msg: `${josa(c.ship, '이')} ${t} 떠난다. ${c.years < 1 ? '한 해 안에' : Math.ceil(c.years) + '년쯤 뒤'} 소식이 온다.` };
  }
  // 카드로 물어볼 일: 플레이어·이웃 모두 같은 카드
  function ask(S, n, cid, isle, p) { // p: 내가 고른 길 번호
    const c = EV().card(cid); if (!c || !n || n.era < c.era[0] || n.era > c.era[1]) return false; if (cid !== 'invasion' && (EV().st(S).used[cid] || {})[n.id] != null || S.threads.some(h => h.data && h.data.c === cid && h.data.n === n.id)) return false; const kg = S.people.find(p => p.id === n.ruler);
    S.threads.push({ id: 'card', step: 1, due: S.year, data: { n: n.id, ids: isle ? { 섬: isle.id } : {}, w: { 왕: kg ? kg.name : '' }, from: 'sea', y0: S.year, label: '바다', king: n.ruler, c: cid, p: n.id === S.player ? p : undefined } }); return true;
  }
  // 우리 배가 돌아오면 카드 한 장. 이미 본 카드면 소식 띠로 크게
  const home = (S, n, cid, i, t, big, p) => { const me = n.id === S.player && !(S.clock && S.clock.mode === 'gap'); const got = me && ask(S, n, cid, i, p); if (!got) pstep(S, n, p, EV().shortOf(cid)); log(S, t, n.id, me && !got ? 2 : big); };
  function meet(S, n, i, R) { // 처음 만남: 새 물건과 병
    if (i.found) return; i.found = Math.floor(S.year); const f = S.flags.sea = S.flags.sea || { n: {} }; if (ISLE.Culture) i.like = clamp(num(i.like) + 3 * ISLE.Culture.pow(n, 'guest'), -100, 100); ISLE.emit('isle-met', { nation: n.id, isle: i.id });
    log(S, `${josa(n.name, '이')} 바깥 섬 ${josa(i.name, '을')} 알게 되었다.` + (i.kind === '빈섬' ? ' 사는 사람은 없었다.' : ` ${josa(i.goods, '이')} 나는 곳이다.`), n.id, 1);
    if (S.album) S.album.push({ y: Math.floor(S.year), t: josa(i.name, '을') + ' 처음 만난 날', k: 'explore' });
    if (i.kind !== '빈섬' && R.chance(n.era >= 5 ? .05 : .22)) { const cs = S.cities.filter(c => c.nation === n.id && !c.ruined && c.port); if (cs.length && ISLE.World && ISLE.World.startDisaster) { const c = R.pick(cs); ISLE.World.startDisaster(S, 'plague', c.id, .8); log(S, `${i.name}에 다녀온 뱃사람을 따라 ${c.name}에 낯선 병이 들어왔다.`, n.id, 1); } }
  }
  function arrive(S, v, R) {
    const n = nat(S, v.nation); if (!n || !n.alive) return; let i = S.isles.find(z => z.id === v.isle); const mine = n.id === S.player;
    if (R.chance(v.risk)) {
      home(S, n, 'voy_lost', null, `${i ? josa(i.name, '으로') : '모르는 바다로'} 떠난 ${n.name}의 배가 돌아오지 않았다. ${n.era ? '항구에 등불만' : '바닷가에 불만'} 켜 두었다.`, mine ? 1 : 0, v.p); eff(S, n.id, '민심-1');
      if (R.chance(.35) && ask(S, n, 'lost_ship', null, v.p)) S.threads[S.threads.length - 1].due = S.year + R.range(4, 16); return;
    }
    if (v.goal === 'explore') {
      const r = ship(n, S).range, l = S.isles.filter(z => !z.found && dist(z) <= r && open(S, n, z)).sort((a, b) => dist(a) - dist(b));
      if (!l.length) { home(S, n, 'voy_none', null, `${n.name}의 배가 빈 바다만 보고 돌아왔다. 대신 바닷길을 하나 더 알았다.`, 0, v.p); eff(S, n.id, '학문+1'); return; }
      i = R.chance(.7) ? l[0] : R.pick(l); meet(S, n, i, R); eff(S, n.id, '학문+1 문화+1');
      if (i.kind === '빈섬') ask(S, n, 'empty_isle', i, v.p) || pstep(S, n, v.p, '빈 섬을 찾았다'); else { const l = R.chance(.5) ? ['first_meet', 'isle_gift'] : ['isle_gift', 'first_meet']; ask(S, n, l[0], i, v.p) || ask(S, n, l[1], i, v.p) || pstep(S, n, v.p, '새 섬을 찾았다'); } return;
    }
    if (!i) return;
    if (v.goal === 'settle') {
      if (i.owner >= 0) { pstep(S, n, v.p, '남이 먼저 살고 있었다'); log(S, `${n.name} 사람들이 ${i.name}에 닿아 보니 이미 ${nat(S, i.owner).name}의 깃발이 서 있었다.`, n.id, mine ? 1 : 0); return; }
      if (R.chance(winterP(n))) { pstep(S, n, v.p, '첫 겨울을 못 넘겼다'); log(S, `${i.name}에 내린 첫 사람들이 겨울을 넘기지 못했다. 빈집 세 채만 남았다.`, n.id, mine ? 1 : 0); eff(S, n.id, '민심-1 인구-1'); return; }
      own(S, i, n); i.p = v.p; i.pop = ISLE.Folks && ISLE.Folks.on() ? Math.max(10, ISLE.Folks.take(S, n, firstPop(v.size))) : firstPop(v.size); home(S, n, 'voy_settle', i, `${josa(n.name, '이')} ${i.name}에 마을을 세웠다. 개척지가 생겼다.`, 1, v.p); return;
    }
    if (v.goal === 'trade') { i.like = clamp(num(i.like) + 8 * v.size, -100, 100); eff(S, n.id, `돈+${1 + v.size} 학문+1`); if (i.like < -30) { eff(S, n.id, '돈-2'); pstep(S, n, v.p, '짐을 바다에 버렸다'); log(S, `${i.name} 사람들이 ${n.name} 배의 짐을 바다에 던졌다.`, n.id, 0); } else home(S, n, 'voy_trade', i, `${n.name}의 배가 ${i.name}에서 ${josa(i.goods, '을')} 가득 싣고 왔다.`, 0, v.p); if (i.goods === '감자' && !S.flags.potato && n.era >= 2) { S.flags.potato = 1; ask(S, n, 'new_crop', i, v.p); } return; }
    // 정복. 우리 배면 바닷가 싸움으로(직접 싸우기·맡기기, seasky.js)
    if (mine && ISLE.Seasky && ISLE.Seasky.isleWar(S, v, i, n)) return; const p = winP(S, n, i, v.size);
    if (i.owner >= 0 && i.owner !== n.id) { const o = nat(S, i.owner); if (o) { EV().touch(S, n.id, o.id, -20, josa(i.name, '을') + ' 노린 일', -5); } }
    fight(S, n, i, v, R.chance(p));
  }
  function fight(S, n, i, v, won) { // 차지하러 간 싸움의 끝
    if (won) { own(S, i, n); i.p = v.p; i.like = -50; i.mood = 25; eff(S, n.id, '돈+2 모두-1'); home(S, n, 'voy_win', i, `${josa(n.name, '이')} ${josa(i.name, '을')} 힘으로 차지했다. 섬 사람들은 산으로 들어갔다.`, 1, v.p); }
    else { i.like = -70; i.foe = n.id; i.fp = v.p; eff(S, n.id, v && v.men || ISLE.Folks && ISLE.Folks.on() ? '민심-1 돈-1' : '군대-1 민심-1 돈-1'); /* 바닷가 싸움을 치른 배는 잃은 병사를 거기서 벌써 셈함 */ home(S, n, 'voy_lose', i, `${i.name}에 내린 ${n.name} 군대가 쫓겨 돌아왔다. 배가 떠날 때보다 가벼웠다.`, 1, v.p); }
  }
  // 화면의 숫자(nums.js)와 진짜 셈이 같이 씀: 섬을 차지할 확률, 첫 겨울을 못 넘길 확률, 처음 사람 수
  const winP = (S, n, i, size) => clamp(.35 + (n.era - i.era) * .17 + size * .06 - { 부족: 0, 나라: .2, 제국: .6 }[i.kind], .02, .92), winterP = n => .18 - .02 * n.era, firstPop = size => 30 * size;
  function own(S, i, n) { i.owner = n.id; i.since = Math.floor(S.year); i.mood = 65; if (!i.found) i.found = i.since; }
  function free(S, i, how) { const n = nat(S, i.owner); i.owner = -1; i.kind = '나라'; i.era = n ? n.era : i.era; i.like = how === 'peace' ? 45 : -45; i.pop = Math.max(200, num(i.pop)); log(S, `${n ? n.name + '의 ' : ''}개척지 ${josa(i.name, '이')} ${how === 'peace' ? '악수를 하고' : '싸움 끝에'} 제 나라를 세웠다.`, n ? n.id : null, 1); }
  function init(S, R) {
    S.voyages = []; S.isles = []; S.flags = S.flags || {}; S.flags.sea = { n: {} }; const names = new Set(), k = 7 + R.int(4), kinds = ['빈섬', '부족', '나라', '제국', '빈섬', '부족', '나라'];
    for (let q = 0; q < k; q++) {
      const kind = q < kinds.length ? kinds[q] : R.pick(['빈섬', '부족', '나라', '제국']); let nm; do { nm = R.pick(A) + R.pick(B); } while (names.has(nm) || S.nations.some(n => n.name === nm)); names.add(nm);
      let x, y, t = 0; const lo = kind === '제국' ? .8 : kind === '나라' ? .5 : .28, hi = kind === '제국' ? 1.2 : kind === '나라' ? .95 : .85;
      do { const a = R() * 6.283, d = R.range(lo, hi); x = Math.cos(a) * d; y = Math.sin(a) * d; } while ((Math.abs(x) > .95 || Math.abs(y) > .95 || S.isles.some(o => Math.hypot(o.x - x, o.y - y) < .3)) && ++t < 60);
      S.isles.push({ id: q, name: nm, x: clamp(+x.toFixed(3), -.95, .95), y: clamp(+y.toFixed(3), -.95, .95), size: { 빈섬: 1, 부족: 2, 나라: 3, 제국: 5 }[kind] + R.int(2), kind, found: 0, owner: -1, pop: { 빈섬: 0, 부족: 300, 나라: 4000, 제국: 40000 }[kind], era: 0, like: Math.round(R.range(-15, 20)), goods: R.pick(GOODS), secret: R.pick(SECRET), mood: 60, since: 0 });
    }
    if (!S.isles.some(i => i.goods === '감자')) S.isles[1].goods = '감자';
  }
  const eraAt = y => y < -2300 ? 0 : y < 550 ? 1 : y < 1400 ? 2 : y < 1760 ? 3 : y < 1895 ? 4 : y < 1945 ? 5 : 6;
  function tick(S, dt, R) {
    if (!S.isles || !S.isles.length) init(S, R); const y = S.year, P = p => R.chance(1 - Math.pow(1 - p, dt)), alive = S.nations.filter(n => n.alive);
    for (const i of S.isles) if (i.kind !== '빈섬' && i.owner < 0) { i.era = clamp(eraAt(y) + (i.kind === '제국' ? (y > 1000 ? 1 : 0) : i.kind === '부족' ? -1 : 0), 0, 6); i.like = num(i.like) * Math.pow(.995, dt); }
    // 돌아온 배
    const back = S.voyages.filter(v => v.back <= y); if (back.length) { S.voyages = S.voyages.filter(v => v.back > y); back.forEach(v => arrive(S, v, R)); }
    // 이웃(과 세월 동안의 우리)이 스스로 배를 띄움
    const gap = S.clock && S.clock.mode === 'gap';
    for (const n of alive) {
      if (n.id === S.player && !gap) continue; const s = ship(n, S); if (!s.port) continue;
      const known = S.isles.filter(i => i.found && dist(i) <= s.range && open(S, n, i)), hid = S.isles.some(i => !i.found && dist(i) <= s.range && open(S, n, i)); const love = n.policy === 'trade' ? 2 : n.policy === 'grow' ? 1.4 : n.policy === 'war' ? 1.2 : .7;
      if (hid && P([.001, .002, .003, .012, .015, .02, .02][s.lv] * love)) launch(S, n, null, 1);
      else if (known.length && P([.001, .004, .006, .02, .03, .03, .03][s.lv] * love)) {
        const em = known.filter(i => i.kind === '빈섬' && i.owner < 0), weak = known.filter(i => i.kind !== '빈섬' && i.kind !== '제국' && i.owner < 0 && i.era < n.era), tr = known.filter(i => i.kind !== '빈섬' && i.owner < 0);
        if (em.length && R.chance(.8)) launch(S, n, R.pick(em).id, 2); else if (weak.length && n.era >= 3 && n.era <= 4 && (n.policy === 'war' || n.policy === 'grow') && R.chance(.4)) launch(S, n, R.pick(weak).id, 3); else if (tr.length) launch(S, n, R.pick(tr).id, 1 + R.int(2));
      }
    }
    // 바깥에서 오는 일
    const ports = alive.filter(n => S.cities.some(c => c.nation === n.id && c.port && !c.ruined)), E = eraAt(y);
    if (ports.length && P([.006, .009, .012, .028, .04, .045, .05][E])) {
      let n = R.pick(ports); const me = ports.find(q => q.id === S.player); if (me && !gap && R.chance(.35)) n = me;
      const l = S.isles.filter(i => i.kind !== '빈섬' && i.owner < 0 && (i.found || !i.far && (i.era >= 1 && (E >= 2 || dist(i) < .75)))); if (l.length) {
        const i = R.pick(l), first = !i.found, big = i.kind === '제국'; if (first) meet(S, n, i, R);
        const seen = S.flags.sea.n[n.id] = S.flags.sea.n[n.id] || {}, pool = [];
        const add = (c, w) => { if (!seen[c] && EV().card(c)) pool.push([c, w]); };
        if (E <= 2) { add('drift_boat', 3); add('sea_raiders', i.like < 5 ? 3 : 1); add('sea_people', 2); }
        if (E >= 1 && E <= 4) { add('far_trader', 3); add('far_teacher', 2); add('sick_ship', 1.5); }
        if (E >= 2 && E <= 4) { add('new_crop', 2); add('strange_gun', 2); }
        if (big && i.era >= 3 && i.era <= 5 && n.era <= 5) { add('black_ships', 6); add('unequal_paper', 4); }
        if (i.era === 5) { add('far_war', 5); add('submarine', 2); }
        if (E >= 5) { add('boat_people', 3); add('embargo', big ? 3 : 1); add('oil_offer', 2); add('foreign_film', 2); add('big_loan', 2); }
        if (pool.length) { let r = R() * pool.reduce((a, b) => a + b[1], 0), c = pool[0][0]; for (const q of pool) { r -= q[1]; if (r < 0) { c = q[0]; break; } } seen[c] = Math.floor(y); ask(S, n, c, i); }
        else { eff(S, n.id, '돈+1'); log(S, `${i.name}의 배가 ${n.name}에 들러 ${josa(i.goods, '을')} 풀어 놓고 갔다.`, n.id, 0); i.like = clamp(i.like + 3, -100, 100); }
      }
    }
    // 미움이 쌓인 큰 나라가 쳐들어옴
    for (const i of S.isles) if (i.found && i.owner < 0 && (i.kind === '제국' || i.kind === '나라') && !(i.pal >= 0) && i.like < -18 && i.era >= 1 && ports.length && P(i.kind === '제국' ? .014 : .007)) {
      const f = i.foe != null && ports.find(q => q.id === i.foe), n = f || R.pick(ports); i.like = -10; const card = EV().card('invasion'); if (card) ask(S, n, 'invasion', i, f ? i.fp : undefined); log(S, `${i.name}의 큰 배들이 ${n.name} 앞바다에 나타났다.`, n.id, 2);
    }
    // 개척지
    for (const i of S.isles) if (i.owner >= 0) {
      const n = nat(S, i.owner); if (!n || !n.alive) { free(S, i, 'peace'); continue; }
      const age = y - i.since; i.pop = Math.min(4000 * i.size * (1 + n.era), num(i.pop) * Math.pow(1 + .012 + .004 * n.era, dt)); n.gold += (Math.min(num(n.gold) * .004 + .2 * i.size, 40) + (ISLE.Seasky ? ISLE.Seasky.isleGold(S, n, i) : 0)) * dt;
      i.mood = clamp(num(i.mood) - (.12 + (n.era >= 4 ? .35 : 0) + (n.happy < 40 ? .2 : 0)) * dt, 0, 100);
      if (age > 25 && i.mood < 45 && P(n.era >= 6 ? .06 : .015)) { i.mood = 55; if (!ask(S, n, 'colony_free', i, i.p) && !ask(S, n, 'colony_free2', i, i.p)) free(S, i, 'peace'); }
    }
    // 바깥끼리의 소식
    if (P(.004)) { const l = S.isles.filter(i => i.found && i.kind !== '빈섬' && i.owner < 0); if (l.length > 1) { const a = R.pick(l), b = R.pick(l.filter(q => q !== a)); log(S, R.pick([`${josa(a.name, '과')} ${josa(b.name, '이')} 바다 건너에서 전쟁을 벌인다는 소문이 왔다.`, `${a.name}에서 큰 화산이 터져 이틀 동안 서쪽 하늘이 붉었다.`, `${josa(a.name, '이')} ${josa(b.name, '과')} 손을 잡았다고 뱃사람들이 전했다.`]), null, 0); } }
  }
  // ---------- 바깥에서 쳐들어온 싸움: req.att === -2 (nations에 없는 바깥 나라) ----------
  // S.flags.sea.raid = {id:-2,name,color,era,isle}. 화면은 ISLE.Outside.nation(S)로 이름·색을 얻음
  const EP = [1, 1.35, 1.7, 2.4, 3.8, 6, 9], per = (S, id) => S.people.find(p => p.id === id), hashR = (S, a, b) => ISLE.rng((Math.imul((S.seed | 0) ^ a, 0x9E3779B1) ^ Math.imul(b + 1, 0x85EBCA6B)) >>> 0);
  const nation = S => { S = S || ISLE.S; const r = S && S.flags && S.flags.sea && S.flags.sea.raid; return r ? { id: -2, name: r.name, color: r.color, era: r.era, gov: '제국', unity: 65, alive: true, outside: true } : { id: -2, name: '바깥 나라', color: 3, era: 0, gov: '제국', unity: 65, alive: true, outside: true }; };
  function raid(S, n, i, field) {
    if (!i || S.battles.some(q => q.att === -2)) return null; const R = hashR(S, 71, S.tick), busy = {}; (S.armies || []).forEach(a => (a.heroes || []).forEach(h => busy[h] = 1));
    const c = S.cities.filter(c => c.nation === n.id && !c.ruined && c.port).sort((a, b) => b.pop - a.pop)[0]; if (!c) return null;
    const l = S.people.filter(p => p.died == null && p.nation === n.id && p.general && !p.ruler && !(p.captiveOf >= 0) && !p.wounded && !busy[p.id] && S.year - p.born >= 16 && S.year - p.born < 68).sort((a, b) => b.level - a.level).slice(0, 4).map(p => p.id); if (!l.length && n.ruler != null) l.push(n.ruler);
    S.flags.sea.raid = { name: i.name, color: (n.color + 3) % 8, era: clamp(i.era, 0, 6), isle: i.id }; const def = Math.max(12, Math.round(num(n.army) * .7)), edge = EP[clamp(n.era, 0, 6)] / EP[clamp(i.era, 0, 6)];
    const q = { id: 900000 + num(S.tick), att: -2, def: n.id, city: null, near: c.id, attHeroes: [], defHeroes: l, attTroops: Math.max(12, Math.round(def * clamp(edge, .35, 2.2) * R.range(.8, 1.25) * (i.kind === '제국' ? 1.2 : 1))), defTroops: def, field: field || 'coast', season: ISLE.SEASON(S.month || 0), eraA: S.flags.sea.raid.era, eraD: clamp(n.era, 0, 6), reason: `옛일을 갚겠다며 ${josa(i.name, '이')} ${c.name} 앞바다로 쳐들어왔다.`, last: false, war: -1, y: S.year };
    S.battles.push(q); ISLE.emit('battle', q); return q;
  }
  function odds(S, q) { const lv = q.defHeroes.reduce((a, h) => { const p = per(S, h); return a + (p ? p.level * .012 + .02 : 0); }, 1), att = q.attTroops * EP[q.eraA] * 1.12, d = nat(S, q.def), def = q.defTroops * (ISLE.Seasky ? ISLE.Seasky.guard(S, q) : 1) /* 바닷가 포와 편이 된 섬 */ * EP[q.eraD] * lv * (.7 + num(d && d.unity) / 300) * 1.08 * (1 + num(d && d.drill) / 400) * (ISLE.CRAFT === true && ISLE.Craft && d ? ISLE.Craft.pow(S, d, 'def') : 1) * (d && d.guard > S.year ? 1.15 : 1); // 훈련·지키기도 똑같이 먹힘
    return { att: Math.round(att), def: Math.round(def), chance: clamp(1 / (1 + Math.pow(def / Math.max(1, att), 1.9)), .05, .95) }; }
  function solve(S, q) { const R = hashR(S, 73, q.id), w = R.chance(odds(S, q).chance), fate = {}, exp = {}, kills = {}; q.defHeroes.forEach(h => { exp[h] = 35 + (w ? 0 : 25); kills[h] = R.int(w ? 2 : 3); if (R.chance(w ? .4 : .1)) fate[h] = R.chance(.25) ? 'dead' : 'wound'; }); return { winner: w ? -2 : q.def, fate, exp, kills, turns: 6 + R.int(4), fled: false, lossA: w ? .12 : .35, lossD: w ? .32 : .12 }; }
  function after(S, q, r) {
    S.battles = S.battles.filter(b => b.id !== q.id); const n = nat(S, q.def), x = S.flags.sea.raid || {}, i = S.isles.find(z => z.id === x.isle), c = S.cities.find(z => z.id === q.near), lost = r.winner === -2 || r.winner === 'att', dead = []; if (!n) return { took: false, dead, captive: [] };
    { const a0 = num(n.army); n.army = Math.max(0, Math.round(a0 - q.defTroops * num(r.lossD))); if (ISLE.Folks) ISLE.Folks.fall(S, n, a0 - n.army, q); }
    for (const h of q.defHeroes) { const p = per(S, h); if (!p || p.died != null) continue; if (p.vet == null) p.vet = p.kills > 0 ? 2 : 0; p.exp = num(p.exp) + Math.min(90, num((r.exp || {})[h]) || 20); p.kills = num(p.kills) + num((r.kills || {})[h]); if (p.fame != null) p.fame += lost ? .3 : 2; const f = (r.fate || {})[h]; if (!lost) (p.hist = p.hist || []).push({ y: Math.floor(S.year), t: `${c ? c.name : '바닷가'}에서 바깥 군대를 막았다` }); if (f === 'dead') { dead.push(h); if (ISLE.People && ISLE.People.kill) ISLE.People.kill(S, p, '바깥 군대와 싸우다가', hashR(S, 79, h)); else p.died = Math.floor(S.year); } else if (f) p.wounded = Math.floor(S.year); } if (P.addVet) P.addVet(S, (r.did || q.defHeroes).filter(h => !dead.includes(h)));
    if (lost) { eff(S, n, n.alive ? '돈-2 식량-1 민심-2' : '', x.name + '의 침략'); if (c) c.pop = Math.max(1, c.pop * .82); log(S, `${josa(x.name, '이')} ${c ? c.name : '항구'}에 올라와 창고를 비워 갔다. 이레 뒤 배가 떠났다.`, n.id, 2); if (i) i.like = 5; }
    else { eff(S, n, '민심+2 돈+1 단결+1', x.name + '의 침략'); log(S, `${josa(n.name, '이')} ${c ? c.name : '바닷가'} 모래밭에서 ${x.name} 군대를 막아 냈다. 버리고 간 배가 바닷가에 줄지어 남았다.`, n.id, 2); if (i) i.like = Math.max(-10, i.like); if (c && ISLE.World && ISLE.World.addMark) ISLE.World.addMark(S, 'wreck', c.x, c.y, `${x.name}의 부서진 배`); if (S.album) S.album.push({ y: Math.floor(S.year), t: x.name + ' 군대를 막은 날', k: 'war' }); }
    ISLE.emit('battle-done', { req: q, res: r, took: false }); return { took: false, dead, captive: [] };
  }
  const P = ISLE.People; if (P && !P.outsideReady) { // people.js의 세 함수가 att === -2 를 만나면 여기로
    const a = P.preview, b = P.autoResolve, c = P.applyBattle; P.outsideReady = true;
    const sea = q => q.def === -2 && q.isle != null && ISLE.Seasky ? ISLE.Seasky.war3 : null; /* 우리가 바깥 섬을 치는 싸움(seasky.js) */ P.preview = (q, S) => q.att === -2 ? odds(S || ISLE.S, q) : sea(q) ? sea(q).preview(q, S || ISLE.S) : a(q, S); P.autoResolve = (q, S) => q.att === -2 ? solve(S || ISLE.S, q) : sea(q) ? sea(q).solve(q, S || ISLE.S) : b(q, S); P.applyBattle = (q, r, S) => q.att === -2 ? after(S || ISLE.S, q, r) : sea(q) ? sea(q).apply(q, r, S || ISLE.S) : c(q, r, S);
  }
  ISLE.Outside = { fight, raid, nation, send, can, ship: (n, S) => ship(n, S), free, own, meet, ask, SHIP, goalOf, winP, winterP, firstPop };
  ISLE.addSys({ name: 'outside', order: 55, init, tick });
})(typeof window !== 'undefined' ? window : globalThis);
