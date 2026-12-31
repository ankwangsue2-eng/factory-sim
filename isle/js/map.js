// 섬 지도 보기 → ISLE.MapView. 바탕(paintMap)은 가능하면 같은 파일을 Worker로 띄워 뒤에서 그리고, 안 되면 한 프레임에 덩어리 1개씩.
//  init(canvas) setState(S) draw(dt초, 0이면 멈춤) resize() center(x,y,배율) focus(x,y,배율) onTap(fn({x,y,city,army,mark,nation,sight})) select(나라|-1) view()→{x,y,z} stats()
//  배율: 1 = 도트 하나가 화면(CSS) 1px(한 칸 16px). 없으면 알아서. 좌표 x,y는 칸.
(function (root) {
  const TILE = 16, CH = 16, CP = TILE * CH; // 덩어리 16칸 = 256도트
  function paintChunk(I, S, cx, cy, season, mk) {
    const f = mk(CP, CP); I.ART.paintMap(f.getContext('2d'), S, cx * CH, cy * CH, cx * CH + CH, cy * CH + CH, season);
    const h = mk(CP / 2, CP / 2), g = h.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(f, 0, 0, CP / 2, CP / 2); return [f, h];
  }
  // ───────── 뒤에서 그리는 일꾼(Worker로 열렸을 때) ─────────
  if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) {
    let S = null; if (!root.ISLE || !root.ISLE.ART) importScripts(new URL('core.js', location.href).href, new URL('art_world.js', location.href).href);
    root.onmessage = e => {
      const m = e.data; if (m.S) { S = m.S; return; }
      try { const [f, h] = paintChunk(root.ISLE, S, m.cx, m.cy, m.season, (w, q) => new OffscreenCanvas(w, q)), a = m.full ? f.transferToImageBitmap() : null, b = h.transferToImageBitmap(); root.postMessage({ id: m.id, a, b }, a ? [a, b] : [b]); }
      catch (x) { root.postMessage({ id: m.id, err: String(x) }); }
    }; return;
  }
  const ISLE = root.ISLE = root.ISLE || {}, W = ISLE.W, H = ISLE.H, T = ISLE.T, MW = W * TILE, MH = H * TILE, doc = root.document;
  const SRC = doc && doc.currentScript && doc.currentScript.src || '';
  const SEAS = ['winter', 'spring', 'summer', 'autumn'], RND = Math.random; // 보기용 난수(규칙과 무관)
  const rr = (a, b) => a + RND() * (b - a), ri = n => RND() * n | 0, pick = l => l[RND() * l.length | 0], cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const hs = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 16) >>> 0) / 4294967296; }; // art_world와 같은 식(길 위를 정확히 걷게)
  const mkc = (w, h) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; return c; };
  const col = i => ISLE.COLORS[((i | 0) % 8 + 8) % 8], ci = i => ((i | 0) % 8 + 8) % 8, ART = () => ISLE.ART || {};
  const D8 = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];

  // ───────── 상태 ─────────
  let gapNext = 0, cv, g, S = null, vw = 1, vh = 1, dpr = 1, cssW = 1, cssH = 1, sel = -1, taps = [], tickSeen = -1, clock = 0, dayT = 8, gapT = 0, gap = false, season = 'spring', night = 0, dusk = 0, shake = 0, last = 0;
  const cam = { x: MW / 2, y: MH / 2, z: 1 }; let aim = null, vel = null, zAim = null; // z = 도트 하나의 기기 픽셀 수
  const st = { js: 0, n: 0, max: 0 };
  let ter, own, road, river; // 지금 격자
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : ter[y * W + x], isSea = t => t === T.DEEP || t === T.SEA, rd = (x, y) => x < 0 || y < 0 || x >= W || y >= H || !road ? 0 : road[y * W + x];
  const nat = i => S.nations[i] && S.nations[i].id === i ? S.nations[i] : S.nations.find(n => n.id === i);
  const cityEra = c => c.era != null ? cl(c.era | 0, 0, 6) : (nat(c.nation) || {}).era | 0;

  // ───────── 바탕 덩어리 ─────────
  const CX0 = -2, CY0 = -2, CNX = W / CH + 4, CNY = Math.ceil(H / CH) + 4, slots = [], tiles = new Map(), FULLMAX = 88; let worker = null, wOK = false, wait = new Map(), wid = 0, prev = null, fulls = 0, useN = 0, wTimer = 0;
  for (let i = 0; i < CNX * CNY; i++) slots.push({ ver: 1, deep: false });
  let landN = 0, cutT = null, tillT = null, terOld = null;
  const keyOf = (i, s) => (slots[i].deep ? 'D' : i) + s;
  function startWorker() {
    if (worker || !SRC || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || !OffscreenCanvas.prototype.transferToImageBitmap) return;
    try { worker = new Worker(SRC); worker.onmessage = got; worker.onerror = e => { if (e.preventDefault) e.preventDefault(); worker = null; wOK = false; wait.clear(); }; wOK = true; } catch (e) { worker = null; wOK = false; }
  }
  const grids = () => ({ terrain: S.terrain, river: S.river, road: S.road, ore: S.ore, wear: S.wear, till: S.till || tillT, cut: S.cut || cutT });
  function sendState() { if (!wOK) return; const q = {}, gr = grids(); for (const k in gr) if (gr[k]) q[k] = ArrayBuffer.isView(gr[k]) ? gr[k].slice() : Uint8Array.from(gr[k]); q.cities = S.cities.map(c => ({ x: c.x, y: c.y, level: c.level, ruined: !!c.ruined })); worker.postMessage({ S: q }); }
  function got(e) {
    const m = e.data, q = wait.get(m.id); if (!q) { m.a && m.a.close(); m.b && m.b.close(); return; } wait.delete(m.id);
    if (m.err) { console.warn('지도 일꾼', m.err); worker.terminate(); worker = null; wOK = false; wait.clear(); return; }
    put(q.key, m.a, m.b, q.ver);
  }
  const seaCol = { winter: '#48647f', autumn: '#2e5674', spring: '#30638a', summer: '#2f6088' };
  function put(key, a, b, ver) {
    if (key[0] === 'D' && !seaCol['_' + key]) { seaCol['_' + key] = 1; try { const c = mkc(1, 1), x = c.getContext('2d'); x.drawImage(b, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; seaCol[key.slice(1)] = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (e) { } }
    const o = tiles.get(key); if (o) { if (o.full) { o.full.close && o.full.close(); fulls--; } o.half.close && o.half.close(); }
    tiles.set(key, { full: a, half: b, ver, used: ++useN }); if (a) fulls++;
    while (fulls > FULLMAX) { let w = null; for (const t of tiles.values()) if (t.full && (!w || t.used < w.used)) w = t; if (!w) break; w.full.close && w.full.close(); w.full = null; fulls--; }
  }
  function diffGround(all) { // 바뀐 칸 둘레 덩어리만 다시 그리게
    if (all || !cutT) { cutT = new Uint8Array(W * H); terOld = S.terrain.slice(); tillT = new Uint8Array(W * H).fill(2); } else for (let i = 0; i < cutT.length; i++) { if (cutT[i]) cutT[i]--; if (tillT[i] === 1 && (S.tick + i) % 24 === 0) tillT[i] = 2; if (S.terrain[i] !== terOld[i]) { if (terOld[i] === T.FOREST && S.terrain[i] !== T.FOREST && hs(i, 3) < .3) cutT[i] = 14; if (S.terrain[i] === T.FARM) tillT[i] = 1; terOld[i] = S.terrain[i]; } } // 막 벤 숲 몇 칸에만 그루터기, 14계절 뒤 사라짐
    const gr = grids(), n = W * H, code = new Uint16Array(n); for (let i = 0; i < n; i++) code[i] = gr.terrain[i] | (gr.river ? gr.river[i] & 3 : 0) << 4 | (gr.road ? gr.road[i] & 7 : 0) << 6 | (gr.wear && gr.wear[i] > 40 ? 512 : 0) | (gr.till && gr.till[i] === 1 ? 1024 : 0) | (gr.cut && gr.cut[i] ? 2048 : 0);
    for (const c of S.cities) if (c.x >= 0 && c.y >= 0 && c.x < W && c.y < H) code[c.y * W + c.x] |= c.level >= 2 && !c.ruined ? 12288 : 4096;
    let ch = false; const hit = new Set();
    if (!prev || all) { ch = true; for (let i = 0; i < slots.length; i++) hit.add(i); } else for (let i = 0; i < n; i++) if (code[i] !== prev[i]) { ch = true; const x = i % W, y = i / W | 0; for (let b = Math.floor((y - 5) / CH); b <= Math.floor((y + 3) / CH); b++) for (let a = Math.floor((x - 4) / CH); a <= Math.floor((x + 4) / CH); a++) hit.add((b - CY0) * CNX + a - CX0); }
    prev = code; if (!ch) return; landN++; for (const i of hit) if (slots[i]) { const s = slots[i], cx = i % CNX + CX0, cy = (i / CNX | 0) + CY0; s.ver++; let d = true; for (let y = cy * CH - 4; d && y < cy * CH + CH + 6; y++) for (let x = cx * CH - 5; x < cx * CH + CH + 5; x++) if (at(x, y) !== 0) { d = false; break; } s.deep = d; }
    sendState(); return ch;
  }
  const verOf = i => slots[i].deep ? 1 : slots[i].ver;
  function order(i, s, full) { // 한 덩어리 그리기 부탁. 했으면 true
    const key = keyOf(i, s); for (const q of wait.values()) if (q.key === key) return false; const cx = i % CNX + CX0, cy = (i / CNX | 0) + CY0, ver = verOf(i);
    if (wOK) { if (wait.size > 3) return false; const id = ++wid; wait.set(id, { key, ver, t: performance.now() }); worker.postMessage({ id, cx, cy, season: s, full }); return true; }
    const [a, b] = paintChunk(ISLE, S, cx, cy, s, mkc); put(key, full ? a : null, b, ver); return true;
  }
  let goal = null, old = null, fade = 1, open = 0, turnN = 0, sketch = null, sketchKey = ''; // goal 바뀔 계절, old 사라지는 계절, open 첫 그림이 안개에서 드러나는 정도
  const LOOK = { winter: ['', '#6890ac', '#ddd4bf', '#dde7ef', '#93a2ae', '#cdd9e6', '#b9b6bc', '#f4f9fc', '#8fa0a4', '#d3dbe4', '#e2f1f8'], x: ['', '#4484a4', '#e2c894', '#93a64f', '#4a7236', '#869c4a', '#8a7462', '#e4ecef', '#5b7048', '#b39a52', '#d3ecf5'] };
  function drawSketch() { // 덩어리가 아직 없을 때 아래에 까는 흐린 밑그림(순식간에 만듦)
    const k = (season === 'winter' ? 'w' : 'x') + landN; if (k !== sketchKey) { sketchKey = k; sketch = sketch || mkc(W, H); const x = sketch.getContext('2d'), p = season === 'winter' ? LOOK.winter : LOOK.x; x.clearRect(0, 0, W, H); for (let i = 0; i < W * H; i++) if (ter[i]) { x.fillStyle = p[ter[i]]; x.fillRect(i % W, i / W | 0, 1, 1); } }
    g.imageSmoothingEnabled = true; g.drawImage(sketch, Math.round(vw / 2 - cam.x * cam.z), Math.round(vh / 2 - cam.y * cam.z), Math.round(MW * cam.z), Math.round(MH * cam.z));
  }
  function ground(dt) {
    const z = cam.z, half = z <= .62, ox = vw / 2 - cam.x * z, oy = vh / 2 - cam.y * z, P = CP * z, x0 = Math.floor(-ox / P), x1 = Math.floor((vw - ox) / P), y0 = Math.floor(-oy / P), y1 = Math.floor((vh - oy) / P), l = [], jobs = []; let miss = 0, wait2 = 0;
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const X = Math.round(ox + cx * P), Y = Math.round(oy + cy * P), inn = cx >= CX0 && cy >= CY0 && cx < CX0 + CNX && cy < CY0 + CNY, i = inn ? (cy - CY0) * CNX + cx - CX0 : 0; if (!inn && !slots[0].deep) continue;
      const near = Math.hypot(cx + .5 - cam.x / CP, cy + .5 - cam.y / CP), a = tiles.get(keyOf(i, season)), b = tiles.get(keyOf(i, goal)); l.push([i, X, Y, Math.round(ox + cx * P + P) - X, Math.round(oy + cy * P + P) - Y]);
      if (!a) { miss++; jobs.push([near, i, season]); } else if (!half && !a.full) jobs.push([50 + near, i, season]); else if (a.ver !== verOf(i)) jobs.push([(turnN & 1 ? 100 : 300) + near - Math.min(90, verOf(i) - a.ver), i, season]); if (goal !== season && !b) { wait2++; jobs.push([200 + near, i, goal]); } }
    if (goal !== season && !wait2 && fade >= 1 && !(miss && open < 1)) { old = season; season = goal; fade = miss ? 1 : 0; miss = 0; }
    if (!miss || open > 0) open = Math.min(1, open + dt * 1.6); if (fade < 1) fade = Math.min(1, fade + dt * (gap ? 3.2 : 1.1));
    g.fillStyle = seaCol[season] || seaCol.summer; g.fillRect(0, 0, vw, vh); if (open < 1 || miss) drawSketch(); g.imageSmoothingEnabled = z < 1 && z !== .5;
    const all = (q, al) => { g.globalAlpha = al; for (const c of l) { const t = tiles.get(keyOf(c[0], q)); if (!t) continue; t.used = ++useN; g.drawImage(half || !t.full ? t.half : t.full, c[1], c[2], c[3], c[4]); } g.globalAlpha = 1; };
    if (open > 0) { if (fade < 1 && open >= 1) { all(old, 1); all(season, fade); } else all(season, open); } g.imageSmoothingEnabled = false;
    if (jobs.length) { jobs.sort((a, b) => a[0] - b[0]); if (wOK) { for (const q of jobs) { if (wait.size > 3) break; if (order(q[1], q[2], !half)) turnN++; } } else if (open < 1 || st.n % 3 === 0) { const q = jobs[0]; order(q[1], q[2], !half); turnN++; } }
    else if (dt && (wOK ? wait.size < 1 : st.n % 6 === 0 && !gap)) { const nx = SEAS[(SEAS.indexOf(season) + 1) % 4]; for (const c of l) { const t = tiles.get(keyOf(c[0], nx)); if ((!t || t.ver !== verOf(c[0]) || !half && !t.full) && order(c[0], nx, !half)) break; } }
  }

  // ───────── 나라 땅 색·국경선 ─────────
  let tint, bord, segs = [], ownPrev = null, spots = [], foams = [], falls = [], farms = [], bcnt = 0;
  function buildLand() {
    if (!tint) { tint = mkc(W, H); bord = mkc(MW / 2, MH / 2); } const n = W * H, id = new ImageData(W, H), d = new Uint32Array(id.data.buffer), rgb = S.nations.map(q => { const v = parseInt(col(q.color).main.slice(1), 16), dk = parseInt(col(q.color).dark.slice(1), 16), f = v => (255 << 24 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0; return [f(v), f(dk)]; });
    for (let i = 0; i < n; i++) { let o = own[i]; if (o < 0) { const x = i % W; if (isSea(ter[i])) for (const q of [i - 1, i + 1, i - W, i + W]) if (q >= 0 && q < n && own[q] >= 0 && Math.abs(q % W - x) < 2) { o = -2 - own[q]; break; } if (o === -1) continue; if (o < -1) { if (rgb[-o - 2]) d[i] = rgb[-o - 2][0] & 0x50ffffff; continue; } } if (rgb[o]) d[i] = rgb[o][0]; }
    tint.getContext('2d').putImageData(id, 0, 0);
    const bw = MW / 2, bh = MH / 2, bi = new ImageData(bw, bh), b = new Uint32Array(bi.data.buffer); segs = S.nations.map(() => []); bcnt++;
    const dot = (x, y, c, k) => { x |= 0; y |= 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < bw && Y < bh) b[Y * bw + X] = c; } };
    const O = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : own[y * W + x], lines = [];
    for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) { const a = O(x, y), B = O(x + 1, y), c = O(x + 1, y + 1), e = O(x, y + 1); if (a === B && B === c && c === e) continue;
      const q = [[x, y, a], [x + 1, y, B], [x + 1, y + 1, c], [x, y + 1, e]];
      for (let k = 0; k < 4; k++) { const n = q[k][2]; if (n < 0 || !segs[n]) continue; let dup = false; for (let m = 0; m < k; m++) if (q[m][2] === n) dup = true; if (dup) continue;
        const pts = []; for (let m = 0; m < 4; m++) { const p = q[m], r = q[(m + 1) % 4]; if ((p[2] === n) === (r[2] === n)) continue; const inP = p[2] === n ? p : r, out = p[2] === n ? r : p, ho = m & 1 ? 0 : 1, lx = Math.min(p[0], r[0]), ly = Math.min(p[1], r[1]), j = (hs(lx * 2 + ho, ly * 2 + 1 - ho, 5) - .5) * .44; pts.push([(inP[0] + out[0]) / 2 + .5 + (inP[0] - out[0]) * .13 + (ho ? j : 0), (inP[1] + out[1]) / 2 + .5 + (inP[1] - out[1]) * .13 + (ho ? 0 : j), isSea(at(out[0], out[1]))]); }
        for (let m = 0; m + 1 < pts.length; m += 2) { const u = pts[m], v = pts[m + 1]; segs[n].push([u[0] * TILE, u[1] * TILE, v[0] * TILE, v[1] * TILE]); if (!(u[2] && v[2])) lines.push([u, v, rgb[n]]); }
      } }
    for (let ps = 0; ps < 2; ps++) for (const [u, v, c] of lines) { const x0 = u[0] * 8, y0 = u[1] * 8, x1 = v[0] * 8, y1 = v[1] * 8, m = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= m; i++) { const X = x0 + (x1 - x0) * i / m, Y = y0 + (y1 - y0) * i / m; if (!ps) { if (i < m * .66) dot(X - .5, Y + .5, 0x66201828, 2); } else if (i < m * .66) dot(X - .5, Y - .5, c[0], 2); } }
    bord.getContext('2d').putImageData(bi, 0, 0);
  }
  function scanLand() { // 물결·파도·폭포·밭 자리
    spots = []; foams = []; falls = []; farms = [];
    for (let y = -10; y < H + 10; y++) for (let x = -10; x < W + 10; x++) { const t = at(x, y); if (t < 2) { let l = null; for (let i = 0; i < 4; i++) { const q = at(x + D8[i][0], y + D8[i][1]); if (q > 1 && q !== T.ICE) l = D8[i]; } if (l) foams.push([x, y, l[0], l[1], hs(x, y, 61) * 6]); else if (hs(x, y, 60) < .09) spots.push([x * 16 + hs(x, y, 62) * 12, y * 16 + hs(x, y, 63) * 12, hs(x, y, 64) * 7, 0]); continue; }
      if (x < 0 || y < 0 || x >= W || y >= H) continue; const r = river ? river[y * W + x] : 0; if (r) { spots.push([x * 16 + 8 + (hs(x, y, 50) - .5) * 5, y * 16 + 8 + (hs(x, y, 51) - .5) * 5, hs(x, y, 64) * 5, 1]); if ((t === T.MOUNT || t === T.HILL) && y + 1 < H && river[(y + 1) * W + x] && at(x, y + 1) < t) falls.push([x, y]); }
      if (t === T.FARM) farms.push([x, y]); }
  }

  // ───────── 직접 찍는 작은 그림 ─────────
  const PALC = { K: '#2a2030', W: '#f7f2e4', w: '#d5cdbd', B: '#6d4a2e', b: '#96683f', R: '#c8403a', r: '#f08a6c', Y: '#f7d469', y: '#dba52e', G: '#6b6f7c', g: '#a2a8b4', D: '#3a3c4a', L: '#9ed0ea', l: '#e6f6f8', N: '#4b8a3e', P: '#f4a9c8', O: '#e8893c' }, SP = {};
  function pix(rows) { const r = rows.split('|'), c = mkc(Math.max(...r.map(q => q.length)), r.length), x = c.getContext('2d'); r.forEach((q, j) => { for (let i = 0; i < q.length; i++) if (PALC[q[i]]) { x.fillStyle = PALC[q[i]]; x.fillRect(i, j, 1, 1); } }); return c; }
  function sprites() {
    SP.sheep = [pix('..KKKK....|.KWWWWKKK.|KWWWWWWGGK|KWWwWWWGK.|.KwwwwwK..|..K.K.K...'), pix('..KKKK....|.KWWWWK...|KWWWWWWKK.|KWWwWWWGGK|.KwwwwwKK.|...K.K.K..')];
    SP.cow = [pix('.........w.w|..KKKKKKKbbb|.KbWWbbbbbKb|.KbWbbbWbbPP|.Kbbbbbwb...|..K.K..K.K..'), pix('............|..KKKKKKK.w.|.KbWWbbbbbbb|.KbWbbbWbbKb|.Kbbbbbwb.PP|...KK...KK..')];
    SP.laundry = [pix('B...........B|BGGGGGGGGGGGB|B.WW.RR.LLL.B|B.WW.RR.LLL.B|B.WW.....L..B|B...........B|B...........B'), pix('B...........B|BGGGGGGGGGGGB|B.WW.RR.LLL.B|B..WWRR..LLLB|B..WW....L..B|B...........B|B...........B')];
    SP.boat = [pix('....B......|....BWW....|....BWWW...|....BWWWW..|bb..B....bb|BbbbbbbbbB.|.BBBBBBBB..|.l.ll..l...'), pix('....B......|....BWW....|....BWWW...|....BWWWW..|bb..B....bb|BbbbbbbbbB.|.BBBBBBBB..|l..l..ll...')];
    SP.trawler = [pix('...K.......|...K.WWW...|...K.WLW...|KK.KRRRRR.K|RRRRRRRRRRK|.KKKKKKKKK.|.l.ll..l...'), pix('...K.......|...K.WWW...|...K.WLW...|KK.KRRRRR.K|RRRRRRRRRRK|.KKKKKKKKK.|l..l..ll...')];
    SP.butterfly = [pix('Y.Y|YKY|.K.'), pix('.Y.|.K.|.K.')]; SP.butterfly2 = [pix('P.P|PKP|.K.'), pix('.P.|.K.|.K.')];
    SP.fire = [pix('...O...|..OY...|..OYO..|.OYYOO.|.OYWYO.|BbYYYbB'), pix('....O..|...YO..|..OYO..|.OOYYO.|.OYWYO.|BbYYYbB'), pix('..O....|...O.O.|..YYO..|.OYYO..|.OYWYO.|BbYYYbB')];
    SP.sight = [pix('..KKKKK..|.KWWWWWK.|KWWOOWWWK|KWWWOOWWK|KWWWOOWWK|KWWOOWWWK|KWWWWWWWK|KWWOOWWWK|.KWWWWWK.|..KKWKK..|...KWK...|....K....'), pix('..KKKKK..|.KYYYYYK.|KYYRRYYYK|KYYYRRYYK|KYYYRRYYK|KYYRRYYYK|KYYYYYYYK|KYYRRYYYK|.KYYYYYK.|..KKYKK..|...KYK...|....K....')];
    SP.swords = pix('g.........g|Wg.......gW|.Wg.....gW.|..Wg...gW..|...Wg.gW...|....WgW....|...gW.Wg...|y.gW...Wg.y|.yW.....Wy.|.Byy...yyB.|B..y...y..B');
    const v = { cart: 'KKKKKK|KYYYYK|KYyyYK|KbbbbK|KKKKKK|.KbbK.|.KbbK.|..KK..', carriage: '.KKKK.|KRRRRK|KRrrRK|KRRRRK|KKKKKK|.BKKB.|.BB.BB|.BB.BB', car: '.KKKK.|KRRRRK|KLLLLK|KRrrRK|KRRRRK|KDLLDK|KRRRRK|.KKKK.', bus: '.KKKK.|KYYYYK|KYWWYK|KYYYYK|KYWWYK|KYYYYK|KLLLLK|.KKKK.', loco: '..KKKK..|.KDDDDK.|KDRRRRDK|KDRYYRDK|KDDDDDDK|KDggggDK|KDDGGDDK|KDDGGDDK|KDDDDDDK|KDYDDYDK|KRRRRRRK|.KKKKKK.', coach: '.KKKKKK.|KbbbbbbK|KbBBBBbK|KYbbbbYK|KbBBBBbK|KYbbbbYK|KbBBBBbK|KYbbbbYK|KbBBBBbK|KbbbbbbK|.KKKKKK.', ex: '.KKKKKK.|KWWWWWWK|KWwwwwWK|KLWWWWLK|KWwwwwWK|KLWWWWLK|KWwwwwWK|KLWWWWLK|KWwwwwWK|KWWWWWWK|KKLLLLKK|.KKKKKK.' }; SP.v = {}; for (const k in v) SP.v[k] = pix(v[k]);
  }
  const flipped = new WeakMap(), flip = c => { let f = flipped.get(c); if (!f) { f = mkc(c.width, c.height); const x = f.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); f.ax = c.width - (c.ax || 0); f.ay = c.ay; flipped.set(c, f); } return f; };
  const crops = new Map(); function crop(k, c, x, w) { let q = crops.get(k); if (!q) { q = mkc(w, c.height); q.getContext('2d').drawImage(c, -x, 0); crops.set(k, q); } return q; }
  const blobs = new Map(); function blob(k, r, color, dens, d0) { const key = k + r + (d0 ? '_' + d0.id : ''); if (blobs.size > 40) blobs.clear(); let c = blobs.get(key); if (c) return c; const R = Math.min(120, r * 8); c = mkc(R * 2, R * 2); const x = c.getContext('2d'); x.fillStyle = color; for (let j = 0; j < R * 2; j += 2) for (let i = 0; i < R * 2; i += 2) { if (d0 && at((d0.x * 16 + 8 + (i - R) * r * 16 / R) >> 4, (d0.y * 16 + 8 + (j - R) * r * 16 / R) >> 4) < 2) continue; const d = Math.hypot(i - R, j - R) / R + (hs(i >> 4, j >> 4, 9) - .5) * .25 + (hs(i >> 3, j >> 3, 8) - .5) * .12; if (d < .62 ? hs(i, j, 3) < dens : d < 1 && hs(i, j, 3) < dens * (1 - d) * 2.6) x.fillRect(i, j, 2, 2); } blobs.set(key, c); return c; }
  let glowC, clouds = []; function glow() { if (glowC) return glowC; glowC = mkc(48, 48); const x = glowC.getContext('2d'); for (let j = 0; j < 48; j++) for (let i = 0; i < 48; i++) { const d = Math.hypot(i - 23.5, j - 23.5) / 24, a = d < .25 ? .26 : d < .45 ? .17 : d < .7 ? .09 : d < 1 ? .035 : 0; if (a) { x.fillStyle = `rgba(255,190,90,${a})`; x.fillRect(i, j, 1, 1); } } return glowC; }
  function mkClouds() { clouds = []; for (let k = 0; k < 7; k++) { const c = mkc(84, 44), x = c.getContext('2d'), b = []; for (let i = 0; i < 7; i++) b.push([14 + i * 9 + rr(-3, 3), 24 + rr(-6, 6), rr(8, 14) * (i > 0 && i < 6 ? 1.15 : .8)]); x.fillStyle = '#101c3c'; for (let j = 0; j < 44; j++) for (let i = 0; i < 84; i++) { let v = 0; for (const q of b) v = Math.max(v, 1 - Math.hypot(i - q[0], (j - q[1]) * 1.5) / q[2]); if (v > .12 || v > 0 && (i + j & 1)) x.fillRect(i, j, 1, 1); } clouds.push({ c, x: rr(-200, MW), y: rr(-60, MH), v: rr(7, 13) }); } }

  // ───────── 길 따라 걷기 ─────────
  function spot(path, s) { // 칸 목록 위의 부드러운 자리. art_world 길 굽이와 같은 식
    const n = path.length - 1, i = cl(Math.floor(s + .5), 0, n), t = cl(s + .5 - i, 0, 1), c = path[i], a = path[i - 1] || c, b = path[i + 1] || c, cx = c[0] * 16 + 8 + (hs(c[0], c[1], 80) - .5) * 5, cy = c[1] * 16 + 8 + (hs(c[0], c[1], 81) - .5) * 5;
    const mid = o => { const dx = o[0] - c[0], dy = o[1] - c[1]; if (!dx && !dy) return [cx, cy]; if (dx && dy) return [c[0] * 16 + 8 + dx * 8, c[1] * 16 + 8 + dy * 8]; const j = (hs(c[0] * 2 + dx, c[1] * 2 + dy, 82) - .5) * 7; return [c[0] * 16 + 8 + dx * 8 + (dy ? j : 0), c[1] * 16 + 8 + dy * 8 + (dx ? j : 0)]; };
    const A = mid(a), B = mid(b), u = 1 - t, X = u * u * A[0] + 2 * u * t * cx + t * t * B[0], Y = u * u * A[1] + 2 * u * t * cy + t * t * B[1]; return [X, Y, u * (cx - A[0]) + t * (B[0] - cx), u * (cy - A[1]) + t * (B[1] - cy)];
  }
  const seen = new Int32Array(W * H), from = new Int32Array(W * H), que = new Int32Array(W * H); let stamp = 0;
  function bfs(x, y, pass, goal, max) { // 가까운 곳부터. goal이 없으면 먼 곳까지
    if (x < 0 || y < 0 || x >= W || y >= H) return null; stamp++; let a = 0, b = 0, s = y * W + x, end = -1, lastI = s; que[b++] = s; seen[s] = stamp; from[s] = -1;
    while (a < b && b < max) { const i = que[a++]; lastI = i; if (goal && goal(i)) { end = i; break; } const X = i % W, Y = i / W | 0; for (let k = 0; k < 8; k++) { const u = X + D8[k][0], v = Y + D8[k][1]; if (u < 0 || v < 0 || u >= W || v >= H) continue; const j = v * W + u; if (seen[j] === stamp || !pass(j)) continue; seen[j] = stamp; from[j] = i; que[b++] = j; } }
    if (end < 0) { if (goal) return null; end = lastI; } const p = []; for (let i = end; i >= 0; i = from[i]) p.push([i % W, i / W | 0]); return p.reverse();
  }
  function stroll(x, y, tx, ty, max) { // 어슬렁: 길이 있으면 길로
    const p = [[x, y]]; let px = -9, py = -9; for (let k = 0; k < max && (x !== tx || y !== ty); k++) { let b = 1e9, bx = 0, by = 0; for (let i = 0; i < 8; i++) { const X = x + D8[i][0], Y = y + D8[i][1], t = at(X, Y); if (t < 2 || t === T.MOUNT || t === T.ICE || (X === px && Y === py)) continue; const w = Math.hypot(tx - X, ty - Y) - (rd(X, Y) ? .8 : S.wear && S.wear[Y * W + X] > 40 ? .5 : 0) + (river && river[Y * W + X] && !rd(X, Y) ? 1.5 : 0) + RND() * .7; if (w < b) b = w, bx = X, by = Y; } if (b > 1e8) break; px = x; py = y; x = bx; y = by; p.push([x, y]); } return p;
  }

  // ───────── 살아 있는 것들 ─────────
  let walkers = [], stock = [], veh = [], ships = [], planes = [], herds = new Map(), wild = null, parts = [], fx = [], armyV = new Map(), cityV = new Map(), voySeen = null, spawnT = 0, disSeen = new Map(), birds = [];
  function part(x, y, vx, vy, life, c, s, gv = 0) { if (parts.length < 420) parts.push({ x, y, vx, vy, t: 0, life, c, s, g: gv }); }
  const vis = { x0: 0, y0: 0, x1: 0, y1: 0 }, inV = (x, y, m = 0) => x > vis.x0 - m && y > vis.y0 - m && x < vis.x1 + m && y < vis.y1 + m; // 도트 좌표
  const CX = c => c.x * 16 + 8, CY = c => c.y * 16 + 8;
  const townN = new Uint8Array(W * H); // 도시가 덮은 칸(짐승이 들어가지 않게)
  function wildHerds() { // S.fauna가 없을 때 땅을 보고 어림
    if (wild) return wild; wild = []; const put = (kind, ok, n, k) => { for (let i = 0, m = 0; i < 400 && m < k; i++) { const x = 4 + hs(i, 1, S.seed + n) * (W - 8) | 0, y = 4 + hs(i, 2, S.seed + n) * (H - 8) | 0; if (ok(at(x, y)) && !wild.some(q => Math.hypot(q.x - x, q.y - y) < 9)) { wild.push({ kind, x, y, n }); m++; } } };
    put('deer', t => t === T.GRASS, 7, 7); put('boar', t => t === T.FOREST, 4, 4); put('wolf', t => t === T.HILL || t === T.SNOW, 4, 3); put('bird', t => t === T.SEA || t === T.SAND, 5, 4); put('fish', t => t === T.SEA, 3, 6); return wild;
  }
  const okFor = (kind, x, y) => { const t = at(x, y); return kind === 'fish' ? isSea(t) : t > 1 && t !== T.MOUNT && t !== T.FARM && t !== T.ICE && !(river && river[y * W + x] > 1) && !(townN[y * W + x]); };
  function fauna(dt) {
    const l = S.fauna ? S.fauna : wildHerds().filter(h => h.kind === 'bird' || h.kind === 'fish' || !S.cities.some(c => !c.ruined && Math.hypot(c.x - h.x, c.y - h.y) < 4 + c.level)), live = new Set();
    for (let i = 0; i < l.length; i++) { const h = l[i], k = h.id != null ? 'i' + h.id : h.kind + i; if (h.n <= 0) continue; live.add(k); let v = herds.get(k); if (!v || v.kind !== h.kind) { v = { kind: h.kind, x: h.x * 16 + 8, y: h.y * 16 + 8, a: [], dx: 0, dy: 0, roam: rr(0, 9) }; herds.set(k, v); }
      const big = Math.hypot(h.x * 16 + 8 - v.x, h.y * 16 + 8 - v.y); if (big > 500) { v.x = h.x * 16 + 8; v.y = h.y * 16 + 8; v.a = []; } else { v.x += (h.x * 16 + 8 - v.x) * Math.min(1, dt * .25); v.y += (h.y * 16 + 8 - v.y) * Math.min(1, dt * .25); }
      if (!inV(v.x, v.y, 90)) continue; const want = cl(Math.ceil(Math.sqrt(h.n) * 1.6), 2, h.kind === 'bird' ? 2 : h.kind === 'fish' ? 3 : 9);
      while (v.a.length < want) { const s = rr(0, 6.28), d = rr(0, 26); v.a.push({ x: v.x + Math.cos(s) * d, y: v.y + Math.sin(s) * d * .7, tx: 0, ty: 0, w: rr(0, 3), go: false, f: RND() < .5, p: rr(0, 6) }); } if (v.a.length > want) v.a.length = want;
      if (h.kind === 'bird') { for (const a of v.a) { a.p += dt * .32; const R = 34 + a.w * 12; const X = v.x + Math.cos(a.p) * R * 1.6, Y = v.y + Math.sin(a.p * 1.0) * R * .7; a.f = X < a.x; a.x = X; a.y = Y; } continue; }
      if (h.kind === 'fish') { for (const a of v.a) { a.w -= dt; if (a.w < 0) { if (a.go) { a.go = false; a.w = rr(1.5, 6); for (let q = 0; q < 4; q++) part(a.x + 4, a.y + 2, rr(-9, 9), rr(-14, -6), .5, '#e6f6f8', 1, 40); } else { a.x = v.x + rr(-34, 34); a.y = v.y + rr(-22, 22); a.go = isSea(at(a.x >> 4, a.y >> 4)); a.w = .8; } } } continue; }
      // 늑대가 가까우면 사슴이 뛴다
      let fear = null; if (h.kind === 'deer') for (const q of herds.values()) if (q.kind === 'wolf' && Math.hypot(q.x - v.x, q.y - v.y) < 130) fear = q; if (h.kind === 'wolf') for (const q of herds.values()) if (q.kind === 'deer' && Math.hypot(q.x - v.x, q.y - v.y) < 130) fear = q;
      v.roam -= dt; if (v.roam < 0) { v.roam = rr(6, 14); v.dx = rr(-34, 34); v.dy = rr(-24, 24); }
      for (const a of v.a) { a.w -= dt; if (a.go) { const X = a.tx - a.x, Y = a.ty - a.y, d = Math.hypot(X, Y), sp = (h.kind === 'boar' ? 9 : 13) * (a.run ? 2.7 : 1); if (d < 1.5 || a.w < -9) { a.go = false; a.w = rr(1, 5) * (a.run ? .3 : 1); } else { a.x += X / d * Math.min(d, sp * dt); a.y += Y / d * Math.min(d, sp * dt); a.f = X < 0; if (a.run && RND() < dt * 5) part(a.x, a.y, rr(-4, 4), -3, .5, '#c8b48a', 1); } }
        else if (a.w < 0) { for (let q = 0; q < 4; q++) { const s = rr(0, 6.28), R = rr(6, 40), X = v.x + v.dx + Math.cos(s) * R, Y = v.y + v.dy + Math.sin(s) * R * .7; if (okFor(h.kind, X >> 4, Y >> 4)) { a.tx = X; a.ty = Y; a.go = true; a.run = !!fear && RND() < .6; a.w = 0; break; } } if (!a.go) { a.w = 1; if (!okFor(h.kind, a.x >> 4, a.y >> 4)) { for (let q = 0; q < 8; q++) { const X = v.x + rr(-60, 60), Y = v.y + rr(-60, 60); if (okFor(h.kind, X >> 4, Y >> 4)) { a.x = X; a.y = Y; break; } } } } } }
    }
    for (const k of herds.keys()) if (!live.has(k)) herds.delete(k);
  }
  function people(dt) {
    const near = S.cities.filter(c => !c.ruined && c.pop > 0 && inV(CX(c), CY(c), 110)), wantW = cam.z >= 1.4;
    const cnt = new Map(); for (const w of walkers) cnt.set(w.c, (cnt.get(w.c) || 0) + 1);
    if (wantW) for (const c of near) { const lim = Math.min([4, 6, 8, 10, 12, 14, 15][c.level | 0] || 5, Math.ceil(150 / near.length)); if ((cnt.get(c.id) || 0) < lim && walkers.length < 150 && RND() < .75) spawnWalker(c); const s = stock.filter(q => q.c === c.id).length; if (c.level > 0 && c.level < 6 && s < 5 && stock.length < 50) { const x = c.x + ri(9) - 4, y = c.y + ri(7) - 3; if (at(x, y) === T.GRASS && !rd(x, y) && Math.hypot(x - c.x, y - c.y) > 1.5) stock.push({ c: c.id, k: (c.id + s) % 3 ? 'sheep' : 'cow', x: x * 16 + rr(2, 14), y: y * 16 + rr(4, 14), hx: x * 16 + 8, hy: y * 16 + 8, w: rr(0, 4), vx: 0, vy: 0, f: false }); } }
    const alive = new Set(near.map(c => c.id)); stock = stock.filter(q => alive.has(q.c)); if (!wantW) walkers = [];
  }
  function spawnWalker(c) {
    const era = cityEra(c), n = nat(c.nation); let job = 'walk', tx, ty, r = 2 + Math.min(5, c.level + 1), x = c.x, y = c.y; const u = RND();
    if (c.level > 0 && u < .42) { const f = farms.filter(q => Math.abs(q[0] - c.x) < 6 && Math.abs(q[1] - c.y) < 6); if (f.length) { [tx, ty] = pick(f); job = 'farm'; } }
    if (job === 'walk' && era <= 1) { if (u > .7) for (const h of herds.values()) if ((h.kind === 'deer' || h.kind === 'boar') && Math.hypot(h.x / 16 - c.x, h.y / 16 - c.y) < 11) { tx = h.x >> 4; ty = h.y >> 4; job = 'hunt'; break; } if (job === 'walk') for (let i = 0; i < 14; i++) { const X = c.x + ri(11) - 5, Y = c.y + ri(11) - 5, t = at(X, Y); if (t === T.FOREST) { tx = X; ty = Y; job = 'chop'; break; } if (t > 1 && river && river[Y * W + X] || t === T.SAND) { tx = X; ty = Y; job = 'water'; break; } } }
    if (job === 'walk' && u > .86) { const o = S.cities.filter(q => q !== c && !q.ruined && Math.hypot(q.x - c.x, q.y - c.y) < 15); if (o.length) { const q = pick(o); tx = q.x; ty = q.y; job = 'trip'; } }
    if (tx == null) { tx = c.x + ri(r * 2 + 1) - r; ty = c.y + ri(r * 2 + 1) - r; } const p = stroll(x, y, tx, ty, 24); if (p.length < 2) return; walkers.push({ c: c.id, era, col: n ? ci(n.color) : 3, i: ri(6), p, s: rr(0, .8), v: rr(.55, .85), job, st: 0, w: 0, off: rr(-3, 3), ph: rr(0, 9) });
  }
  function stepPeople(dt) {
    const k = gap ? 3 : 1; for (let i = walkers.length - 1; i >= 0; i--) { const w = walkers[i]; if (w.st === 1) { w.w -= dt * k; if (w.w < 0) { w.st = 2; w.p.reverse(); w.s = 0; } continue; } w.s += w.v * dt * k; if (w.s >= w.p.length - 1) { if (w.st === 2 || w.job === 'trip') { walkers.splice(i, 1); continue; } w.s = w.p.length - 1; w.st = 1; w.w = w.job === 'walk' ? rr(.5, 3) : rr(6, 16); } }
    for (const q of stock) { q.w -= dt; if (q.w < 0) { q.w = rr(1, 5); if (RND() < .5) { const a = rr(0, 6.28); q.vx = Math.cos(a) * 5; q.vy = Math.sin(a) * 3; } else q.vx = q.vy = 0; } const X = q.x + q.vx * dt, Y = q.y + q.vy * dt; if (Math.abs(X - q.hx) < 20 && Math.abs(Y - q.hy) < 14 && at(X >> 4, Y >> 4) === T.GRASS) { q.x = X; q.y = Y; if (q.vx) q.f = q.vx < 0; } else q.vx = q.vy = 0; }
  }
  function traffic() { // 0.35초에 한 번: 탈것·배·비행기 하나씩 늘리기
    const L = S.cities.filter(c => !c.ruined && c.pop > 0); if (!L.length) return; const seeAll = cam.z < 1, near = seeAll ? L : L.filter(c => inV(CX(c), CY(c), 260)); if (!near.length) return;
    const c = pick(near), era = cityEra(c), n = nat(c.nation), cc = n ? ci(n.color) : 3; let start = null;
    if (era > 0 && veh.length < 26) { const rail = era >= 4 && RND() < .6; for (let r = 0; r < 3 && !start; r++) for (let j = -r; j <= r && !start; j++) for (let i = -r; i <= r; i++) { const q = rd(c.x + i, c.y + j); if (rail ? q === 3 : q > 0 && q !== 3) { start = [c.x + i, c.y + j]; break; } }
      if (start && !(rail && veh.filter(v => v.k === 'train').length > 6)) { const city = new Set(L.map(q => q.y * W + q.x)), s0 = c.y * W + c.x, far = 5 + ri(18), p = bfs(start[0], start[1], i => rail ? road[i] === 3 || city.has(i) : road[i] > 0 && road[i] !== 3 || city.has(i), i => city.has(i) && i !== s0 && Math.hypot(i % W - c.x, (i / W | 0) - c.y) > far, 1600) || bfs(start[0], start[1], i => rail ? road[i] === 3 : road[i] > 0 && road[i] !== 3, null, 500);
        if (p && p.length > 4) { const kind = rail ? 'train' : era <= 2 ? RND() < .5 ? 'ox' : 'cart' : era <= 4 ? 'carriage' : era === 5 ? pick(['oldcar', 'truck', 'oldcar']) : pick(['car', 'car', 'truck', 'bus']); veh.push({ k: kind, era, p, s: -.3, v: rail ? era > 5 ? 3.2 : 1.9 : [0, .5, .55, .8, .9, 1.5, 2][era], back: ri(3), col: cc, ph: rr(0, 9) }); } } }
    const nb = near.filter(q => q.port || q.level > 0 && D8.some(d => isSea(at(q.x + d[0], q.y + d[1])) || isSea(at(q.x + d[0] * 2, q.y + d[1] * 2))));
    if (nb.length && ships.length < 24) { const q = pick(nb), e = cityEra(q), sea = shore(q); if (sea) { const mine = ships.filter(s => s.c === q.id).length; if (mine < 2) { const a = rr(0, 6.28), R = rr(3, 7), tx = Math.round(sea[0] + Math.cos(a) * R), ty = Math.round(sea[1] + Math.sin(a) * R); if (isSea(at(tx, ty)) && tx >= 0 && ty >= 0 && tx < W && ty < H) { const p = bfs(sea[0], sea[1], i => isSea(ter[i]), i => i === ty * W + tx, 900); if (p && p.length > 2) ships.push({ k: 'fish', c: q.id, era: e, col: 0, p, s: 0, v: rr(.35, .6), st: 0, w: 0, ph: rr(0, 9) }); } }
      else if (e > 0 && nb.length > 1 && ships.filter(s => s.k === 'trade').length < 7) { const o = pick(nb), z = o !== q && shore(o); if (z) { const p = bfs(sea[0], sea[1], i => isSea(ter[i]), i => i === z[1] * W + z[0], 9000); if (p && p.length > 5) ships.push({ k: 'trade', c: -1, era: e, col: ci((nat(q.nation) || {}).color), p, s: 0, v: [0, .7, .8, 1, 1.2, 1.4, 1.5][e], st: 0, w: 0, ph: rr(0, 9) }); } } } }
    if (era >= 5 && planes.length < 4 && RND() < .3) { const o = pick(L); if (Math.hypot(o.x - c.x, o.y - c.y) > 14) planes.push({ k: era === 5 ? 'biplane' : 'plane', x: CX(c), y: CY(c), tx: CX(o), ty: CY(o), v: era === 5 ? 34 : 62, t: 0, ph: rr(0, 9) }); }
  }
  function shore(c) { for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && isSea(at(c.x + i, c.y + j)) && c.x + i >= 0 && c.y + j >= 0 && c.x + i < W && c.y + j < H) return [c.x + i, c.y + j]; return null; }
  function stepTraffic(dt) {
    const k = gap ? 2.5 : 1; veh = veh.filter(v => { v.s += v.v * dt * k; if (v.s < v.p.length - (v.k === 'train' ? -2.6 : .7)) return true; if (v.back-- > 0) { v.p = v.p.slice().reverse(); v.s = -.4; return true; } return false; });
    ships = ships.filter(s => { if (s.st === 1) { s.w -= dt * k; if (s.w < 0) { s.st = 2; s.p.reverse(); s.s = 0; } return true; } s.s += s.v * dt * k; if (s.out) return s.out(s); if (s.s < s.p.length - 1) return true; if (s.k === 'fish' && !s.st) { s.s = s.p.length - 1; s.st = 1; s.w = rr(5, 14); return true; } return false; });
    planes = planes.filter(p => { const X = p.tx - p.x, Y = p.ty - p.y, d = Math.hypot(X, Y); p.t += dt; if (d < 6) return false; p.x += X / d * p.v * dt * k; p.y += Y / d * p.v * dt * k; p.d = d; return true; });
  }
  function voyages() { // 바깥으로 나가고 들어오는 배
    const l = S.voyages || [], now = new Map(l.map(v => [v.id, v])); const go = (v, inn) => { const c = S.cities.find(q => q.nation === v.nation && !q.ruined && q.port && shore(q)) || S.cities.find(q => q.nation === v.nation && !q.ruined && shore(q)); if (!c) return; const s = shore(c), n = nat(v.nation), i = (S.isles || []).find(q => q.id === v.isle); let a = i ? Math.atan2(i.y, i.x) : Math.atan2(s[1] - H / 2, s[0] - W / 2); const p = bfs(s[0], s[1], q => isSea(ter[q]), q => { const x = q % W, y = q / W | 0; return (x < 1 || y < 1 || x > W - 2 || y > H - 2) && Math.cos(Math.atan2(y - H / 2, x - W / 2) - a) > .75; }, 12000); if (!p) return; const e = p[p.length - 1], dx = e[0] < 2 ? -1 : e[0] > W - 3 ? 1 : 0, dy = e[1] < 2 ? -1 : e[1] > H - 3 ? 1 : 0; for (let k = 1; k < 14; k++) p.push([e[0] + dx * k, e[1] + dy * k]); if (inn) p.reverse(); ships.push({ k: 'voy', c: -1, era: cl(v.ship | 0, 0, 6), col: n ? ci(n.color) : 3, p, s: 0, v: 1.3, st: 0, w: 0, ph: 0 }); };
    if (voySeen) { for (const v of l) if (!voySeen.has(v.id)) go(v, false); for (const v of voySeen.values()) if (!now.has(v.id) && !gap) go(v, true); } voySeen = now;
  }
  function stepArmies(dt) {
    const live = new Set(); for (const a of S.armies || []) { live.add(a.id); let v = armyV.get(a.id); if (!v) { v = { s: 0, path: a.path, ai: 0, sp: 1, x: a.x * 16 + 8, y: a.y * 16 + 8, f: false, tr: [] }; armyV.set(a.id, v); }
      const p = a.path && a.path.length > 1 && a.i != null ? a.path : null;
      if (p) { if (p !== v.path && (v.path == null || p.length !== v.path.length || p[0][0] !== v.path[0][0] || p[0][1] !== v.path[0][1])) { let b = 0, bd = 1e9; p.forEach((q, i) => { const d = Math.hypot(q[0] * 16 + 8 - v.x, q[1] * 16 + 8 - v.y); if (d < bd) bd = d, b = i; }); v.s = b; v.ai = a.i; } v.path = p; if (a.i !== v.ai) { v.ai = a.i; } const goal = Math.max(Math.min(v.s, p.length - 1), Math.min(a.state === 'return' ? p.length - 1 : Math.max(0, p.length - 3.1), a.i)); v.sp = Math.max(.5, (goal - v.s) / 4.2); v.s = Math.min(goal, v.s + v.sp * dt); const q = spot(p, v.s); if (Math.abs(q[2]) > .5) v.f = q[2] < 0; v.mv = goal - v.s > .02; v.x = q[0]; v.y = q[1]; }
      else { const X = a.x * 16 + 8 - v.x, Y = a.y * 16 + 8 - v.y, d = Math.hypot(X, Y); v.mv = d > 1; if (v.mv) { v.x += X / d * Math.min(d, 22 * dt); v.y += Y / d * Math.min(d, 22 * dt); v.f = X < 0; } }
      if (v.mv && !isSea(at(v.x >> 4, v.y >> 4)) && inV(v.x, v.y, 20) && RND() < dt * 14) part(v.x + rr(-12, 12), v.y + rr(0, 5), rr(-4, 4), rr(-5, -1), rr(.5, 1.1), RND() < .5 ? '#d8c39a' : '#b59d74', 2);
      if (a.state === 'siege') { const c = S.cities.find(c => c.id === a.target); if (c && inV(CX(c), CY(c), 40)) { const e = (nat(a.nation) || {}).era | 0; if (RND() < dt * 9) part(CX(c) + rr(-16, 16), CY(c) + rr(-14, 2), rr(2, 6), rr(-14, -8), rr(1, 2.2), pick(['#3a3440', '#5a5460', '#7a7480']), 3); if (RND() < dt * 7) part(CX(c) + rr(-14, 14), CY(c) + rr(-8, 6), 0, -5, .5, pick(['#ffd94a', '#f08030', '#e0503a']), 2); if (RND() < dt * (e > 2 ? 3 : 5)) { const dx = CX(c) - v.x + rr(-8, 8), dy = CY(c) - v.y + rr(-8, 4); fx.push({ k: e > 2 ? 'shell' : 'arrow', x: v.x, y: v.y - 6, dx, dy, t: 0, life: .7 }); if (e > 2) for (let i = 0; i < 3; i++) part(v.x, v.y - 6, rr(-6, 6), rr(-8, -2), .7, '#e8e4da', 2); } } }
    } for (const k of armyV.keys()) if (!live.has(k)) armyV.delete(k);
  }

  // ───────── 도시 그림 ─────────
  const winMemo = new WeakMap(); let made = 0;
  function wins(c) { let w = winMemo.get(c); if (w) return w; w = []; try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n = 6 + c.width * c.height / 90; for (let i = 0; i < n * 3 && w.length < n; i++) { const x = 3 + hs(i, 1, c.width) * (c.width - 6) | 0, y = 3 + hs(i, 2, c.width) * (c.height - 7) | 0, o = (y * c.width + x) * 4; if (d[o + 3] > 200 && d[o] + d[o + 1] + d[o + 2] < 560) w.push([x, y, hs(i, 3)]); } } catch (e) { } winMemo.set(c, w); return w; }
  function cityPic(c) {
    let v = cityV.get(c.id); if (!v) { v = { sig: '', pic: null, lv: c.level, grow: 9, sm: 0 }; cityV.set(c.id, v); } const n = nat(c.nation), sig = [c.level, cityEra(c), n ? n.color : 3, c.capital, c.port, c.wall, c.ruined, season, (c.specials || []).join()].join();
    if (sig !== v.sig && (made < 2 || !v.pic)) { made++; let q = null; try { q = ART().city && ART().city(c.level | 0, cityEra(c), n ? ci(n.color) : 3, { capital: c.capital, port: c.port, wall: c.wall | 0, ruined: c.ruined, season, specials: c.specials || [], seed: c.id * 7 + 3 }); } catch (e) { if (!v.err) console.error('도시 그림', e); v.err = 1; } v.sig = sig; if (q) v.pic = q; else if (!v.pic) v.pic = hut(c); }
    if (c.level > v.lv && !c.ruined) { v.grow = 0; } v.lv = c.level; return v;
  }
  function hut(c) { const k = 2 + c.level * 3, w = 24 + c.level * 8, p = mkc(w, w * .8 | 0), x = p.getContext('2d'), C = col((nat(c.nation) || {}).color); for (let i = 0; i < k; i++) { const X = hs(i, c.id) * (w - 9) | 0, Y = 4 + i / k * (p.height - 12) | 0; x.fillStyle = '#2a2030'; x.fillRect(X, Y, 9, 8); x.fillStyle = '#e8d8b0'; x.fillRect(X + 1, Y + 4, 7, 3); x.fillStyle = C.main; x.fillRect(X + 1, Y + 1, 7, 3); x.fillStyle = C.light; x.fillRect(X + 1, Y + 1, 4, 1); } p.ax = w >> 1; p.ay = p.height * .7 | 0; return p; }

  // ───────── 글씨 ─────────
  const txt = new Map(); function text(s, px, fill, line, tag) { const key = s + px + fill + line + (tag || ''); let c = txt.get(key); if (c) return c; if (txt.size > 260) txt.clear(); const f = `${px}px "Do Hyeon","Noto Sans KR",sans-serif`; c = mkc(8, 8); let x = c.getContext('2d'); x.font = f; const lw = Math.max(3, px / 5), pad = tag ? px * .45 : 0, w = Math.ceil(x.measureText(s).width + lw * 2 + pad * 2), h = Math.ceil(px * 1.25 + lw); c.width = w; c.height = h; x = c.getContext('2d'); if (tag) { x.fillStyle = 'rgba(28,20,34,.78)'; x.fillRect(2, 0, w - 4, h); x.fillRect(0, 2, w, h - 4); x.fillStyle = tag; x.fillRect(2, h - Math.ceil(px / 7), w - 4, Math.ceil(px / 7)); } x.font = f; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (!tag) { x.lineWidth = lw; x.strokeStyle = line; x.strokeText(s, lw + pad, h / 2); } x.fillStyle = fill; x.fillText(s, lw + pad, h / 2); txt.set(key, c); return c; }

  // ───────── 한 tick마다 ─────────
  let cent = [], wars = [];
  function onTick(first) {
    ter = S.terrain; own = S.owner; road = S.road; river = S.river; if (diffGround(first)) scanLand();
    later.length = 0; if (first) { landTick(true); restTick(); } else later.push(landTick, restTick); // 한 프레임에 하나씩 나눠 함
  }
  const later = [];
  function landTick(first) {
    let ch = first === true || !ownPrev || ownPrev.length !== own.length || natSig !== S.nations.length; if (!ch) for (let i = 0; i < own.length; i++) if (own[i] !== ownPrev[i]) { ch = true; break; }
    if (ch) { ownPrev = Int16Array.from(own); natSig = S.nations.length; buildLand(); const a = S.nations.map(() => [0, 0, 0]); for (let i = 0; i < own.length; i++) { const q = a[own[i]]; if (q) { q[0] += i % W; q[1] += i / W | 0; q[2]++; } } const B = a.map(() => 1e9), P = a.map(() => 0); for (let i = 0; i < own.length; i++) { const n = own[i], q = a[n]; if (!q) continue; const d = (i % W - q[0] / q[2]) ** 2 + ((i / W | 0) - q[1] / q[2]) ** 2; if (d < B[n]) B[n] = d, P[n] = i; } cent = a.map((q, n) => q[2] ? [P[n] % W * 16 + 8, (P[n] / W | 0) * 16 + 8, q[2]] : null); }
  }
  function restTick() {
    wars = []; for (const k in S.rel || {}) if (S.rel[k].state === 'war') { const [a, b] = k.split('_').map(Number); let d = 1e9, w = null; const A = S.cities.filter(c => c.nation === a && !c.ruined), B = S.cities.filter(c => c.nation === b && !c.ruined); for (const p of A) for (const q of B) { const e = Math.hypot(p.x - q.x, p.y - q.y); if (e < d) d = e, w = [(p.x + q.x) * 8 + 8, (p.y + q.y) * 8 + 8, a, b]; } if (w) wars.push(w); }
    townN.fill(0); for (const c of S.cities) if (!c.ruined) { const q = c.level > 2 ? 2 : 1; for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (c.x + i >= 0 && c.y + j >= 0 && c.x + i < W && c.y + j < H) townN[(c.y + j) * W + c.x + i] = 1; }
    voyages(); const ids = new Set(S.cities.map(c => c.id)); for (const k of cityV.keys()) if (!ids.has(k)) cityV.delete(k);
  } let natSig = 0;
  function reset() { prev = null; ownPrev = null; herds.clear(); armyV.clear(); cityV.clear(); disSeen.clear(); wild = null; walkers = []; stock = []; veh = []; ships = []; planes = []; parts = []; fx = []; voySeen = null; tickSeen = -1; open = 0; fade = 1; goal = null; cutT = null; for (const [k, t] of tiles) if (k[0] !== 'D') { if (t.full) { t.full.close && t.full.close(); fulls--; } t.half.close && t.half.close(); tiles.delete(k); } wait.clear(); }

  // ───────── 그리기 ─────────
  let OX = 0, OY = 0, Z = 1; const sx = x => Math.round(OX + x * Z), sy = y => Math.round(OY + y * Z);
  function spr(c, x, y, ax, ay, k, f) { if (!c) return; if (f) { c = flip(c); ax = c.width - ax; } const s = Z * k; g.drawImage(c, Math.round(OX + x * Z - ax * s), Math.round(OY + y * Z - ay * s), Math.round(c.width * s), Math.round(c.height * s)); }
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(sx(x), sy(y), Math.max(1, Math.round(w * Z)), Math.max(1, Math.round(h * Z))); };
  function water() {
    const t = clock, far = Z < 1; g.fillStyle = season === 'winter' ? '#dcecf4' : '#bfe6ea';
    for (let i = 0; i < spots.length; i++) { const s = spots[i]; if (!inV(s[0], s[1], 8)) continue; const p = ((t * .45 + s[2]) % 3.2) / 3.2; if (p > .5) continue; const a = Math.sin(p * 2 * Math.PI); g.globalAlpha = a * (s[3] ? .95 : .6); if (s[3]) g.fillRect(sx(s[0] - 1 + p * 4), sy(s[1] + p * 3), Math.max(1, 2 * Z), Math.max(1, Z)); else { const w = Math.round((3 + a * 4) * Z); g.fillRect(sx(s[0] + p * 6), sy(s[1]), w, Math.max(1, Z)); if (!far) g.fillRect(sx(s[0] + p * 6 + 3), sy(s[1] + 2), w >> 1, Math.max(1, Z)); } }
    g.fillStyle = '#f4fbfa'; for (let i = 0; i < foams.length; i++) { if (far && i & 1) continue; const f = foams[i], X = f[0] * 16 + 8, Y = f[1] * 16 + 8; if (!inV(X, Y, 16)) continue; const p = ((t * .28 + f[4]) % 1), d = 9 - p * 11, b = hs(f[0], f[1], 7) * 8 - 4; g.globalAlpha = Math.sin(p * Math.PI) * .75; const x = X - f[2] * d, y = Y - f[3] * d; if (f[2]) { g.fillRect(sx(x), sy(y + b), Math.max(1, Z), Math.round(5 * Z)); g.fillRect(sx(x - f[2]), sy(y + b + 5), Math.max(1, Z), Math.round(3 * Z)); } else { g.fillRect(sx(x + b), sy(y), Math.round(6 * Z), Math.max(1, Z)); g.fillRect(sx(x + b + 6), sy(y - f[3]), Math.round(3 * Z), Math.max(1, Z)); } }
    if (season !== 'winter') for (const f of falls) { const X = f[0] * 16 + 8, Y = f[1] * 16 + 8; if (!inV(X, Y, 20)) continue; for (let i = 0; i < 5; i++) { const p = (t * 1.6 + i * .37) % 1; g.globalAlpha = .9; g.fillRect(sx(X - 3 + i * 1.6), sy(Y - 6 + p * 13), Math.max(1, Z), Math.round(3 * Z)); } g.globalAlpha = .55; for (let i = 0; i < 4; i++) { const p = (t * .7 + i * .25) % 1; g.fillRect(sx(X - 6 + i * 4 + Math.sin(t + i) * 2), sy(Y + 8 - p * 6), Math.max(1, 2 * Z), Math.max(1, 2 * Z)); } }
    g.globalAlpha = 1;
  }
  function land() {
    const far = cl((1.3 - Z) / .8, 0, 1); g.imageSmoothingEnabled = true; g.globalAlpha = .07 + far * .3; g.drawImage(tint, sx(0), sy(0), Math.round(MW * Z), Math.round(MH * Z)); g.imageSmoothingEnabled = Z < 1; g.globalAlpha = Z > 2 ? .8 : .95; g.drawImage(bord, sx(0), sy(0), Math.round(MW * Z), Math.round(MH * Z)); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    if (sel >= 0 && segs[sel]) { const k = Math.max(2, Math.round(1.5 * dpr)), p = Math.floor(clock * 9), hi = col((nat(sel) || {}).color).light; let n = 0; for (const s of segs[sel]) { n++; if (!inV(s[0], s[1], 16)) continue; const x0 = OX + s[0] * Z, y0 = OY + s[1] * Z, x1 = OX + s[2] * Z, y1 = OY + s[3] * Z, m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / k)); for (let i = 0; i < m; i++) { const X = x0 + (x1 - x0) * i / m | 0, Y = y0 + (y1 - y0) * i / m | 0; g.fillStyle = ((X + Y) / k / 2 - p & 3) < 2 ? '#fffbe6' : hi; g.fillRect(X, Y, k, k); } } }
  }
  function disasters(dt, back) {
    for (const d of S.disasters || []) { const X = d.x * 16 + 8, Y = d.y * 16 + 8, r = d.r || 4, R = r * 16, k = d.kind; if (!inV(X, Y, R + 60)) continue;
      if (back) { let s = disSeen.get(d.id); if (!s) { s = { t: 0 }; disSeen.set(d.id, s); if (k === 'meteor') fx.push({ k: 'meteor', x: X, y: Y, t: 0, life: 1.1 }); } s.t += dt; if (k === 'quake' && s.t < 1.4) shake = Math.max(shake, gap ? 2 : 4 * (1.4 - s.t));
        const b = { plague: ['#6d8a3a', .4], famine: ['#c9a25a', .55], flood: ['#4f94b8', .92], quake: ['#5a4632', .25], volcano: ['#4a424c', .4], meteor: ['#3a2a26', .5], smog: ['#8a8478', .5], fire: ['#3a2a22', .5] }[k]; if (b) { const c = blob(k, Math.round(k === 'meteor' ? Math.min(r, 4) : r), b[0], b[1], k === 'smog' || k === 'volcano' ? null : d); g.globalAlpha = Math.min(1, s.t) * (k === 'flood' ? .75 : .34); g.drawImage(c, sx(X - R), sy(Y - R), Math.round(R * 2 * Z), Math.round(R * 2 * Z)); g.globalAlpha = 1; }
        const q = (n, f) => { if (RND() < dt * n) f(X + rr(-R, R) * .75, Y + rr(-R, R) * .6); };
        if (k === 'fire') { q(26, (x, y) => part(x, y, rr(-2, 3), rr(-14, -7), rr(.4, .9), pick(['#ffd94a', '#f08030', '#e0503a']), 3)); q(12, (x, y) => part(x, y - 5, rr(2, 7), rr(-15, -8), rr(1.4, 2.6), pick(['#3a3440', '#5a5460', '#77717c']), 4)); }
        else if (k === 'plague') q(5, (x, y) => part(x, y, rr(-3, 3), rr(-4, -1), 2.2, pick(['#8fae4e', '#b49ac8', '#6d7a3a']), 2)); else if (k === 'famine') q(6, (x, y) => part(x, y, rr(6, 14), rr(-2, 1), 1.6, '#dcc08a', 2)); else if (k === 'flood') q(14, (x, y) => part(x, y, rr(4, 9), 0, 1, '#e6f6f8', 2)); else if (k === 'quake' && s.t < 6) q(14, (x, y) => part(x, y, rr(-5, 5), rr(-8, -3), 1, '#cbb894', 3)); else if (k === 'smog') q(8, (x, y) => part(x, y, rr(3, 7), rr(-2, 0), 3, '#a09a8c', 5));
        else if (k === 'volcano') { if (RND() < dt * 24) part(X + rr(-4, 4), Y - 14, rr(2, 12), rr(-26, -14), rr(2, 4), pick(['#3a3440', '#57505a', '#77717c']), 5); if (RND() < dt * 16) part(X, Y - 14, rr(-22, 22), rr(-42, -18), 1.4, pick(['#ffd94a', '#f08030', '#e0503a']), 2, 44); q(6, (x, y) => part(x, y - 20, 2, 7, 2.5, '#8a848c', 1)); }
        else if (k === 'meteor' && s.t > 1) q(5, () => part(X + rr(-8, 8), Y, rr(1, 5), rr(-12, -6), 2, pick(['#4a424c', '#77717c', '#e0503a']), 3)); }
    }
  }
  const vdraw = (v, list) => { // 탈것
    if (v.k === 'train') { const ex = v.era > 5, a = ART().vehicle ? ART().vehicle(ex ? 'express' : v.era > 4 ? 'train' : 'steam', v.col) : null, wd = ex ? [[44, 22], [22, 22], [0, 22]] : [[36, 28], [18, 20], [0, 19]]; for (let i = 0; i < 3; i++) { const s = v.s - i * (ex ? 1.3 : 1.22); if (s < 0 || s > v.p.length - 1) continue; const p = spot(v.p, s); if (!inV(p[0], p[1], 24)) continue; const ho = Math.abs(p[2]) >= Math.abs(p[3]) * .8; if (ho && a) { const c = crop(a.width + 'tr' + ex + v.era + i + v.col, a, wd[i][0], wd[i][1]); list.push([p[1] + 3, c, p[0], p[1] + 4, wd[i][1] / 2, a.height, .8, p[2] < 0]); } else list.push([p[1] + 5, SP.v[i ? ex ? 'ex' : 'coach' : ex ? 'ex' : 'loco'], p[0], p[1] + 6, 4, 11, 1.25, false, p[3] < 0 && !i]); if (!i && v.era < 6 && RND() < .22 && !still) part(p[0] + (p[2] > 0 ? 5 : -5), p[1] - 14, rr(-2, 2), rr(-10, -5), 1.4, pick(['#f0ece4', '#c8c2c0', '#8f8a90']), 3); } return; }
    if (v.s < 0 || v.s > v.p.length - 1) return; const p = spot(v.p, v.s); if (!inV(p[0], p[1], 20)) return; v.at = p; const ho = Math.abs(p[2]) >= Math.abs(p[3]) * .7, side = v.p[0][0] + v.p[0][1] & 1 ? 1 : -1; if (ho && ART().vehicle) { const a = ART().vehicle(v.k === 'bus' ? 'truck' : v.k, v.col), f = a.frames ? a.frames[(clock * 5 + v.ph | 0) & 1] : a; list.push([p[1] + side, f, p[0], p[1] + 3 + side, f.width / 2, f.height, v.era > 4 ? .62 : .7, p[2] < 0]); } else list.push([p[1] + 2, SP.v[v.era < 3 ? 'cart' : v.era < 5 ? 'carriage' : v.k === 'bus' || v.k === 'truck' ? 'bus' : 'car'], p[0] + side, p[1] + 4, 3, 8, 1.2, false]);
    if (v.era < 5 && RND() < .04 && !still) part(p[0], p[1] + 3, rr(-3, 3), -3, .6, '#c8b48a', 1);
  };
  let still = false;
  function things(dt) {
    const L = [], fr = clock * 4 | 0, A = ART(), ms = Z < 1 ? Math.min(1.35, .7 / Z) : 1, winter = season === 'winter';
    if (A.animal) for (const v of herds.values()) for (const a of v.a) { if (!inV(a.x, a.y, 12)) continue; if (v.kind === 'fish') { if (a.go) { const c = A.animal('fish')[1], u = 1 - a.w / .8; L.push([a.y, c, a.x + u * 8, a.y - Math.sin(u * Math.PI) * 7, 8, 5, ms, false]); } continue; } if (v.kind === 'bird') { birds.push([a.x, a.y, a.f, a.p]); continue; } const c = A.animal(v.kind); L.push([a.y, c[a.go ? (clock * (a.run ? 9 : 5) + a.p | 0) & 1 : 0], a.x, a.y, 8, c[0].height - 1, ms * .85, a.f, 0, !a.go && Math.sin(clock * .7 + a.p) > .5 ? 1 : 0]); }
    for (const q of stock) if (inV(q.x, q.y, 10)) { const c = SP[q.k][q.vx ? fr & 1 : Math.sin(clock * .5 + q.hx) > 0 ? 1 : 0]; L.push([q.y, c, q.x, q.y, 5, 6, .95, q.f]); }
    if (Z >= 1.4 && A.walker) for (const w of walkers) { const p = spot(w.p, w.s), x = p[0] + w.off * .6, y = p[1] + 2 + w.off * .3; if (!inV(x, y, 8)) continue; const h = cityV.get(w.c), hc = h && h.pic && h.at; if (hc && Math.abs(x - hc[0]) < h.pic.width * .42 && y > hc[1] - h.pic.ay && y < hc[1] + h.pic.height - h.pic.ay) continue; const c = A.walker(w.era, w.col, w.i); if (w.st === 1 && w.job !== 'walk') { const b = Math.floor(clock * 2.4 + w.ph) & 1; L.push([y, c[0], x, y, 4, 9, 1, w.i & 1]); L.push([y + .1, null, x, y, w.job, b, w.i & 1 ? -1 : 1]); } else { L.push([y, c[w.st === 1 ? 0 : (clock * 6 + w.ph | 0) & 1], x, y, 4, 9, 1, p[2] < 0]); if (w.st === 2 && w.job !== 'walk') L.push([y + .1, null, x, y, 'carry' + w.job, 0, 1]); } }
    for (const v of veh) vdraw(v, L);
    for (const s of ships) { const p = spot(s.p, s.s); if (!inV(p[0], p[1], 30)) continue; const bob = Math.sin(clock * 1.7 + s.ph) * .8, f = (clock * 2 + s.ph | 0) & 1; if (Math.abs(p[2]) > .4) s.f = p[2] < 0; if (s.k === 'fish') { const c = s.era ? SP[s.era > 4 ? 'trawler' : 'boat'][f] : A.ship ? A.ship(0, s.col)[f] : SP.boat[f]; L.push([p[1], c, p[0], p[1] + bob, c.width / 2, c.height, s.era ? 1.1 * ms : .55 * ms, s.f]); if (s.st === 1 && Z >= 1) { g.globalAlpha = .5; const r = (clock * 5 + s.ph) % 9; rect(p[0] - r, p[1] + 1 + r * .3, r * 2, 1, '#dff3f4'); g.globalAlpha = 1; } } else if (A.ship) { const c = A.ship(s.era, s.col)[f]; L.push([p[1], c, p[0], p[1] + bob, 20, 33, (s.k === 'voy' ? .95 : .7) * ms, s.f]); } }
    const cs = []; for (const c of S.cities) { const X = CX(c), Y = CY(c); if (!inV(X, Y, 60)) continue; const v = cityPic(c); v.at = [X, Y]; cs.push([c, v]); let k = Z < 1 ? Math.min(1.2, .6 / Z) : 1; if (v.grow < 1.4) { v.grow += dt; const u = v.grow; k *= u < .25 ? .92 + u * .7 : 1 + Math.max(0, .1 - (u - .25) * .15); if (RND() < dt * 26) part(X + rr(-18, 18), Y + rr(-12, 8), rr(-6, 6), rr(-8, -3), .8, pick(['#e8dcc0', '#cbb894']), 3); } v.k = k; L.push([Y + 2, v.pic, X, Y, v.pic.ax, v.pic.ay, k, false]);
      if (c.ruined || c.pop <= 0) continue; const e = cityEra(c); v.sm -= dt; if (v.sm < 0 && dt) { v.sm = c.level ? rr(.3, .9) / (1 + (e > 3 && e < 6 ? c.level * .5 : 0)) : .35; const w = v.pic.width * .33; if (e < 4 || e === 6) part(X + (c.level ? rr(-w, w) : 0), Y - (c.level ? rr(4, v.pic.height * .35) : 5), rr(1, 4), rr(-9, -5), rr(1.4, 2.4), pick(winter ? ['#f8f8fa', '#d4d8e0'] : ['#e8e4da', '#c4beb8']), 2); else part(X + rr(-w, w), Y - v.pic.height * .35, rr(3, 8), rr(-12, -7), rr(1.8, 3.2), pick(['#5a5460', '#78727c', '#97919a']), 3); }
      if (Z >= 1 && !c.level) L.push([Y + 6, SP.fire[(clock * 7 | 0) % 3], X, Y + 7, 3, 6, .8, false]); if (Z >= 2 && c.level > 0 && c.level < 5 && !winter && e < 6) { const s = c.id & 1 ? 1 : -1, y = Y + v.pic.height - v.pic.ay + 3, x = X + s * v.pic.width * .42; if (at(x >> 4, y >> 4) > 1 && !(river && river[(y >> 4) * W + (x >> 4)])) L.push([y, SP.laundry[(clock * 1.6 + c.id | 0) & 1], x, y, 6, 7, .9, false]); } }
    if (A.mark) for (const m of S.marks || []) { const X = m.x * 16 + 8, Y = m.y * 16 + 8; if (Z >= .9 && inV(X, Y, 14)) { const c = A.mark(m.kind); if (c) L.push([Y - 1, c, X, Y + 5, c.ax != null ? c.ax : c.width / 2, c.ay != null ? c.ay : c.height, .8, false]); } }
    for (const a of S.armies || []) { const v = armyV.get(a.id); if (!v || !inV(v.x, v.y, 50)) continue; const n = nat(a.nation) || {}, sea = isSea(at(v.x >> 4, v.y >> 4)); if (sea) { if (A.ship) { const c = A.ship(n.era | 0, ci(n.color))[(clock * 3 | 0) & 1]; for (let i = 0; i < (a.troops > 1500 ? 3 : 2); i++) L.push([v.y + i * 3, c, v.x - (v.f ? -1 : 1) * i * 20, v.y + (i & 1 ? 9 : 0) + Math.sin(clock * 2 + i), 20, 33, .8 * ms, v.f]); } continue; } if (!A.army) continue; const c = A.army(n.era | 0, ci(n.color), Math.max(41, a.troops))[v.mv ? (clock * 5 | 0) & 1 : (clock * 2 | 0) & 1], k = cl(Math.ceil(Math.log2(1 + (a.troops || 0) / 60)), 1, 7), T0 = Z < 1 ? 1.9 * ms : 1.05; for (let i = 0; i < k; i++) { let x = v.x, y = v.y; if (v.path && i) { const p = spot(v.path, Math.max(0, v.s - (i >> 1) * .8)); x = p[0] + (i & 1 ? 7 : -7); y = p[1] + (i & 1 ? 5 : -3); } L.push([y + 6 + (i ? 0 : .5), c, x, y + 7, 8, 16, T0, v.f]); } }
    L.sort((a, b) => a[0] - b[0]);
    for (const q of L) { if (q[1]) { if (q[8]) { const c = q[1]; g.save(); g.translate(sx(q[2]), sy(q[3] - 6)); g.scale(1, -1); g.drawImage(c, -Math.round(c.width * Z * q[6] / 2), -Math.round(c.height * Z * q[6] / 2), Math.round(c.width * Z * q[6]), Math.round(c.height * Z * q[6])); g.restore(); } else spr(q[1], q[2], q[3] + (q[9] || 0), q[4], q[5], q[6], q[7]); } else tool(q[2], q[3], q[4], q[5], q[6]); }
    return cs;
  }
  function tool(x, y, job, b, d) { const S1 = (a, c, w, h, k) => rect(d > 0 ? x + a : x - a - w, y + c, w, h, k);
    if (job === 'farm') { if (b) { S1(1, -10, 1, 5, '#7d5228'); S1(2, -11, 3, 1, '#868e96'); } else { S1(2, -4, 4, 1, '#7d5228'); S1(6, -4, 1, 3, '#868e96'); S1(6, 0, 2, 1, '#a9753f'); } } else if (job === 'chop') { if (b) { S1(1, -9, 1, 4, '#7d5228'); S1(1, -10, 3, 2, '#a7a196'); } else { S1(2, -5, 4, 1, '#7d5228'); S1(5, -6, 2, 3, '#a7a196'); S1(8, -7, 1, 1, '#e8d8a0'); } } else if (job === 'water') { S1(2, -6, 5, 1, '#7d5228'); S1(7, -5, 1, b ? 6 : 5, '#efe3c4'); if (b) S1(6, 1, 3, 1, '#dff3f4'); } else if (job === 'hunt') { S1(b ? 2 : 1, -6, 7, 1, '#7d5228'); S1(b ? 9 : 8, -6, 1, 1, '#d8d4c8'); } else if (job === 'carryfarm') rect(x - 2, y - 11, 4, 2, '#e0b84a'); else if (job === 'carrychop') rect(x - 4, y - 10, 8, 2, '#8a5c30'); else if (job === 'carryhunt') rect(x - 3, y - 11, 6, 2, '#b9783f'); else if (job === 'carrywater') { rect(x + 2, y - 5, 2, 3, '#a9753f'); } }
  function effects(dt) {
    parts = parts.filter(p => { p.t += dt; if (p.t > p.life) return false; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!inV(p.x, p.y, 10)) return true; const u = p.t / p.life, s = Math.max(1, Math.round(p.s * (p.g ? 1 : .7 + u * .7) * Math.max(Z, .8))); g.globalAlpha = p.g ? 1 : u < .15 ? u * 5 : (1 - u) * .85; g.fillStyle = p.c; g.fillRect(sx(p.x) - (s >> 1), sy(p.y) - (s >> 1), s, s); return true; }); g.globalAlpha = 1;
    fx = fx.filter(f => { f.t += dt; const u = f.t / f.life; if (u >= 1) { if (f.k === 'shell') for (let i = 0; i < 5; i++) part(f.x + f.dx, f.y + f.dy, rr(-14, 14), rr(-16, -3), .5, pick(['#ffd94a', '#f08030', '#5a5460']), 2, 20); if (f.k === 'meteor') { shake = 5; for (let i = 0; i < 40; i++) part(f.x, f.y, rr(-40, 40), rr(-50, -6), rr(.6, 1.6), pick(['#ffd94a', '#f08030', '#8a7a6a', '#4a424c']), 3, 50); } return false; }
      if (f.k === 'meteor') { const d = (1 - u) * 260; for (let i = 0; i < 9; i++) { const e = d + i * 7; rect(f.x + e * .7 - 3 + i * .3, f.y - e - 3, 7 - i * .6, 7 - i * .6, i < 2 ? '#fff4c0' : i < 5 ? '#f08030' : '#a04030'); } }
      else if (f.k === 'clash') { if (RND() < dt * 30) part(f.x + rr(-14, 14), f.y + rr(-8, 6), rr(-8, 8), rr(-10, -2), .7, pick(['#d8c39a', '#fff4c0', '#e0503a', '#8a848c']), 2); }
      else { const X = f.x + f.dx * u, Y = f.y + f.dy * u - Math.sin(u * Math.PI) * 18; rect(X, Y, f.k === 'arrow' ? 3 : 2, f.k === 'arrow' ? 1 : 2, f.k === 'arrow' ? '#4e3118' : '#201c28'); } return true; });
    // 나비
    if (Z >= 2 && (season === 'spring' || season === 'summer') && night < .3) for (let i = 0; i < 9; i++) { const cx = Math.floor(vis.x0 / 120) + i % 3, cy = Math.floor(vis.y0 / 120) + (i / 3 | 0), X = cx * 120 + hs(cx, cy, 70) * 110 + Math.sin(clock * .9 + i) * 14, Y = cy * 120 + hs(cx, cy, 71) * 110 + Math.sin(clock * 1.7 + i * 2) * 7; if (at(X >> 4, Y >> 4) === T.GRASS) spr(SP[i & 1 ? 'butterfly' : 'butterfly2'][(clock * 9 + i | 0) & 1], X, Y - 8, 1, 1, 1, false); }
  }
  function sky(dt) {
    const A = ART(); g.imageSmoothingEnabled = false; for (const c of clouds) { c.x += c.v * dt * (gap ? 14 : 1); if (c.x > MW + 260) { c.x = -420; c.y = rr(-60, MH); } if (!inV(c.x + 126, c.y + 66, 140)) continue; g.globalAlpha = winterK(.13); g.drawImage(c.c, sx(c.x), sy(c.y), Math.round(252 * Z), Math.round(132 * Z)); } g.globalAlpha = 1;
    if (A.animal) { const f = A.animal('bird'), k = Z < 1 ? .8 / Z : .9; for (const b of birds) { g.globalAlpha = .22; rect(b[0] - 5, b[1] + 20, 10, 2, '#101c3c'); g.globalAlpha = 1; spr(f[(clock * 3.2 + b[3] * 3 | 0) & 1], b[0], b[1], 10, 7, k, b[2]); } } birds.length = 0;
    for (const p of planes) { if (!inV(p.x, p.y, 60) || !A.vehicle) continue; const c = A.vehicle(p.k, 0), f = c.frames ? c.frames[(clock * 12 | 0) & 1] : c, k = (Z < 1 ? .8 / Z : .9), h = Math.min(1, p.t / 2, p.d / 90) * 26; g.globalAlpha = .25; rect(p.x - 9, p.y + 2, 18, 3, '#101c3c'); g.globalAlpha = 1; spr(f, p.x, p.y - h, c.width / 2, c.height / 2, k, p.tx < p.x); if (p.k === 'plane' && h > 20 && RND() < .3 && dt) part(p.x + (p.tx < p.x ? 16 : -16), p.y - h, 0, 0, 1.6, '#ffffff', 2); }
  } const winterK = v => v * (1 - night * .6);
  function weather() { // 화면 앞 눈·꽃잎·낙엽·비
    const n = Math.min(46, vw * vh / 16000 | 0), t = clock * (gap ? 3 : 1), k = Math.max(2, Math.round(1.4 * dpr)); const rain = season === 'summer' && !gap && Math.sin((S.year + (S.seed % 50)) * 7.3) > .72; if (season === 'summer' && !rain) return; g.globalAlpha = season === 'winter' ? .85 : rain ? .4 : .8;
    for (let i = 0; i < (season === 'winter' || rain ? n : n / 4); i++) { const a = hs(i, 5), b = hs(i, 6), c = hs(i, 7); let x, y; if (rain) { y = (b * vh + t * (900 + c * 300)) % vh; x = ((a * vw - t * 160) % vw + vw) % vw; g.fillStyle = '#d5ecf6'; g.fillRect(x | 0, y | 0, Math.max(1, dpr | 0), 9 * dpr); continue; } y = (b * vh + t * (22 + c * 26) * dpr) % vh; x = ((a * vw + Math.sin(t * (.6 + c) + i) * 22 * dpr + t * 9) % vw + vw) % vw; g.fillStyle = season === 'winter' ? '#ffffff' : season === 'spring' ? c < .5 ? '#f9c6d8' : '#fff0f4' : c < .5 ? '#d97c32' : '#e0b040'; g.fillRect(x | 0, y | 0, season === 'winter' && c < .5 ? k >> 1 || 1 : k, k); } g.globalAlpha = 1;
  }
  function dark(cs) {
    if (dusk > .02) { g.globalAlpha = dusk * .2; g.fillStyle = '#f0803c'; g.fillRect(0, 0, vw, vh); g.globalAlpha = 1; } if (night < .02) return; const a = night * (gap ? .3 : .52); g.fillStyle = `rgba(14,20,62,${a})`; g.fillRect(0, 0, vw, vh); const G = glow(); g.globalCompositeOperation = 'lighter';
    for (const [c, v] of cs) { if (c.ruined || c.pop <= 0) continue; const e = cityEra(c), r = v.pic.width * v.k * (e > 4 ? .8 : e > 3 ? .72 : .62) + 7; g.globalAlpha = Math.min(1, night * (e > 4 ? 1 : .75) * (Z < 1 ? 1.4 : 1)) * (c.level ? 1 : .85 + Math.sin(clock * 9) * .15); g.drawImage(G, sx(CX(c) - r), sy(CY(c) - r * .8 - 4), Math.round(r * 2 * Z), Math.round(r * 1.7 * Z)); }
    for (const d of S.disasters || []) if (d.kind === 'fire' || d.kind === 'volcano') { const r = Math.min(70, (d.r || 4) * 10); g.globalAlpha = night; g.drawImage(G, sx(d.x * 16 + 8 - r), sy(d.y * 16 - r), Math.round(r * 2 * Z), Math.round(r * 2 * Z)); }
    if (Z >= .9) for (const v of veh) if (v.era >= 5 && v.k !== 'train' && v.at && inV(v.at[0], v.at[1], 9)) { g.globalAlpha = night * .7; g.drawImage(G, sx(v.at[0] + (v.at[2] > 0 ? 2 : -14)), sy(v.at[1] - 7), Math.round(12 * Z), Math.round(12 * Z)); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, night * 1.3);
    for (const [c, v] of cs) { if (c.ruined || !c.level || c.pop <= 0) continue; const e = cityEra(c), l = wins(v.pic), m = l.length * [.12, .16, .2, .3, .55, .8, 1][e], s = Math.max(1, Math.round(Z * v.k)); for (let i = 0; i < m; i++) { const q = l[i]; if (Math.sin(clock * .3 + q[2] * 40) < -.75) continue; g.fillStyle = e > 5 && q[2] < .3 ? '#bfe8ff' : q[2] < .6 ? '#ffd873' : '#ffb84a'; g.fillRect(Math.round(OX + (CX(c) + (q[0] - v.pic.ax) * v.k) * Z), Math.round(OY + (CY(c) + (q[1] - v.pic.ay) * v.k) * Z), s, e > 4 ? s : s); } } g.globalAlpha = 1;
  }
  let sights = [], sightT = new Map();
  function drawSights() { // S.sights: 통통 튀는 작은 말풍선. 멀리서는 작게, 많으면 새것 6개만
    sights = []; const l = (S.sights || []).filter(q => q.until == null || q.until >= S.year).slice(-6), live = new Set(l.map(q => q.id)); for (const k of sightT.keys()) if (!live.has(k)) sightT.delete(k);
    for (const q of l) { let t = sightT.get(q.id); if (t == null) { t = clock; sightT.set(q.id, t); } const X = q.x * 16 + 8, Y = q.y * 16 + 8; if (!inV(X, Y, 10)) continue; const a = clock - t, k = Math.max(1, Math.round((Z < 1 ? 1.5 : 2) * dpr / 1.3)), u = (clock * .8 + (q.id % 7) * .31) % 2.2, hop = u < .5 ? Math.sin(u / .5 * Math.PI) * 5 : u < .8 ? Math.sin((u - .5) / .3 * Math.PI) * 2 : 0, c = SP.sight[u < .5 ? 1 : 0], x = sx(X), y = sy(Y) - Math.round((9 * Math.min(Z, 2)) + hop * k + (a < .4 ? (1 - a / .4) * 14 * k : 0));
      g.globalAlpha = .3; g.fillStyle = '#101c3c'; g.fillRect(x - 3 * k, sy(Y) + k, 6 * k, 2 * k); g.globalAlpha = 1; g.drawImage(c, x - (c.width * k >> 1), y - c.height * k, c.width * k, c.height * k); sights.push([q, x, y - c.height * k / 2]); }
  }
  function labels() {
    const box = [], css = Z / dpr; const place = (c, X, Y, tries) => { for (const [dx, dy] of tries) { const x = Math.round(cl(X + dx - c.width / 2, 2, vw - c.width - 2)), y = Math.round(Y + dy - c.height / 2); if (y < 0 || y + c.height > vh) continue; if (box.some(b => x < b[2] + 4 && y < b[3] + 2 && x + c.width > b[0] - 4 && y + c.height > b[1] - 2)) continue; box.push([x, y, x + c.width, y + c.height]); g.drawImage(c, x, y); return true; } return false; };
    if (css < 1.1) for (const w of wars) { if (!inV(w[0], w[1], 0)) continue; const k = Math.max(2, Math.round(1.6 * dpr)), X = sx(w[0]), Y = sy(w[1]) + Math.round(Math.sin(clock * 5) * k * .7), c = SP.swords, s = c.width * k; g.fillStyle = 'rgba(60,14,24,.72)'; g.fillRect(X - s / 2 - k * 2 | 0, Y - s / 2 - k | 0, s + k * 4, s + k * 2); g.fillRect(X - s / 2 - k | 0, Y - s / 2 - k * 2 | 0, s + k * 2, s + k * 4); g.drawImage(c, X - s / 2 | 0, Y - s / 2 | 0, s, s); box.push([X - s / 2 - k * 2, Y - s / 2 - k * 2, X + s / 2 + k * 2, Y + s / 2 + k * 2]); }
    const mine = S.player; if (css < .85) { const l = S.nations.filter(n => n.alive && cent[n.id]).sort((a, b) => (b.id === sel) - (a.id === sel) || (b.id === mine) - (a.id === mine) || cent[b.id][2] - cent[a.id][2]); for (const n of l) { const p = cent[n.id], px = Math.round((n.id === sel || n.id === mine || p[2] > 900 ? 21 : p[2] > 250 ? 18 : 15) * dpr), c = text(n.name, px, n.id === mine ? '#fff2b0' : '#ffffff', col(n.color).dark), d = px * 1.6; if (inV(p[0], p[1], 40)) place(c, sx(p[0]), sy(p[1]), [[0, 0], [0, d], [0, -d], [d * 1.6, 0], [-d * 1.6, 0], [0, d * 2], [0, -d * 2]]); } }
    if (css >= .7) { const l = S.cities.filter(c => inV(CX(c), CY(c), 10) && (css > 1.4 || c.level > 1 || c.capital || S.cities.length < 14) && !(c.ruined && css < 1.4)).sort((a, b) => !!b.capital - !!a.capital || b.level - a.level || a.id - b.id); for (const c of l) { const v = cityV.get(c.id), n = nat(c.nation), t = text(c.name, Math.round((c.capital ? 14 : 13) * dpr), c.ruined ? '#c4beb8' : c.capital ? '#ffe9a0' : '#fff', '', c.ruined || !n ? '#6a6470' : col(n.color).main), dy = v && v.pic ? (v.pic.height - v.pic.ay) * Z + t.height * .75 : 20 * dpr; place(t, sx(CX(c)), sy(CY(c)), [[0, dy], [0, -(v && v.pic ? v.pic.ay * Z : 20) - t.height * .7]]); } }
  }

  // ───────── 카메라·손가락 ─────────
  const minZ = () => Math.max(.3, Math.min(vw / MW, vh / MH) * .96), maxZ = () => Math.round(3 * dpr), snap = z => z < .8 ? z : Math.max(1, Math.round(z));
  function clampCam() { const z = cam.z, mx = Math.max(0, MW / 2 - vw / 2 / z + 90), my = Math.max(0, MH / 2 - vh / 2 / z + 90); cam.x = cl(cam.x, MW / 2 - mx, MW / 2 + mx); cam.y = cl(cam.y, MH / 2 - my, MH / 2 + my); }
  function zoomAt(z, px, py) { z = cl(z, minZ(), maxZ()); const wx = cam.x + (px - vw / 2) / cam.z, wy = cam.y + (py - vh / 2) / cam.z; cam.z = z; cam.x = wx - (px - vw / 2) / z; cam.y = wy - (py - vh / 2) / z; clampCam(); }
  function moveCam(dt) {
    if (zAim) { const k = 1 - Math.exp(-dt * 13); let z = cam.z * Math.pow(zAim.z / cam.z, k); if (Math.abs(z / zAim.z - 1) < .004) { z = zAim.z; zoomAt(z, zAim.x, zAim.y); zAim = null; } else zoomAt(z, zAim.x, zAim.y); }
    if (aim) { const k = 1 - Math.exp(-dt * 5.5); cam.x += (aim.x - cam.x) * k; cam.y += (aim.y - cam.y) * k; if (aim.z) { cam.z *= Math.pow(aim.z / cam.z, k); } if (Math.hypot(aim.x - cam.x, aim.y - cam.y) * cam.z < .6 && (!aim.z || Math.abs(cam.z / aim.z - 1) < .005)) { cam.x = aim.x; cam.y = aim.y; if (aim.z) cam.z = aim.z; aim = null; } }
    if (vel) { cam.x -= vel.x * dt / cam.z; cam.y -= vel.y * dt / cam.z; const k = Math.exp(-dt * 4.2); vel.x *= k; vel.y *= k; if (Math.hypot(vel.x, vel.y) < 14) vel = null; } clampCam();
  }
  function tapAt(px, py) {
    const x = (px - vw / 2) / cam.z + cam.x, y = (py - vh / 2) / cam.z + cam.y, R = 22 * dpr / cam.z; const o = { x: Math.floor(x / 16), y: Math.floor(y / 16), city: null, army: null, mark: null, nation: null, sight: null }; const best = (l, f, r) => { let b = null, d = r; for (const q of l) { const p = f(q), e = p ? Math.hypot(p[0] - x, p[1] - y) : 1e9; if (e < d) d = e, b = q; } return b; };
    { let d = 24 * dpr; for (const q of sights) { const e = Math.hypot(q[1] - px, q[2] - py); if (e < d) d = e, o.sight = q[0]; } } if (o.sight) { o.x = o.sight.x; o.y = o.sight.y; const m = own[o.y * W + o.x]; o.nation = nat(m) || null; for (const f of taps) try { f(o); } catch (e) { console.error('지도 누름', e); } return; }
    o.army = best(S.armies || [], a => { const v = armyV.get(a.id); return v && [v.x, v.y]; }, R); o.city = o.army ? null : best(S.cities, c => c.ruined && Z < 1 ? null : [CX(c), CY(c)], Math.max(R, 16)); if (!o.army && !o.city && Z >= .9) o.mark = best(S.marks || [], m => [m.x * 16 + 8, m.y * 16 + 4], R * .8);
    const n = o.army ? o.army.nation : o.city ? o.city.nation : o.x >= 0 && o.y >= 0 && o.x < W && o.y < H ? own[o.y * W + o.x] : -1; o.nation = nat(n) || null; for (const f of taps) try { f(o); } catch (e) { console.error('지도 누름', e); }
  }
  function hands() {
    const P = new Map(); let moved = 0, t0 = 0, sx0 = 0, sy0 = 0, hist = [], pin = null; const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * vw / r.width, (e.clientY - r.top) * vh / r.height]; };
    cv.style.touchAction = 'none'; cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { } P.set(e.pointerId, pos(e)); aim = vel = zAim = null; if (P.size === 1) { moved = 0; t0 = e.timeStamp; [sx0, sy0] = pos(e); hist = []; } else { moved = 99; const [a, b] = [...P.values()]; pin = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cv.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const p = pos(e); if (P.size === 1) { const d = Math.hypot(p[0] - sx0, p[1] - sy0); if (moved < 8 * dpr && d < 8 * dpr) return; if (moved < 8 * dpr) { moved = 99 * dpr; o[0] = p[0]; o[1] = p[1]; } cam.x -= (p[0] - o[0]) / cam.z; cam.y -= (p[1] - o[1]) / cam.z; clampCam(); hist.push([e.timeStamp, p[0], p[1]]); if (hist.length > 8) hist.shift(); P.set(e.pointerId, p); }
      else if (P.size === 2) { const b = [...P.entries()], m0 = [(b[0][1][0] + b[1][1][0]) / 2, (b[0][1][1] + b[1][1][1]) / 2]; P.set(e.pointerId, p); const [q, r] = [...P.values()], m1 = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], d = Math.hypot(q[0] - r[0], q[1] - r[1]); cam.x -= (m1[0] - m0[0]) / cam.z; cam.y -= (m1[1] - m0[1]) / cam.z; if (pin > 0) zoomAt(cam.z * d / pin, m1[0], m1[1]); pin = d; } });
    const up = e => { if (!P.has(e.pointerId)) return; const p = P.get(e.pointerId); P.delete(e.pointerId); if (P.size === 1) { const q = [...P.values()][0]; zAim = { z: snap(cam.z), x: q[0], y: q[1] }; sx0 = q[0]; sy0 = q[1]; hist = []; return; } if (P.size) return; if (e.type === 'pointerup' && moved < 8 * dpr && e.timeStamp - t0 < 600) { if (S && ter) tapAt(p[0], p[1]); return; } while (hist.length && e.timeStamp - hist[0][0] > 110) hist.shift(); if (hist.length > 1) { const a = hist[0], b = hist[hist.length - 1], d = Math.max(12, b[0] - a[0]) / 1000, m = 3200 * dpr; vel = { x: cl((b[1] - a[1]) / d, -m, m), y: cl((b[2] - a[2]) / d, -m, m) }; } if (cam.z !== snap(cam.z)) zAim = { z: snap(cam.z), x: vw / 2, y: vh / 2 }; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    let wz = 0; cv.addEventListener('wheel', e => { e.preventDefault(); const p = pos(e); aim = null; wz += e.deltaMode ? e.deltaY * 30 : e.deltaY; if (Math.abs(wz) < 40) return; const L = [minZ(), .5, .75, 1, 2, 3, 4, 5, 6, 8, 9].filter(z => z >= minZ() - 1e-6 && z <= maxZ()), c = zAim ? zAim.z : cam.z, z = wz < 0 ? L.find(v => v > c * 1.02) : L.slice().reverse().find(v => v < c * .98); wz = 0; if (z) zAim = { z, x: p[0], y: p[1] }; }, { passive: false });
  }

  // ───────── 바깥에서 쓰는 것 ─────────
  const V = ISLE.MapView = {
    init(c) { cv = c; g = cv.getContext('2d', { alpha: false }); sprites(); mkClouds(); startWorker(); hands(); V.resize(); if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => txt.clear()); if (doc.fonts && doc.fonts.load) doc.fonts.load('16px "Do Hyeon"', '섬').then(() => txt.clear(), () => { });
      if (ISLE.on && !V.hooked) { V.hooked = true; ISLE.on('battle-done', d => { const q = d && d.req, c = q && S && S.cities.find(c => c.id === (q.city != null ? q.city : q.near)); if (c && fx.length < 40) fx.push({ k: 'clash', x: CX(c) + 10, y: CY(c) + 6, t: 0, life: 2.6 }); }); } },
    resize() { if (!cv) return; dpr = Math.min(2, root.devicePixelRatio || 1); cssW = cv.clientWidth || root.innerWidth || 390; cssH = cv.clientHeight || root.innerHeight || 700; const w = Math.round(cssW * dpr), h = Math.round(cssH * dpr), was = cam.z <= minZ() * 1.03; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } vw = w; vh = h; const r = (root.devicePixelRatio || 1) / dpr; cv.style.imageRendering = Math.abs(r - Math.round(r)) < .01 ? 'pixelated' : 'auto'; if (was || cam.z < minZ()) cam.z = minZ(); clampCam(); },
    setState(s) { if (!s) return; const same = S === s && prev; S = s; if (!same) reset(); warm(); onTick(!same); tickSeen = S.tick; },
    center(x, y, z) { aim = vel = zAim = null; cam.x = x * 16 + 8; cam.y = y * 16 + 8; if (z) cam.z = cl(snap(z * dpr), minZ(), maxZ()); else if (Math.abs(x - W / 2) < 1 && Math.abs(y - H / 2) < 1) cam.z = minZ(); else if (cam.z < 1.5) cam.z = Math.max(1, Math.round(1.5 * dpr)); clampCam(); },
    focus(x, y, z) { vel = zAim = null; aim = { x: x * 16 + 8, y: y * 16 + 8, z: z ? cl(snap(z * dpr), minZ(), maxZ()) : cam.z < 1 ? Math.max(1, Math.round(dpr)) : snap(cam.z) }; const mx = Math.max(0, MW / 2 - vw / 2 / aim.z + 90), my = Math.max(0, MH / 2 - vh / 2 / aim.z + 90); aim.x = cl(aim.x, MW / 2 - mx, MW / 2 + mx); aim.y = cl(aim.y, MH / 2 - my, MH / 2 + my); },
    onTap(f) { taps.push(f); }, select(i) { sel = i == null ? -1 : i; }, view: () => ({ x: cam.x / 16 - .5, y: cam.y / 16 - .5, z: cam.z / dpr }),
    stats: () => ({ avg: +(st.js / Math.max(1, st.n)).toFixed(2), max: +st.max.toFixed(1), n: st.n, worker: wOK, tiles: tiles.size, full: fulls, mb: +((fulls * CP * CP * 4 + tiles.size * CP * CP + MW * MH) / 1048576).toFixed(1), walkers: walkers.length, veh: veh.length, ships: ships.length, parts: parts.length, stale: wait.size, gap, season, night: +night.toFixed(2) }), clearStats() { st.js = st.n = st.max = 0; },
    debug: { day(t) { dayT = t; }, busy: () => wait.size, ready: () => open >= 1 && fade >= 1 && goal === season && !wait.size, prof: null },
    draw(dt) {
      if (!cv) return; if (ISLE.S && ISLE.S !== S) V.setState(ISLE.S); if (!S || !S.terrain) return; const t0 = performance.now(), real = Math.min(.1, last ? (t0 - last) / 1000 : .016); last = t0; dt = dt == null ? real : dt; still = !dt; made = 0;
      if (S.tick !== tickSeen) { tickSeen = S.tick; onTick(false); } else if (later.length) later.shift()(); moveCam(real); clock += dt; gap = !!(S.clock && S.clock.mode === 'gap');
      if (!goal) { goal = season = ISLE.SEASON(((S.month != null ? S.month : (S.year - Math.floor(S.year)) * 12) | 0) % 12); } if (gap) { gapT += dt; if (goal === season && fade >= 1 && gapT > gapNext) { gapNext = gapT + .85; goal = SEAS[(SEAS.indexOf(season) + 1) % 4]; } const p = gapT / 2.4 % 1; night = cl(Math.sin((p - .5) * 2 * Math.PI) * 1.6 - .2, 0, 1); dusk = cl(1 - Math.abs(p - .5) * 9, 0, 1) * .6; } else { dayT += dt; const m = S.month != null ? S.month : Math.floor((S.year - Math.floor(S.year)) * 12); goal = ISLE.SEASON((m | 0) % 12); gapNext = 0; if (open <= 0 && !tiles.has(keyOf(0, season))) season = goal; const p = dayT / 60 % 1; night = cl(Math.min((p - .66) / .08, (.96 - p) / .06), 0, 1); dusk = cl(Math.max(1 - Math.abs(p - .65) / .06, 1 - Math.abs(p - .96) / .04), 0, 1); }
      Z = cam.z; OX = Math.round(vw / 2 - cam.x * Z); OY = Math.round(vh / 2 - cam.y * Z); if (shake > .1) { OX += Math.round(rr(-1, 1) * shake * dpr); OY += Math.round(rr(-1, 1) * shake * dpr); shake *= Math.exp(-real * 5); } else shake = 0; vis.x0 = -OX / Z; vis.y0 = -OY / Z; vis.x1 = (vw - OX) / Z; vis.y1 = (vh - OY) / Z;
      if (dt) { fauna(dt); stepPeople(dt); stepTraffic(dt); stepArmies(dt); spawnT -= dt; if (spawnT < 0) { spawnT = .3; people(); traffic(); } } else if (!armyV.size && (S.armies || []).length) stepArmies(0);
      ground(real); water(); land(); disasters(dt, true); const cs = things(dt); effects(dt); sky(dt); dark(cs); weather(); labels(); drawSights();
      const d = performance.now() - t0; st.js += d; st.n++; if (d > st.max) st.max = d;
    }
  };
  let warmed = false; function warm() { if (warmed || !ART().paintMap) return; warmed = true; try { const z = new Uint8Array(W * H); ART().paintMap(mkc(16, 16).getContext('2d'), { terrain: z, river: z, road: z, ore: z, cities: [] }, 0, 0, 1, 1, 'summer'); } catch (e) { console.warn('지도 준비', e); } }
})(typeof window !== 'undefined' ? window : globalThis);
