/* ISLE.Feats — 장수 특기(저절로 터짐)와 시대 싸움 규칙 셋. 화면 없음. 켜기 ISLE.FEATS = true
 * [특기] 단추(기세를 써서 내가 누르는 것, battle.js SK)와는 다른 것: 이쪽은 단추가 없고 맞는 때가 오면 늘 터짐. 난수 없음(미리보기 = 실제)
 *  of(p, S) → 열쇠들. 사람 번호·성격·병과로 정해짐(저장 안 함). 별 둘이면 둘째 것도   info(k) → {n 이름, t 한 줄, i 그림}
 *  give(u, p, S) 판의 장수에게 달기(u.ft)   mul(B, a, d, c) → {up 더할 배수, m 깎을 배수, l:[[u.id, k]]}   c = {ax, ay, dx, dy, far, back, run, ta, td, opp}
 *  after(B, u, f) 친 뒤 적을 것(첫 공격, 포 연기)   turn(B, side, ev) 제 차례 처음(약초, 연기 걷힘)
 *  force(S, 장수들, 시대) → 확률 셈에 곱할 힘(people.js facts). 값은 판 모의로 잰 것 */
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, on = () => ISLE.FEATS === true; if (ISLE.FEATS == null) ISLE.FEATS = true; // 19판부터 켬(끄기: 이 줄을 false 로)
  // e 시작 시대, c 어울리는 병과(없으면 누구나), v 세기, w 판에서 잰 힘(한 사람이 지녔을 때)
  const F = {
    first: { n: '선봉 칼날', t: '첫 공격 +25%', e: 0, c: 'melee fast', v: .25 }, wall: { n: '굳건한 방벽', t: '앞에서 맞으면 −15%', e: 1, c: 'guard melee', v: .15 }, spear: { n: '창끝 돌파', t: '말이나 차를 탄 적에게 +50%', e: 1, c: 'guard', v: .5 },
    bow: { n: '바람 시위', t: '멀리 쏠 때 +20%', e: 0, c: 'range', v: .2 }, charge: { n: '거친 돌격', t: '두 칸 달려와 치면 +30%', e: 1, c: 'melee fast', v: .3 }, siege: { n: '쇠구슬 포화', t: '성문과 숨은 적에게 +40%', e: 3, c: 'siege', v: .4 },
    high: { n: '높은 땅눈', t: '언덕에서 치거나 막으면 30%', e: 0, c: '', v: .3 }, shade: { n: '숲속 그늘', t: '숲과 잔해에서 맞으면 −35%', e: 0, c: '', v: .35 }, gate: { n: '빗장 수호', t: '지키는 자리에서 맞으면 −30%', e: 2, c: 'guard range melee', v: .3 },
    banner: { n: '깃발 모음', t: '바로 옆 우리 편 공격 +20%', e: 1, c: '', v: .2 }, herb: { n: '약초 보급', t: '제 차례마다 체력 8%', e: 0, c: '', v: .08 }, back: { n: '정확한 되받기', t: '되받아칠 때 +40%', e: 4, c: 'guard melee range fast', v: .4 } };
  const LIKE = { 용감: ['first', 'charge'], 침착: ['back', 'high', 'wall'], 다혈질: ['charge', 'first'], 충성: ['gate', 'wall'], 야망: ['banner', 'high'], 다정: ['herb', 'banner'] };
  const R = { wood: .3, row: .2, puff: .15 }; // 시대 규칙: 원시 숲 기습, 고대 나란히 막기, 화약 연기
  const h = n => { n = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); n ^= n >>> 15; return (Math.imul(n, 0x85ebca6b) >>> 0) / 4294967296; };
  function of(p, S) { // 처음 얻은 것은 시대가 가도 그대로(앞 시대 것부터 고르므로)
    if (!p) return []; const n = S && S.nations.find(q => q.id === p.nation), e = n ? n.era || 0 : 6, c = p.cls || 'melee', ok = Object.keys(F).filter(k => F[k].e <= e && (!F[k].c || F[k].c.split(' ').includes(c))), lk = LIKE[p.trait] || [], sc = k => h((p.id + 1) * 131 + k.length * 7 + k.charCodeAt(0) * 17 + k.charCodeAt(1)) + (lk.includes(k) ? .45 : 0) + (F[k].c ? .2 : 0) - F[k].e * .001;
    const l = ok.sort((a, b) => sc(b) - sc(a)); const st = ISLE.People && ISLE.People.stars ? ISLE.People.stars(p) : 0; return l.slice(0, st > 1 ? 2 : 1);
  }
  function give(u, p, S, B) { if (on() && B && B.rv === 3 && p && u.hid != null) { const c = of(Object.assign({}, p, { cls: u.cls }), S); if (c.length) u.ft = c; } return u; }
  const has = (u, k) => !!(u.ft && u.ft.includes(k)), near = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
  function mul(B, a, d, c) {
    const o = { up: 1, m: 1, l: [], n: [] }; if (!on() || B.rv !== 3) return o; const A = (k, u) => { o.up *= 1 + F[k].v; o.l.push([(u || a).id, k]); }, D = k => { o.m *= 1 - F[k].v; o.l.push([d.id, k]); };
    const hid = { forest: 1, rubble: 1, house: 1, wall: 1, trench: 1, camp: 1, throne: 1 }; if (d.prop) { if (has(a, 'siege')) A('siege'); return o; } if (has(a, 'siege') && hid[c.td]) A('siege'); if (has(d, 'high') && c.td === 'hill') D('high');
    if (has(a, 'first') && !c.back && !a.fa) A('first'); if (has(a, 'spear') && d.cls === 'fast') A('spear'); if (has(a, 'bow') && c.far) A('bow'); if (has(a, 'charge') && !c.back && c.run >= 2) A('charge'); if (has(a, 'high') && c.ta === 'hill') A('high'); if (has(a, 'back') && c.back) A('back');
    const fl = B.units.find(u => u.alive && u !== a && u.side === a.side && has(u, 'banner') && Math.abs(u.x - c.ax) + Math.abs(u.y - c.ay) === 1); if (fl) A('banner', fl);
    if (has(d, 'wall') && !c.opp) D('wall'); if (has(d, 'shade') && (c.td === 'forest' || c.td === 'rubble')) D('shade'); if (has(d, 'gate') && (c.td === 'wall' || c.td === 'gate' || c.td === 'throne' || c.td === 'stairs' || c.td === 'trench' || c.td === 'camp' || B.goal && B.goal.cell && B.goal.cell.x === c.dx && B.goal.cell.y === c.dy)) D('gate');
    if (a.era === 0 && c.ta === 'forest' && !c.back) { o.up *= 1 + R.wood; o.n.push([5, '숲에서 덮쳤어요']); }
    if (d.era === 1 && !c.opp && B.units.some(u => u.alive && u !== d && u !== a && u.side === d.side && u.cls === d.cls && Math.abs(u.x - c.dx) + Math.abs(u.y - c.dy) === 1)) { o.m *= 1 - R.row; o.n.push([4, '나란히 서서 막아요']); }
    if (c.far && B.puff && B.puff.some(q => q.x === c.dx && q.y === c.dy)) { o.m *= 1 - R.puff; o.n.push([3, '화약 연기에 가려요']); }
    for (const [id, k] of o.l) o.n.push([5, `${id === a.id || id === d.id ? '' : '옆 사람의 '}${F[k].n}`]); return o;
  }
  function after(B, u, d, far, ev) { if (!on() || B.rv !== 3) return; u.fa = 1; if (far && u.era === 3 && (u.cls === 'range' || u.cls === 'siege')) { (B.puff = B.puff || []).push({ x: u.x, y: u.y, side: u.side }); ev.push({ t: 'puff', x: u.x, y: u.y }); } }
  function turn(B, side, ev) { if (!on() || B.rv !== 3) return; if (B.puff) B.puff = B.puff.filter(q => q.side !== side); for (const u of B.units) if (u.alive && u.side === side && has(u, 'herb') && u.hp < u.mhp && B.turn > 1) { const n = Math.min(u.mhp - u.hp, Math.max(1, Math.round(u.mhp * F.herb.v))); u.hp += n; ev.push({ t: 'feat', u: u.id, k: 'herb' }, { t: 'heal', a: null, d: u.id, n, hp: u.hp }); } }
  const W = ISLE.FEATW = { first: 1.04, wall: 1.03, spear: 1.005, bow: 1.04, charge: 1.03, siege: 1.05, high: 1.005, shade: 1.005, gate: 1, banner: 1.02, herb: 1, back: 1 }; // 400판씩 잼(2027-01-01 23:45). bow 는 장수 절반을 활로 바꿔 500판 잼(74→77%), siege 는 66판이라 작게 잡음
  function force(S, l, c) { if (!on()) return 1; let v = 1; for (const p of l) for (const k of of(p, S)) v *= W[k] || 1; return v; }
  const IC = { first: 'melee', wall: 'shield', spear: 'guard', bow: 'range', charge: 'fast', siege: 'siege', high: 'up', shade: 'tree', gate: 'city', banner: 'flag', herb: 'medic', back: 'wait' };
  const PIC = { first: 1, wall: 2, spear: 3, bow: 4, charge: 5, siege: 6, high: 7, shade: 8, gate: 9, banner: 10, herb: 17, back: 20 }; // assets/cut/feat_01~24
  ISLE.Feats = { on, F, R, of, give, mul, after, turn, force, info: k => F[k] && { k, n: F[k].n, t: F[k].t, i: IC[k], p: String(PIC[k]).padStart(2, '0') } };
})(typeof window !== 'undefined' ? window : globalThis);
