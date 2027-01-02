// 공용 바탕: 난수, 이벤트, 상수. 모든 모듈은 window.ISLE 아래에 붙는다. (node에서도 돌아감)
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {};
  ISLE.rng = function (seed) { // 결정적 난수
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    f.int = n => Math.floor(f() * n); f.pick = l => l[Math.floor(f() * l.length)]; f.range = (x, y) => x + f() * (y - x); f.chance = p => f() < p;
    f.state = () => a; f.setState = v => { a = v | 0; };
    return f;
  };
  const H = {};
  ISLE.on = (e, fn) => { (H[e] = H[e] || []).push(fn); };
  ISLE.emit = (e, d) => { (H[e] || []).forEach(fn => { try { fn(d); } catch (x) { console.error(e, x); } }); };
  ISLE.W = 96; ISLE.H = 112;             // 섬 지도 칸 수
  // 땅 종류
  ISLE.T = { DEEP: 0, SEA: 1, SAND: 2, GRASS: 3, FOREST: 4, HILL: 5, MOUNT: 6, SNOW: 7, SWAMP: 8, FARM: 9, ICE: 10 };
  // 나라 색 (main 본색, dark 그림자, light 밝은색)
  ISLE.COLORS = [
    { main: '#c8403a', dark: '#7d1f25', light: '#f08a6c' }, { main: '#2f74c0', dark: '#173f78', light: '#7db8ee' },
    { main: '#d79a22', dark: '#87560f', light: '#f7d469' }, { main: '#4a4f66', dark: '#242838', light: '#8d95b3' },
    { main: '#8a50b8', dark: '#4e2873', light: '#c596e6' }, { main: '#1d9680', dark: '#0c5449', light: '#6cd3ba' },
    { main: '#cf6496', dark: '#852f5a', light: '#f4a9c8' }, { main: '#7a8a26', dark: '#454f10', light: '#bccb62' }];
  // 시대 7개. 나라마다 따로 가짐(nation.era 0~6)
  ISLE.ERAS = ['원시', '고대', '중세', '화약', '산업', '세계대전기', '현대'];
  // 병과 6개(역할은 같고 이름·모습은 시대마다 다름). 마법 없음.
  ISLE.CLS = {
    melee: { icon: 'melee', names: ['곤봉꾼', '검병', '기사', '총검병', '소총병', '돌격병', '보병'] },
    guard: { icon: 'guard', names: ['창잡이', '방패창병', '장창병', '척탄병', '방어병', '기관총병', '기계화보병'] },
    range: { icon: 'range', names: ['활잡이', '궁수', '석궁병', '화승총병', '저격병', '저격수', '특등사수'] },
    fast: { icon: 'fast', names: ['몰이꾼', '기병', '중기병', '용기병', '기병대', '기동병', '장갑차'] },
    siege: { icon: 'siege', names: ['불지기', '투석병', '투석기', '대포', '야포', '전차', '자주포'] },
    medic: { icon: 'medic', names: ['약초꾼', '의원', '수도의원', '군의', '간호대', '위생병', '의무병'] }
  };
  ISLE.clsName = (c, era) => ISLE.CLS[c].names[era];
  // 사람에게 쓰는 직업 이름: 병과 이름 가운데 '대포', '장갑차'처럼 물건 이름인 것만 사람 이름으로 바꿈
  const JOB = { 투석기: '투석병', 대포: '포병', 야포: '포병', 자주포: '포병', 전차: '전차병', 장갑차: '장갑차병', 간호대: '간호사' };
  ISLE.jobName = (c, era) => { const t = ISLE.CLS[c] ? ISLE.clsName(c, era) : '백성'; return JOB[t] || t; };
  ISLE.KID = 15; // 이 나이 아래는 아이
  ISLE.job = (S, p) => { // 괄호에 적는 자리: 왕·장수·왕자처럼 자리가 있으면 그것, 없으면 직업, 어린아이는 '아이'
    const n = S.nations.find(x => x.id === p.nation), a = (p.died != null ? p.died : S.year) - p.born; let t = ''; try { t = ISLE.People.title(S, p); } catch (e) { }
    if (p.reign != null && !p.general && n && n.ruler !== p.id && !/족장|왕$|대공|황제|으뜸 대표|대통령|총리|최고 장군|지도자/.test(t)) return '옛 ' + ISLE.People.rulerWord(n, p.sex); // 자리에서 물러난 왕
    if (a < ISLE.KID && p.reign == null && !/왕자|공주/.test(t) && !(n && n.ruler === p.id)) return '아이';
    if (/^(왕자|공주)$/.test(t) && a >= 40 && p.parent !== (n && n.ruler) && p.par2 !== (n && n.ruler)) return '왕족'; // 나이 든 친척을 왕자·공주라 부르면 어색함
    return t && t !== '집안사람' && t !== '젊은이' ? t : ISLE.jobName(p.cls, n ? n.era : 0);
  };
  ISLE.ageJob = (S, p) => `${Math.max(0, Math.floor((p.died != null ? p.died : S.year) - p.born))}살 (${ISLE.job(S, p)})`; // 사람 옆에는 어디서나 이 꼴: 46살 (장수)
  // 시계(회의 결정 22:08): 왕이 사는 동안은 언제나 1년=20초(1배), tick 하나=한 계절=0.25년.
  // 왕이 죽으면 '세월' 장면(S.clock.mode==='gap')으로 몇 대를 훌쩍 건너뜀: 그동안 tick 하나 = S.clock.dt 년
  ISLE.dt = S => S.clock && S.clock.mode === 'gap' ? S.clock.dt : .25;
  ISLE.gapYears = y => y < -2250 ? 700 : y < 250 ? 355 : y < 1300 ? 122 : y < 1500 ? 75 : y < 1780 ? 40 : 0; // 평균, 실제는 0.6~1.4배. 1780년 뒤는 건너뛰지 않음(시대마다 살아 보는 햇수가 비슷하게)
  // 빠르기(1배속 초). 한 철: 원시 3초, 고대~화약 4초, 산업부터 3초(전에는 모두 5초). 카드: 무엇이든 물은 지 near 초 안에는 안 내고, lull~lull+more 초 동안 아무것도 안 물었으면 꼭 냄. 재기 test/pace_test.js
  ISLE.PACE = { old: 0, season: [3, 4, 4, 4, 3, 3, 3], near: 14, lull: 22, more: 6 }; ISLE.seasonSec = S => { const n = S && S.nations[S.player]; return ISLE.PACE.old || !n ? 5 : ISLE.PACE.season[n.era || 0]; }; ISLE.secY = (S, sec) => sec / (4 * ISLE.seasonSec(S)); // 초 → 해
  ISLE.yearText = y => y < 0 ? '기원전 ' + Math.ceil(-y) + '년' : Math.max(1, Math.floor(y)) + '년';
  ISLE.START = -4000; ISLE.END = 2030;
  // 규칙 모듈 등록: {name, order, init(S,R), tick(S,dt,R)} — order 작은 것부터
  ISLE.sys = []; ISLE.addSys = m => { ISLE.sys.push(m); ISLE.sys.sort((a, b) => a.order - b.order); };
  ISLE.SEASON = m => m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; // month 0~11
  // 조사 붙이기: josa('붉은바위','이','가') → '붉은바위가'
  ISLE.josa = (w, a, b) => { w = String(w); const c = w.charCodeAt(w.length - 1), k = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : c > 47 && c < 58 ? [21, 8, 0, 16, 0, 0, 1, 8, 8, 0][c - 48] : 0; return w + (k && !(k === 8 && a === '으로') ? a : b); }; // ㄹ 받침 뒤에는 '로'(전쟁 마을로). 숫자도 읽는 소리대로(3으로, 2로)
})(typeof window !== 'undefined' ? window : globalThis);
