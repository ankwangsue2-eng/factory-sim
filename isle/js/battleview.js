// ISLE.BattleView — 턴제 칸 싸움 화면. open(B,{S,req,playerSide,auto,onDone}), close(), isOpen()
//  규칙은 전부 ISLE.Battle이 셈하고(누르면 생길 일은 Battle.look), 여기서는 그리고 사건을 차례로 보여 주기만 함.
//  손가락: 적 톡 = 다가가 바로 침, 파란 칸 톡 = 걷기, 얼굴 톡 = 사람 바꾸기, 길게 누르기 = 까닭. 잘못 누르면 무르기.
//  모든 기다림은 화면 고리(frame) 하나가 셈 → close()하면 남는 타이머가 없음.
(function () {
  'use strict';
  const ISLE = window.ISLE = window.ISLE || {}, J = (w, a, b) => ISLE.josa(w, a, b), BT = () => ISLE.Battle, ART = () => ISLE.ART || {};
  let V = null, LAST = { speed: 1, cut: true }, lineNo = 0;
  const snd = n => { try { ISLE.Sound && ISLE.Sound.play && ISLE.Sound.play(n); } catch (e) { } };
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  const other = s => s === 'att' ? 'def' : 'att', clamp = (v, a, b) => v < a ? a : v > b ? b : v, key = c => c.y * 8 + c.x;

  /* ───────── 모양 ───────── */
  const CSS = `
.bv{position:fixed;inset:0;z-index:35;display:flex;flex-direction:column;background:#1b2a22;color:var(--paper-hi);font:500 14px/1.4 var(--text);touch-action:manipulation;user-select:none;-webkit-user-select:none;overflow:hidden}
.bv canvas{display:block;image-rendering:pixelated}
.bv-top{flex:none;display:flex;align-items:center;gap:8px;min-height:calc(56px + var(--st));padding:calc(5px + var(--st)) 4px 7px 10px;z-index:2;position:relative}
.bv-goal{flex:1;min-width:0;color:#ffe88a;font:400 20px/1.2 var(--title);white-space:nowrap}.bv-goal small{display:block;font:400 14px/1.2 var(--title);color:var(--paper-hi)}.bv-goal span{display:inline-block}
.bv-dots{flex:none;display:grid;grid-auto-flow:row;gap:3px}.bv-dots i{width:9px;height:9px;background:rgba(0,0,0,.42)}.bv-dots i.on{background:#ffd021}
.bv-menu{flex:none;width:46px;height:44px;border:0;background:none;padding:10px 9px;cursor:pointer}.bv-menu i{display:block;height:4px;margin:0 0 5px;background:#fff2d8}
.bv-pop .btn.main{width:calc(100% - 6px)}
.bv-face{flex:none;width:52px;height:52px;padding:2px;background:var(--c,#7d6a4c);box-shadow:0 0 0 2px var(--edge);overflow:hidden}
.bv-hp{height:11px;background:var(--edge);padding:2px;position:relative;display:flex}.bv-hp i{display:block;height:100%;background:#5fa845}.bv-hp i.foe{background:#d94343}.bv-hp i.bad{animation:bvb .8s steps(2) infinite}
.bv-hp i.cut{background:#fff3c4;animation:bvb .6s steps(2) infinite}@keyframes bvb{50%{opacity:.25}}
.bv-field{flex:1;min-height:0;position:relative;overflow:hidden;cursor:pointer}.bv-field>canvas{position:absolute;left:0;top:0;touch-action:manipulation}
.bv-low{flex:none;padding:7px 5px calc(5px + var(--sb));display:flex;flex-direction:column;gap:6px;z-index:2;position:relative}.bv .ic{flex:none}
.bv-us{display:flex;gap:6px;align-items:stretch}.bv-fl{flex:1;min-width:0;display:flex;gap:4px}
.bv-fb{flex:0 1 auto;min-width:0;border:0;background:none;padding:0;color:#fff2d8;display:flex;flex-direction:column;align-items:center;cursor:pointer;font:400 15px/1.2 var(--title);touch-action:manipulation}
.bv-fb .f{padding:4px;background:var(--edge);position:relative;display:block}.bv-fb .f .bv-face{box-shadow:none;padding:0}.bv-fb.on .f{background:#ffb020}.bv-fb.on .f .bv-face{background:#ffd75a!important}.bv-fb.done .f{filter:grayscale(1) brightness(.72)}.bv-fb.dead{opacity:.45;filter:grayscale(1)}.bv-fb .f .x{position:absolute;inset:0;display:grid;place-items:center}
.bv-fb b{font-weight:400;max-width:100%;overflow:hidden;white-space:nowrap;margin-top:3px}.bv-fb .bv-hp{width:100%;height:7px;padding:2px;margin-top:-2px}.bv-vet{display:flex;gap:1px;align-items:center}.bv-fb .bv-vet{position:absolute;right:5px;top:5px}
.bv-sb{flex:none;width:104px;margin:3px!important;flex-direction:column;gap:3px!important;padding:2px!important;font-size:20px!important;background:#e2732a!important}.bv-sb:disabled{background:var(--wood)!important}.bv-sb[aria-pressed=true]{background:#ffd75a!important}
.bv-g{display:grid;grid-template-columns:1fr 1fr 1.05fr;flex:none}.bv-g .btn{min-height:78px;font-size:24px;padding:3px 4px 6px;min-width:0;white-space:nowrap}
.bv-tell{position:absolute;left:8px;right:8px;bottom:8px;z-index:3;color:var(--ink);padding:7px 10px;font-size:15px;line-height:1.4;pointer-events:none;display:flex;gap:9px;align-items:center}.bv-tell b{font:400 17px/1.25 var(--title)}.bv-tell p+p{color:var(--ink2);font-size:14px}
.bv-lg{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;margin:10px 0}.bv-lg div{display:flex;gap:8px;align-items:center;font-size:14.5px;line-height:1.3}.bv-lg canvas{flex:none}.bv-ring{display:flex;align-items:center;justify-content:center;gap:5px;font:400 17px/1 var(--title);margin:4px 0 10px;background:var(--paper-lo);padding:7px 2px}.bv-ring em{font-style:normal;color:var(--red)}
.bv-opt{display:grid;grid-template-columns:1fr 1fr 1fr;margin-bottom:4px}.bv-opt .btn{font-size:16px;padding:3px 2px 5px;min-width:0}.bv-why2{display:flex;flex-direction:column;align-items:center;gap:10px;margin:10px 0 12px;text-align:center;font-size:16px;line-height:1.5}.bv-two{display:grid;grid-template-columns:1fr 1fr}.bv-two .btn.main{width:auto}
.bv-intro{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;justify-content:center;gap:16px;background:rgba(9,18,22,.8);color:var(--paper-hi);text-align:center;cursor:pointer;animation:bvo .14s steps(3)}.bv-intro h2{font-size:27px;color:#ffe88a}.bv-vs{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(100%,520px);margin:0 auto;padding:0 10px}.bv-vs>div{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;animation:bvl .3s steps(6)}.bv-vs>div:last-child{animation-name:bvr}.bv-vs b{font:400 23px/1.2 var(--title);display:flex;gap:6px;align-items:center;white-space:nowrap}.bv-vs small{font-size:14px;color:#f0dcae}.bv-vs p{color:var(--ink);padding:5px 8px;font-size:15px;line-height:1.35;margin:3px}
.bv-card{position:absolute;left:0;right:0;top:52px;z-index:3;pointer-events:none}.bv-end>.px{display:flex;flex-direction:column}.bv-end>.px>*{flex:none}.bv-end .bv-fates{flex:1 1 auto;min-height:130px;max-height:none}.bv-end1{display:flex;align-items:center;gap:12px;margin:10px 4px 2px}.bv-end1 p{padding:6px 10px;font-size:15px;line-height:1.4}.bv-pic{display:block;margin:10px auto 2px;box-shadow:0 0 0 3px var(--edge)}
.bv-ban{position:absolute;left:0;right:0;top:0;height:44px;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 8px;text-align:center;font:400 22px/1.1 var(--title);pointer-events:none;z-index:3;animation:bvs .22s steps(5)}
.bv-ban small{font:500 14px/1.2 var(--text);color:#f0dcae}.bv-ban.me{background:#24598f}.bv-ban.foe{background:var(--red)}@keyframes bvs{from{transform:translateX(-60%);opacity:0}}
.bv-say{position:absolute;z-index:4;max-width:230px;padding:5px 9px;color:var(--ink);font-size:14px;line-height:1.35;pointer-events:none}
.bv-cut{position:absolute;inset:0;z-index:6;background:rgba(9,18,22,.86);display:flex;flex-direction:column;justify-content:center;cursor:pointer;animation:bvo .14s steps(3)}@keyframes bvo{from{opacity:0}}
.bv-cut.out{opacity:0;transition:opacity .12s steps(3)}
.bv-pl{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:0 6px 7px}.bv-pl>div{padding:6px 9px 8px;color:var(--ink);min-width:0;border-top:5px solid var(--c)}.bv-pl>div:last-child{text-align:right}.bv-pl>div:last-child .bv-hp{flex-direction:row-reverse}
.bv-pl b{display:block;font:400 18px/1.2 var(--title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bv-pl small{display:flex;justify-content:space-between;font-size:13px;color:var(--ink2);line-height:1.4}
.bv-scene{position:relative;overflow:hidden;box-shadow:0 -4px 0 var(--edge),0 4px 0 var(--edge)}
.bv-sk{position:absolute;top:9px;left:50%;transform:translateX(-50%);padding:4px 18px 6px;font:400 21px/1.2 var(--title);white-space:nowrap}
.bv-line{margin:13px 9px 0;min-height:66px;padding:6px 10px 6px 7px;color:var(--ink);display:flex;gap:10px;align-items:center;font-size:16px;line-height:1.4}.bv-line b{display:block;font:400 15px/1.2 var(--title);color:var(--red)}
.bv-tap{text-align:center;font-size:13px;color:#b9c6bd;margin-top:9px}
.bv-duel{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:center;gap:14px;color:var(--paper-hi);background:repeating-linear-gradient(115deg,#3a0f12 0 14px,#4b1417 14px 28px);animation:bvo .14s steps(3)}
.bv-duel h2{text-align:center;font-size:36px;line-height:1.2;color:#ffd75a;text-shadow:3px 0 0 var(--edge),-3px 0 0 var(--edge),0 3px 0 var(--edge),0 -3px 0 var(--edge)}.bv-dg{text-align:center;font-size:14.5px;line-height:1.4;padding:0 20px}
.bv-dd{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 12px;width:min(100%,560px);margin:0 auto}.bv-ds{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0;animation:bvl .3s steps(6)}.bv-ds.r{animation-name:bvr}.bv-ds b{font:400 21px/1.2 var(--title)}.bv-ds p{color:var(--ink);padding:7px 9px;font-size:15px;line-height:1.4;text-align:center;margin:3px}@keyframes bvl{from{transform:translateX(-110%)}}@keyframes bvr{from{transform:translateX(110%)}}
.bv-pop{position:absolute;inset:0;z-index:8;display:grid;place-items:center;padding:16px;background:rgba(9,18,22,.66)}
.bv-pop>.px{width:100%;max-width:400px;max-height:calc(100% - 10px);overflow-y:auto;color:var(--ink);padding:16px 14px 12px;animation:pop .2s steps(4)}
.bv-pop h2{font-size:30px;line-height:1.35;text-align:center}.bv-pop .lead{font-size:14.5px;text-align:center}
.bv-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin:12px 0}.bv-sum div{background:var(--paper-lo);padding:6px 4px;text-align:center;font-size:13px;color:var(--ink2);line-height:1.35}.bv-sum b{display:block;font:400 20px/1.25 var(--title);color:var(--ink)}
.bv-fates{max-height:38vh;overflow-y:auto}.bv-fates .item{min-height:58px}.bv-fates h3{font-size:16px;margin:8px 0 2px;color:var(--ink2)}
@media (max-height:800px){.bv-g .btn{min-height:62px;font-size:21px}}@media (max-height:700px){.bv-top{min-height:calc(46px + var(--st));padding-top:calc(2px + var(--st));padding-bottom:4px}.bv-low{gap:3px;padding-top:4px;padding-bottom:calc(3px + var(--sb))}.bv-g .btn{min-height:50px;font-size:19px}.bv-fb b{margin-top:1px}}
@media (max-width:379px){.bv-sb{width:84px;font-size:18px!important}.bv-goal{font-size:18px}}
@media (min-width:700px){.bv-top,.bv-low{padding-left:calc(50vw - 260px);padding-right:calc(50vw - 260px)}}
@media (min-width:860px),(orientation:landscape) and (min-width:600px){.bv{display:grid;grid-template-columns:minmax(0,1fr) min(392px,46vw);grid-template-rows:auto minmax(0,1fr)}.bv-field{grid-column:1;grid-row:1/3}.bv-top{grid-column:2;grid-row:1;padding:8px 8px 6px;box-shadow:-3px 0 0 var(--edge),inset 0 -3px 0 var(--wood-lo)}.bv-low{grid-column:2;grid-row:2;padding:12px 8px;box-shadow:-3px 0 0 var(--edge);justify-content:space-between}}
.bv-pl,.bv-line{width:min(100%,var(--w,100%));margin-left:auto;margin-right:auto}.bv-line{width:calc(min(100%,var(--w,100%)) - 18px)}
.bv-glow{animation:bvg .7s steps(3) infinite alternate;position:relative;z-index:1}@keyframes bvg{from{outline:0 solid #ffe27a}to{outline:5px solid #ffe27a;outline-offset:2px}}
.bv-chg{list-style:none;padding:0;margin:0 0 6px}.bv-chg li{display:flex;gap:8px;align-items:flex-start;padding:6px 8px;margin-bottom:3px;background:#f8dc90;font-size:14.5px;line-height:1.4}`;

  /* ───────── 작은 도구 ───────── */
  function el(tag, a, ...kids) {
    const e = document.createElement(tag);
    for (const k in a || {}) { const v = a[k]; if (v == null || v === false) continue; if (k === 'on') e.addEventListener('click', q => { q.stopPropagation(); snd('tap'); v(q); }); else if (k === 'c') e.style.setProperty('--c', v); else if (k === 'css') e.style.cssText += v; else if (k === 'cls') e.className = v; else e.setAttribute(k, v === true ? '' : v); }
    for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k); return e;
  }
  const blank = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const cx = c => c.getContext('2d', { willReadFrequently: true }); // 숨은 캔버스는 CPU에 둠(그래픽카드에서 밀려나 투명해지는 일 막기)
  function lru(n) { const m = new Map(); return { get(k) { const v = m.get(k); if (v) { m.delete(k); m.set(k, v); } return v; }, set(k, v) { m.set(k, v); if (m.size > n) m.delete(m.keys().next().value); }, clear() { m.clear(); }, get size() { return m.size; } }; }
  const dpr = () => window.devicePixelRatio || 1;
  function art(fn, ...a) { try { const f = ART()[fn]; let r = f && f(...a); if (Array.isArray(r)) r = r[0]; return r && r.width ? r : null; } catch (e) { console.warn('그림', fn, e.message); return null; } }
  function show(cv, css, cls) { const o = blank(cv.width, cv.height), x = cx(o); x.drawImage(cv, 0, 0); const k = Math.floor(css * dpr() / cv.width + .01), w = k >= 1 ? cv.width * k / dpr() : css; o.style.width = w + 'px'; o.style.height = w * cv.height / cv.width + 'px'; if (k < 1) o.style.imageRendering = 'auto'; if (cls) o.className = cls; o.setAttribute('aria-hidden', 'true'); return o; }
  const icon = (n, s) => { const c = art('icon', n, 16); return c ? show(c, s || 16, 'ic') : null; };
  const col = u => { const c = u && u.color; return typeof c === 'number' ? ISLE.COLORS[((c % 8) + 8) % 8] : c && c.main ? c : { main: typeof c === 'string' ? c : '#7d6a4c', dark: '#3b2c1c', light: '#e5d3a5' }; };
  const person = u => u.hid != null && V.S.people ? V.S.people.find(p => p.id === u.hid) : null;
  const nation = u => { if (u.nation === -2 && V.req && V.req.foe) return String(V.req.foe); const n = V.S.nations && V.S.nations.find(q => q.id === u.nation) || (u.nation === -2 && ISLE.Outside && ISLE.Outside.nation && ISLE.Outside.nation(V.S)); return n ? n.name : u.side === 'att' ? '쳐들어온 쪽' : '지키는 쪽'; };
  function face(u, css, mood) {
    if (u.prop) return el('span', { cls: 'bv-face', c: '#8d5f17' }, (() => { const c = blank(24, 24), x = cx(c); drawProp(x, 1, u, 12, 23); return show(c, 48); })());
    let p = person(u) || { id: 'x' + u.id, name: u.name, sex: u.sex, face: u.face, cls: u.cls, nation: u.nation, house: null, general: true, born: (V.S.year || 0) - 30 }; const N0 = p.ruler && V.S.nations && V.S.nations.find(q => q.id === p.nation); if (N0 && N0.era > 0 && N0.era < 5 && /공화국|민주국|독재|귀족정/.test(N0.gov)) p = Object.assign({}, p, { ruler: false, general: false });
    const fk = V.fk && V.fk[u.id]; let S0 = V.S; if (fk && fk.mv) { if (fk.sex) p = Object.assign({}, p, { sex: fk.sex }); S0 = Object.assign({}, V.S, { people: [], flags: { uiFace: { [p.id]: [fk.slot, fk.era] } } }); }
    let c = art('portrait', p, { era: u.era, mood, color: u.color, S: S0 });
    if (!c) { const f = sprite(u, false).idle(0).c; c = blank(24, 24); const hi = f.width / 32; cx(c).drawImage(f, 4 * hi, 0, 24 * hi, 24 * hi, 0, 0, 24, 24); }
    return el('span', { cls: 'bv-face', c: col(u).main, css: css !== 48 ? `width:${css + 4}px;height:${css + 4}px` : '' }, fill(c, css));
  }
  // 한 싸움에 나온 얼굴은 모두 다른 그림: 이름난 사람부터 제 얼굴, 겹치면 이 싸움 안에서만 빈 칸으로
  const SLOT = { m: [0, 2, 6, 14, 8, 10, 4, 12], f: [1, 3, 15, 9, 11, 5, 13] };
  function faces() {
    const v = V, used = new Set(), o = {}, rank = u => { const p = person(u); return p ? p.ruler ? 0 : u.boss ? 1 : 2 : 3; }; if (!ART().faceSlot) return o;
    for (const u of v.B.units.slice().sort((a, b) => rank(a) - rank(b))) { const p = person(u), sx = (p || u).sex === 'f' ? 'f' : 'm'; let slot = -1, era = u.era, mv = false, sex = null; if (p) { try { slot = ART().faceSlot(p, u.era, (v.S.year || 0) - p.born, v.S); if (p.fe != null && slot !== 7) era = p.fe; } catch (e) { } } if (slot < 0 || used.has(era + '_' + slot)) { mv = true; const pick = k => { const n = SLOT[k].length, f = p ? 0 : (u.face || 0) % 4; for (let i = 0; i < n; i++) { const s = SLOT[k][(i + f) % n]; if (!used.has(era + '_' + s)) return s; } return -1; }; let s = pick(sx); if (s < 0 && !p) { s = pick(sx === 'm' ? 'f' : 'm'); sex = sx === 'm' ? 'f' : 'm'; } if (s >= 0) slot = s; else if (slot < 0) slot = 0; } used.add(era + '_' + slot); o[u.id] = { slot, era, mv, sex }; }
    return o;
  }
  const fill = (c, css) => { const o = show(c, css); if (parseFloat(o.style.width) < css - 1) { o.style.width = o.style.height = css + 'px'; o.style.imageRendering = 'auto'; } return o; }; // 얼굴은 칸을 꽉 채움
  const foeOf = u => u.side !== (V.me || 'att'), fd = () => V.D || dpr();
  const hpBar = (hp, mhp, cut, foe) => { const f = Math.max(0, hp - (cut || 0)) / mhp; return el('div', { cls: 'bv-hp' }, el('i', { cls: (foe ? 'foe ' : '') + (f < .3 ? 'bad' : ''), css: `width:${f * 100}%` }), cut ? el('i', { cls: 'cut', css: `width:${Math.min(hp, cut) / mhp * 100}%` }) : null); };

  /* ───────── 유닛 그림: 코드 그림 32·128, 바깥 그림 64 모두 ───────── */
  const hiCache = lru(160), greyCache = lru(160), whiteCache = lru(60), dustCache = lru(40), fitCache = lru(160);
  function hires(name, color) { // 바깥 그림(가로로 여러 장도 됨) → 나라 색으로 바꾼 장들
    const im = ISLE.IMG && ISLE.IMG[name]; if (!im || !im.width || im.height < 48) return null; const k = name + JSON.stringify(color); const h0 = hiCache.get(k); if (h0) return h0;
    const src = ART().recolor ? ART().recolor(im, color) : im, n = Math.max(1, Math.round(im.width / im.height)), w = Math.floor(im.width / n), out = [];
    for (let i = 0; i < n; i++) { const c = blank(w, im.height); cx(c).drawImage(src, -i * w, 0); out.push(c); }
    const t = cx(blank(w, im.height)); t.drawImage(out[0], 0, 0); const d = t.getImageData(0, 0, w, im.height).data; let foot = im.height; find: for (let y = im.height - 1; y > 0; y--) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { foot = y + 1; break find; }
    out.foot = foot; hiCache.set(k, out); return out;
  }
  // 장 하나 = {c 캔버스, foot 발 높이, hi 64짜리인가, dx, dy, lie 누움}
  function sprite(u, big) {
    const base = 'unit_' + u.cls + '_' + u.era, id = (!big || !(ISLE.IMG && ISLE.IMG['big_' + u.cls + '_' + u.era + '_idle'])) && hires(base + '_idle', u.color);
    if (id) {
      const at = hires(base + '_attack', u.color) || id, z = 1, f = (l, i, dx, dy, lie) => ({ c: l[((i % l.length) + l.length) % l.length], foot: l.foot, hi: 1, dx: (dx || 0) * z, dy: (dy || 0) * z, lie }), n = big ? 6 : 4, push = big ? [0, -3, -5, 9, 6, 2] : [-2, 4, 3, 0];
      return { idle: i => f(id, id.length > 1 ? i : 0, 0, id.length < 2 && i % 4 > 1 ? 1 : 0), walk: i => f(id, i, 0, i % 2 ? -2 : 0), attack: i => f(i >= (big ? 2 : 1) && i < n - 1 ? at : id, at.length > 2 ? Math.floor(i * at.length / n) : 0, push[i], 0), hurt: () => f(id, 0, -4, 0), dead: i => { const wreck = u.cls === 'siege' && u.era || u.cls === 'fast' && u.era > 4; return Object.assign(f(id, 0, 0, 0, wreck ? .07 : big ? Math.min(1, (i + 1) / 3) : 1), { burnt: wreck }); } };
    }
    const s = (big ? ART().big : ART().unit)(u.cls, u.era, u.color, { sex: u.sex, boss: u.boss, face: u.face }), foot = big ? 90 : 30, g = l => i => ({ c: l[((i % l.length) + l.length) % l.length], foot });
    return { idle: g(s.idle), walk: g(big ? s.run : s.walk), attack: i => ({ c: s.attack[Math.min(Math.floor(i), s.attack.length - 1)], foot }), hurt: g(s.hurt), dead: i => ({ c: s.dead[Math.min(Math.floor(i), s.dead.length - 1)], foot }) };
  }
  function grey(c) { let g = greyCache.get(c); if (g) return g; g = blank(c.width, c.height); const x = cx(g); x.drawImage(c, 0, 0); const im = x.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; d[i] = l * .72 + 22; d[i + 1] = l * .72 + 22; d[i + 2] = l * .76 + 28; } x.putImageData(im, 0, 0); greyCache.set(c, g); return g; }
  function white(c) { let g = whiteCache.get(c); if (g) return g; g = blank(c.width, c.height); const x = cx(g); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fffbe6'; x.fillRect(0, 0, c.width, c.height); whiteCache.set(c, g); return g; }
  const dusty = c => { const k = c; let g = dustCache.get(k); if (g) return g; g = blank(c.width, c.height); const x = cx(g); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#d9c9a0'; x.fillRect(0, 0, c.width, c.height); dustCache.set(k, g); return g; };
  function half(c, n) { // 64짜리를 한 칸에 딱 맞게: n배(홀수) 키운 뒤 반으로
    let g = fitCache.get(c); if (g && g.n === n) return g; const a = blank(c.width * n, c.height * n), y = cx(a); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, a.width, a.height); g = blank(a.width / 2, a.height / 2); const x = cx(g); x.imageSmoothingEnabled = true; x.drawImage(a, 0, 0, g.width, g.height); g.n = n; fitCache.set(c, g); return g; }
  const hiK = (f, s, big) => !f.hi ? s : big ? Math.max(1, Math.round(s * 1.34)) : s * 32 / f.c.height; // 싸움터에서는 키가 한 칸을 넘지 않음
  // x,y = 발 가운데(그림 도트), s = 화면 배율(정수). 64짜리는 정수 배율 중 알맞은 것
  function blit(ctx, s, f, x, y, flip, o, big) {
    o = o || {}; let c = f.c; if (o.white) c = white(c); else if (o.dust) c = dusty(c); else if (o.grey || f.burnt) c = grey(c); const k = hiK(f, s, big); if (k % 1) c = half(c, s); const w = f.c.width * k, h = f.c.height * k;
    ctx.save(); ctx.globalAlpha = o.a == null ? 1 : o.a; ctx.translate(Math.round(x * s), Math.round(y * s)); if (flip) ctx.scale(-1, 1); if (o.rot) ctx.rotate(o.rot); if (o.sq) ctx.scale(2 - o.sq, o.sq); ctx.translate((f.dx || 0) * k, (f.dy || 0) * k); if (f.lie) { ctx.rotate(-Math.PI / 2 * f.lie); if (f.lie === 1) ctx.translate(Math.round(-h * .06), Math.round(h * .16)); }
    ctx.drawImage(c, Math.round(-w / 2), -f.foot * k, w, h); ctx.restore();
  }

  const tips = new WeakMap(), GUN = { musket: 1, rifle: 1, mg: 1, cannon: 1, shell: 1, tank: 1, missile: 1 };
  function tip(f, s, x, y, dir, big) { // 총구·포구 자리: 그림에서 가장 앞으로 나온 도트
    let t = tips.get(f.c); if (!t) { const w = f.c.width, h = f.c.height, g = cx(blank(w, h)); g.drawImage(f.c, 0, 0); const d = g.getImageData(0, 0, w, h).data; t = { x: w * .8, y: h * .5 }; find: for (let a = w - 1; a > 0; a--) for (let b = 0; b < h * .85; b++) if (d[(b * w + a) * 4 + 3] > 120) { t = { x: a + 1, y: b + 1 }; break find; } tips.set(f.c, t); }
    const k = hiK(f, s, big) / s; return { x: x + dir * (t.x - f.c.width / 2) * k, y: y + (t.y - f.foot) * k };
  }

  /* ───────── 도트 숫자·물건·효과 ───────── */
  const GL = { '0': [14, 17, 19, 21, 25, 17, 14], '1': [4, 12, 4, 4, 4, 4, 14], '2': [14, 17, 1, 6, 8, 16, 31], '3': [30, 1, 1, 14, 1, 1, 30], '4': [2, 6, 10, 18, 31, 2, 2], '5': [31, 16, 30, 1, 1, 17, 14], '6': [6, 8, 16, 30, 17, 17, 14], '7': [31, 1, 2, 4, 4, 8, 8], '8': [14, 17, 17, 14, 17, 17, 14], '9': [14, 17, 17, 15, 1, 2, 12], '+': [0, 4, 4, 31, 4, 4, 0], '-': [0, 0, 0, 31, 0, 0, 0] };
  function digits(ctx, s, str, x, y, color, z) { // 가운데 맞춤, z = 도트 크기(그림 도트)
    str = String(str); const w = str.length * 6 * z - z, p = [], q = z * s; let cx = Math.round((x - w / 2) * s); const cy = Math.round(y * s);
    for (const ch of str) { (GL[ch] || GL['-']).forEach((r, j) => { for (let i = 0; i < 5; i++) if (r >> (4 - i) & 1) p.push([cx + i * q, cy + j * q]); }); cx += 6 * q; }
    ctx.fillStyle = '#1e1420'; const o = Math.max(s, Math.round(q * .7)); for (const a of p) ctx.fillRect(a[0] - o, a[1] - o, q + 2 * o, q + 2 * o); ctx.fillStyle = color; for (const a of p) ctx.fillRect(a[0], a[1], q, q);
  }
  function label(ctx, s, t, x, y, px, color, D) { D = D || dpr(); ctx.font = `400 ${Math.round(px * D)}px ${V.font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'miter'; ctx.miterLimit = 2; ctx.lineWidth = 5 * D; ctx.strokeStyle = '#1e1420'; ctx.strokeText(t, x * s, y * s); ctx.fillStyle = color; ctx.fillText(t, x * s, y * s); }
  function drawProp(ctx, s, p, x, y) {
    const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round((x + a) * s), Math.round((y + b) * s), Math.round(w * s), Math.round(h * s)); };
    if (p.kind === 'store') { // 다리 달린 곳간
      R(-10, -5, 3, 5, '#2b1a14'); R(7, -5, 3, 5, '#2b1a14'); R(-9, -5, 1, 4, '#8a5a30'); R(8, -5, 1, 4, '#8a5a30'); R(-12, -16, 24, 12, '#2b1a14'); R(-11, -15, 22, 10, '#8f6034'); for (let i = 0; i < 5; i++) R(-11 + i * 5, -15, 1, 10, '#6d4528'); R(-3, -13, 7, 8, '#3b2418'); R(-2, -12, 5, 7, '#c99a4a'); R(-14, -18, 28, 4, '#2b1a14'); R(-13, -18, 26, 3, '#b98d3f'); R(-10, -21, 20, 4, '#2b1a14'); R(-9, -20, 18, 3, '#d8b05a'); R(-5, -23, 10, 3, '#efcf7e');
    } else { R(-15, -22, 30, 22, '#23140b'); for (let i = 0; i < 4; i++) { R(-14 + i * 7, -21, 6, 21, '#7d5228'); R(-14 + i * 7, -21, 1, 21, '#a9753f'); } R(-14, -17, 28, 2, '#5b6170'); R(-14, -6, 28, 2, '#5b6170'); R(-1, -21, 2, 21, '#23140b'); R(1, -12, 3, 3, '#d8b05a'); }
  }
  const FXC = { spark: ['#fffbe0', '#ffd75a', '#f08a30'], dust: ['#e8d8b0', '#c3a878', '#927652'], smoke: ['#f1ede0', '#cfcbc4', '#a4a2a6'], fire: ['#fff3a8', '#ffb53c', '#e2562a', '#8e2a24'], heal: ['#eaffd0', '#a4e070', '#5fa845'], stone: ['#c9c6ba', '#918f86', '#5d5b66'], blood: ['#fff', '#ffd2b0', '#c8604a'], dark: ['#77727c', '#55505e', '#3a3646'] };
  function Fx() { // 그림 도트 좌표의 작은 알갱이들
    const L = [], rnd = (a, b) => a + Math.random() * (b - a);
    return {
      L, add(o) { L.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, t: 0, life: .4, r: 1, c: 'spark' }, o)); },
      burst(x, y, c, n, sp, o) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, 1) * sp; this.add(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, c, life: rnd(.2, .5), r: rnd(1, 2.6) }, o, { vx: Math.cos(a) * v + (o && o.vx || 0), vy: Math.sin(a) * v * .8 + (o && o.vy || 0) })); } },
      boom(x, y, z) { this.add({ star: 1, x, y, life: .14, r: 20 * z }); this.burst(x, y, 'fire', 16 * z, 70 * z, { life: .45, r: 3 * z }); this.burst(x, y - 3, 'dark', 9 * z, 34 * z, { life: .9, r: 4 * z, vy: -22 }); this.burst(x, y, 'stone', 9 * z, 110 * z, { life: .6, r: 1.4, g: 220 }); },
      step(dt) { for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t >= p.life) { L.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } },
      draw(ctx, s) { for (const p of L) { const q = p.t / p.life, l = FXC[p.c] || FXC.spark; ctx.fillStyle = l[Math.min(l.length - 1, Math.floor(q * l.length))]; if (p.arc) { arc(ctx, s, p, q); continue; } if (p.star) { const z = p.r * (q < .5 ? 1 : .55), R = (a, b, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(Math.round(p.x + a - w / 2) * s, Math.round(p.y + b - h / 2) * s, Math.ceil(w) * s, Math.ceil(h) * s); }; for (const [k, m] of [['#e2562a', 1], ['#ffd24a', .72], ['#fffbe0', .42]]) { const d = p.d || 1; R(d * z * .5 * m, 0, z * 2 * m, z * .5 * m, k); R(d * z * .2, 0, z * .7 * m, z * 1.5 * m, k); R(d * z * .5, 0, z * m, z * m, k); } continue; } const r = Math.max(1, Math.round(p.r * (p.c === 'smoke' || p.c === 'dark' ? .7 + q * .9 : 1 - q * .6))), X = Math.round(p.x - r / 2), Y = Math.round(p.y - r / 2); if (r > 3) { ctx.fillRect((X + 1) * s, Y * s, (r - 2) * s, r * s); ctx.fillRect(X * s, (Y + 1) * s, r * s, (r - 2) * s); } else ctx.fillRect(X * s, Y * s, r * s, r * s); } }
    };
  }
  function arc(ctx, s, p, q) { // 칼 지나간 자국
    const n = 26, d = p.flip ? -1 : 1; for (let i = 0; i < n; i++) { const k = i / n; if (k > q * 2.2 || k < q * 1.6 - .6) continue; const a = p.th ? 0 : -1.9 + k * 2.7, x = p.th ? p.x + d * (k * p.r - p.r * .5) : p.x + d * Math.cos(a) * p.r, y = p.th ? p.y : p.y + Math.sin(a) * p.r * .85, w = Math.max(1, Math.round((p.th ? 2.4 : 4.2) * Math.sin(k * 3.14))); ctx.fillStyle = k > q * 1.7 ? '#fffdf0' : '#bfe0ea'; ctx.fillRect(Math.round(x - w / 2) * s, Math.round(y - w / 2) * s, w * s, w * s); }
  }
  // 무기: 무엇으로 치는가 (시대마다 다름)
  const WP = { melee: ['club', 'blade', 'blade', 'thrust', 'thrust', 'thrust', 'mg'], guard: ['thrust', 'thrust', 'thrust', 'grenade', 'thrust', 'mg', 'mg'], range: ['spear', 'arrow', 'bolt', 'musket', 'rifle', 'rifle', 'rifle'], fast: ['club', 'blade', 'thrust', 'blade', 'blade', 'tank', 'tank'], siege: ['torch', 'stone', 'boulder', 'cannon', 'cannon', 'shell', 'shell'], medic: ['club', 'club', 'club', 'blade', 'club', 'club', 'rifle'] };
  const WSK = { javelin: 'spear', grenade: 'grenade', arrows: 'arrow', suppress: 'mg', missile: 'missile', drone: 'drone', bayonet: 'thrust', fire: 'torch', stones: 'stone', smash: 'club', volley: 'musket', boulder: 'boulder' }, MANY = { arrows: 9, stones: 5, volley: 4, suppress: 12 };
  const WHI = { melee3: 'blade', guard3: 'thrust', fast5: 'mg', fast6: 'mg', siege5: 'tank', siege6: 'tank', siege1: 'boulder' }; // 바깥 그림이 든 무기
  function weapon(u, sk, far) { if (sk && WSK[sk]) return WSK[sk]; const hi = WHI[u.cls + u.era]; if (hi && ISLE.IMG && ISLE.IMG['unit_' + u.cls + '_' + u.era + '_idle']) return far && TOUCH[hi] ? (u.era > 2 ? 'musket' : 'spear') : hi; if (far) { if (u.cls === 'melee' || u.cls === 'guard') return u.era < 3 ? 'thrust' : u.era === 5 || u.cls === 'guard' && u.era > 4 ? 'mg' : 'rifle'; if (u.cls === 'fast' && u.era === 3) return 'musket'; } return WP[u.cls][u.era]; }
  const TOUCH = { club: 1, blade: 1, thrust: 1, torch: 1 }, HEAVY = { boulder: 1, cannon: 1, shell: 1, tank: 1, missile: 1, grenade: 1 };
  function muzzle(fx, w, x, y, d, z) { z = z || 1; if (GUN[w]) fx.add({ star: 1, x, y, d, life: w === 'mg' || w === 'rifle' ? .07 : .13, r: z * ({ musket: 9, rifle: 8, mg: 8, cannon: 17, shell: 16, tank: 16, missile: 12 }[w]) }); if (w === 'musket' || w === 'cannon') { fx.burst(x, y, 'fire', 7, 40, { life: .16, r: 3, vx: d * 60 }); for (let i = 0; i < (w === 'cannon' ? 22 : 12); i++) fx.add({ x: x + d * i, y: y + Math.random() * 6 - 3, vx: d * (12 + Math.random() * 34), vy: -5 - Math.random() * 14, c: 'smoke', life: .6 + Math.random() * .7, r: w === 'cannon' ? 6 : 4 }); } else if (w === 'rifle' || w === 'mg') fx.burst(x, y, 'spark', 5, 45, { life: .1, r: 2.6, vx: d * 50 }); else if (w === 'shell' || w === 'tank' || w === 'missile') { fx.burst(x, y, 'fire', 12, 60, { life: .22, r: 5, vx: d * 90 }); fx.burst(x, y, 'smoke', 12, 30, { life: .8, r: 5 }); } }
  function drawShot(ctx, s, p) { // 날아가는 것
    const d = p.d, X = Math.round(p.x), Y = Math.round(p.y), R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(X + (d < 0 ? -a - w : a)) * s, Math.round(Y + b) * s, w * s, h * s); };
    const w = p.w, z = p.z || 1; if (p.up != null) { ctx.save(); ctx.translate(X * s, Y * s); ctx.rotate(p.up); ctx.translate(-X * s, -Y * s); }
    if (w === 'arrow' || w === 'bolt' || w === 'spear') { const l = (w === 'spear' ? 22 : w === 'arrow' ? 14 : 9) * z | 0; R(-l, -1, l + 1, 3, '#2b1a14'); R(-l, 0, l, 1, '#c99a5a'); R(0, -1, 3, 3, '#e4e8ec'); if (w !== 'spear') R(-l, -1, 3, 3, '#f6efe0'); }
    else if (w === 'stone' || w === 'boulder' || w === 'cannon' || w === 'grenade') { const r = Math.max(2, (w === 'boulder' ? 11 : w === 'cannon' ? 7 : 5) * z | 0), a = w === 'cannon' || w === 'grenade' ? ['#1c1b28', '#45465a', '#8a8ea2'] : ['#3a3646', '#8a887f', '#cfccc0']; R(-r / 2, -r / 2 + 1, r, r - 2, a[0]); R(-r / 2 + 1, -r / 2, r - 2, r, a[0]); R(-r / 2 + 1, -r / 2 + 1, r - 2, r - 2, a[1]); R(-r / 4, -r / 2 + 1, Math.max(1, r / 3 | 0), Math.max(1, r / 3 | 0), a[2]); }
    else if (w === 'drone') { R(-6, -1, 12, 3, '#2a2c38'); R(-8, -3, 5, 1, '#c8ccd4'); R(3, -3, 5, 1, '#c8ccd4'); R(-1, 2, 2, 2, '#d8403a'); }
    else if (w === 'missile' || w === 'shell' || w === 'tank') { R(-6 * z, -1, 9 * z, 3, '#2a2c38'); R(-5 * z, 0, 7 * z, 1, '#a4a99a'); R(-11 * z, 0, 5 * z, 1, '#ffb53c'); } else { R(-16 * z, 0, 16 * z, 1, '#ffe9a0'); R(-3, 0, 4, 1, '#fff'); }
    if (p.up != null) ctx.restore();
  }

  /* ───────── 시계: 기다림은 전부 여기 ───────── */
  const sleep = ms => V && V.turbo ? Promise.resolve() : new Promise(r => { if (V) V.waits.push({ t: 0, ms, r }); });
  const tween = (ms, fn) => { if (V && V.turbo) { fn(1); return Promise.resolve(); } return new Promise(r => { if (V) V.waits.push({ t: 0, ms, fn, r }); }); };
  function frame(now) {
    const v = V; if (!v) return; v.raf = requestAnimationFrame(frame); const real = Math.min(.05, (now - v.last) / 1000 || 0); v.last = now;
    let dt = real * v.speed * (v.me && v.B.side !== v.me && !v.auto ? v.cut ? 1.4 : 2.6 : 1) * /* 상대 차례는 빨리 */ (v.cut && v.cut.skip ? 7 : 1) * (v.rush ? 40 : 1); v.time += real; if (v.rush) v.stop = 0; if (v.stop > 0) { v.stop -= dt; dt = 0; } /* 세게 맞은 순간 멈칫 */ let moved = v.waits.length > 0;
    for (const w of v.waits.slice()) { w.t += dt * 1000; if (w.fn) { const k = clamp(w.t / w.ms, 0, 1); try { w.fn(k); } catch (e) { console.error(e); } } if (w.t >= w.ms) { v.waits.splice(v.waits.indexOf(w), 1); w.r(); } }
    v.fx.step(dt); for (let i = v.floats.length - 1; i >= 0; i--) if ((v.floats[i].t += dt) > v.floats[i].life) v.floats.splice(i, 1); if (v.shake > 0) v.shake = Math.max(0, v.shake - dt * 22);
    if (v.st === 'idle' && v.me && !v.auto && !v.at && !v.B.over && (!v.int || v.int.ver !== v.B.ver)) { if (v.intV !== v.B.ver) { v.intV = v.B.ver; v.intT = v.time + .25; } else if (v.time > v.intT) { try { v.int = { ver: v.B.ver, l: BT().intent(v.B).filter(q => q.falls).map(q => ({ who: q.falls, by: q.uid })) }; } catch (e) { v.int = { ver: v.B.ver, l: [] }; } } }
    if (v.cut) { v.cut.fx.step(dt); v.cut.shake = Math.max(0, v.cut.shake - dt * 30); drawCut(); } else if (moved || v.fx.L.length || v.floats.length || (v.odd = !v.odd)) drawMap();
  }

  /* ───────── 싸움터 그리기 ───────── */
  const FLAT = { plain: '#9dab62', grass: '#7fa852', forest: '#4c7a42', hill: '#a89a62', water: '#3f86a8', bridge: '#9c7446', road: '#c4a672', wall: '#8b8a94', gate: '#8a6238', stairs: '#a5a3a6', house: '#a86a44', sand: '#dcc894', snow: '#e4ecf0', rock: '#77747c', camp: '#b98d4f', throne: '#c8604a', trench: '#6b5238', wire: '#8e8a72', rubble: '#8f867a', street: '#a8a39c' };
  function layout() { // 정수 배율이 많이 남으면 한 배 크게 그려 살짝 줄여 보임(작은 폰에서 칸이 작아지지 않게)
    const v = V, r = v.fieldEl.getBoundingClientRect(), D0 = dpr(), fit = Math.min(r.width * D0 / 256, r.height * D0 / 320); let s = Math.max(1, Math.floor(fit + .02)), D = D0; if (fit / s > 1.09) { s++; D = D0 * s / fit; }
    const W = Math.max(1, Math.round(r.width * D)), H = Math.max(1, Math.round(r.height * D)); v.s = s; v.D = D; v.cv.style.imageRendering = D === D0 ? '' : 'auto';
    v.cv.width = W; v.cv.height = H; v.cv.style.width = W / D + 'px'; v.cv.style.height = H / D + 'px'; v.T = 32 * v.s; v.ox = Math.floor((W - 8 * v.T) / 2); v.oy = Math.floor((H - 10 * v.T) / 2); v.mx = Math.ceil(Math.max(0, v.ox) / v.T); v.my = Math.ceil(Math.max(0, v.oy) / v.T); ground(); refresh(); drawMap();
  }
  function ground() {
    const v = V, B = v.B, w = 8 + 2 * v.mx, h = 10 + 2 * v.my, t = [], era = Math.max(B.era.att, B.era.def); const EDGE = { gate: 'plain', house: 'grass', throne: 'plain', camp: 'plain', bridge: 'water', stairs: 'plain' };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = x - v.mx, b = y - v.my, q = B.tiles[clamp(b, 0, 9) * 8 + clamp(a, 0, 7)]; t.push(a >= 0 && b >= 0 && a < 8 && b < 10 ? q : EDGE[q] || q); }
    v.g = v.g && v.g.width === w * 32 && v.g.height === h * 32 ? v.g : blank(w * 32, h * 32); const x = cx(v.g); x.imageSmoothingEnabled = false;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = art('tileAt', t, w, h, i, j, { season: B.season, era }); if (c) x.drawImage(c, i * 32, j * 32); else flat(x, t[j * w + i], i, j); }
    x.fillStyle = 'rgba(14,22,30,.46)'; const W = w * 32, H = h * 32, X = v.mx * 32, Y = v.my * 32; x.fillRect(0, 0, W, Y); x.fillRect(0, Y + 320, W, H); x.fillRect(0, Y, X, 320); x.fillRect(X + 256, Y, W, 320);
  }
  function flat(x, t, i, j) { x.fillStyle = FLAT[t] || '#9dab62'; x.fillRect(i * 32, j * 32, 32, 32); x.fillStyle = 'rgba(0,0,0,.13)'; for (let k = 0; k < 9; k++) x.fillRect(i * 32 + (k * 13 + i * 7) % 31, j * 32 + (k * 19 + j * 11) % 31, 2, 1); if (t === 'forest') for (let k = 0; k < 3; k++) { x.fillStyle = '#24462c'; x.fillRect(i * 32 + 3 + k * 9, j * 32 + 6 + k % 2 * 8, 12, 14); x.fillStyle = '#5f9a4c'; x.fillRect(i * 32 + 4 + k * 9, j * 32 + 7 + k % 2 * 8, 8, 8); } if (t === 'hill') { x.fillStyle = '#cbbd80'; x.fillRect(i * 32 + 4, j * 32 + 10, 22, 5); x.fillStyle = '#7a6d44'; x.fillRect(i * 32 + 2, j * 32 + 22, 28, 5); } }
  function cellBox(x, c, fill, edge, inset) { const v = V, X = v.ox + c.x * v.T, Y = v.oy + c.y * v.T, s = v.s, a = (inset || 1) * s; x.fillStyle = fill; x.fillRect(X + a, Y + a, v.T - 2 * a, v.T - 2 * a); x.fillStyle = edge; x.fillRect(X + a, Y + a, v.T - 2 * a, s); x.fillRect(X + a, Y + v.T - a - s, v.T - 2 * a, s); x.fillRect(X + a, Y + a, s, v.T - 2 * a); x.fillRect(X + v.T - a - s, Y + a, s, v.T - 2 * a); }
  function corners(x, c, color, k) { const v = V, s = v.s, X = v.ox + c.x * v.T, Y = v.oy + c.y * v.T, l = 9 * s, w = 2 * s, o = k * s, E = v.T; for (const [q, m] of [[s, '#1e1420'], [0, color]]) { x.fillStyle = m; for (const [a, b, dx, dy] of [[0, 0, 1, 1], [1, 0, -1, 1], [0, 1, 1, -1], [1, 1, -1, -1]]) { const px = X + a * E + dx * o, py = Y + b * E + dy * o; x.fillRect((dx > 0 ? px : px - l) - q, (dy > 0 ? py : py - w) - q, l + 2 * q, w + 2 * q); x.fillRect((dx > 0 ? px : px - w) - q, (dy > 0 ? py : py - l) - q, w + 2 * q, l + 2 * q); } } }
  function drawMap() {
    const v = V, B = v.B, x = v.cv.getContext('2d'), s = v.s, T = v.T; x.imageSmoothingEnabled = false; const sh = v.shake > 0 && !calm() ? Math.round(Math.sin(v.time * 70) * v.shake) * s : 0; x.setTransform(1, 0, 0, 1, sh, 0);
    x.drawImage(v.g, v.ox - v.mx * T, v.oy - v.my * T, v.g.width * s, v.g.height * s); const bl = Math.floor(v.time * 2.5) % 2;
    // 아주 옅은 칸 줄
    x.fillStyle = 'rgba(20,20,40,.13)'; for (let i = 0; i <= 8; i++) x.fillRect(v.ox + i * T, v.oy, s, 10 * T); for (let i = 0; i <= 10; i++) x.fillRect(v.ox, v.oy + i * T, 8 * T, s);
    const m = v.mark; if (m) { for (const c of m.blue) cellBox(x, c, 'rgba(90,170,255,.34)', 'rgba(216,236,255,.85)'); for (const c of m.heal) cellBox(x, c, 'rgba(70,170,70,.4)', '#c8faaa'); for (const c of m.tiles) cellBox(x, c, 'rgba(226,115,42,.38)', '#ffd9a0'); for (const c of m.red) { cellBox(x, c, 'rgba(226,44,32,.38)', '#ff3b28', 0); cellBox(x, c, 'rgba(0,0,0,0)', '#ffb09c', 1); } }
    const g = B.goal; if (g.cell && g.kind !== 'protect') { corners(x, g.cell, bl ? '#ffe27a' : '#e3ae45', 1); const ic = v.flag || (v.flag = art('icon', 'flag', 16)); if (ic) { const k = Math.max(1, Math.round(s / 2)); x.drawImage(ic, v.ox + g.cell.x * T + T - 16 * k, v.oy + g.cell.y * T, 16 * k, 16 * k); } }
    x.setTransform(1, 0, 0, 1, v.ox + sh, v.oy);
    for (const q of B.smoke) for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(226,224,216,${.5 + i % 2 * .16})`; const a = v.time * .8 + i * 1.3 + q.x, r = 9 + i % 3 * 3; x.fillRect(Math.round(q.x * 32 + 6 + i * 4 + Math.sin(a) * 3) * s, Math.round(q.y * 32 + 8 + (i * 7) % 15 + Math.cos(a) * 2) * s, r * s, (r - 3) * s); }
    for (const q of B.fires) for (let i = 0; i < 9; i++) { const t = (v.time * 1.7 + i * .37) % 1; x.fillStyle = FXC.fire[Math.min(3, t * 4 | 0)]; const r = Math.round(7 * (1 - t)) + 1; x.fillRect(Math.round(q.x * 32 + 4 + (i * 11) % 24) * s, Math.round(q.y * 32 + 28 - t * 20 - r) * s, r * s, r * s); }
    const L = B.props.map(p => ({ p, x: p.x, y: p.y, d: v.d[p.id] })).concat(B.units.map(u => ({ u, d: v.d[u.id], x: v.d[u.id].x, y: v.d[u.id].y }))).filter(q => q.d.a > 0).sort((a, b) => a.y - b.y);
    for (const q of L) {
      const d = q.d, cx = q.x * 32 + 16 + (d.dx || 0), cy = q.y * 32 + 30 + (d.dy || 0); if (q.p) { x.globalAlpha = d.a; drawProp(x, s, q.p, cx + (d.sh ? Math.round(Math.sin(v.time * 80)) * 2 : 0), cy); x.globalAlpha = 1; continue; }
      const u = q.u, c = col(u), R = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(Math.round(cx + a) * s, Math.round(cy + b) * s, w * s, h * s); };
      x.globalAlpha = d.a; const act = u.acted && u.side === B.side && !d.busy; // 발밑 둥근 자리: 편 색
      const base = act ? '#6b6d70' : c.main, lit = act ? '#8d8f92' : c.light; if (v.flags && v.flags.k === 'hold' && v.flags.side === u.side || B.stood && B.stood[u.side]) { const q = Math.floor(v.time * 3) % 2; R(-15, -5 - q, 30, 7 + 2 * q, '#1e1420'); R(-14, -4 - q, 28, 5 + 2 * q, '#ff3b28'); } R(-10, -4, 20, 5, '#1e1420'); R(-12, -3, 24, 3, '#1e1420'); R(-9, -3, 18, 3, base); R(-11, -2, 22, 1, base); R(-9, -3, 18, 1, lit);
      const fi = Math.floor(v.time * 5 + (u.x * 3 + u.id.charCodeAt(1))), f = v.spr[u.id][d.anim || 'idle'](d.anim ? d.f | 0 : fi); blit(x, s, f, cx + (d.sh ? Math.round(Math.sin(v.time * 80) * 2) : 0), cy - 1, d.flip, { a: d.a, grey: act || d.grey, white: d.white, dust: d.dust, rot: d.rot, sq: d.sq }); x.globalAlpha = 1;
    }
    for (const q of L) { // 막대와 표시는 맨 위
      const o = q.u || q.p, d = q.d; if (d.anim === 'dead' || d.a < 1) continue; const X = Math.round(q.x * 32 + (d.dx || 0)), Y = Math.round(q.y * 32 + 28 + (d.dy || 0)), k = clamp(d.hp / o.mhp, 0, 1), R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect((X + a) * s, (Y + b) * s, w * s, h * s); }; const mine = o.side === (v.me || 'att');
      if (o.kind === 'gate' && k === 1) continue; R(q.p ? 3 : 9, 0, q.p ? 26 : 22, 4, '#1e1420'); R(q.p ? 4 : 10, 1, q.p ? 24 : 20, 2, '#5a4a4c'); R(q.p ? 4 : 10, 1, Math.max(d.hp > 0 ? 1 : 0, Math.round((q.p ? 24 : 20) * k)), 2, k < .3 && bl ? '#fff3c4' : mine ? '#6fd84c' : '#e8453a'); { const lk = m && m.by.get(o.id); if (lk && lk.dmg && bl) { const wd = q.p ? 24 : 20, a = Math.round(wd * k), c = Math.min(a, Math.max(1, Math.round(wd * lk.dmg / o.mhp))); R((q.p ? 4 : 10) + a - c, 1, c, 2, '#fff3c4'); } } if (q.p) continue;
      const u = q.u, kk = Math.max(1, Math.round(s / 2)), ic = v.ic[u.cls] || (v.ic[u.cls] = art('icon', u.cls, 16)), b = 16 * kk + 2 * s; if (ic) { x.fillStyle = '#1e1420'; x.fillRect(X * s, (Y + 4) * s - b, b, b); x.fillStyle = mine ? '#f1e2bd' : '#f0b49a'; x.fillRect(X * s + s, (Y + 5) * s - b, b - 2 * s, b - 2 * s); x.drawImage(ic, X * s + s, (Y + 5) * s - b, 16 * kk, 16 * kk); }
      if (!mine && u.star > 1) for (let i = 0; i < 2; i++) STAR9(x, (X + 14 + i * 9) * s, (Y - 9) * s, s);
      if (!u.boss && B.vice && B.vice[u.side] === u.id) { const c = crown(1), z = Math.max(1, Math.round(s * .6)); if (c) x.drawImage(c, (X + 32) * s - 18 * z, (Y - 30) * s, 18 * z, 18 * z); }
      (u.buffs || []).slice(0, 2).forEach((bf, i) => { // 걸린 효과: 방패·위 화살표·아래 화살표·과녁 모양
        const g = { rally: ['..k..', '.kyk.', 'kyyyk', '.kyk.', '.kkk.'], pin: ['.kkk.', '.krk.', 'krrrk', '.krk.', '..k..'], mark: ['kk.kk', 'krkrk', '.krk.', 'krkrk', 'kk.kk'] }[bf.k] || ['kkkkk', 'kbbbk', 'kbbbk', '.kbk.', '..k..'], C = { k: '#1e1420', y: '#f7d469', r: '#ff6a4c', b: '#4f8fd0', w: '#fff3dc' }; g.forEach((l, y) => { for (let a = 0; a < 5; a++) if (l[a] !== '.') R(1 + a, -26 + i * 7 + y, 1, 1, C[l[a]]); });
      });
    }
    x2(x, sh); if (v.cur && v.st !== 'over') ring(x, v.cur); marks(x, L); if (v.finger && v.st === 'idle') { x2(x, sh); corners(x, v.finger, bl ? '#fff' : '#ffe27a', bl ? -2 : 1); hand(x, v.finger); }
    x.setTransform(1, 0, 0, 1, v.ox + sh, v.oy); for (const p of v.shots) drawShot(x, s, p); v.fx.draw(x, s);
    for (const f of v.floats) { const up = Math.min(1, f.t * 5) * 11, Y = f.y - up; if (f.num) digits(x, s, f.txt, f.x, Y, f.c, f.z || 1); else label(x, s, f.txt, clamp(f.x, 30, 226), Y, 15, f.c, v.D); }
    x.setTransform(1, 0, 0, 1, 0, 0); if (B.weather !== 'clear' && !calm()) { const W = v.cv.width / s, H = v.cv.height / s; x.fillStyle = B.weather === 'rain' ? 'rgba(200,225,245,.6)' : '#f8fbff'; for (let i = 0; i < 46; i++) { const sp = B.weather === 'rain' ? 330 : 26 + i % 5 * 6, y = (i * 53.7 + v.time * sp) % H, X = (i * 97.3 + (B.weather === 'rain' ? -y * .18 : Math.sin(v.time + i) * 7) + W) % W; x.fillRect(Math.round(X) * s, Math.round(y) * s, s * (B.weather === 'rain' || i % 3 ? 1 : 2), s * (B.weather === 'rain' ? 6 : i % 3 ? 1 : 2)); } }
  }
  const x2 = (x, sh) => { x.setTransform(1, 0, 0, 1, sh, 0); return x; };
  function link(x, a, b) { const v = V, s = v.s, n = Math.max(4, Math.hypot(a.x - b.x, a.y - b.y) * 4 | 0); for (let i = 1; i <= n; i++) { const k = (i + v.time * 3 % 1) / (n + 1), X = v.ox + (a.x + (b.x - a.x) * k + .5) * v.T, Y = v.oy + (a.y + (b.y - a.y) * k + .5) * v.T; x.fillStyle = '#1e1420'; x.fillRect(X - 3 * s, Y - 3 * s, 5 * s, 5 * s); x.fillStyle = '#ffb03c'; x.fillRect(X - 2 * s, Y - 2 * s, 3 * s, 3 * s); } }

  /* ───────── 머리 위 그림: 해골·칼 둘·금 간 방패, 대장 이름, 금 간 하트 ───────── */
  const crown = k => { const v = V, a = v.cr || (v.cr = [art('icon', 'crown', 16)]); if (k && !a[1] && a[0]) { const g = blank(18, 18), x = cx(g), t = blank(16, 16), y = cx(t); y.drawImage(grey(a[0]), 0, 0); y.globalCompositeOperation = 'source-atop'; y.fillStyle = 'rgba(120,205,255,.55)'; y.fillRect(0, 0, 16, 16); const d = blank(16, 16), z = cx(d); z.drawImage(a[0], 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#10131c'; z.fillRect(0, 0, 16, 16); for (const [i, j] of [[0, 1], [2, 1], [1, 0], [1, 2]]) x.drawImage(d, i, j); x.drawImage(t, 1, 1); a[1] = g; } return a[k ? 1 : 0]; };
  // 머리 위 그림: 해골 / 굵은 주먹(세게) / 되돌아오는 화살표(내가 되맞음). 16칸 도트
  const ART16 = {
    strong: ['................', '...kkk.kkkk.....', '..kwwwkwwwwkkk..', '..kwwwkwwwwkwwk.', '.kkwwwkwwwwkwwwk', 'kwwkwwkwwwwkwwwk', 'kwwkssksssskwwwk', 'kwwwkkkkkkkksssk', 'kwwwwwwwwwkkkkkk', 'kswwwwwwwwwwwwwk', 'ksswwwwwwwwwwwsk', '.kssswwwwwwwwssk', '..kssssssssssssk', '...kkkkkkkkkkkk.', '...krrrrrrrrrrk.', '...kkkkkkkkkkkk.'],
    bad: ['....kk..........', '...kwk..........', '..kwwk..........', '.kwwwkkkkkk.....', 'kwwwwwwwwwwkk...', 'kwwwwwwwwwwwwk..', '.kwwwkkkkwwwwwk.', '..kwwk...kkwwwk.', '...kwk.....kwwwk', '....kk.....kwwwk', '...........kwwwk', '...kkkkkkkkwwwk.', '..kwwwwwwwwwwwk.', '..kwwwwwwwwwkk..', '..kwwwwwwwkk....', '...kkkkkkk......'] };
  const INK = { strong: { k: '#1b1220', w: '#ffe9c4', s: '#d99a62', r: '#c8302a' }, bad: { k: '#1b1220', w: '#fff4e0' } }, TAG = { kill: '#ffe08a', strong: '#3f9a3c', bad: '#d8382c' };
  function glyph(x, k, X, Y, z) { if (k === 'kill') { const c = art('icon', 'skull', 16); if (c) x.drawImage(c, X, Y, 16 * z, 16 * z); return; } ART16[k].forEach((l, j) => { for (let i = 0; i < 16; i++) if (l[i] !== '.') { x.fillStyle = INK[k][l[i]]; x.fillRect(X + i * z, Y + j * z, z, z); } }); }
  function tag(x, k, X, Y, z) { // 가운데 X, 위 Y, z = 그림 한 도트. 크기 16z+4테두리
    const b = Math.max(1, Math.round(z * .75)), w = 16 * z + 4 * b; x.fillStyle = '#1b1220'; x.fillRect(X - w / 2, Y, w, w); x.fillStyle = TAG[k]; x.fillRect(X - w / 2 + b, Y + b, w - 2 * b, w - 2 * b); glyph(x, k, X - 8 * z, Y + 2 * b, z); return w; }
  const STAR9 = (x, X, Y, z) => ['....k....', '...kok...', '.kkoookk.', 'koooooook', '.koooook.', '.koooook.', 'koookoook', 'kokk.kkok', '.k.....k.'].forEach((l, j) => { for (let i = 0; i < 9; i++) if (l[i] !== '.') { x.fillStyle = l[i] === 'k' ? '#1b1220' : '#ffd021'; x.fillRect(X + i * z, Y + j * z, z, z); } });
  const HEART = ['.oo...oo.', 'orro.orro', 'orrr.orrro', 'orrro.rrro', '.orr.orro.', '..orr.ro..', '...o.ro...', '....oo....'];
  function marks(x, L) { // 맨 위에 그리는 것들. 좌표는 화면 도트
    const v = V, B = v.B, s = v.s, T = v.T, D = v.D, m = v.mark, busy = v.st !== 'idle', at = (a, b) => L.find(q => q.x === a && q.y === b), W = v.cv.width, bl = Math.floor(v.time * 2.5) % 2; v.hits = []; x.setTransform(1, 0, 0, 1, 0, 0); const big = Math.max(1, Math.round(s * 1.2)), pos = d => [v.ox + (d.x + .5) * T + (d.dx || 0) * s, v.oy + d.y * T + (d.dy || 0) * s];
    if (m) for (const c of m.star) { const q = art('icon', 'star', 16), z = Math.max(1, Math.round(s * .5)); if (q) x.drawImage(q, v.ox + c.x * T + T - 16 * z - 2 * s, v.oy + c.y * T + 2 * s, 16 * z, 16 * z); }
    if (m) for (const c of m.tiles) { const q = art('icon', c.tile === 'bridge' ? 'melee' : 'fire', 16); if (q) x.drawImage(q, v.ox + c.x * T + (T - 16 * s) / 2, v.oy + c.y * T + (T - 16 * s) / 2, 16 * s, 16 * s); }
    if (m) for (const c of m.heal) { const q = pos(v.d[c.id]), i = art('icon', 'heart', 16); if (i) { x.fillStyle = '#1b1220'; x.fillRect(q[0] - 9 * s, q[1] - 12 * s, 18 * s, 18 * s); x.fillStyle = '#cfe8c0'; x.fillRect(q[0] - 8 * s, q[1] - 11 * s, 16 * s, 16 * s); x.drawImage(i, q[0] - 8 * s, q[1] - 11 * s, 16 * s, 16 * s); } }
    if (!busy && v.int && v.int.ver === B.ver) for (const f of v.int.l) { const a = v.d[f.by], d = v.d[f.who]; if (!a || !d || d.hp <= 0) continue; const p = pos(a), q = pos(d), n = Math.max(4, Math.round(Math.hypot(a.x - d.x, a.y - d.y) * 3)); for (let i = 1; i < n; i++) { x.fillStyle = '#1e1420'; const X = p[0] + (q[0] - p[0]) * i / n, Y = p[1] + T / 2 + (q[1] - p[1]) * i / n; x.fillRect(X - 1.5 * s, Y - 1.5 * s, 3 * s, 3 * s); x.fillStyle = '#ff5a48'; x.fillRect(X - s, Y - s, 2 * s, 2 * s); } }
    for (const q of L) {
      const o = q.u; if (!o || q.d.anim === 'dead' || q.d.a < 1) continue; const p = pos(q.d), mine = o.side === (v.me || 'att'), lk = m && m.by.get(o.id); let top = p[1] - s;
      if (lk && lk.mark && !mine) { const over = at(q.x, q.y - 1), h = 16 * big + 4 * Math.max(1, Math.round(big * .75)), sm = over || p[1] + s - h < 0; if (sm) { const z = Math.max(1, Math.round(s * .8)), w = tag(x, lk.mark, p[0] + T / 2 - 10 * z, p[1] - 3 * s, z); v.hits.push({ id: o.id, x: p[0] + T / 2 - 10 * z - w / 2, y: p[1] - 3 * s, w }); top -= 3 * s; } else { top = p[1] + s - h; tag(x, lk.mark, p[0], top, big); v.hits.push({ id: o.id, x: p[0] - Math.max(h, 44 * D) / 2, y: top - Math.max(0, 44 * D - h), w: Math.max(h, 44 * D) }); } }
      if (!busy && v.int && v.int.ver === B.ver && bl && v.int.l.some(f => f.who === o.id)) HEART.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') { x.fillStyle = l[i] === 'o' ? '#1e1420' : '#ff4a4a'; x.fillRect(p[0] + (i - 5) * 1.6 * s, p[1] + (j * 1.6 - 9) * s, Math.ceil(1.6 * s), Math.ceil(1.6 * s)); } });
      if (v.flags && v.flags.side === o.side) { if (v.flags.k === 'yield') { x.fillStyle = '#4a2a16'; { const up = Math.min(3, Math.floor((v.time - v.flags.t) * 10)), y = p[1] + (16 - up * 10) * s; x.fillRect(p[0] + 7 * s, y, 2 * s, 30 * s); x.fillStyle = '#1b1220'; x.fillRect(p[0] + 8 * s, y - s, 16 * s, 11 * s); x.fillStyle = '#fff'; x.fillRect(p[0] + 9 * s, y + (bl ? s : 0), 14 * s, 9 * s - (bl ? s : 0)); } } }
      const nm = o.boss; if (nm && !(v.flags && v.flags.side === o.side && v.flags.k !== 'heir')) { // 대장 이름(늘), 나머지는 처음 2초만
        const px = (o.boss ? 18 : 14) * D, ci = o.boss && crown(0), cz = ci ? Math.max(1, Math.round(px * 1.15 / 16)) * 16 : 0; x.font = `400 ${Math.round(px)}px ${v.font}`; const w = x.measureText(o.name).width, all = w + (cz ? cz + 3 * D : 0), X = clamp(p[0] - all / 2, 4 * D, W - all - 4 * D); let Y = top - px * .62; if (Y < px * .7 || (at(q.x, q.y - 1) && !at(q.x, q.y + 1))) Y = p[1] + T + px * .72; Y = Math.min(Y, v.cv.height - px * .7);
        if (cz) x.drawImage(ci, X, Math.round(Y - cz * .55), cz, cz); label(x, 1, o.name, X + all - w / 2, Y, o.boss ? 18 : 14, o.boss ? '#ffe88a' : '#fff2d8', D); }
      if (v.flags && v.flags.k === 'heir' && v.flags.id === o.id) label(x, 1, '새 대장!', clamp(p[0], 50 * D, W - 50 * D), Math.max(14 * D, top - 40 * D), 23, '#ffe88a', D);
    }
    if (v.time < v.names) { const R = [], ps = L.filter(z => z.d.a >= 1).map(z => pos(z.d)), bs = L.filter(z => z.u && z.u.boss).map(z => pos(z.d)); for (const q of L) { const o = q.u; if (!o || o.boss || o.hid == null || q.d.a < 1) continue; const p = pos(q.d), w = [...o.name].length * 15 * D; for (const Y of [p[1] - 7 * D, p[1] + T + 9 * D]) { const X = clamp(p[0], w / 2, W - w / 2); if (R.some(z => Math.abs(z[0] - X) < (z[2] + w) / 2 && Math.abs(z[1] - Y) < 17 * D) || ps.some(z => Math.abs(z[0] - X) < T * .8 && Y > z[1] + 4 * D && Y < z[1] + T - 4 * D) || bs.some(z => Math.abs(z[0] - X) < T * 1.6 && (Math.abs(z[1] - 12 * D - Y) < 19 * D || Math.abs(z[1] + T + 12 * D - Y) < 19 * D))) continue; R.push([X, Y, w]); label(x, 1, o.name, X, Y, 14, '#fff2d8', D); break; } } } // 나머지 이름은 처음 2초만, 겹치면 안 그림
    if (v.at && !busy) { const X = v.ox + (v.at.x + .5) * T, Y = v.oy + (v.at.y + 1) * T; label(x, 1, '쉬기', X, Math.min(Y + 9 * D, v.cv.height - 9 * D), 15, '#fff', D); }
  }
  function ring(x, c) { const v = V, s = v.s, w = 2 * s, X = v.ox + c.x * v.T - s, Y = v.oy + c.y * v.T - s, W = v.T + 2 * s; for (const [o, k] of [[s, '#1b1220'], [0, '#ffd021']]) { x.fillStyle = k; x.fillRect(X - o, Y - o, W + 2 * o, w + 2 * o); x.fillRect(X - o, Y + W - w - o, W + 2 * o, w + 2 * o); x.fillRect(X - o, Y - o, w + 2 * o, W + 2 * o); x.fillRect(X + W - w - o, Y - o, w + 2 * o, W + 2 * o); } }

  /* ───────── 위 한 줄과 아래 ───────── */
  const FATE = { yield: '잡으면 항복!', run: '잡으면 도망!', last: '잡으면 승리!', heir: '잡으면 새 대장!' };
  function goalLine() { const v = V, B = v.B, g = B.goal, a = v.me || 'att', f = BT().bossFate && BT().bossFate(B, other(a)), b = B.units.find(u => u.alive && u.boss && u.side === other(a)); const t = f && b ? f.k === 'hold' ? `${J(b.name, '을', '를')} 잡아도 버팀!` : `${J(b.name, '을', '를')} ${FATE[f.k]}` : B.rv === 2 ? '남은 적을 모두 잡기!' : g.kind === 'hold' ? `깃발 자리 세 번 차지 ${g.score[a]}:${g.score[other(a)]}` : g[a]; return { t, sub: B.rv === 2 && (g.kind === 'seize' || g.kind === 'protect') ? g[a] : '', ic: g.kind === 'seize' || g.kind === 'hold' || g.kind === 'escape' ? 'flag' : g.kind === 'protect' ? 'food' : 'crown' }; }
  function head() {
    const v = V, B = v.B, q = goalLine(), k = q.t + q.sub + B.turn + v.root.clientWidth; if (v.headK === k || B.over) return; v.headK = k; const t = el('span', {}, q.t), n = B.maxTurn; v.goalEl.replaceChildren(...(q.sub ? [el('small', {}, q.sub)] : []), t);
    v.dotsEl.style.gridTemplateColumns = `repeat(${n > 6 ? 6 : 3},9px)`; v.dotsEl.setAttribute('aria-label', `차례 ${B.turn}/${n}`); v.dotsEl.replaceChildren(...Array.from({ length: n }, (_, i) => el('i', { cls: i < B.turn ? 'on' : '' }))); const c = icon(q.ic, 32); v.icEl.replaceChildren(...(c ? [c] : [])); t.style.fontSize = ''; for (let z = 20; z > 13 && t.offsetWidth > v.goalEl.clientWidth - 6; z--) t.style.fontSize = z + 'px';
  }
  const btn = (t, f, o) => { o = o || {}; return el('button', { cls: 'btn ' + (o.cls || ''), on: f, disabled: o.off, id: o.id, 'aria-pressed': o.on == null ? null : String(o.on) }, o.ic ? icon(o.ic, o.iz) : null, t); };
  const star = z => { const c = blank(9, 9); STAR9(cx(c), 0, 0, 1); return show(c, z || 18, 'ic'); }, vetRow = n => n ? el('span', { cls: 'bv-vet', role: 'img', 'aria-label': `경험 별 ${n}` }, Array.from({ length: n }, () => star(16))) : null;
  const mainSk = u => u.skills[0], lit = u => { const B = V.B, k = mainSk(u); if (!k || u.acted || u.guts < BT().skillCost(B, k)) return false; if (BT().look(B, u, k, V.at || null).length) return true; return tileSk(u).length > 0; };
  const tileSk = u => { const o = []; for (const k of u.skills.slice(1)) { const s = BT().skillInfo(k); if (s && s.k === 'tile') for (const l of BT().look(V.B, u, k, V.at || null)) o.push(Object.assign({ skill: k }, l)); } return o; };
  function refresh() { // 아래: 얼굴 줄 + 특기, 단추 셋
    const v = V; if (!v || v.over) return; if (!v.playing) head(); const B = v.B, a = v.me || 'att', us = B.units.filter(u => u.side === a), busy = v.st !== 'idle', rw = v.lowEl.clientWidth || v.root.clientWidth, sw = v.me ? matchMedia('(max-width:379px)').matches ? 90 : 110 : 0, fw = Math.max(36, Math.min(v.root.clientHeight < 700 ? 48 : 66, Math.floor((rw - 16 - sw) / us.length) - 12)), u = v.sel, can = !busy && u && !v.auto && lit(u);
    const fb = us.map(q => el('button', { cls: 'bv-fb' + (!busy && u === q ? ' on' : '') + (q.alive ? q.acted && B.side === a ? ' done' : '' : ' dead'), 'data-u': q.id, css: `width:${fw + 8}px`, 'aria-label': q.name, on: () => { if (v.st === 'idle') tapUnit(q); } }, el('span', { cls: 'f' }, faceOf(q, fw), vetRow(q.star), q.alive ? null : el('span', { cls: 'x' }, icon('skull', 32))), hpBar(q.alive ? q.hp : 0, q.mhp, 0, !v.me && q.side !== a), fitName(q.hid == null ? ISLE.clsName(q.cls, q.era) : q.name, fw + 8)));
    const low = [el('div', { cls: 'bv-us' }, el('div', { cls: 'bv-fl' }, fb), v.me ? btn('특기', () => { v.skOn = !v.skOn; look(); if (v.skOn) { const s = BT().skillInfo(mainSk(u)); say1([`${s.name}`, s.d + (tileSk(u).length ? '. 숲이나 다리도 누를 수 있어요' : '')]); } else hush(); refresh(); }, { cls: 'bv-sb', ic: 'fire', iz: 32, off: !can, on: v.skOn && can ? true : null, id: 'bv-skill' }) : null),
      el('div', { cls: 'bv-g' }, v.me ? [btn('무르기', undo, { off: v.auto || (busy ? !v.mine : !canUndo()), id: 'bv-undo' }), btn(v.auto ? '직접' : '자동', () => { v.auto = !v.auto; drop(); if (v.auto) { v.st = 'busy'; run(); } refresh(); }, { on: v.auto ? true : null, id: 'bv-auto' }), btn('차례 끝', endTap, { cls: 'main' + (!busy && !u ? ' bv-glow' : ''), off: busy || v.auto, id: 'bv-end' })]
        : [btn(`${v.speed}배`, () => { v.speed = LAST.speed = v.speed === 1 ? 2 : v.speed === 2 ? 4 : 1; refresh(); }, { id: 'bv-speed' }), btn(v.cutOn ? '장면 켬' : '장면 끔', () => { v.cutOn = LAST.cut = !v.cutOn; refresh(); }, { id: 'bv-cutin' }), btn('끝내기', () => { v.fast = true; refresh(); }, { cls: 'main', off: v.fast, id: 'bv-fast' })])];
    v.lowEl.replaceChildren(...low); const h1 = v.lowEl.offsetHeight; if (v.lowH && h1 !== v.lowH) layoutSoon(); v.lowH = h1;
  }
  const layoutSoon = () => { const v = V; if (v.lay) return; v.lay = 1; requestAnimationFrame(() => { if (V === v) { v.lay = 0; layout(); } }); };
  const fitName = (t, w) => { const n = [...t].reduce((a, c) => a + (c === ' ' ? .4 : 1), 0), z = Math.max(13, Math.min(17, Math.floor(w / n))); return el('b', { css: `font-size:${z}px` + (z * n > w ? `;letter-spacing:${Math.max(-2, (w - z * n) / n - .2)}px` : '') }, t); };
  function faceOf(u, css) { const v = V, k = u.id + css, c = v.fc || (v.fc = {}); const e = c[k] || (c[k] = face(u, css)); return e; }

  /* ───────── 까닭 한 줄 ───────── */
  function hush() { const v = V; if (v.tellEl) { v.tellEl.remove(); v.tellEl = null; } }
  function say1(l, u) { const v = V; hush(); v.tellEl = el('div', { cls: 'bv-tell px' }, u ? face(u, 48) : null, el('div', {}, l.filter(Boolean).map((t, i) => el('p', {}, i ? t : el('b', {}, t))))); v.fieldEl.append(v.tellEl); const lo = u && u.y > 6 && !foeOf(u); if (lo) { v.tellEl.style.bottom = 'auto'; v.tellEl.style.top = '8px'; } }
  function about(u) { // 길게 누르거나 안 닿는 적을 누르면
    const v = V, B = v.B, l = v.mark && v.mark.by.get(u.id), n = [], cl = u.prop ? '' : ISLE.clsName(u.cls, u.era); if (u.prop) n.push(`${u.name} ${u.hp}/${u.mhp}`); else n.push(`${u.name}${u.name.startsWith(cl) ? '' : ', ' + cl} ${u.hp}/${u.mhp}`);
    if (l && l.dmg) { const f = BT().forecast(B, v.sel, u, { x: l.cell.x, y: l.cell.y, skill: v.skOn ? mainSk(v.sel) : null }); n.push((f.kill ? '치면 쓰러져요. ' : `치면 -${l.dmg}` + (l.back ? `, 나도 -${l.back}. ` : '. ')) + (f.notes[0] && f.notes[0] !== '힘이 비슷함' ? f.notes[0] + '.' : '')); } else if (foeOf(u) && !u.prop && v.sel) n.push('지금은 안 닿아요. 파란 칸으로 다가가요.');
    const bf = u.boss && foeOf(u) && BT().bossFate(B, u.side); if (bf) n.push(bf.why); else if (u.star) { const p = person(u), c = p && p.vet; n.push((c ? `싸움 ${c}번을 겪었어요. ` : '') + (u.star > 1 ? '불리해도 안 밀려요.' : '불리해도 덜 밀려요.')); } else if (foeOf(u) && B.vice && B.vice[u.side] === u.id) n.push('부장이에요. 대장이 쓰러지면 이어받아요.'); const t = u.prop ? null : BT().coverAt(B, B.tiles[key(u)]); if (t) n.push(`${BT().tileInfo(B.tiles[key(u)]).name}에 숨어 덜 다쳐요.`); say1(n.slice(0, 3), u.prop ? null : u);
  }

  /* ───────── 고르기 ───────── */
  const drop = () => { const v = V; if (v.at && v.sel) { const d = v.d[v.sel.id]; d.x = v.sel.x; d.y = v.sel.y; } v.sel = null; v.at = null; v.skOn = false; v.mark = null; v.cur = null; v.finger = null; hush(); };
  function look() { // 지금 사람이 할 수 있는 일을 한 번에 셈
    const v = V, B = v.B, u = v.sel; v.mark = null; v.finger = null; if (!u) return; const k = v.skOn ? mainSk(u) : null, l = BT().look(B, u, k, v.at || null), by = new Map(), m = v.mark = { by, blue: [], red: [], heal: [], tiles: v.skOn ? tileSk(u) : [], star: [], self: null };
    for (const q of l) { const o = BT().unit(B, q.id); if (q.self) m.self = q; else if (q.heal != null) { if (q.heal > 0) m.heal.push(Object.assign({ x: o === u ? (v.at || u).x : o.x, y: o === u ? (v.at || u).y : o.y }, q)); } else { by.set(q.id, q); m.red.push({ x: o.x, y: o.y }); } }
    if (!k && u.cls === 'medic') for (const q of BT().look(B, u, 'heal', v.at || null)) { const o = BT().unit(B, q.id); if (q.heal > 0) m.heal.push(Object.assign({ x: o.x, y: o.y }, q)); } if (m.self) m.heal.push({ id: u.id, x: (v.at || u).x, y: (v.at || u).y, self: 1 });
    if (!v.at) { m.blue = BT().moves(B, u).filter(c => c.x !== u.x || c.y !== u.y); if (u.rng[0] === 1 && !u.setup) for (const c of m.blue) if (B.units.some(e => e.alive && e.side !== u.side && Math.abs(e.x - c.x) + Math.abs(e.y - c.y) === 1 && B.units.some(a => a.alive && a !== u && a.side === u.side && a.x === 2 * e.x - c.x && a.y === 2 * e.y - c.y))) m.star.push(c); }
    v.cur = v.at || u; if (T.on) { const e = l.find(q => by.has(q.id)), o = e && BT().unit(B, e.id); if (o) v.finger = { x: o.x, y: o.y }; else if (!v.at) { const p = BT().aiNext(B, v.me), g = m.blue.slice().sort((a, b) => near(a) - near(b))[0]; v.finger = p && p.uid === u.id && (p.move.x !== u.x || p.move.y !== u.y) ? p.move : g || null; } }
  }
  const near = c => Math.min(...V.B.units.filter(u => u.alive && u.side !== V.me).map(u => Math.abs(u.x - c.x) + Math.abs(u.y - c.y)));
  function choose(u) { const v = V; drop(); v.sel = u || null; v.st = 'idle'; if (u) look(); refresh(); }
  function next() { // 칠 수 있는 사람부터, 없으면 남은 사람. 다 움직였으면 [차례 끝]이 반짝임(저절로 안 넘김)
    const v = V; if (!v) return; const B = v.B; if (B.over) return finish(); if (B.ask) return askBoss(); if (v.auto) { v.st = 'busy'; refresh(); return run(); } const l = B.units.filter(u => u.alive && u.side === v.me && !u.acted); choose(l.find(u => BT().look(B, u).some(q => q.mark !== 'bad')) || l[0]);
  }
  // 첫 싸움 손가락: 누를 곳을 가리킴. 세 번 해 보면 끝
  const T = { get on() { return !!(V && V.tut && !V.auto); }, end() { V.tut = 0; V.finger = null; try { localStorage.setItem('isle_bv_seen', '1'); } catch (e) { } } };
  const HAND = ['...oo......', '..owwo.....', '..owwo.....', '..owwooo...', '..owwowwoo.', 'oo.owwwwwwo', 'owoowwwwwwo', 'owwwwwwwwwo', '.owwwwwwwo.', '..owwwwwwo.', '...owwwwo..', '...oooooo..'];
  function hand(x, c) { const v = V, s = v.s, b = Math.round(Math.abs(Math.sin(v.time * 4)) * 5), X = v.ox + (c.x + .42) * v.T, Y = v.oy + (c.y + .5) * v.T + b * s; HAND.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') { x.fillStyle = l[i] === 'o' ? '#1e1420' : j > 9 ? '#e8b886' : '#fff3dc'; x.fillRect(X + i * 2 * s, Y + j * 2 * s, 2 * s, 2 * s); } }); }

  function tapCell(c) {
    const v = V, B = v && v.B; if (!v || v.over || v.st !== 'idle') return; hush(); const u = v.sel, m = v.mark, on = B.units.find(q => q.alive && (q === u && v.at ? v.at : q).x === c.x && (q === u && v.at ? v.at : q).y === c.y) || B.props.find(p => p.alive && p.x === c.x && p.y === c.y), ti = m && m.tiles.find(t => t.x === c.x && t.y === c.y);
    if (ti) return go(ti.cell, 'skill', ti.skill, ti.id); if (on) return tapUnit(on); if (u && !v.at && m.blue.some(b => b.x === c.x && b.y === c.y)) return step(c);
  }
  function tapUnit(on) {
    const v = V, u = v.sel, m = v.mark; hush(); const l = m && m.by.get(on.id); if (l) return go(l.cell, v.skOn ? 'skill' : 'attack', v.skOn ? mainSk(u) : null, on.id); if (on.prop || on.side !== v.me) { snd('tap'); return about(on); }
    const h = m && m.heal.find(q => q.id === on.id); if (on === u) { if (h) return go(h.self ? v.at || u : h.cell, v.skOn ? 'skill' : 'heal', v.skOn ? mainSk(u) : null, u.id); if (v.at) return go(v.at, 'wait'); return about(on); }
    if (h) return go(h.cell, v.skOn ? 'skill' : 'heal', v.skOn ? mainSk(u) : null, on.id); if (!on.alive) return; if (on.acted) return about(on); snd('tap'); if (v.at) return go(v.at, 'wait', null, null, on); choose(on);
  }
  async function step(c) { // 파란 칸: 걷기. 거기서 칠 적이 없으면 그 사람은 끝
    const v = V, u = v.sel; v.st = 'busy'; v.mark = null; v.cur = null; v.finger = null; v.mine = true; refresh(); await walk(u, BT().path(v.B, u, c.x, c.y)); if (V !== v) return; v.mine = false; if (v.rush) { v.rush = false; sync(); return choose(u); } v.at = { x: c.x, y: c.y }; v.skOn = false; const any = BT().look(v.B, u, null, v.at).length || (u.cls === 'medic' && BT().look(v.B, u, 'heal', v.at).some(q => q.heal > 0)) || lit(u) && BT().skillInfo(mainSk(u)).k !== 'self'; if (!any) return go(v.at, 'wait'); v.st = 'idle'; look(); refresh();
  }
  async function go(cell, kind, skill, id, then) {
    const v = V, B = v.B, u = v.sel, was = v.at; if (v.st === 'busy' && kind !== 'wait') return; v.st = 'busy'; const snap = BT().clone(B); v.mark = null; v.cur = null; v.finger = null; if (v.tut && kind !== 'wait' && --v.tut <= 0) T.end();
    const ev = BT().act(B, u.id, { move: cell, kind, skill: skill || null, target: id || null }); v.sel = null; v.at = null; v.skOn = false; if (!ev.length && !u.acted) { sync(); return next(); } v.hist.push(snap); v.mine = true; v.playing = true; refresh(); await play(was ? ev.filter(e => !(e.t === 'move' && e.u === u.id && !e.push)) : ev); if (V !== v) return; v.mine = v.playing = false; if (v.rush) { v.rush = false; restore(v.hist.pop()); return choose(B.units.find(q => q.id === u.id)); } sync(); if (then && then.alive && !then.acted && !B.over && !B.ask) return choose(then); next();
  }

  /* ───────── 무르기 ───────── */
  const canUndo = () => { const v = V; return !!(v.at || v.hist.length || (!v.undone && v.prev)); };
  function restore(l) { const v = V, c = BT().clone(l); for (const k of Object.keys(v.B)) delete v.B[k]; Object.assign(v.B, c); v.sel = null; v.at = null; v.mark = null; v.cur = null; v.skOn = false; v.int = null; v.flags = null; v.fast = false; sync(); ground(); snd('page'); }
  function undo() {
    const v = V; if (v.mine && v.st === 'busy') { v.rush = true; if (v.cut) v.cut.skip = true; return; } if (v.st !== 'idle') return; hush(); if (v.at) { const u = v.sel; v.at = null; sync(); return choose(u); } if (v.hist.length) { const id = v.sel && v.sel.id; restore(v.hist.pop()); return next(); } if (v.undone || !v.prev) return;
    pop(el('div', { cls: 'bv-why2' }, el('p', {}, '앞 차례 처음으로 돌아갈까요?'), el('p', {}, '한 판에 한 번만 할 수 있어요.')), [['그냥 두기', null, 'pale', 'bv-no'], ['돌아가기', () => back(v.prev), 'main', 'bv-yes']]);
  }
  function back(l) { const v = V; v.undone = true; v.over = false; restore(l); v.hist = []; v.turn0 = BT().clone(l); v.prev = null; keep(v); v.st = 'busy'; banner('시간을 되돌렸어요', '', 'me').then(() => { if (V === v) next(); }); }
  function pop(body, bs, stay) { const v = V, w = el('div', { cls: 'bv-pop' }, el('div', { cls: 'px' }, body, el('div', { cls: bs.length === 2 ? 'bv-two' : '' }, bs.map(b => btn(b[0], () => { w.remove(); if (b[1]) b[1](); else if (v.st === 'pop') { v.st = 'idle'; refresh(); } }, { cls: b[2] + (bs.length === 2 ? '' : ' fill'), id: b[3] }))))); if (!stay) w.addEventListener('click', e => { if (e.target === w) { w.remove(); v.st = 'idle'; refresh(); } }); v.st = 'pop'; v.root.append(w); return w; }
  function endTap() {
    const v = V, B = v.B; if (v.st !== 'idle') return; hush(); if (v.at) { const u = v.sel, snap = BT().clone(B), ev = BT().act(B, u.id, { move: v.at, kind: 'wait' }); if (ev.length || u.acted) v.hist.push(snap); v.at = null; v.sel = null; if (B.over || B.ask) { sync(); return next(); } }
    const l = B.units.filter(u => u.alive && u.side === v.me && !u.acted && BT().look(B, u).some(q => q.mark !== 'bad')); if (!l.length) return endTurn(); drop(); pop(el('div', { cls: 'bv-why2' }, el('div', { css: 'display:flex;gap:8px' }, l.slice(0, 4).map(u => face(u, 48))), el('p', {}, '아직 칠 수 있는 사람이 있어요.')), [['차례 끝', endTurn, 'pale', 'bv-yes'], ['더 하기', next, 'main', 'bv-no']]);
  }
  function menu() {
    const v = V; if (v.over || document.querySelector('.bv-pop')) return; if (v.me && v.st !== 'idle' && !v.auto) return; const idle = v.st === 'idle', p = k => { const c = blank(28 * 3, 28 * 3), x = cx(c); x.imageSmoothingEnabled = false; tag(x, k, 42, 4, 4); return show(c, 34); }, w = pop([el('h2', {}, '그림 뜻'), el('div', { cls: 'bv-lg' }, [['kill', '쓰러뜨려요'], ['strong', '세게 때려요'], ['bad', '내가 더 아파요']].map(([k, t]) => el('div', {}, p(k), t)), el('div', {}, icon('star', 32), '앞뒤로 에워싸요')), el('div', { cls: 'bv-ring' }, ['melee', 'guard', 'fast', 'range', 'melee'].map((k, i) => [i ? el('em', {}, '>') : null, icon(k, 32)])), el('p', { cls: 'lead', css: 'margin:-4px 0 10px' }, '왼쪽이 오른쪽을 이겨요'), el('div', { cls: 'bv-opt' }, btn(`속도 ${v.speed}배`, e => { v.speed = LAST.speed = v.speed === 1 ? 2 : v.speed === 2 ? 4 : 1; e.currentTarget.textContent = `속도 ${v.speed}배`; }, { id: 'bv-speed' }), btn(v.cutOn ? '장면 켬' : '장면 끔', e => { v.cutOn = LAST.cut = !v.cutOn; e.currentTarget.textContent = v.cutOn ? '장면 켬' : '장면 끔'; }, { id: 'bv-cutin' }), btn('물러나기', () => { if (!idle) return; w.remove(); pop(el('div', { cls: 'bv-why2' }, el('p', {}, '정말 물러날까요?'), el('p', {}, '이 싸움은 지지만 병사를 덜 잃어요.')), [['물러나기', runAway, 'pale', 'bv-yes'], ['더 싸우기', null, 'main', 'bv-no']]); }, { off: !idle || !v.me, id: 'bv-flee' }))], [['닫기', null, 'main', 'bv-close']]); if (!idle) v.st = 'busy';
  }
  const runAway = () => { const v = V; v.st = 'busy'; drop(); BT().flee(v.B, v.me); finish(); };
  function askBoss() { // 우리 대장이 쓰러짐: 바로 지지 않음
    const v = V, B = v.B; drop(); if (v.auto) { BT().flee(B, B.ask); return finish(); } const b = B.units.filter(u => u.side === v.me && u.boss)[0]; refresh(); pop(el('div', { cls: 'bv-why2' }, b ? face(b, 96, 'sad') : null, el('p', {}, el('b', { css: 'font:400 21px/1.3 var(--title)' }, b ? `${J(b.name, '이', '가')} 쓰러졌어요` : '대장이 쓰러졌어요')), el('p', {}, '이어받을 부장이 없어요.')), [!v.undone && v.turn0 ? ['한 차례 되돌리기', () => back(v.turn0), 'main', 'bv-back'] : null, ['끝까지 싸우기', () => { BT().stand(B); v.st = 'busy'; refresh(); B.side === v.me ? next() : run(); }, 'pale', 'bv-stand'], ['물러나기', runAway, 'pale', 'bv-run']].filter(Boolean), true).classList.add('ask');
  }

  /* ───────── 차례 돌리기 ───────── */
  async function endTurn() { const v = V; if (v.st === 'busy' && v.running) return; v.st = 'busy'; drop(); refresh(); await pass(); if (V === v) run(); }
  async function pass() {
    const v = V, ev = BT().endSide(v.B); sync(true); if (v.B.side === v.me && !v.B.over) { v.prev = v.turn0; v.turn0 = BT().clone(v.B); v.hist = []; keep(v); }
    for (const e of ev) if (e.t === 'turn') { refresh(); const mine = e.side === v.me; await banner(v.me ? mine ? '우리 차례' : '상대 차례' : (e.side === 'att' ? v.nm.att : v.nm.def) + ' 차례', mine && e.left <= 2 ? e.left ? `앞으로 ${e.left}번 남았어요` : '마지막 차례예요' : '', mine || (!v.me && e.side === 'att') ? 'me' : 'foe', e.side); }
    await play(ev.filter(e => e.t !== 'turn')); if (V === v) sync();
  }
  async function run() { // 상대 차례와 자동. 자동인 동안 상대는 더 똑똑함(직접이면 원래대로)
    const v = V; if (v.running) return; v.running = true;
    try {
      while (V === v && !v.B.over) {
        if (v.B.ask) break; if (v.fast) { BT().autoRun(v.B); sync(); ground(); break; } if (v.B.side === v.me && !v.auto) break; if (v.st !== 'pop') v.st = 'busy';
        const n = BT().aiNext(v.B, v.B.side, v.me && v.auto ? v.B.side === v.me ? 'easy' : 'hard' : null); if (!n) { await pass(); continue; } const u = BT().unit(v.B, n.uid); v.cur = v.d[u.id]; await sleep(150); if (V !== v) return; const ev = BT().act(v.B, n.uid, n); if (!ev.length && u.alive) u.acted = true; v.cur = null; await play(ev); if (V !== v) return; sync(); await sleep(50);
      }
    } catch (e) { console.error('싸움 화면', e); if (V === v && !v.B.over) { BT().autoRun(v.B); } } finally { v.running = false; }
    if (V !== v) return; for (const q of v.root.querySelectorAll('.bv-pop:not(.bv-end)')) q.remove(); next();
  }
  async function banner(t, sub, cls, side) { const v = V, b = el('div', { cls: 'bv-ban ' + cls, css: !v.me && side ? 'background:' + col(v.B.units.find(u => u.side === side)).dark : '' }, t, sub ? el('small', {}, sub) : null); v.fieldEl.append(b); await sleep(sub ? 950 : 620); b.remove(); }
  function sync(keep) { const v = V; for (const u of v.B.units.concat(v.B.props)) { const o = v.d[u.id] || (v.d[u.id] = {}); if (keep && o.hp != null) { continue; } Object.assign(o, { x: u.x, y: u.y, hp: u.hp, a: u.alive ? 1 : 0, anim: null, dx: 0, dy: 0, sh: 0, white: 0, busy: 0, flip: u.side !== (v.me || 'att') }); } refresh(); }

  /* ───────── 사건 보여 주기 (싸움터) ───────── */
  const mid = d => ({ x: d.x * 32 + 16, y: d.y * 32 + 14 });
  async function walk(u, path, push) { const v = V, d = v.d[u.id]; d.busy = 1; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; if (b.x !== a.x && !push) d.flip = b.x < a.x; d.anim = push ? 'hurt' : 'walk'; if (i % 2 && !push) snd('move'); await tween(push ? 130 : 115, k => { d.x = a.x + (b.x - a.x) * k; d.y = a.y + (b.y - a.y) * k; d.f = i * 2 + (k > .5 ? 1 : 0); }); if (V !== v) return; if (!push) v.fx.burst(b.x * 32 + 16, b.y * 32 + 29, 'dust', 3, 14); } d.anim = null; d.busy = 0; }
  const float = (d, txt, c, o) => { const m = mid(d); V.floats.push(Object.assign({ x: m.x, y: m.y - 6, t: 0, life: .95, txt, c }, o)); };
  async function bubble(u, text, under) { const v = V, d = v.d[u.id], b = el('div', { cls: 'bv-say px' }, text); v.fieldEl.append(b); const w = b.offsetWidth, h = b.offsetHeight, X = (v.ox + (d.x + .5) * v.T) / v.D, Y = (v.oy + d.y * v.T) / v.D; b.style.left = clamp(X - w / 2, 8, v.fieldEl.clientWidth - w - 8) + 'px'; b.style.top = (under || Y - h - 9 < 6 ? Y + v.T / v.D + 6 : Y - h - 9) + 'px'; await sleep(1050); b.remove(); }
  async function hurt(id, dmg, hp, crit) { const v = V, d = v.d[id]; if (!d) return; const h0 = d.hp; snd('hit'); float(d, '-' + dmg, crit ? '#ffd75a' : '#fff', { num: 1, z: crit ? 2 : 1.5 }); if (crit) float({ x: d.x, y: d.y - .45 }, '치명타!', '#ffd75a'); const m = mid(d); v.fx.burst(m.x, m.y, 'spark', 9, 60); d.anim = v.spr[id] ? 'hurt' : null; d.f = 0; d.white = 1; d.sh = 1; { const u = BT().unit(v.B, id); d.sh = 0; d.tilt = Math.min(.5, dmg / (u.mhp || 30) * 1.1); v.stop = .07; if (crit || hp <= 0 || u.boss) { v.stop = .12; v.shake = 5; } } await tween(260, k => { d.hp = h0 + (hp - h0) * k; d.rot = -d.tilt * Math.sin(k * 3.14); if (k > .25) d.white = 0; }); d.rot = 0; if (hp > 0) d.anim = null; }
  async function fall(id) { const v = V, d = v.d[id]; if (!d || d.a <= 0) return; snd('die'); if (v.spr[id]) { d.anim = 'dead'; d.f = 0; } v.fx.burst(d.x * 32 + 16, d.y * 32 + 26, 'dust', 8, 30, { life: .5, r: 3 }); await sleep(260); d.dust = 1; for (let i = 0; i < 7; i++) v.fx.add({ x: d.x * 32 + 5 + (i * 11 + id.charCodeAt(1) * 5) % 23, y: d.y * 32 + 24 - (i * 7) % 10, vy: -16 - i * 3, vx: i % 2 ? 5 : -5, c: 'dust', life: .5 + i * .05, r: 2 }); await tween(300, k => { d.dy = -6 * k; d.a = 1 - k; }); d.a = 0; d.dy = 0; d.dust = 0; }
  async function swing(e, a, t, sk, far) { // 컷인 없이 싸움터에서 치기
    const v = V, d = v.d[a.id], q = t.x * 32 + 16, r = t.y * 32 + 16, w = weapon(a, sk, far), m = mid(d), L = Math.hypot(q - m.x, r - m.y) || 1; if (t.x !== d.x) d.flip = t.x < d.x; d.busy = 1; d.anim = 'attack'; d.f = 0; await tween(80, k => { d.sq = 1 - .1 * k; }); d.sq = 0; d.f = 1; const D = d.flip ? -1 : 1;
    if (!far && TOUCH[w]) { await tween(90, k => { d.dx = (q - m.x) / L * 9 * k; d.dy = (r - m.y) / L * 9 * k; d.rot = .21 * k; }); v.fx.add({ arc: 1, th: w === 'thrust', x: q, y: r - 3, r: 15, flip: D < 0, life: .18 }); if (w === 'torch') v.fx.burst(q, r, 'fire', 12, 34); }
    else { if (GUN[w]) Object.assign(m, tip(v.spr[a.id].attack(1), v.s, d.x * 32 + 16, d.y * 32 + 29, D)); muzzle(v.fx, w, m.x, m.y, D, .6); snd('shot'); const n = MANY[sk] ? 4 : w === 'mg' ? 3 : 1, lob = { arrow: 16, spear: 9, stone: 20, boulder: 30, cannon: 10, shell: 26, grenade: 18, drone: 14 }[w] || 0, ps = []; for (let i = 0; i < n; i++) { const p = { w, d: 1, z: .6, x: m.x, y: m.y, off: i * .14 }; ps.push(p); v.shots.push(p); } await tween(w === 'rifle' || w === 'mg' || w === 'musket' ? 130 : 270, k => ps.forEach((p, i) => { const z = clamp(k * (1 + n * .14) - p.off, 0, 1), sp = n > 1 ? (i - (n - 1) / 2) * 5 : 0, ox = p.x, oy = p.y; p.x = m.x + (q - m.x) * z + sp * z; p.y = m.y + (r - m.y) * z - Math.sin(z * 3.14) * lob; p.up = Math.atan2(p.y - oy || r - m.y, p.x - ox || q - m.x); })); v.shots = v.shots.filter(p => !ps.includes(p)); if (HEAVY[w]) { v.fx.boom(q, r, .6); v.shake = 4; } }
    d.f = 2; const back = sleep(90).then(() => { d.dx = d.dy = d.rot = 0; d.anim = d.hp > 0 ? null : d.anim; d.busy = 0; }); return back;
  }
  // 장수 말(ISLE.BattleLines[때][시대][성격]): 한 싸움에 많아야 셋(시작, 대장이 쓰러질 때, 끝). 기다리지 않아 누르기를 막지 않음
  function line(k, u) { const L = ISLE.BattleLines, l = L && u && L[k] && L[k][u.era]; if (!l) return ''; const i = (L.traits || []).indexOf(u.trait), f = V.B.units.find(q => q.side !== u.side && (q.boss || q.was)); return String(l[i < 0 ? (u.face || 0) % l.length : i] || '').replace('{me}', u.name).replace('{foe}', f ? f.name : '거기'); }
  const speak = (k, u) => { const v = V; if (v.turbo || v.spoke || !u) return; const t = line(k, u); if (t) { v.spoke = 1; bubble(u, t, k === 'yield' || k === 'heir' || k === 'hold'); } };
  async function bossDown(e) { // 대장이 쓰러진 뒤
    const v = V, B = v.B, d = BT().unit(B, e.who), h = e.heir && BT().unit(B, e.heir), mine = e.side === v.me, l = B.units.filter(u => u.alive && u.side === e.side), pal = l.slice().sort((a, b) => Math.abs(a.x - d.x) + Math.abs(a.y - d.y) - Math.abs(b.x - d.x) - Math.abs(b.y - d.y))[0]; v.playing = false; refresh(); snd(mine ? 'bad' : 'good'); if (e.cap) { await banner(`${J(d.name, '을', '를')} 붙잡았다!`, '앞뒤로 에워쌌어요', mine ? 'foe' : 'me'); }
    const pic = e.k === 'heir' || e.k === 'hold' ? eraCard(e.k === 'hold' ? 'stand' : 'heir', d.era) : null, pw = pic && !v.turbo ? el('div', { cls: 'bv-card', css: mine ? '' : 'top:auto;bottom:14px' }, show(pic, Math.min(300, v.root.clientWidth - 50), 'bv-pic')) : null; if (pw) { v.fieldEl.append(pw); setTimeout(() => pw.remove(), 6000); }
    if (e.k === 'heir') { sync(true); v.flags = { k: 'heir', side: e.side, id: h.id }; v.fx.burst(h.x * 32 + 16, h.y * 32 + 4, 'spark', 18, 50, { life: .7 }); await banner(`새 대장 ${h.name}!`, '', mine ? 'me' : 'foe'); await sleep(450); if (pw) pw.remove(); speak('heir', h); } else if (e.k === 'hold' || e.k === 'yield') { if (e.k === 'yield') { const o = l.map(u => v.d[u.id]); await tween(100, k => o.forEach(q => { q.sq = 1 - .12 * k; })); o.forEach(q => { q.sq = 0; q.grey = 1; }); } v.flags = { k: e.k, side: e.side, t: v.time }; await banner(e.k === 'hold' ? '끝까지 버틴다!' : '무기를 내려놓았다!', '', mine ? 'me' : 'foe'); speak(e.k, l[0]); await sleep(500); if (pw) pw.remove(); }
    else if (e.k === 'run') { v.flags = { k: 'run', side: e.side }; speak('run', l[0]); const o = l.map(u => v.d[u.id]), dir = mine || (!v.me && e.side === 'att') ? 1 : -1, y0 = o.map(q => q.y); o.forEach(q => { q.anim = 'walk'; q.busy = 1; q.flip = !q.flip; }); await Promise.all([banner('달아난다!', '', mine ? 'foe' : 'me'), tween(1300, k => o.forEach((q, i) => { q.y = y0[i] + dir * (k * .4 + k * k * .6) * 6; q.dy = -Math.abs(Math.sin(k * 22 + i)) * 2; q.f = Math.floor(k * 14) % 4; if (k > .55) q.a = Math.max(0, 1 - (k - .55) / .4); if (Math.random() < .25) v.fx.burst(q.x * 32 + 16, q.y * 32 + 28, 'dust', 1, 12); }))]); o.forEach(q => { q.a = 0; }); }
    else if (e.k === 'ask') speak('fall', pal);
    if (V === v && e.k !== 'yield') v.flags = null;
  }
  async function play(ev) {
    const v = V, B = v.B; for (let i = 0; i < ev.length; i++) {
      if (V !== v) return; const e = ev[i], u = e.u && BT().unit(B, e.u);
      if (e.t === 'meet') v.met = e.k === 'foe' ? [e.a, e.d] : null; else if (e.t === 'move') await walk(u, e.path, e.push);
      else if (e.t === 'say' || e.t === 'die' || (e.t === 'hit' && e.a) || (e.t === 'skill' && e.hits.length)) {
        const bl = []; while (i < ev.length && (['say', 'die', 'hit'].includes(ev[i].t) || (ev[i].t === 'skill' && ev[i].hits.length))) bl.push(ev[i++]); i--;
        const f = bl.find(q => q.t === 'hit' && q.a || q.t === 'skill'), a = f && BT().unit(B, f.a), d = f && BT().unit(B, f.t === 'skill' ? f.hits[0].d : f.d);
        if (f && v.cutOn && !v.turbo && !v.rush && !d.prop && (a.boss || d.boss || f.t === 'skill' || bl.some(q => q.t === 'die') || a.foes.includes(d.hid) || d.foes.includes(a.hid))) { v.d[a.id].busy = 1; await cutin(bl, a, d, f); if (V !== v) return; v.d[a.id].busy = 0; await afterCut(bl, a, d); } else await plain(bl);
      }
      else if (e.t === 'hit') { if (e.fire) v.fx.burst(u ? 0 : v.d[e.d].x * 32 + 16, v.d[e.d].y * 32 + 20, 'fire', 14, 40); await hurt(e.d, e.dmg, e.hp); }
      else if (e.t === 'skill') { snd('good'); const a = v.d[e.a]; float(a, e.name, '#ffe9a0'); a.anim = 'attack'; a.f = 1; for (const c of e.cells) v.fx.burst(c.x * 32 + 16, c.y * 32 + 18, e.skill === 'smoke' ? 'smoke' : 'spark', 14, 40, { life: .7, r: 3 }); await sleep(520); a.anim = null; }
      else if (e.t === 'heal') { snd('heal'); const d = v.d[e.d]; d.hp = e.hp; float(d, '+' + e.n, '#a4f070', { num: 1, z: 1.5 }); const m = mid(d); for (let k = 0; k < 12; k++) v.fx.add({ x: m.x + (k * 7) % 22 - 11, y: m.y + 12, vy: -30 - k * 2, c: 'heal', life: .7, r: 2 }); await sleep(560); }
      else if (e.t === 'buff') { float(v.d[e.u], e.text, '#ffe9a0'); await sleep(260); }
      else if (e.t === 'boss') await bossDown(e);
      else if (e.t === 'gate') { v.fx.boom(e.x * 32 + 16, e.y * 32 + 16, .9); v.shake = 6; v.d[e.id].a = 0; ground(); await say2(e.text); }
      else if (e.t === 'fire') { ground(); if (e.on) { v.fx.burst(e.x * 32 + 16, e.y * 32 + 20, 'fire', 16, 40); await sleep(200); } }
    }
  }
  const say2 = async t => { const b = el('div', { cls: 'bv-ban', css: 'background:var(--edge);font-size:20px' }, t); V.fieldEl.append(b); await sleep(800); b.remove(); };
  async function plain(bl) { const v = V, B = v.B; for (const e of bl) { if (V !== v) return; if (e.t === 'say') { if (!v.turbo) await bubble(BT().unit(B, e.u), e.text); } else if (e.t === 'die') await fall(e.u); else if (e.t === 'hit') { const d = v.d[e.d]; await swing(e, BT().unit(B, e.a), d, null, e.ranged); await hurt(e.d, e.dmg, e.hp, e.crit); } else { float(v.d[e.a], e.name, '#ffe9a0'); await swing(e, BT().unit(B, e.a), v.d[e.hits[0].d], e.skill, e.ranged); await Promise.all(e.hits.map(h => hurt(h.d, h.dmg, h.hp, h.crit))); } } for (const p of B.props) if (!p.alive) v.d[p.id].a = 0; }
  async function afterCut(bl, a, d) { const v = V, w = []; for (const e of bl) { if (e.t === 'hit') v.d[e.d].hp = e.hp; if (e.t === 'skill') for (const h of e.hits) if (h.d === d.id) v.d[h.d].hp = h.hp; else w.push(hurt(h.d, h.dmg, h.hp)); } await Promise.all(w); await Promise.all(bl.filter(e => e.t === 'die').map(e => fall(e.u))); }

  /* ───────── 컷인 ───────── */
  const LN = { '용감': ['내가 앞장선다!', '겁낼 것 없다, 나아가라!'], '침착': ['서두르지 마라. 한 번이면 된다.', '숨을 고르고, 지금.'], '다혈질': ['비켜! 내가 끝낸다!', '이리 나와라!'], '충성': ['나라를 위해!', '여기서 물러설 수 없다.'], '야망': ['오늘 내 이름이 남는다.', '이 공은 내 것이다.'], '다정': ['미안하다. 지켜야 할 사람이 있다.', '빨리 끝내자. 모두를 위해.'] };
  const LW = { club: ['에워싸라! 사냥하듯이!', '물러서면 겨울 양식이 없다!'], blade: ['줄을 맞춰 밀어붙여라!', '파고들어라!', '칼을 들어라!'], thrust: ['창끝을 낮춰라! 앞으로!', '한 발 더, 밀어라!'], torch: ['불을 붙여라!', '바람이 우리 편이다!'], spear: ['던져라!', '다리를 노려라!'], arrow: ['시위를 당겨라... 놓아라!', '하늘을 덮어라!'], bolt: ['걸어라... 쏴라!'], musket: ['겨누어... 쏴라!', '연기가 걷히기 전에 다시 재라!'], rifle: ['숨을 멈추고... 쏜다.', '저 모자부터.'], mg: ['머리를 못 들게 해라!', '탄띠 이어라, 계속 쏴!'], stone: ['돌을 날려라!'], boulder: ['줄을 놓아라!', '담째로 부숴라!'], cannon: ['심지에 불!', '포를 돌려라. 쏴라!'], shell: ['거리 맞음. 쏴!', '한 발 떨어진다, 엎드려!'], tank: ['포탑 돌려! 쏴!', '밟고 지나간다!'], missile: ['장갑 확인. 발사!'], drone: ['위에서 다 보인다.'], grenade: ['던진다, 엎드려!'] };
  function backdrop(B) { const e = Math.max(B.era.att, B.era.def), I = ISLE.IMG || {}, k = 'backdrop_' + B.field, old = I[k]; if (e > 3 && B.field === 'town') I[k] = null; /* 받은 거리 그림은 중세라 산업 뒤로는 시대에 맞는 코드 그림 */ const c = art('backdrop', B.field, B.season, e); if (old) I[k] = old; if (c) return c; const o = blank(320, 180), x = cx(o), w = B.season === 'winter' || B.field === 'snow'; [['#8fc3d8', 0], ['#aad3dc', 30], ['#cfe4d8', 60], [w ? '#c8d6e0' : '#7d9c74', 84], [w ? '#e8eef2' : B.field === 'coast' ? '#dcc894' : '#9dab62', 104], [w ? '#d4dee6' : B.field === 'coast' ? '#cbb380' : '#86964f', 140]].forEach(q => { x.fillStyle = q[0]; x.fillRect(0, q[1], 320, 180); }); x.fillStyle = w ? '#a9bccb' : '#5f8260'; for (let i = 0; i < 40; i++) x.fillRect(i * 8, 96 - (Math.sin(i * .5) + Math.sin(i * 1.7) * .5) * 7 | 0, 8, 14); return o; }
  async function cutin(bl, a, d, first) {
    const v = V, B = v.B, D = dpr(), RW = v.root.clientWidth * D, wide = v.root.clientWidth >= 600, s = Math.max(1, wide ? Math.floor(Math.min(RW / 256, (v.root.clientHeight - 200) * D / 180)) : Math.ceil(RW / 320 - .02)), W = Math.round(Math.min(RW, 320 * s)), lu = v.me ? (a.side === v.me ? a : d) : a.side === 'att' ? a : d, ru = lu === a ? d : a, vw = Math.ceil(W / s), H = 180;
    const cv = blank(W, H * s); cv.style.width = W / D + 'px'; cv.style.height = H * s / D + 'px'; cv.style.margin = '0 auto';
    const mk = (u, i) => { const o = { u, i, hp: v.d[u.id].hp, x: vw / 2 + (i ? 1 : -1) * Math.min(78, vw * .285), y: 158, dir: i ? -1 : 1, anim: 'idle', f: 0, ph: i * 2, spr: sprite(u, true), sh: 0, white: 0, kick: 0, hop: 0 }; o.bx = o.x; o.pl = el('div', { cls: 'px', c: col(u).main }); return o; };
    const L = mk(lu, 0), R = mk(ru, 1), of = id => L.u.id === id ? L : R.u.id === id ? R : null, plate = o => o.pl.replaceChildren(el('b', {}, o.u.name), hpBar(o.hp, o.u.mhp, 0, foeOf(o.u)), el('small', {}, o.i ? [el('span', {}, `${Math.round(o.hp)}/${o.u.mhp}`), el('span', {}, ISLE.clsName(o.u.cls, o.u.era))] : [el('span', {}, ISLE.clsName(o.u.cls, o.u.era)), el('span', {}, `${Math.round(o.hp)}/${o.u.mhp}`)])); plate(L); plate(R);
    const line = el('div', { cls: 'bv-line px' }), scene = el('div', { cls: 'bv-scene', css: wide ? `width:${W / D}px;margin:0 auto` : '' }, cv), root = el('div', { cls: 'bv-cut', css: `--w:${W / D}px` }, el('div', { cls: 'bv-pl' }, L.pl, R.pl), scene, line, el('div', { cls: 'bv-tap' }, '누르면 빨리 넘어가요'));
    const talk = (u, t) => line.replaceChildren(face(u, 48), el('span', {}, el('b', {}, u.name), t));
    const cut = v.cut = { cv, s, vw, H, bg: v.bg || (v.bg = backdrop(B)), L, R, fx: Fx(), shots: [], nums: [], shake: 0, flash: 0, skip: false }; root.addEventListener('click', () => { cut.skip = true; }); v.root.append(root);
    if (a.hid != null && d.hid != null && (a.foes.includes(d.hid) || d.foes.includes(a.hid)) && (bl[0].t === 'say' || v.met && v.met.includes(a.id))) { v.met = null; const q = []; while (bl.length && bl[0].t === 'say') q.push(bl.shift()); await duel(root, L.u, R.u, q); if (V !== v) return; }
    const w0 = weapon(a, first.skill, first.ranged), pool = a.trait && LN[a.trait] && lineNo % 2 ? LN[a.trait] : LW[w0] || LW.blade; if (B.rv === 2) { line.style.visibility = 'hidden'; await sleep(200); } else { talk(a, pool[lineNo++ % pool.length]); await sleep(480); } let spoke = false;
    for (const e of bl) {
      if (V !== v) return; if (e.t === 'hit' || e.t === 'skill') { const x = BT().unit(B, e.a), y = BT().unit(B, e.t === 'hit' ? e.d : e.hits[0].d); cut.pals = !e.back && y && B.units.some(q => q.alive && q !== x && q.side === x.side && Math.abs(q.x - y.x) + Math.abs(q.y - y.y) === 1); } if (e.t === 'say') { const u = BT().unit(B, e.u); talk(u, e.text); await sleep(spoke ? 780 : 900); spoke = true; }
      else if (e.t === 'hit') await cutHit(cut, of(e.a), of(e.d), [{ dmg: e.dmg, hp: e.hp, crit: e.crit }], null, e.ranged, plate);
      else if (e.t === 'skill') { const b = el('div', { cls: 'bv-sk wood' }, e.name); scene.append(b); snd('war'); await sleep(430); await cutHit(cut, of(e.a), of(e.hits[0].d), [e.hits[0]], e.skill, e.ranged, plate); b.remove(); }
      else if (e.t === 'die') { const o = of(e.u); if (!o) continue; snd('die'); await cutDie(cut, o); }
    }
    await sleep(430); if (V !== v) return; root.classList.add('out'); await sleep(110); root.remove(); if (V === v) v.cut = null;
  }
  async function duel(root, l, r, says) { // 원수끼리 처음 마주침
    const v = V, S = v.S, g = (S.ledger || []).filter(e => e.k === '원한' && !e.done && (e.by === l.nation && e.to === r.nation || e.by === r.nation && e.to === l.nation)).sort((a, b) => b.w - a.w)[0], t = u => (says.find(q => q.u === u.id) || {}).text, side = (u, c) => el('div', { cls: 'bv-ds ' + c, c: col(u).main }, face(u, 144, 'angry'), el('b', {}, u.name), t(u) ? el('p', { cls: 'px' }, t(u)) : null);
    const b = el('div', { cls: 'bv-duel' }, el('h2', {}, '원수를 만났다'), g ? el('div', { cls: 'bv-dg' }, g.t) : null, el('div', { cls: 'bv-dd' }, side(l, 'l'), side(r, 'r')), el('div', { cls: 'bv-dg' }, '두 사람 모두 기세 +10')); root.append(b); snd('war'); v.stop = .05; await sleep(2300); b.remove();
  }
  async function cutDie(cut, o) { // 쓰러짐: 탈것은 터지고, 사람은 뒤로 튕겨 넘어짐
    const wreck = o.u.mt > 1 || o.u.cls === 'siege' && o.u.era > 1, hi = o.spr.idle(0).hi; o.anim = 'dead'; o.f = 0; if (V) V.stop = .13;
    if (wreck) { cut.fx.boom(o.x, o.y - 22, 1.5); cut.shake = 10; cut.flash = .6; await tween(260, k => { cut.flash = .6 * (1 - k); o.hop = Math.sin(k * 3.14) * 5; o.f = k * 2; }); for (let i = 0; i < 5; i++) { cut.fx.burst(o.x + (i * 11) % 24 - 12, o.y - 26, 'dark', 5, 16, { life: 1.1, r: 6, vy: -26 }); cut.fx.burst(o.x, o.y - 16, 'fire', 4, 22, { life: .5, r: 4, vy: -14 }); await sleep(90); } }
    else { await tween(330, k => { o.kick = (hi ? -30 : 12) * k; o.hop = Math.sin(k * 3.14) * 16; o.f = k < .35 ? 0 : k < .8 ? 1 : 2; }); o.hop = 0; o.f = 2; cut.shake = 5; cut.fx.burst(o.x - o.dir * o.kick, o.y - 3, 'dust', 22, 52, { life: .8, r: 4, vy: -8 }); await tween(130, k => { o.hop = Math.sin(k * 3.14) * 3; }); }
    await sleep(240); for (let i = 0; i < 5; i++) { o.gone = !wreck && i % 2 === 0; await sleep(65); } await sleep(150);
  }
  async function cutHit(cut, A, D, hits, sk, far, plate) {
    if (!A || !D) return; const w = weapon(A.u, sk, far), dir = A.dir, touch = TOUCH[w] && !far, tx = D.bx - dir * (A.u.mt === 1 || D.u.mt ? 66 : 46), x0 = A.bx, h = hits[0], my0 = A.y - (A.u.mt === 3 ? 40 : 46), dx = D.bx, dy = D.y - 40; A.anim = 'attack';
    if (touch) { A.anim = 'walk'; await tween(230, k => { A.x = x0 + (tx - x0) * k; A.f = Math.floor(k * 6); }); cut.fx.burst(A.x, A.y, 'dust', 6, 26); A.anim = 'attack'; for (let i = 0; i < 3; i++) { A.f = i; await sleep(i === 2 ? 110 : 60); } A.f = 3; cut.fx.add({ arc: 1, th: w === 'thrust', x: dx - dir * (w === 'thrust' ? 16 : 10), y: dy, r: w === 'thrust' ? 54 : 34, flip: dir < 0, life: .26 }); if (w === 'torch') cut.fx.burst(dx, dy + 10, 'fire', 30, 70, { life: .6, r: 5, vy: -30 }); }
    else {
      for (let i = 0; i < 3; i++) { A.f = i; await sleep(i === 2 ? 170 : 80); } A.f = 3; if (w === 'grenade') { await sleep(70); A.f = 4; } snd('shot'); const n = MANY[sk] || (w === 'mg' ? 8 : w === 'arrow' || w === 'bolt' || w === 'musket' ? 3 : 1), fast = w === 'rifle' || w === 'mg' || w === 'musket', lob = { arrow: 44, spear: 22, bolt: 6, stone: 40, boulder: 58, cannon: 6, shell: 60, grenade: 46, drone: 40 }[w] || 0, gp = GUN[w] ? tip(A.spr.attack(3), cut.s, x0, A.y, dir, true) : null, mx = gp ? gp.x : x0 + dir * (A.u.mt > 1 || A.u.cls === 'siege' ? 50 : 26), my = gp ? gp.y : my0, back = HEAVY[w] ? 11 : w === 'musket' ? 6 : 3;
      muzzle(cut.fx, w, mx, my, dir); if (HEAVY[w]) { cut.shake = 5; cut.fx.burst(x0, A.y - 2, 'dust', 10, 34, { life: .6, r: 4 }); } const ps = Array.from({ length: n }, (_, i) => ({ w, d: 1, z: 1, x: mx, y: my, off: i * (w === 'mg' ? .1 : .07), ty: dy + (i * 13) % 27 - 13, tx: dx - 10 + (i * 17) % 21 })); let lit = 0;
      await tween(fast ? 120 + n * 28 : 380 + n * 22, k => { const m = 1 + (n - 1) * (w === 'mg' ? .1 : .07); cut.shots = []; if (GUN[w]) A.kick = w === 'mg' ? Math.floor(k * 14) % 2 * back : back * Math.max(0, 1 - k * 1.6); ps.forEach((p, i) => { const z = clamp(k * m - p.off, 0, 1), ox = p.x, oy = p.y; if (z > 0 && fast && i >= lit) { lit = i + 1; muzzle(cut.fx, w === 'musket' ? w : 'rifle', mx, my + (i % 3) * 3, dir); if (i) snd('shot'); } if (z <= 0) return; if (z >= 1) { if (!p.hit) { p.hit = 1; cut.fx.burst(p.tx, p.ty, 'spark', 4, 50); } return; } p.x = mx + (p.tx - mx) * z; p.y = my + (p.ty - my) * z - Math.sin(z * 3.14) * lob; p.up = Math.atan2(p.y - oy, (p.x - ox) || dir); cut.shots.push(p); }); }); cut.shots = []; A.kick = 0;
      if (HEAVY[w]) { cut.fx.boom(dx, dy + 14, w === 'grenade' || w === 'cannon' ? 1.2 : 1.7); cut.flash = .8; } if (w === 'drone') cut.fx.burst(dx, dy - 14, 'spark', 14, 50);
    }
    // 맞음
    snd('hit'); const h0 = D.hp; D.anim = 'hurt'; D.f = 0; D.white = 1; cut.shake = Math.max(cut.shake, HEAVY[w] ? 9 : 5); cut.fx.burst(dx, dy, h.crit ? 'spark' : 'blood', h.crit ? 26 : 13, h.crit ? 120 : 80, { g: 120 }); const kill = h.hp <= 0, N = { txt: h.dmg, x: dx, y: dy - 34, t: 0, crit: h.crit, pals: !h.crit && cut.pals }; if (h.crit || kill || N.pals) { V.stop = h.crit ? .2 : kill ? .14 : .09; cut.shake = h.crit ? 14 : 9; cut.fx.add({ star: 1, x: dx, y: dy, life: .16, r: h.crit ? 24 : 15 }); } cut.nums.push(N);
    await tween(340, k => { D.hp = h0 + (h.hp - h0) * Math.min(1, k * 1.5); D.x = D.bx + dir * Math.sin(Math.min(1, k * 1.2) * 3.14) * 9; if (k > .16) D.white = 0; cut.flash = Math.max(0, .8 - k * 4) * (HEAVY[w] ? 1 : .5); N.t = k; plate(D); }); D.hp = h.hp; D.x = D.bx; plate(D); D.anim = h.hp > 0 ? 'idle' : 'dead'; D.f = 0; A.f = 5;
    if (touch) { A.anim = 'walk'; await tween(170, k => { A.x = tx + (x0 - tx) * k; A.f = 5 - Math.floor(k * 5); }); A.x = x0; } A.anim = 'idle'; await sleep(240); cut.nums = cut.nums.filter(q => q !== N);
  }
  function drawCut() {
    const v = V, c = v.cut, x = c.cv.getContext('2d'), s = c.s, sh = calm() ? 0 : Math.round(Math.sin(v.time * 75) * c.shake) * s; x.imageSmoothingEnabled = false; x.setTransform(1, 0, 0, 1, sh, Math.round(sh / 3)); x.drawImage(c.bg, 0, 0, c.bg.width, c.bg.height, Math.round((c.vw - 320) / 2) * s, 0, 320 * s, 180 * s);
    for (const o of [c.R, c.L].sort((a, b) => (a.anim === 'attack') - (b.anim === 'attack'))) { const X = Math.round(o.x - o.dir * o.kick); if (o.gone) continue; x.fillStyle = 'rgba(24,18,40,.34)'; const w = o.u.mt ? 44 : 22; for (let j = -5; j < 5; j++) { const e = Math.round(w * Math.sqrt(1 - Math.pow((j + .5) / 5, 2)) / 2) * 2; x.fillRect((X - e) * s, (o.y + j) * s, 2 * e * s, s); } /* 둥근 그림자 */ const f = o.spr[o.anim](o.anim === 'idle' ? Math.floor(v.time * 5) + o.ph : o.f); blit(x, s, f, X, o.y - o.hop, o.dir < 0, { white: o.white }, true); }
    for (const p of c.shots) drawShot(x, s, p); c.fx.draw(x, s); if (c.flash > 0) { x.fillStyle = `rgba(255,246,214,${c.flash})`; x.fillRect(-20 * s, -20 * s, c.cv.width + 40 * s, c.cv.height + 40 * s); }
    for (const n of c.nums) { const k = Math.min(1, n.t * 3), y = n.y - Math.sin(k * 1.57) * 16; digits(x, s, n.txt, n.x, y, n.crit ? '#ffd75a' : '#fff', n.crit ? 4 : 3); if (n.crit || n.pals) label(x, s, n.crit ? '치명타!' : '협공!', n.x, y - 11, n.crit ? 23 : 19, n.crit ? '#ffd75a' : '#ffe9b0'); }
  }

  /* ───────── 끝 ───────── */
  const keep = v => { try { v.onTurn && v.onTurn({ B: BT().clone(v.B), undone: v.undone, side: v.me }); } catch (e) { console.warn('싸움 저장', e.message); } };
  const WHY = { flag: '깃발 자리에 아무도 못 서게 막아야 해요.', store: '창고 둘레를 막아서야 해요.', yield: '우리 대장이 쓰러지고 수도 모자랐어요.', run: '우리 대장이 쓰러지자 모두 달아났어요.', all: '해골이 뜨는 적부터 치면 수가 안 밀려요.', bossT: '차례가 다 됐을 때 우리 대장이 더 다쳐 있었어요.', better: '차례가 다 됐을 때 남은 힘이 모자랐어요.', last: '차례가 다 되도록 못 뚫었어요.', duel: '대장끼리의 싸움은 대장이 쓰러지면 끝나요.' };
  const eraCard = (k, e) => { const n = 'card_' + k + '_' + 'abccdde'[e], ok = (ISLE.IMG && ISLE.IMG[n]) || Object.keys(ISLE).some(q => /^IMG_/.test(q) && Array.isArray(ISLE[q]) && ISLE[q].includes(n)); return ok ? art('card', k, e, 0) : null; };
  function endPic() { const v = V, B = v.B, r = B.over, ls = other(r.winner), e = B.era[ls], k = r.how === 'yield' ? 'yield' : r.how === 'run' || r.fled ? 'flee' : B.stood && B.stood[ls] ? 'stand' : null, c = k && eraCard(k, e); if (!c) return null; const o = show(c, Math.min(300, v.root.clientWidth - 70), 'bv-pic'); return o; }
  function finish() {
    const v = V, B = v.B, r = B.over; if (!v || v.over || !r) return; v.st = 'busy'; drop(); sync(); if (v.me && r.winner !== v.me && r.how !== 'flee' && !v.auto && !v.undone && v.turn0 && !v.asked) { v.asked = true; const pc = endPic(); refresh(); snd('lose'); return pop(el('div', { cls: 'bv-why2' }, el('h2', {}, '질 것 같아요'), pc || icon(r.how === 'flag' ? 'flag' : r.how === 'store' ? 'food' : 'crown', 64), el('p', {}, r.text + '.'), (() => { const i = B.rv === 2 ? BT().loseWhy(B, v.me) : -1, t = i > -1 && ISLE.BattleLines ? ISLE.BattleLines.lose[i] + '.' : WHY[r.how]; return t ? el('p', {}, t) : null; })()), [['그대로', finish, 'pale', 'bv-keep'], ['한 차례 되돌리기', () => { v.asked = false; back(v.turn0); }, 'main', 'bv-back']], true); }
    if (!B.rv) for (const u of B.units) if (u.side === r.winner && r.fate[u.hid] === 'captive') r.fate[u.hid] = 'wound'; // 이긴 쪽은 붙잡히지 않음
    const st = u => { const p = person(u); return p && ISLE.People && ISLE.People.stars ? ISLE.People.stars(p) : u.star || 0; }, v0 = {}; for (const u of B.units) if (u.hid != null) v0[u.hid] = st(u); let chg = []; try { chg = v.onOver && v.onOver(r) || []; } catch (e) { console.error('싸움 뒤', e); } v.over = true; v.st = 'over'; v.flags = null; for (const b of v.lowEl.querySelectorAll('button')) b.disabled = true; const win = v.me ? r.winner === v.me : null; snd(win === false ? 'lose' : 'win'); const F = { dead: ['skull', '세상을 떠났어요'], wound: ['medic', '다쳤어요'], captive: ['ring', '붙잡혔어요'] };
    const row = u => { const f = r.fate[u.hid], k = r.kills[u.hid], s1 = f === 'dead' ? v0[u.hid] : st(u), up = s1 > v0[u.hid]; return el('div', { cls: 'item' }, face(u, 48, f ? 'sad' : 'calm'), el('span', { cls: 'grow' }, el('b', {}, u.name), el('p', {}, [f ? f === 'captive' && u.side !== v.me && v.me ? '우리가 붙잡았어요' : F[f][1] : '무사해요', k ? `${k}명 쓰러뜨림` : '', up ? '별이 늘었어요' : ''].filter(Boolean).join(', ')), s1 ? el('div', { cls: 'bv-vet' + (up ? ' up' : ''), css: 'justify-content:flex-start;height:18px' }, Array.from({ length: s1 }, () => star(18))) : null), icon(f ? F[f][0] : 'shield', 32)); };
    const foeB = B.units.find(u => foeOf(u) && !u.alive && (u.boss || u.was)), cp = B.units.find(u => foeOf(u) && u.hid != null && r.fate[u.hid] === 'captive'), sp = B.rv === 2 && win !== false ? cp ? cp : foeB && B.units.filter(u => u.alive && !foeOf(u)).sort((a, b) => b.kills - a.kills)[0] : null, sl = sp && line(sp === cp ? 'captured' : 'win', sp), lw = B.rv === 2 && win === false && r.how !== 'flee' && BT().loseWhy(B, v.me), lt = lw > -1 && ISLE.BattleLines && ISLE.BattleLines.lose[lw];
    const first = v.me || 'att', ls = [first, other(first)].map(sd => [sd, B.units.filter(u => u.side === sd && u.hid != null)]).filter(q => q[1].length), pct = q => Math.round(q * 100) + '%';
    v.root.append(el('div', { cls: 'bv-pop bv-end' }, el('div', { cls: 'px' }, el('h2', {}, win == null ? `${J(r.winner === 'att' ? v.nm.att : v.nm.def, '이', '가')} 이겼어요` : win ? '이겼어요' : r.fled ? '물러났어요' : '졌어요'), el('p', { cls: 'lead' }, r.text ? r.text + '.' : ''), lt ? el('p', { cls: 'lead' }, lt + '.') : null, endPic(), sl ? el('div', { cls: 'bv-end1' }, face(sp, 48), el('p', { cls: 'px' }, sl)) : null, el('div', { cls: 'bv-sum' }, el('div', {}, '싸운 차례', el('b', {}, r.turns)), el('div', {}, (v.me ? '우리' : v.nm.att) + ' 잃음', el('b', {}, pct(first === 'att' ? r.lossA : r.lossD))), el('div', {}, (v.me ? '상대' : v.nm.def) + ' 잃음', el('b', {}, pct(first === 'att' ? r.lossD : r.lossA)))),
      el('div', { cls: 'bv-fates' }, ls.length ? ls.map(q => [el('h3', {}, v.nm[q[0]]), q[1].map(row)]) : el('p', { cls: 'note' }, '이름난 장수는 싸우지 않았어요.')), chg.length ? el('ul', { cls: 'bv-chg' }, chg.map(c => el('li', {}, icon(c.i), el('span', {}, c.t)))) : null, btn('확인', () => { const f = v.onDone; close(); f && f(r); }, { cls: 'main fill go', id: 'bv-done' }))));
  }

  /* ───────── 여닫기 ───────── */
  function open(B, o) {
    if (V) close(); o = o || {}; if (!document.getElementById('bv-css')) { const c = document.createElement('style'); c.id = 'bv-css'; c.textContent = CSS; document.head.append(c); }
    const me = o.playerSide === undefined ? B.playerSide || null : o.playerSide, v = V = { B, S: o.S || ISLE.S || {}, req: o.req || null, me, auto: !!o.auto || !me, onDone: o.onDone, onOver: o.onOver, onTurn: o.onTurn, d: {}, spr: {}, ic: {}, waits: [], floats: [], shots: [], hist: [], hits: [], turn0: null, prev: null, names: 0, fx: Fx(), shake: 0, time: 0, last: performance.now(), font: getComputedStyle(document.documentElement).getPropertyValue('--title').trim() || 'sans-serif', stop: 0, speed: LAST.speed, cutOn: LAST.cut, st: 'busy', undone: !!o.undone, turbo: false };
    for (const u of B.units) if (u.nation === -2 && ISLE.Outside && ISLE.Outside.nation) u.color = ISLE.Outside.nation(v.S).color; v.tut = 0; try { if (me && !o.auto && localStorage.getItem('isle_bv_seen') !== '1') v.tut = 3; } catch (e) { } v.nm = {}; for (const s of ['att', 'def']) { const u = B.units.find(q => q.side === s); v.nm[s] = u ? nation(u) : ''; } if (v.nm.att === v.nm.def) v.nm = { att: v.nm.att + ' (침)', def: v.nm.def + ' (지킴)' };
    for (const u of B.units) v.spr[u.id] = sprite(u, false); if (me && B.side === me) v.turn0 = BT().clone(B); v.fk = faces();
    v.cv = el('canvas', { 'aria-label': '싸움터' }); v.fieldEl = el('div', { cls: 'bv-field' }, v.cv); v.goalEl = el('div', { cls: 'bv-goal' }); v.icEl = el('span', {}); v.dotsEl = el('div', { cls: 'bv-dots', role: 'img' }); v.lowEl = el('div', { cls: 'bv-low wood' });
    v.root = el('div', { cls: 'bv', role: 'dialog', 'aria-label': '싸움터' }, el('div', { cls: 'bv-top wood' }, v.icEl, v.goalEl, v.dotsEl, el('button', { cls: 'bv-menu', id: 'bv-menu', 'aria-label': '그림 뜻과 설정', on: menu }, el('i'), el('i'), el('i'))), v.fieldEl, v.lowEl); document.body.append(v.root);
    const spot = e => { const r = v.cv.getBoundingClientRect(), X = (e.clientX - r.left) * v.D, Y = (e.clientY - r.top) * v.D, h = v.hits.find(q => X >= q.x && X <= q.x + q.w && Y >= q.y && Y <= q.y + q.w); return { h, x: Math.floor((X - v.ox) / v.T), y: Math.floor((Y - v.oy) / v.T) }; }, unitAt = q => q.h ? BT().unit(B, q.h.id) : B.units.find(u => u.alive && u.x === q.x && u.y === q.y) || B.props.find(p => p.alive && p.x === q.x && p.y === q.y); let hold = 0, long = false;
    v.cv.addEventListener('pointerdown', e => { long = false; clearTimeout(hold); const q = spot(e); hold = setTimeout(() => { const u = V === v && v.st === 'idle' && unitAt(q); if (u) { long = true; about(u); } }, 420); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) v.cv.addEventListener(t, () => clearTimeout(hold)); v.cv.addEventListener('contextmenu', e => e.preventDefault());
    v.cv.addEventListener('click', e => { if (long) { long = false; return; } if (v.st !== 'idle') return; const q = spot(e); if (q.h) { const u = BT().unit(B, q.h.id); if (u && u.alive) return tapUnit(u); } if (q.x >= 0 && q.y >= 0 && q.x < 8 && q.y < 10) tapCell({ x: q.x, y: q.y }); });
    v.onR = () => { if (V === v) layout(); }; addEventListener('resize', v.onR); sync(); layout(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (V === v) { v.headK = ''; head(); } }); v.raf = requestAnimationFrame(frame);
    keep(v); (o.resume ? banner('이어서 싸워요', '', 'me') : intro()).then(() => { if (V !== v) return; v.names = v.time + 2; return o.resume ? 0 : banner(me ? B.side === me ? '우리 차례' : '상대 차례' : v.nm[B.side] + ' 차례', '', !me || B.side === me ? 'me' : 'foe', B.side); }).then(() => { if (V === v) me && B.side === me && !v.auto ? next() : run(); });
  }
  async function intro() { // 두 대장 얼굴과 이름을 크게 한 번
    const v = V, B = v.B, a = v.me || 'att', b = s => B.units.find(u => u.side === s && u.boss) || B.units.find(u => u.side === s), one = s => { const u = b(s), t = s === a ? line('start', u) : ''; return el('div', {}, face(u, Math.min(144, v.root.clientWidth / 2 - 40 | 0)), el('b', {}, icon('crown', 24), u.name), el('small', {}, v.nm[s]), t ? el('p', { cls: 'px' }, t) : null); }, w = el('div', { cls: 'bv-intro' }, el('h2', {}, B.rv === 2 && B.goal.kind === 'boss' ? '적 대장을 잡아라!' : B.goal[a]), el('div', { cls: 'bv-vs' }, one(a), one(other(a))));
    w.addEventListener('click', () => { for (const q of v.waits) q.t = q.ms; }); v.root.append(w); snd('war'); await sleep(1500); w.remove();
  }
  function close() { const v = V; if (!v) return; V = null; cancelAnimationFrame(v.raf); removeEventListener('resize', v.onR); v.waits.length = 0; v.root.remove(); v.cv.width = 1; for (const c of [hiCache, greyCache, whiteCache, dustCache, fitCache]) c.clear(); }
  ISLE.BattleView = { open, close, isOpen: () => !!V, debug: { get v() { return V; }, turbo(b) { if (V) V.turbo = b; }, tap: tapCell, sync() { sync(); next(); } } };
})();
