/* ISLE.Qol — 편리한 기능의 규칙 쪽(화면은 qol_ui.js). ui.js 보다 먼저 읽음. 새 규칙은 없고, 있는 명령을 덜 누르게·무르게 할 뿐.
  todo() → 살필 일 [{key, k, id, at, t, lv}] 급한 것부터   opt(k)·setOpt(k, v) 멈출 일: war town built tech, 그림 구분: shapes
  undo.ready() → {label}|null · undo.run() 방금 누른 것을 무름(시간이 흐르거나 다른 일을 하면 사라짐. 운이 든 일은 안 담음)
  watch.add({k, a, name}) 할 수 있게 되면 알림 · watch.check() → 이제 되는 것들(목록에서 빠짐) · can(k, a) → {ok, why}
  place(글) → 기록 글에 나온 곳 {town}|{city}|{nation}|null · cat(글) → war town people nation
  others(무엇, 마을) → 같은 일을 할 수 있는 다른 마을 [{id, name, cost, unit}] · many(무엇, 마을들) → {ok, n, msg} */
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, W = () => ISLE.World, P = () => ISLE.People, me = () => { const S = ISLE.S; return S && S.player >= 0 && S.nations[S.player] && S.nations[S.player].alive ? S.nations[S.player] : null; };
  const live = () => { const S = ISLE.S; return !!me() && S.clock.mode === 'live' && !S.clock.hold; }, own = () => W().cities(ISLE.S, ISLE.S.player), city = id => ISLE.S.cities.find(c => c.id === id);
  // ── 고른 것: 폰에 남음 ──
  const KEY = 'isle_qol', DEF = { war: 1, town: 0, built: 0, tech: 0, shapes: 0, sort: 'power' }; let O = null;
  const opts = () => { if (!O) { O = Object.assign({}, DEF); try { Object.assign(O, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { } } return O; }, opt = k => opts()[k], setOpt = (k, v) => { opts()[k] = v; try { localStorage.setItem(KEY, JSON.stringify(O)); } catch (e) { } };
  // ui.js 보다 먼저 들으므로 여기서 고친 stop 을 ui.js 가 그대로 따름
  ISLE.on('warn', w => { if (!w) return; if (w.k === 'war') w.stop = !!opt('war'); else if ((w.k === 'town' || w.k === 'split') && opt('town')) w.stop = true; });
  // ── 살필 일 ──
  function todo() { if (!live() || me().camp) return []; const o = (W().warnings() || []).map(w => ({ key: w.k + w.id + w.lv, k: w.k, id: w.id, at: w.at, t: w.t, lv: w.lv, w })); const up = o.filter(x => x.lv > 1), low = o.filter(x => x.lv < 2), add = [];
    if (!o.some(x => x.at === 'rise')) for (const q of (W().eraList ? W().eraList() : []).filter(q => q.full)) { const c = city(q.id); if (c) add.push({ key: 'rise' + q.id, k: 'rise', id: q.id, at: 'rise', t: `${ISLE.josa(c.name, '이', '가')} 다음 시대로 오를 수 있어요`, lv: 1 }); } // 오를 마을
    const f = ISLE.Culture && ISLE.Culture.offer(); if (f) add.push({ key: 'cul' + me().cul.ne + Math.floor(me().cul.offer.till || 0), k: 'culture', id: -1, at: 'culture', t: '새 문화를 고를 수 있어요', lv: 1 }); return up.concat(add, low); }
  // ── 되돌리기 ── 누르기 바로 앞의 섬에서 바뀔 것만 담아 둠(nums.js 의 clone). 사람이 누른 때만, 진짜 섬에서만
  const ORDER = { festival: 0, relief: 0, calm: 0, audit: 0, wall: 1, wallBorder: 1, build: 1, found: 2, capital: 1 }, PEOPLE = { setTrain: 0, startGuard: 0, breed: 0, giveHorse: 2, giftAll: 2 }; // 값 = 담는 크기(우리 / 온 나라 / 사람과 땅까지)
  let press = null, back = null; // press = {S, snap}: 지금 누르는 중, back = {S, snap, sig, tick}
  const sig = () => { const S = ISLE.S, n = me(); return n ? [S.tick, n.gold, n.food, n.army, n.happy, n.unity, n.herd, n.train, S.ids.person, S.log.length, S.battles.length, S.pending.length, S.voyages.length, own().map(c => c.path + c.wall + c.specials.length + (c.works || []).length + (c.wallUp ? 1 : 0)).join()].join('|') : ''; };
  function guard(obj, f, size) { const core = obj && obj[f]; if (!core || core._qol) return; const g = function (...a) { const s = size(...a); if (!press || press.S !== ISLE.S || s == null || !live()) return core.apply(this, a); let snap = press.snap && press.size >= s ? press.snap : null; if (!snap) { try { snap = ISLE.Nums.clone(s); } catch (e) { console.error('되돌리기', e); } if (press.snap) snap = press.snap; } const r = core.apply(this, a); if (r && r.ok && snap) { if (!press.snap) { press.snap = snap; press.size = s; } back = { S: ISLE.S, snap: press.snap, sig: sig(), tick: ISLE.S.tick, what: [f, a], work: press.work }; } return r; }; g._qol = core; obj[f] = g; }
  function arm() { guard(W(), 'order', (k, v) => k in ORDER ? many.on ? 2 : ORDER[k] : null); guard(W(), 'setPath', () => 1); for (const f in PEOPLE) guard(P(), f, () => PEOPLE[f]); }
  const begin = () => { const q = ISLE.S && ISLE.S.flags.qol; press = { S: ISLE.S, snap: null, size: 0, work: Object.assign({}, q && q.work) }; }, finish = () => { press = null; };
  const ready = () => back && back.S === ISLE.S && back.tick === ISLE.S.tick && live() && back.sig === sig() ? { what: back.what } : null;
  function run() { if (!ready()) { back = null; return { ok: false, msg: '이제는 되돌릴 수 없어요.' }; } const S = ISLE.S, T = back.snap, q = S.flags.qol, work = back.work; back = null; for (const k in S) if (!(k in T)) delete S[k]; for (const k in T) S[k] = T[k]; if (q) S.flags.qol = { watch: q.watch, work }; /* 부탁한 알림은 남김 */ if (ISLE.Nums) ISLE.Nums.clear(); return { ok: true, msg: '되돌렸어요.' }; }
  // ── 할 수 있게 되면 알려 줘 ── 섬 저장에 같이 남음(S.flags.qol)
  const bag = () => { const f = ISLE.S.flags; return f.qol = f.qol || { watch: [], work: {} }; };
  const CAN = { order: k => W().canOrder(k), build: k => { const q = W().cultureList().find(q => q.k === k); return q ? { ok: q.ok, why: q.why } : null; }, wall: id => { const q = W().wallInfo(id); return { ok: q.ok, why: q.why }; }, calm: id => W().canOrder('calm', id), found: () => { const q = W().foundInfo(); return q && { ok: q.ok, why: q.why }; }, gwall: () => W().wallPlan(), breed: () => P().canBreed(), guard: () => P().canGuard(), deal: a => a[0] === 'ally' ? P().canAlly(a[1]) : P().canOrder(ISLE.S, a[0], a[1]), horse: () => P().armyInfo().horse, give: () => ({ ok: P().armyInfo().herd > 1, why: '' }) };
  const can = (k, a) => { try { const z = CAN[k] && CAN[k](a); return z ? { ok: !!z.ok, why: z.why || z.msg || '' } : null; } catch (e) { return null; } }, same = (a, b) => a.k === b.k && JSON.stringify(a.a) === JSON.stringify(b.a);
  const watch = { has: w => bag().watch.some(x => same(x, w)), add: w => { const l = bag().watch; if (!l.some(x => same(x, w))) { l.push({ k: w.k, a: w.a, name: w.name }); if (l.length > 8) l.shift(); } return { ok: true, msg: `${ISLE.josa(w.name, '을', '를')} 할 수 있게 되면 알려 줄게요.` }; },
    check: () => { if (!live()) return []; const b = bag(), on = b.watch.filter(w => { const c = w.k === 'wall' || w.k === 'calm' ? city(w.a) : null; return !(c && (c.ruined || c.nation !== ISLE.S.player)); }), done = on.filter(w => { const z = can(w.k, w.a); return z && z.ok; }); b.watch = on.filter(w => !done.includes(w)); return done; } };
  // ── 다 지었다 ── 내가 시킨 것만(저절로 생긴 건물은 조용히)
  const built = [], BN = { temple: '사원', univ: '배움집', market: '시장', harbor: '항구', palace: '궁궐', aqueduct: '물길', factory: '공장', station: '기차역', airport: '비행장', wall: '성벽' };
  ISLE.on('city', e => { const c = e && ISLE.S && city(e.id); if (!c || c.nation !== ISLE.S.player) return; const w = bag().work = bag().work || {}, k = e.id + e.kind; if (e.how === 'work') w[k] = 1; if (e.how === 'build' && w[k]) { delete w[k]; if (live()) built.push({ id: e.id, kind: e.kind, t: `${c.name}의 ${ISLE.josa(e.kind === 'wall' && me().era >= 5 ? '참호' : e.kind === 'univ' && me().era > 2 ? '대학' : BN[e.kind] || '건물', '이', '가')} 다 됐어요` }); } });
  const takeBuilt = () => { const l = built.splice(0); return l.length > 1 ? { id: l[0].id, t: `${l[0].t.replace(/ 다 됐어요$/, '')} 등 ${l.length}곳이 다 됐어요`.replace(/[이가] 등/, ' 등') } : l[0] || null; };
  const techs = []; ISLE.on('tech', e => { if (live() && e.nation === ISLE.S.player) techs.push(W().techName(e.id)); });
  const takeTech = () => { const l = techs.splice(0); return l.length ? l[l.length - 1] : null; };
  // ── 기록에서 그곳으로 ──
  function place(t) { const S = ISLE.S, l = S.cities.filter(c => !c.ruined).map(c => [c.name, c]).sort((a, b) => b[0].length - a[0].length); for (const [n, c] of l) if (n.length > 1 && t.includes(n)) return c.nation === S.player ? { town: c.id } : { city: c.id }; const m = S.nations.filter(n => n.alive && n.id !== S.player).sort((a, b) => b.name.length - a.name.length).find(n => t.includes(n.name)); return m ? { nation: m.id } : null; }
  const CAT = { war: /^(war|battle|clash|march|peace|omen|raid|duel|siege|bandit|border|sanction|싸움|전쟁|작은 싸움|바깥)$/, town: /^(도시|도읍|건물|반란|분열|부활|역병|불|물난리|지진|화산|흉년|정착|마을|시대|길|defect|성벽|달래기)$/, people: /^(crown|marry|person|captive|exec|exile|ruler|will|혼인|유언|사람|장수|duel|dispute)$/ };
  const cat = t => { const e = ISLE.S.log.find(e => e.t === t), k = e ? e.k : ''; for (const c in CAT) if (CAT[c].test(k)) return c; return 'nation'; };
  // ── 여러 마을 한꺼번에 ── what = {k:'path', p} | {k:'wall'} | {k:'build', b}
  function others(what, id) { const l = own().filter(c => c.id !== id); return l.map(c => { if (what.k === 'path') return c.path === what.p ? null : { id: c.id, name: c.name, cost: 0 }; if (what.k === 'wall') { const q = W().wallInfo(c.id); return q.ok ? { id: c.id, name: c.name, cost: q.cost, unit: q.unit } : null; } const q = W().cultureList().find(q => q.k === what.b); return q && q.ok && q.can.includes(c.id) ? { id: c.id, name: c.name, cost: q.cost, unit: q.unit } : null; }).filter(Boolean).sort((a, b) => city(b.id).pop - city(a.id).pop); }
  function many(what, ids) { let n = 0, why = ''; many.on = true; try { for (const id of ids) { const r = what.k === 'path' ? W().setPath(id, what.p) : what.k === 'wall' ? W().order('wall', id) : W().order('build', { city: id, kind: what.b }); if (r.ok) n++; else why = why || r.msg; } } finally { many.on = false; } return { ok: n > 0, n, why, msg: n ? `마을 ${n}곳을 한꺼번에 했어요.${n < ids.length ? ' 나머지는 ' + why : ''}` : why || '할 수 있는 마을이 없어요.' }; }
  const bulk = f => { many.on = true; try { return f(); } finally { many.on = false; } }; // 여럿을 한 번에 되돌릴 수 있게(manage.js)
  ISLE.Qol = { bulk, todo, opt, setOpt, arm, begin, finish, undo: { ready, run }, watch, can, takeBuilt, takeTech, place, cat, others, many, live, _own: own };
})(typeof window !== 'undefined' ? window : globalThis);
