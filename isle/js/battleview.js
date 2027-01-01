// ISLE.BattleView — 턴제 칸 싸움 화면. open(B,{S,req,playerSide,auto,onDone}), close(), isOpen()
//  규칙은 전부 ISLE.Battle이 셈하고, 여기서는 돌아온 사건을 차례로 보여 주기만 함.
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
.bv{position:fixed;inset:0;z-index:35;display:flex;flex-direction:column;background:#1b2a22;color:var(--paper-hi);font:500 13px/1.4 var(--text);touch-action:manipulation;user-select:none;-webkit-user-select:none;overflow:hidden}
.bv canvas{display:block;image-rendering:pixelated}
.bv-top{flex:none;padding:calc(3px + var(--st)) 6px 4px;z-index:2;position:relative}
.bv-goal{display:flex;align-items:center;gap:7px;min-height:26px;font:400 15px/1.2 var(--title);white-space:nowrap}
.bv-goal span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.bv-goal b{font-weight:400;color:#f8dc90}
.bv-strip{height:28px;margin:1px 0 4px;background:var(--wood-lo);display:flex;justify-content:center;align-items:center;overflow:hidden}
.bv-info{height:62px;display:flex;align-items:center;gap:9px;padding:5px 9px 5px 6px;color:var(--ink);margin:3px}
.bv-pop .btn.main{width:calc(100% - 6px)}
.bv-face{flex:none;width:52px;height:52px;padding:2px;background:var(--c,#7d6a4c);box-shadow:0 0 0 2px var(--edge);overflow:hidden}
.bv-info .m{flex:1;min-width:0}.bv-info .n{display:flex;align-items:baseline;gap:7px;white-space:nowrap;overflow:hidden}
.bv-info .n b{font:400 15.5px/1.15 var(--title)}.bv-info small{font-size:12.5px;color:var(--ink2);white-space:nowrap}
.bv-st{display:flex;gap:9px;font-size:12.5px;line-height:1.35;white-space:nowrap;overflow:hidden}
.bv-hp{height:11px;background:var(--edge);padding:2px;position:relative;display:flex}.bv-hp i{display:block;height:100%;background:#5fa845}.bv-hp i.foe{background:#d94343}.bv-hp i.bad{animation:bvb .8s steps(2) infinite}
.bv-hp i.cut{background:#fff3c4;animation:bvb .6s steps(2) infinite}@keyframes bvb{50%{opacity:.25}}
.bv-field{flex:1;min-height:0;position:relative;overflow:hidden;cursor:pointer}.bv-field>canvas{position:absolute;left:0;top:0;touch-action:manipulation}
.bv-low{flex:none;height:calc(214px + var(--sb));padding:6px 6px calc(5px + var(--sb));display:flex;flex-direction:column;z-index:2;position:relative}
.bv-hint{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13.5px;line-height:1.35;padding:0 6px;color:#f6e3b4;overflow:hidden}
.bv-g{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;flex:none}.bv-g .btn{padding:3px 4px 5px;font-size:14.5px;gap:5px;min-width:0;white-space:nowrap;min-height:45px}
.bv-g .w2{grid-column:span 2}.bv-g .w3{grid-column:span 3}.bv-g .btn small{display:block;font:500 12.5px/1.1 var(--text);opacity:.85}
.bv-g .btn.v{flex-direction:column;gap:1px}.bv-g .btn.main{font-size:16px}.bv .ic{flex:none}
.bv-fc{flex:1;min-height:0;color:var(--ink);margin:3px;padding:6px 7px;display:flex;flex-direction:column;gap:4px}
.bv-duo{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 40px minmax(0,1fr);gap:5px;align-items:center}
.bv-p{display:flex;gap:7px;align-items:center;min-width:0}.bv-p.r{flex-direction:row-reverse;text-align:right}.bv-p .m{flex:1;min-width:0}
.bv-p b{display:block;font:400 14.5px/1.15 var(--title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bv-p em{display:block;font:400 17px/1.15 var(--title);color:var(--red);white-space:nowrap}
.bv-p .bv-hp{margin:2px 0 3px}.bv-p em.no{font-size:14px;line-height:1.4;color:var(--ink2)}.bv-p small{font-size:12.5px;line-height:1.2;color:var(--ink2);white-space:nowrap}
.bv-mid{display:flex;flex-direction:column;align-items:center;font-size:12.5px;line-height:1.2;text-align:center;gap:2px}.bv-mid.up{color:var(--green)}.bv-mid.dn{color:var(--red)}
.bv-why{text-align:center;font-size:13px;line-height:1.3;color:var(--ink);background:var(--paper-lo);padding:2px 6px;flex:none}
.bv-two{display:grid;grid-template-columns:1fr 1.7fr;flex:none}.bv-two .btn{min-height:44px;padding:2px 6px 4px}
.bv-board{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 4px 4px;font-size:12.5px;line-height:1.3}.bv-board>div{display:flex;align-items:center;gap:7px;white-space:nowrap;min-width:0}.bv-board span{overflow:hidden;text-overflow:ellipsis}.bv-board>div:last-child{flex-direction:row-reverse}.bv-board .bv-hp{flex:1;min-width:50px}
.bv-log{flex-direction:column;justify-content:flex-end!important;gap:1px;font-size:13px}.bv-log p:not(:last-child){opacity:.7}
.bv-ban{position:absolute;left:0;right:0;top:0;height:44px;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 8px;text-align:center;font:400 18px/1.1 var(--title);pointer-events:none;z-index:3;animation:bvs .22s steps(5)}
.bv-ban small{font:500 13px/1.2 var(--text);color:#f0dcae}.bv-ban.me{background:#24598f}.bv-ban.foe{background:var(--red)}@keyframes bvs{from{transform:translateX(-60%);opacity:0}}
.bv-say{position:absolute;z-index:4;max-width:230px;padding:5px 9px;color:var(--ink);font-size:13px;line-height:1.35;pointer-events:none}
.bv-cut{position:absolute;inset:0;z-index:6;background:rgba(9,18,22,.86);display:flex;flex-direction:column;justify-content:center;cursor:pointer;animation:bvo .14s steps(3)}@keyframes bvo{from{opacity:0}}
.bv-cut.out{opacity:0;transition:opacity .12s steps(3)}
.bv-pl{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:0 6px 7px}.bv-pl>div{padding:6px 9px 8px;color:var(--ink);min-width:0;border-top:5px solid var(--c)}.bv-pl>div:last-child{text-align:right}.bv-pl>div:last-child .bv-hp{flex-direction:row-reverse}
.bv-pl b{display:block;font:400 15.5px/1.2 var(--title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bv-pl small{display:flex;justify-content:space-between;font-size:12.5px;color:var(--ink2);line-height:1.4}
.bv-scene{position:relative;overflow:hidden;box-shadow:0 -4px 0 var(--edge),0 4px 0 var(--edge)}
.bv-sk{position:absolute;top:9px;left:50%;transform:translateX(-50%);padding:4px 18px 6px;font:400 17px/1.2 var(--title);white-space:nowrap}
.bv-line{margin:13px 9px 0;min-height:66px;padding:6px 10px 6px 7px;color:var(--ink);display:flex;gap:10px;align-items:center;font-size:14.5px;line-height:1.4}.bv-line b{display:block;font:400 14px/1.2 var(--title);color:var(--red)}
.bv-tap{text-align:center;font-size:12.5px;color:#b9c6bd;margin-top:9px}
.bv-duel{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:center;gap:14px;color:var(--paper-hi);background:repeating-linear-gradient(115deg,#3a0f12 0 14px,#4b1417 14px 28px);animation:bvo .14s steps(3)}
.bv-duel h2{text-align:center;font-size:28px;line-height:1.2;color:#ffd75a;text-shadow:3px 0 0 var(--edge),-3px 0 0 var(--edge),0 3px 0 var(--edge),0 -3px 0 var(--edge)}.bv-dg{text-align:center;font-size:13.5px;line-height:1.4;padding:0 20px}
.bv-dd{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 12px;width:min(100%,560px);margin:0 auto}.bv-ds{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0;animation:bvl .3s steps(6)}.bv-ds.r{animation-name:bvr}.bv-ds b{font:400 17px/1.2 var(--title)}.bv-ds p{color:var(--ink);padding:7px 9px;font-size:14px;line-height:1.4;text-align:center;margin:3px}@keyframes bvl{from{transform:translateX(-110%)}}@keyframes bvr{from{transform:translateX(110%)}}
.bv-pop{position:absolute;inset:0;z-index:8;display:grid;place-items:center;padding:16px;background:rgba(9,18,22,.66)}
.bv-pop>.px{width:100%;max-width:400px;max-height:calc(100% - 10px);overflow-y:auto;color:var(--ink);padding:16px 14px 12px;animation:pop .2s steps(4)}
.bv-pop h2{font-size:22px;line-height:1.35;text-align:center}.bv-pop .lead{font-size:13.5px}.bv-lv{display:flex;gap:14px;align-items:center;margin:12px 4px}.bv-lv p{font-size:14px;line-height:1.55}.bv-lv p b{color:var(--green)}
.bv-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin:12px 0}.bv-sum div{background:var(--paper-lo);padding:6px 4px;text-align:center;font-size:12.5px;color:var(--ink2);line-height:1.35}.bv-sum b{display:block;font:400 16px/1.25 var(--title);color:var(--ink)}
.bv-fates{max-height:38vh;overflow-y:auto}.bv-fates .item{min-height:58px}.bv-fates h3{font-size:14.5px;margin:8px 0 2px;color:var(--ink2)}
@media (max-height:770px){.bv-info{height:58px}.bv-low{height:calc(164px + var(--sb));padding-top:4px}.bv-g{grid-template-columns:repeat(4,1fr)}.bv-g .btn{font-size:14px;padding:2px 2px 4px;gap:3px}.bv-g .w3{grid-column:span 2}.bv-hint{font-size:13px}.bv-fc{padding:3px 6px;gap:2px}.bv-p em{font-size:15.5px;line-height:1.1}.bv-why{padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bv-two .btn{min-height:44px}}
@media (max-height:705px){.bv-strip{display:none}}
@media (min-width:700px){.bv-top,.bv-low{padding-left:calc(50vw - 260px);padding-right:calc(50vw - 260px)}}
@media (min-width:860px),(orientation:landscape) and (min-width:600px){.bv{display:grid;grid-template-columns:minmax(0,1fr) min(392px,46vw);grid-template-rows:auto minmax(0,1fr)}.bv-field{grid-column:1;grid-row:1/3}.bv-top{grid-column:2;grid-row:1;padding:8px 8px 6px;box-shadow:-3px 0 0 var(--edge),inset 0 -3px 0 var(--wood-lo)}.bv-low{grid-column:2;grid-row:2;height:auto;padding:8px;box-shadow:-3px 0 0 var(--edge)}.bv-fc{flex:0 1 230px;margin-top:auto}.bv-hint{font-size:15px}}
@media (min-width:1500px) and (min-height:900px){.bv{grid-template-columns:minmax(0,1fr) 480px}.bv-low,.bv-info,.bv-goal{zoom:1.22}}
.bv-pl,.bv-line{width:min(100%,var(--w,100%));margin-left:auto;margin-right:auto}.bv-line{width:calc(min(100%,var(--w,100%)) - 18px)}
.bv-glow{animation:bvg .7s steps(3) infinite alternate;position:relative;z-index:1}@keyframes bvg{from{outline:0 solid #ffe27a}to{outline:5px solid #ffe27a;outline-offset:2px}}
.bv-chg{list-style:none;padding:0;margin:0 0 6px}.bv-chg li{display:flex;gap:8px;align-items:flex-start;padding:6px 8px;margin-bottom:3px;background:#f8dc90;font-size:13.5px;line-height:1.4}`;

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
  const aj = u => { const p = u.hid != null && V.S && (V.S.people || []).find(q => q.id === u.hid); return p ? ISLE.ageJob(V.S, p) : ''; }; // 46살 (장수)
  function face(u, css, mood) {
    if (u.prop) return el('span', { cls: 'bv-face', c: '#8d5f17' }, (() => { const c = blank(24, 24), x = cx(c); drawProp(x, 1, u, 12, 23); return show(c, 48); })());
    let p = person(u) || { id: 'x' + u.id, name: u.name, sex: u.sex, face: u.face, cls: u.cls, nation: u.nation, house: null, general: true, born: (V.S.year || 0) - 30 }; const N0 = p.ruler && V.S.nations && V.S.nations.find(q => q.id === p.nation); if (N0 && N0.era > 0 && N0.era < 5 && /공화국|민주국|독재|귀족정/.test(N0.gov)) p = Object.assign({}, p, { ruler: false, general: false });
    let c = art('portrait', p, { era: u.era, mood, color: u.color, S: V.S });
    if (!c) { const f = sprite(u, false).idle(0).c; c = blank(24, 24); const hi = f.width / 32; cx(c).drawImage(f, 4 * hi, 0, 24 * hi, 24 * hi, 0, 0, 24, 24); }
    return el('span', { cls: 'bv-face', c: col(u).main, css: css !== 48 ? `width:${css + 4}px;height:${css + 4}px` : '' }, fill(c, css));
  }
  const fill = (c, css) => { const o = show(c, css); if (parseFloat(o.style.width) < css - 1) { o.style.width = o.style.height = css + 'px'; o.style.imageRendering = 'auto'; } return o; }; // 얼굴은 칸을 꽉 채움
  const foeOf = u => u.side !== (V.me || 'att');
  const hpBar = (hp, mhp, cut, foe) => { const f = Math.max(0, hp - (cut || 0)) / mhp; return el('div', { cls: 'bv-hp' }, el('i', { cls: (foe ? 'foe ' : '') + (f < .3 ? 'bad' : ''), css: `width:${f * 100}%` }), cut ? el('i', { cls: 'cut', css: `width:${Math.min(hp, cut) / mhp * 100}%` }) : null); };

  /* ───────── 유닛 그림: 코드 그림 32·128, 바깥 그림 64 모두 ───────── */
  const hiCache = lru(160), greyCache = lru(160), whiteCache = lru(60), fitCache = lru(160);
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
  function half(c, n) { // 64짜리를 한 칸에 딱 맞게: n배(홀수) 키운 뒤 반으로
    let g = fitCache.get(c); if (g && g.n === n) return g; const a = blank(c.width * n, c.height * n), y = cx(a); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, a.width, a.height); g = blank(a.width / 2, a.height / 2); const x = cx(g); x.imageSmoothingEnabled = true; x.drawImage(a, 0, 0, g.width, g.height); g.n = n; fitCache.set(c, g); return g; }
  const hiK = (f, s, big) => !f.hi ? s : big ? Math.max(1, Math.round(s * 1.34)) : s * 32 / f.c.height; // 싸움터에서는 키가 한 칸을 넘지 않음
  // x,y = 발 가운데(그림 도트), s = 화면 배율(정수). 64짜리는 정수 배율 중 알맞은 것
  function blit(ctx, s, f, x, y, flip, o, big) {
    o = o || {}; let c = f.c; if (o.white) c = white(c); else if (o.grey || f.burnt) c = grey(c); const k = hiK(f, s, big); if (k % 1) c = half(c, s); const w = f.c.width * k, h = f.c.height * k;
    ctx.save(); ctx.globalAlpha = o.a == null ? 1 : o.a; ctx.translate(Math.round(x * s), Math.round(y * s)); if (flip) ctx.scale(-1, 1); ctx.translate((f.dx || 0) * k, (f.dy || 0) * k); if (f.lie) { ctx.rotate(-Math.PI / 2 * f.lie); if (f.lie === 1) ctx.translate(Math.round(-h * .06), Math.round(h * .16)); }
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
  function label(ctx, s, t, x, y, px, color) { ctx.font = `600 ${Math.round(px * dpr())}px ${V.font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4 * dpr(); ctx.strokeStyle = '#1e1420'; ctx.strokeText(t, x * s, y * s); ctx.fillStyle = color; ctx.fillText(t, x * s, y * s); }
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
    let dt = real * v.speed * (v.me && v.B.side !== v.me && !v.auto ? v.cut ? 1.4 : 2.6 : 1) * /* 상대 차례는 빨리 */ (v.cut && v.cut.skip ? 7 : 1); v.time += real; if (v.stop > 0) { v.stop -= dt; dt = 0; } /* 세게 맞은 순간 멈칫 */ let moved = v.waits.length > 0;
    for (const w of v.waits.slice()) { w.t += dt * 1000; if (w.fn) { const k = clamp(w.t / w.ms, 0, 1); try { w.fn(k); } catch (e) { console.error(e); } } if (w.t >= w.ms) { v.waits.splice(v.waits.indexOf(w), 1); w.r(); } }
    v.fx.step(dt); for (let i = v.floats.length - 1; i >= 0; i--) if ((v.floats[i].t += dt) > v.floats[i].life) v.floats.splice(i, 1); if (v.shake > 0) v.shake = Math.max(0, v.shake - dt * 22);
    if (v.cut) { v.cut.fx.step(dt); v.cut.shake = Math.max(0, v.cut.shake - dt * 30); drawCut(); } else if (moved || v.fx.L.length || v.floats.length || (v.odd = !v.odd)) drawMap();
  }

  /* ───────── 싸움터 그리기 ───────── */
  const FLAT = { plain: '#9dab62', grass: '#7fa852', forest: '#4c7a42', hill: '#a89a62', water: '#3f86a8', bridge: '#9c7446', road: '#c4a672', wall: '#8b8a94', gate: '#8a6238', stairs: '#a5a3a6', house: '#a86a44', sand: '#dcc894', snow: '#e4ecf0', rock: '#77747c', camp: '#b98d4f', throne: '#c8604a', trench: '#6b5238', wire: '#8e8a72', rubble: '#8f867a', street: '#a8a39c' };
  function layout() {
    const v = V, r = v.fieldEl.getBoundingClientRect(), D = dpr(), W = Math.max(1, Math.round(r.width * D)), H = Math.max(1, Math.round(r.height * D)); v.s = Math.max(1, Math.floor(Math.min(W / 256, H / 320) + .02)); if (H < 318 * v.s) v.s = Math.max(1, v.s - 1);
    v.cv.width = W; v.cv.height = H; v.cv.style.width = W / D + 'px'; v.cv.style.height = H / D + 'px'; v.T = 32 * v.s; v.ox = Math.floor((W - 8 * v.T) / 2); v.oy = Math.floor((H - 10 * v.T) / 2); v.mx = Math.ceil(Math.max(0, v.ox) / v.T); v.my = Math.ceil(Math.max(0, v.oy) / v.T); ground(); strip(); drawMap();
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
    const m = v.mark; if (v.danger) for (const c of v.danger) cellBox(x, c, 'rgba(150,40,120,.24)', 'rgba(200,80,170,.55)', 0); if (m) { for (const c of m.red || []) cellBox(x, c, 'rgba(214,52,40,.34)', 'rgba(255,150,120,.75)'); for (const c of m.blue || []) cellBox(x, c, 'rgba(46,120,220,.4)', 'rgba(160,214,255,.85)'); for (const c of m.green || []) cellBox(x, c, 'rgba(70,170,70,.36)', 'rgba(200,250,170,.85)'); }
    const g = B.goal; if (g.cell && g.kind !== 'protect') { corners(x, g.cell, bl ? '#ffe27a' : '#e3ae45', 1); const ic = v.flag || (v.flag = art('icon', 'flag', 16)); if (ic) { const k = Math.max(1, Math.round(s / 2)); x.drawImage(ic, v.ox + g.cell.x * T + T - 16 * k, v.oy + g.cell.y * T, 16 * k, 16 * k); } }
    x.setTransform(1, 0, 0, 1, v.ox + sh, v.oy);
    for (const q of B.smoke) for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(226,224,216,${.5 + i % 2 * .16})`; const a = v.time * .8 + i * 1.3 + q.x, r = 9 + i % 3 * 3; x.fillRect(Math.round(q.x * 32 + 6 + i * 4 + Math.sin(a) * 3) * s, Math.round(q.y * 32 + 8 + (i * 7) % 15 + Math.cos(a) * 2) * s, r * s, (r - 3) * s); }
    for (const q of B.fires) for (let i = 0; i < 9; i++) { const t = (v.time * 1.7 + i * .37) % 1; x.fillStyle = FXC.fire[Math.min(3, t * 4 | 0)]; const r = Math.round(7 * (1 - t)) + 1; x.fillRect(Math.round(q.x * 32 + 4 + (i * 11) % 24) * s, Math.round(q.y * 32 + 28 - t * 20 - r) * s, r * s, r * s); }
    const L = B.props.map(p => ({ p, x: p.x, y: p.y, d: v.d[p.id] })).concat(B.units.map(u => ({ u, d: v.d[u.id], x: v.d[u.id].x, y: v.d[u.id].y }))).filter(q => q.d.a > 0).sort((a, b) => a.y - b.y);
    for (const q of L) {
      const d = q.d, cx = q.x * 32 + 16 + (d.dx || 0), cy = q.y * 32 + 30 + (d.dy || 0); if (q.p) { x.globalAlpha = d.a; drawProp(x, s, q.p, cx + (d.sh ? Math.round(Math.sin(v.time * 80)) * 2 : 0), cy); x.globalAlpha = 1; continue; }
      const u = q.u, c = col(u), R = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(Math.round(cx + a) * s, Math.round(cy + b) * s, w * s, h * s); };
      x.globalAlpha = d.a; const act = u.acted && u.side === B.side && !d.busy; // 발밑 둥근 자리: 편 색
      const base = act ? '#6b6d70' : c.main, lit = act ? '#8d8f92' : c.light; R(-10, -4, 20, 5, '#1e1420'); R(-12, -3, 24, 3, '#1e1420'); R(-9, -3, 18, 3, base); R(-11, -2, 22, 1, base); R(-9, -3, 18, 1, lit);
      const fi = Math.floor(v.time * 5 + (u.x * 3 + u.id.charCodeAt(1))), f = v.spr[u.id][d.anim || 'idle'](d.anim ? d.f | 0 : fi); blit(x, s, f, cx + (d.sh ? Math.round(Math.sin(v.time * 80) * 2) : 0), cy - 1, d.flip, { a: d.a, grey: act, white: d.white }); x.globalAlpha = 1;
    }
    for (const q of L) { // 막대와 표시는 맨 위
      const o = q.u || q.p, d = q.d; if (d.anim === 'dead' || d.a < 1) continue; const X = Math.round(q.x * 32 + (d.dx || 0)), Y = Math.round(q.y * 32 + 28 + (d.dy || 0)), k = clamp(d.hp / o.mhp, 0, 1), R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect((X + a) * s, (Y + b) * s, w * s, h * s); }; const mine = o.side === (v.me || 'att');
      if (o.kind === 'gate' && k === 1) continue; R(q.p ? 3 : 9, 0, q.p ? 26 : 22, 4, '#1e1420'); R(q.p ? 4 : 10, 1, q.p ? 24 : 20, 2, '#5a4a4c'); R(q.p ? 4 : 10, 1, Math.max(d.hp > 0 ? 1 : 0, Math.round((q.p ? 24 : 20) * k)), 2, k < .3 && bl ? '#fff3c4' : mine ? '#6fd84c' : '#e8453a'); if (q.p) continue;
      const u = q.u, kk = Math.max(1, Math.round(s / 2)), ic = v.ic[u.cls] || (v.ic[u.cls] = art('icon', u.cls, 16)), b = 16 * kk + 2 * s; if (ic) { x.fillStyle = '#1e1420'; x.fillRect(X * s, (Y + 4) * s - b, b, b); x.fillStyle = mine ? '#f1e2bd' : '#f0b49a'; x.fillRect(X * s + s, (Y + 5) * s - b, b - 2 * s, b - 2 * s); x.drawImage(ic, X * s + s, (Y + 5) * s - b, 16 * kk, 16 * kk); }
      if (u.boss) { R(24, -27, 7, 5, '#1e1420'); R(25, -26, 1, 3, '#ffd75a'); R(27, -26, 1, 3, '#ffd75a'); R(29, -26, 1, 3, '#ffd75a'); R(25, -24, 5, 1, '#e3ae45'); }
      (u.buffs || []).slice(0, 2).forEach((bf, i) => { // 걸린 효과: 방패·위 화살표·아래 화살표·과녁 모양
        const g = { rally: ['..k..', '.kyk.', 'kyyyk', '.kyk.', '.kkk.'], pin: ['.kkk.', '.krk.', 'krrrk', '.krk.', '..k..'], mark: ['kk.kk', 'krkrk', '.krk.', 'krkrk', 'kk.kk'] }[bf.k] || ['kkkkk', 'kbwbk', 'kbwbk', '.kbk.', '..k..'], C = { k: '#1e1420', y: '#f7d469', r: '#ff6a4c', b: '#4f8fd0', w: '#fff3dc' }; g.forEach((l, y) => { for (let a = 0; a < 5; a++) if (l[a] !== '.') R(1 + a, -26 + i * 7 + y, 1, 1, C[l[a]]); });
      });
    }
    if (m && m.tg) for (const t of m.tg) corners(x2(x, sh), t, bl ? '#fff' : '#ff7a5a', bl ? 0 : 2); if (v.cur) corners(x2(x, sh), v.cur, '#fff6d8', bl ? 0 : 1); if (m && m.link) link(x2(x, sh), m.link[0], m.link[1]);
    if (v.finger && v.st !== 'busy') { x2(x, sh); corners(x, v.finger, bl ? '#fff' : '#ffe27a', bl ? -2 : 1); hand(x, v.finger); }
    x.setTransform(1, 0, 0, 1, v.ox + sh, v.oy); for (const p of v.shots) drawShot(x, s, p); v.fx.draw(x, s);
    for (const f of v.floats) { const up = Math.min(1, f.t * 5) * 11, Y = f.y - up; if (f.num) digits(x, s, f.txt, f.x, Y, f.c, f.z || 1); else label(x, s, f.txt, clamp(f.x, 30, 226), Y, 15, f.c); }
    x.setTransform(1, 0, 0, 1, 0, 0); if (B.weather !== 'clear' && !calm()) { const W = v.cv.width / s, H = v.cv.height / s; x.fillStyle = B.weather === 'rain' ? 'rgba(200,225,245,.6)' : '#f8fbff'; for (let i = 0; i < 46; i++) { const sp = B.weather === 'rain' ? 330 : 26 + i % 5 * 6, y = (i * 53.7 + v.time * sp) % H, X = (i * 97.3 + (B.weather === 'rain' ? -y * .18 : Math.sin(v.time + i) * 7) + W) % W; x.fillRect(Math.round(X) * s, Math.round(y) * s, s * (B.weather === 'rain' || i % 3 ? 1 : 2), s * (B.weather === 'rain' ? 6 : i % 3 ? 1 : 2)); } }
  }
  const x2 = (x, sh) => { x.setTransform(1, 0, 0, 1, sh, 0); return x; };
  function link(x, a, b) { const v = V, s = v.s, n = Math.max(4, Math.hypot(a.x - b.x, a.y - b.y) * 4 | 0); for (let i = 1; i <= n; i++) { const k = (i + v.time * 3 % 1) / (n + 1), X = v.ox + (a.x + (b.x - a.x) * k + .5) * v.T, Y = v.oy + (a.y + (b.y - a.y) * k + .5) * v.T; x.fillStyle = '#1e1420'; x.fillRect(X - 3 * s, Y - 3 * s, 5 * s, 5 * s); x.fillStyle = '#ffb03c'; x.fillRect(X - 2 * s, Y - 2 * s, 3 * s, 3 * s); } }
  function strip() { // 차례 띠: 이번에 움직일 사람부터
    const v = V, B = v.B, o = [B.side, other(B.side)].map(sd => B.units.filter(u => u.alive && u.side === sd).sort((a, b) => a.acted - b.acted || b.spd - a.spd)), n = o[0].length + o[1].length, W = Math.floor((v.stripEl.clientWidth - 2) * dpr()), s = Math.max(1, Math.min(Math.floor(W / (n * 26 + 14)), Math.floor(28 * dpr() / 22))), c = blank((n * 26 + 14) * s, 22 * s), x = cx(c); x.imageSmoothingEnabled = false; let X = 0;
    o.forEach((l, k) => { if (k) { x.fillStyle = '#e3ae45'; for (let i = 0; i < 5; i++) x.fillRect((X + 4 + i) * s, (6 + i) * s, s * 2, (10 - 2 * i) * s); X += 14; } for (const u of l) { const q = col(u), a = u.acted && !k; x.fillStyle = '#1e1420'; x.fillRect(X * s, 0, 25 * s, 22 * s); x.fillStyle = a ? '#55565c' : q.dark; x.fillRect((X + 1) * s, s, 23 * s, 17 * s); const f = v.spr[u.id].idle(0), hi = f.c.width / 32; x.drawImage(a ? grey(f.c) : f.c, 4.5 * hi | 0, (f.foot / hi - (u.mt === 3 ? 18 : 29)) * hi, 23 * hi, 17 * hi, (X + 1) * s, s, 23 * s, 17 * s); x.fillStyle = a ? '#8d8f92' : u.side === (v.me || 'att') ? '#6fd84c' : '#e8453a'; x.fillRect((X + 1) * s, 19 * s, Math.max(1, Math.round(23 * u.hp / u.mhp)) * s, 2 * s); X += 26; } });
    c.style.width = c.width / dpr() + 'px'; c.style.height = c.height / dpr() + 'px'; v.stripEl.replaceChildren(c); v.turnEl.textContent = `차례 ${B.turn}/${B.maxTurn}`; const g = B.goal, a = v.me || 'att'; v.goalEl.textContent = g.kind === 'hold' ? `깃발 자리 세 번 차지 ${g.score[a]}:${g.score[other(a)]}` : g[a];
  }

  /* ───────── 위 정보 ───────── */
  function info(u, at) {
    const v = V, B = v.B; v.shown = u; const e = v.infoEl; if (!u) { e.replaceChildren(el('div', { cls: 'm', css: 'text-align:center' }, el('b', { css: 'font:400 15.5px/1.3 var(--title)' }, B.place || '싸움터'), el('div', { css: 'font-size:12.5px;color:var(--ink2)' }, { clear: '맑음', rain: '비: 불이 안 붙음', snow: '눈: 불이 안 붙음' }[B.weather]))); return; }
    const c = at || { x: u.x, y: u.y }, t = BT().tileInfo(B.tiles[key(c)]), st = (a, b) => el('span', {}, a + ' ', el('b', {}, b)); let cls = u.prop ? '' : ISLE.clsName(u.cls, u.era); if (u.name.startsWith(cls)) cls = '';
    e.replaceChildren(face(u, 48), el('div', { cls: 'm' }, el('div', { cls: 'n' }, el('b', {}, u.name), el('small', {}, u.prop ? '부수면 길이 열림' : [aj(u).includes(`(${cls})`) ? '' : cls, `레벨 ${u.level}`, aj(u), u.side === v.me ? '' : nation(u)].filter(Boolean).join(', ')), el('small', { css: 'margin-left:auto' }, `${u.hp}/${u.mhp}`)), hpBar(u.hp, u.mhp, 0, foeOf(u)), el('div', { cls: 'bv-st' }, u.prop ? st('단단함', u.def) : [st('힘', u.atk), st('막기', u.def), st('걸음', u.mov), st('기세', u.guts), el('span', {}, t.name + (t.cover ? ` -${Math.round(t.cover * 100)}%` : ''))])));
  }

  /* ───────── 아래 조작 ───────── */
  const low = (...k) => V.lowEl.replaceChildren(...k.flat().filter(Boolean)), hint = t => el('div', { cls: 'bv-hint' }, el('span', {}, t));
  const btn = (t, f, o) => { o = o || {}; return el('button', { cls: 'btn ' + (o.cls || ''), on: f, disabled: o.off, id: o.id, 'aria-pressed': o.on == null ? null : String(o.on) }, o.ic ? icon(o.ic) : null, t); };
  function setBtns() {
    const v = V, busy = v.st === 'busy' || v.auto, sp = { 1: 'fast1', 2: 'fast2', 4: 'fast3' };
    return [v.me ? btn(v.auto ? '직접 하기' : '자동', () => { v.auto = !v.auto; v.sel = null; v.finger = null; clear(); if (v.auto) { v.st = 'busy'; run(); } refresh(); }, { ic: 'auto', on: v.auto, id: 'bv-auto' }) : btn('바로 끝내기', () => { v.fast = true; }, { ic: 'fast3', id: 'bv-fast', off: v.fast }),
      btn(`속도 ${v.speed}배`, () => { v.speed = LAST.speed = v.speed === 1 ? 2 : v.speed === 2 ? 4 : 1; refresh(); }, { ic: sp[v.speed], id: 'bv-speed' }), btn(v.cutOn ? '장면 켬' : '장면 끔', () => { v.cutOn = LAST.cut = !v.cutOn; refresh(); }, { ic: 'book', on: v.cutOn, id: 'bv-cutin' })]
      .concat(v.me ? [btn('위험 칸', () => { v.danger = v.danger ? null : BT().threat(v.B, other(v.me)); refresh(); }, { ic: 'skull', on: !!v.danger, off: busy, id: 'bv-danger' }), btn(v.undone ? '되돌림 씀' : '되돌리기', askUndo, { ic: 'close', off: busy || v.undone || !canUndo(), id: 'bv-undo' }), btn('물러나기', askFlee, { ic: 'flee', off: busy, id: 'bv-flee' }), btn('차례 끝', askEnd, { cls: 'main w3', ic: 'flag', off: busy, id: 'bv-end' })] : []);
  }
  function board() { // 두 편 남은 힘
    const v = V, a = v.me || 'att', one = (sd, n) => { const l = v.B.units.filter(u => u.side === sd), al = l.filter(u => u.alive); return el('div', {}, el('span', {}, `${n} ${al.length}명`), hpBar(l.reduce((t, u) => t + Math.max(0, u.hp), 0), l.reduce((t, u) => t + u.mhp, 0) || 1, 0, sd !== a)); };
    return el('div', { cls: 'bv-board' }, one(a, v.me ? '우리' : v.nm[a]), one(other(a), v.me ? '상대' : v.nm[other(a)]));
  }
  const note = t => { const v = V; v.logs.push(t); if (v.logs.length > 3) v.logs.shift(); if (v.auto) refresh(); };
  function refresh() { const v = V; if (!v || v.over) return; strip(); if (['busy', 'idle', 'foe', 'sel'].includes(v.st)) low(v.auto && v.logs.length ? el('div', { cls: 'bv-hint bv-log' }, v.logs.map(t => el('p', {}, t))) : hint(v.msg || ''), board(), el('div', { cls: 'bv-g' }, setBtns())); }
  const clear = () => { V.mark = null; V.cur = null; };
  function ask(t, yes, no, f) { const v = V; if (v.st === 'busy') return; clear(); v.sel = null; v.st = 'ask'; low(el('div', { cls: 'bv-fc px' }, el('div', { cls: 'bv-hint', css: 'color:var(--ink);font-size:14.5px' }, el('span', {}, t)), el('div', { cls: 'bv-two' }, btn(no, idle, { cls: 'pale', id: 'bv-no' }), btn(yes, f, { cls: 'main', id: 'bv-yes' })))); }
  const askEnd = () => { const n = V.B.units.filter(u => u.alive && u.side === V.me && !u.acted).length; n ? ask(`아직 ${n}명이 움직이지 않았어요. 차례를 넘길까요?`, '차례 끝', '더 움직이기', endTurn) : endTurn(); };
  const askFlee = () => ask('정말 물러날까요? 이 싸움은 진 것이 되지만 병사를 덜 잃어요.', '물러나기', '계속 싸우기', () => { V.st = 'busy'; clear(); BT().flee(V.B, V.me); finish(); });
  const canUndo = () => { const v = V, l = v.snaps[v.snaps.length - 1]; return !!l && (l.ver !== v.B.ver || v.snaps.length > 1); };
  const askUndo = () => ask('이번 차례 처음으로 되돌릴까요? 아직 아무도 안 움직였으면 앞 차례로 가요. 한 싸움에 한 번뿐이에요.', '되돌리기', '그냥 두기', () => {
    const v = V; let l = v.snaps[v.snaps.length - 1]; if (l.ver === v.B.ver) { v.snaps.pop(); l = v.snaps[v.snaps.length - 1]; } const c = BT().clone(l); for (const k of Object.keys(v.B)) delete v.B[k]; Object.assign(v.B, c); v.undone = true; v.danger = null; v.intent = null; sync(); ground(); keep(v); snd('page'); banner('시간을 되돌렸어요', '이제 더는 되돌릴 수 없어요', 'me').then(idle);
  });

  /* ───────── 고르기 ───────── */
  function idle() {
    const v = V; if (!v) return; if (v.B.over) return finish(); if (v.auto) { v.st = 'busy'; return run(); } if (v.sel) sync(); v.sel = null; clear(); v.st = 'idle'; const n = v.B.units.filter(u => u.alive && u.side === v.me && !u.acted).length; if (!n) return endTurn();
    v.msg = `움직일 장수를 누르세요. ${n}명 남았어요.`; if (T.on) { v.tip = BT().aiNext(v.B, v.me); const u = v.tip && BT().unit(v.B, v.tip.uid); v.finger = u ? { x: u.x, y: u.y } : null; v.msg = '손가락이 가리키는 우리 장수를 눌러 보세요.'; } if (v.shown && !v.shown.prop && !v.shown.alive) v.shown = null; info(v.shown && BT().unit(v.B, v.shown.id)); refresh();
  }
  // 첫 싸움 손가락: 누를 곳을 반짝임. 두 번 해 보면 끝
  const T = { get on() { return !!(V && V.tut && !V.auto); }, end() { V.tut = 0; V.finger = null; try { localStorage.setItem('isle_bv_seen', '1'); } catch (e) { } } };
  const HAND = ['...oo......', '..owwo.....', '..owwo.....', '..owwooo...', '..owwowwoo.', 'oo.owwwwwwo', 'owoowwwwwwo', 'owwwwwwwwwo', '.owwwwwwwo.', '..owwwwwwo.', '...owwwwo..', '...oooooo..'];
  function hand(x, c) { const v = V, s = v.s, b = Math.round(Math.abs(Math.sin(v.time * 4)) * 5), X = v.ox + (c.x + .42) * v.T, Y = v.oy + (c.y + .5) * v.T + b * s; HAND.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') { x.fillStyle = l[i] === 'o' ? '#1e1420' : j > 9 ? '#e8b886' : '#fff3dc'; x.fillRect(X + i * 2 * s, Y + j * 2 * s, 2 * s, 2 * s); } }); }
  const glow = id => { if (T.on) { const b = V.lowEl.querySelector(id); if (b) b.classList.add('bv-glow'); } };
  function reds(u, cs) { // 옮겨 가서 칠 수 있는 칸
    const B = V.B, o = new Map(); for (const c of cs) { if (u.setup && (c.x !== u.x || c.y !== u.y)) continue; const r = BT().rangeAt(B, u, c.x, c.y); for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) { const n = Math.abs(x - c.x) + Math.abs(y - c.y); if (n >= r[0] && n <= r[1]) o.set(y * 8 + x, { x, y }); } } return o;
  }
  function pick(u) {
    const v = V, B = v.B; v.sel = u; v.st = 'sel'; v.from = { x: u.x, y: u.y }; v.moves = BT().moves(B, u); const mv = new Set(v.moves.map(key)), r = reds(u, v.moves); mv.forEach(k => r.delete(k)); for (const q of B.units) if (q.alive && q.side === u.side) r.delete(key(q));
    v.mark = { blue: v.moves, red: [...r.values()] }; v.reach = new Map(); for (const c of v.moves) for (const d of BT().targets(B, u, c.x, c.y)) if (d.side !== u.side) { const f = BT().forecast(B, u, d, { x: c.x, y: c.y, quick: true }), t = BT().tileInfo(B.tiles[key(c)]), z = f.dmg * f.times + (f.kill ? 20 : 0) - (f.back ? f.back.dmg * .9 : 0) - (f.die ? 40 : 0) + t.cover * 6 - c.cost * .1, o = v.reach.get(d.id); if (!o || z > o.z) v.reach.set(d.id, { z, c }); }
    v.mark.tg = [...v.reach.keys()].map(i => BT().unit(B, i)); v.cur = u; info(u); v.msg = u.setup ? '포는 움직이면 이번 차례에 못 쏴요. 파란 칸이나 붉은 상대를 누르세요.' : '파란 칸을 누르면 걸어가요. 붉은 상대를 바로 눌러도 돼요.'; if (T.on) { const p = v.tip && v.tip.uid === u.id ? v.tip : null, e = v.mark.tg[0]; v.finger = e ? { x: e.x, y: e.y } : p ? p.move : null; v.msg = e ? '붉은 상대를 누르면 알아서 다가가요.' : '파란 칸을 누르면 걸어가요.'; } refresh();
  }
  function foe(u) {
    const v = V, B = v.B; v.finger = null; v.sel = null; v.st = 'foe'; clear(); v.cur = u; info(u); if (u.prop) { v.msg = `${J(u.name, '은', '는')} 부술 수 있어요.`; return refresh(); }
    if (u.side === v.me) { v.msg = `${J(u.name, '은', '는')} 이번 차례에 이미 움직였어요.`; return refresh(); }
    if (!v.intent || v.intent.ver !== B.ver) v.intent = { ver: B.ver, l: BT().intent(B) }; const it = v.intent.l.find(q => q.uid === u.id), d = it && it.target && BT().unit(B, it.target); v.mark = { red: BT().threat(B, u.side, u.id), link: d && d !== u ? [u, d] : null };
    v.msg = it ? `${u.name}: ${it.text}` + (it.dmg ? `. 맞으면 ${it.dmg}` + (it.kill ? ', 쓰러져요!' : ' 다쳐요.') : '.') : `${J(u.name, '은', '는')} 형편을 살피고 있어요.`; refresh();
  }
  function tapCell(c) {
    const v = V, B = v.B; if (!v || v.over || v.st === 'busy') return; const on = B.units.find(u => u.alive && (v.sel === u && v.at ? v.at : u).x === c.x && (v.sel === u && v.at ? v.at : u).y === c.y) || B.props.find(p => p.alive && p.x === c.x && p.y === c.y);
    const at = (v.list || []).find(t => t.x === c.x && t.y === c.y), land = v.kind === 'skill' && v.skill && BT().skillInfo(v.skill).k === 'tile'; // 숲·다리 칸은 장수가 아니라 자리로 찾음
    if (v.st === 'confirm') { if (land && v.tgt && v.tgt.x === c.x && v.tgt.y === c.y) return doIt(); if (land && at) return forecast(at, v.kind, v.skill, v.back); if (on && on === v.tgt) return doIt(); return v.back(); }
    if (v.st === 'target') { if (land) { if (at) forecast(at, v.kind, v.skill, targetBack); return; } if (on && v.list.includes(on)) return forecast(on, v.kind, v.skill, targetBack); return; }
    if (v.st === 'menu') { if (on && on.side !== v.me) { const l = BT().targets(B, v.sel, v.at.x, v.at.y); if (l.includes(on)) return forecast(on, 'attack', null, menu); } return; }
    if (v.st === 'ask') return; snd('tap');
    if (v.st === 'sel') {
      const u = v.sel; if (on && on !== u && v.reach.has(on.id)) return walkTo(v.reach.get(on.id).c).then(() => { info(on); forecast(on, 'attack', null, stepBack); });
      if (v.moves.some(m => m.x === c.x && m.y === c.y)) return walkTo(c).then(menu); if (!on) return idle();
    }
    if (!on) { if (v.st !== 'idle') idle(); const t = BT().tileInfo(B.tiles[key(c)]); v.cur = c; v.msg = t.name + (t.cost[0] > 9 ? ': 지나갈 수 없는 곳이에요.' : (t.cover ? `: 피해를 ${Math.round(t.cover * 100)}% 막아 줘요.` : ': 가려 주는 것이 없어요.') + (t.cost[0] > 1 ? ' 걸음이 느려져요.' : '')); return refresh(); }
    if (on.side === v.me && !on.acted && !on.prop) return pick(on); foe(on);
  }
  async function walkTo(c) { const v = V, u = v.sel; v.finger = null; v.st = 'busy'; v.mark = null; v.cur = null; v.at = { x: c.x, y: c.y }; if (c.x !== u.x || c.y !== u.y) await walk(u, BT().path(v.B, u, c.x, c.y)); info(u, v.at); }
  function stepBack() { const v = V, u = v.sel, d = v.d[u.id]; d.x = u.x; d.y = u.y; v.at = null; pick(u); }
  function menu() {
    const v = V, B = v.B, u = v.sel, p = v.at; v.st = 'menu'; v.cur = p; info(u, p); const at = BT().targets(B, u, p.x, p.y), gun = u.setup && (p.x !== u.x || p.y !== u.y); v.mark = { tg: at, red: at };
    const b = [btn('공격', () => choose('attack', null, at), { cls: 'main', ic: u.cls === 'medic' ? 'melee' : u.cls, off: !at.length, id: 'bv-attack' })];
    if (u.cls === 'medic') { const l = BT().targets(B, u, p.x, p.y, 'heal'); b.push(btn('치료', () => choose('heal', null, l), { ic: 'heart', off: !l.length, id: 'bv-heal' })); }
    for (const k of u.skills) { const s = BT().skillInfo(k), l = BT().targets(B, u, p.x, p.y, k); b.push(btn([el('span', {}, s.name), el('small', {}, u.guts < s.cost ? `기세 ${s.cost} 필요` : `기세 ${s.cost}`)], () => choose('skill', k, l), { cls: 'v bv-skill', off: !l.length })); }
    b.push(btn('기다리기', () => commit('wait'), { ic: 'wait', id: 'bv-wait' }), btn('되돌리기', stepBack, { cls: 'pale', ic: 'close', id: 'bv-back' }));
    const s = BT().skillInfo(u.skills[0]); low(hint(gun ? '포를 옮겨서 이번 차례에는 쏠 수 없어요.' : at.length ? `무엇을 할까요? ${s.name}: ${s.d}.` : `닿는 상대가 없어요. ${s.name}: ${s.d}.`), el('div', { cls: 'bv-g' }, b)); glow(at.length ? '#bv-attack' : '#bv-wait');
  }
  let targetBack = () => { };
  function choose(kind, skill, list) {
    const v = V; v.kind = kind; v.skill = skill; v.list = list; const s = skill && BT().skillInfo(skill); if (list.length === 1) return forecast(list[0], kind, skill, menu); v.st = 'target'; if (s && s.k === 'tile') { v.mark = { tg: list, red: list }; targetBack = () => choose(kind, skill, list); return low(hint(s.on === 'bridge' ? '어느 다리를 끊을까요? 지도에서 붉은 칸을 누르세요.' : '어느 숲에 불을 놓을까요? 지도에서 붉은 칸을 누르세요.'), el('div', { cls: 'bv-g' }, btn('뒤로', menu, { cls: 'pale', ic: 'close', id: 'bv-back' }))); } const ally = list[0].side === v.me; v.mark = { tg: list, [ally ? 'green' : 'red']: list }; targetBack = () => choose(kind, skill, list);
    low(hint(ally ? '누구에게 할까요? 초록 칸의 동료를 누르세요.' : '누구를 칠까요? 붉은 칸의 상대를 누르세요.'), el('div', { cls: 'bv-g' }, list.slice(0, 5).map(t => btn(t.name, () => forecast(t, kind, skill, targetBack), { cls: 'bv-tg' })), btn('뒤로', menu, { cls: 'pale', ic: 'close', id: 'bv-back' })));
  }
  function forecast(d, kind, skill, back) {
    const v = V, B = v.B, u = v.sel, p = v.at || u, s = skill && BT().skillInfo(skill), bad = d.side !== u.side; v.st = 'confirm'; v.kind = kind; v.skill = skill; v.tgt = d; v.back = back; const dp = d === u ? p : d; v.mark = { [bad ? 'red' : 'green']: [dp], tg: [dp] }; v.cur = p; let body;
    if (s && s.k === 'tile') { const l = v.list && v.list.length > 1 ? v.list : [d]; v.mark = { red: l, tg: [d] }; body = [icon(s.on === 'bridge' ? 'down' : 'fire', 32), el('div', { cls: 'm', css: 'flex:1;min-width:0' }, el('b', {}, s.name), el('small', { css: 'display:block;white-space:normal;font-size:13px;line-height:1.4' }, s.d + '.'))]; low(el('div', { cls: 'bv-fc px' }, el('div', { css: 'display:flex;align-items:center;gap:10px;padding:4px 6px' }, body), el('div', { cls: 'bv-two' }, btn('뒤로', back, { cls: 'pale', id: 'bv-no' }), btn(s.on === 'bridge' ? '끊기' : '불 놓기', doIt, { cls: 'main', ic: s.on === 'bridge' ? 'down' : 'fire', id: 'bv-yes' })))); return glow('#bv-yes'); }
    if (bad) {
      const f = BT().forecast(B, u, d, { x: p.x, y: p.y, skill }), tot = f.dmg * f.times, side = (q, cut, big, sm, r, no) => el('div', { cls: 'bv-p' + (r ? ' r' : '') }, face(q, 48), el('div', { cls: 'm' }, el('b', {}, q.name), hpBar(q.hp, q.mhp, cut, foeOf(q)), el('em', { cls: no ? 'no' : '' }, big), el('small', {}, sm)));
      if (f.splash.length && s) v.mark.red = [d].concat(f.splash.map(q => BT().unit(B, q.d)));
      body = [el('div', { cls: 'bv-duo' }, side(u, f.back ? f.back.dmg : 0, f.back ? `반격 -${f.back.dmg}` : '반격 없음', f.die ? '쓰러질 수 있음' : `체력 ${u.hp} → ${Math.max(0, u.hp - (f.back ? f.back.dmg : 0))}`, false, !f.back), el('div', { cls: 'bv-mid ' + (f.adv > 0 ? 'up' : f.adv < 0 ? 'dn' : '') }, icon(f.adv > 0 ? 'up' : f.adv < 0 ? 'down' : 'war', 32), f.adv > 0 ? '유리' : f.adv < 0 ? '불리' : '비슷'), side(d, tot, `-${f.dmg}` + (f.times > 1 ? ` x${f.times}` : ''), f.kill ? '쓰러뜨림' : f.crit ? '치명타' : `체력 ${d.hp} → ${Math.max(0, d.hp - tot)}`, true)), el('div', { cls: 'bv-why' }, (s ? s.name + ': ' : '') + f.note + (f.splash.length ? `, 옆 ${f.splash.length}명도 다침` : ''))];
    } else { const h = kind === 'heal' || skill === 'aid' ? Math.min(d.mhp - d.hp, BT().healAmount(u, skill || 'heal')) : 0; body = [el('div', { cls: 'bv-p', css: 'flex:1' }, face(d, 48), el('div', { cls: 'm' }, el('b', {}, `${s ? s.name : '치료'}: ${d.name}`), hpBar(d.hp, d.mhp), h ? el('em', { css: 'color:var(--green)' }, `+${h}`) : null, el('small', { css: 'white-space:normal' }, h ? `체력 ${d.hp} → ${d.hp + h}` : s ? s.d : '')))]; }
    low(el('div', { cls: 'bv-fc px' }, body, el('div', { cls: 'bv-two' }, btn('뒤로', back, { cls: 'pale', id: 'bv-no' }), btn(bad ? (kind === 'skill' ? s.name : '공격') + '!' : '하기', doIt, { cls: 'main', ic: bad ? 'war' : 'heart', id: 'bv-yes' })))); glow('#bv-yes');
  }
  const doIt = () => { if (V.st === 'confirm') commit(V.kind, V.skill, V.tgt); };
  async function commit(kind, skill, d) {
    const v = V, u = v.sel, p = v.at || { x: u.x, y: u.y }; if (v.st === 'busy') return; v.st = 'busy'; clear(); v.danger = null; if (v.tut && --v.tut <= 0) T.end(); v.finger = null; const ev = BT().act(v.B, u.id, { move: p, kind, skill, target: d ? d.id : null }); v.sel = null; v.at = null; v.msg = ''; refresh(); if (!ev.length && !u.acted) { sync(); return idle(); }
    await play(ev.filter(e => !(e.t === 'move' && e.u === u.id && !e.push))); if (V === v) { sync(); v.B.over ? finish() : idle(); }
  }

  /* ───────── 차례 돌리기 ───────── */
  async function endTurn() { const v = V; if (v.st === 'busy' && v.running) return; v.st = 'busy'; clear(); v.danger = null; v.msg = ''; await pass(); if (V === v) run(); }
  async function pass() {
    const v = V, ev = BT().endSide(v.B); sync(true); if (v.B.side === v.me && !v.B.over) { v.snaps.push(BT().clone(v.B)); if (v.snaps.length > 3) v.snaps.shift(); keep(v); }
    for (const e of ev) if (e.t === 'turn') { refresh(); const mine = e.side === v.me; await banner(v.me ? mine ? '우리 차례' : '상대 차례' : (e.side === 'att' ? v.nm.att : v.nm.def) + ' 차례', mine && e.left <= 2 ? e.left ? `앞으로 ${e.left}번 남았어요` : '마지막 차례예요' : '', mine || (!v.me && e.side === 'att') ? 'me' : 'foe', e.side); }
    await play(ev.filter(e => e.t !== 'turn')); if (V === v) sync();
  }
  async function run() {
    const v = V; if (v.running) return; v.running = true;
    try {
      while (V === v && !v.B.over) {
        if (v.fast) { BT().autoRun(v.B); sync(); ground(); break; } if (v.B.side === v.me && !v.auto) break; v.st = 'busy'; if (!v.msg || !v.msg.endsWith('…')) v.msg = v.B.side === v.me ? '우리 편이 스스로 움직이고 있어요…' : v.me ? '상대가 움직이고 있어요…' : '두 편이 스스로 싸우고 있어요…'; refresh();
        const n = BT().aiNext(v.B, v.B.side); if (!n) { await pass(); continue; } const u = BT().unit(v.B, n.uid); v.cur = v.d[u.id]; info(u); await sleep(170); if (V !== v) return; const ev = BT().act(v.B, n.uid, n); if (!ev.length && u.alive) u.acted = true; await play(ev); if (V !== v) return; v.cur = null; sync(); await sleep(60);
      }
    } catch (e) { console.error('싸움 화면', e); if (V === v && !v.B.over) { BT().autoRun(v.B); } } finally { v.running = false; }
    if (V !== v) return; if (v.B.over) return finish(); v.msg = ''; idle();
  }
  async function banner(t, sub, cls, side) { const v = V, b = el('div', { cls: 'bv-ban ' + cls, css: !v.me && side ? 'background:' + col(v.B.units.find(u => u.side === side)).dark : '' }, t, sub ? el('small', {}, sub) : null); v.fieldEl.append(b); await sleep(sub ? 950 : 620); b.remove(); }
  function sync(keep) { const v = V; for (const u of v.B.units.concat(v.B.props)) { const o = v.d[u.id] || (v.d[u.id] = {}); if (keep && o.hp != null) { continue; } Object.assign(o, { x: u.x, y: u.y, hp: u.hp, a: u.alive ? 1 : 0, anim: null, dx: 0, dy: 0, sh: 0, white: 0, busy: 0, flip: u.side !== (v.me || 'att') }); } strip(); }

  /* ───────── 사건 보여 주기 (싸움터) ───────── */
  const mid = d => ({ x: d.x * 32 + 16, y: d.y * 32 + 14 });
  async function walk(u, path, push) { const v = V, d = v.d[u.id]; d.busy = 1; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; if (b.x !== a.x && !push) d.flip = b.x < a.x; d.anim = push ? 'hurt' : 'walk'; if (i % 2 && !push) snd('move'); await tween(push ? 130 : 115, k => { d.x = a.x + (b.x - a.x) * k; d.y = a.y + (b.y - a.y) * k; d.f = i * 2 + (k > .5 ? 1 : 0); }); if (V !== v) return; if (!push) v.fx.burst(b.x * 32 + 16, b.y * 32 + 29, 'dust', 3, 14); } d.anim = null; d.busy = 0; }
  const float = (d, txt, c, o) => { const m = mid(d); V.floats.push(Object.assign({ x: m.x, y: m.y - 6, t: 0, life: .95, txt, c }, o)); };
  async function bubble(u, text) { const v = V, d = v.d[u.id], D = dpr(), b = el('div', { cls: 'bv-say px' }, text); v.fieldEl.append(b); const w = b.offsetWidth, h = b.offsetHeight, X = (v.ox + (d.x + .5) * v.T) / D, Y = (v.oy + d.y * v.T) / D; b.style.left = clamp(X - w / 2, 8, v.fieldEl.clientWidth - w - 8) + 'px'; b.style.top = (Y - h - 9 < 6 ? Y + v.T / D + 6 : Y - h - 9) + 'px'; await sleep(1050); b.remove(); }
  async function hurt(id, dmg, hp, crit) { const v = V, d = v.d[id]; if (!d) return; const h0 = d.hp; snd('hit'); float(d, '-' + dmg, crit ? '#ffd75a' : '#fff', { num: 1, z: crit ? 2 : 1.5 }); if (crit) float({ x: d.x, y: d.y - .45 }, '치명타!', '#ffd75a'); const m = mid(d); v.fx.burst(m.x, m.y, 'spark', 9, 60); d.anim = v.spr[id] ? 'hurt' : null; d.f = 0; d.white = 1; d.sh = 1; if (crit || hp <= 0) { v.stop = .1; v.shake = 5; } await tween(260, k => { d.hp = h0 + (hp - h0) * k; if (k > .25) d.white = 0; }); d.sh = 0; if (hp > 0) d.anim = null; }
  async function fall(id) { const v = V, d = v.d[id]; if (!d || d.a <= 0) return; snd('die'); if (v.spr[id]) { d.anim = 'dead'; d.f = 0; } v.fx.burst(d.x * 32 + 16, d.y * 32 + 26, 'dust', 12, 34, { life: .6, r: 3 }); await sleep(330); await tween(280, k => { d.a = 1 - Math.floor(k * 4) / 4; }); d.a = 0; }
  async function swing(e, a, t, sk, far) { // 컷인 없이 싸움터에서 치기
    const v = V, d = v.d[a.id], q = t.x * 32 + 16, r = t.y * 32 + 16, w = weapon(a, sk, far), m = mid(d), L = Math.hypot(q - m.x, r - m.y) || 1; if (t.x !== d.x) d.flip = t.x < d.x; d.busy = 1; d.anim = 'attack'; d.f = 0; await sleep(110); d.f = 1; const D = d.flip ? -1 : 1;
    if (!far && TOUCH[w]) { await tween(90, k => { d.dx = (q - m.x) / L * 9 * k; d.dy = (r - m.y) / L * 9 * k; }); v.fx.add({ arc: 1, th: w === 'thrust', x: q, y: r - 3, r: 15, flip: D < 0, life: .2 }); if (w === 'torch') v.fx.burst(q, r, 'fire', 12, 34); }
    else { if (GUN[w]) Object.assign(m, tip(v.spr[a.id].attack(1), v.s, d.x * 32 + 16, d.y * 32 + 29, D)); muzzle(v.fx, w, m.x, m.y, D, .6); snd('shot'); const n = MANY[sk] ? 4 : w === 'mg' ? 3 : 1, lob = { arrow: 16, spear: 9, stone: 20, boulder: 30, cannon: 10, shell: 26, grenade: 18, drone: 14 }[w] || 0, ps = []; for (let i = 0; i < n; i++) { const p = { w, d: 1, z: .6, x: m.x, y: m.y, off: i * .14 }; ps.push(p); v.shots.push(p); } await tween(w === 'rifle' || w === 'mg' || w === 'musket' ? 130 : 270, k => ps.forEach((p, i) => { const z = clamp(k * (1 + n * .14) - p.off, 0, 1), sp = n > 1 ? (i - (n - 1) / 2) * 5 : 0, ox = p.x, oy = p.y; p.x = m.x + (q - m.x) * z + sp * z; p.y = m.y + (r - m.y) * z - Math.sin(z * 3.14) * lob; p.up = Math.atan2(p.y - oy || r - m.y, p.x - ox || q - m.x); })); v.shots = v.shots.filter(p => !ps.includes(p)); if (HEAVY[w]) { v.fx.boom(q, r, .6); v.shake = 4; } }
    d.f = 2; const back = sleep(90).then(() => { d.dx = d.dy = 0; d.anim = d.hp > 0 ? null : d.anim; d.busy = 0; }); return back;
  }
  function tell(ev) { const B = V.B, n = i => BT().unit(B, i); for (const e of ev) if (e.t === 'hit' && e.a) note(`${J(n(e.a).name, '이', '가')} ${J(n(e.d).name, '을', '를')} 쳐서 ${e.dmg}`); else if (e.t === 'skill') note(`${n(e.a).name}의 ${e.name}` + (e.hits.length ? `, ${n(e.hits[0].d).name}에게 ${e.hits[0].dmg}` : '')); else if (e.t === 'die') note(`${J(n(e.u).name, '이', '가')} 쓰러졌다`); else if (e.t === 'heal' && e.a) note(`${J(n(e.a).name, '이', '가')} ${J(n(e.d).name, '을', '를')} 돌봐서 +${e.n}`); }
  async function play(ev) {
    tell(ev); const v = V, B = v.B; for (let i = 0; i < ev.length; i++) {
      if (V !== v) return; const e = ev[i], u = e.u && BT().unit(B, e.u);
      if (e.t === 'move') await walk(u, e.path, e.push);
      else if (e.t === 'say' || e.t === 'die' || (e.t === 'hit' && e.a) || (e.t === 'skill' && e.hits.length)) {
        const bl = []; while (i < ev.length && (['say', 'die', 'hit'].includes(ev[i].t) || (ev[i].t === 'skill' && ev[i].hits.length))) bl.push(ev[i++]); i--;
        const f = bl.find(q => q.t === 'hit' && q.a || q.t === 'skill'), a = f && BT().unit(B, f.a), d = f && BT().unit(B, f.t === 'skill' ? f.hits[0].d : f.d);
        if (f && v.cutOn && !v.turbo && !d.prop) { v.d[a.id].busy = 1; await cutin(bl, a, d, f); if (V !== v) return; v.d[a.id].busy = 0; await afterCut(bl, a, d); } else await plain(bl);
      }
      else if (e.t === 'hit') { if (e.fire) v.fx.burst(u ? 0 : v.d[e.d].x * 32 + 16, v.d[e.d].y * 32 + 20, 'fire', 14, 40); await hurt(e.d, e.dmg, e.hp); }
      else if (e.t === 'skill') { snd('good'); const a = v.d[e.a]; float(a, e.name, '#ffe9a0'); a.anim = 'attack'; a.f = 1; for (const c of e.cells) v.fx.burst(c.x * 32 + 16, c.y * 32 + 18, e.skill === 'smoke' ? 'smoke' : 'spark', 14, 40, { life: .7, r: 3 }); await sleep(520); a.anim = null; }
      else if (e.t === 'heal') { snd('heal'); const d = v.d[e.d]; d.hp = e.hp; float(d, '+' + e.n, '#a4f070', { num: 1, z: 1.5 }); const m = mid(d); for (let k = 0; k < 12; k++) v.fx.add({ x: m.x + (k * 7) % 22 - 11, y: m.y + 12, vy: -30 - k * 2, c: 'heal', life: .7, r: 2 }); await sleep(560); }
      else if (e.t === 'buff') { float(v.d[e.u], e.text, '#ffe9a0'); await sleep(260); }
      else if (e.t === 'exp') { if (u.side === v.me && u.alive) float(v.d[e.u], `경험 +${e.n}`, '#bfe0ff'); if (u.side === v.me) await sleep(330); }
      else if (e.t === 'level') { if (u.side === v.me) await levelUp(u, e); else float(v.d[e.u], '레벨 오름', '#ffd75a'); }
      else if (e.t === 'gate') { v.fx.boom(e.x * 32 + 16, e.y * 32 + 16, .9); v.shake = 6; v.d[e.id].a = 0; ground(); await say2(e.text); }
      else if (e.t === 'fire') { ground(); if (e.on) { v.fx.burst(e.x * 32 + 16, e.y * 32 + 20, 'fire', 16, 40); await sleep(200); } }
    }
  }
  const say2 = async t => { const b = el('div', { cls: 'bv-ban', css: 'background:var(--edge);font-size:16px' }, t); V.fieldEl.append(b); await sleep(800); b.remove(); };
  async function plain(bl) { const v = V, B = v.B; for (const e of bl) { if (V !== v) return; if (e.t === 'say') { if (!v.turbo) await bubble(BT().unit(B, e.u), e.text); } else if (e.t === 'die') await fall(e.u); else if (e.t === 'hit') { const d = v.d[e.d]; await swing(e, BT().unit(B, e.a), d, null, e.ranged); await hurt(e.d, e.dmg, e.hp, e.crit); } else { float(v.d[e.a], e.name, '#ffe9a0'); await swing(e, BT().unit(B, e.a), v.d[e.hits[0].d], e.skill, e.ranged); await Promise.all(e.hits.map(h => hurt(h.d, h.dmg, h.hp, h.crit))); } } for (const p of B.props) if (!p.alive) v.d[p.id].a = 0; }
  async function afterCut(bl, a, d) { const v = V, w = []; for (const e of bl) { if (e.t === 'hit') v.d[e.d].hp = e.hp; if (e.t === 'skill') for (const h of e.hits) if (h.d === d.id) v.d[h.d].hp = h.hp; else w.push(hurt(h.d, h.dmg, h.hp)); } await Promise.all(w); await Promise.all(bl.filter(e => e.t === 'die').map(e => fall(e.u))); }
  async function levelUp(u, e) {
    const v = V; snd('level'); const N = { hp: '체력', atk: '힘', def: '막기', spd: '빠르기' }; let done; const p = new Promise(r => { done = r; });
    const w = el('div', { cls: 'bv-pop' }, el('div', { cls: 'px' }, el('h2', {}, '레벨이 올랐어요'), el('div', { cls: 'bv-lv' }, face(u, 96, 'happy'), el('p', {}, el('span', { css: 'font:400 17px/1.3 var(--title)' }, `${u.name} ${e.level - 1} → ${e.level}`), Object.keys(N).filter(k => e.gain[k]).map(k => el('span', { css: 'display:block' }, N[k] + ' ', el('b', {}, '+' + e.gain[k]))))), btn('좋아요', () => done(), { cls: 'main fill', id: 'bv-ok' })));
    w.addEventListener('click', () => done()); v.root.append(w); if (v.auto || !v.me || v.turbo) sleep(900).then(done); await p; w.remove();
  }

  /* ───────── 컷인 ───────── */
  const LN = { '용감': ['내가 앞장선다!', '겁낼 것 없다, 나아가라!'], '침착': ['서두르지 마라. 한 번이면 된다.', '숨을 고르고, 지금.'], '다혈질': ['비켜! 내가 끝낸다!', '이리 나와라!'], '충성': ['나라를 위해!', '여기서 물러설 수 없다.'], '야망': ['오늘 내 이름이 남는다.', '이 공은 내 것이다.'], '다정': ['미안하다. 지켜야 할 사람이 있다.', '빨리 끝내자. 모두를 위해.'] };
  const LW = { club: ['에워싸라! 사냥하듯이!', '물러서면 겨울 양식이 없다!'], blade: ['줄을 맞춰 밀어붙여라!', '파고들어라!', '칼을 들어라!'], thrust: ['창끝을 낮춰라! 앞으로!', '한 발 더, 밀어라!'], torch: ['불을 붙여라!', '바람이 우리 편이다!'], spear: ['던져라!', '다리를 노려라!'], arrow: ['시위를 당겨라... 놓아라!', '하늘을 덮어라!'], bolt: ['걸어라... 쏴라!'], musket: ['겨누어... 쏴라!', '연기가 걷히기 전에 다시 재라!'], rifle: ['숨을 멈추고... 쏜다.', '저 모자부터.'], mg: ['머리를 못 들게 해라!', '탄띠 이어라, 계속 쏴!'], stone: ['돌을 날려라!'], boulder: ['줄을 놓아라!', '담째로 부숴라!'], cannon: ['심지에 불!', '포를 돌려라. 쏴라!'], shell: ['거리 맞음. 쏴!', '한 발 떨어진다, 엎드려!'], tank: ['포탑 돌려! 쏴!', '밟고 지나간다!'], missile: ['장갑 확인. 발사!'], drone: ['위에서 다 보인다.'], grenade: ['던진다, 엎드려!'] };
  function backdrop(B) { const e = Math.max(B.era.att, B.era.def), I = ISLE.IMG || {}, k = 'backdrop_' + B.field, old = e > 3 && B.field === 'town' ? Object.getOwnPropertyDescriptor(I, k) : null; if (old) delete I[k]; /* 받은 거리 그림은 중세라 산업 뒤로는 시대에 맞는 코드 그림 */ const c = art('backdrop', B.field, B.season, e); if (old) Object.defineProperty(I, k, old); /* 묶음 그림은 읽기만 되는 값이라 = 로 되돌리면 싸움이 멈췄음 */ if (c) return c; const o = blank(320, 180), x = cx(o), w = B.season === 'winter' || B.field === 'snow'; [['#8fc3d8', 0], ['#aad3dc', 30], ['#cfe4d8', 60], [w ? '#c8d6e0' : '#7d9c74', 84], [w ? '#e8eef2' : B.field === 'coast' ? '#dcc894' : '#9dab62', 104], [w ? '#d4dee6' : B.field === 'coast' ? '#cbb380' : '#86964f', 140]].forEach(q => { x.fillStyle = q[0]; x.fillRect(0, q[1], 320, 180); }); x.fillStyle = w ? '#a9bccb' : '#5f8260'; for (let i = 0; i < 40; i++) x.fillRect(i * 8, 96 - (Math.sin(i * .5) + Math.sin(i * 1.7) * .5) * 7 | 0, 8, 14); return o; }
  async function cutin(bl, a, d, first) {
    const v = V, B = v.B, D = dpr(), RW = v.root.clientWidth * D, wide = v.root.clientWidth >= 600, s = Math.max(1, wide ? Math.floor(Math.min(RW / 256, (v.root.clientHeight - 200) * D / 180)) : Math.ceil(RW / 320 - .02)), W = Math.round(Math.min(RW, 320 * s)), lu = v.me ? (a.side === v.me ? a : d) : a.side === 'att' ? a : d, ru = lu === a ? d : a, vw = Math.ceil(W / s), H = 180;
    const cv = blank(W, H * s); cv.style.width = W / D + 'px'; cv.style.height = H * s / D + 'px'; cv.style.margin = '0 auto';
    const mk = (u, i) => { const o = { u, i, hp: v.d[u.id].hp, x: vw / 2 + (i ? 1 : -1) * Math.min(78, vw * .285), y: 158, dir: i ? -1 : 1, anim: 'idle', f: 0, ph: i * 2, spr: sprite(u, true), sh: 0, white: 0, kick: 0, hop: 0 }; o.bx = o.x; o.pl = el('div', { cls: 'px', c: col(u).main }); return o; };
    const L = mk(lu, 0), R = mk(ru, 1), of = id => L.u.id === id ? L : R.u.id === id ? R : null, plate = o => o.pl.replaceChildren(el('b', {}, o.u.name), hpBar(o.hp, o.u.mhp, 0, foeOf(o.u)), el('small', {}, o.i ? [el('span', {}, `${Math.round(o.hp)}/${o.u.mhp}`), el('span', {}, ISLE.clsName(o.u.cls, o.u.era))] : [el('span', {}, ISLE.clsName(o.u.cls, o.u.era)), el('span', {}, `${Math.round(o.hp)}/${o.u.mhp}`)])); plate(L); plate(R);
    const line = el('div', { cls: 'bv-line px' }), scene = el('div', { cls: 'bv-scene', css: wide ? `width:${W / D}px;margin:0 auto` : '' }, cv), root = el('div', { cls: 'bv-cut', css: `--w:${W / D}px` }, el('div', { cls: 'bv-pl' }, L.pl, R.pl), scene, line, el('div', { cls: 'bv-tap' }, '누르면 빨리 넘어가요'));
    const talk = (u, t) => line.replaceChildren(face(u, 48), el('span', {}, el('b', {}, u.name), t));
    const cut = v.cut = { cv, s, vw, H, bg: v.bg || (v.bg = backdrop(B)), L, R, fx: Fx(), shots: [], nums: [], shake: 0, flash: 0, skip: false }; root.addEventListener('click', () => { cut.skip = true; }); v.root.append(root);
    if (a.hid != null && d.hid != null && (a.foes.includes(d.hid) || d.foes.includes(a.hid)) && bl[0].t === 'say') { const q = []; while (bl.length && bl[0].t === 'say') q.push(bl.shift()); await duel(root, L.u, R.u, q); if (V !== v) return; }
    const w0 = weapon(a, first.skill, first.ranged), pool = a.trait && LN[a.trait] && lineNo % 2 ? LN[a.trait] : LW[w0] || LW.blade; talk(a, pool[lineNo++ % pool.length]); await sleep(480); let spoke = false;
    for (const e of bl) {
      if (V !== v) return; if (e.t === 'hit' || e.t === 'skill') { const x = BT().unit(B, e.a), y = BT().unit(B, e.t === 'hit' ? e.d : e.hits[0].d); cut.pals = !e.back && y && B.units.some(q => q.alive && q !== x && q.side === x.side && Math.abs(q.x - y.x) + Math.abs(q.y - y.y) === 1); } if (e.t === 'say') { const u = BT().unit(B, e.u); talk(u, e.text); await sleep(spoke ? 780 : 900); spoke = true; }
      else if (e.t === 'hit') await cutHit(cut, of(e.a), of(e.d), [{ dmg: e.dmg, hp: e.hp, crit: e.crit }], null, e.ranged, plate);
      else if (e.t === 'skill') { const b = el('div', { cls: 'bv-sk wood' }, e.name); scene.append(b); snd('war'); await sleep(430); await cutHit(cut, of(e.a), of(e.hits[0].d), [e.hits[0]], e.skill, e.ranged, plate); b.remove(); }
      else if (e.t === 'die') { const o = of(e.u); if (!o) continue; snd('die'); await cutDie(cut, o); }
    }
    await sleep(430); if (V !== v) return; root.classList.add('out'); await sleep(110); root.remove(); if (V === v) v.cut = null;
  }
  async function duel(root, l, r, says) { // 원수끼리 처음 마주침
    const v = V, S = v.S, g = (S.ledger || []).filter(e => e.k === '원한' && !e.done && (e.by === l.nation && e.to === r.nation || e.by === r.nation && e.to === l.nation)).sort((a, b) => b.w - a.w)[0], t = u => (says.find(q => q.u === u.id) || {}).text, side = (u, c) => el('div', { cls: 'bv-ds ' + c, c: col(u).main }, face(u, 144, 'angry'), el('b', {}, u.name), aj(u) ? el('small', {}, aj(u)) : null, el('p', { cls: 'px' }, t(u) || '…'));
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
  function finish() {
    const v = V, B = v.B, r = B.over; if (v.over || !r) return; for (const u of B.units) if (u.side === r.winner && r.fate[u.hid] === 'captive') r.fate[u.hid] = 'wound'; // 이긴 쪽은 붙잡히지 않음
    let chg = []; try { chg = v.onOver && v.onOver(r) || []; } catch (e) { console.error('싸움 뒤', e); } v.over = true; v.st = 'over'; clear(); v.danger = null; v.msg = ''; sync(); low(hint('')); info(null); const win = v.me ? r.winner === v.me : null; snd(win === false ? 'lose' : 'win'); const F = { dead: ['skull', '세상을 떠났어요'], wound: ['medic', '다쳤어요'], captive: ['ring', '상대에게 붙잡혔어요'] };
    const row = u => { const f = r.fate[u.hid], k = r.kills[u.hid], g = r.exp[u.hid]; return el('div', { cls: 'item' }, face(u, 48, f ? 'sad' : 'calm'), el('span', { cls: 'grow' }, el('b', {}, u.name), el('p', {}, [aj(u), f ? F[f][1] : '무사해요', k ? `${k}명 쓰러뜨림` : '', g ? `경험 ${g}` : ''].filter(Boolean).join(', '))), icon(f ? F[f][0] : 'shield', 32)); };
    const first = v.me || 'att', ls = [first, other(first)].map(sd => [sd, B.units.filter(u => u.side === sd && u.hid != null)]).filter(q => q[1].length), pct = q => Math.round(q * 100) + '%';
    v.root.append(el('div', { cls: 'bv-pop bv-end' }, el('div', { cls: 'px' }, el('h2', {}, win == null ? `${J(r.winner === 'att' ? v.nm.att : v.nm.def, '이', '가')} 이겼어요` : win ? '이겼어요' : r.fled ? '물러났어요' : '졌어요'), el('p', { cls: 'lead' }, r.text ? r.text + '.' : ''), el('div', { cls: 'bv-sum' }, el('div', {}, '싸운 차례', el('b', {}, r.turns)), el('div', {}, (v.me ? '우리' : v.nm.att) + ' 잃음', el('b', {}, pct(first === 'att' ? r.lossA : r.lossD))), el('div', {}, (v.me ? '상대' : v.nm.def) + ' 잃음', el('b', {}, pct(first === 'att' ? r.lossD : r.lossA)))),
      el('div', { cls: 'bv-fates' }, ls.length ? ls.map(q => [el('h3', {}, v.nm[q[0]]), q[1].map(row)]) : el('p', { cls: 'note' }, '이름난 장수는 싸우지 않았어요.')), chg.length ? el('ul', { cls: 'bv-chg' }, chg.map(c => el('li', {}, icon(c.i), el('span', {}, c.t)))) : null, btn('확인', () => { const f = v.onDone; close(); f && f(r); }, { cls: 'main fill go', id: 'bv-done' }))));
  }

  /* ───────── 여닫기 ───────── */
  function open(B, o) {
    if (V) close(); o = o || {}; if (!document.getElementById('bv-css')) { const c = document.createElement('style'); c.id = 'bv-css'; c.textContent = CSS; document.head.append(c); }
    const me = o.playerSide === undefined ? B.playerSide || null : o.playerSide, v = V = { B, S: o.S || ISLE.S || {}, req: o.req || null, me, auto: !!o.auto || !me, onDone: o.onDone, onOver: o.onOver, onTurn: o.onTurn, d: {}, spr: {}, ic: {}, waits: [], floats: [], shots: [], snaps: [], fx: Fx(), shake: 0, time: 0, last: performance.now(), font: getComputedStyle(document.documentElement).getPropertyValue('--title').trim() || 'sans-serif', logs: [], stop: 0, speed: LAST.speed, cutOn: LAST.cut, st: 'busy', msg: '', undone: !!o.undone, turbo: false };
    for (const u of B.units) if (u.nation === -2 && ISLE.Outside && ISLE.Outside.nation) u.color = ISLE.Outside.nation(v.S).color; v.tut = 0; try { if (me && !o.auto && localStorage.getItem('isle_bv_seen') !== '1') v.tut = 3; } catch (e) { } v.nm = {}; for (const s of ['att', 'def']) { const u = B.units.find(q => q.side === s); v.nm[s] = u ? nation(u) : ''; } if (v.nm.att === v.nm.def) v.nm = { att: v.nm.att + ' (침)', def: v.nm.def + ' (지킴)' };
    for (const u of B.units) v.spr[u.id] = sprite(u, false); if (me && B.side === me) v.snaps.push(BT().clone(B));
    v.cv = el('canvas', { 'aria-label': '싸움터' }); v.fieldEl = el('div', { cls: 'bv-field' }, v.cv); v.stripEl = el('div', { cls: 'bv-strip', role: 'img', 'aria-label': '움직일 차례' }); v.turnEl = el('b', { cls: 'num' }); v.infoEl = el('div', { cls: 'bv-info px' }); v.lowEl = el('div', { cls: 'bv-low wood' });
    v.root = el('div', { cls: 'bv', role: 'dialog', 'aria-label': '싸움터' }, el('div', { cls: 'bv-top wood' }, el('div', { cls: 'bv-goal' }, icon('flag'), v.goalEl = el('span', {}), v.turnEl), v.stripEl, v.infoEl), v.fieldEl, v.lowEl); document.body.append(v.root);
    v.cv.addEventListener('click', e => { const r = v.cv.getBoundingClientRect(), D = dpr(), x = Math.floor(((e.clientX - r.left) * D - v.ox) / v.T), y = Math.floor(((e.clientY - r.top) * D - v.oy) / v.T); if (x >= 0 && y >= 0 && x < 8 && y < 10) tapCell({ x, y }); });
    v.onR = () => { if (V === v) layout(); }; addEventListener('resize', v.onR); sync(); layout(); info(null); refresh(); v.raf = requestAnimationFrame(frame);
    keep(v); banner(o.resume ? '이어서 싸워요' : B.place || '싸움터', B.goal[me || 'att'], 'me').then(() => { if (V === v) return banner(me ? B.side === me ? '우리 차례' : '상대 차례' : v.nm[B.side] + ' 차례', '', !me || B.side === me ? 'me' : 'foe', B.side); }).then(() => { if (V === v) run(); });
  }
  function close() { const v = V; if (!v) return; V = null; cancelAnimationFrame(v.raf); removeEventListener('resize', v.onR); v.waits.length = 0; v.root.remove(); v.cv.width = 1; for (const c of [hiCache, greyCache, whiteCache, fitCache]) c.clear(); }
  ISLE.BattleView = { open, close, isOpen: () => !!V, debug: { get v() { return V; }, turbo(b) { if (V) V.turbo = b; }, tap: tapCell } };
})();
