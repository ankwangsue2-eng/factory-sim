// 결정 카드 엔진. 카드 글은 events_data1~5·7~12.js, 작은 일은 events_data6.js (ISLE.EV_RAW·EV_SIGHT에 쌓임, 앞뒤 순서 상관없음).
// 밖에서 쓰는 것: Events.choose(i) → {t, back:[글]}, Events.will(S, 나라id, 죽은왕id) → 유언 카드를 pending 맨 앞에,
//   Events.tapSight(id) → {t, gift} 지도 위 작은 일(S.sights), Events.register([카드]) 배열 꼴이나 {id,era,tag,w,cond(S,n),make(S,n,R),act(S,n,i,R,data)} 꼴,
//   처음 고른 일: 카드.origin, emit('echo').origin, 소식 log의 origin, choose()의 origin = {y,title,pick,art,king} (없으면 null). Events.choices(S) → [{y,title,pick,king,back:[{y,t}]}] 역사책용
//   Events.finale(S) 2030년 마무리 장면, Events.willWhy(S,뜻,시작한 해,나라) 유언이 깨진 까닭 {t,y,ev}, emit('echo',{small:true, head, t}) 빈 시간의 작은 일 알림
//   Events.setSeen(목록) 새 판 만들기(World.create) 바로 앞에, Events.getSeen(S) → 다음 판을 위해 저장할 목록(지난 판들에서 본 카드 id)
//   Events.force(S, 카드id, 나라id) → 시험용, Events.preview(카드), Events.stats(S), Events.CARDS
//   Events.backOf(카드) → 예전에 고른 일 | null, Events.paths() → 내가 고른 길들 (meet/결론.md 9장). 뒤에 올 일의 글은 '짧은 한 줄|긴 글', 카드의 한 줄은 EV_SHORT, 이야기 이름은 EV_NAME (events_data6.js)
// 카드 원본 = [id, 시대최소, 시대최대, 갈래, 그림, 무게, '필요한 것들', 조건(x)|0, 제목, 글, [선택...], 이어진 카드면 1|'줄기이름']
// 선택 = [단추 글, '효과', 결과 글, ...뒤에 올 일]
//   뒤에 올 일: ['n',a,b,글,효과,확률] 몇 년 뒤 소식 / ['c',a,b,카드id,확률] 몇 년 뒤 카드 / ['k',글,효과] 다음 왕 때
//             ['l',종류,무게,글] 우리가 이웃에게 한 일(장부) / ['L',종류,무게,글] 이웃이 우리에게 한 일 / ['g',확률,글,효과,[뒤],글,효과,[뒤]] 운
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {};
  const RAW = ISLE.EV_RAW = ISLE.EV_RAW || [];
  // 조용할 때 작은 카드(events_data28.js, 22판). 끄면 카드 차례와 난수가 전과 같음
  if (ISLE.QUIET == null) ISLE.QUIET = true; const QUIET_P = .4, tiny = id => !!ISLE.EV_QUIET && ISLE.EV_QUIET.has(id); // 조용해서 부르는 카드 가운데 작은 것의 몫
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const num = v => Number.isFinite(v) ? v : 0;
  let CARDS = null, BY = null;
  function cards() {
    if (CARDS && CARDS.length === RAW.length) return CARDS;
    CARDS = RAW.map(a => !Array.isArray(a) ? Object.assign({ w: 5, need: [], cond: null, chain: false, arc: null, tag: '기타', art: 'king', opts: [], once: true }, a, { need: typeof a.need === 'string' ? a.need.split(' ').filter(Boolean) : a.need || [], era: a.era || [0, 6], own: typeof a.make === 'function' }) : ({ id: a[0], era: [a[1], a[2]], tag: a[3], art: a[4], w: a[5], need: a[6] ? a[6].split(' ') : [], cond: a[7] || null, title: a[8], text: a[9], opts: a[10], chain: a[11] === 1, arc: typeof a[11] === 'string' ? a[11] : null, once: true }));
    BY = {}; CARDS.forEach(c => { BY[c.id] = c; c.art0 = c.art; if (ISLE.EV_ART && ISLE.EV_ART[c.id]) c.art = ISLE.EV_ART[c.id]; });
    return CARDS;
  }
  const card = id => (cards(), BY[id]);

  const artAt = (a, era) => { const l = String(a).split('|'); let r = l[0]; for (let i = 1; i < l.length; i++) { const [k, v] = l[i].split(':'); if (era >= +k) r = v; } return r; };
  // 그 시대 그림이 정말 있나 (목록을 모르면 null: node 시험)
  const LET = e => 'abccdde'[clamp(e | 0, 0, 6)]; let PIC = null, PICL = null;
  function hasPic(k, e) { const l = ISLE.IMG_LIST; if (!l || !l.length) return null; if (PICL !== l) { PICL = l; PIC = new Set(l); } return (e | 0) === 3 && PIC.has('card_' + k + '_g') || PIC.has('card_' + k + '_' + LET(e)) || PIC.has('card_' + k); }
  // 카드 그림: 새로 온 그림 → 정한 그림 → (그 시대 것이 없으면) 처음 그림
  function artOf(c, e) { e = num(e); const mo = ISLE.moreArt && ISLE.moreArt(c.id, e, hasPic); if (mo) return mo; const nw = ((ISLE.EV_ART_NEW || {})[c.id] || []).find(k => hasPic(k, e)); if (nw) return nw; const a = artAt(c.art, e); if (hasPic(a, e) !== false) return a; const z = artAt(c.art0 || c.art, e); return hasPic(z, e) ? z : a; }
  // ---------- 조사 ----------
  const DIG = [1, 8, 0, 1, 0, 0, 1, 8, 8, 0]; // 영일이삼사오육칠팔구: 0 받침 없음, 1 받침, 8 ㄹ
  function fin(w) {
    w = String(w).replace(/[\s'"’”)\].!?]+$/, ''); const c = w.charCodeAt(w.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) { const j = (c - 0xAC00) % 28; return j === 0 ? 0 : j === 8 ? 8 : 1; }
    if (c >= 48 && c <= 57) return DIG[c - 48]; return 0;
  }
  const JO = { 이: ['이', '가'], 은: ['은', '는'], 을: ['을', '를'], 과: ['과', '와'], 으로: ['으로', '로'], 아: ['아', '야'], 이나: ['이나', '나'], 이라: ['이라', '라'], 이었: ['이었', '였'], 이다: ['이다', '다'], 이여: ['이여', '여'], 이라는: ['이라는', '라는'], 이며: ['이며', '며'], 이든: ['이든', '든'], 이야: ['이야', '야'] };
  function josa(w, k) { const f = fin(w), p = JO[k]; if (!p) return w + k; return w + (k === '으로' ? (f === 1 ? '으로' : '로') : f ? p[0] : p[1]); }
  function fmt(t, w) {
    return String(t).replace(/\{([^}.]+)(?:\.([^}]+))?\}/g, (m, k, j) => { const v = w[k]; if (v == null || v === '') { w._miss = (w._miss || []).concat(k); return m; } return j ? josa(v, j) : v; });
  }
  // ---------- 상태 도움 ----------
  const st = S => { const f = S.flags = S.flags || {}; return f.ev = f.ev || { uid: 1, used: {}, last: {}, tags: {}, mem: [], arcs: [], pair: [] }; };
  const nat = (S, id) => S.nations.find(n => n.id === id);
  const per = (S, id) => S.people.find(p => p.id === id);
  const live = p => p && p.died == null;
  const gapping = S => S.clock && S.clock.mode === 'gap';
  function rel(S, a, b) {
    S.rel = S.rel || {}; const k = a < b ? a + '_' + b : b + '_' + a;
    return S.rel[k] || (S.rel[k] = { like: 0, trust: 50, state: 'peace', since: S.year, truce: -99999, why: [] });
  }
  const title = n => n.gov === '부족' ? '족장' : n.gov === '제국' ? '황제' : n.gov === '공화국' ? (n.era >= 3 ? '대통령' : '으뜸 대표') : n.gov === '민주국' ? '대통령' : n.gov === '독재' ? '통치자' : '임금';
  const titleOf = (S, n) => { const P = ISLE.People, k = per(S, n.ruler); return P && P.rulerWord ? P.rulerWord(n, k && k.sex) : title(n); };
  const pname = p => p ? p.name : null;
  const lifeWord = n => n >= 2 ? n + '년 전' : n === 1 ? '지난해' : '얼마 전';
  function log(S, it) {
    it = Object.assign({ y: S.year, k: 'event', n: [], big: 0, who: [] }, it);
    if (ISLE.World && ISLE.World.log) ISLE.World.log(S, it); else { S.log.push(it); if (S.log.length > 600) S.log.splice(0, 100); }
  }
  // 살림 한 단위: 나라 크기에 맞춤
  function unit(n, k) {
    const e = n.era || 0, pop = Math.max(1, num(n.pop));
    const f = ISLE.World && ISLE.World.unit; if (f) { const u = f(n, k); if (u > 0) return u; }
    if (k === 'food') return Math.max(2, Math.abs(num(n.food)) * .1, pop * .02);
    if (k === 'gold') return Math.max(2, Math.abs(num(n.gold)) * .1, pop * .005 * (1 + e));
    if (k === 'know') return Math.max(.5, num(n.know) * .015);
    return Math.max(.5, num(n.culture) * .02);
  }
  const RES = { 민심: 1, 돈: 1, 식량: 1, 군대: 1, 학문: 1, 문화: 1, 단결: 1, 인구: 1 };
  const parse = s => String(s || '').split(/\s+/).filter(Boolean).map(t => { const m = t.match(/^([^+\-:]+)([+-]\d+)$/); if (m) return { k: m[1], v: +m[2] }; const i = t.indexOf(':'); return i > 0 ? { k: t.slice(0, i), a: t.slice(i + 1) } : { k: t, a: '' }; });
  const PERSONS = { 장수: 1, 장수2: 1, 자식: 1, 자식2: 1, 포로: 1, 형제: 1, 왕: 1 };
  function kill(S, p, cause) {
    if (!live(p)) return; const P = ISLE.People;
    if (P && P.kill) { P.kill(S, p.id, cause, rngFor(S, p.id, 3)); return; }
    p.died = Math.floor(S.year); p.cause = cause; (p.hist = p.hist || []).push({ y: S.year, t: cause });
  }
  function touch(S, a, b, dl, why, dt) {
    const r = rel(S, a, b); r.like = clamp(num(r.like) + dl, -100, 100); if (dt) r.trust = clamp(num(r.trust) + dt, 0, 100);
    if (why) { r.why = r.why || []; r.why.push({ t: why, v: dl, y: Math.floor(S.year) }); if (r.why.length > 8) r.why.shift(); }
  }
  // 앞뒤로 정말 바뀐 수만(우리 나라): [['식량', 120], ['행복', 3], …]. 재기만 하고 아무것도 안 바꿈
  function snap(S, n, ids) { const o = { 식량: n.food, 돈: n.gold, 군사: n.army, 백성: S.cities.reduce((a, c) => a + (c.nation === n.id && !c.ruined ? num(c.pop) : 0), 0), 행복: n.happy, 단결: n.unity, 배움: n.know, 문화: n.culture }; for (const k of ['이웃', '이웃2', '벗', '앙숙']) { const m = ids && ids[k] != null && nat(S, ids[k]); if (m && m !== n) o[m.name + ' 사이'] = rel(S, n.id, m.id).like; } return o; }
  function diff(a, b) { const l = []; for (const k in b) { const d = Math.round(num(b[k])) - Math.round(num(a[k])); if (d) l.push([k, d]); } return l; }
  function apply(S, nid, str, ids, why) {
    const n = nat(S, nid); if (!n) return;
    const WE = ISLE.World && ISLE.World.effect;
    for (const e of parse(str)) {
      const { k, v, a } = e;
      if (WE && v != null && (k === '돈' || k === '식량' || k === '학문' || k === '문화' || k === '군대')) { WE(S, nid, k, v); continue; }
      if (k === '민심') n.happy = clamp(num(n.happy) + v * 5, 0, 100);
      else if (k === '단결') n.unity = clamp(num(n.unity) + v * 6, 0, 100);
      else if (k === '돈') n.gold = Math.max(0, num(n.gold) + v * unit(n, 'gold'));
      else if (k === '식량') n.food = Math.max(0, num(n.food) + v * unit(n, 'food'));
      else if (k === '학문') n.know = Math.max(0, num(n.know) + v * unit(n, 'know'));
      else if (k === '문화') n.culture = Math.max(0, num(n.culture) + v * unit(n, 'culture'));
      else if (k === '군대') n.army = Math.max(0, num(n.army) * (1 + .08 * v) + (v > 0 ? v : 0));
      else if (k === '인구') { const m = 1 + .02 * v, l = S.cities.filter(c => c.nation === nid && !c.ruined); l.forEach(c => c.pop = Math.max(1, num(c.pop) * m)); if (!l.length) n.pop = Math.max(1, n.pop * m); }
      else if (k === '이웃' || k === '이웃2' || k === '벗' || k === '앙숙') { if (ids[k] != null) touch(S, nid, ids[k], v * 9, why || '지난 결정', v * 3); }
      else if (k === '믿음') { if (ids.이웃 != null) touch(S, nid, ids.이웃, 0, null, v * 9); }
      else if (k === '모두') S.nations.forEach(o => { if (o.alive && o.id !== nid && !far(S, nid, o.id)) touch(S, nid, o.id, v * 5, why || '소문', v * 2); });
      else if (k === '섬') { const o = (S.isles || []).find(i => i.id === ids.섬); if (o) { o.like = clamp(num(o.like) + v * 12, -100, 100); if (v < 0) o.foe = nid; } }
      else if (k === '벽') { const c = S.cities.find(c => c.id === (ids.도시 != null ? ids.도시 : n.capital)); if (c) c.wall = clamp(num(c.wall) + v, 0, 3); }
      else if (k === '세움') { const c = S.cities.find(c => c.id === n.capital); if (c) { c.specials = c.specials || []; if (!c.specials.includes(a)) c.specials.push(a); } }
      else if (k === '흔적') { const c = S.cities.find(c => c.id === (ids.도시 != null ? ids.도시 : n.capital)); const m = a.split('|'); if (c) { const t = m[1].replace(/_/g, ' '); if (ISLE.World && ISLE.World.addMark) ISLE.World.addMark(S, m[0], c.x + 1, c.y + 1, t); else S.marks.push({ id: S.marks.reduce((q, z) => Math.max(q, z.id), 0) + 1, kind: m[0], x: c.x + 1, y: c.y + 1, y0: Math.floor(S.year), t }); } }
      else if (k === '독립') { const o = (S.isles || []).find(i => i.id === ids.섬); if (o && o.owner >= 0 && ISLE.Outside) ISLE.Outside.free(S, o, a); }
      else if (k === '개척') { const o = (S.isles || []).find(i => i.id === ids.섬); if (o) o.mood = clamp(num(o.mood) + (+a || 0), 0, 100); }
      else if (k === '정착') { const o = (S.isles || []).find(i => i.id === ids.섬); if (o && o.owner < 0 && ISLE.Outside) { ISLE.Outside.own(S, o, n); o.pop = 60; } }
      else if (k === '머묾') { const W = ISLE.World, c = S.cities.find(c => c.id === n.capital); n.flagStay = 1; if (W && W.settle) W.settle(S, nid); else if (c && c.level === 0) c.level = 1; }
      else if (k === '바깥싸움') { if (nid === S.player && !gapping(S) && ISLE.Outside && ISLE.Outside.raid) ISLE.Outside.raid(S, n, (S.isles || []).find(i => i.id === ids.섬), a); }
      else if (k === '사이') setState(S, nid, ids.이웃, a, why);
      else if (PERSONS[k] && a) person(S, n, k === '왕' ? n.ruler : ids[k], a);
    }
  }
  function setState(S, a, b, kind, why) {
    if (b == null) return; const P = ISLE.People, r = rel(S, a, b);
    if (P && P.setState) { P.setState(S, a, b, kind, why || '왕의 결정'); return; }
    if (kind === 'war' && r.state === 'war') return;
    r.state = kind; r.since = S.year; if (kind === 'peace') r.truce = Math.floor(S.year) + 10;
  }
  function person(S, n, id, a) {
    const p = per(S, id); if (!live(p)) return;
    if (a === '죽음') kill(S, p, '사고로 세상을 떠남');
    else if (a === '병') kill(S, p, '병으로 세상을 떠남');
    else if (a === '다침') p.wounded = Math.floor(S.year);
    else if (a === '자람') p.level = clamp(num(p.level) + 2, 1, 30);
    else if (a === '명예') { p.level = clamp(num(p.level) + 1, 1, 30); (p.hist = p.hist || []).push({ y: Math.floor(S.year), t: '나라의 큰 상을 받음' }); }
    else if (a === '풀림') { p.captiveOf = -1; (p.hist = p.hist || []).push({ y: Math.floor(S.year), t: n.name + '에서 풀려남' }); }
    else if (a === '야망') p.trait = '야망';
    else if (a === '충성') p.trait = '충성';
  }
  // ---------- 카드에 넣을 사람·나라 ----------
  const NAMES = ['가온이', '도담이', '마루', '보미', '새벽이', '아람이', '단비', '버들이', '솔이', '여울이', '차돌이', '하늬', '두루', '미르', '바우', '소담이', '이슬이', '잔디', '초롱이', '한결이', '너울이', '달래', '들메', '무던이', '별이', '참이', '오름이', '우물이', '자갈이', '콩새'];
  const GRP = ['', '이웃', '벗', '앙숙', '강한이웃', '약한이웃', '적', '이웃2'];
  const WORD = { 신하: ['어른', '신하', '비서'], 궁: ['큰 움막', '궁', '관저'], 사신: ['심부름꾼', '사신', '대사'] }; // 원시, 고대~산업, 세계대전기~현대
  const far = (S, a, b) => (!!S.wide || ISLE.FOG === true) && !!ISLE.People && ISLE.People.apart(S, a, b); // 배를 몰라 아직 못 만난 바다 건너 나라(나뉜 땅에서만)
  function others(S, n) { return S.nations.filter(o => o.alive && o.id !== n.id && !far(S, n.id, o.id)); }
  function strength(o) { return num(o.army) + num(o.pop) * .02; }
  function fill(S, n, need, R, d) { // d:{ids,w} 를 채움. 못 채우면 false
    const ids = d.ids, w = d.w;
    const setN = o => { ids.이웃 = o.id; };
    const free = l => l.filter(p => !Object.keys(PERSONS).some(k => ids[k] === p.id));
    for (const q of need) {
      if (GRP.includes(q)) {
        if (ids.이웃 != null && q !== '이웃2') continue;
        let l = others(S, n).filter(o => o.id !== ids.이웃);
        const L = o => rel(S, n.id, o.id);
        if (q === '벗') l = l.filter(o => L(o).state !== 'war' && (L(o).like > 12 || L(o).state === 'ally'));
        else if (q === '앙숙') l = l.filter(o => L(o).like < -12 && L(o).state !== 'war');
        else if (q === '적') l = l.filter(o => L(o).state === 'war');
        else if (q === '강한이웃') l = l.filter(o => strength(o) > strength(n) * 1.15 && L(o).state !== 'war');
        else if (q === '약한이웃') l = l.filter(o => strength(o) < strength(n) * .85 && L(o).state !== 'war');
        else l = l.filter(o => L(o).state !== 'war');
        if (!l.length) return false;
        const o = R.pick(l); if (q === '이웃2') ids.이웃2 = o.id; else setN(o);
      } else if (q === '장수' || q === '장수2') {
        if (ids[q] != null) continue;
        const l = free(S.people.filter(p => live(p) && p.nation === n.id && !p.ruler && p.id !== n.ruler && (p.general || p.cls) && num(p.captiveOf == null ? -1 : p.captiveOf) < 0 && S.year - p.born > 17)); if (!l.length) return false; ids[q] = R.pick(l).id;
      } else if (q === '자식' || q === '자식2') {
        if (ids[q] != null) continue;
        const l = free(S.people.filter(p => live(p) && p.nation === n.id && (p.parent === n.ruler || p.par2 === n.ruler) && p.id !== n.ruler && S.year - p.born > 13)); if (!l.length) return false; ids[q] = R.pick(l).id;
      } else if (q === '포로') {
        if (ids[q] != null) continue;
        const l = S.people.filter(p => live(p) && p.captiveOf === n.id); if (!l.length) return false; const p = R.pick(l); const o = nat(S, p.nation); if (!o || !o.alive || o.id === n.id) return false; ids[q] = p.id; if (ids.이웃 == null) ids.이웃 = o.id;
      } else if (q === '옛왕') {
        const l = S.people.filter(p => p.died != null && p.nation === n.id && p.wasRuler !== false && (p.ruler || p.wasRuler || (p.hist || []).some(h => /왕|족장|임금|대통령/.test(h.t || ''))) && S.year - p.died < 400); if (!l.length) return false; const p = l[l.length - 1]; ids.옛왕 = p.id;
      } else if (q === '도시' || q === '항구') {
        if (ids.도시 != null) continue;
        const l = S.cities.filter(c => c.nation === n.id && !c.ruined && (q === '항구' ? c.port : c.id !== n.capital)); if (!l.length) return false; ids.도시 = R.pick(l).id;
      } else if (q === '섬') {
        if (ids.섬 != null) continue;
        const l = (S.isles || []).filter(i => i.found && i.kind !== '빈섬' && (i.owner == null || i.owner < 0)); if (!l.length) return false; ids.섬 = R.pick(l).id;
      } else if (q === '개척지') {
        if (ids.섬 != null) continue;
        const l = (S.isles || []).filter(i => i.owner === n.id); if (!l.length) return false; ids.섬 = R.pick(l).id;
      } else if (q === '원한' || q === '은혜' || q === '베풂' || q === '지은죄') { // 장부의 진짜 옛일
        if (w.옛일) continue;
        const l = (S.ledger || []).filter(e => !e.done && e.k === (q === '원한' || q === '지은죄' ? '원한' : '은혜') && (q === '원한' || q === '은혜' ? e.to : e.by) === n.id && S.year - e.y > 4 && e.t && !/[{}]/.test(e.t) && nat(S, e.by) && nat(S, e.to) && nat(S, e.by).alive && nat(S, e.to).alive && e.by !== e.to);
        if (!l.length) return false; const e = R.pick(l.slice(-6)); ids.장부 = e.id; ids.이웃 = e.by === n.id ? e.to : e.by; w.옛일 = String(e.t).replace(/[.\s]+$/, ''); if (!/(일|것|빚|약속|죄)$/.test(w.옛일)) w.옛일 = '“' + w.옛일 + '”는 옛일'; w.옛해 = lifeWord(Math.floor(S.year - e.y));
      }
    }
    if (ids.이웃 != null && (!nat(S, ids.이웃) || !nat(S, ids.이웃).alive || ids.이웃 !== n.id && far(S, n.id, ids.이웃))) return false;
    // 말 채우기
    for (const k in WORD) w[k] = WORD[k][n.era > 4 ? 2 : n.era > 0 ? 1 : 0];
    w.나라 = n.name; const kg = per(S, n.ruler); w.왕 = pname(kg) || '왕'; w.님 = titleOf(S, n);
    const cap = S.cities.find(c => c.id === n.capital); w.도읍 = cap ? cap.name : n.name + ' 도읍';
    for (const k of ['이웃', '이웃2']) if (ids[k] != null) { const o = nat(S, ids[k]); if (!o) return false; w[k] = o.name; if (k === '이웃') { w.앙숙 = w.벗 = w.적 = o.name; } w[k + '왕'] = pname(per(S, o.ruler)) || o.name + ' 왕'; w[k + '님'] = titleOf(S, o); if (k === '이웃') { w.앙숙왕 = w.벗왕 = w.이웃왕; w.앙숙님 = w.이웃님; } }
    for (const k in PERSONS) if (k !== '왕' && ids[k] != null) {
      const p = per(S, ids[k]); if (p) { w[k] = p.name; w[k + '딸'] = p.sex === 'f' || p.sex === '여' ? '딸' : '아들'; }
      if (!w[k]) return false; w[k + '후'] = w[k];
      if (!live(p)) { const h = p && S.people.find(z => (z.parent === p.id || z.par2 === p.id) && live(z)); w[k + '후'] = h ? w[k] + '의 자식 ' + h.name : w[k] + '의 후손'; }
    }
    if (ids.옛왕 != null) { const p = per(S, ids.옛왕); if (p) w.옛왕 = p.name; }
    if (ids.도시 != null) { const c = S.cities.find(c => c.id === ids.도시); if (c) w.도시 = c.name; }
    if (ids.섬 != null) { const c = S.isles.find(c => c.id === ids.섬); if (c) { w.섬 = c.name; w.산물 = c.goods; } }
    if (!w.이름) { const i = R.int(NAMES.length); w.이름 = NAMES[i]; w.이름2 = NAMES[(i + 1 + R.int(NAMES.length - 1)) % NAMES.length]; }
    return true;
  }
  // 조건을 볼 때 쓰는 요약
  function look(S, n) {
    const wars = others(S, n).filter(o => rel(S, n.id, o.id).state === 'war'), all = S.nations.filter(o => o.alive);
    const mc = S.cities.filter(c => c.nation === n.id && !c.ruined), kg = per(S, n.ruler), E = st(S);
    const pop = Math.max(1, num(n.pop)), foodY = ISLE.World && ISLE.World.foodYears ? ISLE.World.foodYears(S, n) : num(n.food) / pop;
    const reign = E.reign && E.reign[n.id] ? S.year - E.reign[n.id].y : 9;
    const sick = k => (S.disasters || []).some(d => (!k || d.kind === k) && (d.nation === n.id));
    return { S, n, year: S.year, alone: !!S.wide && all.length > 1 && !others(S, n).length, war: wars.length, others: S.wide ? others(S, n).length : all.length - 1, cities: mc.length, port: mc.some(c => c.port), happy: num(n.happy), unity: num(n.unity), era: n.era, reign, dis: sick,
      hungry: sick('famine') || foodY < .3, full: foodY > .8 && !sick('famine'), rich: E.avg && num(n.gold) > E.avg.gold * 1.2, poor: E.avg && num(n.gold) < E.avg.gold * .6,
      big: num(n.land) > (E.avg ? E.avg.land * 1.5 : 1e9), small: E.avg && num(n.land) < E.avg.land * .6, vassal: num(n.vassalOf == null ? -1 : n.vassalOf) >= 0, free: n.gov === '공화국' || n.gov === '민주국', crown: n.gov !== '공화국' && n.gov !== '민주국' && n.gov !== '부족',
      age: kg ? S.year - kg.born : 40, trait: kg ? kg.trait : '', tech: id => (n.techs || []).includes(id), did: id => E.mem.some(m => m.n === n.id && m.c === id), camp: isCamp(S, n), isles: (S.isles || []).filter(i => i.found).length, colony: (S.isles || []).some(i => i.owner === n.id), leader: n.id === lead(S) };
  }
  const CAMP_OK = ['big_beast', 'painted_cave', 'chief_race'];
  function isCamp(S, n) { const l = S.cities.filter(c => c.nation === n.id && !c.ruined); return n.era === 0 && !l.some(c => c.level > 0); }
  const lead = S => { let b = -1, m = -1; S.nations.forEach(o => { if (o.alive && num(o.land) > m) { m = num(o.land); b = o.id; } }); return b; };
  function averages(S) { const l = S.nations.filter(o => o.alive), f = k => l.reduce((a, o) => a + num(o[k]), 0) / Math.max(1, l.length); st(S).avg = { gold: f('gold'), land: f('land') }; }
  // ---------- 고르기 ----------
  const h01 = (S, id, k) => { let h = (S.seed | 0) ^ 0x5bd1e995 ^ Math.imul(k + 1, 0x2545F491); for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193); h ^= h >>> 15; h = Math.imul(h, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  // 판의 색 12가지: 한 판에 3가지가 짙음. 나라 성격·땅·이웃 사정이 고름
  const HUE = { 바다: ['바깥세상'], 장터: ['장사'], 글과별: ['학문'], 노래와신전: ['문화·믿음'], 핏줄: ['가문'], 귓속말: ['소문'], 국경: ['전쟁·외교', '바깥 이웃'], 들판: ['먹고살기'], 광장: ['백성'], 옥좌: ['정치'], 산과물: ['자연'], 옛무덤: [] };
  const hueOf = c => c.art0 === 'tomb' || c.need.some(q => q === '원한' || q === '은혜' || q === '베풂' || q === '지은죄' || q === '옛왕') ? '옛무덤' : Object.keys(HUE).find(k => HUE[k].includes(c.tag)) || '광장';
  const TILT = { 싸움꾼: { 국경: 3, 옥좌: 2 }, 장사꾼: { 장터: 3, 바다: 2 }, 농사꾼: { 들판: 3, 산과물: 2 }, 똑똑이: { 글과별: 3, 귓속말: 1.6 }, 멋쟁이: { 노래와신전: 3, 옛무덤: 1.8 }, 뱃사람: { 바다: 3.5, 장터: 1.6 } }; // world.js TRAITS
  // 고민이 닮은 카드끼리는 한 판에 하나만
  const TWIN = [['tulip_price', 'd_flower_price'], ['cannon_bell', 'd_bell_cannon'], ['time_zone', 'd_one_clock'], ['strong_man', 'd_ask_power'], ['factory_women', 'd_two_shifts'], ['smallpox_cow', 'd_scar_arm'], ['serf_run', 'd_last_day'], ['code_breaker', 'd_broken_code'], ['ai_judge', 'd_machine_judge'], ['statue_fall', 'd_square_statue'], ['language_law', 'd_last_speaker'], ['black_river', 'd_color_river'], ['iron_coin', 'd_hollow_weight'], ['play_mock', 'actor_king'], ['refugee_line', 'boat_people'], ['queen_regent', 'd_borrowed_seal'], ['double_king', 'd_dead_king'], ['stadium', 'd_expo_wall'], ['dancing_plague', 'd_dance'], ['mill_sunday', 'd_rest_day'], ['patent_theft', 'fled_scientist'], ['night_shift_app', 'tea_break'], ['trench_song', 'twin_radio_songs']];
  const RARE = ['적', '포로', '개척지']; // 이 처지가 드물어서 켜 두어도 자주 안 나옴
  function deck(S, n) { // 이 판에서 켜진 카드(다섯에 하나 남짓). 지난 판에서 본 카드는 뒤로 밀림
    const E = st(S); if (E.on && E.onP === n.id) return; const x = look(S, n), prev = {}; (E.prev || []).forEach((id, i, l) => prev[id] = 1 + i / l.length);
    const T = ISLE.T, c = S.cities.find(q => q.id === n.capital), W = {}; Object.keys(HUE).forEach(k => W[k] = 1); const t = TILT[Object.keys(TILT).find(k => String(n.trait).includes(k))]; if (t) Object.keys(t).forEach(k => W[k] *= t[k]);
    if (c && S.terrain) for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) { const X = c.x + dx, Y = c.y + dy; if (X < 0 || Y < 0 || X >= ISLE.W || Y >= ISLE.H) continue; const i = Y * ISLE.W + X, q = S.terrain[i]; if (q <= T.SEA) W.바다 += .012; else if (q === T.MOUNT || q === T.HILL) W.산과물 += .02; else if (q === T.GRASS) W.들판 += .006; if (S.river && S.river[i]) W.산과물 += .02; }
    if (others(S, n).some(o => rel(S, n.id, o.id).like < -8)) W.국경 += .8; if (others(S, n).some(o => rel(S, n.id, o.id).like > 12)) W.핏줄 += .7;
    E.hue = Object.keys(W).map(k => [k, -Math.log(1 - h01(S, k, 1) * .9999) / W[k]]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(a => a[0]);
    const g = {}; for (const q of cards()) if (!q.chain && !q.arc && q.id !== 'camp_where' && q.id.slice(0, 3) !== 'al_' && !tiny(q.id)) { const h = hueOf(q), k = (q.id.slice(0, 5) === 'camp_' ? 'camp' : q.era[0]) + (q.need.some(z => RARE.includes(z)) ? '!' : E.hue.includes(h) ? '+' : '-'); (g[k] = g[k] || []).push(q.id); }
    E.on = {}; for (const k in g) { const l = g[k].sort((a, b) => h01(S, a, 2) + (prev[a] || 0) - h01(S, b, 2) - (prev[b] || 0)), f = k.slice(0, 4) === 'camp' ? .42 : k.slice(-1) === '!' ? .7 : k.slice(-1) === '+' ? .52 : .17, m = Math.floor(l.length * f + h01(S, k, 3)); l.slice(0, m).forEach(id => E.on[id] = 1); }
    for (const [a, b] of TWIN) if (E.on[a] && E.on[b]) delete E.on[h01(S, a, 4) < .5 ? a : b]; if (S.wide) for (const q of cards()) if (q.id.slice(0, 3) === 'al_') E.on[q.id] = 1; /* 우리뿐인 땅 카드는 나뉜 땅에서만 늘 켬 */ E.onP = n.id;
  }
  const twinUsed = (E, id, n) => { const t = TWIN.find(q => q.includes(id)); return t && t.some(q => q !== id && E.used[q] && E.used[q][n] != null); };
  const cpAgain = c => c.arc || c.chain || c.id.slice(0, 5) === 'camp_' || c.own;
  // 나뉜 땅에서 배를 몰라 우리뿐일 때: 남의 나라·장사꾼·손님이 글에 나오거나 이웃 사이가 바뀌는 카드는 안 나옴
  const outs = {}, outsider = c => { if (c.own || c.id.slice(0, 3) === 'al_' || !ISLE.EV_OUT) return false; if (outs[c.id] == null) { const t = JSON.stringify([c.title, c.text, c.opts]); outs[c.id] = ISLE.EV_OUT.test(t) || /(이웃2?|모두|벗|앙숙)[+-]\d/.test(t); } return outs[c.id]; };
  function eligible(S, n, x, c) {
    if (c.chain || x.era < c.era[0] || x.era > c.era[1] || tiny(c.id) !== !!x.calm) return 0; if (x.alone && outsider(c)) return 0;
    const E = st(S), u = E.used[c.id];
    let again = 0; if (x.calm && u && u[n.id] != null) { if (!x.round || S.year - u[n.id] < 30) return 0; again = 1; } // 작은 카드는 한 바퀴: 지금 맞는 것이 다 나온 뒤에야 다시(서른 해는 쉼)
    else if (u && u[n.id] != null) { if (!x.again || cpAgain(c) || S.year - u[n.id] < 500) return 0; again = 1; } // 한 번 나온 카드는 다시 안 나옴. 정말 바닥났을 때만 500년 지난 일이 옛 기록과 함께
    if (u && n.id !== S.player) return 0;             // 이웃은 이미 나온 카드를 되풀이하지 않음
    const cp = c.id.slice(0, 5) === 'camp_'; if (cp !== x.camp && (cp || !CAMP_OK.includes(c.id))) return 0; // 천막 살이 때 카드와 그 뒤 카드를 가름
    if (c.arc && !E.arcs.includes(c.arc)) return 0;
    const off = n.id === S.player && !c.arc && E.on && !E.on[c.id] && c.id !== 'camp_where'; if (off && twinUsed(E, c.id, n.id)) return 0;
    const pi = n.id === S.player && !c.arc && E.prev ? E.prev.indexOf(c.id) : -1, seen = pi < 0 ? 1 : .004 + .3 * Math.pow(1 - pi / E.prev.length, 4); // 지난 판들에서 본 카드는 뒤로, 바로 앞 판 것일수록 더
    let w = c.w * (off ? .2 : again ? .1 : 1) * seen; // 꺼진 카드는 가끔만
    if (c.cond) { const v = c.own ? c.cond(S, n) : c.cond(x); if (!v) return 0; w *= v === true ? 1.6 : v; }
    w *= 1 + .25 * c.need.length; if (c.arc) w *= 2.5;
    if (c.era[1] - c.era[0] <= 1) w *= 1.3; if (x.era >= 5 && n.id === S.player && c.opts.some && c.opts.some(o => Array.isArray(o) && o.slice(3).some(a => a[0] === 'c'))) w *= 1.8; // 짧은 시대일수록 뒤로 이어지는 카드를 먼저
    if (n.id === S.player && u && !again) w *= .5;
    const tg = E.tags[n.id] || []; const i = tg.lastIndexOf(c.tag); if (i >= 0) w *= tg.length - i <= 2 ? .12 : .45;
    return w;
  }
  function draw(S, n, R, again, calm, round) { // calm: 조용할 때의 작은 카드에서만
    if (n.id === S.player) deck(S, n);
    const x = look(S, n), l = []; let tot = 0; x.again = again; x.calm = calm; x.round = round;
    if (x.camp && n.id === S.player && !(st(S).used.camp_where || {})[n.id] && card('camp_where')) { const d = { ids: {}, w: {} }; if (fill(S, n, [], R, d)) return { c: card('camp_where'), d }; } // 첫 카드는 늘 어디에 자리 잡을지
    for (const c of cards()) { const w = eligible(S, n, x, c); if (w > 0) { l.push([c, w]); tot += w; } }
    for (let t = 0; t < 7 && l.length; t++) {
      let r = R() * tot, i = 0; while (i < l.length - 1 && r >= l[i][1]) { r -= l[i][1]; i++; }
      const c = l[i][0], d = { ids: {}, w: {} }; if (c.own) { if (n.id === S.player && !gapping(S)) { d.R = R; return { c, d }; } } else if (fill(S, n, c.need, R, d)) return { c, d };
      tot -= l[i][1]; l.splice(i, 1);
    }
    if (calm && !round) return draw(S, n, R, false, true, true); return again || calm || n.id !== S.player || !st(S).dry ? null : draw(S, n, R, true);
  }
  // 고르기 전에 보여 줄 진짜 수: 잠깐 해 보고 그대로 되돌림(나라의 수만. 식구는 셈으로)
  function amt(S, n, k, v) { if (!S || !n || S.nations[n.id] !== n) return null; if (k === '인구') return Math.round(.02 * v * S.cities.reduce((a, c) => a + (c.nation === n.id && !c.ruined ? num(c.pop) : 0), 0)); const F = { 민심: 'happy', 단결: 'unity', 돈: 'gold', 식량: 'food', 군대: 'army', 학문: 'know', 문화: 'culture' }, f = F[k]; if (!f) return null; const b = {}; for (const q in F) b[F[q]] = n[F[q]]; try { apply(S, n.id, k + (v > 0 ? '+' : '') + v, {}, ''); return Math.round(num(n[f])) - Math.round(num(b[f])); } catch (e) { return null; } finally { Object.assign(n, b); } }
  function hints(o, w, S, n) {
    const m = {}; const add = s => parse(s).forEach(e => { if (e.v == null) return; let k = e.k; if (k === '이웃' || k === '벗' || k === '앙숙') k = w.이웃; else if (k === '이웃2') k = w.이웃2; else if (k === '섬') k = w.섬; else if (k === '모두') k = '이웃들'; else if (!RES[k]) return; else if (k === '돈' && n && n.era < 1) k = '식량'; /* 원시에는 돈 대신 식량이 오감(world.effect) */ if (k) m[k] = (m[k] || 0) + e.v; });
    add(o[1]); const h = Object.keys(m).filter(k => m[k]).map(k => { const h = { k, d: clamp(m[k], -2, 2) }, v = n && n.id === S.player && RES[k] ? amt(S, n, k, m[k]) : null; if (v) h.v = v; return h; });
    if (o.slice(3).some(a => a[0] === 'g')) h.push({ k: '운', d: 0 }); return h;
  }
  const FORE = '조상들'; // 세월 동안 저절로 고른 일은 '조상들이 고른 일'
  function make(S, n, c, d) {
    const E = st(S), w = d.w; w._miss = null;
    if (c.own) { const m = c.make(S, n, d.R); delete d.R; return Object.assign({ who: [n.ruler], n: [n.id], art: artOf(c, n.era), opts: [] }, m, { id: c.id, uid: E.uid++, y: S.year, tag: c.tag, own: 1, data: { n: n.id, ids: {}, w: {}, own: m.data } }); }
    const past = E.used[c.id] && E.used[c.id][n.id] != null && !c.chain ? E.mem.filter(m => m.n === n.id && m.c === c.id).slice(-1)[0] : null, pk = past && per(S, past.k);
    const k = { id: c.id, uid: E.uid++, y: S.year, title: fmt(c.title, w), text: fmt(c.text, w) + (past && ISLE.MENU5 !== true ? ` 옛 기록에도 같은 일이 있다. ${lifeWord(Math.floor(S.year - past.y))} ${past.a ? '조상들은' : pk ? pk.name + ' 때는' : '그때는'} ‘${past.l}’ 쪽을 골랐다.` : ''), who: ['장수', '자식', '포로', '장수2', '자식2'].filter(q => c.need.includes(q) && d.ids[q] != null).map(q => d.ids[q]), n: [n.id].concat(['이웃', '이웃2'].filter(q => d.ids[q] != null).map(q => d.ids[q])), art: artOf(c, n.era), tag: c.tag, opts: c.opts.map(o => ({ t: fmt(o[0], w), hint: hints(o, w, S, n) })), data: { n: n.id, ids: d.ids, w: d.w } };
    if (tiny(c.id)) k.small = 1; if (!k.who.length && n.ruler != null) k.who = [n.ruler]; delete w._miss; if (past) k.origin = { y: past.y, title: past.t, pick: past.l, art: artOf(c, past.e == null ? n.era : past.e), king: past.a ? FORE : pk ? pk.name : null, auto: !!past.a }; return k;
  }
  function mark(S, n, c) {
    const E = st(S); (E.used[c.id] = E.used[c.id] || {})[n.id] = Math.floor(S.year); const t = E.tags[n.id] = E.tags[n.id] || []; t.push(c.tag); if (t.length > 6) t.shift(); E.last[n.id] = S.year;
  }
  // ---------- 내가 고른 길: 고른 일 → 뒷이야기 → 또 고른 일이 한 줄로. 기록만 하고 운(R)은 안 건드림 ----------
  // st(S).path = {id, l:[{id, c:처음 카드, nm, m:마지막 해, s:[{y, a:그림, e:시대, k:0 일어난 일·1 내가 고름·2 조상이 고름, t, T:카드 제목}]}]}
  const PMAX = 60, SMAX = 12, yr0 = S => Math.floor(S.year);
  const book = S => { const E = st(S); return E.path = E.path || { id: 0, l: [] }; };
  const pathOf = (S, id) => id == null ? null : book(S).l.find(p => p.id === id) || null;
  const waits = (S, id) => S.threads.some(h => h.data && h.data.p === id) || (S.pending || []).some(k => k.data && k.data.p === id) || (S.voyages || []).some(v => v.p === id);
  function step(S, p, q) {
    p.s.push(q); p.m = Math.max(p.m, q.y); if (p.s.length <= SMAX) return;
    let i = p.s.findIndex((z, j) => j && !z.k); if (i < 0 || i === p.s.length - 1) i = 1; p.s.splice(i, 1); // 처음과 고른 일은 남김
  }
  const dull = p => p.nm === '장삿배' && p.s.length < 3; // 짐만 싣고 온 배는 이야깃거리가 아님
  function newPath(S, c, nm, q) {
    const B = book(S), p = { id: ++B.id, c, nm: nm || undefined, m: q.y, s: [q] }; B.l.push(p);
    while (B.l.length > PMAX) { const w = B.l.map((z, i) => [z, i]).filter(([z]) => z !== p), v = ([z]) => (waits(S, z.id) ? 1e6 : 0) + (z.s.length > 1 && !dull(z) ? 1e5 : 0) + z.s.length * 1500 + (z.s.some(q => q.k === 1) ? 2000 : 0) + z.m; B.l.splice(w.reduce((a, b) => v(b) < v(a) ? b : a)[1], 1); }
    return p;
  }
  const shortOf = (c, w) => { const t = (ISLE.EV_SHORT || {})[c.id]; return t ? fmt(t, w) : fmt(c.title, w); };
  // 돌아온 일의 쉬운 한 줄. 카드 id 와 짧은 글(또는 긴 글의 첫머리)로 찾음. 없으면 null
  const backs = c => { const l = [], go = (o, i) => o.forEach(a => { if (!Array.isArray(a)) return; if (a[0] === 'n') l.push([i, a[3]]); else if (a[0] === 'k') l.push([i, a[1]]); else if (a[0] === 'g') { go(a[4] || [], i); go(a[7] || [], i); } }); c.opts.forEach((o, i) => go(o.slice(3), i)); return l; };
  const plain = (id, raw, i) => { const c = card(id), w = c && ((ISLE.EV_PLAIN || {})[id] || '').split('|'); if (!w) return null; const l = backs(c); if (!w[0]) { const s = l.filter(z => raw != null ? z[1] === raw : z[0] === i).map(z => z[1].split('|')[0]); return s.length && (raw != null || s.length === 1) && /요$/.test(s[0]) && !/[{]/.test(s[0]) ? s[0] : null; } if (l.length !== w.length) return null; if (raw != null) { const j = l.findIndex(z => z[1] === raw); return j < 0 ? null : w[j]; } const m = l.map((z, j) => [z[0], w[j]]).filter(z => z[0] === i); return m.length === 1 ? m[0][1] : null; };
  const cut = t => { const i = String(t).indexOf('|'); return i < 0 ? [null, String(t)] : [t.slice(0, i), t.slice(i + 1)]; }; // '짧은|긴'
  // 뒷이야기가 온 이야기. 옛 저장의 뒷이야기에는 줄기가 없으므로 그때 기록으로 새로 만듦
  function pathFrom(S, h) {
    const d = h.data, p = pathOf(S, d.p); if (p || d.from === 'sea') return p; const c = card(d.from), y = Math.floor(d.y0); if (!c || !d.label) return null;
    const o = book(S).l.find(z => z.c === d.from && z.s[0].y === y) || newPath(S, d.from, null, { y, a: artOf(c, num(d.e)), e: num(d.e), k: d.a ? 2 : 1, t: d.label, T: fmt(c.title, d.w) }); d.p = o.id; return o;
  }
  // 이어지는 카드가 나옴: 걸음을 적고, 어느 고른 일에서 왔는지 돌려줌
  function enter(S, n, c, d, h) {
    if (n.id !== S.player) return null; let p = null;
    if (h) p = pathFrom(S, h); else if (d.ids.장부 != null) { const e = S.ledger.find(z => z.id === d.ids.장부); p = e && pathOf(S, e.p); }
    if (!p) return null; d.p = p.id; const l = p.s.filter(z => z.k), b = h && l.find(z => z.y === Math.floor(h.data.y0) && z.t === h.data.label) || l[l.length - 1];
    step(S, p, { y: yr0(S), a: artOf(c, n.era), e: n.era, k: 0, t: shortOf(c, d.w), T: fmt(c.title, d.w) });
    return b ? { path: p.id, y0: b.y, pick: b.t, title: b.T, art: b.a, era: b.e, gap: Math.max(0, yr0(S) - b.y), auto: b.k === 2, ch: (st(S).mem.find(m => m.n === n.id && m.y === b.y && m.l === b.t) || {}).ch } : null;
  }
  // 소식 한 줄에 어울리는 그림
  const LOOK = [[/물레방아|방아/, 'factory|2:watermill|4:factory'], [/돌다리|다리를 다시 놓|염소 잔치|국경 줄이/, 'build|1:stonebridge|6:build'], [/동상/, 'work|2:statue'], [/웃는 돌상/, 'ship'], [/새겼|새김|한 줄 새/, 'stele'], [/사진/, 'camera'], [/소금|바닷물을/, 'saltfield'], [/돌이 바다/, 'meteor'], [/광대|연극|가면|주인공으로/, 'mask'], [/시계|늦잠|바늘이/, 'clocktower'], [/우물/, 'well'], [/종을 친다|종이 적을|종이 달렸/, 'temple|2:bell'], [/(^|[^도])둑(이|을|지기|마다)/, 'flood|2:dike'], [/구슬|조각이 짝/, 'bead'], [/그릇/, 'pot|1:bowl'], [/편지를 띄/, 'bottle'], [/다시 종으로/, 'temple|2:bell'], [/국숫집/, 'trade'], [/^배로/, 'ship'], [/첫 알이/, 'animal'], [/곡식이 안/, 'harvest|1:store'], [/빵집|빵을|빵이/, 'harvest|2:bread'], [/지도/, 'road|2:map|4:letter'], [/곳간을|창고/, 'harvest|1:store|4:factory|6:store'], [/북이|북소리/, 'drum|1:festival'], [/등대/, 'sea|1:light|2:sea'], [/별이|별을|별 보는|별 박사/, 'star'], [/큰 나무/, 'tree'], [/돌국|국밥|그 국을|국이 끓/, 'family|2:soup|6:family'], [/유리/, 'trade|2:glass|4:factory'], [/광산/, 'work|1:mine|2:work|4:mine|6:work'],
    [/잔치|춤|노래|축제/, 'festival'], [/무덤|묘|장례|죽었|투구/, 'tomb'], [/학교|글|책|선생|셈/, 'school'], [/혼인|사돈|쌍이/, 'wedding'], [/불이 (났|번)|불탔|산불|큰불|터졌/, 'fire'], [/홍수|강이|강물|강둑|둑이|물이 (도|들|둑)|젖지|젖었/, 'flood'], [/병이|병을|의사|병원|약이|약을|약초|배탈/, 'plague'], [/배가|배를|항구|바다/, 'ship'], [/밭|곡식|이삭|씨앗|볍씨|보리|밀이/, 'harvest'], [/군대|병사|침략|대포|불을 뿜/, 'war'], [/신전|기적/, 'temple'], [/양이|양털|늑대|짐승|소가|새가|고래|고기|말이 행진/, 'animal'], [/돈|값|장사|가게/, 'trade'], [/법이|법을|법으로/, 'law'], [/길이|길을|길로/, 'road'], [/아이|아기/, 'child'], [/움막|탑|다리를|담이|마을이 (생|컸)/, 'build']];
  const lookOf = (t, a, e) => { const q = LOOK.find(z => z[0].test(t)); if (!q) return a; const l = q[1].split(' ').map(k => artAt(k, e)); return l.find(k => hasPic(k, e)) || (hasPic(a, e) === false || hasPic(a, e) == null ? l[l.length - 1] : a); };
  // 소식은 카드 시대가 지난 뒤에도 옴: 지금 시대 그림이 없으면 바로 앞 시대 그림을 씀. [그림, 그림 시대]
  function echoPic(c, t, e) { const a = lookOf(t, c ? artOf(c, Math.min(e, c.era[1])) : 'letter', e); for (let z = e; z >= 0; z--) if (hasPic(a, z) !== false) return [a, z]; return [c ? artOf(c, e) : 'letter', e]; }
  function echoStep(S, n, h, sh, d) {
    const p = pathFrom(S, h); if (!p) return; const c = card(h.data.from), t = fmt(sh || '그 일이 다시 이야기됐다', d.w);
    const q = echoPic(c, t, n.era); step(S, p, { y: yr0(S), a: q[0], e: q[1], k: 0, t });
  }
  // 바다로 보낸 배도 고른 일. nm 이름, t 고른 말 → 이야기 id
  function seaPath(S, n, nm, t, auto) { return n.id === S.player ? newPath(S, 'sea', nm, { y: yr0(S), a: 'ship', e: n.era, k: auto ? 2 : 1, t, T: '바다로 보낸 배' }).id : undefined; }
  function seaStep(S, n, id, t) { const p = n.id === S.player && pathOf(S, id); if (p) step(S, p, { y: yr0(S), a: 'ship', e: n.era, k: 0, t }); }
  function backOf(k) {
    if (!k || !k.data) return null; if (k.data.back) return Object.assign({}, k.data.back);
    const S = ISLE.S, o = k.origin, f = k.data.from; if (!S || !o || !f || f === 'sea' || k.data.n !== S.player) return null; // 옛 저장에 떠 있던 카드
    const c = card(f); if (!c) return null; const n = nat(S, S.player), e = n ? n.era : 0;
    const p = pathOf(S, k.data.p) || newPath(S, f, null, { y: o.y, a: o.art, e, k: o.auto ? 2 : 1, t: o.pick, T: o.title });
    if (k.data.p !== p.id) { k.data.p = p.id; step(S, p, { y: Math.floor(k.y), a: k.art, e, k: 0, t: shortOf(card(k.id) || k, k.data.w || {}), T: k.title }); }
    k.data.back = { path: p.id, y0: o.y, pick: o.pick, title: o.title, art: o.art, era: e, gap: Math.max(0, Math.floor(k.y) - o.y), auto: !!o.auto }; return Object.assign({}, k.data.back);
  }
  // 화면에 보일 걸음. 같은 카드의 '일어난 일'과 '고른 말'은 한 칸(text, pick). 같은 그림은 잇달아 안 나오고 한 이야기에 두 번까지, 맞는 그림이 없으면 art: null
  const MORE = [[/큰물|줄이 꿈쩍/, 'floodrope'], [/푸른|칼이/, 'bluesword'], [/돌이 (또|밤)|하늘 돌/, 'meteor'], [/다리부터|다리가/, 'stonebridge'], [/짐을 가득|답례|금만/, 'trade'], [/수확/, 'harvest'], [/세금을 끊|두 나라|비기|도왔|도와|짝짝이/, 'peace'], [/짝을 찾/, 'family'], [/의회/, 'law'], [/할머니|할아버지|노인/, 'elder'], [/촛불/, 'night'], [/소문/, 'quarrel'], [/쳐들|맞선|싸우|칼|지킨다/, 'war'], [/쫓|떠나|떠난|비운다/, 'exile'], [/화해|악수|합치|놓아|나눈다|나눠|함께|양보/, 'peace'], [/지어|짓는|벽|공사/, 'build'], [/손자|손녀|아이/, 'child'], [/배우|가르|펴낸/, 'school'], [/답장|편지|종이/, 'letter'], [/몰래|숨|덮/, 'night'], [/손님|낯선|이가 (돌아|왔)|지기가 돌아/, 'stranger'], [/식구|집집|만나/, 'family'], [/굶|말랐|모자라|배고/, 'famine'], [/캔다|판다/, 'work'], [/빚|값|되산|사러/, 'trade'], [/왕이|다스/, 'king']];
  let TITLE = null, TITLEN = 0;
  function byTitle(t) { const l = cards(); if (!TITLE || TITLEN !== l.length) { TITLE = {}; TITLEN = l.length; l.forEach(c => { TITLE[c.title] = c; }); } return TITLE[t]; }
  function show(p) {
    const out = [];
    for (const q of p.s) { const b = out[out.length - 1]; if (q.k && b && !b.k && b.T && b.T === q.T && b.y === q.y) { b.k = q.k; b.pick = q.t; } else out.push(Object.assign({}, q)); }
    const used = {}, file = (a, e) => PIC && (e | 0) === 3 && PIC.has('card_' + a + '_g') ? a + 'g' : PIC && PIC.has('card_' + a + '_' + LET(e)) ? a + LET(e) : a; let last = null;
    return out.map(q => {
      const c = byTitle(q.T), t = q.t + ' ' + (q.pick || ''), e = q.e, l = [q.a];
      for (const L of [LOOK, MORE]) for (const z of L) if (z[0].test(t)) z[1].split(' ').forEach(k => l.push(artAt(k, e)));
      if (c) l.push(artAt(c.art0 || c.art, e));
      const a = l.find(k => hasPic(k, e) !== false && file(k, e) !== last && !(used[file(k, e)] >= 2)) || null;
      if (a) { last = file(a, e); used[last] = (used[last] || 0) + 1; }
      return { y: q.y, art: a, era: e, mine: q.k === 1, auto: q.k === 2, text: q.t, pick: q.pick, title: q.T || p.s[0].T };
    });
  }
  function paths(S) {
    S = S || ISLE.S; if (!S) return []; (S.pending || []).forEach(backOf); const nm = ISLE.EV_NAME || {};
    return book(S).l.map(p => { const c = card(p.c); return { id: p.id, name: p.nm || nm[p.c] || (c ? String(p.s[0].T).split(' ').pop() : '옛일'), open: waits(S, p.id), last: p.m, steps: show(p) }; })
      .filter((p, i) => p.open || book(S).l[i].s.length > 1 && !dull(book(S).l[i])).sort((a, b) => b.last - a.last || b.id - a.id).concat(ISLE.Culture ? ISLE.Culture.steps(S) : []).sort((a, b) => b.last - a.last); // 문화가 자라 온 길도 같은 줄로
  }
  // ---------- 고른 뒤 ----------
  function later(S, n, c, d, list, label, R, a0, pid) { // pid: 내가 고른 길의 번호. 뒤에 올 일을 몇 개 걸었는지 돌려줌
    let got = 0;
    for (const a of list || []) {
      const base = { n: n.id, ids: d.ids, w: d.w, from: c.id, y0: S.year, label, king: n.ruler, e: n.era, a: a0 ? 1 : 0, p: pid }, th = S.threads.length;
      if (a[0] === 'n') { if (a[5] == null || R.chance(a[5])) S.threads.push({ id: 'news', step: 1, due: soon(S, n, R.range(a[1], a[2]), a[1], a[2]), data: Object.assign(base, { t: a[3], e: a[4] || '' }) }); }
      else if (a[0] === 'c') { if (a[4] == null || R.chance(a[4])) S.threads.push({ id: 'card', step: 1, due: soon(S, n, R.range(a[1], a[2]), a[1], a[2], a[3]), data: Object.assign(base, { c: a[3] }) }); }
      else if (a[0] === 'k') S.threads.push({ id: 'king', step: 1, due: n.era >= 4 ? soon(S, n, 5 + R() * 7, 5, 12) : S.year + 1, data: Object.assign(base, { t: a[1], e: a[2] || '' }) });
      else if ((a[0] === 'l' || a[0] === 'L') && d.ids.이웃 != null) {
        const by = a[0] === 'l' ? n.id : d.ids.이웃, to = a[0] === 'l' ? d.ids.이웃 : n.id, t = fmt(a[3], d.w), P = ISLE.People;
        let e; if (P && P.addLedger) e = P.addLedger(S, { by, to, k: a[1], t, w: a[2], person: n.ruler });
        else S.ledger.push(e = { id: S.ledger.reduce((m, e) => Math.max(m, e.id), 0) + 1, y: Math.floor(S.year), by, to, k: a[1], t, w: a[2], person: n.ruler, known: [by, to], done: false });
        if (e && pid != null) { e.p = pid; got++; }
      }
      if (S.threads.length > th) got++;
    }
    return got;
  }
  const TASTE = { grow: { 식량: 1, 인구: 1, 돈: .4 }, trade: { 돈: 1, 이웃: .6 }, learn: { 학문: 1.2 }, culture: { 문화: 1.2, 민심: .3 }, war: { 군대: 1.2, 이웃: -.4 }, peace: { 이웃: .9, 민심: .6, 모두: .8 } };
  const MIND = { 용감: { 군대: .7 }, 침착: { 돈: .5, 학문: .4 }, 다혈질: { 군대: .6, 이웃: -.5 }, 충성: { 단결: .7, 믿음: .6 }, 야망: { 돈: .7, 군대: .5, 민심: -.2 }, 다정: { 민심: .9, 이웃: .4 } };
  function autoPick(S, n, c, R) {
    const kg = per(S, n.ruler), a = TASTE[gapping(S) && n.id === S.player && TASTE[S.clock.will] ? S.clock.will : n.policy] || {}, b = MIND[kg && kg.trait] || {};
    let bi = 0, bs = -1e9; c.opts.forEach((o, i) => {
      let s = R() * 2.2; parse(o[1]).forEach(e => { if (e.v == null) return; let g = .35 + (a[e.k] || 0) + (b[e.k] || 0); if (e.k === '민심' && n.happy < 35) g += .9; if (e.k === '식량' && num(n.food) < unit(n, 'food') * 4) g += .8; if (e.k === '돈' && num(n.gold) < unit(n, 'gold') * 3) g += .5; s += e.v * g; });
      if (s > bs) { bs = s; bi = i; }
    }); return bi;
  }
  let CH = []; // 방금 고른 일로 바뀐 수
  function resolve(S, n, c, d, i, R, a0) {
    const o = c.opts[i], w = d.w, label = fmt(o[0], w), why = fmt(c.title, w);
    let t = fmt(o[2], w), list = o.slice(3);
    const b0 = n.id === S.player ? snap(S, n, d.ids) : null; apply(S, n.id, o[1], d.ids, why);
    const fight = /바깥싸움/.test(o[1]) && (S.battles || []).some(q => q.att === -2); if (fight) { t += ' 이제 칼을 들 차례다.'; list = list.filter(a => a[0] !== 'g'); }
    for (const a of o.slice(3)) if (a[0] === 'g' && !fight) { const ok = R.chance(a[1]), q = ok ? 2 : 5; t += ' ' + fmt(a[q], w); apply(S, n.id, a[q + 1], d.ids, why); list = list.concat(a[q + 2] || []); }
    const ch = b0 ? diff(b0, snap(S, n, d.ids)) : []; CH = ch;
    const me = n.id === S.player, p = me ? pathOf(S, d.p) : null, pid = me ? (p ? p.id : book(S).id + 1) : undefined, q = { y: yr0(S), a: artOf(c, n.era), e: n.era, k: a0 ? 2 : 1, t: label, T: why };
    if (p) step(S, p, q); let road = p ? p.id : undefined; if (later(S, n, c, d, list, label, R, a0, pid) && me && !p) road = newPath(S, c.id, null, q).id;
    if (me && /정착/.test(o[1])) { const z = (S.isles || []).find(z => z.id === d.ids.섬); if (z) z.p = pid; } // 나중에 그 섬이 독립할 때 이어짐
    if (d.ids.장부 != null) { const e = S.ledger.find(z => z.id === d.ids.장부); if (e) e.done = true; }
    const E = st(S); E.mem.push({ y: Math.floor(S.year), n: n.id, c: c.id, i, l: label, t: why, k: n.ruler, e: n.era, a: a0 ? 1 : 0, p: road, kn: n.id === S.player ? w.왕 : undefined, r: n.id === S.player && p && /\{/.test(o[2]) ? t.split(/(?<=[.?!])\s/)[0].slice(0, 40) : undefined, ch: ch.length ? ch : undefined }); if (c.id === 'camp_where' && n.id === S.player) E.first = { i, l: label, y: Math.floor(S.year) }; if (E.mem.length > 260) { let q = E.mem.findIndex(m => m.n !== S.player); if (q < 0) q = E.mem.findIndex(m => m.a); E.mem.splice(q < 0 ? 0 : q, 1); }
    return t;
  }
  function rngFor(S, uid, i) { return ISLE.rng(((S.seed >>> 0) ^ Math.imul(uid + 1, 0x9E3779B1) ^ Math.imul(i + 7, 0x85EBCA6B)) >>> 0); }
  // 아무도 묻지 않고 스스로 정함(이웃 나라, 세월 동안의 우리)
  function auto(S, n, c, d, R) {
    const i = autoPick(S, n, c, R), t = resolve(S, n, c, d, i, R, 1), mine = n.id === S.player;
    log(S, { t: (mine ? '' : `${n.name}, ‘${fmt(c.title, d.w)}’. `) + t, k: 'decide', n: [n.id].concat(d.ids.이웃 != null ? [d.ids.이웃] : []), big: mine ? 1 : 0, who: n.ruler != null ? [n.ruler] : [] });
    return t;
  }
  function choose(i, S, auto) { // auto: 사람이 누르지 않고 화면이 대신 넘길 때 true
    S = S || ISLE.S; const k = S && S.pending && S.pending[0]; if (!k) return { t: '', back: [] };
    i = clamp(i | 0, 0, k.opts.length - 1); S.pending.shift();
    if (k.kind === 'legacy') { ISLE.emit('chosen', { card: k, i: 0, t: '' }); return { t: '', back: [], pass: true }; }
    if (k.kind === 'will' || k.id === 'will') return chooseWill(S, k, i);
    const c = card(k.id), n = nat(S, k.data.n); if (!c || !n) return { t: k.opts[i].t, back: [] };
    if (c.own) { const R = rngFor(S, k.uid, i), r = c.act ? c.act(S, n, i, R, k.data.own) : '', t = (r && r.t) || (typeof r === 'string' && r) || '그렇게 하기로 했다.'; st(S).mem.push({ y: Math.floor(S.year), n: n.id, c: c.id, i, l: k.opts[i].t, t: k.title, k: n.ruler }); log(S, { t: k.title + ': ' + t, k: 'decide', n: k.n, big: 1, who: k.who }); ISLE.emit('chosen', { card: k, i, t }); return { t, back: (r && r.back) || [] }; }
    const E = st(S), before = E.mem.filter(m => m.n === n.id && m.c === k.data.from).slice(-1)[0];
    const th = S.threads.length, R = rngFor(S, k.uid, i), t = resolve(S, n, c, k.data, i, R, auto);
    const back = []; if (before) back.push(ISLE.yearText(before.y) + (before.a ? '에 조상들이 고른 ‘' : '에 고른 ‘') + before.l + '’에서 이어진 일');
    if (S.threads.length > th) back.push('뒷이야기가 있어요.');
    log(S, { t: k.title + ': ' + t, k: 'decide', n: k.n, big: 1, who: k.who }); if (S.album && c.arc) S.album.push({ y: Math.floor(S.year), t: k.title, k: k.art });
    ISLE.emit('chosen', { card: k, i, t, origin: k.origin || null, ch: CH }); return { t, back, origin: k.origin || null, ch: CH };
  }
  // 처음 고른 일: 화면이 작은 옛 카드로 보여 줄 것 {y, title, pick, art, king}
  function originOf(S, h, n) { const c = card(h.data.from); return c && h.data.label ? { y: Math.floor(h.data.y0), title: fmt(c.title, h.data.w), pick: h.data.label, art: artOf(c, h.data.e == null ? n.era : h.data.e), king: h.data.a ? FORE : h.data.w.왕 || null, auto: !!h.data.a, ch: (st(S).mem.find(m => m.n === n.id && m.c === h.data.from && m.y === Math.floor(h.data.y0)) || {}).ch } : null; }
  function push(S, n, c, d, from, origin, h) {
    const bk = c.own ? null : enter(S, n, c, d, h), k = make(S, n, c, d); if (bk) { k.data.back = bk; } if (d.p != null) k.data.p = d.p; if (from) k.data.from = from; if (origin) k.origin = origin; mark(S, n, c); S.pending.push(k); st(S).liveNo = 0; st(S).shownAt = st(S).vis = S.year; st(S).shown = num(st(S).shown) + 1; ISLE.emit('pending', k); return k;
  }
  // ---------- 이어지는 일 ----------
  let NEWS = null; // 옛 글 끝부분 → [짧은, 긴]
  function oldNews(t) {
    if (!NEWS) { NEWS = []; const w = l => (l || []).forEach(a => { if (a[0] === 'n') NEWS.push(cut(a[3])); else if (a[0] === 'k') NEWS.push(cut(a[1])); else if (a[0] === 'g') { w(a[4]); w(a[7]); } }); cards().forEach(c => c.opts.forEach(o => Array.isArray(o) && w(o.slice(3)))); }
    return NEWS.find(q => q[0] != null && q[1].endsWith(t)) || null;
  }
  function threads(S, R) {
    if (!S.threads.length) return; const due = [], E = st(S), gap = gapping(S), me = nat(S, S.player); let hot = null; // 우리 뒷이야기는 한 번에 하나, 빈 시간에(세월 동안은 tick마다 하나)
    if (me && me.era >= 4) S.threads = S.threads.filter(h => !(h.id === 'news' && h.data.n === me.id && S.year - h.data.y0 > 150 && h.due < S.year)); // 산업부터는 까마득한 옛일의 작은 소식은 접음(1,400년 전 일이 현대에 뜨던 것)
    if (me && (gap || E.vis == null || S.year - E.vis >= 1)) for (const h of S.threads) if ((h.id === 'news' || h.id === 'king' && !gap && me.ruler != null && me.ruler !== h.data.king) && h.data.n === me.id && h.due <= S.year && (!hot || h.due < hot.due)) hot = h;
    S.threads = S.threads.filter(h => {
      if (h.id !== 'news' && h.id !== 'card' && h.id !== 'king') return true;
      const n = nat(S, h.data.n); if (!n || !n.alive) return false;
      if (h.data.ids.이웃 != null && !(nat(S, h.data.ids.이웃) || {}).alive) return false;
      if (h.due > S.year) return true;
      if (h.id === 'king' && (n.ruler === h.data.king || n.ruler == null)) return true;
      if (h.id === 'king' && gapping(S) && n.id === S.player) return true;      // 세월이 끝나고 새 왕에게 돌아옴
      if (h.id === 'card' && n.id === S.player && gapping(S) && (/^(arc|fam)_/.test(h.data.c) || (ISLE.EV_WAIT || {})[h.data.c])) return true; // 큰 줄기는 새 왕을 기다림
      if (h.id === 'card' && n.id === S.player && !gapping(S) && (S.pending.length || due.some(q => q.id === 'card'))) return true;
      if (h.id === 'card' && n.id === S.player && gapping(S) && h.due > S.year - 2 && S.clock.left < 6) return true;
      if (h.id !== 'card' && n.id === S.player && h !== hot) return true;
      due.push(h); return false;
    });
    for (const h of due) {
      const n = nat(S, h.data.n), d = { ids: Object.assign({}, h.data.ids), w: Object.assign({}, h.data.w) }, yr = Math.floor(S.year - h.data.y0);
      if (h.id === 'card' && (ISLE.EV_WAIT || {})[h.data.c] && card(h.data.c) && n.era < card(h.data.c).era[0]) { h.due = S.year + 3; S.threads.push(h); continue; } // 그 시대가 오기를 기다리는 카드
      const c0 = card(h.data.c), before = d.w.왕; delete d.ids.장부;
      if (!fill(S, n, c0 ? c0.need : [], R, d)) { if (c0 && n.id === S.player && S.year < h.due + (h.data.c.slice(0, 4) === 'arc_' ? 400 : 25)) S.threads.push(h); continue; }
      d.w.그왕 = h.data.king === n.ruler ? '왕 자신' : before; d.w.전 = lifeWord(yr); d.w.그해 = ISLE.yearText(Math.floor(h.data.y0)); d.w.고른 = h.data.label;
      if (h.id === 'card' && c0 && !c0.chain && !c0.arc && E.used[c0.id] && E.used[c0.id][n.id] != null) continue; // 이미 저절로 나왔던 카드는 두 번 안 나옴
      if (h.id === 'card') { if (!c0 || n.era < c0.era[0] || n.era > c0.era[1]) continue; if (n.id === S.player && !gapping(S)) push(S, n, c0, d, h.data.from, originOf(S, h, n), h); else { mark(S, n, c0); enter(S, n, c0, d, h); auto(S, n, c0, d, R); } continue; }
      const b0 = n.id === S.player ? snap(S, n, d.ids) : null; apply(S, n.id, h.data.e, d.ids, fmt((card(h.data.from) || {}).title || '옛일', d.w));
      const pl = plain(h.data.from, h.data.t); let [sh, full] = cut(h.data.t); if (sh == null) { const z = oldNews(full); if (z) [sh, full] = z; } // 옛 저장의 소식에는 짧은 글이 없음
      const t = fmt(full, d.w), mine = n.id === S.player, ch = b0 ? diff(b0, snap(S, n, d.ids)) : []; if (mine) echoStep(S, n, h, sh, d);
      const og = originOf(S, h, n); if (mine && og) { const m = st(S).mem.find(m => m.n === n.id && m.c === h.data.from && m.y === og.y); if (m) (m.b = m.b || []).push({ y: Math.floor(S.year), t, ch: ch.length ? ch : undefined, h: pl || undefined, s: Math.sign(parse(h.data.e).reduce((a, e) => a + num(e.v), 0)) }); }
      log(S, { t: (mine ? '' : `${n.name}, ‘${og ? og.title : '옛일'}’ 뒷이야기. `) + t, k: 'echo', origin: mine ? og : undefined, n: [n.id].concat(d.ids.이웃 != null ? [d.ids.이웃] : []), big: mine ? 1 : 0, who: [] });
      if (mine) { E.vis = S.year; E.echo = num(E.echo) + 1; ISLE.emit('echo', { t, ch, y0: h.data.y0, label: h.data.label, origin: og, city: d.ids.도시, pl, sh: sh == null ? null : fmt(sh, d.w) }); }
    }
  }
  // ---------- 지난 판 기억: ui가 localStorage에 넣고 뺌 ----------
  let seen = [];
  const setSeen = l => { seen = Array.isArray(l) ? l.filter(q => typeof q === 'string').slice(-500) : []; ISLE.Events.seenPrev = seen; };         // World.create 앞에
  const getSeen = S => { S = S || ISLE.S; if (!S) return seen.slice(); const E = st(S), me = Object.keys(E.used).filter(id => E.used[id][S.player] != null && id !== 'camp_where'), p = E.prev || []; return p.filter(id => !me.includes(id)).concat(me).slice(-500); }; // 저장할 때마다
  // ---------- 한 계절 ----------
  function rate(S, n, x) { // 한 해에 카드가 올 확률: 조용하면 드물고 어지러우면 잦음
    let p = .1; if (x.camp) p += .22; if (x.reign < 3) p += .12; if (x.war) p += .06; if (x.dis()) p += .1; if (x.happy < 35) p += .06; if (x.unity < 35) p += .04; if (x.hungry) p += .05; if (x.era >= 5) p += .06; if (x.happy > 70 && !x.war) p -= .03; return p;
  }
  function init(S, R) {
    const E = st(S); S.pending = S.pending || []; S.threads = S.threads || []; S.ledger = S.ledger || []; S.log = S.log || []; S.marks = S.marks || [];
    const arcs = [...new Set(cards().filter(c => c.arc).map(c => c.arc))]; E.arcs = []; const k = Math.min(arcs.length, 2 + R.int(2));
    E.prev = seen.slice(-500); const old = a => E.prev.includes('arc_' + a + '1'); const fresh = arcs.filter(a => !old(a)), from = fresh.length >= k ? fresh : arcs; while (E.arcs.length < k) { const a = R.pick(from); if (!E.arcs.includes(a)) E.arcs.push(a); }
    E.reign = {}; averages(S);
  }
  const base = (S, n, old) => { const E = st(S), o = old && E.reign0 && E.reign0[old.k]; E.reign0 = {}; if (o) E.reign0[old.k] = o; /* 방금 떠난 왕의 것은 '남긴 것' 카드가 씀 */ E.reign0[n.ruler] = { y: S.year, gold: num(n.gold), pop: num(n.pop), era: n.era, cities: S.cities.filter(c => c.nation === n.id && !c.ruined).length }; }; // 왕이 앉던 날의 살림
  // 첫 왕은 8~10분(24~30년): 그 앞에 병으로 떠나지 않고, 그 뒤에는 오래 끌지 않음
  const firstEnd = S => 24 + h01(S, 'king', 6) * 5.5;
  function firstKing(S, n, E, R) {
    if (E.k0 == null) E.k0 = S.year - ISLE.START < 3 ? n.ruler : -1; const p = E.k0 === n.ruler && per(S, E.k0); if (!live(p)) return;
    if (S.year - ISLE.START >= firstEnd(S) && !S.pending.length && !(S.battles || []).length && ISLE.People && ISLE.People.kill) ISLE.People.kill(S, p, S.year - p.born >= 56 ? '늙어서 잠자듯' : '병을 얻어', R);
  }
  { const P = ISLE.People, K = P && P.kill; if (K) P.kill = function (S, p, cause, ...a) { const q = typeof p === 'number' ? per(S, p) : p, E = S.flags && S.flags.ev; if (q && E && E.k0 === q.id && S.year - ISLE.START < firstEnd(S) && !/싸움|싸우|맞붙|결투|칼|화살|암살|처형|명으로/.test(cause || '')) return; return K.call(P, S, p, cause, ...a); }; }
  function tick(S, dt, R) {
    const E = st(S); if (!E.arcs.length && cards().some(c => c.arc)) init(S, R);
    if (!E.truceFix) { E.truceFix = 1; for (const k in S.rel) if (S.rel[k].truce === 0) S.rel[k].truce = -99999; } // 옛 저장: 0은 '약속 없음'이었음
    E.reign = E.reign || {}; S.nations.forEach(n => { if (!n.alive || E.reign[n.id] && E.reign[n.id].k === n.ruler) return; const old = E.reign[n.id];
      E.reign[n.id] = { k: n.ruler, y: S.year }; if (n.id !== S.player) return; if (gapping(S)) { E.reign0 = {}; return; }
      // 세월 없이 바로 바뀌는 때(현대 지도자)도 남긴 것을 보여 줌
      if (old && old.k != null && E.reign0 && E.reign0[old.k] && S.year - old.y >= 8 && num(E.legNo) >= 12 && E.legDone !== old.k && !(ISLE.gapYears(S.year) > 0 && S.year <= (ISLE.GAP_END || 1776)) /* 유언이 올 때는 유언 뒤에 한 번만 */ && !E.mem.some(m => m.c === 'will' && m.k === old.k) && !S.pending.length) { const lg = legacy(S, n.id, old.k); if (lg && lg.items.some(q => !['남은 식구', '남은 이름', '꺼지지 않은 불', '빈자리', '마지막으로 고른 일'].includes(q.title))) S.pending.push(lg), E.legNo = 0, E.legDone = old.k; }
      base(S, n, old); });
    { const n = nat(S, S.player); if (n && n.alive && n.ruler != null && !gapping(S) && !(E.reign0 && E.reign0[n.ruler])) base(S, n); }
    E.t = num(E.t) + 1; if (!E.avg || E.t % 4 === 0) averages(S);
    threads(S, R);
    sights(S, R);
    for (const n of S.nations) {
      if (!n.alive || n.ruler == null) continue; const mine = n.id === S.player && !gapping(S);
      if (mine) {
        firstKing(S, n, E, R); if (E.vis == null) E.vis = S.year; if (!S.pending.length && S.year - E.vis >= 2.25) sights(S, R, true); // 45초 비면 작은 일을 꼭 알림
        E.legNo = num(E.legNo) + dt; E.liveNo = num(E.liveNo) + dt; // 마지막 큰 카드 뒤 실제로 산 햇수
        const PC = ISLE.PACE, old = PC.old; const ofs = ISLE.People ? ISLE.People.offers(S) : [], newO = ISLE.QUIET ? ofs.some(o => o.id > num(E.askO)) : ofs.length > 0; if (ISLE.QUIET && newO) E.askO = Math.max(...ofs.map(o => num(o.id))); /* 답을 안 한 제안이 걸려 있다고 조용한 때를 안 세면 몇 분이 비었음(도안팀 224초) → 새로 온 것만 셈 */ if (S.battles.length || S.pending.length || newO) E.askY = S.year; /* 카드가 아니어도 무엇이든 물었으면 */ const ago = S.year - Math.max(num(E.last[n.id] == null ? -1e9 : E.last[n.id]), old || E.askY == null ? -1e9 : E.askY); if (S.pending.length || S.battles.length && !old || ago < (old ? 1.5 : ISLE.secY(S, PC.near))) continue;
        const live = num(E.liveNo); const x = look(S, n), t0 = E.y0 == null ? (E.y0 = S.year) : E.y0, early = S.year - t0 < 15.5, first = x.camp && !(E.used.camp_where || {})[n.id];
        E.livePrev = E.livePrev || {}; const quiet = E.dry = E.shownAt != null && (old ? live >= 3.5 + h01(S, 'q', num(E.shown)) * 3 : Math.min(live, ago) >= ISLE.secY(S, PC.lull + h01(S, 'q', num(E.shown)) * PC.more)), must = first || quiet || (early && S.year - num(E.last[n.id]) >= 2.75); // 시작하자마자 첫 카드, 첫 5분은 1분이 비지 않게
        if (!must && !R.chance(1 - Math.pow(1 - rate(S, n, x), dt))) continue;
        const g = ISLE.QUIET && quiet && !first && !x.war && R.chance(QUIET_P) && draw(S, n, R, false, true) || draw(S, n, R); if (g) push(S, n, g.c, g.d);
        else if (quiet) E.liveNo = old ? 2.5 : Math.max(0, ISLE.secY(S, PC.lull) - 1); // 맞는 카드가 없으면 한 해 뒤에 다시
      } else if (R.chance(1 - Math.pow(1 - (n.id === S.player ? .003 : .012), dt))) {
        const g = draw(S, n, R); if (g) { mark(S, n, g.c); enter(S, n, g.c, g.d); auto(S, n, g.c, g.d, R); }
      }
    }
  }
  // ---------- 작은 일: 지도에 뜨고, 놓쳐도 손해 없음 ----------
  const SIGHT = () => ISLE.EV_SIGHT || [];
  function spot(S, c, where, R) {
    const T = ISLE.T, ok = { port: t => t <= 1, sea: t => t <= 1, forest: t => t === T.FOREST, hill: t => t === T.HILL || t === T.MOUNT, field: t => t === T.FARM || t === T.GRASS }[where], W = ISLE.W, H = ISLE.H;
    const far = where === 'city' ? 1 : 7; for (let k = 0; k < 40; k++) { const x = c.x + R.int(far * 2 + 1) - far, y = c.y + R.int(far * 2 + 1) - far; if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue; const q = y * W + x, t = S.terrain ? S.terrain[q] : 3; if (where === 'river' ? S.river && S.river[q] : ok ? ok(t) : t > 1) return [x, y]; } return null;
  }
  function sights(S, R, tell) {
    const E = st(S); S.sights = (S.sights || []).filter(q => q.until > S.year); if (gapping(S)) { E.sg = S.year + .5; E.vis = null; return; }
    if (!tell && E.sg != null && S.year < E.sg || !tell && S.sights.length > 2) return;
    const n = nat(S, S.player >= 0 ? S.player : lead(S)); if (!n || !n.alive) return; const cs = S.cities.filter(c => c.nation === n.id && !c.ruined); if (!cs.length) return;
    const c = R.pick(cs), x = look(S, n), mon = S.month != null ? S.month : (Math.floor((S.year - Math.floor(S.year)) * 12) + 12) % 12, sea = ISLE.SEASON(mon), seen = E.seen = E.seen || [];
    const l = SIGHT().map((q, i) => [q, i]).filter(([q, i]) => q[0] <= n.era && q[1] >= n.era && !seen.includes(i) && (q[3] !== 'port' || c.port) && (q[6] == null || (typeof q[6] === 'string' ? q[6] === sea : q[6](x))));
    if (!l.length) { seen.splice(0, seen.length >> 1); return; }
    let tot = 0; const ws = l.map(([q]) => { const w = q[1] - q[0] >= 5 ? .8 : 1.6; tot += w; return w; }); let r = R() * tot, k = 0; while (k < l.length - 1 && r >= ws[k]) { r -= ws[k]; k++; }
    const [q, i] = l[k], p = spot(S, c, q[3], R) || spot(S, c, 'city', R); if (!p) return; seen.push(i); if (seen.length > 34) seen.shift();
    const d = { ids: { 도시: c.id }, w: {} }; if (!fill(S, n, [], R, d)) return; d.w.도시 = c.name; let t = fmt(q[4], d.w);
    if (q[5] === '옛일') { const old = S.log.filter(e => e.big >= 1 && S.year - e.y > 40 && e.t && e.t.length < 90 && (!e.n || !e.n.length || e.n.includes(n.id))); if (!old.length) { seen.push(i); return; } const e = R.pick(old); t += ` “${lifeWord(Math.floor(S.year - e.y))} 일이지. ${e.t}”`; }
    const o = { id: E.sid = num(E.sid) + 1, x: p[0], y: p[1], k: q[2], t, until: S.year + 1.25, gift: q[5] }; S.sights.push(o); E.sg = S.year + R.range(1, 2); ISLE.emit('sight', o); if (tell) { E.vis = S.year; ISLE.emit('echo', { t, small: true, head: c.name + '에서', sight: o.id, origin: null }); } // 자리를 못 찾으면 다음 계절에 바로 다시
  }
  function tapSight(id, S) {
    S = S || ISLE.S; const i = (S && S.sights || []).findIndex(q => q.id === id); if (i < 0) return { t: '' }; const o = S.sights.splice(i, 1)[0], n = nat(S, S.player >= 0 ? S.player : lead(S)), g = o.gift === '옛일' ? '문화' : o.gift;
    if (n && g) { if (g === '민심') n.happy = clamp(num(n.happy) + 1, 0, 100); else { const f = { 식량: 'food', 돈: 'gold', 학문: 'know', 문화: 'culture' }[g]; if (f) n[f] = num(n[f]) + Math.max(.2, num(n[f]) * .002); } }
    return { t: o.t, gift: g };
  }
  // ---------- 유언 ----------
  function will(S, nid, kid) {
    const n = nat(S, nid), kg = per(S, kid) || { name: '왕', hist: [], born: S.year - 50 }; if (!n) return null;
    const E = st(S), R = rngFor(S, E.uid, 77), x = look(S, n), mem = E.mem.filter(m => m.n === nid && m.k === kid && !m.a), last = mem.slice(-1)[0];
    const foe = others(S, n).slice().sort((a, b) => rel(S, nid, a.id).like - rel(S, nid, b.id).like)[0], pal = others(S, n).slice().sort((a, b) => rel(S, nid, b.id).like - rel(S, nid, a.id).like)[0];
    const heir = S.people.find(p => (p.parent === kid || p.par2 === kid) && live(p) && p.nation === nid), g0 = (E.reign0 || {})[kid], reign = g0 ? Math.floor(S.year - g0.y) : 0;
    const w = { 나라: n.name, 왕: kg.name, 님: titleOf(S, n), 앙숙: foe && foe.name, 벗: pal && pal.name, 자식: heir ? heir.name : null, 해: reign > 1 ? reign : null, 고른: last ? last.l : null, 일: last ? last.t : null, 별명: kg.nick || null, 소원: kg.wish || null, 나이: Math.max(1, Math.floor(S.year - kg.born)) };
    x.kg = kg; x.w = w; x.age = w.나이; if (kg.trait) x.trait = kg.trait; x.foe = foe ? rel(S, nid, foe.id).like : 0; x.foeWar = foe && rel(S, nid, foe.id).state === 'war'; x.pal = pal ? rel(S, nid, pal.id).like : 0; x.memN = mem.length; x.last = last; x.did = id => mem.some(m => m.c === id);
    const W = ISLE.EV_WILL || { open: [[() => 1, '{왕.이} 마지막 말을 남긴다.']], opt: [] };
    const ok = t => [...t.matchAll(/\{([^}.]+)/g)].every(m => w[m[1]]);
    const pick = (l, seen) => { const c = l.filter(o => ok(o[1]) && (!o[2] || ok(o[2])) && !(seen && seen.includes(o[1]))).map(o => [o, +(o[0](x) || 0)]).filter(o => o[1] > 0); if (!c.length) return null; let r = R() * c.reduce((a, b) => a + b[1], 0); for (const o of c) { r -= o[1]; if (r < 0) return o[0]; } return c[c.length - 1][0]; };
    const recent = E.wills = E.wills || [], quick = /싸움|싸우|전투|맞붙|칼|화살|총|암살|습격/.test(kg.cause || '') && W.sudden, op = (quick && (pick(W.sudden, recent) || pick(W.sudden))) || pick(W.open, recent) || pick(W.open), used = [], opts = [];
    const pool = W.opt.map(o => [o[1], o[2], o[3], o[4], o[0]]); // [조건,단추,결과,뜻,…]
    let l = W.opt.slice(); const kinds = {};
    for (let i = 0; i < 3; i++) { const q = pick(l.filter(o => !kinds[o[3]]), recent) || pick(l.filter(o => !kinds[o[3]])); if (!q) break; kinds[q[3]] = 1; opts.push(q); used.push(q[1]); }
    recent.push(op[1], ...used); while (recent.length > 40) recent.shift();
    const NAME = { grow: '식량', trade: '돈', learn: '학문', culture: '문화', war: '군대', peace: '민심' };
    const MINUS = { grow: '학문', trade: '군대', learn: '군대', culture: '돈', war: '민심', peace: '군대' };
    const k = { id: 'will', kind: 'will', battle: !!quick, uid: E.uid++, y: S.year, title: fmt('{왕}의 마지막 말', w), text: fmt(op[1], w), who: [kid], n: [nid], art: 'tomb', tag: '유언', opts: opts.map(o => ({ t: fmt(o[1], w), hint: [{ k: NAME[o[3]], d: 2 }, { k: MINUS[o[3]], d: -1 }], will: o[3] })), data: { n: nid, k: kid, r: opts.map(o => fmt(o[2], w)) } };
    if (!opts.length) k.opts = [{ t: '배워라', hint: [], will: 'learn' }, { t: '사이좋게 지내라', hint: [], will: 'peace' }, { t: '땅을 넓혀라', hint: [], will: 'grow' }], k.data.r = ['', '', ''];
    S.pending.unshift(k); ISLE.emit('will', k); return k;
  }
  function chooseWill(S, k, i) {
    const E0 = st(S), lg = E0.legDone === k.data.k ? null : legacy(S, k.data.n, k.data.k); if (lg) { S.pending.unshift(lg); E0.legDone = k.data.k; }
    const o = k.opts[i], n = nat(S, k.data.n); S.clock = S.clock || { mode: 'live' }; S.clock.will = o.will; if (n) n.policy = o.will;
    const t = k.data.r[i] || '새 왕은 그 말을 돌에 새겼다.', E = st(S);
    E.mem.push({ y: Math.floor(S.year), n: k.data.n, c: 'will', i, l: o.t, t: k.title, k: k.data.k });
    const p = per(S, k.data.k); if (p) (p.hist = p.hist || []).push({ y: Math.floor(S.year), t: '남긴 말: ' + o.t });
    log(S, { t: k.title + ': ' + o.t, k: 'will', n: k.n, big: 2, who: k.who }); ISLE.emit('chosen', { card: k, i, t }); return { t, back: [], will: o.will };
  }
  // 유언이 왜 깨졌나: 그 세월의 진짜 큰일 하나. willWhy(S, 뜻, 시작한 해, 나라) → {t: 까닭 한 줄, y, ev: 사건 글|null}
  const WHY = {
    grow: [/넘어갔|넘어가|빼앗|돌아갔|갈라져|무너|돌림병|장례|굶/, '땅을 잃어 넓힐 힘이 모자랐어요', '이웃이 빈 땅을 먼저 차지했어요'], peace: [/./, '우리가 먼저 창을 뽑은 해가 있었어요', '이웃과 끝내 등을 돌렸어요'],
    learn: [/재가 되|불길|장례|돌림병|넘어갔|넘어가|굶/, '이 일로 배우던 사람들이 흩어졌어요', '이웃이 우리보다 먼저 배웠어요'], trade: [/깨졌|창을 뽑|병사를 보냈|돌아오지 않/, '이 일로 장삿길이 끊겼어요', '오가던 이웃의 발길이 뜸해졌어요'],
    culture: [/재가 되|불길|장례|돌림병|넘어갔|넘어가|굶|갈라졌/, '이 일로 노래를 이을 사람이 줄었어요', '먹고사는 일에 바빠 노래를 잇지 못했어요'], war: [/넘어갔|넘어가|돌아오지 못|승리로|장례|빼앗/, '이 일로 군대가 크게 줄었어요', '이웃이 우리보다 군대를 더 늘렸어요'] };
  function willWhy(S, k, y0, nid) {
    S = S || ISLE.S; const n = nat(S, nid == null ? S.player : nid), w = WHY[k]; if (!n || !w) return null;
    const got = new RegExp(n.name + '(의 손에|에|으로|로) (넘어갔|넘어왔|돌아갔|돌아왔)|' + n.name + '[이가] (이겼|이기)|' + n.name + '의 승리'); // 우리가 얻은 일은 까닭이 아님
    const e = (S.log || []).filter(e => e.y >= y0 && (e.n || []).includes(n.id) && !['decide', 'echo', 'marry', 'will', 'defect', 'exile', 'ally', 'crown', 'captive', 'ledger', 'omen'].includes(e.k) && !got.test(e.t) && w[0].test(e.t) && (k !== 'peace' || e.k === 'war' && e.n[0] === n.id)).sort((a, b) => (b.n[0] === n.id) - (a.n[0] === n.id) || b.big - a.big)[0];
    return { t: e ? w[1] : w[2], y: e ? Math.floor(e.y) : null, ev: e ? e.t : null };
  }
  // 2030년 마무리 한 장면 {title, text:[글], art, era, picks:[{y, l, t, pick, r, art, era, king}]}: 첫 불을 피운 자리의 지금 + 손수 고른 일 3개
  const SPOT = [['강가 풀밭', '강을 따라 불 켜진 집들이 물에 비친다. 아이 하나가 물가에 쪼그려 앉아 손을 담근다. 물은 그날처럼 차다.', 'festival'], ['바람 부는 언덕', '언덕에는 높은 집들이 섰고 바람은 그대로다. 옥상에 올라온 아이가 사방을 둘러본다. 여전히 다 보인다.', 'build'], ['숲 가장자리', '숲은 작은 공원이 되었다. 아이 하나가 가장 큰 나무에 귀를 대 보고, 나무가 말을 건다고 한다.', 'child']];
  // 뒷일이 돌아올 해. 산업 뒤(세월이 안 흐름)에는 길어야 열두 해, 2030년 전에 돌아오게. 뒷 시대 카드는 그대로
  function soon(S, n, w, a, b, id) { const c = id && card(id); if (n.era < 4 || c && c.era[0] > n.era) return S.year + w; if (w > 12) w = 5 + 7 * (b > a ? (w - a) / (b - a) : .5); const left = ISLE.END - 1 - S.year; return S.year + (w > left && left > 1 ? left * (.4 + .6 * (b > a ? Math.min(1, Math.max(0, (w - a) / (b - a))) : .5)) : w); }
  function finale(S) {
    S = S || ISLE.S; const n = nat(S, S.player >= 0 ? S.player : lead(S)); if (!n) return null; const E = st(S), J = josa, f = E.first || E.mem.find(m => m.c === 'camp_where' && m.n === n.id), q = SPOT[f ? f.i : 0], alive = n.alive;
    const l = E.mem.filter(m => m.n === n.id && !m.a && m.c !== 'will' && m.c !== 'camp_where'), val = m => (m.b ? m.b.length * 3 : 0) + h01(S, m.c, 9), out = [];
    const old = l.every(m => m.e != null) ? [[0, 1], [2, 4], [5, 6]].map(([a, b]) => l.filter(m => m.e >= a && m.e <= b).sort((x, y) => val(y) - val(x))[0]) : []; // 초반·중반·후반 시대에서 하나씩
    if (old.length && old.every(Boolean)) out.push(...old); else for (let i = 0; i < 3; i++) { const g = l.slice(Math.floor(l.length * i / 3), Math.floor(l.length * (i + 1) / 3)).sort((a, b) => val(b) - val(a))[0]; if (g) out.push(g); } // 옛날·가운데·요즘에서 하나씩
    const picks = out.map(m => { const c = card(m.c), k = per(S, m.k); return { y: m.y, l: `${m.t}: ${m.l}`, t: m.t, pick: m.l, r: m.b && m.b.length ? m.b[m.b.length - 1].t : '', art: c ? artOf(c, m.e || 0) : 'king', era: m.e || 0, king: m.kn || (k ? k.name : null) }; });
    return { title: '첫 불을 피운 자리', text: [`${ISLE.yearText(f ? f.y : ISLE.START)}, ${f ? q[0] + '에' : '이 섬에'} 천막 몇 채와 불 하나가 있었다.`, q[1], alive ? `${J(n.name, '이라는')} 이름은 아직 여기 있다. 오늘 밤도 누군가 불을 켠다.` : `${J(n.name, '이라는')} 이름은 책에만 남았다. 그래도 오늘 밤 누군가 불을 켠다.`].concat((ISLE.EV_END && S.player >= 0 && ISLE.EV_END(S)) || [], picks.length ? ['그사이 이런 날들이 있었다.'] : []), art: q[2], era: Math.max(5, n.era), picks };
  }
  function willCard(S, pid) { const p = per(S, pid), n = p && nat(S, p.nation); return !!(n && will(S, n.id, pid)); }
  // 이어진 카드에서 생긴 일: 고른 뒤의 첫 문장(빈칸이 없을 때), 아니면 그 카드의 짧은 제목
  function cameOf(m) { const c = card(m.c), r = m.r ? m.r.replace(/\.$/, '') : c && c.opts[m.i] && String(c.opts[m.i][2] || '').split(/(?<=[.?!])\s/)[0].replace(/\.$/, ''), t = r && !/[{“”]/.test(r) && r.length <= 28 ? r : String((ISLE.EV_SHORT || {})[m.c] || m.t); const k = t.charCodeAt(t.length - 2) - 0xAC00; return /[{]/.test(t) ? m.t : t.endsWith('다') && k >= 0 && k % 28 === 20 ? t.slice(0, -1) + '어요' : t; }
  const soft = t => { t = String(t || '').split(/(?<=[.?!])\s/)[0].replace(/\.$/, ''); const k = t.charCodeAt(t.length - 2) - 0xAC00; return t.endsWith('다') && k >= 0 && k % 28 === 20 ? t.slice(0, -1) + '어요' : t; }; // 쉬운 한 줄이 없는 것(포로 뒷이야기)은 첫 문장만
  // 내가 고른 것 → 그래서 생긴 일 → 얻은 것(잰 수). 뒤에 아무 수도 안 바뀐 것은 안 나옴. [{id, y, pick, title, art, era, auto, king, then:[{y, t, pick, ch}], sum:[[무엇, 수]], open}]
  function gains(S, all) { S = S || ISLE.S; if (!S || S.player < 0) return []; const G = new Map(), E = st(S); E.mem.forEach((m, i) => { if (m.n !== S.player) return; const k = m.p != null ? 'p' + m.p : 'm' + i; if (!G.has(k)) G.set(k, []); G.get(k).push(m); });
    const out = []; for (const [k, l] of G) { const a = l[0], c = card(a.c), then = []; for (const m of l) { if (m !== a) then.push({ y: m.y, t: m.t, s: cameOf(m), pick: m.l, again: 1, ch: m.ch || [] }); for (const b of m.b || []) then.push({ y: b.y, t: b.t, s: b.h || plain(m.c, null, m.i) || soft(b.t), ch: b.ch || [] }); } const got = then.filter(z => z.ch.length); if (!got.length && !(all && a.ch && a.ch.length && !a.a)) continue; /* all: 아직 뒷일이 없어도 내가 고른 것은 보임 */ const sum = {}; for (const z of got.length ? got : [a]) for (const [q, v] of z.ch) sum[q] = (sum[q] || 0) + v; then.sort((p, q) => p.y - q.y); out.push({ id: k, y: a.y, pick: a.l, title: a.t, art: c ? artOf(c, a.e || 0) : 'king', era: a.e || 0, auto: !!a.a, king: a.kn || null, first: a.ch || [], then, sum: Object.entries(sum).filter(q => q[1]).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])), last: then.length ? then[then.length - 1].y : a.y, open: a.p != null && waits(S, a.p) }); } return out.filter(o => o.sum.length).sort((p, q) => q.last - p.last); }
  const choices = S => { S = S || ISLE.S; return st(S).mem.filter(m => m.n === S.player).map(m => ({ y: m.y, title: m.t, pick: m.l, king: m.a ? FORE : m.kn || (per(S, m.k) || {}).name || null, auto: !!m.a, back: m.b || [] })); };
  // 이 왕이 남긴 것 3가지: 진짜 기록에서만. {id:'legacy', kind:'legacy', pass:true, items:[{k,icon,title,t,y,good}] good: true 좋은 것, false 짐, null 아직 모름,, opts:[하나]}
  function legacy(S, nid, kid) {
    const n = nat(S, nid), kg = per(S, kid), E = st(S); if (!n || !kg) return null; const g = E.reign0 && E.reign0[kid], y0 = g ? g.y : kg.reign || S.year - 20, L = [], add = (k, icon, title, t, y, w, good) => { if (t && !/[{}]|undefined|NaN/.test(t)) L.push({ k, icon, title, t, y: Math.floor(y), w, good }); };
    const J = josa, mem = E.mem.filter(m => m.n === nid && m.k === kid && m.c !== 'will' && !m.a), cs = S.cities.filter(c => c.nation === nid && !c.ruined);
    (S.ledger || []).filter(e => !e.done && e.person === kid && (e.by === nid || e.to === nid) && e.by !== e.to).forEach(e => { const us = e.by === nid, o = nat(S, us ? e.to : e.by); if (!o || !o.alive) return; const t = String(e.t).replace(/[.\s]+$/, '');
      if (e.k === '원한') add('원한', 'grudge', us ? '우리를 미워하는 나라' : '못 잊은 일', us ? `${J(o.name, '이')} 기억한다. ${t}.` : `${t}. 아직 갚지도 풀지도 않았다.`, e.y, 6 + e.w, false);
      else if (e.k === '은혜') add('은혜', 'heart', us ? '고마워하는 나라' : '갚을 은혜', us ? `${J(o.name, '이')} 기억한다. ${t}.` : `${o.name}에 신세를 졌다. ${t}.`, e.y, 5 + e.w, us); else if (e.k === '약속') add('약속', 'promise', '지켜야 할 약속', `${J(o.name, '과')} 맺었다. ${t}.`, e.y, 5 + e.w, true); else add('빚', 'gold', us ? '받을 빚' : '남긴 빚', us ? `${J(o.name, '이')} 갚을 차례다. ${t}.` : `${o.name}에 갚을 차례다. ${t}.`, e.y, 7 + e.w, us); });
    S.threads.filter(h => (h.id === 'king' || h.id === 'card') && h.data.n === nid && h.data.king === kid && h.data.from !== 'sea').forEach(h => { const o = originOf(S, h, n); if (o) add('씨앗', 'wait', '아직 안 끝난 일', `‘${o.title}’ 때 ‘${o.pick}’. 그 뒤가 아직 남아 있다.`, o.y, 7, null); });
    if (n.gold < 0) add('빚', 'gold', '남긴 빚', '금고가 비었고 갚을 돈이 남았다.', S.year, 14, false); else if (g && g.gold > 0 && n.gold > g.gold * 2 && n.gold > 60) add('돈', 'gold', '가득 찬 금고', '처음 앉던 날보다 금고가 두 배 넘게 무겁다.', S.year, 7, true); else if (g && n.gold < g.gold * .4 && g.gold > 60) add('빚', 'gold', '가벼운 금고', '처음 앉던 날보다 금고가 절반도 안 남았다.', S.year, 8, false);
    const nw = cs.filter(c => c.founded != null && c.founded >= y0 && c.level > 0); if (nw.length) add('도시', 'flag', '새로 선 마을', nw.length > 1 ? `${J(nw[0].name, '이')} 처음 불을 밝혔다. 새 마을이 모두 ${nw.length}곳이다.` : `${J(nw[0].name, '이')} 처음 불을 밝혔다.`, nw[0].founded, 9, true);
    if (g && cs.length < g.cities) add('도시', 'flag', '잃은 땅', `도시 ${g.cities - cs.length}곳이 우리 이름을 떠났다.`, S.year, 12, false);
    if (g && n.era > g.era) add('시대', 'know', '새 시대', `${ISLE.ERAS[n.era]} 시대의 문을 열었다.`, S.year, 12, true); if (g && n.pop > g.pop * 1.5) add('사람', 'pop', '늘어난 아이들', '처음 앉던 날보다 사람이 절반 넘게 늘었다.', S.year, 6, true); else if (g && n.pop < g.pop * .8) add('사람', 'pop', '빈집', '처음 앉던 날보다 불 켜진 집이 줄었다.', S.year, 9, false);
    (S.marks || []).filter(m => m.y0 >= y0 && m.t && cs.some(c => Math.hypot(c.x - m.x, c.y - m.y) < 5)).slice(-2).forEach(m => add('흔적', m.kind === 'tomb' ? 'tomb' : 'heart', '땅에 남은 것', `${m.t.replace(/[.\s]+$/, '')}. 지도에 그대로 남아 있다.`, m.y0, 6, m.kind === 'monument'));
    mem.filter(m => m.b && m.b.length).slice(-2).forEach(m => add('뒷일', 'book', '사람들이 하는 이야기', `‘${m.t}’ 뒤의 일. ${m.b[m.b.length - 1].t}`, m.y, 6, [false, null, true][num(m.b[m.b.length - 1].s) + 1]));
    const w = others(S, n).filter(o => rel(S, nid, o.id).state === 'war')[0]; if (w) add('전쟁', 'war', '끝나지 않은 전쟁', `${J(w.name, '과')} 아직 싸우는 중이다.`, S.year, 13, false);
    (S.log || []).filter(e => e.y >= y0 && e.big >= 1 && e.t && e.t.length < 80 && (e.n || []).includes(nid) && !['decide', 'echo', 'will', 'event', 'offer', 'omen', 'march'].includes(e.k) && !String(e.t).includes(kg.name)).sort((a, b) => b.big - a.big || b.y - a.y).slice(0, 1).forEach(e => add('소식', 'book', '이때 있었던 일', e.t, e.y, 4 + e.big, null));
    if (mem.length) { const m = mem[mem.length - 1]; add('고름', 'crown', '마지막으로 고른 일', `‘${m.t}’ 때 ‘${m.l}’.`, m.y, 2, null); }
    const kids = S.people.filter(p => live(p) && (p.parent === kid || p.par2 === kid)); if (kids.length) add('가문', 'heart', '남은 식구', `${kids.slice(0, 3).map(p => p.name).join(', ')}. ${kids.length > 3 ? '모두 ' + kids.length + '명이다.' : '빈 의자를 바라본다.'}`, S.year, 3, true);
    add('기억', 'star', '남은 이름', `${J(kg.name, '이라는')} 이름을 아이들이 배운다.`, S.year, 1, true); add('불', 'fire', '꺼지지 않은 불', `${n.name}의 집집에 오늘 밤도 불이 켜진다.`, S.year, .5, true); add('자리', 'crown', '빈자리', '앉던 자리가 아직 따뜻하다.', S.year, .4, true);
    L.sort((a, b) => b.w - a.w || a.y - b.y); const out = []; for (const q of L) if (out.length < 3 && !out.some(o => o.k === q.k)) out.push(q); // 좋은 일과 무거운 일을 섞음
    if (out.length === 3 && out.every(o => o.good !== true)) { const q = L.find(q => q.good && !out.some(o => o.k === q.k)); if (q) out[2] = q; } else if (out.length === 3 && out.every(o => o.good !== false)) { const q = L.find(q => q.good === false); if (q && !out.some(o => o.k === q.k)) out[2] = q; }
    out.sort((a, b) => a.y - b.y); const word = ISLE.People && ISLE.People.rulerWord ? ISLE.People.rulerWord(n, kg.sex) : title(n);
    return { id: 'legacy', kind: 'legacy', pass: true, uid: E.uid++, y: S.year, title: `${J(kg.name, '이')} 남긴 것`, text: `${Math.max(1, Math.floor(S.year - y0))}년 동안 ${n.name}의 ${word}. 다음 사람이 물려받는 세 가지다.`, who: [kid], n: [nid], art: 'tomb', tag: '유언', items: out.map(({ k, icon, title, t, y, good }) => ({ k, icon, title, t, y, good })), opts: [{ t: '이어받는다', hint: [] }], data: { n: nid, k: kid } };
  }
  function force(S, id, nid) { const n = nat(S, nid == null ? S.player : nid), c = card(id), d = { ids: {}, w: { 전: '10년 전', 그해: '옛날', 고른: '그 일', 그왕: '옛 왕' } }; const R = rngFor(S, st(S).uid, 5); return n && c && fill(S, n, c.need, R, d) ? push(S, n, c, d) : null; }
  const pushOwn = (S, n, id) => { const c = card(id); return c && n ? push(S, n, c, { ids: {}, w: {}, R: rngFor(S, 5, id.length) }) : null; }; // 다른 파일의 물음 카드 띄우기
  ISLE.Events = { gains, pushOwn, backOf, paths, _art: artOf, _look: echoPic, seaPath, seaStep, shortOf: id => (ISLE.EV_SHORT || {})[id], choose, choices, finale, willWhy, legacy, setSeen, getSeen, seenPrev: [], tapSight, register: l => { RAW.push(...l); CARDS = null; }, will, willCard, force, fmt, josa, look, draw, apply, parse, hints, title, rel, touch, log, fill, later, st, get CARDS() { return cards(); }, card, isAuto: autoPick, stats: S => ({ shown: num(st(S).shown), echo: num(st(S).echo), arcs: st(S).arcs, hue: st(S).hue, mem: st(S).mem.length, open: S.threads.length }) };
  ISLE.addSys({ name: 'events', order: 50, init, tick });
})(typeof window !== 'undefined' ? window : globalThis);
