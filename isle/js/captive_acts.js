/* ISLE.CaptiveActs — 포로에게 할 수 있는 일(captive.js 의 열둘에 더하는 것). 자료와 셈. 보여 주는 수와 바뀌는 수가 같은 곳(amt)에서 나옴
 * 하나: k 열쇠, t 이름, i 그림, g 갈래(say 말·deal 거래·work 일·hold 벌과 가두기·home 보내기), if(c) 나올 때, once 한 번만, yr 걸리는 해
 *   p(c) 될 확률(없으면 꼭), e 되면, f 안 되면, c 드는 값(되든 안 되든), r 길에 적을 말(되면/안 되면)
 * 바뀌는 것: happy unity drill 점수 · gold(한 해 벌이의 몇 배) food army know culture(몫) · like 그 나라 사이 all 다른 나라 사이 · trust 마음 · info [몇 가지, 참일 확률] · out 'home'|'join' · 그 밖은 SP 에 */
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}; if (ISLE.CAPTIVE === 0) return; const cl = (v, a, b) => v < a ? a : v > b ? b : v, T = o => c => o[c.p.trait] != null ? o[c.p.trait] : o.x;
  const L = [
    // 말
    { k: 'meal', t: '함께 밥 먹기', i: 'food', g: 'say', if: c => c.trust < 80, c: { food: -.5 }, e: { trust: 25 }, r: '같이 밥을 먹었어요' },
    { k: 'oldwar', y: { drill: '배워서' }, t: '옛 싸움 얘기 듣기', i: 'melee', g: 'say', once: 1, if: c => c.p.level >= 5, e: { trust: 10, drill: 3 }, r: '싸우는 법을 배웠어요' },
    { k: 'family', t: '집안 얘기 묻기', i: 'heart', g: 'say', once: 1, if: c => c.kin || c.p.trait === '다정' || c.trust >= 30, p: T({ 다정: .8, 침착: .5, x: .6 }), e: { trust: 15, like: 3 }, f: { trust: -5 }, r: ['집안 얘기를 해 줬어요', '입을 다물었어요'] },
    { k: 'chess', t: '장기 내기', i: 'star', g: 'say', if: c => c.era >= 1 && c.left && (c.p.trait === '침착' || c.p.trait === '야망' || c.p.trait === '용감'), p: () => .5, e: { info: [1, 1] }, f: { gold: -.06 }, r: ['이겨서 하나 들었어요', '져서 돈을 잃었어요'] },
    { k: 'mapdraw', t: '지도 그려 달라기', i: 'flag', g: 'say', if: c => c.un.includes('wall') && c.trust >= 20, e: { trust: -10, know1: ['wall', .75] }, r: '성벽 그림을 받았어요' },
    { k: 'song', y: { culture: '노래가 퍼져' }, t: '고향 노래 청하기', i: 'festival', g: 'say', once: 1, if: c => c.p.trait === '다정' || c.p.trait === '충성' || c.p.sex === 'f', e: { culture: 1, happy: 1, trust: 8 }, r: '노래가 마을에 퍼졌어요' },
    { k: 'vow', t: '안 해친다고 약속', i: 'promise', g: 'say', once: 1, if: c => !c.cap.harsh && !c.cap.safe, e: { trust: 15, like: 5, safe: 1 }, r: '안 해친다고 약속했어요' },
    { k: 'scare', t: '겁주기', i: 'war', g: 'say', if: c => c.left && !c.cap.safe, p: T({ 다혈질: .35, 용감: .3, 충성: .35, x: .6 }), c: { like: -5, trust: -15 }, e: { info: [1, .6] }, r: ['겁먹고 하나 말했어요', '겁내지 않았어요'] },
    { k: 'test', t: '들은 말 떠보기', i: 'spy', g: 'say', if: c => c.unsure, p: () => .7, c: { trust: -5 }, e: { check: 1 }, r: ['참인지 가려냈어요', '눈치를 챘어요'] },
    { k: 'boast', t: '우리 힘 보여 주기', i: 'army', g: 'say', once: 1, if: c => c.strong, e: { trust: 5, wary: 4 }, r: '우리 군사를 보고 놀랐어요' },
    // 거래
    { k: 'grain', t: '곡식으로 몸값', i: 'food', g: 'deal', if: c => c.H.food > 100 && !c.king, e: { food: 2.2, out: 'home' }, r: '곡식을 받고 보냈어요' },
    { k: 'horses', y: { army: '병사를 받아' }, t: '병사로 몸값', i: 'fast', g: 'deal', if: c => c.H.army > c.M.army * .4 && c.p.level >= 5, e: { army: 4, like: -4, out: 'home' }, r: '병사를 받고 보냈어요' },
    { k: 'skill', y: { know: '기술로' }, t: '기술로 몸값', i: 'know', g: 'deal', if: c => c.era >= 1 && c.H.era >= c.era, e: { know: 3, out: 'home' }, r: '기술을 받고 보냈어요' },
    { k: 'relic', y: { culture: '보물로' }, t: '보물로 몸값', i: 'crown', g: 'deal', if: c => c.kin || c.king, e: { culture: 4, like: -3, out: 'home' }, r: '보물을 받고 보냈어요' },
    { k: 'endwar', t: '싸움 그치기로 바꾸기', i: 'peace', g: 'deal', if: c => c.war, p: c => cl(.3 + (c.king ? .4 : c.kin ? .25 : 0) + c.p.level * .01, .2, .85), e: { peace: 1, out: 'home' }, f: { unity: -2 }, r: ['싸움이 그쳤어요', '저쪽이 거절했어요'] },
    { k: 'openroad', t: '장사 길과 바꾸기', i: 'trade', g: 'deal', if: c => c.state === 'peace' && c.like > -15 /* −20 아래면 장사가 바로 끊김 */, p: c => cl(.55 + c.like / 150, .2, .9), e: { trade: 1, out: 'home' }, f: { like: -2 }, r: ['장사 길이 열렸어요', '저쪽이 거절했어요'] },
    { k: 'buy', t: '큰돈으로 부르기', i: 'gold', g: 'deal', if: c => !c.king && ['야망', '다혈질', '용감'].includes(c.p.trait) && c.M.gold > 20, p: T({ 야망: .75, 다혈질: .4, 용감: .3, x: .2 }), c: { gold: -.35 }, e: { out: 'join' }, f: { trust: -10 }, r: ['우리 장수가 됐어요', '돈만 받고 안 왔어요'] },
    { k: 'mole', t: '몰래 우리 눈 되기', i: 'spy', g: 'deal', if: c => !c.king && c.p.trait !== '충성' && c.trust >= 30, p: T({ 야망: .7, x: .5 }), c: { gold: -.12 }, e: { eyes: 8, out: 'home' }, f: { like: -10, out: 'home' }, r: ['소식을 몰래 보내와요', '돌아가서 다 말했어요'] },
    { k: 'pass', t: '다른 나라에 넘기기', i: 'ally', g: 'deal', if: c => !!c.third, e: { like: -14, third: 14, gone: 1 }, r: '다른 나라에 넘겼어요' },
    { k: 'fine', t: '가진 것 빼앗기', i: 'gold', g: 'deal', once: 1, if: c => c.kin || c.king || c.p.level >= 6, c: {}, e: { gold: .12, like: -5, trust: -20 }, r: '가진 것을 빼앗았어요' },
    // 일 시키기
    { k: 'wallfix', t: '성벽 쌓게 하기', i: 'shield', g: 'work', yr: 3, if: c => c.lowWall, e: { wall: 1, like: -5 }, r: '성벽이 한 단 올랐어요' },
    { k: 'farm', t: '밭일 시키기', i: 'food', g: 'work', yr: 2, if: c => !c.king, e: { food: 1.2, like: -3 }, r: '곡식을 거뒀어요' },
    { k: 'writebook', y: { know: '책으로', culture: '책으로' }, t: '싸움 책 쓰게 하기', i: 'book', g: 'work', yr: 3, once: 1, if: c => c.era >= 1 && c.p.level >= 6, e: { know: 2, culture: 1 }, r: '책 한 권이 남았어요' },
    { k: 'forge', y: { army: '새 무기로' }, t: '무기 만들게 하기', i: 'siege', g: 'work', yr: 2, if: c => ['siege', 'guard'].includes(c.p.cls) && c.trust >= 15, e: { army: 3, trust: -5 }, r: '새 무기가 나왔어요' },
    { k: 'tongue', y: { know: '그 나라 말' }, t: '말과 글 가르치게', i: 'know', g: 'work', yr: 2, once: 1, if: c => c.era >= 1 && c.trust >= 15, e: { know: 1, like: 4, trust: 8 }, r: '그 나라 말을 배웠어요' },
    { k: 'nurse', y: { army: '병사가 나아' }, t: '다친 병사 돌보게', i: 'medic', g: 'work', yr: 1, if: c => c.p.cls === 'medic' || c.p.trait === '다정', e: { army: 2, happy: 1, trust: 6 }, r: '병사들이 나았어요' },
    { k: 'riding', t: '말타기 가르치게', i: 'fast', g: 'work', yr: 2, if: c => c.p.cls === 'fast' && c.era >= 1 && c.era <= 4, e: { drill: 10 }, r: '말을 더 잘 타게 됐어요' },
    { k: 'archery', t: '쏘는 법 가르치게', i: 'range', g: 'work', yr: 1, once: 1, if: c => c.p.cls === 'range', e: { drill: 6, trust: 4 }, r: '더 멀리 쏘게 됐어요' },
    { k: 'guide', t: '길잡이 시키기', i: 'flag', g: 'work', if: c => c.war && c.trust >= 25, p: c => cl(.5 + c.trust / 250, .4, .8), e: { lead: 1, like: -8 }, f: { army: -2, trust: -20 }, r: ['지름길을 알려 줬어요', '엉뚱한 길로 데려갔어요'] },
    // 벌과 가두기
    { k: 'lock', t: '깊이 가두기', i: 'ring', g: 'hold', once: 1, if: c => !c.cap.lock, e: { lock: 1, trust: -10 }, r: '달아나기 어려워졌어요' },
    { k: 'parade', y: { happy: '환호해서', unity: '환호해서' }, t: '거리에 세우기', i: 'flag', g: 'hold', once: 1, if: c => !c.cap.safe, e: { happy: 2, unity: 4, like: -14, trust: -25 }, r: '백성이 환호했어요' },
    { k: 'trial', t: '재판 열기', i: 'law', g: 'hold', once: 1, if: c => c.era >= 1, p: () => .5, c: { all: 2 }, e: { unity: 5, like: -4, lock: 1 }, f: { like: 9, out: 'home' }, r: ['죄가 있다고 했어요', '죄가 없어 보냈어요'] },
    { k: 'banish', t: '먼 섬으로 보내기', i: 'ship', g: 'hold', if: c => c.port && !c.king, e: { like: -9, banish: 1 }, r: '먼 섬으로 떠났어요' },
    { k: 'disarm', t: '장수 일 못 하게', i: 'close', g: 'hold', if: c => c.p.general && !c.king, c: { like: -6 }, e: { disarm: 1, trust: -15 }, r: '다시 싸움에 못 나와요' },
    // 보내기
    { k: 'giftback', t: '선물 들려 보내기', i: 'gift', g: 'home', if: c => c.M.gold > 20, c: { gold: -.12 }, e: { like: 20, favor: 7, out: 'home' }, r: '선물과 함께 갔어요' },
    { k: 'feast', y: { happy: '잔치로' }, t: '잔치 열고 보내기', i: 'festival', g: 'home', c: { food: -1 }, e: { happy: 3, like: 11, out: 'home' }, r: '모두 즐겁게 보냈어요' },
    { k: 'calm', t: '화해 편지 들려 보내기', i: 'peace', g: 'home', if: c => c.eye || c.like < -25 && !c.war, p: T({ 충성: .5, 다정: .75, x: .6 }), e: { like: 10, calm: 1, out: 'home' }, f: { out: 'home' }, r: ['군대가 물러갔어요', '편지를 안 읽었대요'] },
    { k: 'brother', t: '형제 맺고 보내기', i: 'heart', g: 'home', if: c => c.trust >= 50 && !c.war, p: c => cl(.35 + c.trust / 400 + (c.king ? .15 : 0), .3, .75), e: { like: 14, ally: 1, out: 'home' }, f: { like: 7, out: 'home' }, r: ['두 나라가 손잡았어요', '왕이 반대했대요'] },
    { k: 'elder', t: '나이 많아 보내 주기', i: 'elder', g: 'home', if: c => c.age >= 58, e: { like: 9, all: 4, happy: 1, out: 'home' }, r: '이웃들이 칭찬했어요' },
    { k: 'kneel', t: '무릎 꿇으면 보내기', i: 'vassal', g: 'home', if: c => c.king && c.strong, p: c => cl(.35 + (c.ratio - 1) * .2, .25, .75), e: { vassal: 1, out: 'home' }, f: { like: -12, unity: -2 }, r: ['우리를 섬기기로 했어요', '고개를 안 숙였어요'] }
  ];
  const inc = S => Math.max(4, ISLE.World.income ? ISLE.World.income(S, S.player) : 10), un = (S, M, k) => k === 'food' ? Math.max(5, (M.food || 0) * .05, (M.pop || 0) * .01) : k === 'army' ? Math.max(5, (M.army || 0) * .01) : Math.max(1, (M[k] || 0) * .03);
  const NM = { happy: '행복', unity: '단결', drill: '훈련', gold: '돈', food: '식량', army: '군사', know: '배움', culture: '문화', trust: '마음' }, CAP = { happy: 100, unity: 100, drill: 100, trust: 100 };
  const num = v => { const a = Math.abs(v); return (v < 0 ? '−' : '+') + (a >= 1e4 ? (a / 1e4).toFixed(1).replace('.0', '') + '만' : Math.round(a).toLocaleString('ko-KR')); };
  // 얼마나 바뀌나: 글도 실제도 이 수
  function amt(c, k, v) { const S = c.S, M = c.M; if (k === 'gold') return v < 0 ? -Math.round(Math.min((M.gold || 0) * .9, inc(S) * -v)) : Math.round(Math.min(inc(S) * v, c.out ? 1e9 : 1e9)); if (['food', 'army', 'know', 'culture'].includes(k)) { const x = Math.round(un(S, M, k) * v); return v < 0 ? -Math.min(-x, Math.floor(M[k] || 0)) : Math.max(1, x); } if (CAP[k]) { const now = Math.round(k === 'trust' ? c.trust : M[k] || 0); return cl(now + v, 0, CAP[k]) - now; } return v; }
  const SP = { info: v => [v[1] < 1 ? `정보 ${v[0]} · 참 ${Math.round(v[1] * 100)}%` : `꼭 참인 정보 ${v[0]}`, 1], know1: v => [`약한 성벽 · 참 ${Math.round(v[1] * 100)}%`, 1], check: () => ['들은 말이 참인지 알아요', 1], safe: () => ['고문과 처형을 못 해요', 0], wary: (v, c) => [`${c.H.name}, ${v}년 동안 안 쳐들어와요`, 1], out: v => v === 'join' ? ['우리 장수가 돼요', 1] : ['포로가 돌아가요', 0], peace: () => ['싸움이 그쳐요', 1], trade: () => ['장사 길이 열려요', 1], eyes: v => [`${v}년 동안 저쪽 숫자가 다 보여요`, 1], third: (v, c) => [`${c.third.name} 사이 +${v}`, 1], gone: () => ['포로를 넘겨줘요', 0], wall: (v, c) => [`수도 성벽 ${c.wall} → ${c.wall + 1}단`, 1], lead: () => ['다음 공격 때 막는 병사 −15%', 1], lock: () => ['달아날 확률 절반', 1], banish: () => ['저쪽 장수가 사라져요', 1], disarm: () => ['싸움에 못 나와요', 1], favor: () => ['은혜를 오래 기억해요', 1], calm: () => ['모인 군대가 돌아가요', 1], ally: () => ['동맹이 돼요', 1], vassal: () => ['우리를 섬겨요', 1] };
  function rows(c, e) { const o = []; for (const k in e || {}) { const v = e[k]; if (SP[k]) { o.push(SP[k](v, c)); continue; } const n = amt(c, k, v); if (!n) continue; if (k === 'like' || k === 'all') o.push([`${k === 'like' ? c.H.name : '다른 나라'} 사이 ${num(n)}`, n > 0 ? 1 : 0]); else o.push([`${NM[k]} ${num(n)}`, n > 0 ? 1 : 0]); } return o; }
  function show(a, c) { const why = l => l.map(([t, g]) => { for (const k in a.y || {}) if (g && t.startsWith(NM[k] + ' ')) return [a.y[k] + ' ' + t, g]; return [t, g]; }), ch = a.p ? cl(a.p(c), .05, .95) : 1, E = why(rows(c, a.e)), F = rows(c, a.f), C = rows(c, a.c), good = l => l.filter(x => x[1]).map(x => x[0]), bad = l => l.filter(x => !x[1]).map(x => x[0]), gain = good(E).concat(good(C)), lose = bad(E).concat(bad(C)); if (ch < 1 && gain.length) gain[0] = `${Math.round(ch * 100)}%로 ${gain[0]}`; const z = F.filter(x => !E.some(y => y[0] === x[0])).map(x => x[0]); if (ch < 1 && z.length) lose.push(`안 되면 ${z.join(', ')}`); if (a.yr) lose.push(`${a.yr}년 걸려요`); return { gain, lose, ch }; }
  ISLE.CaptiveActs = { L, show, amt, rows, SP, get: k => L.find(a => a.k === k) };
})(typeof window !== 'undefined' ? window : globalThis);
