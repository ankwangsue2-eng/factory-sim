// 인물·가문·외교·장부·전쟁 (약속 2번). DOM 없음. 난수는 받은 R, 명령·싸움 풀이는 (씨앗+tick+번호)로 만든 R만 씀.
// 공개: ISLE.People = {
//   get(S,id) 인물|null, house(S,id), of(S,나라) 산 사람들, generals(S,나라), title(S,인물) '여왕' 등, full(S,인물) '가론 집안 도르간',
//   rel(S,a,b) 사이 칸, whyRel(a,b)|whyRel(S,a,b)→[글3], order(kind,대상)|order(S,kind,대상)→{ok,msg}, wars(S)→[{a,b,y0,cause,score}],
//   preview(req)→{att,def,chance}, autoResolve(req)→result, applyBattle(req,result), ledgerText(S,항목)→글, remember(S,항목)→장부에 적기,
//   offers(S)→플레이어가 받은 제안 [{id,k,from,t,until}], answer(S,id,예/아니오)→{ok,msg}, captive(S,인물id,'release'|'kill'|'hire'|'ransom')→{ok,msg},
//   rumors(S)→[{y,t,sure:0~1,n}], kill(S,인물|id,까닭,R), crown(S,나라,R) 새 지도자, freshRuler(S,나라,R) 세월 끝의 젊은 왕, settle(S,R) 싸움 매듭,
//   addPerson(S,나라,R,{...}), tree(S,가문)→[인물], newNation(S,나라,R,지도자?) 갈라져 나온 나라 채우기 }
// 알림: 'ruler-end'{nation,old,heir,dead}, 'battle'req, 'offer'제안, 'dip'{k,a,b,why,led} (전쟁·동맹·배신마다 까닭), 'person-die'{id,nation}
// 장부: by=한 쪽, to=겪은 쪽(기억하는 쪽). 원한·은혜·빚은 to가 기억. 약속은 by가 to에게 한 맹세.
// S.flags.ppl = {pid,hid,lid,wid,rid,oid,wars,offers,rumors,adj,own,cells,adjT,tv,temper}
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {};
  const P = ISLE.People = {};
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const pr = (p, dt) => 1 - Math.pow(1 - cl(p, 0, .999), dt);
  const W = () => ISLE.World || {};
  const F = S => { S.flags = S.flags || {}; return S.flags.ppl || (S.flags.ppl = { pid: 1, hid: 1, lid: 1, wid: 1, rid: 1, oid: 1, wars: [], offers: [], rumors: [], adj: {}, own: {}, cells: 1, adjT: -99, tv: {}, temper: 1 }); };
  const hashR = (S, ...a) => { let h = (S && S.seed | 0) ^ 0x9E3779B9; for (const v of a) { h = Math.imul(h ^ (v | 0), 0x01000193); h ^= h >>> 13; } return ISLE.rng(h); };
  const inGap = S => !!(S.clock && S.clock.mode === 'gap');
  const isAI = (S, n) => n !== S.player || inGap(S);
  const nat = (S, i) => S.nations[i] && S.nations[i].id === i ? S.nations[i] : S.nations.find(n => n.id === i);
  const alive = S => S.nations.filter(n => n.alive);

  // ───── 글 틀: '{A이} {B을} 쳤다' ─────
  const JO = { 은: ['은', '는'], 이: ['이', '가'], 을: ['을', '를'], 과: ['과', '와'], 라: ['이라', '라'], 였: ['이었', '였'], 야: ['아', '야'] };
  function fmt(t, d) {
    return t.replace(/\{([A-Za-z]+)([은이을과라였야로]?)\}/g, (m, k, j) => {
      const w = String(d[k] == null ? '' : d[k]); if (!j) return w;
      if (j === '로') { const c = w.charCodeAt(w.length - 1), b = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : 0; return w + (b && b !== 8 ? '으로' : '로'); }
      return ISLE.josa(w, JO[j][0], JO[j][1]);
    });
  }
  function say(S, R, key, list, d) { // 같은 틀이 바로 이어 나오지 않게
    const f = F(S); let i = R.int(list.length); if (list.length > 1 && f.tv[key] === i) i = (i + 1) % list.length; f.tv[key] = i; return fmt(list[i], d);
  }
  function log(S, t, k, n, big, who, y) {
    const e = { y: y == null ? S.year : y, t, k, n: n || [], big: big || 0, who: (who || []).filter(x => x > 0) };
    if (W().log) W().log(S, e); else { S.log = S.log || []; S.log.push(e); if (S.log.length > 400) S.log.splice(0, 100); }
  }

  // ───── 이름 ─────
  const NM = [
    { a: ['가르', '바르', '도르', '고르', '무르', '두르', '브라', '그로', '하르', '보르', '다그', '우르'], m: [['크', '막', '둔', '갈', '톡'], ['간', '몬', '딘', '곤', '발'], ['단', '빈', '만', '렌', '윈']], f: [['아', '나', '가', '무'], ['하', '네', '다', '린'], ['린', '미', '엘', '니아']] },
    { a: ['리에', '세리', '미레', '나엘', '아레', '이솔', '오엘', '유레', '로에', '벨리', '시에', '에피'], m: [['르', '손', '뮤', '론'], ['론', '스', '든', '반'], ['언', '안', '빈', '덴']], f: [['루', '나', '메', '오'], ['나', '아', '엔', '사'], ['라', '아나', '네트', '아']] },
    { a: ['해', '달', '솔', '별', '여울', '늘', '한', '새', '참', '온', '빛', '들', '물', '가람'], m: [['돌', '범', '뫼', '곰', '바위'], ['마루', '찬', '결', '울', '터'], ['호', '우', '겸', '찬', '율']], f: [['비', '새', '꽃', '이슬'], ['나래', '샘', '무리', '슬'], ['아', '연', '봄', '윤']] },
    { a: ['카투', '쿠나', '타비', '자카', '키루', '타무', '쿠렐', '자무', '토카', '니카', '우타', '차코'], m: [['쿠', '트', '바', '굼'], ['르', '칸', '탄', '한'], ['릭', '슨', '딘', '로']], f: [['리', '와', '무', '이'], ['야', '사', '린', '세'], ['라', '니', '엘', '샤']] },
    { a: ['세나', '시온', '사브', '셀리', '수에', '신테', '소레', '자엘', '시르', '슈벨', '사일', '스레'], m: [['스', '크', '고', '투'], ['테르', '반', '몬드', '빈'], ['언', '윅', '턴', '드']], f: [['라', '네', '메', '하'], ['샤', '비아', '린', '레'], ['아', '니', '렐', '윈']] },
    { a: ['마누', '오로', '이무', '아누', '모아', '우레', '나로', '레무', '와이', '누오', '하누', '이라'], m: [['투', '카', '구', '와'], ['로', '키', '탄', '무'], ['안', '빈', '렌', '온']], f: [['에', '리', '히', '누'], ['아', '레', '나니', '메'], ['엘', '미', '린', '나']] },
    { a: ['페르', '벨트', '팔루', '베른', '필로', '브렌', '파엘', '보리', '폴드', '베스', '플로', '바엘'], m: [['트', '도', '겐', '구'], ['도르', '리크', '온', '몬'], ['빈', '슨', '먼', '트']], f: [['타', '나', '메', '가'], ['리아', '네', '다', '린'], ['엔', '아', '니', '타']] },
    { a: ['호란', '치무', '차란', '훈테', '초아', '헤란', '하추', '찬드', '히엘', '추린', '홀란', '체르'], m: [['투', '곤', '바', '크'], ['단', '온', '르', '빈'], ['우', '진', '안', '영']], f: [['이', '화', '누', '메'], ['아', '린', '샤', '비'], ['은', '아', '린', '니']] }];
  const BAD = /시바|시발|보지|자지|병신|새끼|지랄|니미|섹스|자위|성기|창녀|히틀|스탈|레닌|나치|처칠|부시|푸틴|네로|시저|간디|한니|무솔|카스트|트럼|새가$|달곰|물새$|한우$|새우|물곰/;
  const HA = [['바', '도', '가', '모', '구', '라'], ['에', '리', '오', '아', '이', '루'], ['너른', '푸른', '검은', '높은', '맑은', '깊은'], ['타', '카', '쿠', '자', '니', '토'], ['세', '시', '사', '슈', '소', '자'], ['마', '누', '오', '와', '레', '이'], ['벨', '페', '포', '브', '파', '비'], ['하', '치', '호', '차', '헤', '초']];
  const HB = [['론', '르덴', '그란', '드윈', '르혼', '무스'], ['르엔', '델라', '비엘', '스틴', '로아', '벨른'], ['내', '벌', '재', '골', '숲', '돌'], ['칸드', '루카', '마잔', '쿠르', '바라', '샤드'], ['르반', '빌레', '레스', '몬트', '이든', '카르'], ['노아이', '레나', '아우', '로와', '이투', '카라'], ['르겐', '크만', '트로', '렌츠', '도바', '스텐'], ['란도', '운', '무라', '르칸', '비오', '엔자']];
  const styleOf = (S, n) => { const N = nat(S, n); return (N && N.sty != null ? N.sty : n) % NM.length; };
  const period = era => era < 2 ? 0 : era < 4 ? 1 : 2;
  function newName(S, n, sex, era, R) {
    const st = NM[styleOf(S, n)], e = st[sex === 'f' ? 'f' : 'm'][period(era)]; let s = '';
    for (let i = 0; i < 14; i++) { s = R.pick(st.a) + R.pick(e); if (!BAD.test(s) && !S.people.some(p => !p.died && p.name === s)) break; }
    return s;
  }
  function newHouse(S, n, R, founder) {
    const f = F(S), i = styleOf(S, n); let s = '';
    for (let k = 0; k < 20; k++) { s = R.pick(HA[i]) + R.pick(HB[i]); if (!BAD.test(s) && !S.houses.some(h => h.name === s)) break; }
    const h = { id: f.hid++, name: s, nation: n, crest: R.int(1 << 20), motto: R.pick(MOTTO), founder: founder || 0, born: S.year, kind: '무가' };
    S.houses.push(h); return h;
  }
  const MOTTO = ['받은 것은 갚는다', '문은 안에서 잠근다', '먼저 손 내밀고 나중에 칼을 든다', '굶어도 씨앗은 남긴다', '말보다 발이 먼저', '이름은 땅보다 오래 간다', '등은 가족에게만 맡긴다', '진 싸움도 적어 둔다', '밤에도 불을 끄지 않는다', '강은 돌아서라도 바다로 간다', '한 번 한 말은 되돌리지 않는다', '작은 빚이 더 무겁다', '산처럼 앉고 바람처럼 간다', '약한 이웃을 비웃지 않는다', '끝까지 남는 쪽이 이긴다', '웃을 때도 셈은 한다'];
  const TR = ['용감', '침착', '다혈질', '충성', '야망', '다정'];
  const WISH = [['peace', '싸움 없는 열 해를 보고 싶다'], ['land', '지도에 새 땅을 그려 넣고 싶다'], ['old', '잃어버린 고향 땅을 되찾고 싶다'], ['name', '노래에 이름이 남기를 바란다'], ['learn', '아이들이 모두 글을 읽기를 바란다'], ['sea', '바다 끝에 무엇이 있는지 보고 싶다'], ['home', '늙으면 과수원을 돌보며 살고 싶다'], ['throne', '언젠가 가장 높은 자리에 앉고 싶다'], ['avenge', '집안의 억울함을 풀고 싶다'], ['build', '백 년 가는 다리를 놓고 싶다'], ['rich', '빈손으로 온 집안을 부자로 만들고 싶다'], ['friend', '옛 친구와 다시 한 상에 앉고 싶다']];
  const WEAK = ['술 앞에서 약해진다', '칭찬에 쉽게 넘어간다', '추위를 많이 탄다', '자식 일에는 눈이 어둡다', '한번 화나면 멈추지 못한다', '남의 말을 끝까지 듣지 않는다', '물을 무서워한다', '옛 상처가 비 오는 날 쑤신다', '결정을 자꾸 미룬다', '돈 셈이 흐리다', '의심이 많아 잠을 못 잔다', '거절을 못 한다', '밤눈이 어둡다', '지는 것을 못 견딘다'];
  const NICK = { 용감: ['맨 앞의', '물러서지 않는', '흉터 많은', '성문을 연'], 침착: ['돌 같은', '세 번 생각하는', '눈이 깊은', '소리 없는'], 다혈질: ['불같은', '천둥 목소리', '주먹이 먼저인', '붉은 얼굴'], 충성: ['끝까지 남은', '문지기', '맹세를 지킨', '늙은 개라 불린'], 야망: ['별을 세는', '계단을 오르는', '웃는 칼', '그림자 긴'], 다정: ['빵 나누는', '아이들이 따르는', '적도 울린', '손 따뜻한'] };
  const BASE = { melee: [22, 9, 5, 6, 4], guard: [26, 8, 8, 3, 3], range: [17, 9, 3, 6, 4], fast: [20, 9, 4, 9, 6], siege: [18, 11, 3, 2, 3], medic: [18, 5, 4, 5, 4] };
  const GROW = { melee: [.6, .3, .2, .2], guard: [.7, .22, .3, .1], range: [.4, .32, .14, .2], fast: [.5, .3, .16, .25], siege: [.4, .36, .14, .08], medic: [.5, .16, .18, .18] };
  function setSt(p) { const b = BASE[p.cls], g = GROW[p.cls], l = p.level - 1; p.st = { hp: Math.round(b[0] + g[0] * l), atk: Math.round(b[1] + g[1] * l), def: Math.round(b[2] + g[2] * l), spd: Math.round(b[3] + g[3] * l), mov: b[4] }; }

  // ───── 인물 ─────
  P.get = (S, id) => { const a = S.people; if (!(id > 0)) return null; let lo = 0, hi = a.length - 1; while (lo <= hi) { const m = lo + hi >> 1, v = a[m].id; if (v === id) return a[m]; if (v < id) lo = m + 1; else hi = m - 1; } return null; };
  const get = P.get;
  P.house = (S, id) => S.houses.find(h => h.id === id) || null;
  const age = (S, p) => (p.died != null ? p.died : S.year) - p.born;
  const free = p => p.died == null && (p.captiveOf == null || p.captiveOf < 0);
  P.of = (S, n) => S.people.filter(p => p.died == null && p.nation === n);
  P.generals = (S, n) => S.people.filter(p => p.died == null && p.nation === n && p.general);
  P.tree = (S, h) => S.people.filter(p => p.house === h);
  const hist = (p, y, t) => { p.hist.push({ y, t }); if (p.hist.length > 9) p.hist.splice(1, 1); };
  P.title = (S, p) => {
    const n = nat(S, p.nation), f = p.sex === 'f';
    if (n && n.ruler === p.id) return P.rulerWord(n, p.sex);
    if (p.died != null && p.was) return p.was;
    if (p.general) return (n && n.era >= 4) ? '장군' : (n && n.era < 1) ? '싸움꾼' : '장수';
    if (n && n.house === p.house && n.era < 5 && /왕국|제국/.test(n.gov)) return f ? '공주' : '왕자';
    return n && n.era >= 4 ? ({ 상가: '사업가', 정치가: '정치가', 무가: '장교' })[(P.house(S, p.house) || {}).kind] || '젊은이' : '집안사람';
  };
  P.rulerWord = (n, sex) => ({ 부족: '족장', 왕국: sex === 'f' ? '여왕' : '왕', 귀족정: '대공', 제국: sex === 'f' ? '여황제' : '황제', 공화국: n.id % 2 ? '총리' : '대통령', 독재: '최고 장군', 민주국: n.id % 2 ? '대통령' : '총리' })[n.gov] || '지도자';
  P.full = (S, p) => { const h = P.house(S, p.house); return (h ? h.name + ' 집안 ' : '') + p.name; };
  const nm = (S, p) => P.title(S, p) + ' ' + p.name;
  P.addPerson = function (S, n, R, o) {
    o = o || {}; const N = nat(S, n), era = N ? N.era || 0 : 0, sex = o.sex || (R.chance(.42) ? 'f' : 'm'), w = R.pick(WISH);
    const a = o.age == null ? 18 + R.int(18) : o.age, clss = ['melee', 'melee', 'guard', 'guard', 'range', 'range', 'fast', 'siege', 'medic'];
    const p = { id: F(S).pid++, name: o.name || newName(S, n, sex, era, R), sex, nation: n, house: o.house || 0, cls: o.cls || R.pick(clss), level: o.level || cl(1 + R.int(3) + Math.floor(Math.max(0, a - 18) / 6), 1, 12), exp: 0, ruler: false, general: !!o.general, born: S.year - a, died: null, cause: null, face: R.int(1 << 24), trait: o.trait || R.pick(TR), nick: '', wish: w[1], wk: w[0], weak: R.pick(WEAK), parent: o.parent || -1, spouse: -1, friends: [], foes: [], kills: 0, captiveOf: -1, wounded: 0, st: null, hist: [], fame: o.fame || 0, home: n };
    setSt(p); if (!p.house) { const h = newHouse(S, n, R, p.id); p.house = h.id; } S.people.push(p); return p;
  };
  function gainExp(S, p, x) { p.exp += x; while (p.exp >= 100 && p.level < 30) { p.exp -= 100; p.level++; } if (p.level >= 30) p.exp = Math.min(p.exp, 99); setSt(p); }
  function nickname(S, p, R, y) { if (p.nick || p.fame < 6) return; p.nick = R.pick(NICK[p.trait]); hist(p, y, `사람들이 "${p.nick} ${p.name}"${ISLE.josa(p.name, '이', '').slice(p.name.length)}라 부르기 시작했다`); }
  const WILL = { 용감: ['내 칼은 문 위에 걸어라. 꺼내지 않는 날이 오래면 좋겠다.', '무서웠다. 그래도 갔다. 너희도 그러면 된다.'], 침착: ['서두르지 마라. 나는 서두른 일만 후회한다.', '창고부터 채워라. 말은 그다음이다.'], 다혈질: ['그때 참았더라면… 그 말을 대신 전해 다오.', '나는 다 태웠다. 너희는 남겨 두어라.'], 충성: ['약속한 것이 하나 남았다. 네가 지켜 다오.', '깃발은 낡아도 바꾸지 마라.'], 야망: ['여기까지밖에 못 왔다. 너는 더 가라.', '가장 높은 자리는 춥더라. 그래도 올라가 보아라.'], 다정: ['미운 사람 이름은 내가 다 가져가마.', '문을 닫지 마라. 배고픈 이가 올지 모른다.'] };

  // 가문의 이어짐을 말로: 옛사람 A가 p에게 누구인가
  function kin(S, p, id, name) {
    if (!p) return name ? '옛사람 ' + name : ''; if (p.id === id) return '자신';
    let c = p; const m = ['아버지', '할아버지', '증조할아버지'], f = ['어머니', '할머니', '증조할머니'];
    for (let i = 0; i < 3; i++) { c = get(S, c.parent); if (!c) break; if (c.id === id) return (c.sex === 'f' ? f : m)[i]; }
    return '';
  }
  const ago = d => d < 2 ? '얼마 전' : d < 60 ? Math.round(d) + '년 전' : d < 100 ? '할아버지 대에' : d < 200 ? '백여 년 전' : '수백 년 전';

  // ───── 원한·약속 장부 ─────
  P.remember = function (S, o) {
    const f = F(S), p = get(S, o.person), same = S.ledger.find(e => !e.done && e.by === o.by && e.to === o.to && e.k === o.k && e.t === o.t);
    if (same) { same.w = Math.min(10, same.w + 1); return same; }
    const e = { id: f.lid++, y: o.y == null ? S.year : o.y, by: o.by, to: o.to, k: o.k, t: o.t, w: cl(o.w || 3, 1, 10), person: o.person || -1, known: o.known || [o.by, o.to], done: false, pn: p ? p.name : '', house: p ? p.house : 0, used: 0 };
    S.ledger.push(e);
    if (S.ledger.length > 110) { let k = -1, v = 1e9; S.ledger.forEach((x, i) => { const s = (x.done ? 0 : 100) + x.w * 12 - (S.year - x.y) / 20 + x.used * 6; if (s < v) { v = s; k = i; } }); S.ledger.splice(k, 1); }
    return e;
  };
  P.addLedger = P.remember;
  P.ledgerText = (S, e) => { const N = nat(S, e.to), r = N && get(S, N.ruler), k = r && e.person > 0 ? kin(S, r, e.person, e.pn) : ''; const d = S.year - e.y, q = k && k !== '자신' ? k + ' 때 ' : ''; return `${q && d >= 60 ? '' : ago(d) + ' '}${q}${e.t}`; };
  function recall(S, to, by, kinds) { let b = null, v = 0; for (const e of S.ledger) if (!e.done && e.to === to && e.by === by && kinds.includes(e.k)) { const N = nat(S, to), s = e.w * (e.person > 0 && N && N.ruler === e.person ? 1.8 : 1); if (s > v) { v = s; b = e; } } return b; }
  function use(S, e, done) { if (!e) return; e.used++; e.lastUse = S.year; if (done) e.done = true; }

  // ───── 나라 사이 ─────
  const key = (a, b) => a < b ? a + '_' + b : b + '_' + a;
  P.rel = function (S, a, b) { const k = key(a, b); return S.rel[k] || (S.rel[k] = { like: 0, trust: 50, state: 'peace', since: S.year, truce: -99999, why: [] }); };
  const rel = P.rel;
  function why(S, a, b, t, v, y) { const r = rel(S, a, b); r.why.push({ t, v, y: y == null ? S.year : y }); r.like = cl(r.like + v * .6, -100, 100); if (r.why.length > 8) { let i = 0, m = 1e9; r.why.forEach((w, j) => { const s = Math.abs(w.v) * Math.exp(-(S.year - w.y) / 30); if (s < m) { m = s; i = j; } }); r.why.splice(i, 1); } }
  function scan(S) { // 국경·땅 크기
    const f = F(S); if (f.adjT === S.tick || (!inGap(S) && S.tick - f.adjT < 4 && f.adjT >= 0)) return f; f.adjT = S.tick; f.adj = {}; f.own = {}; f.cells = 0;
    const o = S.owner, T = S.terrain, w = ISLE.W, h = ISLE.H;
    if (o && T) for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      if (T[i] < 2) continue; f.cells++; const a = o[i]; if (a < 0) continue; f.own[a] = (f.own[a] || 0) + 1;
      if (x + 1 < w) { const b = o[i + 1]; if (b >= 0 && b !== a) { const k = key(a, b); f.adj[k] = (f.adj[k] || 0) + 1; } }
      if (y + 1 < h) { const b = o[i + w]; if (b >= 0 && b !== a) { const k = key(a, b); f.adj[k] = (f.adj[k] || 0) + 1; } }
    } return f;
  }
  const share = (S, n) => { const f = F(S); return (f.own[n] || 0) / Math.max(1, f.cells); };
  const cities = (S, n) => S.cities.filter(c => c.nation === n && !c.ruined);
  const cityDist = (S, a, b) => { let d = 1e9; for (const c of S.cities) if (c.nation === a && !c.ruined) for (const e of S.cities) if (e.nation === b && !e.ruined) d = Math.min(d, Math.hypot(c.x - e.x, c.y - e.y)); return d; };
  const lost = (S, a, b) => S.cities.find(c => c.nation === b && c.origin === a && !c.ruined);
  function touch(S, a, b) { if (F(S).adj[key(a, b)] > 0) return true; const d = cityDist(S, a, b), e = nat(S, a).era || 0; return d < 14 + e * 7 || (e >= 1 && d < 30 + e * 20 && cities(S, a).some(c => c.port) && cities(S, b).some(c => c.port)); }
  const heroF = (S, l) => 1 + l.reduce((s, p) => s + p.level * .012 + .02, 0);
  const EP = [1, 1.35, 1.7, 2.4, 3.8, 6, 9];
  const power = P.power = (S, n) => { const N = nat(S, n); return N ? Math.max(1, N.army || 1) * EP[N.era || 0] * (.6 + (N.unity == null ? 60 : N.unity) / 250) * heroF(S, P.generals(S, n).filter(free).slice(0, 5)) : 1; };
  const allies = (S, n) => alive(S).filter(m => m.id !== n && S.rel[key(n, m.id)] && S.rel[key(n, m.id)].state === 'ally');
  const enemies = (S, n) => F(S).wars.filter(w => w.a === n || w.b === n).map(w => w.a === n ? w.b : w.a);
  P.wars = S => F(S).wars;
  function parts(S, a, b) {
    const A = nat(S, a), B = nat(S, b), r = rel(S, a, b), f = F(S), y = S.year, l = [], add = (t, v) => { if (Math.abs(v) >= 1) l.push({ t, v: Math.round(v) }); };
    const bd = f.adj[key(a, b)] || 0; if (bd) add('국경이 맞닿아 자주 부딪힘', -Math.min(16, 5 + bd / 5));
    if (r.state === 'ally') add('함께 싸우기로 한 동맹', 18); if (r.state === 'trade') add('장사로 서로 돈을 벎', 12); if (r.state === 'war') add('지금 전쟁 중', -45);
    const ea = enemies(S, a), c = enemies(S, b).find(x => ea.includes(x)); if (c != null) add(`둘 다 ${ISLE.josa(nat(S, c).name, '과', '와')} 싸우는 중`, 15);
    for (const [x, X] of [[a, A], [b, B]]) { const s = share(S, x); if (s > .33) add(`${X.name} 땅이 너무 커져 겁이 남`, -(s - .28) * 110); }
    if (A.faith && B.faith) add(A.faith === B.faith ? '같은 믿음을 가짐' : '믿는 것이 다름', A.faith === B.faith ? 9 : -4);
    if (A.vassalOf === b || B.vassalOf === a) add('윗나라와 속국 사이', -9);
    if (r.kin) add('혼인으로 맺은 사돈 사이', 15 * Math.exp(-(y - r.kin) / 60));
    for (const [t, o] of [[a, b], [b, a]]) { const g = recall(S, t, o, ['원한']), h = recall(S, t, o, ['은혜', '빚']); if (g) add(P.ledgerText(S, g), -g.w * 3.4); if (h) add(P.ledgerText(S, h), h.w * 3); const c = lost(S, t, o); if (c) add(`${nat(S, t).name}의 옛 땅 ${ISLE.josa(c.name, '을', '를')} ${ISLE.josa(nat(S, o).name, '이', '가')} 차지함`, -11); }
    if (A.era >= 5 && B.era >= 5 && A.gov !== B.gov && (A.gov === '독재' || B.gov === '독재')) add('나라를 다스리는 방식이 너무 다름', -9);
    const ra = get(S, A.ruler), rb = get(S, B.ruler); if (ra && rb && (ra.foes.includes(rb.id) || rb.foes.includes(ra.id))) add('두 지도자가 서로 원수', -14); else if (ra && rb && ra.friends.includes(rb.id)) add('두 지도자가 오랜 친구', 16);
    if (r.state !== 'war') add('오래 큰 싸움이 없었음', Math.min(11, (y - r.since) / 7));
    const hv = hashR(S, 77, Math.min(a, b), Math.max(a, b)).range(-9, 9); add(hv > 0 ? '말과 풍습이 비슷함' : '풍습이 낯설어 오해가 잦음', hv);
    for (const w of r.why) add(w.t, w.v * Math.exp(-(y - w.y) / 30));
    return l;
  }
  P.whyRel = function (S, a, b) {
    if (typeof S === 'number') { b = a; a = S; S = ISLE.S; } if (!S || !nat(S, a) || !nat(S, b) || a === b) return ['', '', ''];
    const l = parts(S, a, b).sort((x, y) => Math.abs(y.v) - Math.abs(x.v)), seen = {}, o = [];
    for (const e of l) if (!seen[e.t] && o.length < 3) { seen[e.t] = 1; o.push(`${e.t} ${e.v > 0 ? '+' : '−'}${Math.abs(e.v)}`); }
    for (const t of ['아직 서로 잘 모름', '큰 약속도 큰 다툼도 없음', '사절이 드물게 오감']) if (o.length < 3) o.push(t); return o;
  };
  const dip = (S, k, a, b, whyT, led) => ISLE.emit('dip', { k, a, b, why: whyT, led: led || 0, y: S.year });
  function setState(S, a, b, st) { const r = rel(S, a, b); if (r.state !== st) { r.state = st; r.since = S.year; } delete r.omen; return r; }

  // ───── 시작 ─────
  function fillNation(S, n, R, ruler) {
    const N = nat(S, n); if (N.sty == null) N.sty = N.id % NM.length;
    let r = ruler && ruler.died == null ? ruler : null;
    if (!r) { const o = get(S, N.ruler); r = o && o.died == null && o.nation === n ? o : P.addPerson(S, n, R, { age: 24 + R.int(12), general: true, level: 4 }); }
    r.nation = n; r.general = true; setRuler(S, N, r); if (r.spouse < 0) family(S, r, R);
    while (P.generals(S, n).length < 4) { const p = P.addPerson(S, n, R, { general: true }); if (R.chance(.5)) family(S, p, R); }
  }
  P.newNation = (S, n, R, ruler) => fillNation(S, n, R, typeof ruler === 'number' ? get(S, ruler) : ruler);
  function setRuler(S, N, p) { const o = get(S, N.ruler); if (o && o.died == null && o !== p) o.ruler = false; N.ruler = p.id; p.wasRuler = true; N.house = p.house; p.ruler = true; p.general = true; p.reign = S.year; p.fame += 5; }
  function family(S, p, R) { // 이미 있던 아이들
    const a = age(S, p), k = a > 24 ? 1 + R.int(2) : 0; for (let i = 0; i < k; i++) child(S, p, R, R.int(Math.max(1, Math.floor(a - 20))));
  }
  function child(S, p, R, a) {
    const c = P.addPerson(S, p.nation, R, { house: p.house, parent: p.id, age: a || 0, level: 1, trait: R.chance(.4) ? p.trait : undefined, cls: R.chance(.35) ? p.cls : undefined });
    if (p.spouse > 0) c.par2 = p.spouse; return c;
  }
  function init(S, R) { const f = F(S); f.temper = Math.pow(R.range(.25, 1.9), 1.9); for (const k of ['people', 'houses', 'ledger', 'armies', 'battles']) S[k] = S[k] || []; S.rel = S.rel || {}; for (const n of S.nations) if (n.alive) fillNation(S, n.id, R); }

  // ───── 삶과 죽음 ─────
  const CAUSE = { child: ['열병으로', '겨울 기침을 앓다가'], mid: ['병을 얻어', '말에서 떨어져', '물에 빠져', '갑자기 쓰러져'], midm: ['병을 얻어', '교통사고로', '과로로 쓰러져'], old: ['늙어서 잠자듯', '오래 앓던 끝에', '자식들 곁에서'] };
  P.kill = function (S, p, cause, R, y) {
    if (typeof p === 'number') p = get(S, p); if (!p || p.died != null) return; R = R || hashR(S, 11, S.tick, p.id); y = y == null ? S.year : y;
    p.was = P.title(S, p); p.died = Math.max(p.born, y); p.cause = cause; p.general = false; p.captiveOf = -1; const N = nat(S, p.nation), wasR = N && N.ruler === p.id;
    if (wasR || p.fame >= 6) p.will = R.pick(WILL[p.trait]);
    const sp = get(S, p.spouse); if (sp && sp.died == null) sp.spouse = -1;
    ISLE.emit('person-die', { id: p.id, nation: p.nation });
    if (wasR && N.alive) crown(S, N, R, p, true, y);
    else if (p.fame >= 9) log(S, say(S, R, 'die', ['{T} {A이} {C} 세상을 떠났다. "{W}"', '{N}의 {T} {A이} {C} 눈을 감았다. 남긴 말은 "{W}"', '{C} {T} {A이} 숨졌다. {N}에서는 사흘 동안 노래를 멈췄다.'], { A: (p.nick ? p.nick + ' ' : '') + p.name, T: p.was, C: cause, W: p.will, N: N ? N.name : '' }), 'die', [p.nation], 0, [p.id], y);
  };
  function mortality(a, era) { const e = era < 4 ? 1 : era < 6 ? .75 : .4; return a < 5 ? .012 * e : Math.min(.9, (.0035 + .00016 * Math.exp(.088 * a)) * e); }
  function childOf(S, p, d) { return p.parent === d.id || p.par2 === d.id; }
  function crown(S, N, R, old, dead, y) {
    const n = N.id; y = y == null ? S.year : y; if (old && old.died == null) dead = false; const pool = S.people.filter(p => p.died == null && p.nation === n && p.id !== (old && old.id) && p.captiveOf < 0); let pick = null, how = '', rival = null;
    const elect = (N.gov === '민주국' || N.gov === '공화국') && N.era >= 3;
    if (elect || N.gov === '독재') {
      const l = pool.filter(p => { const a = S.year - p.born; return a >= 30 && a < 72; }).map(p => [p, p.fame + p.level * .3 + R.range(0, 14) + (old && p.house === old.house ? 1 : 0) - (p.wasRuler ? 9 : 0)]).sort((a, b) => b[1] - a[1]);
      if (l[0]) pick = l[0][0]; how = elect ? 'elect' : 'force';
    } else if (old) {
      const sc = p => { const a = S.year - p.born; let v = childOf(S, p, old) ? 100 : p.house === old.house && p.parent > 0 && p.parent === old.parent ? 62 : childOf(S, get(S, p.parent) || p, old) ? 74 : p.house === old.house ? 34 : 0; if (!v) return 0; return v + Math.min(a, 45) * .5 + Math.min(p.fame, 14) - (a < 15 ? 42 : 0) - (a > 62 ? 30 : 0); };
      const l = pool.map(p => [p, sc(p)]).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]);
      if (l[0]) { pick = l[0][0]; how = S.year - pick.born < 15 ? 'young' : 'heir'; const r = l.slice(1).find(e => S.year - e[0].born >= 17); if (r && l[0][1] - r[1] < 45 && R.chance(.05 + share(S, n) * .5 + (r[0].trait === '야망' ? .2 : 0) + ((N.unity || 60) < 45 ? .12 : 0))) { rival = r[0]; if (R.chance(.35 + (rival.fame - pick.fame) * .03)) { const t = pick; pick = rival; rival = t; } } }
    }
    if (!pick) { const l = pool.filter(p => p.general && S.year - p.born >= 18).sort((a, b) => b.fame + b.level - a.fame - a.level); pick = l[0] || P.addPerson(S, n, R, { age: 28 + R.int(10), general: true, level: 5 }); how = how || (old ? 'coup' : 'first'); if (how === 'elect' && !l[0]) how = 'elect'; }
    const oh = N.house; if (old && old.died == null) old.ruler = false; const again = !!pick.wasRuler; setRuler(S, N, pick); pick.reign = y; hist(pick, y, `${N.name}의 ${ISLE.josa(P.rulerWord(N, pick.sex), '이', '가')} 되었다`);
    if (!elect) { const m = /^(.*?)( \d+세)?$/.exec(pick.name), f = F(S); f.kings = f.kings || {}; const k = n + ':' + m[1]; f.kings[k] = (f.kings[k] || 0) + 1; if (f.kings[k] > 1 && !m[2] && N.gov !== '부족') pick.name = m[1] + ' ' + f.kings[k] + '세'; const ks = Object.keys(f.kings); if (ks.length > 160) delete f.kings[ks[0]]; }
    if (old) {
      const d = { O: old.name, P: pick.name, N: N.name, T: P.rulerWord(N, pick.sex), OT: old.was || P.rulerWord(N, old.sex), C: old.cause || '', H: (P.house(S, pick.house) || {}).name, W: old.will || '', X: rival ? rival.name : '', K: childOf(S, pick, old) ? (pick.sex === 'f' ? '딸' : '아들') : pick.parent > 0 && pick.parent === old.parent ? (pick.sex === 'f' ? '누이' : '형제') : '친척' };
      const T = { heir: ['{N}의 {OT} {O이} {C} 떠나고 {K} {P이} 뒤를 이었다.', '{C} {OT} {O이} 숨지자 {K} {P이} {N}의 {T}에 올랐다.', '{P이} {N}의 새 {T이} 되었다. {O이} 남긴 말은 "{W}"'], young: ['{N}의 {OT} {O이} {C} 떠났다. 어린 {P이} 뒤를 잇고 어른들이 곁을 지킨다.', '아직 어린 {P이} {N}의 {T이} 되었다. 이웃들이 눈치를 본다.'], coup: ['{OT} {O이} 뒤이을 사람 없이 떠나자 {H} 집안의 {P이} {N을} 맡았다.', '{N}의 옛 집안이 끊겼다. 병사들은 {P을} 새 {T로} 받들었다.'], elect: ['{N} 사람들이 새 {T로} {H} 집안의 {P을} 뽑았다.', '투표 끝에 {P이} {N}의 {T이} 되었다. {O은} 조용히 자리를 비웠다.', '{H} 집안의 {P이} {N}의 {T}에 뽑혔다.'], force: ['{O}의 뒤를 이어 {P이} 군대를 등에 업고 {N을} 쥐었다.'], first: ['{P이} {N을} 이끌게 되었다.'] };
      if (!dead && how !== 'elect') T.heir = T.young = T.coup = ['{OT} {O이} 물러나고 {P이} {N}의 {T이} 되었다.'];
      log(S, say(S, R, 'crown_' + how, T[how] || T.first, d), 'crown', [n], how === 'coup' ? 1 : 0, [old.id, pick.id], y);
      if (oh !== pick.house && how === 'coup' && N.unity != null) N.unity = cl(N.unity - 12, 0, 100);
      // 외가의 권리
      if (how === 'coup') for (const p of S.people) if (p.died == null && p.nation !== n && nat(S, p.nation).alive) { const m = get(S, p.par2); if (m && m.house === oh && m.home === n) { P.remember(S, { by: n, to: p.nation, k: '원한', t: `${ISLE.josa(N.name, '이', '가')} 외손 ${p.name}의 자리를 모른 척한 일`, w: 6, person: p.id, y }); break; } }
      if (rival) {
        foe(rival, pick); if (N.unity != null) N.unity = cl(N.unity - 10, 0, 100); const hosts = alive(S).filter(m => m.id !== n && touch(S, n, m.id)); const h = hosts.sort((a, b) => rel(S, n, a.id).like - rel(S, n, b.id).like)[0];
        if (h && R.chance(.6)) { rival.nation = h.id; rival.exile = n; hist(rival, y, `자리다툼에 져 ${h.name}에 몸을 숨겼다`); why(S, n, h.id, `쫓겨난 ${ISLE.josa(rival.name, '을', '를')} 숨겨 줌`, -12, y); P.remember(S, { by: n, to: h.id, k: '원한', t: `${ISLE.josa(N.name, '이', '가')} ${ISLE.josa(rival.name, '을', '를')} 내쫓은 일`, w: 5, person: rival.id, y }); log(S, say(S, R, 'exile', ['자리를 두고 {P과} 다투던 {X이} 밤길로 {H}까지 달아났다.', '{X은} 새 {T} {P을} 인정하지 않고 {H로} 떠났다. "돌아올 것이다."'], { P: pick.name, X: rival.name, H: h.name, T: d.T }), 'exile', [n, h.id], 1, [rival.id, pick.id], y); }
        else log(S, say(S, R, 'dispute', ['{N}의 자리를 두고 {P과} {X이} 등을 돌렸다.', '{X이} 새 {T} {P} 앞에서 잔을 엎었다. 둘은 다시 말하지 않았다.'], { P: pick.name, X: rival.name, N: N.name, T: d.T }), 'dispute', [n], 0, [pick.id, rival.id], y);
      }
      // 옛 포로가 왕이 됨 → 이웃과의 옛일이 되살아남
      if (!again) for (const e of S.ledger) if (!e.done && e.to === n && e.y < y - 1 && e.w >= 3 && (e.person === pick.id && e.k !== '약속' || e.k !== '약속' && e.person > 0 && e.w >= 5 && kin(S, pick, e.person) && R.chance(.3))) { e.w = Math.min(10, e.w + 2); if (nat(S, e.by) && nat(S, e.by).alive === false) break; e.used++; log(S, fmt(e.k === '은혜' ? '새 {T} {P은} {E을} 잊지 않았다. {B과}의 사이가 따뜻해진다.' : '새 {T} {P은} {E을} 마음에 품고 있다. {B이} 긴장한다.', { P: pick.name, T: d.T, E: e.person === pick.id && e.pn ? P.ledgerText(S, e).replace(ISLE.josa(e.pn, '을', '를'), '자신을') : P.ledgerText(S, e), B: nat(S, e.by).name }), 'ledger', [n, e.by], 1, [pick.id], y); break; }
      F(S).lastEnd = { nation: n, old: old.id, heir: pick.id, y, dead: !!dead }; ISLE.emit('ruler-end', { nation: n, old: old.id, heir: pick.id, dead: !!dead, y });
    }
    return pick;
  }
  P.settleWars = function (S, n, R) { R = R || hashR(S, 52, S.tick); for (const q of (S.battles || []).slice()) if (n == null || n < 0 || q.att === n || q.def === n) P.applyBattle(q, P.autoResolve(q, S), S); for (const w of F(S).wars.slice()) if (F(S).wars.includes(w) && (n == null || n < 0 || w.a === n || w.b === n)) peace(S, w, R); F(S).offers = []; };
  P.crown = (S, n, R) => { const N = nat(S, n), o = get(S, N.ruler); return crown(S, N, R || hashR(S, 12, S.tick, n), o, !!(o && o.died != null)); };
  P.freshRuler = function (S, n, R) { // 세월이 끝날 때: 너무 늙었으면 젊은 후손에게
    const N = nat(S, n); R = R || hashR(S, 13, S.tick, n); let p = get(S, N.ruler); if (!p || p.died != null) p = crown(S, N, R, p, true);
    for (let i = 0; i < 3 && (S.year - p.born > 42); i++) { p.fame = Math.max(p.fame, 6); P.kill(S, p, R.pick(CAUSE.old), R); p = get(S, N.ruler); }
    if (S.year - p.born < 16) { p.born = S.year - 16 - R.int(6); } return p.id;
  };
  function foe(a, b) { if (a.id === b.id) return; if (!a.foes.includes(b.id)) a.foes.push(b.id); if (!b.foes.includes(a.id)) b.foes.push(a.id); a.friends = a.friends.filter(x => x !== b.id); b.friends = b.friends.filter(x => x !== a.id); if (a.foes.length > 5) a.foes.shift(); if (b.foes.length > 5) b.foes.shift(); }
  function pal(a, b) { if (a.id === b.id || a.foes.includes(b.id)) return; if (!a.friends.includes(b.id)) a.friends.push(b.id); if (!b.friends.includes(a.id)) b.friends.push(a.id); if (a.friends.length > 5) a.friends.shift(); if (b.friends.length > 5) b.friends.shift(); }
  function wed(S, a, b, y) { a.spouse = b.id; b.spouse = a.id; hist(a, y, `${ISLE.josa(b.name, '과', '와')} 혼인했다`); hist(b, y, `${ISLE.josa(a.name, '과', '와')} 혼인했다`); }

  function lives(S, dt0, R) {
    const slow = dt0 < 1; let dt = slow ? 1 : dt0; const y = S.year, per = {}; /* 평소엔 사람마다 한 해에 한 번 */ const L = S.people.filter(p => p.died == null);
    for (const p of L) (per[p.nation] = per[p.nation] || []).push(p);
    for (const p of L) {
      if (p.died != null || (slow && (p.id & 3) !== (S.tick & 3))) continue; const N = nat(S, p.nation), a = y - p.born, era = N ? N.era : 0;
      if (R.chance(pr(mortality(a, era) * (p.wounded && y - p.wounded < 1 ? 2 : 1), dt))) { P.kill(S, p, R.pick(a < 16 ? CAUSE.child : a < 56 ? (era >= 5 ? CAUSE.midm : CAUSE.mid) : CAUSE.old), R, y - R() * dt * .9); continue; }
      if (p.wounded && y - p.wounded > 1) p.wounded = 0; if (!p.nick && p.fame > 8 && R.chance(pr(.06, dt))) nickname(S, p, R, y);
      if (p.general && a > 20 && a < 60 && p.level < 14 && R.chance(pr(.16, dt))) gainExp(S, p, 100);
      if (p.general && !p.ruler && a > 66) p.general = false;
      // 혼인·아이: 집안이 끊기지 않을 만큼만
      if (a >= 18 && a < 48 && p.captiveOf < 0) {
        const mates = (per[p.nation] || []), hs = mates.filter(q => q.house === p.house && q.died == null).length;
        if (p.spouse < 0 && R.chance(pr(.1, dt))) { const q = mates.find(q => q.died == null && q.spouse < 0 && q.sex !== p.sex && q.house !== p.house && y - q.born >= 18 && Math.abs(q.born - p.born) < 14 && !q.foes.includes(p.id)); if (q) { wed(S, p, q, y); if (p.fame + q.fame > 12) pal(p, q); } }
        const main = N && N.house === p.house, near = main && (p.ruler || p.parent === N.ruler);
        const pb = (near ? .13 : main ? .05 : .055) * (hs > (main ? 7 : 4) ? .12 : 1) * (hs < 3 ? 1.6 : 1) * (mates.length > 20 ? .12 : mates.length > 14 ? .45 : 1) * (era >= 6 ? .75 : 1);
        if (R.chance(pr(pb, dt))) { const n = dt > 4 && hs < 4 ? 2 : 1; for (let i = 0; i < n; i++) child(S, p, R, Math.floor(R() * dt)); }
      }
    }
    dt = dt0; // 장수 4~6명 유지
    for (const N of S.nations) {
      if (!N.alive) continue; const n = N.id; let r = get(S, N.ruler);
      if (!r || r.died != null || r.nation !== n) { crown(S, N, R, r, true); r = get(S, N.ruler); }
      if (r.captiveOf >= 0) { /* 왕이 붙잡힘: 화해 때 풀림 */ }
      else if ((N.gov === '민주국' || N.gov === '공화국') && N.era >= 4 && y - (r.reign || y) >= 4 && R.chance(y - r.reign > 14 ? 1 : pr(.13, dt))) { r.was = P.rulerWord(N, r.sex); hist(r, y, '자리에서 물러났다'); crown(S, N, R, r, false, y); if (y - r.born > 60) r.general = false; }
      const g = P.generals(S, n), c = g.length;
      if (c < 4 || (c < 6 && R.chance(pr(.05, dt)))) {
        const kd = P.of(S, n).filter(p => !p.general && y - p.born >= 17 && y - p.born < 46 && p.captiveOf < 0).sort((a, b) => b.fame - a.fame || a.id - b.id); let need = Math.max(1, 4 - c);
        while (need-- > 0) { let p = kd.shift(); if (p) { p.general = true; p.level = Math.max(p.level, 2 + R.int(3)); setSt(p); } else { p = P.addPerson(S, n, R, { general: true, age: 19 + R.int(9) }); hist(p, y, R.pick(['양치기로 자라다 창을 들었다', '대장간에서 일하다 뽑혔다', '고깃배를 타던 사람이었다', '떠돌다 이 나라에 눌러앉았다', '산골 사냥꾼의 막내였다'])); } }
      }
      if (c > 7) { const l = g.filter(p => !p.ruler).sort((a, b) => a.fame - b.fame); if (l[0]) l[0].general = false; }
      ties(S, N, dt, R);
    }
    if (!slow || S.tick % 4 === 0) exiles(S, slow ? 1 : dt, R); captives(S, dt, R); prune(S);
  }
  // 친구·원수·결투·망명
  function ties(S, N, dt, R) {
    const g = P.generals(S, N.id).filter(free); if (g.length < 2) return; const y = S.year;
    if (R.chance(pr(.10, dt))) {
      const a = R.pick(g), b = R.pick(g); if (a !== b && a.house !== b.house) {
        const hot = (a.trait === '다혈질') + (b.trait === '다혈질') + (a.trait === '야망') + (b.trait === '야망') - (a.trait === '다정') - (b.trait === '다정');
        if (R.chance(.3 + hot * .15) && !a.friends.includes(b.id)) { if (!a.foes.includes(b.id)) { foe(a, b); const w = R.pick(['싸움의 공을 서로 제 것이라 해서', '한 사람을 같이 마음에 두어서', '술자리에서 집안을 비웃어서', '빌린 말을 죽여 놓고 모른 척해서', '윗자리를 두고 다투다가']); hist(a, y, `${w} ${ISLE.josa(b.name, '과', '와')} 원수가 되었다`); hist(b, y, `${w} ${ISLE.josa(a.name, '과', '와')} 원수가 되었다`); a.fw = w; if (a.fame + b.fame > 10) log(S, fmt('{W} {A과} {B이} 갈라섰다. {N} 사람들이 편을 나눈다.', { W: w, A: a.name, B: b.name, N: N.name }), 'foe', [N.id], 0, [a.id, b.id]); } }
        else pal(a, b);
      }
    }
    for (const a of g) for (const id of a.foes) {
      const b = get(S, id); if (!b || b.died != null || b.id < a.id || b.nation !== a.nation || !free(b)) continue; const hot = a.trait === '다혈질' || b.trait === '다혈질';
      if (N.era < 4 && R.chance(pr(hot ? .03 : .008, dt)) && !(N.id === S.player && !inGap(S) && (a.ruler || b.ruler))) { // 결투
        const x = R.chance(a.level / (a.level + b.level)) ? a : b, z = x === a ? b : a, die = R.chance(.45) && !z.ruler; x.fame += 2; const c = a.fw || '오래 묵은 다툼 끝에';
        log(S, say(S, R, 'duel', ['{C} {X과} {Z이} 새벽 들판에서 맞붙었다. {E}', '{X이} {Z}에게 결투를 청했다. {C} 쌓인 일이었다. {E}'], { C: c, X: x.name, Z: z.name, E: die ? z.name + ' 쪽이 일어나지 못했다.' : z.name + ' 쪽이 칼을 놓았다.' }), 'duel', [N.id], 0, [x.id, z.id]);
        a.foes = a.foes.filter(i => i !== b.id); b.foes = b.foes.filter(i => i !== a.id);
        if (die) { for (const k of S.people) if (k.died == null && childOf(S, k, z)) { foe(k, x); hist(k, y, `부모를 쓰러뜨린 ${ISLE.josa(x.name, '을', '를')} 원수로 삼았다`); } P.kill(S, z, `${ISLE.josa(x.name, '과', '와')} 맞붙다가`, R); } else { z.wounded = y; if (R.chance(.5)) pal(x, z); }
        return;
      }
      const lo = a.trait === '야망' ? a : b.trait === '야망' ? b : null, z = lo || b, w = z === a ? b : a;
      if (!z.ruler && R.chance(pr(z.trait === '충성' ? .001 : w.ruler ? .03 : .008, dt))) { // 망명
        const h = alive(S).filter(m => m.id !== N.id && touch(S, N.id, m.id) && P.generals(S, m.id).length < 7).sort((p, q) => rel(S, N.id, p.id).like - rel(S, N.id, q.id).like)[0]; if (!h) continue;
        z.nation = h.id; z.exile = N.id; z.fame += 1; hist(z, y, `${w.name} 때문에 ${ISLE.josa(N.name, '을', '를')} 떠났다`); why(S, N.id, h.id, `달아난 ${ISLE.josa(z.name, '을', '를')} 받아 줌`, -9);
        log(S, say(S, R, 'defect', ['{W과} 틀어진 {Z이} 부하들을 데리고 {H로} 넘어갔다.', '{N}의 {Z이} {H} 문을 두드렸다. {W과}는 한 하늘 아래 못 산다고 했다.'], { W: w.name, Z: z.name, H: h.name, N: N.name }), 'defect', [N.id, h.id], 1, [z.id, w.id]); return;
      }
    }
  }
  // 포로
  P.captive = function (S, id, act, R, y) {
    const p = get(S, id); if (!p || p.died != null || p.captiveOf < 0) return { ok: false, msg: '붙잡힌 사람이 아니에요.' }; const c = p.captiveOf, C = nat(S, c), H = nat(S, p.nation), r = get(S, C.ruler); R = R || hashR(S, 21, S.tick, id); y = y == null ? S.year : y;
    const d = { P: p.name, T: P.title(S, p), C: C.name, H: H.name, R: r ? r.name : C.name }, home = H.alive;
    if (act === 'release') { p.captiveOf = -1; if (home) { P.remember(S, { by: c, to: H.id, k: '은혜', t: fmt('{R이} 붙잡힌 {P을} 살려 보낸 일', d), w: p.ruler || p.house === H.house ? 7 : 5, person: p.id, y }); why(S, c, H.id, fmt('포로 {P을} 그냥 돌려보냄', d), 14, y); } p.fame += 2; hist(p, y, fmt('{C}에 붙잡혔다가 {R}의 손에 풀려났다', d)); log(S, say(S, R, 'release', ['{R이} 포로 {P}의 밧줄을 풀어 주었다. "집에 가서 농사나 지으시오."', '{C이} 붙잡았던 {P을} 돌려보냈다. {H}에서는 아무도 믿지 못했다.', '{P이} 살아 돌아왔다. {R이} 말까지 내주었다고 한다.'], d), 'captive', [c, H.id], 1, [p.id, r ? r.id : 0], y); return { ok: true, msg: fmt('{P을} 돌려보냈어요. {H이} 오래 기억할 거예요.', d) }; }
    if (act === 'kill') { if (home) P.remember(S, { by: c, to: H.id, k: '원한', t: fmt('{R이} 묶인 {P}의 목숨을 거둔 일', d), w: p.ruler || p.house === H.house ? 9 : 6, person: p.id, y }); if (r) for (const k of S.people) if (k.died == null && childOf(S, k, p)) foe(k, r); why(S, c, H.id, fmt('붙잡힌 {P을} 죽임', d), -24, y); log(S, say(S, R, 'exec', ['{C이} 붙잡은 {T} {P을} 끝내 살려 두지 않았다. {H} 거리에 검은 천이 걸렸다.', '{R}의 명으로 포로 {P이} 숨졌다. {H} 사람들은 그 이름을 벽에 새겼다.'], d), 'exec', [c, H.id], 1, [p.id], y); P.kill(S, p, fmt('{C}에 붙잡혀', d), R, y); return { ok: true, msg: fmt('{P이} 숨졌어요. {H이} 원한을 품어요.', d) }; }
    if (act === 'hire') { if (p.ruler || p.trait === '충성') return { ok: false, msg: fmt('{P은} 고개를 저었어요. "내 나라는 하나요."', d) }; p.captiveOf = -1; p.nation = c; p.exile = H.id; p.general = true; hist(p, y, fmt('{C} 편이 되기로 했다', d)); if (home) why(S, c, H.id, fmt('{P이} {C}의 사람이 됨', d), -7, y); log(S, say(S, R, 'hire', ['포로 {P이} {R} 앞에 무릎을 꿇었다. 이제 {C}의 장수다.', '{R이} 포로 {P}에게 칼을 돌려주었다. {P은} {C}에 남기로 했다.'], d), 'captive', [c, H.id], 0, [p.id], y); return { ok: true, msg: fmt('{P이} 우리 편이 되었어요.', d) }; }
    if (act === 'ransom') { const g = Math.min(Math.max(0, H.gold || 0) * .25, 20 + p.level * 6); p.captiveOf = -1; if (home) { H.gold = (H.gold || 0) - g; C.gold = (C.gold || 0) + g; } hist(p, y, fmt('몸값을 치르고 {C}에서 돌아왔다', d)); if (p.ruler || p.fame > 8) log(S, fmt('{H이} 몸값을 치르고 {P을} 데려왔다.', d), 'captive', [c, H.id], 0, [p.id], y); return { ok: true, msg: fmt('몸값을 받고 {P을} 보냈어요.', d) }; }
    return { ok: false, msg: '할 수 없는 일이에요.' };
  };
  function captives(S, dt, R) {
    for (const p of S.people) {
      if (p.died != null || p.captiveOf < 0) continue; const C = nat(S, p.captiveOf), H = nat(S, p.nation); if (!C || !C.alive || !H.alive) { p.captiveOf = -1; if (!H.alive && C && C.alive) { p.nation = C.id; p.exile = H.id; } continue; }
      const held = S.year - (p.capY || S.year); if (!isAI(S, C.id) && held < 4) continue; if (!R.chance(pr(.4, dt))) continue; const r = get(S, C.ruler), t = r ? r.trait : '침착', war = rel(S, C.id, H.id).state === 'war', g = recall(S, C.id, H.id, ['원한']);
      const w = { release: t === '다정' ? 6 : t === '충성' ? 2.6 : 1.7, kill: C.era >= 5 ? .1 : (t === '다혈질' ? 2.5 : .6) + (g ? g.w * .2 : 0), hire: p.ruler || p.trait === '충성' ? 0 : 1.4 + (p.trait === '야망' ? 1.5 : 0), ransom: war ? .8 : 4 };
      let s = R() * (w.release + w.kill + w.hire + w.ransom), k = 'ransom'; for (const q of ['release', 'kill', 'hire', 'ransom']) { if (s < w[q]) { k = q; break; } s -= w[q]; } P.captive(S, p.id, k, R);
    }
  }
  // 망한 나라 사람들과 다시 일어서기
  function fall(S, n, by, R, y) {
    const N = nat(S, n); y = y == null ? S.year : y; if (N.alive) { N.alive = false; N.died = y; } N.vassalOf = -1; for (const m of S.nations) if (m.vassalOf === n) m.vassalOf = -1; const r = get(S, N.ruler);
    const hosts = alive(S).filter(m => m.id !== n && m.id !== by); let h0 = hosts.sort((a, b) => rel(S, n, b.id).like - rel(S, n, a.id).like)[0];
    for (const p of S.people) if (p.died == null && p.nation === n) { p.exile = n; p.general = false; p.ruler = false; p.captiveOf = -1; p.nation = h0 && (p.house === N.house || R.chance(.4)) ? h0.id : by; hist(p, y, `나라를 잃고 ${nat(S, p.nation).name}에 몸을 맡겼다`); }
    if (r && r.died == null) r.fame += 4; N.fallBy = by;
    F(S).wars = F(S).wars.filter(w => w.a !== n && w.b !== n); S.armies = S.armies.filter(a => a.nation !== n); for (const m of S.nations) if (m.id !== n && S.rel[key(n, m.id)]) { setState(S, n, m.id, 'peace'); }
    if (h0) P.remember(S, { by: h0.id, to: n, k: '은혜', t: `${ISLE.josa(h0.name, '이', '가')} 나라 잃은 사람들을 받아 준 일`, w: 7, person: r ? r.id : -1, y });
    P.remember(S, { by, to: n, k: '원한', t: `${ISLE.josa(nat(S, by).name, '이', '가')} ${ISLE.josa(N.name, '을', '를')} 지도에서 지운 일`, w: 10, person: r ? r.id : -1, y });
    log(S, say(S, R, 'fall', ['{N}의 마지막 문이 열렸다. {R}의 집안은 {H로} 떠나며 문장을 품에 숨겼다.', '{N이} {B}에 무너졌다. 살아남은 이들은 {H}에서 아이들에게 옛 노래를 가르친다.'], { N: N.name, R: r ? r.name : '왕', H: h0 ? h0.name : '산속', B: nat(S, by).name }), 'fall', [n, by], 2, r ? [r.id] : [], y);
    ISLE.emit('nation-fall', { nation: n, by });
  }
  function exiles(S, dt, R) {
    for (const N of S.nations) {
      if (N.alive || !N.house) continue; const L = S.people.filter(p => p.died == null && p.exile === N.id || p.died == null && p.home === N.id && p.house === N.house).filter(p => free(p) && !p.ruler); const y = S.year;
      const lead = L.filter(p => y - p.born >= 18).sort((a, b) => (b.house === N.house) * 20 + b.fame - (a.house === N.house) * 20 - a.fame)[0]; if (!lead || y - (N.died || y) > 260) continue;
      const cs = S.cities.filter(c => c.origin === N.id && !c.ruined && c.nation >= 0); if (!cs.length) continue; const own = nat(S, cs[0].nation), oc = cs.filter(c => c.nation === own.id), all = cities(S, own.id).length; if (all <= oc.length && all < 2) continue;
      const weak = (own.unity || 60) < 45 ? .012 : .002, war = enemies(S, own.id).length ? .006 : 0; if (!R.chance(pr(weak + war + share(S, own.id) * .012, dt))) continue; if (own.id === S.player && !inGap(S) && (own.unity || 60) > 55) continue;
      const take = oc.filter(c => !c.capital).slice(0, 2); if (!take.length) continue;
      const g = recall(S, N.id, own.id, ['원한']); N.alive = true; N.died = null; N.vassalOf = -1; N.era = own.era; N.army = Math.max(N.army || 0, Math.round((own.army || 0) * .3)); N.unity = 75; N.happy = 60; N.food = Math.max(N.food || 0, 20); N.gold = Math.max(N.gold || 0, 20); if (own.techs) N.techs = own.techs.slice(); N.gov = N.era >= 5 ? '공화국' : N.era >= 1 ? '왕국' : '부족'; N.capital = take[0].id;
      for (const c of take) take_(S, c, N.id, 'revive'); lead.nation = N.id; delete lead.exile; for (const p of L) if (p !== lead && R.chance(.6)) { const o = nat(S, p.nation); if (o && o.ruler === p.id) continue; p.nation = N.id; delete p.exile; }
      fillNation(S, N.id, R, lead); const w = g ? P.ledgerText(S, g) : '옛 나라의 노래를 잊지 못해서', c0 = g ? w + '을 잊지 않고' : w; use(S, g); const r = rel(S, N.id, own.id); setState(S, N.id, own.id, 'peace'); r.like = -40; r.truce = y + 6; why(S, N.id, own.id, `${ISLE.josa(N.name, '이', '가')} 떨어져 나감`, -14);
      log(S, say(S, R, 'revive', ['{L이} {C}에 옛 깃발을 걸었다. {Y}년 만에 {N이} 다시 일어섰다.', '{W}, {H} 집안의 {L이} {N}의 이름을 되찾았다. {C} 종이 밤새 울렸다.'], { L: lead.name, C: take[0].name, N: N.name, Y: Math.max(1, Math.round(y - (N.fellY || y - 30))), W: c0, H: (P.house(S, lead.house) || {}).name }), 'revive', [N.id, own.id], 2, [lead.id]); dip(S, 'revive', N.id, own.id, c0, g && g.id); ISLE.emit('nation-rise', { nation: N.id, from: own.id });
    }
  }
  function prune(S) {
    if (S.people.length < 150 && S.tick % 8) return; const y = S.year, keep = new Set(); for (const e of S.ledger) if (!e.done && e.w >= 5) keep.add(e.person); for (const n of S.nations) keep.add(n.ruler);
    const sc = p => p.died == null ? 1e6 : (keep.has(p.id) ? 60 : 0) + p.fame * 2 - (y - p.died); let L = S.people.filter(p => p.died == null || (y - p.died < 100 && y - p.born > 12) || (p.fame >= 14 && y - p.died < 300));
    if (L.length > 190) { const c = L.map(sc).sort((a, b) => b - a)[189]; L = L.filter(p => sc(p) >= c || p.died == null); }
    if (L.length !== S.people.length) S.people = L;
    if (S.houses.length > 45) { const u = new Set(S.people.map(p => p.house)); S.nations.forEach(n => u.add(n.house)); let k = S.houses.length - 40; S.houses = S.houses.filter(h => u.has(h.id) || k-- <= 0); }
  }
  // 산업 뒤 가문의 새 길
  function houseTurn(S, N, R) { for (const h of S.houses) if (h.nation === N.id && !h.turned && S.people.some(p => p.house === h.id && p.died == null)) { h.turned = 1; h.kind = R.pick(['상가', '정치가', '무가']); if (R.chance(.5)) log(S, fmt({ 상가: '{H} 집안이 옛 창고를 헐고 공장을 세웠다. 문장은 그대로 굴뚝에 그려 넣었다.', 정치가: '{H} 집안의 자손들이 칼 대신 연설문을 들었다.', 무가: '{H} 집안은 새 군복을 맞추었다. 여전히 싸움터에 이름을 남기려 한다.' }[h.kind], { H: h.name }), 'house', [N.id], 0, []); } }

  // ───── 외교 ─────
  const GAP_W = { grow: 1.7, peace: .2, learn: .5, trade: .5, war: 1.9 };
  function motive(S, a, b) { // a가 b를 칠 까닭들 → 가장 센 것
    const A = nat(S, a), B = nat(S, b), l = [], r = rel(S, a, b), ra = get(S, A.ruler), rb = get(S, B.ruler), d = { A: A.name, B: B.name, R: ra ? ra.name : A.name, Q: rb ? rb.name : B.name }; let e;
    if ((e = recall(S, a, b, ['원한'])) && e.w >= 3) l.push({ k: '원한', v: e.w * .32 * (e.person > 0 && ra && (e.person === ra.id || kin(S, ra, e.person)) ? 1.5 : 1) * (ra && ra.wk === 'avenge' ? 1.4 : 1), t: P.ledgerText(S, e) + '을 갚으려고', led: e });
    const c = lost(S, a, b); if (c) l.push({ k: '옛땅', v: 1.4 * (ra && ra.wk === 'old' ? 1.7 : 1), t: fmt('빼앗긴 옛 땅 {C을} 되찾으려고', { C: c.name }), city: c.id });
    const sb = share(S, b); if (sb > .35 && !recall(S, a, b, ['은혜'])) l.push({ k: '견제', v: 1 + (sb - .35) * 7, t: fmt('{B이} 더 커지면 다음은 자기 차례라 여겨서', d) });
    if (A.vassalOf === b) l.push({ k: '독립', v: power(S, a) > power(S, b) * .6 ? 1.6 : .5, t: fmt('{B}에 바치던 공물을 끊고 홀로 서려고', d) });
    if ((A.food != null && A.food <= 0) || (A.famine && S.year - A.famine < 3)) l.push({ k: '굶주림', v: 1.5, t: fmt('흉년에 비어 버린 창고를 {B}의 들판으로 채우려고', d) });
    if (ra && ra.wk === 'land') l.push({ k: '야심', v: 1.2, t: fmt('지도에 새 땅을 그려 넣겠다는 {R}의 꿈 때문에', d) }); else if (ra && ra.trait === '야망') l.push({ k: '야심', v: 1, t: fmt('이름을 남기고 싶은 {R}의 욕심 때문에', d) });
    if (rb && S.year - rb.born < 16) l.push({ k: '틈', v: 1.1, t: fmt('{B}의 지도자 {Q이} 아직 어린 틈을 노려', d) }); if ((B.unity || 60) < 32) l.push({ k: '틈', v: 1, t: fmt('속이 어지러운 {B}의 빈틈을 노려', d) });
    if (F(S).adj[key(a, b)] > 24 && r.like < -8) l.push({ k: '국경', v: .8 + -r.like / 80, t: fmt(['{B과} 강가 풀밭을 두고 다툼이 커져서', '국경 마을이 {B} 병사들에게 털려서', '{B과} 국경 돌의 자리를 두고 다투다가', '{B} 사람들이 우물에 말뚝을 박아서'][(Math.floor(S.year / 7) + a * 3 + b) & 3], d) });
    if (ra && rb && ra.foes.includes(rb.id)) l.push({ k: '원수', v: 1.5, t: fmt('{R과} {Q}의 오랜 앙금이 터져서', d) });
    if (A.era >= 1 && S.ore && A.noIron) l.push({ k: '광산', v: 1, t: fmt('{B}의 쇠 광산이 탐나서', d) });
    if (!l.length) return null; const T = l.reduce((s, x) => s + x.v, 0); l.sort((x, y) => y.v - x.v); return Object.assign({ total: Math.min(4, T) }, l[0]);
  }
  P.cause = (S, a, b) => { const m = motive(S, a, b); return m ? m.t : ''; };
  const EF = [.55, 1, 1.1, 1, .5, .55, .1];
  function warWish(S, a, b) {
    const A = nat(S, a), B = nat(S, b), r = rel(S, a, b); if (S.year < r.truce || r.state === 'war' || !touch(S, a, b)) return null; if (r.state === 'ally' || B.vassalOf === a) return null; const m = motive(S, a, b); if (!m) return null;
    if (A.vassalOf >= 0 && A.vassalOf !== b) return null; const pa = power(S, a), pb = power(S, b) + allies(S, b).reduce((s, x) => s + power(S, x.id) * .4, 0) + (B.vassalOf >= 0 && B.vassalOf !== a ? power(S, B.vassalOf) * .6 : 0); const q = pa / pb, ra = get(S, A.ruler);
    const back = alive(S).some(x => x.id !== a && x.id !== b && rel(S, a, x.id).like < -45 && power(S, x.id) > pa && touch(S, a, x.id)), mad = m.k === '원한' && ra && ra.trait === '다혈질';
    const ok = 1 + (q > .85) + 1 * (!back) + (r.like < 0 || m.k !== '야심'); if (ok < 3 || (q < .7 && !mad) || q < .4 || r.like > 30 || enemies(S, a).length) return null;
    let p = .0055 * m.total * F(S).temper * EF[A.era || 0] * cl(1 - r.like / 45, .15, 2.4) * cl(q, .5, 1.7); if (ra) p *= { 다혈질: 1.6, 야망: 1.45, 용감: 1.15, 침착: .75, 충성: .85, 다정: .4 }[ra.trait]; if (ra && ra.wk === 'peace') p *= .4;
    p *= { war: 1.8, grow: 1.2, peace: .3, trade: .55, learn: .6, culture: .5 }[A.policy] || 1; if (inGap(S) && a === S.player) p *= GAP_W[S.clock.will] || 1; if (r.state === 'trade') p *= .45; if (recall(S, a, b, ['은혜'])) p *= .4; if ((A.happy || 50) < 25) p *= .6; p *= F(S).tired && F(S).tired[a] > S.year ? .25 : 1; m.p = p; return m;
  }
  function declare(S, a, b, cause, R, o) { // o:{k,led,main}
    o = o || {}; const f = F(S), r = rel(S, a, b), A = nat(S, a), B = nat(S, b), y = o.y == null ? S.year : o.y; if (r.state === 'war') return null; cause = cause || '묵은 다툼이 터져서'; const wasTrade = r.state === 'trade';
    setState(S, a, b, 'war'); if (A.vassalOf === b) A.vassalOf = -1; if (B.vassalOf === a) B.vassalOf = -1; const w = { id: f.wid++, a, b, y0: y, cause, k: o.k || '', led: o.led ? o.led.id : 0, score: 0, ta: 0, tb: 0, n: 0, taken: 0, main: o.main || 0, next: S.year + .25, stall: 0 }; f.wars.push(w); use(S, o.led); why(S, a, b, `${ISLE.josa(A.name, '이', '가')} 먼저 전쟁을 걺`, -18, y);
    const ra = get(S, A.ruler), rb = get(S, B.ruler); if (ra) hist(ra, y, `${B.name}에 전쟁을 걸었다`);
    log(S, say(S, R, o.main ? 'join' : A.era >= 4 ? 'warM' : 'war', o.main ? ['{C}, {A이} {B}에 맞서 군대를 일으켰다.', '{C}, {A}도 싸움에 나섰다. {B}의 적이 하나 늘었다.'] : A.era >= 4 ? ['{C}, {A이} {B}에 선전 포고를 했다. 역마다 병사들이 모여든다.', '{C}, {A} 군대가 {B} 국경을 넘었다. {Q은} 새벽 방송으로 온 나라를 깨웠다.'.replace(A.era >= 5 ? '#' : '새벽 방송으로', A.era >= 5 ? '#' : '급한 전보로'), '{C}, {R이} {B과}의 전쟁을 알렸다. 신문이 한 시간 만에 동났다.'] : ['{C}, {A이} {B}에 전쟁을 걸었다.', '{C}, {R}의 군대가 {B로} 향했다.' + (wasTrade ? ' 오가던 장사 수레가 끊겼다.' : ''), '{A이} {B}에 칼을 뽑았다. {C} 벌인 일이라 한다.', '{C}, {A이} {B} 땅으로 병사를 보냈다. {Q은} 성문을 걸어 잠갔다.'], { A: A.name, B: B.name, C: cause, R: ra ? ra.name : A.name, Q: rb ? rb.name : B.name }), 'war', [a, b], o.main ? 1 : 2, [A.ruler, B.ruler], y); dip(S, 'war', a, b, cause, w.led); ISLE.emit('war', w);
    if (!o.main) { // 동맹 부르기
      for (const [me, en] of [[b, a], [a, b]]) for (const x of allies(S, me)) {
        if (rel(S, x.id, en).state === 'war' || x.vassalOf === en) continue; const rr = rel(S, x.id, me), pm = recall(S, me, x.id, ['약속']), rx = get(S, x.ruler), both = rel(S, x.id, en).state === 'ally', kd = pm && rx ? kin(S, rx, pm.person, pm.pn) : ''; if (!isAI(S, x.id)) { offer(S, 'call', me, `${ISLE.josa(nat(S, me).name, '이', '가')} 함께 싸워 달라고 해요. 상대는 ${ISLE.josa(nat(S, en).name, '이에요', '예요')}.`, en); continue; }
        let p = .25 + rr.trust / 160 + rr.like / 200 - (me === a ? .3 : 0) - (both ? .5 : 0) - (rx && rx.trait === '충성' ? -.25 : 0) - ((x.happy || 50) < 30 ? .2 : 0) - (x.era >= 6 ? .25 : 0); const M = nat(S, me).name, wd = { M, X: x.name, K: kd && kd !== '자신' ? `${kd} ${pm.pn}의 맹세를 지키려고` : pm ? `${ago(S.year - pm.y)} ${M}에 한 맹세를 지키려고` : `동맹 ${ISLE.josa(M, '을', '를')} 도우려고` };
        if (R.chance(p) && touch(S, x.id, en)) { use(S, pm); rr.trust = cl(rr.trust + 15, 0, 100); why(S, x.id, me, `${ISLE.josa(x.name, '이', '가')} 약속대로 달려와 줌`, 20, y); P.remember(S, { by: x.id, to: me, k: '은혜', t: fmt('{X이} 전쟁에 함께 나서 준 일', wd), w: 6, person: x.ruler, y }); declare(S, x.id, en, wd.K, R, { main: w.id, led: pm, k: '약속', y }); }
        else if (me === b) { rr.trust = cl(rr.trust - 30, 0, 100); why(S, x.id, me, `${ISLE.josa(x.name, '이', '가')} 싸움을 모른 척함`, -16, y); setState(S, x.id, me, 'peace'); if (pm) pm.done = true; const ex = both ? '양쪽 모두와 맺은 약속 사이에서 망설이다가' : (x.happy || 50) < 30 ? '제 나라 백성도 추스르지 못해' : `${ISLE.josa(nat(S, en).name, '과', '와')} 싸우는 것이 두려워`; P.remember(S, { by: x.id, to: me, k: '원한', t: fmt('{X이} 도와 달라는 말을 모른 척한 일', wd), w: 4, person: x.ruler, y }); log(S, fmt('{E}, {X은} 동맹 {M}의 부름에 답하지 않았다. 두 나라의 동맹이 깨졌다.', { E: ex, X: x.name, M }), 'betray', [x.id, me], 1, [x.ruler], y); dip(S, 'betray', x.id, me, ex, pm && pm.id); }
      }
      for (const x of alive(S)) if (x.id !== a && x.id !== b && isAI(S, x.id) && rel(S, x.id, b).state !== 'ally' && x.vassalOf !== a && !enemies(S, x.id).length && rel(S, x.id, a).state !== 'ally') { const g = recall(S, x.id, b, ['은혜']); if (g && g.w >= 4.5 && S.year - g.y > 1 && touch(S, x.id, a) && R.chance(.05 * g.w * (x.era >= 6 ? .2 : 1))) { declare(S, x.id, a, P.ledgerText(S, g) + `을 갚으려고 ${ISLE.josa(B.name, '을', '를')} 도와`, R, { main: w.id, led: g, k: '은혜', y }); g.w *= .6; break; } }
      const v = B.vassalOf; if (v >= 0 && v !== a && nat(S, v).alive && isAI(S, v) && rel(S, v, a).state !== 'war' && R.chance(.6)) declare(S, v, a, `속국 ${ISLE.josa(B.name, '을', '를')} 지키려고`, R, { main: w.id, k: '속국', y });
    } return w;
  }
  function ally(S, a, b, cause, R, led) {
    const A = nat(S, a), B = nat(S, b), r = setState(S, a, b, 'ally'); r.trust = cl(r.trust + 10, 0, 100); use(S, led); why(S, a, b, '동맹을 맺은 날의 잔치', 8); const ra = get(S, A.ruler), rb = get(S, B.ruler), T = (x, y, z, w) => P.remember(S, { by: x, to: y, k: '약속', t: `${ISLE.josa(z.name, '이', '가')} ${nat(S, y).name}에 함께 싸우겠다고 맹세한 일`, w: 6, person: z.id });
    if (ra && rb) { T(a, b, ra); T(b, a, rb); if (R.chance(.25)) pal(ra, rb); }
    log(S, say(S, R, 'ally', A.era >= 4 ? ['{C}, {A과} {B이} 동맹 문서에 이름을 적었다.', '{C}, {R과} {Q이} 악수했다. 이제 {A과} {B은} 한편이다.'] : ['{C}, {A과} {B이} 손을 잡았다. {R과} {Q은} 잔을 나누어 마셨다.', '{C}, {R이} {Q}에게 맹세했다. "그대의 적은 나의 적이오."', '{C}, {A과} {B이} 동맹을 맺었다. 두 나라 아이들이 깃발을 바꿔 들었다.'], { A: A.name, B: B.name, C: cause, R: ra ? ra.name : A.name, Q: rb ? rb.name : B.name }), 'ally', [a, b], 1, [A.ruler, B.ruler]); dip(S, 'ally', a, b, cause, led && led.id);
  }
  function allyWhy(S, a, b) {
    const g = recall(S, a, b, ['은혜', '빚']) || recall(S, b, a, ['은혜', '빚']); if (g && g.w >= 3) return { t: P.ledgerText(S, g) + '을 잊지 않아', led: g, v: [a, b].some(n => { const q = get(S, nat(S, n).ruler); return q && g.to === n && g.person > 0 && (q.id === g.person || kin(S, q, g.person)); }) ? 3 : 1.6 }; const ea = enemies(S, a), c = enemies(S, b).find(x => ea.includes(x)); if (c != null) return { t: `${ISLE.josa(nat(S, c).name, '과', '와')} 함께 맞서려고`, v: 2 };
    const big = alive(S).find(x => x.id !== a && x.id !== b && share(S, x.id) > .33); if (big) return { t: `너무 커진 ${ISLE.josa(big.name, '을', '를')} 함께 막으려고`, v: 1.8 }; const r = rel(S, a, b); if (r.kin && S.year - r.kin < 60) return { t: '사돈이 된 두 집안의 정으로', v: 1.2 };
    const h = alive(S).find(x => x.id !== a && x.id !== b && rel(S, a, x.id).like < -30 && rel(S, b, x.id).like < -30); if (h) return { t: `둘 다 ${ISLE.josa(h.name, '을', '를')} 믿지 못해서`, v: 1.5 }; if (r.state === 'trade' && S.year - r.since > 15) return { t: '오래 장사하며 쌓은 믿음으로', v: .8 }; return null;
  }
  function vassal(S, lord, sub, cause, R, y) {
    const L = nat(S, lord), V = nat(S, sub); for (const m of S.nations) if (m.vassalOf === sub) m.vassalOf = -1; V.vassalOf = lord; V.vasY = S.year; if (L.vassalOf === sub) L.vassalOf = -1; const r = setState(S, lord, sub, 'peace'); r.truce = S.year + 15; P.remember(S, { by: lord, to: sub, k: '원한', t: `${ISLE.josa(L.name, '이', '가')} 무릎을 꿇리고 공물을 받은 일`, w: 5, person: V.ruler, y });
    log(S, say(S, R, 'vassal', L.era >= 4 ? ['{C}, {V이} {L}의 속국이 되었다. 항구와 철도를 내주어야 한다.', '{C}, {Q이} 떨리는 손으로 문서에 이름을 적었다. {V은} 이제 {L}의 말을 따라야 한다.'] : ['{C}, {V이} {L}의 속국이 되었다. 해마다 공물을 바쳐야 한다.', '{C}, {Q이} {R} 앞에서 관을 벗었다. {V은} 이제 {L}의 속국이다.'], { C: cause, V: V.name, L: L.name, Q: (get(S, V.ruler) || {}).name || V.name, R: (get(S, L.ruler) || {}).name || L.name }), 'vassal', [lord, sub], 2, [L.ruler, V.ruler], y); dip(S, 'vassal', lord, sub, cause);
  }
  function freeV(S, v, cause, R, led) { const V = nat(S, v), l = V.vassalOf, L = nat(S, l); V.vassalOf = -1; V.freeY = S.year; const r = rel(S, v, l); r.truce = Math.max(r.truce, S.year + 5); use(S, led); why(S, v, l, `${ISLE.josa(V.name, '이', '가')} 싸우지 않고 홀로 섬`, 6); if (V.unity != null) V.unity = cl(V.unity + 12, 0, 100); log(S, say(S, R, 'free', ['{C}, {V이} {L}의 그늘에서 벗어났다. 공물 수레가 처음으로 비어 있었다.', '{C}, {V이} 홀로 섰다. 거리마다 옛 깃발이 다시 걸렸다.'], { C: cause, V: V.name, L: L.name }), 'free', [v, l], 2, [V.ruler]); dip(S, 'free', v, l, cause, led && led.id); }
  function rumor(S, t, sure, n) { const f = F(S); f.rumors.push({ id: f.rid++, y: S.year, t, sure, n }); if (f.rumors.length > 24) f.rumors.shift(); ISLE.emit('rumor', f.rumors[f.rumors.length - 1]); }
  P.rumors = S => F(S).rumors; P.offers = S => F(S).offers;
  function offer(S, k, from, t, x) { const f = F(S); if (f.offers.some(o => o.k === k && o.from === from)) return; const o = { id: f.oid++, k, from, t, x: x == null ? -1 : x, until: S.year + 2 }; f.offers.push(o); ISLE.emit('offer', o); }
  function gift(S, a, b, R, big) { const A = nat(S, a), B = nat(S, b), hungry = (B.food != null && B.food <= 0) || (B.famine && S.year - B.famine < 3), ra = get(S, A.ruler), g = Math.max(4, (A.gold || 0) * .12); A.gold = (A.gold || 0) - Math.min(g, Math.max(0, A.gold || 0)); B.gold = (B.gold || 0) + g; if (hungry && A.food > 0) { const q = A.food * .12; A.food -= q; B.food = Math.max(0, B.food || 0) + q; } const t = hungry ? `흉년에 ${ISLE.josa(A.name, '이', '가')} 곡식을 보내 준 일` : `${ISLE.josa(ra ? ra.name : A.name, '이', '가')} 귀한 선물을 보낸 일`; why(S, a, b, hungry ? '굶을 때 곡식을 나눔' : '선물을 주고받음', hungry ? 18 : 9); if (hungry || big) P.remember(S, { by: a, to: b, k: '은혜', t, w: hungry ? 7 : 3, person: A.ruler }); if (hungry || R.chance(.35)) log(S, say(S, R, hungry ? 'grain' : 'gift', hungry ? ['{B}의 흉년 소식에 {A이} 곡식 수레를 보냈다. 맨 앞에서 {R이} 고삐를 잡았다.', '{A}의 곡식이 {B}의 빈 솥을 채웠다. 아이들이 {R}의 이름을 외웠다.'] : ['{A이} {B}에 {G을} 보냈다. 사이가 조금 누그러졌다.', '{R}의 사절이 {G을} 싣고 {B}에 닿았다.'], { A: A.name, B: B.name, R: ra ? ra.name : A.name, G: R.pick(A.era >= 4 ? ['기계와 의사', '책과 약', '새 증기기관'] : A.era >= 2 ? ['비단과 책', '좋은 말 서른 마리', '은그릇'] : ['꿀과 가죽', '조개 목걸이', '씨곡식과 토기']) }), 'gift', [a, b], hungry ? 1 : 0, [A.ruler]); }
  function marry(S, a, b, R) {
    const f = n => { const N = nat(S, n); return S.people.filter(p => free(p) && p.nation === n && p.house === N.house && p.spouse < 0 && S.year - p.born >= 16 && S.year - p.born < 40 && !p.ruler); }, A = f(a), B = f(b); for (const p of A) for (const q of B) if (p.sex !== q.sex && p.house !== q.house) {
      const m = R.chance(.5), x = m ? p : q, z = m ? q : p; wed(S, p, q, S.year); x.nation = z.nation; x.general = false; const r = rel(S, a, b); r.kin = S.year; why(S, a, b, `${ISLE.josa(p.name, '과', '와')} ${q.name}의 혼인`, 14); r.truce = Math.max(r.truce, S.year + 8);
      log(S, say(S, R, 'marry', ['{A}의 {P과} {B}의 {Q이} 혼인했다. 국경에 처음으로 꽃길이 났다.', '{P과} {Q}의 혼례에 {A과} {B} 사람들이 함께 춤췄다.'], { A: nat(S, a).name, B: nat(S, b).name, P: p.name, Q: q.name }), 'marry', [a, b], 1, [p.id, q.id]); return true;
    } return false;
  }
  // 나라 둘 사이의 한 해(세월 중엔 dt년)
  function pair(S, A, B, dt, R) {
    let a = A.id, b = B.id; const r = rel(S, a, b), y = S.year; const tgt = cl(parts(S, a, b).reduce((s, e) => s + e.v, 0), -100, 100); r.like += (tgt - r.like) * pr(.3, dt); r.trust += ((r.state === 'ally' ? 70 : r.state === 'war' ? 20 : 50) - r.trust) * pr(.03, dt); if (r.state === 'war') return;
    if (R.chance(.5)) { const t = a; a = b; b = t; A = nat(S, a); B = nat(S, b); } const ia = isAI(S, a), ib = isAI(S, b), both = ia && ib, near = touch(S, a, b), pa = power(S, a), pb = power(S, b);
    // 속국
    for (const [v, l] of [[a, b], [b, a]]) if (nat(S, v).vassalOf === l) {
      const V = nat(S, v), L = nat(S, l), t = Math.min(Math.max(0, V.gold || 0) * .04 * Math.min(dt, 3), 30); V.gold = (V.gold || 0) - t; L.gold = (L.gold || 0) + t; if (!isAI(S, v) || y - (V.vasY || -9999) < 12) return; const q = power(S, v) / power(S, l), e = recall(S, v, l, ['원한']);
      if (V.era >= 4 && R.chance(pr(.03 + (V.era >= 6 ? .06 : 0), dt))) return freeV(S, v, e ? P.ledgerText(S, e) + '을 더는 참지 못하고' : '제 말과 제 학교를 가지려고', R, e);
      if (q > .75 || (L.unity || 60) < 35 || enemies(S, l).length) { if (R.chance(pr(.03 + q * .02, dt))) { if (q > 1.3 || (L.unity || 60) < 25) return freeV(S, v, `힘이 빠진 ${ISLE.josa(L.name, '이', '가')} 더는 붙잡지 못하자`, R, null); r.truce = -99999; const m = motive(S, v, l); return void declare(S, v, l, `${L.name}에 바치던 공물을 끊고 홀로 서려고`, R, { k: '독립', led: m && m.led }); } } return;
    }
    // 전쟁 결정
    if (r.state !== 'ally') for (const [x, z] of [[a, b], [b, a]]) { if (!isAI(S, x)) continue; const m = warWish(S, x, z); if (m && R.chance(pr(Math.min(m.p, .4), dt))) { declare(S, x, z, m.t, R, Object.assign(m, dt > 1 ? { y: y - dt * R.range(.55, .95) } : {})); return; } }
    // 산업 뒤: 작은 충돌과 제재
    if (A.era >= 4 && B.era >= 4 && r.like < -18 && y > (r.clash || -9999) + 6) { const m = motive(S, a, b); if (near && R.chance(pr(.035 * F(S).temper, dt))) { r.clash = y; const c = m ? m.t : '국경 말뚝 하나를 두고 다투다가'; why(S, a, b, '국경에서 총성이 오감', -8); A.army = Math.round((A.army || 0) * .985); B.army = Math.round((B.army || 0) * .985); log(S, say(S, R, 'clash', ['{C}, {A과} {B}의 국경 부대가 사흘 동안 총을 쏘았다. 큰 전쟁으로 번지지는 않았다.', '{C}, {A} 순찰대와 {B} 초소가 부딪쳤다. 두 나라는 서로를 탓했다.'], { C: c, A: A.name, B: B.name }), 'clash', [a, b], 1, []); return; } if (ia && R.chance(pr(.05, dt))) { r.clash = y; const c = m ? m.t.replace(/갚으려고$/, '따지며') : '국경 일로 화가 나서'; if (r.state === 'trade') setState(S, a, b, 'peace'); why(S, a, b, `${ISLE.josa(A.name, '이', '가')} 물건을 막음`, -7); B.gold = (B.gold || 0) * .95; log(S, fmt('{C}, {A이} {B로} 가는 배와 기차를 막았다. 시장의 값이 뛰었다.', { C: c, A: A.name, B: B.name }), 'sanction', [a, b], 0, []); return; } }
    // 배신 낌새 → 배신
    if (r.state === 'ally') {
      const o = r.omen; if (o) { if (!isAI(S, o.by)) { delete r.omen; return; } const X = nat(S, o.by), z = o.by === a ? b : a, Z = nat(S, z); if (r.like > 28) { delete r.omen; return; }
        if (o.s === 1 && R.chance(pr(.55, dt))) { o.s = 2; log(S, say(S, R, 'omen2', ['{X} 군대가 {Z} 쪽 국경에 천막을 쳤다. 훈련이라고만 한다.', '{Z}의 파수꾼이 밤마다 {X} 쪽 불빛을 센다. 어제보다 늘었다.'], { X: X.name, Z: Z.name }), 'omen', [o.by, z], z === S.player ? 1 : 0, [X.ruler]); rumor(S, `${X.name} 병사들이 ${Z.name} 쪽으로 모인다더라`, .8, [o.by, z]); return; }
        if (o.s === 2 && R.chance(pr(.5, dt))) { if (R.chance(.3)) { delete r.omen; setState(S, a, b, 'peace'); why(S, a, b, '동맹이 조용히 끝남', -5); log(S, fmt('{C}, {X이} {Z과}의 동맹을 접었다. 칼은 뽑지 않았다.', { C: o.why, X: X.name, Z: Z.name }), 'break', [o.by, z], 1, [X.ruler]); dip(S, 'break', o.by, z, o.why); return; } betray(S, o.by, z, o.why, R, o.led); } return; }
      for (const [x, z] of [[a, b], [b, a]]) { if (!isAI(S, x)) continue; const X = nat(S, x), rx = get(S, X.ruler), q = power(S, x) / power(S, z), g = recall(S, x, z, ['원한']); let p = .004 + (r.like < 5 ? .03 : 0) + (rx && rx.trait === '야망' && q > 1.3 ? .02 : 0) + (g && g.w > 5 ? .012 : 0); p *= F(S).temper * EF[X.era]; if (rx && rx.trait === '충성') p *= .2; if (x === S.player) p *= S.clock.will === 'peace' ? .1 : .6; if (R.chance(pr(p, dt))) { const w = g ? P.ledgerText(S, g) + '을 끝내 잊지 못해' : q > 1.3 && rx && rx.trait === '야망' ? `약해진 ${nat(S, z).name}의 땅이 탐나서` : r.like < 5 ? '서로의 마음이 식어서' : `${rx ? rx.name : X.name}의 마음이 다른 데로 기울어`; r.omen = { by: x, s: 1, y, why: w, led: g ? g.id : 0 }; log(S, say(S, R, 'omen1', ['해마다 {Z}에 오던 {X}의 선물이 올해는 오지 않았다.', '{X} 사절이 {Z}의 잔치에 빈자리만 남겼다.', '{Z}의 편지에 {X이} 석 달째 답이 없다.'], { X: X.name, Z: nat(S, z).name }), 'omen', [x, z], z === S.player ? 1 : 0, [X.ruler]); rumor(S, `${X.name} 쪽에서 ${nat(S, z).name} 이야기를 꺼내면 다들 입을 다문다더라`, .6, [x, z]); return; } } return;
    }
    // 가까워지기
    const w = r.like > 14 && near ? allyWhy(S, a, b) : null; if (w && allies(S, a).length < 2 && allies(S, b).length < 2 && A.vassalOf < 0 && B.vassalOf < 0) { const p = .035 * w.v * (r.like / 40) * (r.trust / 50); if (R.chance(pr(p, dt))) { if (both) ally(S, a, b, w.t, R, w.led); else offer(S, 'ally', ia ? a : b, fmt('{X이} 동맹을 맺자고 해요. {W} 온 사절이에요.', { X: ia ? A.name : B.name, W: w.t })); return; } }
    if (r.state === 'peace' && r.like > 0 && near && R.chance(pr(.07, dt))) { if (both) { setState(S, a, b, 'trade'); if (R.chance(.5)) log(S, say(S, R, 'trade', ['{A과} {B} 사이에 장사 길이 열렸다. {G이} 먼저 오갔다.', '{A} 장사꾼들이 {B} 시장에 {G을} 펼쳤다.'], { A: A.name, B: B.name, G: R.pick(A.era >= 4 ? ['철판과 천', '석탄과 기계', '약과 책'] : ['소금과 가죽', '토기와 곡식', '꿀과 구리', '천과 말린 생선']) }), 'trade', [a, b], 0, []); } else offer(S, 'trade', ia ? a : b, `${ISLE.josa(ia ? A.name : B.name, '이', '가')} 장사 길을 열자고 해요.`); return; }
    if (r.state === 'trade' && r.like < -20) { setState(S, a, b, 'peace'); log(S, `${ISLE.josa(A.name, '과', '와')} ${B.name} 사이의 장사 길이 끊겼다. ${P.whyRel(S, a, b)[0].replace(/ [+−]\d+$/, '')} 때문이라 한다.`, 'break', [a, b], 0, []); }
    if (ia && r.like > -30 && r.like < 55 && (A.gold || 0) > 30 && R.chance(pr((B.food != null && B.food <= 0 || B.famine && y - B.famine < 3) ? .12 : .02, dt))) gift(S, a, b, R);
    if (r.like > 4 && A.era < 5 && R.chance(pr(.016, dt)) && y - (r.kin || -9999) > 30) { if (both) marry(S, a, b, R); else offer(S, 'marry', ia ? a : b, `${ISLE.josa(ia ? A.name : B.name, '이', '가')} 두 집안의 혼인을 청해요.`); }
    if (ia && near && r.like < 5 && y > r.truce && y - (B.freeY || -9999) > 60 && pa > pb * 3.2 && A.vassalOf < 0 && B.vassalOf < 0 && A.era < 6 && R.chance(pr(.0035 * F(S).temper, dt))) { if (ib) vassal(S, a, b, `세 배가 넘는 ${A.name} 군대 앞에서 싸움을 피하려고`, R); else offer(S, 'kneel', a, `${ISLE.josa(A.name, '이', '가')} 공물을 바치라고 해요. 거절하면 싸움이 날 수 있어요.`); }
    if (ia && R.chance(pr(.012, dt)) && r.like < 10) spyOn(S, a, b, R);
  }
  function betray(S, x, z, cause, R, led) {
    const X = nat(S, x), Z = nat(S, z), r = rel(S, x, z), e = S.ledger.find(q => q.id === led); setState(S, x, z, 'peace'); r.trust = 5; r.truce = -99999; for (const q of S.ledger) if (!q.done && q.k === '약속' && (q.by === x && q.to === z || q.by === z && q.to === x)) q.done = true; const rx = get(S, X.ruler); if (rx) hist(rx, S.year, `동맹 ${ISLE.josa(Z.name, '을', '를')} 배신했다`);
    P.remember(S, { by: x, to: z, k: '원한', t: `${ISLE.josa(rx ? rx.name : X.name, '이', '가')} 동맹의 맹세를 깨고 등을 친 일`, w: 9, person: X.ruler }); why(S, x, z, `${X.name}의 배신`, -30); for (const m of alive(S)) if (m.id !== x && m.id !== z) { const q = rel(S, m.id, x); q.trust = cl(q.trust - 12, 0, 100); }
    log(S, say(S, R, 'betray', ['{C}, {X이} 동맹 {Z}의 등을 쳤다. 낌새는 있었지만 아무도 믿지 않았다.', '{C}, {R이} 맹세의 잔을 깨뜨렸다. {X} 군대가 {Z} 국경을 넘는다.'], { C: cause, X: X.name, Z: Z.name, R: rx ? rx.name : X.name }), 'betray', [x, z], 2, [X.ruler, Z.ruler]); dip(S, 'betray', x, z, cause, led); declare(S, x, z, cause, R, { k: '배신', led: e });
  }
  function spyOn(S, a, b, R) { // 첩보 → 소문
    const A = nat(S, a), B = nat(S, b), r = rel(S, a, b), rb = get(S, B.ruler), caught = R.chance(.25); if (caught) { why(S, a, b, `${A.name} 첩자가 붙잡힘`, -10); log(S, say(S, R, 'spy', ['{B}의 곡물 창고에서 {A} 첩자가 붙잡혔다. 신발 속에서 성벽 그림이 나왔다.', '{B}의 잔치에서 악사 하나가 {A} 첩자로 드러났다.'], { A: A.name, B: B.name }), 'spy', [a, b], 0, []); return { caught };
    } let t = null; if (rb) { const g = S.nations.map(n => n.alive && n.id !== b ? recall(S, b, n.id, ['원한']) : null).filter(Boolean).sort((x, y) => y.w - x.w)[0]; t = R.pick([`${B.name}의 ${rb.name}, ${rb.weak}더라`, g ? `${ISLE.josa(B.name, '은', '는')} ${ISLE.josa(g.t, '을', '를')} 아직 벽에 적어 둔다더라` : `${B.name} 병사들은 새 신발을 못 받았다더라`, S.year - rb.born > 55 ? `${ISLE.josa(rb.name, '이', '가')} 요즘 지팡이 없이는 못 걷는다더라` : `${rb.name}의 소원은 이렇다더라. "${rb.wish}"`]); rumor(S, t, .75, [b]); } return { caught, t };
  }

  // ───── 전쟁 ─────
  const passable = t => t >= 2 && t !== 10;
  function route(S, c, d) { // 넓이 우선 길찾기 → [[x,y]...]
    const w = ISLE.W, h = ISLE.H, T = S.terrain; if (!T) return { path: line(c, d), sea: false };
    for (const sea of [false, true]) { const prev = new Int32Array(w * h).fill(-1), q = [c.y * w + c.x], g = d.y * w + d.x; prev[q[0]] = q[0]; for (let i = 0; i < q.length && prev[g] < 0; i++) { const v = q[i], x = v % w, y = (v / w) | 0; for (let k = 0; k < 8; k++) { const X = x + [1, -1, 0, 0, 1, 1, -1, -1][k], Y = y + [0, 0, 1, -1, 1, -1, 1, -1][k]; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const u = Y * w + X; if (prev[u] >= 0) continue; if (!sea && u !== g && (!passable(T[u]) || T[u] === 7)) continue; prev[u] = v; q.push(u); } } if (prev[g] >= 0) { const p = []; for (let v = g; ; v = prev[v]) { p.push([v % w, (v / w) | 0]); if (prev[v] === v) break; } p.reverse(); return { path: p, sea }; } } return null;
  }
  const line = (c, d) => { const n = Math.max(1, Math.round(Math.hypot(c.x - d.x, c.y - d.y))), p = []; for (let i = 0; i <= n; i++) p.push([Math.round(c.x + (d.x - c.x) * i / n), Math.round(c.y + (d.y - c.y) * i / n)]); return p; };
  function target(S, a, b, w) { const A = cities(S, a), B = cities(S, b); let best = null, v = 1e9; for (const c of B) { let d = 1e9, f = null; for (const m of A) { const q = Math.hypot(m.x - c.x, m.y - c.y); if (q < d) { d = q; f = m; } } const s = d - (c.origin === a ? 14 : 0) + (c.capital && B.length > 1 ? 14 : 0) + (c.wall || 0) * 3; if (f && s < v) { v = s; best = { c, f }; } } return best; }
  function heroes(S, n, R, k) { const N = nat(S, n), l = P.generals(S, n).filter(p => free(p) && !p.wounded && S.year - p.born >= 16 && S.year - p.born < 68), r = l.find(p => p.ruler); let g = l.filter(p => !p.ruler).sort((x, y) => y.level + y.fame * .3 - x.level - x.fame * .3).slice(0, k); if (r && N.era < 4 && (g.length < 3 || r.trait === '용감' || r.trait === '다혈질')) g = [r].concat(g).slice(0, k); if (!g.length && r) g = [r]; return g.map(p => p.id); }
  function season(y) { return ISLE.SEASON(Math.floor((y - Math.floor(y)) * 12) % 12); }
  function makeReq(S, w, at, df, c, R, y, open, x, yy) {
    const A = nat(S, at), D = nat(S, df), i = c ? c.y * ISLE.W + c.x : 0, T = S.terrain ? S.terrain[open && x != null ? yy * ISLE.W + x : i] : 3, se = season(y); let f; if (open) f = T === 4 ? 'forest' : T === 5 || T === 6 ? 'hill' : T === 2 ? 'coast' : T === 7 || se === 'winter' && R.chance(.4) ? 'snow' : A.era === 5 && D.era >= 4 ? 'trench' : 'plain'; else f = D.era >= 5 && A.era >= 5 && R.chance(.4) ? 'trench' : (c.wall || 0) > 0 && D.era < 5 ? 'castle' : (c.level || 1) >= 3 || D.era >= 4 ? 'town' : c.port ? 'coast' : 'plain';
    const last = !open && cities(S, df).length <= 1; return { id: ++F(S).rq || (F(S).rq = 1), att: at, def: df, city: open ? null : c.id, near: c ? c.id : -1, attHeroes: heroes(S, at, R, 4), defHeroes: heroes(S, df, R, last ? 5 : 4), attTroops: Math.max(10, Math.round((A.army || 30) * .6)), defTroops: Math.max(10, Math.round((D.army || 30) * (open ? .6 : .7))), field: f, season: se, eraA: A.era || 0, eraD: D.era || 0, reason: w.cause, last, war: w.id, y };
  }
  function calc(S, q) { const h = l => heroF(S, l.map(i => get(S, i)).filter(Boolean)), A = nat(S, q.att), D = nat(S, q.def), c = q.city != null ? S.cities.find(c => c.id === q.city) : null; const att = q.attTroops * EP[q.eraA] * h(q.attHeroes) * (.7 + (A.unity == null ? 60 : A.unity) / 300), def = q.defTroops * EP[q.eraD] * h(q.defHeroes) * (.7 + (D.unity == null ? 60 : D.unity) / 300) * (c ? 1.1 + (c.wall || 0) * .13 : 1) * ({ hill: 1.12, forest: 1.05, trench: 1.15 }[q.field] || 1); return { att: Math.round(att), def: Math.round(def), chance: cl(1 / (1 + Math.pow(def / Math.max(1, att), 1.9)), .04, .96) }; }
  P.preview = (q, S) => calc(S || ISLE.S, q);
  P.autoResolve = function (q, S) {
    S = S || ISLE.S; const R = hashR(S, 31, q.id, q.att, q.def), c = calc(S, q).chance, aw = R.chance(c), fate = {}, exp = {}, kills = {}, close = 1 - Math.abs(c - .5) * 2; const go = (l, win) => { for (const id of l) { const p = get(S, id); if (!p) continue; exp[id] = Math.round(R.range(30, 60) + (win ? 25 : 0)); kills[id] = R.chance(.6) ? 1 + R.int(win ? 3 : 2) : 0; const h = win ? .07 + close * .1 : .38 + close * .1; if (R.chance(h)) { const v = R(); fate[id] = win ? (v < .22 ? 'dead' : 'wound') : v < .25 ? 'dead' : v < .72 ? 'wound' : 'captive'; } } }; go(q.attHeroes, aw); go(q.defHeroes, !aw);
    const lw = R.range(.06, .16) + close * .08, ll = R.range(.22, .42); return { winner: aw ? q.att : q.def, fate, exp, kills, turns: 5 + R.int(6), fled: !aw && R.chance(.3), lossA: aw ? lw : ll, lossD: aw ? ll : lw };
  };
  function take_(S, c, n, how) { const o = c.nation; if (W().takeCity) { const z = W().takeCity(S, c.id, n, how); F(S).adjT = -99; if (z && z.ok === false) return false; } if (c.nation !== n) { c.nation = n; if (c.capital) c.capital = false; } const O = nat(S, o); if (O && O.capital === c.id) { const l = cities(S, o).sort((a, b) => b.pop - a.pop)[0]; if (l) { O.capital = l.id; l.capital = true; } } F(S).adjT = -99; }
  P.applyBattle = function (q, res, S) {
    S = S || ISLE.S; const R = hashR(S, 41, q.id, q.att), f = F(S), y = q.y && inGap(S) ? q.y : S.year; if (S.battles) S.battles = S.battles.filter(b => b.id !== q.id); const w = f.wars.find(x => x.id === q.war), A = nat(S, q.att), D = nat(S, q.def), aw = res.winner === q.att || res.winner === 'att', wn = aw ? q.att : q.def, ls = aw ? q.def : q.att, c = S.cities.find(x => x.id === (q.city != null ? q.city : q.near)), place = c ? c.name : D.name;
    A.army = Math.max(0, Math.round((A.army || 0) - q.attTroops * (res.lossA || 0))); D.army = Math.max(0, Math.round((D.army || 0) - q.defTroops * (res.lossD || 0))); const hw = (aw ? q.attHeroes : q.defHeroes).map(i => get(S, i)).filter(Boolean), dead = [], cap = []; let star = hw.slice().sort((a, b) => ((res.kills || {})[b.id] || 0) - ((res.kills || {})[a.id] || 0) || b.level - a.level)[0];
    for (const id of q.attHeroes.concat(q.defHeroes)) { const p = get(S, id); if (!p || p.died != null) continue; const side = q.attHeroes.includes(id) ? q.att : q.def, win = side === wn; gainExp(S, p, (res.exp || {})[id] || 20); p.kills += (res.kills || {})[id] || 0; p.fame += win ? 1.5 : .3; if (win && p === star) { p.fame += 1; hist(p, y, `${place} 싸움에서 앞장서 이겼다`); } nickname(S, p, R, y); let ft = (res.fate || {})[id]; if (ft === 'captive' && win) ft = 'wound'; if (ft === 'wound') p.wounded = y || .1; else if (ft === 'captive') { p.captiveOf = wn; p.capY = y; cap.push(p); hist(p, y, `${place}에서 붙잡혔다`); } else if (ft === 'dead') dead.push([p, side]); }
    for (let i = 1; i < hw.length; i++) if (R.chance(.12)) { pal(hw[0], hw[i]); }
    const s = aw ? 1 : -1, sgn = w ? (w.a === q.att ? s : -s) : 0; if (w) { w.n++; w.score += sgn * 12; if (sgn > 0) w.tb += 1.2; else w.ta += 1.2; w.ta += .5; w.tb += .5; w.next = S.year + .75; }
    const L = nat(S, ls); if (L.unity != null) L.unity = cl(L.unity - 3, 0, 100); if (L.happy != null) L.happy = cl(L.happy - 3, 0, 100); for (const N of [A, D]) N.weary = cl((N.weary || 0) + (N === L ? 7 : 4), 0, 100);
    const E = dead[0] ? ` ${dead[0][0].name} 쪽은 돌아오지 못했다.`.replace(' 쪽은', ISLE.josa(dead[0][0].name, '은', '는').slice(dead[0][0].name.length)) : cap[0] ? ` ${ISLE.josa(cap[0].name, '이', '가')} 붙잡혔다.` : ''; const d = { P: place, W: nat(S, wn).name, L: L.name, S: star ? star.name : '이름 없는 병사 하나', E };
    let took = false, bow = false; if (aw && q.city != null && c && c.nation === q.def) { took = true; const own = cities(S, q.def).length, prot = q.def === S.player && inGap(S) && own <= 1;
      if (own <= 1 && (prot || (isAI(S, q.att) && R.chance(D.era >= 5 ? .9 : .6)))) { bow = true; }
      else { if (w) { w.taken++; w.score += sgn * 16; } const ra = get(S, A.ruler), t = ra ? ra.trait : ''; if (R.chance(t === '다혈질' ? .4 : t === '다정' ? .02 : .12) && A.era < 6) { P.remember(S, { by: q.att, to: q.def, k: '원한', t: `${A.name} 군대가 ${ISLE.josa(c.name, '을', '를')} 불태운 일`, w: 8, person: A.ruler, y }); if (c.pop) c.pop *= .75; mark(S, 'burnt', c.x, c.y, `${A.name} 군대가 불태운 자리`, y); d.E += ` 병사들이 거리에 불을 놓았다.`; } else if (t === '다정' && R.chance(.5)) { P.remember(S, { by: q.att, to: q.def, k: '은혜', t: `${ISLE.josa(ra.name, '이', '가')} ${c.name} 백성에게 손대지 못하게 한 일`, w: 4, person: ra.id, y }); d.E += ` ${ISLE.josa(ra.name, '은', '는')} 백성에게 손대지 못하게 했다.`; } else P.remember(S, { by: q.att, to: q.def, k: '원한', t: `${ISLE.josa(A.name, '이', '가')} ${ISLE.josa(c.name, '을', '를')} 빼앗은 일`, w: 5, person: D.ruler, y }); if (take_(S, c, q.att, 'war') === false) took = false; }
    }
    log(S, say(S, R, took ? 'take' : aw ? 'win' : 'hold', took ? q.eraA >= 4 ? ['{W이} {P을} 차지했다. {S}의 부대가 가장 먼저 역에 닿았다.{E}', '{P} 시청에 {W} 깃발이 걸렸다. 거리는 하루 종일 조용했다.{E}', '긴 포격 끝에 {P이} {W}의 손에 넘어갔다.{E}'] : ['{W이} {P을} 차지했다. {S이} 가장 먼저 문을 넘었다.{E}', '{P}의 문이 열렸다. {W} 깃발이 {L} 깃발 자리에 걸렸다.{E}', '{P이} {W}의 손에 넘어갔다.{E}'] : aw ? ['{W이} {P} 앞에서 {L을} 꺾었다. {S}의 이름이 병사들 입에 오른다.{E}', '{P} 들판에서 {W이} 이겼다.{E}'] : ['{W이} {P을} 지켜냈다. {S이} 끝까지 자리를 떠나지 않았다.{E}', '{L} 군대가 {P}에서 물러났다.{E}', '{P}의 싸움은 {W}의 승리로 끝났다.{E}'], d), 'battle', [q.att, q.def], took || dead.length ? 1 : 0, star ? [star.id].concat(dead.map(x => x[0].id), cap.map(x => x.id)) : [], y); mark(S, 'battle', c ? c.x : 0, c ? c.y : 0, `${place} 싸움터. ${ISLE.josa(d.W, '이', '가')} 이겼다`, y);
    for (const [p, side] of dead) { const o = side === q.att ? q.def : q.att, N = nat(S, side), O = side === ls ? star : (side === q.att ? q.defHeroes : q.attHeroes).map(i => get(S, i)).find(Boolean); if (O) { for (const k of S.people) if (k.died == null && childOf(S, k, p)) { foe(k, O); hist(k, y, `${place}에서 부모를 잃고 ${O.name}의 이름을 새겼다`); } } if (p.ruler || p.house === N.house || p.fame > 9) P.remember(S, { by: o, to: side, k: '원한', t: `${place} 싸움에서 ${P.title(S, p)} ${ISLE.josa(p.name, '이', '가')} 쓰러진 일`, w: p.ruler ? 9 : 6, person: p.id, y }); P.kill(S, p, `${place} 싸움에서`, R, y); }
    if (bow) { if (w) end(S, w, R, y); vassal(S, q.att, q.def, `마지막 도시 ${ISLE.josa(c.name, '이', '가')} 무너진 끝에`, R, y); }
    if (took && !cities(S, q.def).length && D.alive !== false) fall(S, q.def, q.att, R, y); else if (took && D.alive === false && !D.fallBy) fall(S, q.def, q.att, R, y);
    for (const a of S.armies) if (a.war === q.war && (a.nation === q.att || a.nation === q.def) && a.state !== 'return') { a.state = 'return'; const h = a.home && S.cities.find(x => x.id === a.home) , rt = h ? line({ x: Math.round(a.x), y: Math.round(a.y) }, h) : []; a.path = rt; a.i = 0; } ISLE.emit('battle-done', { req: q, res, took }); return { took, dead: dead.map(x => x[0].id), captive: cap.map(p => p.id) };
  };
  function mark(S, kind, x, y, t, y0) { if (W().addMark) W().addMark(S, kind, x, y, t); }
  function end(S, w, R, y) { const f = F(S); f.wars = f.wars.filter(x => x !== w); S.armies = S.armies.filter(a => a.war !== w.id); const r = setState(S, w.a, w.b, 'peace'); r.truce = (y || S.year) + 10 + R.int(12); f.tired = f.tired || {}; const len = S.year - w.y0; f.tired[w.a] = f.tired[w.b] = S.year + 4 + Math.min(12, len * 2 + w.n * 2); f.offers = f.offers.filter(o => !(o.k === 'peace' && (o.from === w.a || o.from === w.b))); for (const p of S.people) if (p.died == null && (p.captiveOf === w.a && p.nation === w.b || p.captiveOf === w.b && p.nation === w.a) && (p.ruler || R.chance(.5))) { p.captiveOf = -1; hist(p, S.year, '화해 뒤 풀려나 집으로 돌아왔다'); } }
  function peace(S, w, R, y, forced) {
    const A = nat(S, w.a), B = nat(S, w.b), win = w.score > 14 ? w.a : w.score < -14 ? w.b : -1, y1 = y == null ? S.year : y; end(S, w, R, y1); const len = Math.max(1, Math.round(y1 - w.y0));
    if (win >= 0) { const l = win === w.a ? w.b : w.a, X = nat(S, win), Z = nat(S, l), e0 = win === w.a && w.led && S.ledger.find(e => e.id === w.led && e.k === '원한'); if (e0) { e0.w *= .35; if (e0.w < 2.5) { e0.done = true; e0.paid = y1; } } if (cities(S, l).length <= 2 && power(S, win) > power(S, l) * 2.5 && X.era < 5 && R.chance(.35) && Z.vassalOf < 0 && X.vassalOf < 0) return vassal(S, win, l, `${len}년 싸움에 지쳐`, R, y1); const g = Math.max(0, Z.gold || 0) * .2; Z.gold = (Z.gold || 0) - g; X.gold = (X.gold || 0) + g; P.remember(S, { by: win, to: l, k: '원한', t: `${ISLE.josa(X.name, '이', '가')} 진 ${Z.name}에 큰 배상을 물린 일`, w: 4, person: Z.ruler, y: y1 }); log(S, say(S, R, 'peaceW', ['{Y}년 만에 싸움이 멎었다. {Z이} {X}에 배상을 치르기로 했다.', '{Z이} 화해를 청했다. {X은} 땅과 금을 챙기고 칼을 거두었다.', '{Q}의 사절이 흰 천을 들고 {X로} 갔다. {Y}년 싸움이 끝났다.'], { Y: len, X: X.name, Z: Z.name, Q: (get(S, Z.ruler) || {}).name || Z.name }), 'peace', [w.a, w.b], 1, [A.ruler, B.ruler], y1); }
    else log(S, say(S, R, 'peace0', ['{A과} {B이} 지쳐서 칼을 내려놓았다. {Y}년 동안 얻은 것은 없었다.', '이긴 쪽 없이 {A과} {B}의 싸움이 끝났다. 들판에는 무덤만 늘었다.', '씨 뿌릴 사람이 모자라자 {A과} {B이} 화해했다.'], { A: A.name, B: B.name, Y: len }), 'peace', [w.a, w.b], 1, [A.ruler, B.ruler], y1); dip(S, 'peace', w.a, w.b, '지쳐서');
  }
  function sideOf(S, w, R) { const q = power(S, w.a) / (power(S, w.a) + power(S, w.b)); return R.chance(cl(q + (w.n === 0 ? .4 : 0), .12, .95)) ? [w.a, w.b] : [w.b, w.a]; }
  const lim = (S, w) => w.a === S.player && !inGap(S) ? 99 : { 원한: 3, 견제: 3 }[w.k] || 2;
  function wars(S, dt, R) {
    const f = F(S); if (inGap(S) || dt > 1) { // 세월: 전쟁을 한 번에 풂
      S.armies = []; for (const w of f.wars.slice()) { let y = Math.max(w.y0, S.year - dt * R.range(.3, .95)), k = 1 + R.int(3) + (R.chance(.2) ? 2 : 0); while (k-- > 0 && f.wars.includes(w)) { const [at, df] = sideOf(S, w, R), t = target(S, at, df, w); if (!t || w.taken >= lim(S, w)) break; y = Math.min(S.year, y + R.range(.3, 1.1)); const q = makeReq(S, w, at, df, t.c, R, y, w.n === 0 && R.chance(.4), t.f.x, t.f.y); if (!q.attHeroes.length) break; P.applyBattle(q, P.autoResolve(q, S), S); if (!nat(S, w.a).alive || !nat(S, w.b).alive) break; } if (f.wars.includes(w)) peace(S, w, R, y); } return;
    }
    for (const w of f.wars.slice()) {
      if (!f.wars.includes(w)) continue; const A = nat(S, w.a), B = nat(S, w.b); if (!A.alive || !B.alive) { end(S, w, R); continue; } const len = S.year - w.y0; w.ta += dt * .55; w.tb += dt * .55; for (const N of [A, B]) if (len > 3 && N.happy != null) N.happy = cl(N.happy - dt * 1.2, 0, 100);
      const ar = S.armies.filter(a => a.war === w.id && a.state !== 'return'), busy = ar.length || S.battles.some(b => b.war === w.id); if (busy) continue; const me = w.a === S.player || w.b === S.player, en = w.a === S.player ? w.b : w.a, ps = cl((w.ta + w.tb - 3.2) * .1, 0, .7) + (w.taken >= lim(S, w) ? .8 : 0) + (Math.abs(w.score) > 40 ? .3 : 0) + (w.stall > 2 ? .6 : 0);
      if (R.chance(pr(Math.min(.95, ps), dt))) { if (!me) { peace(S, w, R); continue; } if (len > 7 || w.stall > 4) { peace(S, w, R); continue; } offer(S, 'peace', en, `${ISLE.josa(nat(S, en).name, '이', '가')} 이제 그만 싸우자고 해요.`); }
      if (S.year < w.next) continue; const [at, df] = sideOf(S, w, R); if (w.taken >= lim(S, w) && !me) { w.next = S.year + 1; continue; } const t = target(S, at, df, w), N = nat(S, at), hs = t ? heroes(S, at, R, 4) : []; if (!t || !hs.length || (N.army || 0) < 8) { w.stall++; w.next = S.year + 1; continue; }
      const rt = route(S, t.f, t.c); if (!rt || (rt.sea && N.era < 1)) { w.stall++; w.next = S.year + 1; continue; } S.armies.push({ id: f.aid = (f.aid || 0) + 1, nation: at, heroes: hs, troops: Math.round((N.army || 0) * .6), x: t.f.x, y: t.f.y, path: rt.path, i: 0, target: t.c.id, sea: rt.sea, state: 'march', war: w.id, enemy: df, home: t.f.id, wait: 0 });
      if (w.n || at === S.player || df === S.player) log(S, say(S, R, 'march', ['{H이} 이끄는 {A} 군대가 {C로} 떠났다.', '{A} 병사들이 {C로} 가는 길에 올랐다. 앞줄에 {H이} 섰다.'], { A: N.name, C: t.c.name, H: get(S, hs[0]).name }), 'march', [at, df], df === S.player ? 1 : 0, hs.slice(0, 1));
    }
    for (const a of S.armies.slice()) {
      const N = nat(S, a.nation), sp = [6, 7, 8, 9, 14, 20, 28][N.era || 0] * (dt / .25); if (a.state === 'siege') { a.wait += dt; if (a.wait >= .5) clash(S, a, R); continue; } a.i = Math.min(a.path.length - 1, a.i + sp); const p = a.path[Math.max(0, Math.floor(a.i))]; if (p) { a.x = p[0]; a.y = p[1]; }
      if (a.i >= a.path.length - 1) { if (a.state === 'return') { S.armies = S.armies.filter(x => x !== a); continue; } const c = S.cities.find(c => c.id === a.target); if (!c || c.nation !== a.enemy || c.ruined) { a.state = 'return'; a.path = a.path.slice().reverse(); a.i = 0; continue; } a.state = 'siege'; a.wait = 0; }
    }
  }
  function clash(S, a, R) {
    const w = F(S).wars.find(x => x.id === a.war), c = S.cities.find(c => c.id === a.target); if (!w || !c || c.nation !== a.enemy) { S.armies = S.armies.filter(x => x !== a); return; } if (S.battles.some(b => b.war === w.id)) return; const D = nat(S, a.enemy), open = w.n === 0 && power(S, a.enemy) > power(S, a.nation) * .8 && R.chance(.5), pt = a.path[Math.max(0, a.path.length - 4)], q = makeReq(S, w, a.nation, a.enemy, c, R, S.year, open, pt[0], pt[1]); q.attHeroes = a.heroes.filter(i => { const p = get(S, i); return p && free(p) && p.nation === a.nation; }); q.attTroops = Math.max(10, a.troops); q.army = a.id; if (!q.attHeroes.length) q.attHeroes = heroes(S, a.nation, R, 3);
    if ((a.nation === S.player || a.enemy === S.player) && !inGap(S)) { S.battles.push(q); ISLE.emit('battle', q); } else P.applyBattle(q, P.autoResolve(q, S), S);
  }
  P.settle = (S, R) => { P.settleWars(S, -1, R); S.armies = []; };

  // ───── 플레이어 명령 ─────
  P.order = function (S, kind, x) {
    if (typeof S === 'string') { x = kind; kind = S; S = ISLE.S; } const me = S.player, no = t => ({ ok: false, msg: t }), yes = t => ({ ok: true, msg: t }); if (me < 0) return no('지금은 구경 중이에요.'); if (x && typeof x === 'object') x = x.id != null ? x.id : x.to; const M = nat(S, me), T = nat(S, x); if (['release', 'kill', 'hire', 'ransom'].includes(kind)) return P.captive(S, x, kind); if (!T || !T.alive || x === me) return no('그 나라에는 할 수 없어요.');
    const f = F(S), R = hashR(S, 61, S.tick, x, kind.length * 7 + kind.charCodeAt(0)), r = rel(S, me, x), j = T.name, k = 'cd_' + kind + x; f.cd = f.cd || {}; const wait = (y) => { if (f.cd[k] > S.year) return true; f.cd[k] = S.year + y; return false; }, bad = P.whyRel(S, me, x).find(t => /−/.test(t)), b0 = bad ? bad.replace(/ −\d+$/, '') : '아직 서로 잘 몰라서';
    if (kind === 'war') { if (r.state === 'war') return no('이미 싸우고 있어요.'); if (S.year < r.truce) return no(`${ISLE.yearText(r.truce)}까지 싸우지 않기로 약속했어요.`); if (!touch(S, me, x)) return no('너무 멀어서 군대가 갈 수 없어요.'); const m = motive(S, me, x), c = m ? m.t : `${(get(S, M.ruler) || M).name}의 결심으로`; if (r.state === 'ally') { betray(S, me, x, c, R, m && m.led ? m.led.id : 0); return yes(`동맹 ${ISLE.josa(j, '을', '를')} 배신했어요. 모두가 기억할 거예요.`); } declare(S, me, x, c, R, m || {}); return yes(`${j}에 전쟁을 걸었어요.`); }
    if (kind === 'peace') { const w = f.wars.find(w => w.a === me && w.b === x || w.b === me && w.a === x); if (!w) return no('싸우고 있지 않아요.'); if (S.battles.some(b => b.war === w.id)) return no('눈앞의 싸움부터 끝내야 해요.'); if (f.offers.some(o => o.k === 'peace' && o.from === x)) { peace(S, w, R); return yes('화해했어요.'); } if (wait(.75)) return no('사절이 아직 돌아오지 않았어요.'); const s = w.a === me ? w.score : -w.score, ti = w.a === me ? w.tb : w.ta; if (R.chance(cl(.12 + s / 60 + ti * .09, .04, .95))) { peace(S, w, R); return yes(`${ISLE.josa(j, '이', '가')} 화해를 받아들였어요.`); } return no(s < 0 ? `${ISLE.josa(j, '은', '는')} 이기고 있어서 멈출 마음이 없어요.` : `${ISLE.josa(j, '은', '는')} 아직 버틸 수 있다고 해요. 조금 뒤 다시 보내요.`); }
    if (r.state === 'war') return no('싸우는 동안에는 할 수 없어요.');
    if (kind === 'ally') { if (r.state === 'ally') return no('이미 동맹이에요.'); if (wait(5)) return no('같은 부탁은 다섯 해 뒤에 다시 해요.'); const w = allyWhy(S, me, x); if (r.like + (w ? w.v * 14 : 0) + (r.trust - 50) * .4 > 24) { ally(S, me, x, w ? w.t : '서로 등을 지켜 주려고', R, w && w.led); return yes(`${ISLE.josa(j, '과', '와')} 동맹이 되었어요.`); } return no(`${ISLE.josa(j, '이', '가')} 거절했어요. 까닭은 "${b0}". 선물이나 혼인으로 먼저 가까워져요.`); }
    if (kind === 'break') { if (r.state === 'ally') { setState(S, me, x, 'peace'); r.trust = cl(r.trust - 20, 0, 100); why(S, me, x, `${ISLE.josa(M.name, '이', '가')} 동맹을 끊음`, -14); for (const q of S.ledger) if (q.k === '약속' && (q.by === me && q.to === x || q.by === x && q.to === me)) q.done = true; const c = `${(get(S, M.ruler) || M).name}의 뜻으로`; log(S, `${c}, ${ISLE.josa(M.name, '이', '가')} ${ISLE.josa(j, '과', '와')}의 동맹을 끊었다.`, 'break', [me, x], 1, [M.ruler]); dip(S, 'break', me, x, c); return yes('동맹을 끊었어요.'); } if (r.state === 'trade') { setState(S, me, x, 'peace'); why(S, me, x, '장사 길을 막음', -7); return yes('장사를 끊었어요.'); } return no('끊을 약속이 없어요.'); }
    if (kind === 'trade') { if (r.state !== 'peace') return no('이미 오가고 있어요.'); if (wait(3)) return no('조금 뒤에 다시 물어봐요.'); if (r.like > -6) { setState(S, me, x, 'trade'); return yes(`${ISLE.josa(j, '과', '와')} 장사 길을 열었어요.`); } return no(`${ISLE.josa(j, '이', '가')} 거절했어요. 까닭은 "${b0}".`); }
    if (kind === 'vassal') { if (T.vassalOf === me) return no('이미 우리 속국이에요.'); if (wait(5)) return no('다섯 해 뒤에 다시 말해요.'); const q = power(S, me) / power(S, x); if (q > 2.6 && R.chance(cl((q - 2) * .35, .1, .9)) && T.vassalOf < 0) { vassal(S, me, x, `${M.name} 군대를 이길 수 없다고 여겨`, R); return yes(`${ISLE.josa(j, '이', '가')} 속국이 되었어요. 원한도 남았어요.`); } why(S, me, x, '무릎 꿇으라는 말을 들음', -14); return no(`${ISLE.josa(j, '이', '가')} 화를 내며 사절을 돌려보냈어요.`); }
    if (kind === 'free') { if (T.vassalOf === me) { freeV(S, x, `${(get(S, M.ruler) || M).name}의 결정으로`, R); P.remember(S, { by: me, to: x, k: '은혜', t: `${ISLE.josa(M.name, '이', '가')} 스스로 사슬을 풀어 준 일`, w: 8, person: M.ruler }); return yes(`${ISLE.josa(j, '을', '를')} 풀어 주었어요. 오래 고마워할 거예요.`); } if (M.vassalOf === x) { const q = power(S, me) / power(S, x); if (q > 1.2) { freeV(S, me, `더는 고개 숙이지 않겠다는 뜻으로`, R); return yes('싸우지 않고 홀로 섰어요!'); } r.truce = -99999; declare(S, me, x, `${j}에 바치던 공물을 끊고 홀로 서려고`, R, { k: '독립' }); return yes('독립을 외쳤어요. 싸움이 시작돼요.'); } return no('속국 사이가 아니에요.'); }
    if (kind === 'gift') { if ((M.gold || 0) < 10) return no('보낼 돈이 모자라요.'); if (wait(2)) return no('선물은 두 해에 한 번만 보내요.'); gift(S, me, x, R, true); return yes(`${j}에 선물을 보냈어요.`); }
    if (kind === 'marry') { if (wait(5)) return no('같은 부탁은 다섯 해 뒤에 다시 해요.'); if (r.like < -5) return no(`${ISLE.josa(j, '이', '가')} 거절했어요. 까닭은 "${b0}".`); return marry(S, me, x, R) ? yes(`${ISLE.josa(j, '과', '와')} 사돈이 되었어요.`) : no('지금은 짝이 맞는 젊은이가 없어요.'); }
    if (kind === 'spy') { if (wait(1.5)) return no('보낸 사람이 아직 돌아오지 않았어요.'); if (r.omen && r.omen.by === x && R.chance(.75)) { const t = `${ISLE.josa(j, '이', '가')} 우리를 배신하려 해요. 들은 까닭은 이래요. "${r.omen.why}."`; rumor(S, t, 1, [x]); return yes(t); } const z = spyOn(S, me, x, R); return z.caught ? no('우리 사람이 붙잡혔어요. 사이가 나빠졌어요.') : yes(z.t || '별다른 소식은 없었어요.'); }
    return no('모르는 명령이에요.');
  };
  P.answer = function (S, id, ok) {
    const f = F(S), o = f.offers.find(o => o.id === id); if (!o) return { ok: false, msg: '이미 지나간 이야기예요.' }; f.offers = f.offers.filter(q => q !== o); const me = S.player, x = o.from, X = nat(S, x), R = hashR(S, 71, S.tick, id), r = rel(S, me, x); if (!X || !X.alive) return { ok: false, msg: '그 나라는 이제 없어요.' };
    if (ok) { if (o.k === 'peace') { const w = f.wars.find(w => w.a === me && w.b === x || w.b === me && w.a === x); if (w) peace(S, w, R); return { ok: true, msg: '싸움이 끝났어요.' }; } if (r.state === 'war') return { ok: false, msg: '지금은 싸우는 중이에요.' }; if (o.k === 'ally') { const w = allyWhy(S, me, x); ally(S, x, me, w ? w.t : `${ISLE.josa(X.name, '이', '가')} 먼저 손을 내밀어`, R, w && w.led); return { ok: true, msg: `${ISLE.josa(X.name, '과', '와')} 동맹이 되었어요.` }; } if (o.k === 'trade') { setState(S, me, x, 'trade'); return { ok: true, msg: '장사 길이 열렸어요.' }; } if (o.k === 'marry') return marry(S, x, me, R) ? { ok: true, msg: '두 집안이 사돈이 되었어요.' } : { ok: false, msg: '짝이 맞는 젊은이가 없어 미뤄졌어요.' }; if (o.k === 'kneel') { vassal(S, x, me, `${X.name} 군대와의 싸움을 피하려고`, R); return { ok: true, msg: '공물을 바치기로 했어요. 때를 기다려요.' }; } if (o.k === 'call') { if (!nat(S, o.x).alive || rel(S, me, o.x).state === 'war') return { ok: true, msg: '이미 함께하고 있어요.' }; const pm = recall(S, x, me, ['약속']); P.remember(S, { by: me, to: x, k: '은혜', t: `${ISLE.josa(nat(S, me).name, '이', '가')} 전쟁에 함께 나서 준 일`, w: 6, person: nat(S, me).ruler }); why(S, me, x, '약속대로 달려와 줌', 20); declare(S, me, o.x, `동맹 ${X.name}에 한 맹세를 지키려고`, R, { main: 1, k: '약속', led: pm }); return { ok: true, msg: '함께 싸우기로 했어요.' }; } }
    else { if (o.k === 'call') { setState(S, me, x, 'peace'); r.trust = cl(r.trust - 30, 0, 100); P.remember(S, { by: me, to: x, k: '원한', t: `${ISLE.josa(nat(S, me).name, '이', '가')} 도와 달라는 말을 모른 척한 일`, w: 5, person: nat(S, me).ruler }); const c = '남의 전쟁에 끼지 않으려고'; log(S, `${c}, ${ISLE.josa(nat(S, me).name, '은', '는')} 동맹 ${X.name}의 부름을 거절했다. 동맹이 깨졌다.`, 'betray', [me, x], 1, []); dip(S, 'betray', me, x, c); return { ok: true, msg: `${ISLE.josa(X.name, '이', '가')} 크게 실망했어요. 동맹이 깨졌어요.` }; } why(S, me, x, o.k === 'kneel' ? '공물 요구를 거절함' : '내민 손을 거절함', o.k === 'kneel' ? -14 : -4); return { ok: true, msg: '정중히 거절했어요.' }; } return { ok: true, msg: '' };
  };

  // ───── 한 tick ─────
  function tick(S, dt, R) {
    const f = F(S), gap = inGap(S), y = S.year; scan(S); for (const n of S.nations) if (n.alive && (!n.ruler || !get(S, n.ruler))) fillNation(S, n.id, R);
    if (gap && !f.wasGap) P.settle(S, R); f.wasGap = gap; f.offers = f.offers.filter(o => { if (o.until > y && nat(S, o.from).alive) return true; if (o.k === 'call' && S.player >= 0 && !gap && nat(S, o.from).alive) P.answer(S, o.id, false); return false; }).filter(o => f.offers.includes(o));
    lives(S, dt, R);
    const ly = dt >= 1 ? dt : 1, d1 = Math.pow(.9945, ly), d2 = Math.pow(.9925, ly), d3 = Math.pow(.985, ly); if (dt >= 1 || S.tick % 4 === 0) for (const e of S.ledger) if (!e.done) { e.w *= e.k === '원한' ? d1 : e.k === '은혜' ? d2 : d3; if (e.w < 1.2) e.done = true; if (e.known.length < S.nations.length && R.chance(pr(.05, ly))) { const n = R.pick(S.nations).id; if (!e.known.includes(n)) e.known.push(n); } }
    const L = alive(S); let i = 0; for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++, i++) { if (!gap && dt < 1 && (i & 3) !== (S.tick & 3)) continue; if (L[a].alive && L[b].alive) pair(S, L[a], L[b], gap || dt >= 1 ? dt : 1, R); }
    wars(S, dt, R); for (const n of L) if (n.era >= 4 && !n.turned) { n.turned = 1; houseTurn(S, n, R); }
    if (dt > 1 && S.log && S.log.length > 1) { const k = Math.max(0, S.log.length - 50), z = S.log.slice(k).map((e, i) => [e, i]).sort((a, b) => a[0].y - b[0].y || a[1] - b[1]); for (let i = 0; i < z.length; i++) S.log[k + i] = z[i][0]; }
    for (const N of S.nations) if (N.alive === false && N.fellY == null) { N.fellY = N.died == null ? y : N.died; if (N.fallBy == null) { const c = S.cities.find(c => c.origin === N.id && c.nation >= 0 && c.nation !== N.id); if (c) fall(S, N.id, c.nation, R); } } else if (N.alive && N.fellY != null) { delete N.fellY; delete N.fallBy; }
  }
  ISLE.addSys({ name: 'people', order: 30, init, tick });
})(typeof window !== 'undefined' ? window : globalThis);
