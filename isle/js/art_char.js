// 인물 그림: 도트 유닛(32), 전투 큰 그림(128x96), 초상(96), 지도 사람. 전부 코드로 찍는 2D 도트.
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {};
  const A = ISLE.ART = ISLE.ART || {};
  // ───────── 색 ─────────
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (a, m) => [a[0] * m, a[1] * m, a[2] * m];
  // 다섯 단계 [외곽, 그림자, 본색, 밝음, 반짝] — 그림자는 차갑게, 빛은 따뜻하게
  const ramp = (c, k) => {
    const m = typeof c === 'string' ? hex(c) : c; k = k || 1;
    return [mix(mul(m, .26), [30, 20, 34], .5), mix(mul(m, .62), [52, 40, 84], .18 * k), m, mix(m, [255, 240, 200], .3 * k), mix(m, [255, 252, 232], .64 * k)];
  };
  const R3 = (l, m, d) => { const a = hex(l), b = hex(m), c = hex(d); return [mix(mul(c, .42), [18, 14, 36], .4), c, b, a, mix(a, [255, 252, 235], .5)]; };
  const M = {
    bronze: R3('#eabf68', '#b8842f', '#70491d'), iron: R3('#c3c9cf', '#868e96', '#4a5068'), steel: R3('#e2e8ee', '#a4aebc', '#5c6480'),
    wood: R3('#a9753f', '#7d5228', '#4e3118'), leather: R3('#a86f40', '#79492a', '#482a24'), fur: R3('#b98e58', '#8a6238', '#543a2e'), furD: R3('#8b7258', '#5f4a3c', '#3a2c30'),
    linen: R3('#efe3c4', '#cdb98e', '#8d7a68'), white: R3('#fbf7ea', '#dcd8d0', '#9596ac'), olive: R3('#8a8a55', '#65683c', '#3e4432'), khaki: R3('#c8b080', '#9a8255', '#5f5040'),
    gray: R3('#8f9488', '#686e68', '#40464c'), black: R3('#5a5c70', '#33344a', '#1d1c2e'), stone: R3('#c2bfb4', '#8a887f', '#56556a'), gold: R3('#ffe28a', '#dba52e', '#8a5a1c'),
    brown: R3('#96683f', '#6e4629', '#432b28'), bone: R3('#fff6da', '#e0cfa0', '#a08a70'), red: R3('#e0604a', '#a8322c', '#631c2e'), green: R3('#86b04e', '#527f38', '#2c4e38'),
    camo: R3('#a5a078', '#7b7a58', '#4c5046'), camoD: R3('#7c7a56', '#5b5c42', '#3a3e38'), tan: R3('#cdb88c', '#a48e66', '#6a5a50'), blue: R3('#82b6e0', '#4a80b8', '#2a4a7c'),
    dkgreen: R3('#5c8060', '#3a5a44', '#223634'), purple: R3('#9a6ab0', '#6a3f86', '#402458'), fire: [[120, 30, 20], [214, 70, 30], [246, 140, 40], [255, 212, 90], [255, 250, 210]]
  };
  const SKIN = [['#f6cfa4', '#dda077', '#a5604e'], ['#eebb8a', '#cc8c5e', '#8f5144'], ['#dba272', '#b4764b', '#79443c'], ['#b98253', '#8f5b38', '#5c3430'], ['#fadcc0', '#e6b092', '#b07068']].map(a => R3(...a));
  const HAIR = ['#2b2430', '#4a2f22', '#6f4326', '#9a6230', '#c39a4c', '#8a3a22', '#3a3a48'].map(c => ramp(c, 1.1));
  const nat = c => {
    if (c == null || c === -1) c = 3;
    if (typeof c === 'number') c = (ISLE.COLORS || [])[c % 8] || '#2f74c0';
    if (typeof c === 'string') return ramp(c);
    if (Array.isArray(c)) return ramp(c);
    return R3(c.light, c.main, c.dark);
  };
  const ckey = c => c == null ? 'n' : typeof c === 'object' ? (c.main || c.join()) : c;
  const hash = (a, b) => { let h = (a | 0) * 374761393 + (b | 0) * 668265263 | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 2246822519); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
  const canvas = (w, h) => { const c = typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(w, h); c.width = w; c.height = h; return c; };

  // ───────── 도트 찍는 판 ─────────
  function Pix(w, h, big) { this.w = w; this.h = h; this.big = big; this.d = new Uint8ClampedArray(w * h * 4); this.T = null; this.fx = []; this.dv = 0; }
  Pix.prototype = {
    p(q) { const t = this.T; return t ? [t[0] * q[0] + t[2] * q[1] + t[4], t[1] * q[0] + t[3] * q[1] + t[5]] : q; },
    rot(a, cx, cy, dx, dy) { const c = Math.cos(a), s = Math.sin(a); this.T = [c, s, -s, c, cx - c * cx + s * cy + (dx || 0), cy - s * cx - c * cy + (dy || 0)]; },
    set(x, y, c, a) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4, d = this.d; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a || 255; },
    has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; },
    px(x, y, c) { const q = this.p([x, y]); this.set(Math.floor(q[0]), Math.floor(q[1]), c); },
    // 덩어리 하나: 안쪽 판정 함수 + 빛 함수
    blob(x0, y0, x1, y1, inside, light, R, o) {
      o = o || {}; x0 = Math.max(-1, Math.floor(x0) - 1); y0 = Math.max(-1, Math.floor(y0) - 1); x1 = Math.min(this.w, Math.ceil(x1) + 1); y1 = Math.min(this.h, Math.ceil(y1) + 1);
      const W = x1 - x0 + 1, H = y1 - y0 + 1; if (W < 1 || H < 1) return; const m = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside(x + x0 + .5, y + y0 + .5)) m[y * W + x] = 1;
      const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x];
      const ol = o.ol === undefined ? this.big : o.ol, e = o.e || (this.big ? 2 : 1), off = (o.v || 0) + this.dv;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const X = x + x0, Y = y + y0;
        if (!at(x, y)) { if (ol && this.has(X, Y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.set(X, Y, R[0]); continue; }
        if (o.clip && !this.has(X, Y)) continue;
        let v = light(X + .5, Y + .5) + off;
        if (!o.flat) { let l = 0, s = 0; for (let i = 1; i <= e; i++) { if (!at(x - i, y) || !at(x, y - i)) l = 1; if (!at(x + i, y) || !at(x, y + i)) s = 1; } v += l * .42 - s * .62; }
        if (o.tex) v += o.tex(X, Y);
        this.set(X, Y, R[v > .95 ? 4 : v > .32 ? 3 : v > -.36 ? 2 : v > -1.5 ? 1 : 0]);
      }
    },
    poly(pts, R, o) {
      o = o || {}; let q = pts.map(a => this.p(a));
      if (o.curve) { const n = q.length, r = []; for (let i = 0; i < n; i++) { const a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n], d = q[(i + 2) % n]; for (let j = 0; j < 6; j++) { const t = j / 6, u = t * t, w = u * t; r.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * w))); } } q = r; }
      const xs = q.map(a => a[0]), ys = q.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), n = q.length, g = o.g === undefined ? .55 : o.g;
      this.blob(x0, y0, x1, y1, (x, y) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const a = q[i], b = q[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; },
        typeof o.f === 'function' ? o.f : (x, y) => g * (1 - (x - x0) / (x1 - x0 + .01) * 1.1 - (y - y0) / (y1 - y0 + .01) * .9), R, o);
    },
    cap(a, r0, b, r1, R, o) { // 팔다리: 굵기가 바뀌는 막대
      a = this.p(a); b = this.p(b); const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || .001, r = Math.max(r0, r1);
      const f = (x, y) => { const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)), ex = x - a[0] - dx * t, ey = y - a[1] - dy * t; return [ex, ey, r0 + (r1 - r0) * t]; };
      this.blob(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => { const q = f(x, y); return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2]; }, (x, y) => { const q = f(x, y); return (-q[0] * .75 - q[1] * .6) / q[2] * .75; }, R, Object.assign({ e: 1 }, o));
    },
    ell(c, rx, ry, R, o) { c = this.p(c); this.blob(c[0] - rx, c[1] - ry, c[0] + rx, c[1] + ry, (x, y) => { const a = (x - c[0]) / rx, b = (y - c[1]) / ry; return a * a + b * b <= 1; }, (x, y) => (-(x - c[0]) / rx * .75 - (y - c[1]) / ry * .75) * .95, R, Object.assign({ e: 1 }, o)); },
    line(a, b, c) { a = this.p(a); b = this.p(b); let x = Math.floor(a[0]), y = Math.floor(a[1]); const X = Math.floor(b[0]), Y = Math.floor(b[1]), dx = Math.abs(X - x), dy = -Math.abs(Y - y), sx = x < X ? 1 : -1, sy = y < Y ? 1 : -1; let e = dx + dy; for (let i = 0; i < 400; i++) { this.set(x, y, c); if (x === X && y === Y) break; const f = 2 * e; if (f >= dy) { e += dy; x += sx; } if (f <= dx) { e += dx; y += sy; } } },
    bar(a, b, w, R, o) { // 두께 있는 막대(가늘면 선)
      if (w < 1.7) return this.line(a, b, R[o && o.t != null ? o.t : 2]);
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; this.poly([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], R, Object.assign({ e: 1, g: .2 }, o));
    },
    outline() {
      const w = this.w, h = this.h, s = this.d.slice(), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[(y * w + x) * 4 + 3] ? (y * w + x) * 4 : -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) < 0) { let i = at(x, y + 1); if (i < 0) i = at(x + 1, y); if (i < 0) i = at(x - 1, y); if (i < 0) i = at(x, y - 1); if (i >= 0) this.set(x, y, mix([s[i] * .22, s[i + 1] * .2, s[i + 2] * .26], [32, 21, 28], .66)); }
    },
    out() { this.outline(); this.T = null; this.fx.forEach(f => f()); const c = canvas(this.w, this.h), x = c.getContext('2d',{willReadFrequently:true}), im = x.createImageData(this.w, this.h); im.data.set(this.d); x.putImageData(im, 0, 0); return c; }
  };

  // ───────── 사람 뼈대 ─────────
  const PU = { k: 1, leg: 8.5, tor: 7, hd: 5.6, r: 5, ws: 3.7, wh: 3, lr: 1.75, ar: 1.45, arm: 7, hand: 1.3, hipd: 1.3, foot: 2.1 };
  const PB = { k: 2.7, leg: 28, tor: 21, hd: 12, r: 9.5, ws: 10.5, wh: 7.6, lr: 5, ar: 4, arm: 21, hand: 3.1, hipd: 3.4, foot: 6 };
  const rad = d => d * Math.PI / 180;
  function ik(a, b, l, sg) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || .01, l * .999), u = [dx / (Math.hypot(dx, dy) || .01), dy / (Math.hypot(dx, dy) || .01)], h = Math.sqrt(Math.max(0, l * l / 4 - d * d / 4)); return [[a[0] + u[0] * d / 2 + u[1] * h * sg, a[1] + u[1] * d / 2 - u[0] * h * sg], [a[0] + u[0] * d, a[1] + u[1] * d]]; }

  function figure(G, P, ps, O, cx, gy) {
    const k = P.k, big = G.big, L = P.leg, st = ps.seat;
    const hip = [cx + (ps.hx || 0) * L, gy - L + (ps.dy || 0) * k + (ps.crouch || 0) * L], ln = ps.lean || 0, cl = Math.cos(ln), sl = Math.sin(ln);
    const F = { G, P, k, big, ps, O, hip, cx, gy };
    F.t = (u, v) => { const x = u * (P.wh + (P.ws - P.wh) * v) * (O.fat || 1), y = -v * P.tor; return [hip[0] + x * cl - y * sl, hip[1] + x * sl + y * cl]; };
    const sh = F.t(0, 1), hl = ln * .55 + (ps.nod || 0), ch = Math.cos(hl), shh = Math.sin(hl), hc = [sh[0] + .1 * P.r + shh * P.hd, sh[1] - ch * P.hd]; F.hc = hc;
    F.h = (u, v) => [hc[0] + (u * ch - v * shh) * P.r, hc[1] + (u * shh + v * ch) * P.r];
    const sN = F.t(-.72, .88), sF = F.t(.72, .88), hand = (s, h) => [s[0] + h[0] * P.arm, s[1] + h[1] * P.arm];
    const hN0 = hand(sN, ps.hN), [eN, hN] = ik(sN, hN0, P.arm, -1); const wa = ps.wa || 0, cw = Math.cos(wa), sw = Math.sin(wa);
    F.w = (u, v) => [hN[0] + (u * cw - v * sw) * k, hN[1] + (u * sw + v * cw) * k]; F.hN = hN;
    F.bar = (u0, v0, u1, v1, w, R, o) => G.bar(F.w(u0, v0), F.w(u1, v1), w * k, R, o); F.wp = (pts, R, o) => G.poly(pts.map(q => F.w(q[0], q[1])), R, o);
    F.hp = (pts, R, o) => G.poly(pts.map(q => F.h(q[0], q[1])), R, o); F.tp = (pts, R, o) => G.poly(pts.map(q => F.t(q[0], q[1])), R, o);
    const two = O.two != null && !ps.free, hF0 = two ? F.w(O.two, 0) : hand(sF, ps.hF || [.4, .6]), [eF, hF] = ik(sF, hF0, P.arm, -1); F.hF = hF;
    const leg = (s, f, far) => {
      const a = [hip[0] + s * P.hipd, hip[1]], b = [cx + f[0] * L, gy - P.lr * .8 - (f[1] || 0) * L], v = far ? -.55 : 0; const [kn, an] = ik(a, b, L * 1.02, 1); if (!G.T) kn[1] = Math.min(kn[1], gy - P.lr);
      const lo = O.leg;
      G.cap(a, P.lr * 1.12 * (lo.f || 1), kn, P.lr * .95 * (lo.f || 1), lo.r, { v }); G.cap(kn, P.lr * .92, an, P.lr * .72, lo.s || lo.r, { v });
      if (lo.b) { const t = lo.bh || .35; G.cap([an[0] + (kn[0] - an[0]) * t, an[1] + (kn[1] - an[1]) * t], P.lr * 1.02, an, P.lr * .85, lo.b, { v }); }
      const by = an[1] + P.lr * .8, fl = P.foot, tilt = (f[1] || 0) * L * .35;
      G.poly([[an[0] - P.lr * .9, by - P.lr * 1.3], [an[0] + P.lr * .7, by - P.lr * 1.4], [an[0] + fl * 1.15, by - P.lr * .55 + tilt], [an[0] + fl * 1.2, by + tilt], [an[0] - P.lr * 1.05, by]], lo.b || lo.r, { v, e: 1 });
      if (lo.kp) G.ell(kn, P.lr * .95, P.lr * .95, lo.kp, { v });
    };
    const arm = (s, e, h, far) => { const v = far ? -.5 : 0; G.cap(s, P.ar * 1.22 * (O.sl || 1), e, P.ar * (O.sl || 1), O.arm, { v, ol: big || !far }); G.cap(e, P.ar * .95, h, P.ar * .78, O.fore || O.arm, { v }); if (O.band && far === !!O.bandF) { const m = [s[0] + (e[0] - s[0]) * .62, s[1] + (e[1] - s[1]) * .62], q = [s[0] + (e[0] - s[0]) * .9, s[1] + (e[1] - s[1]) * .9]; G.cap(m, P.ar * 1.12, q, P.ar * 1.08, O.band); if (O.drop && !far) drop(G, [(m[0] + q[0]) / 2, (m[1] + q[1]) / 2], big ? 2.4 : .8); } if (O.pad) G.ell([s[0], s[1] - P.ar * .3], P.ar * 1.6, P.ar * 1.35, O.pad, { v }); };
    const hnd = (h, far) => G.ell(h, P.hand, P.hand, O.hand || O.skin, { v: far ? -.3 : 0, ol: big });
    if (O.back) O.back(F);
    arm(sF, eF, hF, true); if (!two) hnd(hF, true);
    if (!st) { leg(.8, ps.fF, true); leg(-.8, ps.fN, false); } else F.leg = () => { const a = [hip[0], hip[1] + .5 * k], kn = [hip[0] + 5.2 * k, hip[1] + 2.6 * k], an = [hip[0] + (st === 2 ? 4.6 : 3.4) * k, hip[1] + 7.6 * k], lo = O.leg; G.cap(a, P.lr * 1.2, kn, P.lr, lo.r); G.cap(kn, P.lr * .95, an, P.lr * .75, lo.b && lo.bh > .5 ? lo.b : lo.s || lo.r); const t = st === 2 ? 0 : 1.2 * k; G.poly([[an[0] - P.lr, an[1] - P.lr * .6], [an[0] + P.lr, an[1] - P.lr * .8], [an[0] + P.foot * 1.1, an[1] + P.lr * .2 + t], [an[0] + P.foot, an[1] + P.lr * .9 + t], [an[0] - P.lr, an[1] + P.lr * .8]], lo.b || lo.r, { e: 1 }); if (st === 2) { G.line([an[0] - P.lr * 1.1, an[1] + P.lr * 1.1], [an[0] + P.foot * .9, an[1] + P.lr * 1.1], M.steel[3]); G.line([an[0], an[1] - P.lr], [hip[0] + k, hip[1] + 2 * k], M.leather[1]); } };
    if (O.skirt) { const s = O.skirt, l = s.l * L, w = (s.w || 1.25), sx = st ? 0 : (ps.fN[0] + ps.fF[0]) * L * .3, a = F.t(-1.02, .12), b = F.t(1.02, .12), ex = st ? 0 : Math.min(.35, Math.abs(ps.fN[0] - ps.fF[0]) * .22) * L; G.poly([a, b, [hip[0] + P.wh * w + sx + ex, hip[1] + l - .06 * L], [hip[0] + sx * .8, hip[1] + l], [hip[0] - P.wh * w + sx - ex, hip[1] + l - .04 * L]], s.r, { tex: big && !s.plain ? (x) => ((x - Math.round(hip[0]) + 90) % 6 < 2 ? -.4 : 0) : null }); if (s.trim) G.line([hip[0] - P.wh * w + sx - ex, hip[1] + l - .08 * L], [hip[0] + P.wh * w + sx + ex - 1, hip[1] + l - .1 * L], s.trim[3]); }
    F.tp([[-.98, 0], [-1, .5], [-1.02, .92], [-.6, 1.06], [.6, 1.06], [1.02, .92], [1, .5], [.98, 0]], O.tor, { tex: O.tex });
    if (O.deco) O.deco(F);
    // 목과 머리
    G.cap(F.t(.05, 1), P.r * .36, F.h(.05, .6), P.r * .36, O.neck || O.skin, { v: -.7 });
    head(F, O); if (O.hat) O.hat(F);
    if (O.wpn && !O.wfront) O.wpn(F);
    if (O.shield) O.shield(F);
    if (two) { G.cap(eF, P.ar * .9, hF, P.ar * .75, O.fore || O.arm, { v: -.35 }); hnd(hF, true); }
    arm(sN, eN, hN, false); if (O.wpn && O.wfront) O.wpn(F); hnd(hN, false);
    if (O.post) O.post(F);
    return F;
  }
  const drop = (G, c, r) => { if (r < 1.5) { G.px(c[0], c[1], M.white[4]); G.px(c[0], c[1] + 1, M.green[2]); return; } G.ell(c, r * 1.25, r * 1.25, M.white, { flat: 1, ol: false, v: 1 }); G.poly([[c[0], c[1] - r], [c[0] + r * .65, c[1] + r * .3], [c[0], c[1] + r * .9], [c[0] - r * .65, c[1] + r * .3]], M.green, { flat: 1, ol: false }); };
  function head(F, O) {
    const { G, P, big } = F, S = O.skin, H = O.hair, r = P.r;
    if (O.hs === 'long' || O.hs === 'braid') F.hp([[-1, -.4], [.2, -.7], [.2, .8], [-.5, 1.45], [-1.15, 1.25]], H, {});
    if (O.hs === 'bun') G.ell(F.h(-1, -.25), r * .42, r * .42, H);
    F.hp([[-.85, -.5], [-.3, -.98], [.45, -.95], [.92, -.45], [.95, .15], [.82, .62], [.4, .98], [-.2, .92], [-.72, .5]], S, { curve: 1, g: .5 });
    if (O.hs !== 'none') { // 머리카락(왼쪽 위가 밝음)
      const tex = big ? (x, y) => ((x * 2 + y) % 7 < 2 ? -.5 : 0) : null;
      F.hp(O.hs === 'bald' ? [[-.95, -.1], [-.7, -.35], [-.35, .1], [-.5, .5], [-.8, .4]] : O.hs === 'wild' ? [[-1.2, .5], [-1.3, -.3], [-1, -.95], [-.4, -1.35], [.4, -1.3], [1, -.9], [1.1, -.3], [.75, -.45], [.5, -.25], [.1, -.5], [-.3, -.1], [-.4, .5], [-.8, .85]] : [[-1.02, .3], [-1.1, -.35], [-.7, -.95], [-.05, -1.2], [.65, -1.05], [1.02, -.5], [.95, -.25], [.55, -.5], [0, -.45], [-.3, -.15], [-.4, .3], [-.7, .55]], H, { tex });
    }
    const ink = [34, 20, 40];
    if (big) {
      const PT = G.T, e = (u, w) => { const q = PT ? G.p(F.h(u, .08)) : F.h(u, .08), x = Math.round(q[0]), y = Math.round(q[1]); for (let i = 0; i < w; i++) { G.set(x + i, y - 1, ink); G.set(x + i, y, i === 0 ? [250, 246, 236] : ink); G.set(x + i, y + 1, i === 0 ? [225, 220, 220] : ink); } G.set(x + w - 1, y - 0, F.ps.shut ? S[2] : [90, 70, 90]); if (F.ps.shut) for (let i = 0; i < w; i++) { G.set(x + i, y - 1, S[2]); G.set(x + i, y, ink); G.set(x + i, y + 1, S[2]); } };
      e(.05, 3); e(.62, 2); const b1 = F.h(-.05, -.16), b2 = F.h(.35, -.1), b3 = F.h(.6, -.1), b4 = F.h(.85, -.16); G.line(b1, b2, H[1]); G.line(b3, b4, H[1]);
      const n = G.p(F.h(.52, .3)); G.set(Math.round(n[0]), Math.round(n[1]), S[1]); G.set(Math.round(n[0]) + 1, Math.round(n[1]), S[1]); G.set(Math.round(n[0]) - 1, Math.round(n[1]) - 1, S[4]);
      G.line(F.h(.28, .6), F.h(.62, .58), F.ps.yell ? [70, 20, 30] : S[1]); if (F.ps.yell) G.line(F.h(.32, .68), F.h(.56, .68), [130, 40, 44]);
      G.ell(F.h(-.42, .16), r * .15, r * .22, S, { ol: false });
    } else { const a = G.p(F.h(.12, .1)), b = G.p(F.h(.7, .1)), s = F.ps.shut; G.set(Math.floor(a[0]), Math.floor(a[1]), s ? S[2] : ink); G.set(Math.floor(a[0]), Math.floor(a[1]) + 1, ink); G.set(Math.floor(b[0]), Math.floor(b[1]), s ? S[2] : ink); G.set(Math.floor(b[0]), Math.floor(b[1]) + 1, ink); const n = G.p(F.h(-.05, .45)); G.set(Math.floor(n[0]), Math.floor(n[1]), S[3]); }
    if (O.beard) F.hp([[-.45, .25], [-.1, .55], [.3, .5], [.75, .5], [.85, .55], [.55, 1.25 + (O.beard - 1) * .4], [.1, 1.15 + (O.beard - 1) * .3], [-.35, .8]], H, {});
  }

  // ───────── 자세 ─────────
  // [기울기, 엉덩이x, 앞발, 뒷발, 손N x,y, 손F x,y, 무기각도]  — 6장(준비·당김·더당김·때림·이어짐·돌아옴)
  const K = {
    swing: { i: [.03, 0, -.28, .3, -.3, .62, .5, .5, -116], a: [[0, 0, -.28, .3, .3, .5, .5, .5, -70], [-.15, -.1, -.4, .3, -.4, -.45, .6, .4, -125], [-.2, -.12, -.45, .35, -.5, -.6, .6, .35, -150], [.32, .4, -.4, .85, .9, .05, .1, .5, 8], [.36, .45, -.4, .9, .65, .65, 0, .5, 52], [.12, .2, -.3, .5, .4, .6, .4, .5, -20]] },
    thrust: { i: [.03, 0, -.28, .3, -.62, .5, .5, .45, -93], a: [[.05, 0, -.3, .3, .2, .5, .5, .4, -45], [-.08, -.15, -.45, .3, -.5, .3, .6, .35, -6], [-.12, -.2, -.5, .3, -.65, .3, .6, .35, -4], [.3, .45, -.5, .95, .9, .25, .35, .4, 0], [.26, .4, -.45, .9, .75, .3, .35, .4, 0], [.08, .15, -.3, .5, .2, .5, .5, .45, -40]] },
    pike: { i: [.02, 0, -.3, .3, -.12, .66, .5, .5, -50], a: [[.05, 0, -.35, .35, -.25, .5, 0, 0, -30], [-.06, -.15, -.5, .35, -.6, .35, 0, 0, -6], [-.1, -.2, -.55, .35, -.75, .35, 0, 0, -4], [.28, .4, -.55, .9, .35, .35, 0, 0, 0], [.24, .35, -.5, .85, .25, .38, 0, 0, 0], [.08, .1, -.35, .5, -.1, .5, 0, 0, -35]] },
    toss: { i: [.02, 0, -.28, .3, -.55, .52, .45, .55, -95], a: [[-.05, 0, -.35, .35, -.2, -.3, .7, .1, -10], [-.22, -.15, -.45, .4, -.7, -.45, .85, -.1, -14], [-.28, -.2, -.5, .45, -.8, -.4, .9, -.15, -16], [.34, .4, -.5, .8, .95, -.15, 0, .5, 4], [.38, .4, -.45, .8, .75, .45, -.2, .5, 40], [.1, .15, -.3, .45, .3, .5, .4, .5, -40]] },
    bow: { i: [.02, 0, -.3, .3, .2, .5, .7, .35, -30], a: [[0, 0, -.35, .4, .5, 0, .95, 0, 0], [-.06, 0, -.4, .45, .1, -.02, .98, -.04, 0], [-.08, 0, -.4, .45, -.3, -.04, .98, -.06, 0], [-.05, 0, -.4, .45, -.55, -.1, .98, -.04, 0], [-.02, 0, -.4, .45, -.5, .1, .98, 0, 0], [0, 0, -.3, .35, 0, .4, .8, .2, -10]] },
    gun: { i: [.03, 0, -.28, .3, .02, .62, 0, 0, -20], a: [[.05, 0, -.4, .4, .1, .35, 0, 0, -20], [.08, 0, -.45, .45, .3, .2, 0, 0, 0], [.08, 0, -.45, .45, .3, .18, 0, 0, 0], [-.05, -.08, -.45, .45, .2, .14, 0, 0, -4], [0, -.04, -.45, .45, .25, .2, 0, 0, -2], [.05, 0, -.35, .4, .1, .4, 0, 0, -25]] },
    heal: { i: [.02, 0, -.2, .25, .4, .5, .35, .6, 0], a: [[.05, 0, -.2, .25, .5, .4, .4, .5, 0], [-.04, 0, -.25, .3, .6, .2, .4, .45, -10], [-.05, 0, -.25, .35, .72, .05, .5, .4, -15], [.15, .15, -.3, .5, .85, -.1, .6, .3, 0], [.18, .15, -.3, .5, .9, .05, .7, .3, 0], [.05, .05, -.2, .3, .5, .4, .4, .5, 0]] },
    sling: { i: [.02, 0, -.28, .3, .3, .6, .4, .6, 80], a: [[0, 0, -.35, .35, .1, -.6, .6, .2, -120], [-.12, -.1, -.4, .4, -.1, -.9, .8, 0, 170], [-.18, -.12, -.45, .4, -.3, -.85, .85, -.05, 100], [.28, .3, -.5, .7, .9, -.2, .1, .5, -10], [.3, .3, -.45, .7, .7, .5, 0, .5, 60], [.08, .1, -.3, .4, .3, .5, .4, .6, 80]] }
  };
  const toPose = a => ({ lean: a[0], hx: a[1], fN: [a[2], 0], fF: [a[3], 0], hN: [a[4], a[5]], hF: [a[6], a[7]], wa: rad(a[8]) });
  function pose(act, mode, i, n, kneel, idl) {
    const s = K[act]; let p; const si = idl ? K[idl].i : s.i;
    if (mode === 'attack') { const j = n === 4 ? [1, 3, 4, 5][i] : i; p = toPose(s.a[j]); p.phase = j; p.fire = j === 3; p.yell = j === 3 || j === 2; }
    else if (mode === 'hurt') { p = toPose(si); p.lean = -.3; p.hx = -.2; p.fF[0] = .1; p.hN = [.1, .2]; p.hF = [.6, .1]; p.shut = 1; p.yell = 1; p.nod = -.2; if (i) { p.lean = -.18; p.crouch = .12; } }
    else if (mode === 'dead') { p = toPose(si); p.shut = 1; p.free = 1; p.fN = [-.18, 0]; p.fF = [.18, 0]; p.hN = [.12, .85]; p.hF = [.02, .9]; }
    else if (mode === 'walk' || mode === 'run') { const f = i / n * Math.PI * 2, r = mode === 'run'; p = toPose(si); const am = r ? .82 : .5, li = r ? .42 : .22; p.fN = [Math.cos(f) * am, Math.max(0, -Math.sin(f)) * li]; p.fF = [-Math.cos(f) * am, Math.max(0, Math.sin(f)) * li]; p.dy = -Math.abs(Math.sin(f)) * (r ? 1.4 : 1); p.lean = r ? .26 : .09; p.hN = [si[4] + Math.cos(f) * -.14, si[5] - (r ? .1 : 0)]; }
    else { p = toPose(si); const b = [0, 0, 1, 1][i % 4]; p.br = b; p.dy = 0; p.crouch = b * (1 / 26); p.shut = 0; }
    if (kneel && mode !== 'walk' && mode !== 'run' && mode !== 'dead') { p.crouch = (p.crouch || 0) + .46; p.fN = [-.72, 0]; p.fF = [.5, 0]; if (mode === 'idle') { p.hN = [.15, .28]; p.wa = rad(-4); } p.hx = Math.min(p.hx || 0, 0); }
    return p;
  }

  // ───────── 무기·모자·장비 ─────────
  const F1 = {
    slash(F, len, c) { const { G, k } = F; if (F.ps.phase !== 3 && F.ps.phase !== 4) return; const s = F.t(0, .7), ph = F.ps.phase; G.fx.push(() => { const r = len * k, n = 26; for (let j = 0; j < (F.big ? 5 : 2); j++) for (let i = 0; i <= n * (F.big ? 3 : 1); i++) { const t = i / (n * (F.big ? 3 : 1)), a = rad(-105 + 125 * t + (ph === 4 ? 40 : 0)); if (j > (F.big ? 5 : 2) * t * (ph === 4 ? .5 : 1)) continue; const q = [s[0] + Math.cos(a) * (r - j), s[1] + Math.sin(a) * (r - j)]; G.set(Math.round(q[0]), Math.round(q[1]), j === 0 ? [255, 255, 255] : c || [255, 236, 170]); } }); },
    stab(F, tip) { if (F.ps.phase !== 3) return; const { G } = F; G.fx.push(() => { const q = F.w(tip, 0), n = F.big ? 13 : 4; [[-1, -.55], [-1, .55], [-.6, -1], [-.6, 1]].forEach((d, i) => { const a = [q[0] + d[0] * 2 * (F.big ? 1.6 : .6), q[1] + d[1] * 2 * (F.big ? 1.6 : 1)]; G.line(a, [a[0] + d[0] * n * (i < 2 ? .9 : .5), a[1] + d[1] * n * .7], i < 2 ? [255, 255, 255] : [255, 230, 150]); }); }); },
    puff(G, c, r, o) { G.ell(c, r, r * .9, o || [[120, 118, 140], [168, 168, 184], [212, 212, 216], [240, 240, 236], [255, 255, 255]], { ol: false }); },
    muzzle(F, tip, smoke, s) { const { G, k, ps } = F; s = s || 1; const j = ps.phase; if (j !== 3 && j !== 4) return; G.fx.push(() => { const q = F.w(tip, 0); flash(G, q, F.big ? 1 : .36, j, smoke, s, F.big); }); },
    sparkle(F) { if (F.ps.phase !== 3 && F.ps.phase !== 4) return; const { G } = F, j = F.ps.phase; G.fx.push(() => { const q = F.hN, n = F.big ? 7 : 3, z = F.big ? 1 : .36; for (let i = 0; i < n; i++) { const a = i * 2.4 + j, r = (7 + i * 3) * z, x = Math.round(q[0] + Math.cos(a) * r + 6 * z), y = Math.round(q[1] + Math.sin(a) * r * .8 - (j - 3) * 4 * z); G.set(x, y, [240, 255, 210]); if (F.big) { G.set(x - 1, y, M.green[3]); G.set(x + 1, y, M.green[3]); G.set(x, y - 1, M.green[3]); G.set(x, y + 1, M.green[3]); } else G.set(x, y + 1, M.green[3]); } }); }
  };
  function flash(G, q, z, j, smoke, s, big) {
    if (smoke) for (let i = 0; i < 4; i++) { const m = j === 3 ? 1 : 1.35; F1.puff(G, [q[0] + (3 + i * 5) * z * s * (j === 3 ? .8 : 1.1), q[1] - (i % 2 * 4 + (j === 4 ? 4 : 0)) * z * s], (3 + (i === 1 ? 3 : i === 2 ? 2 : 0)) * z * s * m, null); }
    if (j === 3) { const r = 11 * z * s; G.poly([[q[0] - r * .1, q[1] - r * .18], [q[0] + r * .3, q[1] - r * .62], [q[0] + r * .5, q[1] - r * .2], [q[0] + r * 1.35, q[1]], [q[0] + r * .5, q[1] + r * .2], [q[0] + r * .3, q[1] + r * .62], [q[0] - r * .1, q[1] + r * .18]], M.fire, { flat: 1, ol: false, g: 0, v: .4 }); G.poly([[q[0], q[1] - r * .16], [q[0] + r * .8, q[1]], [q[0], q[1] + r * .16]], M.fire, { flat: 1, ol: false, g: 0, v: 1.2 }); }
  }
  function flame(G, c, z, t) { const w = [0, .6, -.5, .3][t % 4]; G.fx.push(() => { G.poly([[c[0] - 3.4 * z, c[1]], [c[0] - 3.8 * z, c[1] - 4 * z], [c[0] - 1.6 * z + w * z, c[1] - 6 * z], [c[0] + w * 2 * z, c[1] - 12 * z], [c[0] + 2 * z, c[1] - 6 * z], [c[0] + 3.8 * z, c[1] - 4 * z], [c[0] + 3 * z, c[1]]], M.fire, { flat: 1, ol: false, g: 0, v: -.6, curve: z > 1 }); G.poly([[c[0] - 2 * z, c[1]], [c[0] - 2 * z, c[1] - 3 * z], [c[0] + w * z, c[1] - 7.5 * z], [c[0] + 2 * z, c[1] - 3 * z], [c[0] + 1.6 * z, c[1]]], M.fire, { flat: 1, ol: false, g: 0, v: .5 }); if (z > 1) G.ell([c[0], c[1] - 1.6 * z], 1.2 * z, 1.7 * z, M.fire, { flat: 1, ol: false, v: 1.4 }); }); }

  const W = {
    club: F => { F.wp([[-1.5, -.6], [4, -.9], [9, -2.1], [11.5, -1.9], [12.3, 0], [11.5, 1.9], [9, 2.1], [4, .9], [-1.5, .6]], M.wood); if (F.big) { [[8.5, -1.9], [10.5, -2.1], [11, 1.8], [8.8, 1.9]].forEach(q => F.G.ell(F.w(q[0], q[1]), 2.3, 2, M.stone)); F.bar(5, -1, 5, 1, .8, M.linen); } else { F.G.set(...F.w(10, -1).map(Math.floor), M.stone[4]); F.G.set(...F.w(11, 1).map(Math.floor), M.stone[2]); } F1.slash(F, 17); },
    spear: (L0, tip, back, pen) => F => { let b = back || 6; const len = F.ps.phase == null && L0 > 16 ? 15 : L0; b += L0 - len; F.bar(-b, 0, len, 0, .62, M.wood, { t: 3 }); F.wp([[len - .5, -1.1], [len + 1.4, -1.25], [len + 4.6, 0], [len + 1.4, 1.25], [len - .5, 1.1]], tip); if (pen) F.wp([[len - 1, .3], [len - 5, .3], [len - 4, 4.2], [len - 1.6, 2.2]], pen); if (F.big && tip === M.stone) F.bar(len - 1.6, 0, len, 0, 1.2, M.linen); F1.stab(F, len + 5); },
    javelin: F => { if (F.ps.phase === 4) return; const o = F.ps.phase === 3 ? 7 : 0; F.bar(-5 + o, 0, 9 + o, 0, .55, M.wood, { t: 3 }); F.wp([[8.5 + o, -.9], [12.5 + o, 0], [8.5 + o, .9]], M.stone); },
    torch: F => { F.bar(-2, 0, 7, 0, .8, M.wood); F.bar(6, 0, 9, 0, 1.8, M.furD); flame(F.G, F.w(8.6, 0), F.k * .62, F.ps.phase || (F.ps.br | 0)); if (F.ps.phase === 3 || F.ps.phase === 4) F.G.fx.push(() => { for (let i = 0; i < 4; i++) flameNow(F.G, F.w(12 + i * 2.6, (i % 2) * 2), F.k * (.62 - i * .1), i); }); },
    sword: (l, R) => F => { R = R || M.steel; F.wp([[1, -.75], [l - 2, -.7], [l, 0], [l - 2, .7], [1, .75]], R); if (F.big) { F.G.line(F.w(1.5, 0), F.w(l - 2, 0), R[4]); F.bar(.8, -2.3, .8, 2.3, .9, M.gold); F.bar(-2, 0, .8, 0, .8, M.leather); F.G.ell(F.w(-2.4, 0), 2, 2, M.gold); } else F.bar(1, -1.5, 1, 1.5, .5, M.gold); F1.slash(F, l + 6); },
    sabre: F => { F.wp([[1, -.6], [5, -1.5], [9, -2], [13, -1.5], [9, -.8], [5, -.1], [1, .6]], M.steel); if (F.big) { F.bar(.4, -1.4, .4, 1.6, .9, M.gold); F.bar(-1.8, 1.4, .4, 1.6, .5, M.gold); } F1.slash(F, 18); },
    bow: F => { const { G, hF, k, ps } = F, j = ps.phase, c = hF, n = 7.6 * k, dr = j === 1 ? 2.6 : j === 2 ? 5 : 0; const a = ps.phase == null ? -.45 : 0, ca = Math.cos(a), sa = Math.sin(a), q = (x, y) => [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca], bx = -dr * .3 * k; const P1 = [[bx - 2 * k, -n], [bx + .6 * k, -n * .8], [.8 * k, -n * .4], [0, 0], [.8 * k, n * .4], [bx + .6 * k, n * .8], [bx - 2 * k, n]].map(v => q(v[0], v[1])); const s = dr ? F.hN : q(bx - 2 * k, 0); G.line(P1[0], s, M.linen[3]); G.line(s, P1[6], M.linen[3]); for (let i = 0; i < 6; i++) G.cap(P1[i], F.big ? 1.5 : .7, P1[i + 1], F.big ? 1.5 : .7, M.wood, { e: 1 }); if (dr) { const t = q(4 * k, 0); G.line(F.hN, t, M.bone[3]); G.poly([[t[0], t[1] - k * .7], [t[0] + 2.4 * k, t[1]], [t[0], t[1] + k * .7]], M.bronze, { e: 1 }); } if (j === 3) G.fx.push(() => { const t = q(11 * k, 0), u = q(3 * k, 0); G.line(u, t, M.bone[4]); G.line(q(-2 * k, 1), q(3 * k, 1), [255, 255, 255]); }); },
    sling: F => { const { G, k } = F, j = F.ps.phase, l = j == null ? 6 : 8, t = F.w(l, 0); G.line(F.w(0, -.3), t, M.leather[3]); G.line(F.w(0, .6), [t[0], t[1] + 1], M.leather[1]); if (j !== 3 && j !== 4) { G.ell(t, 1.5 * k, 1.3 * k, M.stone); } if (j === 3) G.fx.push(() => { const s = [t[0] + 5 * k, t[1] - 1]; G.ell(s, 1.5 * k, 1.4 * k, M.stone, { ol: false }); G.line([s[0] - 6 * k, s[1]], [s[0] - 2 * k, s[1]], [255, 255, 255]); }); if (j === 1 || j === 2) G.fx.push(() => { const h = F.hN; for (let a = 0; a < 5.4; a += F.big ? .06 : .3) G.set(Math.round(h[0] + Math.cos(a + j) * 8 * k), Math.round(h[1] + Math.sin(a + j) * 3 * k), a > 3.6 ? [255, 255, 255] : [225, 215, 190]); }); },
    xbow: F => { F.wp([[-5, -.5], [9, -.7], [9, .7], [2, 1], [-1, 1], [-5, 2]], M.wood); const d = F.ps.phase == null || F.ps.phase < 3; F.wp([[8, -.5], [7, -4.8], [8, -5], [9.5, -.5], [9.5, .5], [8, 5], [7, 4.8], [8, .5]], M.iron); F.G.line(F.w(7.3, -4.6), F.w(d ? 2.5 : 7, 0), M.linen[3]); F.G.line(F.w(7.3, 4.6), F.w(d ? 2.5 : 7, 0), M.linen[3]); if (d) F.G.line(F.w(3, -1), F.w(11, -1), M.bone[4]); if (F.big) F.bar(9, 1.6, 12, 1.6, .5, M.iron); if (F.ps.phase === 3) F.G.fx.push(() => { F.G.line(F.w(13, -1), F.w(20, -1), M.bone[4]); F.G.line(F.w(9, 0), F.w(13, 0), [255, 255, 255]); }); },
    musket: (o) => F => { // o: len, bay, match, scope, metal
      const l = o.l || 13; F.wp([[-5.6, .2], [-5.4, 2.6], [-1.5, 1.2], [0, .9], [l - 3, .6], [l - 3, -.5], [0, -.7], [-2, -.5]], o.stock || M.wood); F.bar(0, -.65, l, -.65, .55, M.iron, { t: 3 });
      if (o.bay) { F.wp([[l - .5, -.9], [l + 4.6, -.55], [l - .5, -.1]], M.steel); }
      if (F.big) { F.bar(-.6, -1.3, 1, -1.3, .8, o.match ? M.gold : M.iron); F.bar(.2, .9, 1, 1.9, .4, M.iron); if (o.match) { F.G.line(F.w(-.8, -1.6), F.w(-1.8, 3), M.linen[2]); } if (o.belt) F.G.line(F.w(-4, 2.4), F.w(8, 1.6), M.leather[2]); if (o.mag) F.wp([[1.2, .8], [2.6, .8], [2.6, 2.2], [1.2, 2.2]], M.iron); }
      if (o.match) F.G.fx.push(() => { const q = F.w(-.9, -1.9); F.G.set(Math.round(q[0]), Math.round(q[1]), [255, 120, 40]); if (F.big) { F.G.set(Math.round(q[0]), Math.round(q[1]) - 1, [255, 220, 120]); F.G.set(Math.round(q[0]) + 1, Math.round(q[1]), [255, 160, 60]); } });
      if (o.scope) F.bar(-.8, -2, 4, -2, F.big ? .95 : 1, M.black);
      if (o.bay && !o.shoot) F1.stab(F, l + 5); else F1.muzzle(F, l + .6, o.smoke, o.smoke ? 1 : .7);
    },
    smg: F => { F.wp([[-5, 0], [-5, 2.2], [-1, 1.1], [3, .9], [3, -.7], [-1, -.7]], M.wood); F.bar(2, -.2, 9.5, -.2, 1.05, M.iron); F.wp([[3.4, .4], [5, .4], [5.4, 4.4], [3.8, 4.4]], M.black); if (F.big) for (let i = 5; i < 9; i++) F.G.line(F.w(i, -.4), F.w(i, .2), M.black[1]); F1.muzzle(F, 10, 0, .75); },
    carbine: (lmg) => F => { F.wp([[-5.4, -.8], [-5.4, 1.9], [-3, 1], [0, 1], [6, .9], [6, -1], [-3, -1]], M.black); F.bar(5.5, -.1, lmg ? 14 : 11, -.1, .6, M.black, { t: 1 }); F.wp(lmg ? [[1.4, .8], [5, .8], [5, 4], [1.4, 4]] : [[1.6, .8], [3.2, .8], [4, 3.9], [2.5, 4.1]], lmg ? M.camoD : M.black); F.wp([[-.4, -2.4], [2.4, -2.4], [2.4, -1], [-.4, -1]], M.black, { v: .3 }); if (F.big) { F.G.ell(F.w(2.5, -1.8), 1.2, 1.4, M.red, { ol: false }); F.G.line(F.w(-.4, 1), F.w(-1, 2.6), M.black[2]); } if (lmg) { F.bar(12, 0, 10.5, 4, .4, M.iron); F.bar(12, 0, 13.5, 4, .4, M.iron); } F1.muzzle(F, lmg ? 14.5 : 11.5, 0, .8); },
    sniper: F => { F.wp([[-6, -.6], [-6, 2], [-3, 1.1], [0, 1], [5, .8], [5, -.8], [-3, -.8]], M.camoD); F.bar(4, -.3, 15.5, -.3, .6, M.black, { t: 1 }); F.bar(14.5, -.3, 17, -.3, 1.2, M.black); F.bar(-1.4, -2, 4, -2, 1.3, M.black, { v: .2 }); F.bar(8, .3, 7.4, 4.2, .4, M.iron); F.bar(8, .3, 9.4, 4.2, .4, M.iron); F1.muzzle(F, 17.6, 0, .9); },
    bowl: F => { const q = F.hN, k = F.k; F.G.poly([[q[0] - .5 * k, q[1] - 1.8 * k], [q[0] + 4.6 * k, q[1] - 1.8 * k], [q[0] + 3.8 * k, q[1] + .6 * k], [q[0] + .4 * k, q[1] + .6 * k]], F.O.bowl || M.brown); F.G.poly([[q[0], q[1] - 2 * k], [q[0] + 1 * k, q[1] - 3.6 * k], [q[0] + 2 * k, q[1] - 2.6 * k], [q[0] + 3.4 * k, q[1] - 3.8 * k], [q[0] + 4 * k, q[1] - 2 * k]], M.green); F1.sparkle(F); },
    jar: F => { const q = F.hN, k = F.k; F.G.poly([[q[0] + .3 * k, q[1] - 3.6 * k], [q[0] + 3 * k, q[1] - 3.6 * k], [q[0] + 4 * k, q[1] - 1.6 * k], [q[0] + 3.4 * k, q[1] + 1 * k], [q[0], q[1] + 1 * k], [q[0] - .6 * k, q[1] - 1.6 * k]], M.blue, { curve: F.big }); F.G.bar([q[0] + .3 * k, q[1] - 4 * k], [q[0] + 3.2 * k, q[1] - 4 * k], 1.1 * k, M.linen); F1.sparkle(F); },
    roll: F => { const q = F.hN, k = F.k; F.G.ell([q[0] + 1.6 * k, q[1] - .8 * k], 1.9 * k, 1.8 * k, M.white); F.G.ell([q[0] + 1.6 * k, q[1] - .8 * k], .6 * k, .6 * k, M.linen, { v: -.8, ol: false }); F.G.bar([q[0] + 2 * k, q[1] + .8 * k], [q[0] + 4.2 * k, q[1] + 3.4 * k], 1.1 * k, M.white); F1.sparkle(F); },
    saw: F => { F.wp([[1, -1], [8, -.8], [8, .5], [1, 1.2]], M.steel); if (F.big) for (let i = 1.5; i < 8; i += .8) F.G.px(...F.w(i, 1.2), M.steel[0]); F.bar(-1.5, 0, 1, 0, 1.4, M.wood); F1.sparkle(F); },
    lantern: F => { const q = F.hN, k = F.k; F.G.line(q, [q[0], q[1] + 1.5 * k], M.iron[1]); F.G.poly([[q[0] - 1.6 * k, q[1] + 1.5 * k], [q[0] + 1.6 * k, q[1] + 1.5 * k], [q[0] + 1.9 * k, q[1] + 5.4 * k], [q[0] - 1.9 * k, q[1] + 5.4 * k]], M.iron); F.G.fx.push(() => F.G.ell([q[0], q[1] + 3.5 * k], 1.1 * k, 1.3 * k, M.fire, { flat: 1, v: 1, ol: false })); F1.sparkle(F); }
  };
  function flameNow(G, c, z, t) { const n = G.fx; G.fx = []; flame(G, c, z, t); const f = G.fx; G.fx = n; f.forEach(x => x()); }

  const HT = {
    band: (N) => F => { F.hp([[-1.08, -.5], [1, -.5], [1, -.18], [-1.08, -.18]], N); if (F.big) F.hp([[-1.05, -.4], [-1.6, .1], [-1.35, .3], [-1, -.1]], N); },
    bronze: (N, full) => F => { if (N) F.hp([[-1.35, .6], [-1.45, -.4], [-1.15, -1.25], [-.4, -1.75], [.5, -1.72], [.95, -1.35], [.5, -1.2], [-.4, -1.1], [-.95, -.5], [-1, .5]], N, { tex: F.big ? (x, y) => ((x + y) % 4 < 1 ? -.5 : 0) : null }); F.hp([[-1.08, .35], [-1.12, -.4], [-.7, -1.02], [0, -1.22], [.65, -1.05], [1.05, -.5], [1.05, -.2], full ? [.42, -.2] : [-.1, -.22], full ? [.42, .05] : [-.3, .1], full ? [.02, .1] : [-.35, .75], full ? [.1, .75] : [-.6, .72], full ? [-.4, .8] : [-.75, .5]], M.bronze); if (full) F.hp([[.42, -.2], [.62, -.2], [.62, .42], [.48, .42]], M.bronze); if (F.big) F.G.line(F.h(-1.05, -.3), F.h(1, -.3), M.bronze[1]); },
    cap: R => F => { F.hp([[-1.12, .1], [-1.1, -.5], [-.7, -1.15], [0, -1.5], [.5, -1.45], [.75, -1.1], [1.02, -.42], [-.2, -.4], [-.45, .2]], R); },
    great: N => F => { F.hp([[-1.05, -.7], [-.8, -1.12], [.75, -1.12], [1.05, -.7], [1.12, .3], [.75, 1.05], [-.55, 1], [-1.02, .5]], M.steel); const s = F.h(-.1, -.12), e = F.h(1.08, -.12); F.G.line(s, e, [20, 16, 34]); if (F.big) { F.G.line([s[0], s[1] + 1], [e[0], e[1] + 1], [20, 16, 34]); F.G.bar(F.h(.5, -1.1), F.h(.55, 1), 2, M.gold); for (let i = 0; i < 6; i++) F.G.px(...F.h(-.1 + (i % 3) * .2, .35 + (i > 2 ? .2 : 0)), M.steel[0]); } else F.G.line(F.h(.45, 0), F.h(.45, .7), M.gold[3]); if (N) F.hp([[-.9, -1], [-1.35, -1.5], [-.7, -1.95], [.1, -1.7], [.3, -1.1]], N); },
    kettle: R => F => { R = R || M.iron; F.hp([[-.85, -.4], [-.75, -1], [-.1, -1.3], [.6, -1.05], [.85, -.4]], R); F.hp([[-1.45, -.25], [-.85, -.55], [.85, -.55], [1.5, -.25], [1.3, -.08], [-1.25, -.05]], R); },
    hood: (R, up) => F => { F.hp([[-1.2, 1.1], [-1.2, -.3], [-.85, -1.05], [-.1, -1.3], [.7, -1.1], [1.02, -.45], [.55, -.6], [.05, -.45], [-.25, .1], [-.15, .7], [.3, 1.1], [.3, 1.35], [-.8, 1.4]], R); },
    tonsure: F => { F.hp([[-1.02, -.05], [-.95, -.45], [.95, -.55], [.98, -.25], [.4, -.38], [-.2, -.2], [-.4, .35], [-.8, .4]], F.O.hair); },
    tricorne: (N) => F => { F.hp([[-1.5, -.5], [-1.25, -1.1], [-.5, -.95], [0, -1.35], [.6, -1], [1.2, -1.1], [1.6, -.55], [.9, -.35], [-.8, -.3]], M.black); F.G.line(F.h(-1.35, -.55), F.h(-.8, -.38), M.linen[3]); F.G.line(F.h(-.8, -.38), F.h(1.4, -.55), M.linen[3]); if (N) F.G.ell(F.h(-.55, -.85), F.P.r * .22, F.P.r * .22, N); },
    mitre: N => F => { F.hp([[-.95, -.25], [-.85, -1.2], [-.1, -2.35], [.25, -2.4], [.85, -1.2], [1, -.3]], N); F.hp([[.1, -.35], [.2, -1.1], [.45, -1.5], [.85, -.95], [1.02, -.3]], M.gold); if (F.big) F.G.ell(F.h(.05, -2.45), 2.4, 2.4, M.white); else F.G.px(...F.h(0, -2.4), M.white[4]); F.hp([[-1, -.45], [1.02, -.45], [1.02, -.18], [-1, -.15]], M.gold); },
    plume: (N) => F => { F.hp([[-.3, -1], [-1, -1.6], [-1.9, -1.35], [-2.05, -.6], [-1.5, -.75], [-.9, -.7]], N, { curve: 1 }); F.hp([[-.85, -.45], [-.7, -1.15], [.6, -1.2], [.85, -.45]], M.brown); F.hp([[-1.65, -.45], [-.8, -.62], [.85, -.62], [1.65, -.55], [1.2, -.22], [-1.1, -.15]], M.brown); },
    shako: (N, fur) => F => { F.hp([[-.92, -.35], [-1.05, -1.75], [.95, -1.75], [.98, -.35]], fur ? M.furD : M.black); F.hp([[.2, -.42], [1.02, -.42], [1.45, -.12], [.5, -.18]], M.black, { v: -.4 }); F.G.line(F.h(-.95, -.42), F.h(.95, -.42), M.gold[3]); F.G.ell(F.h(.42, -1.05), F.P.r * .26, F.P.r * .3, M.gold); F.hp([[.1, -1.7], [.05, -2.35], [.45, -2.5], [.7, -2.2], [.6, -1.7]], N); },
    kepi: (R, N) => F => { F.hp([[-.95, -.3], [-.9, -.85], [-.5, -1.2], [.75, -1.05], [1, -.75], [1, -.35]], R); F.hp([[-.97, -.55], [1, -.55], [1, -.32], [-.97, -.26]], N); F.hp([[.35, -.36], [1.05, -.4], [1.45, -.1], [.6, -.12]], M.black); },
    helm5: (R, N, shape) => F => { F.hp(shape ? [[-1.25, .2], [-1.18, -.35], [-.9, -.95], [-.1, -1.3], [.65, -1.08], [1.02, -.55], [1.3, -.3], [.6, -.28], [-.3, -.25], [-.5, .25]] : [[-1.5, -.18], [-1, -.5], [-.75, -1], [0, -1.28], [.7, -1], [.95, -.5], [1.5, -.2], [.9, -.16], [-.9, -.1]], R); if (N) { F.hp([[-.95, -.62], [.98, -.62], [1, -.42], [-1, -.4]], N, { flat: 1 }); } if (F.big) F.G.line(F.h(-.3, -.1), F.h(.15, .95), M.leather[1]); },
    helm6: (R, N) => F => { F.hp([[-1.12, .3], [-1.15, -.45], [-.75, -1.05], [0, -1.25], [.65, -1.08], [1.05, -.5], [1.08, -.28], [.1, -.3], [-.2, -.2], [-.3, .35], [-.75, .5]], R, { tex: F.big ? camoTex : null }); F.hp([[.45, -1], [.95, -.85], [1.12, -.55], [.6, -.6]], M.black); if (N) F.hp([[-.95, -.75], [-.45, -.85], [-.4, -.45], [-.95, -.4]], N); if (F.big) { F.G.line(F.h(-.25, .2), F.h(.2, .9), M.camoD[1]); F.G.ell(F.h(-.45, .15), 2.6, 3, M.black); } },
    boonie: R => F => { F.hp([[-.8, -.4], [-.65, -1.1], [.65, -1.1], [.85, -.4]], R, { tex: F.big ? camoTex : null }); F.hp([[-1.5, -.1], [-.8, -.5], [.9, -.5], [1.5, -.2], [1, -.12], [-1, .08]], R); for (let i = 0; i < 6; i++) { const u = -1.2 + i * .45; F.G.line(F.h(u, -.5), F.h(u - .25 + (i % 3) * .2, -1.25 - (i % 2) * .4), (i % 2 ? M.green : M.camo)[i % 3 + 1]); } },
    nurse: F => { F.hp([[-1.05, .3], [-1, -.7], [-.3, -1.3], [.6, -1.15], [.9, -.6], [.2, -.65], [-.35, -.2], [-.5, .6], [-1.15, 1]], M.white); },
    peaked: (R, N) => F => { F.hp([[-1.2, -.75], [-.7, -1.25], [.7, -1.3], [1.35, -.9], [1, -.6], [-.95, -.5]], R); F.hp([[-.98, -.6], [1, -.65], [1, -.35], [-.98, -.3]], N); F.hp([[.3, -.38], [1.05, -.4], [1.4, -.08], [.5, -.14]], M.black); }
  };
  const camoTex = (x, y) => { const v = Math.sin(x * .9 + Math.sin(y * .6) * 2) + Math.sin(y * .8 + x * .35); return v > .9 ? .5 : v < -.95 ? -.7 : 0; };
  const mailTex = (x, y) => ((x + (y >> 1) * 1 + y) % 2 ? .22 : -.42);
  const furTex = (x, y) => { const h = hash(x >> 1, (y + (x & 1)) >> 1); return h > .72 ? .5 : h < .3 ? -.55 : 0; };
  const D = { // 몸통 장식
    fur: N => F => { F.tp([[-1.25, .55], [-1.3, .98], [-.5, 1.2], [.35, 1.1], [.2, .8], [-.3, .5]], M.furD, { tex: furTex }); D.belt(N)(F); },
    belt: R => F => F.tp([[-1.02, .02], [1.02, .02], [1.02, F.big ? .16 : .15], [-1.02, F.big ? .16 : .15]], R, { flat: F.big ? 0 : 1 }),
    sash: N => F => { F.tp([[-1, .95], [-.55, 1.06], [1.02, .28], [1, 0], [.8, .02]], N); },
    cross: F => { F.tp([[-1, .9], [-.65, 1.04], [.95, .2], [.9, .02]], M.white); F.tp([[.95, .92], [.6, 1.04], [-.95, .2], [-.95, .04]], M.white); if (F.big) F.G.ell(F.t(0, .5), 2.4, 2.4, M.gold); },
    btn: F => { for (let i = 0; i < (F.big ? 5 : 3); i++) { const q = F.t(.28, .85 - i * (F.big ? .17 : .28)); F.G.px(q[0], q[1], M.gold[3]); if (F.big) F.G.px(q[0] + 1, q[1], M.gold[2]); } },
    web: (R) => F => { F.tp([[-.75, .98], [-.45, 1.04], [-.35, .15], [-.65, .15]], R); F.tp([[.45, 1.04], [.75, .98], [.7, .15], [.42, .15]], R); D.belt(R)(F); if (F.big) [[-.7], [.05], [.65]].forEach(u => F.tp([[u[0] - .24, .02], [u[0] + .24, .02], [u[0] + .24, .3], [u[0] - .24, .3]], R)); },
    vest: (R) => F => { F.tp([[-1.12, .1], [-1.12, .82], [-.7, 1.05], [.65, 1.05], [1.12, .82], [1.12, .1]], R, { tex: F.big ? camoTex : null }); const p = F.big ? [[-.75, .12], [-.1, .12], [.55, .12]] : [[-.5, .12], [.5, .12]]; p.forEach(a => F.tp([[a[0] - .28, a[1]], [a[0] + .28, a[1]], [a[0] + .28, a[1] + .36], [a[0] - .28, a[1] + .36]], M.camoD)); if (F.big) { F.G.line(F.t(-.7, .72), F.t(.7, .72), R[1]); F.tp([[-.85, .6], [-.5, .6], [-.5, .95], [-.85, .95]], M.black); } }
  };
  const seq = (...f) => F => f.forEach(g => g && g(F));
  const BK = {
    cape: N => F => { const { G, hip, P, ps } = F, a = F.t(-.7, 1.02), b = F.t(.3, 1.02), s = ps.fN[0] < -.5 || ps.lean > .2 ? 1 : 0; G.poly([a, b, [hip[0] + P.wh * .2, hip[1] + P.leg * .5], [hip[0] - P.wh * (1.5 + s * .9), hip[1] + P.leg * (.62 - s * .15)], [hip[0] - P.wh * (1.75 + s), hip[1] + P.leg * .3]], N, { v: -.25 }); },
    quiver: (R, n) => F => { const a = F.t(-1.5, .25), b = F.t(-1.15, 1.15); for (let i = 0; i < 3; i++) { const q = [b[0] + (i - 1) * F.k * 1.1, b[1] - F.k * (2 + i % 2)]; F.G.line(b, q, M.wood[3]); F.G.cap(q, F.k * .55, [q[0], q[1] - F.k * .8], F.k * .55, n); } F.G.cap(a, F.k * 1.4, b, F.k * 1.6, R); },
    spears: F => { for (let i = 0; i < 3; i++) { const a = F.t(-1.2 + i * .25, -.1), b = [a[0] + (-3 + i * 1.6) * F.k, a[1] - 15 * F.k]; F.G.bar(a, b, .55 * F.k, M.wood, { t: 3 }); F.G.poly([[b[0] - .8 * F.k, b[1]], [b[0] - .5 * F.k, b[1] - 2.6 * F.k], [b[0] + .8 * F.k, b[1]]], M.stone, { e: 1 }); } },
    pack: (R, s, N, dr) => F => { s = s || 1; F.tp([[-1, .1], [-1, 1], [-1.3 - s * .75, .98], [-1.4 - s * .85, .5], [-1.3 - s * .7, .08]], R); const a = F.t(-1.2 - s * .8, 1.06), b = F.t(-1, 1.12); F.G.cap(a, F.k * .95, b, F.k * .95, N || M.khaki); if (dr) drop(F.G, F.t(-1.25 - s * .3, .52), F.big ? 3.6 : .8); },
    pavise: N => F => { F.tp([[-.6, -.45], [-.55, 1.25], [-1.3, 1.5], [-2.3, 1.2], [-2.35, -.5], [-1.4, -.75]], N, { v: -.1 }); F.tp([[-1.3, 1.3], [-1.65, 1.3], [-1.7, -.55], [-1.3, -.55]], M.linen); },
    tube: F => { const a = F.t(-1.8, .15), b = F.t(-.5, 1.75); F.G.cap(a, F.k * 1.25, b, F.k * 1.25, M.olive); F.G.cap(b, F.k * 1.6, [b[0] + F.k * .5, b[1] - F.k * .7], F.k * 1.6, M.camoD); }
  };
  const SH = {
    hide: N => F => { const q = F.hF, k = F.k; F.G.ell([q[0] + .6 * k, q[1]], 3.4 * k, 4.2 * k, M.fur, { ol: true, tex: F.big ? furTex : null }); F.G.ell([q[0] + .6 * k, q[1]], 1.5 * k, 1.9 * k, N, { ol: false }); },
    tower: N => F => { const q = F.hF, k = F.k, x = q[0] + .3 * k, y = q[1] + .6 * k; F.G.poly([[x - 3 * k, y - 6.6 * k], [x, y - 7.2 * k], [x + 3 * k, y - 6.6 * k], [x + 3.5 * k, y], [x + 3 * k, y + 6.6 * k], [x, y + 7.2 * k], [x - 3 * k, y + 6.6 * k], [x - 3.4 * k, y]], M.bronze, { ol: true }); F.G.poly([[x - 2.3 * k, y - 5.8 * k], [x, y - 6.3 * k], [x + 2.3 * k, y - 5.8 * k], [x + 2.7 * k, y], [x + 2.3 * k, y + 5.8 * k], [x, y + 6.3 * k], [x - 2.3 * k, y + 5.8 * k], [x - 2.6 * k, y]], N, { ol: false }); F.G.line([x, y - 5 * k], [x, y + 5 * k], M.bronze[3]); F.G.ell([x, y], 1.5 * k, 1.5 * k, M.bronze); },
    round: N => F => { const q = F.hF, k = F.k; F.G.ell(q, 5 * k, 5.4 * k, M.bronze, { ol: true }); F.G.ell(q, 3.9 * k, 4.3 * k, N, { ol: false }); if (F.big) { for (let i = -1; i < 2; i++) F.G.poly([[q[0] - 7, q[1] + i * 5 + 1], [q[0] - 3, q[1] + i * 5 - 2], [q[0] + 1, q[1] + i * 5 + 1], [q[0] + 5, q[1] + i * 5 - 2], [q[0] + 7, q[1] + i * 5], [q[0] + 5, q[1] + i * 5 + 1], [q[0] + 1, q[1] + i * 5 + 3], [q[0] - 3, q[1] + i * 5]], M.linen, { flat: 1, ol: false }); } else F.G.ell(q, 1.2, 1.2, M.linen, { ol: false }); },
    heater: N => F => { const q = F.hF, k = F.k, x = q[0], y = q[1]; F.G.poly([[x - 3.4 * k, y - 4 * k], [x, y - 4.6 * k], [x + 3.4 * k, y - 4 * k], [x + 3.2 * k, y + .6 * k], [x + 1.6 * k, y + 3.8 * k], [x, y + 5 * k], [x - 1.7 * k, y + 3.8 * k], [x - 3.2 * k, y + .6 * k]], N, { ol: true }); F.G.poly([[x - 3.2 * k, y - 1.6 * k], [x + 3.2 * k, y + 1 * k], [x + 2.6 * k, y + 2.4 * k], [x - 3.2 * k, y + .2 * k]], M.linen, { ol: false }); }
  };

  // ───────── 옷차림 표 (시대 × 병과) ─────────
  function outfit(cls, era, N, o) {
    const f = o.face | 0, sex = o.sex === 'f' || o.sex === '여' || o.sex === 1 ? 1 : 0, skin = SKIN[Math.floor(hash(f, 1) * 4)], hair = HAIR[Math.floor(hash(f, 2) * 6)];
    const B = { skin, hair, hs: sex ? 'long' : 'short', arm: skin, tor: M.linen, leg: { r: skin, b: M.leather } }, X = p => Object.assign(B, p), beard = !sex && hash(f, 3) > .5 ? 1 : 0, c = cls;
    const boss = o.boss, cape = boss ? BK.cape(N) : null;
    if (era === 0) {
      X({ hs: 'wild', beard, tor: M.fur, tex: furTex, leg: { r: skin, b: M.furD, bh: .3 }, skirt: { r: M.fur, l: .42, plain: 1 }, deco: D.fur(N), hat: HT.band(N) });
      if (c === 'melee') return X({ act: 'swing', wpn: W.club, fat: 1.12, pad: M.furD });
      if (c === 'guard') return X({ act: 'thrust', wpn: W.spear(15, M.stone, 8), shield: SH.hide(N) });
      if (c === 'range') return X({ act: 'toss', wpn: W.javelin, back: BK.spears, tor: skin, tex: null, deco: F => { D.sash(M.fur)(F); D.belt(N)(F); } });
      if (c === 'fast') return X({ act: 'toss', wpn: W.javelin, tor: skin, tex: null, skirt: { r: M.fur, l: .3 }, deco: D.belt(N), dog: 1, runlean: 1 });
      if (c === 'siege') return X({ act: 'swing', wpn: W.torch, deco: F => { D.fur(N)(F); const q = F.t(-1.1, -.1); F.G.ell(q, 2.2 * F.k, 2.3 * F.k, M.red, { v: -.3 }); F.G.line([q[0] - 1.6 * F.k, q[1] - 1.7 * F.k], [q[0] + 1.6 * F.k, q[1] - 1.7 * F.k], M.fire[3]); } });
      return X({ act: 'heal', wpn: W.bowl, tor: M.linen, tex: null, skirt: { r: M.linen, l: .8, w: 1.4, trim: N }, hs: sex ? 'long' : 'wild', deco: F => { D.belt(N)(F); for (let i = 0; i < 5; i++) F.G.px(...F.t(-.5 + i * .28, .9 - Math.sin(i / 4 * 3.1) * .22), M.bone[4]); F.G.ell(F.t(-1, .05), 1.9 * F.k, 2 * F.k, M.green); }, post: null });
    }
    if (era === 1) {
      X({ arm: skin, tor: M.linen, skirt: { r: M.linen, l: .5, trim: N }, leg: { r: skin, b: M.leather, bh: .25 } });
      const cu = F => { F.tp([[-1.04, .2], [-1.04, .9], [-.6, 1.05], [.6, 1.05], [1.04, .9], [1.04, .2]], M.bronze); if (F.big) { F.G.line(F.t(-.6, .62), F.t(-.05, .58), M.bronze[1]); F.G.line(F.t(.1, .58), F.t(.75, .62), M.bronze[1]); F.G.line(F.t(.05, .58), F.t(.05, .25), M.bronze[1]); } D.belt(N)(F); };
      if (c === 'melee') return X({ act: 'swing', wpn: W.sword(8, M.iron), shield: SH.tower(N), hat: HT.bronze(N), tor: M.iron, tex: mailTex, skirt: { r: N, l: .5 }, deco: D.belt(M.leather), back: cape });
      if (c === 'guard') return X({ act: 'thrust', wpn: W.spear(16, M.bronze, 9), shield: SH.round(N), hat: HT.bronze(N, 1), deco: cu, leg: { r: skin, s: M.bronze, b: M.leather, bh: .1 }, back: cape });
      if (c === 'range') return X({ act: 'bow', wpn: W.bow, back: BK.quiver(M.leather, N), hat: HT.cap(N), skirt: { r: M.linen, l: .45, trim: N }, deco: seq(D.sash(M.leather), D.belt(N)), beard });
      if (c === 'fast') return X({ act: 'thrust', wpn: W.spear(13, M.iron, 7), hat: HT.bronze(N), deco: cu, horse: 1, seat: 1, back: BK.cape(N) });
      if (c === 'siege') return X({ act: 'sling', wpn: W.sling, tor: M.linen, deco: F => { D.sash(M.leather)(F); D.belt(N)(F); const q = F.t(-1.15, 0); F.G.ell(q, 2.3 * F.k, 2.2 * F.k, M.leather); F.G.ell([q[0], q[1] - 1.6 * F.k], 1.1 * F.k, .9 * F.k, M.stone); }, beard, hat: HT.band(N) });
      return X({ act: 'heal', wpn: W.roll, tor: M.white, arm: M.white, fore: skin, skirt: { r: M.white, l: .86, w: 1.45, trim: N }, hs: sex ? 'bun' : 'short', beard: sex ? 0 : 2, deco: F => { F.tp([[-1, .9], [-.5, 1.06], [1.04, .3], [1.04, -.1], [.5, 0]], N); F.G.cap(F.t(-1.2, .1), 1.3 * F.k, F.t(-1, .5), 1.3 * F.k, M.leather); } });
    }
    if (era === 2) {
      if (c === 'melee') return X({ act: 'swing', wpn: W.sword(11), shield: SH.heater(N), hat: HT.great(boss ? N : null), hs: 'none', arm: M.iron, tor: N, fore: M.iron, hand: M.iron, leg: { r: M.iron, b: M.iron, kp: M.steel }, skirt: { r: N, l: .62 }, deco: F => { D.belt(M.leather)(F); F.big && F.tp([[-.18, .2], [.3, .2], [.3, 1], [-.18, 1]], M.linen); }, back: cape, pad: M.steel });
      if (c === 'guard') return X({ act: 'pike', idle: 'thrust', two: 6, wpn: W.spear(19, M.steel, 8, N), hat: HT.kettle(), tor: M.khaki, arm: M.khaki, tex: G0quilt, leg: { r: N, b: M.leather, bh: .3 }, skirt: { r: M.khaki, l: .4 }, deco: F => { F.tp([[-1.04, .3], [-1.04, .9], [-.6, 1.06], [.6, 1.06], [1.04, .9], [1.04, .3]], M.steel); D.belt(N)(F); }, beard });
      if (c === 'range') return X({ act: 'gun', two: 5, wpn: W.xbow, back: BK.pavise(N), hat: HT.hood(M.iron), hs: 'none', tor: M.brown, arm: M.brown, leg: { r: M.khaki, b: M.leather }, skirt: { r: M.brown, l: .42 }, deco: D.belt(N), neck: M.iron });
      if (c === 'fast') return X({ act: 'thrust', wpn: W.spear(17, M.steel, 7, N), hat: HT.great(N), hs: 'none', arm: M.steel, tor: N, hand: M.iron, leg: { r: M.steel, b: M.steel }, pad: M.steel, horse: 2, seat: 2, shield: null, deco: D.belt(M.leather) });
      if (c === 'medic') return X({ act: 'heal', wpn: W.jar, tor: M.brown, arm: M.brown, sl: 1.3, skirt: { r: M.brown, l: .92, w: 1.45 }, hs: sex ? 'none' : 'none', hat: sex ? seq(HT.hood(M.brown)) : HT.tonsure, deco: F => { F.tp([[-1.05, .85], [-.7, 1.2], [.7, 1.16], [1, .9], [.4, .75], [-.4, .7]], M.brown, { v: -.2 }); D.belt(M.linen)(F); F.G.bar(F.t(.4, .05), [F.t(.4, 0)[0], F.t(.4, 0)[1] + 5 * F.k], .7 * F.k, M.linen); F.G.ell(F.t(-1.05, 0), 1.8 * F.k, 1.9 * F.k, N); }, beard: 0 });
      return X({ act: 'swing', tor: N, arm: M.linen, hat: HT.hood(M.brown), hs: 'none', leg: { r: M.brown, b: M.leather }, skirt: { r: N, l: .35 }, deco: D.belt(M.leather), veh: 'treb' });
    }
    if (era === 3) {
      const coat = { tor: N, arm: N, fore: N, skirt: { r: N, l: .55, w: 1.45 }, leg: { r: M.linen, s: M.white, b: M.black, bh: .2 } }, lapel = F => { F.tp([[.02, .1], [.62, .1], [.5, 1.02], [.12, 1.02]], M.linen); D.btn(F); };
      if (c === 'melee') return X(Object.assign(coat, { act: 'pike', idle: 'gun', two: 5, wpn: W.musket({ l: 13, bay: 1 }), hat: HT.tricorne(N), hs: sex ? 'long' : 'braid', deco: seq(lapel, D.sash(M.white)), back: cape }));
      if (c === 'guard') return X(Object.assign(coat, { act: 'toss', hat: HT.mitre(N), deco: seq(lapel, D.sash(M.white), D.belt(M.white)), wpn: F => { const q = F.hN, k = F.k, j = F.ps.phase, h = j === 3 ? [q[0] + 8 * k, q[1] - 2 * k] : j === 4 ? null : [q[0] + .8 * k, q[1] - 1.8 * k]; if (!h) return; F.G.ell(h, 1.9 * k, 1.9 * k, M.black); F.G.fx.push(() => { const s = [h[0] + 1 * k, h[1] - 2.6 * k]; F.G.set(Math.round(s[0]), Math.round(s[1]), [255, 240, 150]); F.G.set(Math.round(s[0]) + 1, Math.round(s[1]) - 1, [255, 150, 50]); if (F.big) F1.puff(F.G, [s[0] + 2, s[1] - 5], 2.5); }); }, back: F => { const a = F.t(-1.6, -.5), b = F.t(-.9, 1.9); F.G.bar(a, b, 1.1 * F.k, M.wood); F.G.bar(b, [b[0] + .8 * F.k, b[1] - 3 * F.k], .5 * F.k, M.steel, { t: 3 }); }, fat: 1.1 }));
      if (c === 'range') return X({ act: 'gun', two: 5, wpn: W.musket({ l: 13, match: 1, smoke: 1 }), hat: HT.plume(N), hs: 'long', beard, tor: M.leather, arm: N, sl: 1.35, leg: { r: N, s: M.linen, b: M.leather, bh: .2, f: 1.35 }, skirt: { r: M.leather, l: .22 }, deco: F => { D.sash(M.brown)(F); for (let i = 0; i < 4; i++) { const q = F.t(-.55 + i * .42, .8 - i * .2); F.G.cap(q, .55 * F.k, [q[0], q[1] + 1.6 * F.k], .6 * F.k, M.wood); } }, post: F => { if (F.ps.phase == null || F.ps.phase > 4 || F.ps.free) return; const a = F.w(7, .8); F.G.bar(a, [a[0] + .5 * F.k, F.gy], .6 * F.k, M.wood, { t: 3 }); F.G.line([a[0] - 1.4 * F.k, a[1] - 1 * F.k], a, M.iron[3]); F.G.line([a[0] + 1.4 * F.k, a[1] - 1 * F.k], a, M.iron[3]); } });
      if (c === 'fast') return X(Object.assign(coat, { act: 'swing', wpn: W.sabre, hat: HT.tricorne(N), hs: 'braid', leg: { r: M.linen, b: M.black, bh: .8 }, deco: seq(lapel, D.sash(M.white)), horse: 1, seat: 2, back: F => { const a = F.t(-1.3, -.4), b = F.t(-1.1, 1.5); F.G.bar(a, b, 1 * F.k, M.wood); F.G.bar(b, [b[0], b[1] - 3 * F.k], .5 * F.k, M.iron, { t: 3 }); } }));
      if (c === 'medic') return X({ act: 'heal', wpn: W.saw, tor: M.brown, arm: M.linen, fore: skin, skirt: { r: M.brown, l: .45 }, leg: { r: M.brown, s: M.white, b: M.black, bh: .15 }, hat: sex ? HT.nurse : HT.cap(M.brown), beard, deco: F => { const { G, hip, P } = F; F.tp([[-.55, .05], [-.5, .85], [.7, .85], [.8, .05]], M.white); G.poly([F.t(-.75, .1), F.t(.95, .1), [hip[0] + P.wh * 1.15, hip[1] + P.leg * .62], [hip[0] - P.wh * .8, hip[1] + P.leg * .62]], M.white); G.ell([hip[0] + P.wh * .3, hip[1] + P.leg * .3], 1.3 * F.k, 1 * F.k, M.red, { ol: false, v: -.2 }); if (F.big) { G.ell([hip[0] - 2, hip[1] + 5], 2, 1.5, M.red, { ol: false }); } D.belt(N)(F); G.poly([[hip[0] - P.wh * 2.2, hip[1] + 1 * F.k], [hip[0] - P.wh * .9, hip[1] + 1 * F.k], [hip[0] - P.wh * .9, hip[1] + 4.4 * F.k], [hip[0] - P.wh * 2.2, hip[1] + 4.4 * F.k]], M.leather); } });
      return X(Object.assign(coat, { act: 'gun', hat: HT.tricorne(N), hs: 'braid', deco: lapel, veh: 'cannon' }));
    }
    if (era === 4) {
      if (c === 'melee') return X({ act: 'pike', idle: 'gun', two: 5, wpn: W.musket({ l: 13, bay: 1 }), hat: HT.shako(N), tor: N, arm: N, leg: { r: M.white, b: M.black, bh: .3 }, skirt: { r: N, l: .18 }, deco: D.cross, back: BK.pack(M.brown, .7, M.gray), pad: M.gold });
      if (c === 'guard') return X({ act: 'gun', two: 5, kneel: 1, wpn: W.musket({ l: 13, smoke: 1, bay: 1, shoot: 1 }), hat: HT.kepi(M.blue, N), tor: M.gray, arm: M.gray, leg: { r: M.blue, b: M.black }, skirt: { r: M.gray, l: .5 }, deco: seq(D.sash(M.white), D.belt(N), D.btn), back: BK.pack(M.brown, .8, N), gabion: 1, beard });
      if (c === 'range') return X({ act: 'gun', two: 5.5, wpn: W.musket({ l: 15.5, smoke: 1, scope: 0, belt: 1 }), hat: HT.kepi(M.dkgreen, N), tor: M.dkgreen, arm: M.dkgreen, leg: { r: M.gray, b: M.black, bh: .5 }, skirt: { r: M.dkgreen, l: .42 }, deco: seq(D.sash(M.leather), D.belt(M.leather), D.btn), band: N, beard: beard * 2 });
      if (c === 'fast') return X({ act: 'swing', wpn: W.sabre, hat: HT.shako(N, 1), tor: N, arm: N, leg: { r: M.gray, b: M.black, bh: .7 }, deco: F => { for (let i = 0; i < 4; i++) F.G.line(F.t(-.6, .85 - i * .2), F.t(.75, .85 - i * .2), M.gold[3]); D.belt(M.white)(F); }, horse: 1, seat: 2, pad: M.gold });
      if (c === 'medic') return X({ act: 'heal', wpn: W.lantern, tor: M.gray, arm: M.gray, sl: 1.2, band: N, hs: sex || o.sex == null ? 'bun' : 'short', hat: sex || o.sex == null ? HT.nurse : HT.kepi(M.gray, N), skirt: sex || o.sex == null ? { r: M.gray, l: .92, w: 1.6 } : { r: M.gray, l: .4 }, leg: { r: M.gray, b: M.black }, deco: F => { const { hip, P } = F; F.tp([[-.6, .05], [-.45, .9], [.65, .9], [.8, .05]], M.white); F.G.poly([F.t(-.8, .1), F.t(.95, .1), [hip[0] + P.wh * 1.25, hip[1] + P.leg * .75], [hip[0] - P.wh, hip[1] + P.leg * .75]], M.white); drop(F.G, F.t(.15, .6), F.big ? 3.4 : .8); }, post: null });
      return X({ act: 'gun', hat: HT.kepi(N, M.black), tor: N, arm: N, leg: { r: M.gray, b: M.black, bh: .5 }, skirt: { r: N, l: .2 }, deco: seq(D.btn, D.belt(M.white)), veh: 'field' });
    }
    if (era === 5) {
      X({ tor: M.khaki, arm: M.khaki, leg: { r: M.khaki, s: M.olive, b: M.leather, bh: .25 }, skirt: { r: M.khaki, l: .26 }, band: N, hs: 'short' });
      const crew = boss ? HT.peaked(M.khaki, N) : HT.helm5(M.olive, N);
      if (c === 'melee') return X({ act: 'gun', two: 4, wpn: W.smg, hat: crew, deco: F => { D.web(M.leather)(F); const q = F.t(-1, -.05); F.G.poly([[q[0] - 2.4 * F.k, q[1] - 1.6 * F.k], [q[0] + 1.4 * F.k, q[1] - 1.6 * F.k], [q[0] + 1.6 * F.k, q[1] + 2.6 * F.k], [q[0] - 2.4 * F.k, q[1] + 2.6 * F.k]], M.linen); } });
      if (c === 'guard') return X({ act: 'gun', kneel: 1, hat: crew, deco: D.web(M.leather), veh: 'mg' });
      if (c === 'range') return X({ act: 'gun', two: 5, kneel: 1, wpn: W.musket({ l: 14, scope: 1, mag: 1, belt: 1 }), hat: F => { HT.hood(M.olive)(F); for (let i = 0; i < 9; i++) { const u = -1.1 + i * .22; F.G.line(F.h(u, -.7 - Math.sin(i / 8 * 3.1) * .5), F.h(u - .15 + (i % 3) * .15, -1.05 - Math.sin(i / 8 * 3.1) * .6), (i % 2 ? M.green : M.khaki)[2 + i % 2]); } }, hs: 'short', back: BK.cape(M.olive), deco: D.web(M.leather) });
      if (c === 'medic') return X({ act: 'heal', wpn: W.roll, drop: 1, band: M.white, hat: F => { crew(F); drop(F.G, F.h(-.05, -.75), F.big ? 3 : .8); }, deco: F => { D.web(M.leather)(F); [[-1.05], [1.05]].forEach(u => { const q = F.t(u[0], -.1); F.G.poly([[q[0] - 2.2 * F.k, q[1] - 1.8 * F.k], [q[0] + 1.8 * F.k, q[1] - 1.8 * F.k], [q[0] + 1.8 * F.k, q[1] + 2.4 * F.k], [q[0] - 2.2 * F.k, q[1] + 2.4 * F.k]], M.olive); }); F.G.line(F.t(-.8, 1), F.t(.9, .1), M.olive[1]); F.tp([[-1.02, .02], [1.02, .02], [1.02, .15], [-1.02, .15]], N); } });
      return X({ act: 'gun', hat: crew, deco: D.web(M.leather), veh: c === 'fast' ? 'tank5' : 'howitzer' });
    }
    X({ tor: M.camo, arm: M.camo, tex: camoTex, leg: { r: M.camo, b: M.tan, bh: .35, kp: M.camoD }, band: N, hs: 'short', hat: HT.helm6(M.camo, N), deco: D.vest(M.tan), hand: M.black });
    if (!B.leg) return B;
    if (c === 'melee') return X({ act: 'gun', two: 4.5, wpn: W.carbine(0) });
    if (c === 'guard') return X({ act: 'gun', two: 5, wpn: W.carbine(1), fat: 1.18, pad: M.tan, back: seq(BK.tube, BK.pack(M.camoD, .7, M.camoD)) });
    if (c === 'range') return X({ act: 'gun', two: 5.5, kneel: 1, wpn: W.sniper, hat: HT.boonie(M.camo), hand: skin, back: seq(BK.cape(M.camoD)), deco: D.web(M.camoD) });
    if (c === 'medic') return X({ act: 'heal', wpn: W.roll, back: BK.pack(M.camoD, 1.25, M.red === 0 ? 0 : N, 1), hand: M.blue, drop: 1, band: M.white, deco: seq(D.vest(M.tan), D.belt(N)) });
    return X({ act: 'gun', veh: c === 'fast' ? 'mbt' : 'spg' });
  }
  const G0quilt = (x, y) => (x + y) % 5 === 0 || (x - y + 500) % 5 === 0 ? -.45 : 0;

  // ───────── 말·개 ─────────
  function horse(G, ox, gy, z, R, o) {
    const q = (x, y) => [ox + x * z, gy + y * z], P = (a, C, p) => G.poly(a.map(b => q(b[0], b[1])), C, p), t = o.ph, run = o.run, by = run ? -Math.abs(Math.sin(t)) * 3 : (o.br || 0), big = G.big, lw = big ? 1 : 1.5;
    const leg = (x, off, far, hind) => {
      const f = t + off, am = run ? 15 : 0, lf = run ? Math.max(0, Math.sin(f)) * 12 : 0, X = x + (run ? Math.cos(f) * am : hind ? -2 : 1), top = [x, -32 + by], ft = [X, -5 - lf], kn = [(x + X) / 2 + (hind ? -2.5 : 3) + (run ? lf * .35 * (hind ? -1 : 1) : 0), -18 + by - lf * .35], v = far ? -.65 : 0;
      G.cap(q(...top), 5.4 * z * lw * .85, q(...kn), 2.9 * z * lw, R, { v }); G.cap(q(...kn), 2.7 * z * lw, q(...ft), 2 * z * lw, o.sock && !far ? M.white : R, { v }); P([[X - 2.6 * lw, -5 - lf], [X + 2.2 * lw, -5 - lf], [X + 4 * lw, -lf], [X - 3 * lw, -lf]], M.black, { v, e: 1 });
    };
    leg(19, 2.4, 1); leg(-18, 5.4, 1, 1);
    P([[-27, -47 + by], [-35, -44 + by], [-40 - (run ? 6 : 0), -30 + by + (run ? -7 : 0)], [-37 - (run ? 8 : 0), -16 + by + (run ? -10 : 0)], [-33 - (run ? 2 : 0), -26 + by], [-28, -36 + by]], o.mane, { curve: 1 });
    P([[-29, -42 + by], [-25, -52 + by], [-10, -51 + by], [6, -51 + by], [20, -54 + by], [28, -46 + by], [27, -34 + by], [16, -27 + by], [0, -26 + by], [-14, -29 + by], [-26, -30 + by]], R, { curve: 1, e: big ? 3 : 1 });
    const hd = run ? 4 : 0;
    P([[12, -50 + by], [20, -64 + by + hd], [28, -76 + by + hd], [38, -74 + by + hd], [35, -58 + by], [29, -40 + by], [18, -38 + by]], R, { curve: 1 });
    P([[29, -80 + by + hd], [31, -88 + by + hd], [35, -80 + by + hd], [41, -76 + by + hd], [49, -65 + by + hd], [50, -59 + by + hd], [45, -56 + by + hd], [38, -61 + by + hd], [31, -66 + by + hd]], R, { curve: big });
    P([[30, -84 + by + hd], [22, -78 + by + hd], [13, -64 + by], [9, -52 + by], [16, -55 + by], [23, -66 + by + hd], [32, -78 + by + hd]], o.mane, { tex: big ? (x, y) => ((x + y * 2) % 5 < 2 ? -.5 : .1) : null });
    if (big) { G.ell(q(37.5, -72 + by + hd), 1.5, 1.6, M.black, { ol: false }); G.px(...q(37, -73 + by + hd), [255, 255, 255]); G.px(...q(48, -61 + by + hd), R[0]); G.line(q(43, -75 + by + hd), q(40, -61 + by + hd), M.leather[1]); G.line(q(40, -61 + by + hd), q(16, -52 + by), M.leather[1]); } else G.px(...q(37, -72 + by + hd), [30, 20, 34]);
    leg(16, 0, 0); leg(-20, 3.1, 0, 1);
    if (o.capar) { P([[-31, -40 + by], [-27, -54 + by], [0, -52 + by], [21, -56 + by], [30, -46 + by], [29, -18 + by], [20, -13 + by], [10, -17 + by], [0, -13 + by], [-10, -17 + by], [-20, -12 + by], [-32, -17 + by]], o.capar, { tex: big ? x => ((x + 60) % 9 < 3 ? -.45 : 0) : null }); P([[14, -52 + by], [22, -68 + by + hd], [30, -80 + by + hd], [38, -72 + by + hd], [34, -52 + by], [28, -40 + by]], o.capar); if (big) { P([[-31, -21 + by], [-20, -16 + by], [-10, -21 + by], [0, -17 + by], [10, -21 + by], [20, -17 + by], [29, -22 + by], [29, -18 + by], [20, -13 + by], [10, -17 + by], [0, -13 + by], [-10, -17 + by], [-20, -12 + by], [-31, -17 + by]], M.gold); } }
    else P([[-14, -53 + by], [10, -53 + by], [12, -36 + by], [-1, -33 + by], [-16, -36 + by]], o.cloth);
    if (o.saddle) P([[-12, -58 + by], [-9, -53 + by], [6, -53 + by], [10, -58 + by], [10, -49 + by], [-11, -49 + by]], M.leather);
    return by * z;
  }
  function dog(G, ox, gy, z, ph, run) { const q = (x, y) => [ox + x * z, gy + y * z], P = (a, C, o) => G.poly(a.map(b => q(b[0], b[1])), C, o), R = M.fur; [[-8, 2, -.6], [8, 5, -.6], [-6, 0, 0], [10, 3.1, 0]].forEach(l => { const x = l[0] + (run ? Math.cos(ph + l[1]) * 6 : 0), li = run ? Math.max(0, Math.sin(ph + l[1])) * 4 : 0; G.cap(q(l[0], -9), 2.4 * z * 1.1, q(x, -1.5 - li), 1.5 * z * 1.2, R, { v: l[2] }); }); P([[-11, -15], [9, -17], [14, -13], [11, -7], [2, -8], [-8, -7], [-12, -10]], R, { curve: G.big }); G.cap(q(-11, -13), 1.6 * z, q(-18, -20), 1.3 * z, R); P([[8, -14], [10, -23], [11, -27], [14, -22], [17, -20], [24, -17], [23, -14], [16, -13]], R); G.px(...q(16, -18), [25, 16, 30]); G.px(...q(23, -17), [25, 16, 30]); }

  // ───────── 탈것·큰 무기 (128x96 기준 좌표, 바퀴 바닥 y=0) ─────────
  function wheel(G, c, r, a, R, sp) { G.ell(c, r, r, R, { ol: true }); if (r > 5) { G.ell(c, r * .74, r * .74, [[24, 16, 30], [40, 30, 44], [52, 40, 50], [60, 48, 56], [60, 48, 56]], { flat: 1, ol: false }); for (let i = 0; i < sp; i++) { const t = a + i * Math.PI * 2 / sp; G.bar(c, [c[0] + Math.cos(t) * r * .8, c[1] + Math.sin(t) * r * .8], r > 9 ? 2.2 : 1, R); } G.ell(c, r * .25, r * .25, M.iron); } else if (r > 2.5) { G.ell(c, r * .55, r * .55, R, { v: -1, ol: false }); G.px(c[0], c[1], M.iron[3]); } }
  function vehicle(G, kind, N, z, ox, gy, S, O) { // S:{ph, atk(0~5|null), hurt, dead, run, br}
    const big = G.big, j = S.atk, rec = j === 3 ? -6 : j === 4 ? -3 : 0, q = (x, y) => [ox + (x + (S.sh || 0)) * z, gy + y * z], P = (a, C, o) => G.poly(a.map(b => q(b[0], b[1])), C, o), B = (a, b, w, C, o) => G.bar(q(...a), q(...b), w * z, C, o), a = S.ph;
    const crew = (x, act, dz) => { const pp = big ? Object.assign({}, PB) : Object.assign({}, PU), ps = pose(act || 'gun', S.run ? (big ? 'run' : 'walk') : 'idle', S.i | 0, S.n || 4); ps.free = 1; ps.hN = [.7, j != null && j < 3 ? .1 : .35]; ps.hF = [.7, .3]; if (j === 3) { ps.lean = -.12; ps.hN = [-.1, -.5]; } figure(G, pp, ps, Object.assign({}, O, { wpn: null, two: null, back: null, shield: null }), ox + x * z, gy + (dz || 0)); };
    const shot = (t, smoke, s) => { if (j === 3 || j === 4) G.fx.push(() => flash(G, q(...t), big ? 1 : .4, j, smoke, s, big)); };
    const wreck = S.dead;
    if (kind === 'treb') {
      const arm = j == null ? -35 : [-30, -40, -42, 75, 95, 40][j], ar = rad(180 - arm), px = 4, py = -52; // 팔: 뒤로 눕혔다가 넘어감
      if (!wreck) crew(-40, 'gun');
      const lng = [px + Math.cos(ar) * 42 * 1, py - Math.sin(ar) * 42 * -1], th = rad(j == null ? 152 : [152, 150, 149, 285, 300, 200][j]), tip = [px + Math.cos(th) * 40, py + Math.sin(th) * 40], sh = [px - Math.cos(th) * 14, py - Math.sin(th) * 14];
      B([-22, -4], [px, py], 4, M.wood, { v: -.5 }); B([30, -4], [px, py], 4, M.wood, { v: -.5 });
      B([-30, -5], [36, -5], 5, M.wood); B([px, py], tip, 3.4, M.wood); B([px, py], sh, 5, M.wood);
      const bx = sh[0], yy = sh[1]; P([[bx - 9, yy + 3], [bx + 9, yy + 3], [bx + 8, yy + 19], [bx - 8, yy + 19]], M.stone); P([[bx - 9, yy + 7], [bx + 9, yy + 7], [bx + 9, yy + 11], [bx - 9, yy + 11]], N);
      B([-16, -4], [px, py], 4.4, M.wood); B([24, -4], [px, py], 4.4, M.wood); G.ell(q(px, py), 3.6 * z, 3.6 * z, M.iron);
      if (j == null || j < 3) { G.line(q(...tip), q(tip[0] + 8, -4), M.linen[2]); G.ell(q(tip[0] + 10, -7), 5 * z, 4.6 * z, M.stone); } else { const e = [tip[0] + (j === 3 ? 12 : 8), tip[1] + (j === 3 ? -8 : 6)]; G.line(q(...tip), q(...e), M.linen[3]); if (j === 3) G.fx.push(() => G.ell(q(e[0] + 8, e[1] + 2), 5 * z, 4.6 * z, M.stone, { ol: false })); }
      [[-24], [30]].forEach(w => wheel(G, q(w[0], -6), 6 * z * (big ? 1 : 1.1), a, M.wood, 4));
    } else if (kind === 'cannon' || kind === 'field') {
      const st = kind === 'field', C = st ? M.black : M.bronze, r = rec; if (!wreck) crew(-30, 'gun');
      B([-24 + r, -3], [12 + r, -20], 6, st ? M.dkgreen : M.wood);
      if (wreck) G.rot && 0; const ty = wreck ? -14 : -30, by = wreck ? -12 : -24;
      P([[-8 + r, by - 6], [2 + r, by - 7], [st ? 48 : 40 + r, ty - (st ? 2.4 : 4)], [st ? 48 : 42 + r, ty + (st ? 3 : 5)], [2 + r, by + 6], [-8 + r, by + 5]], C);
      if (st) { P([[8 + r, -40], [12 + r, -41], [15 + r, -10], [11 + r, -9]], M.dkgreen); P([[-13 + r, by - 4], [-6 + r, by - 5], [-6 + r, by + 5], [-13 + r, by + 4]], M.iron); } else { P([[37 + r, ty - 5.4], [42 + r, ty - 5.6], [43 + r, ty + 6], [38 + r, ty + 6]], C); G.ell(q(-10 + r, by), 3 * z, 3 * z, C); if (big) { B([8 + r, by - 7], [8 + r, by + 6], 2, C, { v: .5 }); B([20 + r, -32], [20 + r, -21], 2, C, { v: .5 }); } }
      if (N) P([[-20 + r, -10], [-12 + r, -13], [-11 + r, -8], [-19 + r, -5]], N); wheel(G, q(8 + r, -14), 14 * z, a + (j === 3 ? -.4 : 0), st ? M.dkgreen : M.wood, big ? 10 : 6); shot([st ? 50 : 44, ty], 1, st ? 1.4 : 1.7);
    } else if (kind === 'howitzer') {
      const C = M.olive, r = rec; if (!wreck) crew(-34, 'gun'); B([-40, -2], [6, -17], 5, C, { v: -.4 }); B([-44, -3], [-36, 0], 6, M.iron);
      const e = wreck ? [40, -10] : [42 + r * .8, -52 - r * .5], s = wreck ? [-4, -14] : [-10 + r, -21 - r * .4]; B(s, [s[0] + (e[0] - s[0]) * .42, s[1] + (e[1] - s[1]) * .42], 11, C); B([s[0] + 8, s[1] - 4], e, 6, C); B([e[0] - 5, e[1] + 3], [e[0] + 3, e[1] - 2], 9, M.iron);
      P([[2, -44], [8, -47], [18, -14], [12, -8], [4, -10]], C); P([[6, -36], [10, -37], [12, -29], [8, -28]], N); wheel(G, q(8, -12), 12 * z, a, M.black, 0); G.ell(q(8, -12), 6 * z, 6 * z, C); shot([e[0] + 5, e[1] - 3], 1, 1.5);
    } else if (kind === 'mg') {
      if (!wreck) { const ps = pose('gun', j != null ? 'attack' : S.run ? 'walk' : S.hurt ? 'hurt' : 'idle', S.i | 0, S.n || 4, !S.run); ps.free = 1; if (!S.run) { ps.hN = [.75, .32]; ps.hF = [.72, .34]; ps.lean = .16; } figure(G, big ? PB : PU, ps, Object.assign({}, O, { wpn: null }), ox - 19 * z, gy); }
      const y = -30, r = j === 3 ? -2 : j === 4 ? -1 : 0; B([14, y + 3], [2, -1], 3, M.iron); B([14, y + 3], [28, -1], 3, M.iron); B([14, y + 3], [15, -4], 2.6, M.iron, { v: -.5 });
      P([[-6 + r, y - 5], [12 + r, y - 5], [12 + r, y + 5], [-6 + r, y + 5]], M.iron); P([[12 + r, y - 5], [38 + r, y - 5], [39 + r, y], [38 + r, y + 5], [12 + r, y + 5]], M.olive); if (big) for (let i = 17; i < 36; i += 4) G.line(q(i + r, y - 4), q(i + r, y + 4), M.olive[1]); B([38 + r, y], [44 + r, y], 3, M.black);
      P([[2, y + 6], [11, y + 6], [11, y + 15], [2, y + 15]], N); if (big) { B([-2, y + 2], [4, y + 9], 3, M.gold); }
      [[20, -4, 10], [36, -4, 10], [28, -11, 10], [44, -10, 8]].forEach(b => G.ell(q(b[0], b[1]), b[2] * z, 4.8 * z, M.khaki, { ol: true })); shot([45, y], 0, .9);
      if (j === 4) G.fx.push(() => flash(G, q(45, y), big ? .7 : .3, 3, 0, 1, big));
    } else { // 전차·자주포
      const mb = kind === 'mbt', sp = kind === 'spg', T5 = kind === 'tank5', C = T5 ? M.olive : M.camoD, C2 = mb ? M.camo : sp ? M.camo : M.olive, bb = S.run ? Math.round(Math.sin(a * 2)) : (S.br || 0) * .7, r = rec * .6, tx = big && !T5 ? camoTex : null, w = 50, h = (y) => y + bb;
      // 바퀴띠
      P([[-w, -9], [-w + 5, -17], [w - 6, -17], [w, -10], [w - 9, -1], [-w + 9, -1]], M.black, { curve: 0 });
      const n = T5 ? 5 : 7; for (let i = 0; i < n; i++) wheel(G, q(-w + 14 + i * (w * 2 - 28) / (n - 1), -7.5), (T5 ? 7.4 : 5.8) * z, a, C, 0);
      if (big) for (let i = 0; i < 25; i++) { const x = -w + 6 + ((i * 4 + (S.run ? a * 4 : 0)) % 90); G.px(...q(x, -1.2), M.iron[2]); G.px(...q(x, -16.2), M.iron[1]); }
      // 차체
      if (T5) { P([[-w + 1, h(-17)], [-w + 4, h(-29)], [28, h(-30)], [w - 4, h(-21)], [w - 2, h(-16)]], C2); P([[-w - 1, h(-18)], [w - 1, h(-18)], [w - 1, h(-15)], [-w - 1, h(-15)]], C, { v: .2 }); }
      else { P([[-w - 1, h(-13)], [-w + 1, h(-26)], [30, h(-26)], [w + 3, h(-18)], [w, h(-12)]], C2, { tex: tx }); if (big) for (let i = 0; i < 6; i++) B([-w + 14 + i * 15, h(-20)], [-w + 14 + i * 15, h(-12)], 1, C, { t: 1 }); }
      const el = wreck ? 8 : 0; // 포탑
      if (T5) { B([18, h(-39) + el * .4], [58 + r, h(-40) + el * 1.6], 5, C); B([52 + r, h(-40) + el * 1.5], [59 + r, h(-40) + el * 1.6], 7, C); P([[-20, h(-29)], [-23, h(-41)], [-14, h(-49)], [12, h(-49)], [22, h(-42)], [22, h(-30)]], C2, { curve: big }); P([[-10, h(-48)], [-9, h(-54)], [3, h(-54)], [4, h(-48)]], C); P([[-12, h(-44)], [2, h(-44)], [2, h(-34)], [-12, h(-34)]], N); if (big) P([[-9, h(-35)], [-5, h(-43)], [-1, h(-43)], [-5, h(-35)]], N, { v: 1, ol: false, flat: 1 }); P([[-w + 6, h(-29)], [-w + 6, h(-36)], [-30, h(-36)], [-29, h(-29)]], M.khaki); }
      else if (mb) { B([22, h(-36) + el * .4], [68 + r, h(-37) + el * 1.8], 4.6, C); B([38 + r, h(-36.4) + el * .8], [46 + r, h(-36.6) + el], 7, C); P([[-34, h(-28)], [-37, h(-39)], [-28, h(-44)], [6, h(-45)], [32, h(-36)], [26, h(-27)]], C2, { tex: tx }); P([[-6, h(-44)], [-5, h(-50)], [6, h(-50)], [8, h(-44)]], M.black); B([6, h(-49)], [16, h(-50)], 1.6, M.black); P([[-32, h(-40)], [-22, h(-41)], [-22, h(-31)], [-32, h(-30)]], N); B([-30, h(-43)], [-34, h(-66)], .8, M.black, { t: 2 }); }
      else { const e = wreck ? [58, h(-30)] : [54 + r, h(-70) - r]; B([10, h(-44)], e, 5.4, C); B([e[0] - 5, e[1] + 3], [e[0] + 3, e[1] - 2.4], 8.5, C); P([[-46, h(-25)], [-47, h(-50)], [-40, h(-55)], [2, h(-55)], [16, h(-44)], [18, h(-25)]], C2, { tex: tx }); P([[-40, h(-48)], [-28, h(-48)], [-28, h(-35)], [-40, h(-35)]], N); P([[-18, h(-54)], [-17, h(-59)], [-6, h(-59)], [-5, h(-54)]], M.black); if (big) { B([-20, h(-46)], [-20, h(-30)], 1, C, { t: 1 }); B([-20, h(-30)], [10, h(-30)], 1, C, { t: 1 }); } if (S.run) 0; shot([e[0] + 5, e[1] - 3], 1, 1.6); }
      if (!sp) shot([(T5 ? 61 : 70) + r * .5, h(T5 ? -40 : -37)], 1, T5 ? 1.2 : 1.25);
      if (S.run) G.fx.push(() => { F1.puff(G, q(-w - 6, -5), 4 * z); F1.puff(G, q(-w - 11, -9 - (S.i % 2) * 2), 2.6 * z); });
    }
    if (S.smoke) G.fx.push(() => { const K2 = [[20, 18, 30], [36, 34, 48], [56, 54, 68], [82, 80, 92], [104, 102, 112]]; for (let i = 0; i < 5; i++) G.ell(q(-6 + Math.sin(i * 2 + S.i) * 5, -40 - i * 9), (5 + i * 1.7) * z, (4.6 + i * 1.3) * z, K2, { ol: false }); flameNow(G, q(-8, -26), 1.5 * z, S.i | 0); flameNow(G, q(8, -24), 1.1 * z, (S.i | 0) + 1); });
  }

  // ───────── 한 장 그리기 ─────────
  const HC = ['#7a4a2a', '#5a3524', '#8f6a44', '#4a3a40'].map(c => ramp(c));
  function frame(cls, era, N, o, mode, i, n, big) {
    const w = big ? 128 : 32, h = big ? 96 : 32, G = new Pix(w, h, big), gy = big ? 90 : 30, O = outfit(cls, era, N, o), P = big ? PB : PU;
    const ph = i / n * Math.PI * 2, run = mode === 'walk' || mode === 'run', atkJ = mode === 'attack' ? (n === 4 ? [1, 3, 4, 5][i] : i) : null, br = mode === 'idle' ? [0, 0, 1, 1][i % 4] : 0;
    if (O.veh) {
      const z = big ? (O.veh === 'mbt' ? .8 : O.veh === 'spg' || O.veh === 'tank5' ? .86 : O.veh === 'treb' ? 1 : .94) : (O.veh === 'treb' ? .3 : O.veh === 'mg' ? .33 : /cannon|field|howitzer/.test(O.veh) ? .3 : O.veh === 'mbt' ? .245 : .27), dead = mode === 'dead';
      if (mode === 'hurt') G.rot(-.07, w / 2, gy, big ? -4 : -1, 0); else if (dead) { G.dv = -.75; if (i === n - 1 || n === 1) G.rot(.05, w / 2, gy, 0, big ? 1 : 0); }
      vehicle(G, O.veh, N, z, w / 2 + (/tank|mbt/.test(O.veh) ? -4 * z : O.veh === 'howitzer' || O.veh === 'cannon' || O.veh === 'field' ? -1 * z : 0) - (mode === 'attack' ? (big ? 8 : 2) : 0), gy, { ph, atk: atkJ, run, br, i, n, hurt: mode === 'hurt', dead, smoke: dead }, O);
      return G.out();
    }
    if (O.horse) {
      const f = o.face | 0, R = HC[Math.floor(hash(f, 9) * 4)], z = big ? .77 : .262, ox = big ? 58 : 14.5, dead = mode === 'dead', k = P.k; let dy = 0;
      if (dead) { const t = n === 1 ? 1 : i / (n - 1); if (t < 1) { G.rot(-.25 - t * .5, ox - 10 * z, gy, 0, 0); } else { // 기수만 바닥에
          const p = pose(O.act, 'dead', 0, 1); G.rot(-Math.PI / 2, w / 2, gy, big ? 30 : 11, big ? -11 : -3.5); figure(G, P, p, Object.assign({}, O, { seat: 0 }), w / 2, gy); return G.out(); } }
      if (mode === 'hurt') G.rot(-.16, ox - 20 * z, gy);
      const ps = pose(O.act, mode === 'run' ? 'idle' : mode === 'walk' ? 'idle' : mode, i, n), gal = run || (atkJ != null && atkJ >= 2 && atkJ <= 4), hz = atkJ === 3 ? 4 : 0;
      dy = horse(G, ox + hz * z, gy, z, R, { ph: atkJ != null ? 5.2 : ph, run: gal, br, mane: O.horse === 2 ? N : ramp(mul(R[2], .5)), cloth: N, capar: O.horse === 2 ? N : null, saddle: O.seat === 2, sock: hash(f, 11) > .5 });
      ps.seat = O.seat; ps.crouch = 0; ps.hx = 0; if (run && /thrust/.test(O.act)) { ps.wa = rad(-22); ps.hN = [.1, .5]; } if (run) ps.lean = .16; ps.lean = Math.max(-.3, Math.min(.24, ps.lean));
      const RP = big ? Object.assign({}, P, { tor: 19, r: 8.8, hd: 11, k: 2.4 }) : Object.assign({}, P, { tor: 5.1, hd: 4.3, r: 4.15, arm: 5.6, k: .82 }), hipY = gy - 53 * z + dy;
      const fg = figure(G, RP, ps, O, ox - 2 * z + hz * z, hipY + RP.leg); if (fg.leg) fg.leg();
      return G.out();
    }
    const cx0 = big ? 58 : 14, ps = pose(O.act, mode, i, n, O.kneel, O.idle); if (O.idle === 'thrust' && mode !== 'attack') ps.free = 1;
    if (O.runlean && mode === 'idle') { ps.lean = .18; ps.fN = [-.45, 0]; ps.fF = [.4, 0]; ps.crouch += .1; }
    let cx = cx0 + (O.dog ? (big ? -14 : -4) : 0) + (mode === 'attack' ? (big ? -6 : -2) : 0) + (O.two && !big && mode !== 'attack' ? 0 : 0);
    if (mode === 'dead') {
      const t = n === 1 ? 1 : (i + 1) / n, a = -Math.PI / 2 * [.35, .75, 1][Math.round(t * 3) - 1];
      if (t >= 1) G.rot(-Math.PI / 2, cx, gy, big ? 30 : 13, big ? -P.ws * .95 : -3.4); else G.rot(a, cx, gy, big ? 10 * t : 0, -P.ws * t * .8);
      figure(G, P, ps, t >= 1 ? Object.assign({}, O, { shield: null, wpn: O.two != null || O.act === 'heal' ? null : O.wpn, post: null }) : Object.assign({}, O, { post: null }), cx, gy); return G.out();
    }
    if (O.dog) dog(G, cx + (big ? 38 : 13) + (mode === 'attack' && atkJ === 3 ? (big ? 10 : 2) : 0), gy, big ? 1.05 : .42, ph, run || atkJ === 3);
    figure(G, P, ps, O, cx, gy);
    if (O.gabion && !run) { const x = cx + (big ? 26 : 9), z = big ? 1 : .37; for (let a = 0; a < 2; a++) { const X = x + a * 15 * z; G.poly([[X - 7 * z, gy - 18 * z], [X + 7 * z, gy - 18 * z], [X + 8 * z, gy], [X - 8 * z, gy]], M.wood, { ol: true, tex: (u, v) => ((u >> (big ? 1 : 0)) + (v >> (big ? 1 : 0))) % 2 ? .3 : -.4 }); G.ell([X, gy - 18 * z], 7.6 * z, 3 * z, M.brown, { ol: true }); } }
    return G.out();
  }

  // ───────── 바깥 그림(ISLE.IMG) ─────────
  A.recolor = function (src, color) { // 파랑 #2040ff~#80a0ff 를 나라 색으로
    const N = nat(color), c = canvas(src.width, src.height), x = c.getContext('2d',{willReadFrequently:true}); x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sa = (mx - mn) / (mx || 1), hu = b === mx && mx > mn ? 240 + (r - g) / (mx - mn) * 60 : 0; if (hu > 194 && hu < 250 && sa > (mx < 70 ? .52 : .42) && mx > 34) { const l = (r * .3 + g * .59 + b * .11) / 255, t = l < .28 ? [N[0], N[1], l / .28] : l < .41 ? [N[1], N[2], (l - .28) / .13] : l < .64 ? [N[2], N[3], (l - .41) / .23] : [N[3], N[4], Math.min(1, (l - .64) / .3)], q = mix(t[0], t[1], t[2]); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } }
    x.putImageData(im, 0, 0); return c;
  };
  function imgFrames(im, w, h, gy, color, lim) { // 가로로 이어진 여러 장 또는 한 장
    const fw = im.height * w / h, n = Math.max(1, Math.round(im.width / fw)), cw = Math.floor(im.width / n), out = [], src = A.recolor(im, color), sx = src.getContext('2d',{willReadFrequently:true});
    let x0 = cw, x1 = 0, y0 = im.height, y1 = 0; for (let k = 0; k < n; k++) { const d = sx.getImageData(k * cw, 0, cw, im.height).data; for (let y = 0; y < im.height; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 < x0) return null; const s = Math.min(lim || 1, (w - 2) / (x1 - x0 + 1), (gy - 1) / (y1 - y0 + 1)), W2 = Math.round((x1 - x0 + 1) * s), H2 = Math.round((y1 - y0 + 1) * s);
    for (let k = 0; k < n; k++) { const c = canvas(w, h), x = c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingEnabled = false; x.drawImage(src, k * cw + x0, y0, x1 - x0 + 1, y1 - y0 + 1, Math.round((w - W2) / 2), gy - H2, W2, H2); out.push(c); } out.s = s; return out;
  }
  const shift = (c, dx, dy, rot, dark) => { const o = canvas(c.width, c.height), x = o.getContext('2d',{willReadFrequently:true}); x.imageSmoothingEnabled = false; if (rot) { x.translate(c.width / 2, c.height * .94); x.rotate(rot); x.drawImage(c, -c.width / 2 + dx, -c.height * .94 + dy); } else x.drawImage(c, dx, dy); if (dark) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(16,12,30,.55)'; x.fillRect(0, 0, c.width, c.height); } return o; };
  function fromImg(key, color, w, h, gy, spec) {
    const I = ISLE.IMG || {}, a = I[key + '_idle']; if (!a) return null; let id = imgFrames(a, w, h, gy, color), at = id; if (!id) return null; const ai = I[key + '_attack']; if (ai && ai.width) { at = imgFrames(ai, w, h, gy, color, id.s) || id; if (at.s < id.s) id = imgFrames(a, w, h, gy, color, at.s); } /* 쉬는 그림과 때리는 그림의 사람 크기를 같게 */ const veh = /_(fast|siege)_[56]$/.test(key), s = w / 32, r = { w, h };
    const pick = (l, n, f) => Array.from({ length: n }, (_, i) => l.length >= n ? l[Math.floor(i * l.length / n)] : f(l[Math.min(l.length - 1, Math.floor(i * l.length / n))], i));
    r.idle = pick(id, 4, (c, i) => shift(c, 0, i > 1 ? 1 : 0)); const mv = n => Array.from({ length: n }, (_, i) => shift(id[i % id.length], 0, i % 2 ? -Math.ceil(s * .6) : 0)), q = spec.big ? [0, -2, -3, 6, 4, 1] : [-2, 3, 2, 0]; r[spec.big ? 'run' : 'walk'] = mv(spec.big ? 6 : 4);
    r.attack = q.map((dx, i) => at.length > 1 ? at[Math.floor(i * at.length / q.length)] : shift(i >= (spec.big ? 2 : 1) && i < q.length - 1 ? at[0] : id[0], Math.round(dx * (spec.big ? 1.5 : 1)), 0));
    r.hurt = Array.from({ length: spec.big ? 2 : 1 }, (_, i) => shift(id[0], -2 * s * (i ? .5 : 1), 0, -.12)); r.dead = Array.from({ length: spec.big ? 3 : 1 }, (_, i) => { const t = spec.big ? (i + 1) / 3 : 1; if (veh) return shift(id[0], 0, 0, .05 * t, 1); const c = canvas(w, h), x = c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingEnabled = false; x.translate(w / 2, h * .53 + (gy - h * .2 - h * .53) * t); x.rotate(-Math.PI / 2 * t); x.drawImage(id[0], -w / 2, -Math.round(h * .53)); return c; }); return r;
  }

  // ───────── 바깥에 주는 함수 ─────────
  const cache = new Map(), counts = {}, LIM = { u: 64, b: 14, p: 64, w: 64 };
  function memo(kind, key, f) { key = kind + key; if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; } const v = f(); cache.set(key, v); counts[kind] = (counts[kind] || 0) + 1; if (counts[kind] > LIM[kind]) for (const k of cache.keys()) if (k[0] === kind) { cache.delete(k); counts[kind]--; break; } return v; }
  A.clearChar = () => { cache.clear(); for (const k in counts) delete counts[k]; }; // 그림(IMG)을 나중에 넣었을 때 부름
  const lazy = (n, f) => { const a = new Array(n); for (let i = 0; i < n; i++) { let v; Object.defineProperty(a, i, { enumerable: true, configurable: true, get: () => v || (v = f(i)) }); } return a; };
  const norm = (cls, era) => [ISLE.CLS && !ISLE.CLS[cls] ? 'melee' : cls, Math.max(0, Math.min(6, era | 0))];
  function sprite(big) {
    return function (cls, era, color, o) {
      o = o || {};[cls, era] = norm(cls, era); const face = (o.face | 0) % 12, key = (big ? 'big_' : 'unit_') + cls + '_' + era, w = big ? 128 : 32, h = big ? 96 : 32, im = !!(ISLE.IMG && ISLE.IMG[key + '_idle']);
      return memo(big ? 'b' : 'u', [cls, era, ckey(color), o.sex, o.boss ? 1 : 0, face, im].join('|'), () => {
        const g = im && fromImg(key, color, w, h, big ? 90 : 30, { big }); if (g) return g; const N = nat(color), q = { sex: o.sex, boss: o.boss, face }, mk = (m, n) => lazy(n, i => frame(cls, era, N, q, m, i, n, big));
        return big ? { w, h, idle: mk('idle', 4), run: mk('run', 6), attack: mk('attack', 6), hurt: mk('hurt', 2), dead: mk('dead', 3) } : { w, h, idle: mk('idle', 4), walk: mk('walk', 4), attack: mk('attack', 4), hurt: mk('hurt', 1), dead: mk('dead', 1) };
      });
    };
  }
  A.unit = sprite(false); A.big = sprite(true);

  // 지도용 작은 사람 8x10 두 장
  A.walker = (era, color, i) => memo('w', 'k' + [era, ckey(color), (i | 0) % 6], () => {
    const N = nat(color), s = (i | 0) % 6, sk = SKIN[s % 4], hr = HAIR[s % 6], fem = s % 2, top = [M.fur, M.linen, [N, M.brown, M.green][s % 3], [N, M.brown, M.blue][s % 3], [M.black, M.gray, N][s % 3], [M.gray, M.khaki, M.brown][s % 3], [N, M.blue, M.white][s % 3]][era], leg = [sk, sk, M.brown, M.linen, M.gray, M.gray, M.blue][era], hat = [0, 0, fem ? M.linen : 0, M.brown, fem ? 0 : M.black, fem ? 0 : M.brown, 0][era];
    return [0, 1].map(f => { const G = new Pix(8, 10); const p = (x, y, c) => G.set(x, y, c); for (let x = 3; x < 6; x++) { p(x, 1, (hat || hr)[3 - (x > 4 ? 1 : 0)]); p(x, 2, x > 3 ? sk[3] : hr[2]); p(x, 3, x > 3 ? sk[2] : hr[1]); } if (hat && era >= 3) { p(2, 1, hat[2]); p(6, 1, hat[1]); } for (let y = 4; y < 7; y++) for (let x = 2; x < 6; x++) p(x, y, top[x < 3 ? 3 : x < 5 ? 2 : 1]); p(3, 6, N[2]); p(4, 6, N[2]); if (fem && era > 0 && era < 5) for (let x = 2; x < 6; x++) { p(x, 7, top[x < 4 ? 2 : 1]); } else { p(3, 7, leg[2]); p(4, 7, leg[1]); } if (f) { p(2, 8, leg[1]); p(5, 8, leg[2]); } else { p(3, 8, leg[2]); p(4, 8, leg[1]); } return G.out(); });
  });
  // 지도용 군대 16x16 두 장 (병력이 많으면 사람 수가 늘어남)
  A.army = (era, color, n) => { const lv = n > 3000 || (n > 8 && n < 40) ? 3 : n > 800 || (n > 3 && n < 40) ? 2 : 1; return memo('w', 'a' + [era, ckey(color), lv], () => {
    const N = nat(color), sk = SKIN[0], bd = [M.fur, M.linen, M.iron, N, N, M.khaki, M.camo][era], ht = [HAIR[1], M.bronze, M.iron, M.black, M.black, M.olive, M.camoD][era], lg = [sk, sk, M.iron, M.linen, M.white, M.olive, M.camoD][era];
    return [0, 1].map(f => { const G = new Pix(16, 16), p = (x, y, c) => G.set(x, y, c);
      for (let y = 1; y < 13; y++) p(3, y, M.wood[y < 5 ? 3 : 2]); for (let y = 1; y < 6; y++) for (let x = 4; x < 10 - (y === 5 ? 2 : y === 1 ? 1 : 0); x++) p(x, y + (f && x > 6 ? 1 : 0), N[x < 6 ? 3 : (x + f) % 3 ? 2 : 1]);
      if (era >= 5 && lv > 1) { for (let x = 5; x < 15; x++) { p(x, 12, M.olive[2]); p(x, 11, M.olive[3]); p(x, 13, (x + f) % 2 ? M.black[1] : M.iron[2]); p(x, 14, M.black[1]); } for (let x = 7; x < 12; x++) { p(x, 9, bd[3]); p(x, 10, bd[2]); } for (let x = 12; x < 16; x++) p(x, 9, M.iron[1]); p(8, 10, N[2]); p(9, 10, N[2]); }
      const men = [[10, 0], [6, 1], [13, 1]].slice(0, lv); if (era < 5 || lv < 2) men.forEach((m, k) => { const x = m[0], y = 7 + m[1], s = (f + k) % 2; p(x, y, ht[3]); p(x + 1, y, ht[2]); p(x, y + 1, HAIR[1][2]); p(x + 1, y + 1, sk[3]); for (let a = 0; a < 2; a++) { p(x + a, y + 2, bd[a ? 1 : 3]); p(x + a, y + 3, k ? bd[a ? 1 : 2] : N[a ? 1 : 2]); } p(x - (s ? 1 : 0), y + 5, lg[1]); p(x + 1, y + 5, lg[2]); p(x, y + 4, lg[2]); p(x + 1, y + 4, lg[1]); if (x + 2 < 16 && era > 0 ? true : k === 0) for (let a = 0; a < 6; a++) p(x + 2, y - 1 + a, a < 1 ? M.steel[4] : era > 2 ? M.iron[2] : M.wood[2]); });
      return G.out(); }); }); };

  // ───────── 초상 96x96 ─────────
  const MOOD = { calm: 'calm', normal: 'calm', '평온': 'calm', neutral: 'calm', angry: 'angry', anger: 'angry', fight: 'angry', attack: 'angry', '분노': 'angry', happy: 'happy', joy: 'happy', smile: 'happy', win: 'happy', '기쁨': 'happy', sad: 'sad', hurt: 'hurt', pain: 'hurt', dead: 'sad', '슬픔': 'sad' };
  const isF = s => s === 'f' || s === '여' || s === 'female';
  const EYE = { // L 속눈썹 W 흰자 w 흰자 그늘 I 눈동자 P 동공 H 반짝 l 아래 선 s 쌍꺼풀
    calm: [['..sssssss..', '..LLLLLLL..', '.LLLLLLLLL.', 'LLwwIPPIwLL', '.lWWIHPIWL.', '..WWIIIIW..', '...lllll...'], ['.sssss.', '.LLLLL.', 'LLLLLLL', 'LwIPPwL', '.WIHPwL', '.WIIIw.', '..lll..']],
    angry: [['.LL........', '..LLLL.....', '.LLLLLLLL..', '.LwwIPPLLL.', '..WWIHPIWL.', '..lWIIIWl..', '...lllll...'], ['.....LL', '..LLLL.', '.LLLLLL', 'LLIPPwL', '.WIHPW.', '.lIIIl.', '..lll..']],
    happy: [['..sssssss..', '..LLLLLLL..', '.LLLLLLLLL.', 'LLwIPPIwwLL', '..WIHPIWL..', '..lllllll..', '.....s.....'], ['.sssss.', '.LLLLL.', 'LLLLLLL', 'LwIPPwL', '.WIHPL.', '..lll..', '.......']],
    sad: [['.....sssss.', '.....LLLL..', '..LLLLLLLL.', '.LLwwwwwLL.', 'LlWWIPPIWL.', '..WWIHPIW..', '...lllll...'], ['ss.....', 'LLL....', 'LLLLLL.', '.wwwwLL', '.WIPPWL', '.WIHPW.', '..lll..']]
  };
  const FW = { m: ['wild', 'curly', 'bowl', 'tail', 'side', 'slick', 'crop'], f: ['wildl', 'bun', 'veil', 'updo', 'part', 'bob', 'pony'] };
  function portraitPix(g) { // g: 다 정해진 값
    const { era, age, N, fem, S, H, H0, rank, cls, r } = g, mood = g.mood === 'hurt' ? 'sad' : g.mood, G = new Pix(96, 96, true), old = Math.max(0, Math.min(1, (age - 38) / 34)), young = Math.max(0, Math.min(1, (24 - age) / 10));
    const C = (p, R, o) => G.poly(p, R, Object.assign({ curve: 1 }, o)), Pp = (p, R, o) => G.poly(p, R, o), L = (a, b, c) => G.line(a, b, c), jw = g.jaw * (fem ? .4 : 1) - (fem ? .7 : 0), cn = g.chin * 2.4 - (fem ? 1.5 : 0) - young * 2, fat = g.fat, ink = [36, 22, 32];
    const strand = (cx, cy, dens, sd, ring) => (x, y) => { const a = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy); const w = Math.sin(a * dens + Math.sin(d * .2 + sd) * .9 + sd), w2 = Math.sin(a * dens * 2.3 + d * .11 + sd * 2); return .02 - (x - 44) / 46 - (y - 26) / 70 + .36 * w + .22 * w2 + (ring ? .62 * Math.exp(-Math.pow((d - ring - w2 * 2) / 3.6, 2)) * (x < 58 ? 1 : .4) : 0); };
    const hr = (p, o) => C(p, H, Object.assign({ f: strand(47, -9, 21, g.sd, 26), flat: 1 }, o));
    const st = g.style, NC = [2 + jw, 0];
    // 뒤 머리
    if (/wildl|part|pony|long|braid/.test(st) || st === 'tail' && era < 3) hr([[30, 14], [22, 28], [17, 50], [15, 70], [20, 84], [30, 88], [44, 80], [62, 78], [70, 66], [72, 48], [68, 26]].map(q => st === 'pony' ? [q[0] * .72 + 13, q[1] * .8 + 4] : q), { f: (x, y) => -.55 + .55 * Math.sin(x * .8 + Math.sin(y * .12 + g.sd) * 2.4) - (x - 40) / 60 });
    if (st === 'wild') hr([[28, 14], [20, 26], [17, 36], [20, 44], [15, 54], [21, 60], [18, 68], [28, 72], [40, 66], [64, 64], [71, 56], [69, 46], [73, 38], [68, 24]], { curve: 0, f: (x, y) => -.55 + .5 * Math.sin(x * .7 + y * .15 + g.sd) });
    if (st === 'bob') hr([[30, 14], [22, 28], [20, 46], [22, 58], [30, 63], [40, 58], [64, 58], [71, 54], [71, 34], [66, 18]]);
    if (st === 'bun' || st === 'updo') { C(st === 'bun' ? [[15, 27], [17, 18], [25, 15], [32, 20], [33, 32], [26, 38], [18, 35]] : [[22, 26], [21, 10], [32, 2], [48, 0], [62, 5], [66, 18], [50, 24]], H, { tex: (x, y) => .3 * Math.sin((x + y) * .8 + Math.sin(y * .5)) - .1 }); }
    if (st === 'tail' && era === 3 || st === 'wig') { C([[24, 48], [18, 54], [16, 68], [20, 80], [26, 76], [28, 60]], H, { f: (x, y) => .2 - (x - 20) / 20 + .25 * Math.sin(y * .55 + x * .3) }); Pp([[16, 50], [25, 53], [26, 57], [17, 56]], N); }
    // 목·몸
    const nk = [[33, 52], [58, 60], [58, 74], [62, 82], [44, 90], [27, 80], [32, 70]];
    clothes(G, g, 'under'); C(nk, S, { f: (x, y) => (y < 73 - (x - 34) * .1 ? -1 : -.15) - (x - 44) / 32 }); if (!fem) { L([51, 72], [53, 77], S[1]); L([40, 66], [46, 82], S[1]); } if (old > .35) { L([44, 68], [47, 80], S[1]); L([50, 69], [50, 79], S[1]); }
    clothes(G, g, 'body');
    // 귀·얼굴
    const ear = () => { C([[28, 40], [26.5, 45], [28.5, 51], [31.5, 54], [35, 51], [35, 41], [31, 38]], S, { f: (x, y) => .2 - (x - 28) / 9 }); L([29.5, 43], [31, 49], S[1]); L([31, 42], [33, 44], S[1]); };
    const face = [[31, 30], [36, 17], [49, 12.5], [61, 17], [66, 28], [66.3, 35], [64.6, 40], [66.4 + g.cheek, 47], [65.6 + fat, 53], [62.8 + fat + jw * .4, 61], [58.6 + jw * .5, 67.5 + cn], [53, 69.6 + cn], [46.5 - jw * .3, 67.5 + cn * .8 + fat], [38 - jw, 61.5 + cn * .4 + fat + jw], [33, 52], [30.5, 42]];
    const hol = (.22 + old * .55 + g.gaunt * .3) * (fem ? .5 : 1) * (1 - young), B = [[42, 27, 9, 6, .4], [43, 50, 6, 4, .3 + (mood === 'happy' ? .25 : 0)], [41, 60, 5.5, 6, -hol], [48.5, 38.6, 7, 2.6, -.55], [62, 38.6, 3.6, 2.6, -.5], [57, 43, 1.8, 6, .5], [62.3, 46, 2, 4, -.35], [57.5, 56, 3.4, 1.4, -.5], [54, 66 + cn, 3.4, 2, .35], [55.5, 63.3, 3.6, 1.2, -.5], [63, 58, 3, 6, -.25 - hol * .4], [46, 46.5, 5, 1.6, -old * .6], [33, 40, 3, 10, -.3]];
    C(face, S, { flat: 1, ol: false, f: (x, y) => { const nx = (x - 46) / 21, ny = (y - 42) / 28; let v = .4 - .5 * nx - .28 * ny - (nx > 0 ? nx * nx * .4 : 0); for (const b of B) { const a = (x - b[0]) / b[2], c = (y - b[1]) / b[3], d = a * a + c * c; if (d < 5) v += b[4] * Math.exp(-d); } return v; } });
    L([38 - jw, 61.5 + cn * .4 + jw + fat], [46.5, 68.4 + cn * .8 + fat], S[0]); L([46.5, 68.4 + cn * .8 + fat], [53, 70.4 + cn], S[0]); L([53, 70.4 + cn], [58.6, 68.4 + cn], S[0]);
    if (st !== 'veil' && st !== 'bob') ear();
    // 코
    const nl = g.nose * 1.6, nh = g.hook * 1.4, tip = 62.4 + nl * .6 - (fem ? 1 : 0); L([59.6, 39.5], [59.8 + nh, 44], S[1]); L([60 + nh, 44], [tip, 51 + nl * .5], S[1]); const nb = 54.6 + nl * .5; L([tip, 51.6 + nl * .5], [tip - 1.4, nb], S[1]); L([54.6, nb], [tip - 2, nb], S[1]); G.set(56, Math.round(nb - .4), S[0]); G.set(60, Math.round(nb - .4), S[0]); L([53.6, nb - 2.6], [53.8, nb - .6], S[1]); G.ell([58.6, nb - 3.4], 1.3, 1.2, S, { v: 1.6, flat: 1, ol: false }); L([57, 40], [57.4, 47], S[3]);
    // 주름
    if (old > .12) { L([53, 54.5], [49.4, 59], S[1]); if (old > .35) { L([49.4, 59], [48.6, 62], S[1]); L([63.6, 55], [64, 59], S[1]); L([40, 45.6], [37.6, 47], S[1]); L([40, 44], [37, 43.4], S[1]); L([44, 48.4], [51, 48.8], S[1]); } if (old > .55) { L([41, 25], [58, 24.4], S[1]); L([42, 28.6], [59, 28], S[1]); L([42, 21.6], [54, 21], S[1]); L([44, 57], [42.6, 62], S[1]); } } 
    if (mood === 'happy') { L([53, 55], [49, 58.4], S[1]); L([64, 55.4], [64.6, 57.6], S[1]); } if (mood === 'angry') { L([55.4, 34], [55.8, 37.6], S[1]); L([58, 34], [57.8, 37], S[1]); }
    // 눈
    const iris = g.iris, W1 = [250, 244, 232], W2 = mix(S[2], [205, 200, 210], .7), lash = mix(ink, H0[0], .4), paint = (t, X, Y) => t.forEach((row, y) => [...row].forEach((ch, x) => { const c = { L: lash, W: W1, w: W2, I: iris, P: [24, 16, 30], H: [255, 255, 255], l: S[1], s: S[1] }[ch]; if (c && !(ch === 's' && fem && y > 0 && 0)) G.set(X + x, Y + y, c); }));
    const E = EYE[mood], ey = 38; paint(E[0], 43, ey); paint(E[1], 59, ey);
    if (fem) { G.set(42, ey + 2, lash); G.set(41, ey + 1, lash); G.set(43, ey + 1, lash); G.set(66, ey + 1, lash); }
    // 눈썹
    const bi = { calm: 0, angry: 2.6, happy: -1.6, sad: -2.8 }[mood], bo = { calm: 0, angry: -1.4, happy: -1, sad: 1.6 }[mood], bw = fem ? 1.5 : 2.1 + g.brow * .9, HB = age > 62 ? H : [H0[0], H0[0], H0[1], H0[2], H0[3]], by = 35 - g.brow * .4 - (fem ? .8 : 0);
    Pp([[41.6, by + bo + 1.4], [44, by - 1 + bo * .7], [49, by - 1.7 + bi * .3 - (mood === 'happy' ? 1.2 : 0)], [54.4, by - .2 + bi], [54.2, by - .2 + bi + bw], [49, by - 1.6 + bi * .3 + bw], [44.4, by - .6 + bo * .7 + bw]], HB, { ol: false, v: -.2 }); Pp([[59.4, by - .2 + bi], [63, by - 1.6 + bi * .2], [66.4, by + .4 + bo], [66, by + 1.4 + bo], [63, by - 1.4 + bi * .2 + bw], [59.6, by - .2 + bi + bw]], HB, { ol: false, v: -.5 });
    // 입
    const lip = mix(S[1], fem ? [190, 50, 60] : [150, 60, 60], fem ? .55 : .3), lip2 = mix(S[2], fem ? [214, 86, 84] : [190, 90, 80], fem ? .5 : .28), md = [60, 24, 34], my = 59.6;
    const m = { calm: [0, 0, 0], angry: [1.2, -.6, 1], happy: [-1.6, .6, -1.4], sad: [1.4, -.8, 1.2] }[mood], ma = [49.8, my + m[0]], mb = [55.6, my + m[1]], mc = [62, my - .4 + m[2]];
    if (mood === 'happy') { Pp([[50.4, my - .6], [56, my + .2], [61.6, my - 1], [60, my + 2], [56, my + 3], [52, my + 2]], [md, md, md, md, md], { ol: false, flat: 1 }); for (let i = 52; i < 61; i++) { G.set(i, 60, [248, 240, 226]); if (i > 52 && i < 60) G.set(i, 61, [222, 206, 200]); } L([52, my - 1.4], [60, my - 1.4], lip); L([53, my + 3.4], [59, my + 3.2], lip2); }
    else if (mood === 'angry') { Pp([[51, my], [56, my - 1], [61.6, my - .2], [61, my + 2], [52, my + 2.4]], [md, md, md, md, md], { ol: false, flat: 1 }); L([52, my + .8], [60.6, my + .6], [240, 230, 216]); L([51, my - .8], [61, my - 1], lip); L([53, my + 3.2], [59, my + 3], lip2); }
    else { L([ma[0] + 2, ma[1] - 1], [mb[0] - .6, mb[1] - 1.6], lip); L([mb[0] + 1, mb[1] - 1.6], [mc[0] - 2, mc[1] - 1], lip); L([ma[0] + 2.4, ma[1] + 1.2], [mc[0] - 2.4, mc[1] + 1.2], lip2); if (fem) L([53, my + 2.2], [59, my + 2.1], lip2); L(ma, mb, md); L(mb, mc, md); }
    if (mood === 'sad') { G.set(45, 46, [190, 225, 245]); G.set(45, 47, [150, 200, 235]); }
    // 수염
    const bd = g.beard; const wh = (p, o) => C(p, H, Object.assign({ flat: 1, ol: false, f: (x, y) => .12 - (x - 46) / 34 + .4 * Math.sin(x * 1.15 + Math.sin(y * .3 + g.sd) * 1.6) - (y - 60) / 60 }, o));
    if (bd >= 2) { const l = bd === 3 ? 13 : 4; wh([[31.5, 45], [34.6, 45], [36.6, 53], [41, 59.6], [46, 60.4], [49, 57.4], [53.6, 55], [58, 55.4], [62, 55], [64, 58.6], [65.6, 56], [65.4, 62], [62, 70 + cn + l * .4], [55, 73 + cn + l], [46, 71 + cn + l * .7], [37, 65 + l * .2], [33, 58]]); L([51, my + .6], [61, my + .2], md); L([53, my + 2], [59, my + 1.8], lip2); }
    else if (bd === 1) { wh([[48.6, 60], [50, 57], [55, 55.2], [58, 55.6], [61, 55.2], [63.6, 57], [64.4, 60], [60, 58.2], [57, 58], [53, 58.6]], { curve: 0 }); if (g.goat) wh([[52, 64], [56, 63], [59, 64], [58, 71 + cn], [55, 75 + cn], [52, 71 + cn]]); }
    else if (bd === .5) { for (let y = 56; y < 70; y++) for (let x = 34; x < 65; x++) if ((x + y) % 2 && y > 53 + Math.abs(x - 52) * .28 && y < 68 + cn && !(x > 49 && x < 63 && y > 57 && y < 63) && G.has(x, y) && x > 36 + (y - 56) * .6) { const i = (y * 96 + x) * 4; G.set(x, y, mix([G.d[i], G.d[i + 1], G.d[i + 2]], H0[1], .3)); } }
    if (g.burn) wh([[30, 40], [35, 40], [38, 48], [40, 58], [44, 63], [39, 63], [33, 56]]);
    // 앞 머리
    const rec = fem ? 0 : Math.max(0, old - .25) * 7 * g.recede;
    const FR = {
      wild: () => hr([[26, 50], [22, 42], [25, 34], [21, 27], [27, 22], [26, 14], [34, 13], [37, 5], [45, 9], [53, 3], [57, 9], [66, 9], [66, 17], [72, 23], [68, 28], [71, 36], [66, 35], [64, 26], [60, 31], [56, 22 - rec * .3], [51, 30 - rec], [47, 23], [42, 32], [38, 28], [36, 40], [32, 38], [31, 50]], { curve: 0 }),
      curly: () => { [[29, 45, 4], [27, 38, 5], [27, 30, 5.6], [31, 22, 6.4], [37, 15, 6.6], [46, 11, 7], [55, 12, 6.6], [62, 17, 6], [66, 24, 4.6], [58, 22 - rec, 4.4], [50, 21 - rec, 5], [42, 23 - rec * .6, 5.2], [35, 30, 4.8], [32, 38, 4]].forEach(c => G.ell([c[0], c[1]], c[2], c[2], H, { v: -(c[0] - 40) / 60 + .1 })); },
      bowl: () => hr([[27, 56], [23, 42], [24, 27], [31, 14], [44, 7], [58, 8], [68, 17], [71, 32], [69, 44], [66, 42], [65, 31], [56, 30], [46, 31], [39, 33], [37, 44], [35, 55]]),
      side: () => hr([[29, 50], [26, 40], [25, 28], [30, 15], [42, 7], [57, 6.5], [67, 14], [70, 25], [67, 34], [64.6, 27], [60, 22 - rec], [52, 24 - rec * 1.6], [43, 23 - rec], [37, 30], [35.6, 40], [33, 48]]),
      slick: () => hr([[29, 48], [25, 38], [25, 25], [32, 13], [45, 7], [59, 9], [67, 18], [67, 29], [64, 22 - rec * .4], [56, 17.6 - rec * .4], [46, 19 - rec * .8], [39, 26], [36, 38], [33, 47]]),
      crop: () => hr([[29, 44], [27, 34], [28, 22], [35, 12.5], [47, 8.6], [59, 10.6], [66, 18], [67.4, 28], [64.6, 25], [60, 20 - rec * .6], [50, 19 - rec], [41, 22 - rec * .4], [36, 30], [34.6, 41]], { f: (x, y) => -.25 - (x - 46) / 40 - (y - 24) / 40 + (hash(x, y) > .7 ? .5 : 0) }),
      bald: () => hr([[29, 52], [25.6, 44], [26, 34], [30, 28], [34, 32], [36, 41], [33, 50]]),
      tail: () => FR.slick(),
      wig: () => { FR.slick(); [43, 50, 57].forEach((y, i) => { G.ell([29 + i * .6, y], 5.6, 3.8, H, { v: .1 }); G.ell([28 + i * .6, y], 2, 1.4, H, { v: -1, ol: false, flat: 1 }); }); },
      wildl: () => hr([[25, 66], [21, 50], [22, 34], [27, 17], [40, 7], [55, 6], [67, 14], [72, 28], [73, 46], [70, 60], [67, 50], [66, 36], [61, 25], [54, 19], [48, 28], [40, 33], [36, 44], [35, 58], [31, 70]]),
      part: () => hr([[27, 72], [22, 54], [23, 34], [29, 16], [42, 7], [57, 7], [68, 16], [72, 32], [72, 52], [68, 62], [67, 44], [64, 30], [57, 18], [50, 25], [40, 32], [36, 44], [36, 60], [33, 74]]),
      bun: () => hr([[31, 50], [26, 38], [26, 26], [33, 13], [46, 8], [59, 10], [68, 20], [69, 34], [67, 44], [66, 33], [61, 24], [54, 17], [46, 24], [38, 31], [36, 42], [35, 52]]),
      updo: () => { hr([[31, 48], [26, 38], [25, 24], [33, 11], [47, 6], [60, 9], [68, 19], [68, 36], [65, 28], [58, 18], [47, 18], [39, 27], [36, 38], [35, 50]]); C([[28, 50], [24, 60], [28, 72], [33, 66], [32, 52]], H, { f: (x, y) => .1 + .6 * Math.sin(y * .75) }); },
      bob: () => hr([[27, 60], [21, 52], [22, 32], [29, 15], [43, 7], [58, 8], [69, 18], [72, 34], [70, 52], [67, 55], [67, 40], [65, 29], [57, 25], [44, 29], [38, 36], [38, 48], [43, 55], [37, 60]]),
      pony: () => hr([[30, 50], [26, 38], [25, 26], [32, 13], [45, 7], [59, 9], [68, 19], [69, 36], [66.6, 46], [66, 32], [60, 21], [50, 22], [41, 30], [37, 42], [36, 56], [33, 52]]),
      veil: () => { hr([[32, 44], [30, 26], [40, 14], [56, 13], [66, 24], [66, 32], [58, 20], [46, 22], [38, 32], [36, 44]]); C([[31, 74], [21, 78], [18, 60], [20, 34], [28, 14], [43, 5], [59, 7], [70, 18], [73, 36], [71, 58], [68, 64], [67.6, 36], [62, 21], [50, 16], [40, 22], [35, 34], [34, 54], [37, 70]], M.white, { f: (x, y) => .35 - (x - 40) / 34 + .4 * Math.sin(x * .55 + y * .16) }); }
    };
    const hatOn = headgear(G, g, 0); if (!(hatOn && hatOn.hide)) (FR[st] || FR.side)();
    if (st === 'braid') { FR.bun(); for (let i = 0; i < 6; i++) G.ell([30 + i * .9, 56 + i * 6], 4.6 - i * .2, 4, H, { v: i % 2 ? -.15 : .15 }); Pp([[31, 88], [38, 88], [38, 91], [31, 91]], N); }
    // 시대 표시: 물감·흉터·귀걸이
    if (era === 0) { const c = N[2], c2 = N[1]; if (g.seed % 3 !== 0) { L([38, 50], [47, 53], c); L([38, 51], [47, 54], c2); L([38, 54], [46, 57], c); L([64, 49], [66, 50], c); L([63, 52], [65, 53], c); } if (rank === 'ruler') { L([50, 24], [50, 30], c); L([53, 22], [53, 31], c); L([56, 24], [56, 30], c); } }
    if (g.scar) { L([47, 47], [44, 58], S[3]); L([48, 47], [45, 58], S[1]); }
    if (fem && era > 0 && st !== 'veil') { G.set(30, 55, M.gold[4]); G.set(30, 56, M.gold[2]); G.set(31, 56, M.gold[1]); if (rank === 'ruler') { G.set(30, 57, N[3]); G.set(30, 58, N[2]); } }
    headgear(G, g, 1); clothes(G, g, 'over');
    G.outline(); return G;
  }
  // 옷깃: under(목 뒤) → body(목 앞) → over(맨 위)
  function clothes(G, g, part) {
    const { era, N, fem, rank, cls } = g, C = (p, R, o) => G.poly(p, R, Object.assign({ curve: 1 }, o)), Pp = (p, R, o) => G.poly(p, R, o), L = (a, b, c) => G.line(a, b, c), sol = rank === 'general' || rank === 'soldier', w = fem ? 5 : 0, rl = rank === 'ruler';
    const body = (R, o) => C([[2 + w, 100], [5 + w, 88], [13 + w, 80], [28, 75.5], [34, 74], [45, 86], [58, 77], [64, 76], [80 - w, 81], [90 - w, 90], [92 - w, 100], [48, 108]], R, o), fold = (x, y) => .25 - (x - 40) / 70 + .5 * Math.sin(x * .42 + Math.sin(y * .2) * 1.2) - (y - 80) / 40;
    const chain = (a, b, d, n, f) => { for (let i = 0; i <= n; i++) { const t = i / n; f(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * d, i); } }, fur = (p, R) => Pp(p, R || M.furD, { tex: furTex, g: .5 }), jag = (p, s) => p.reduce((r, q, i) => { const n = p[(i + 1) % p.length], l = Math.hypot(n[0] - q[0], n[1] - q[1]), k = Math.max(1, Math.round(l / 5)); for (let j = 0; j < k; j++) { r.push([q[0] + (n[0] - q[0]) * j / k + (j % 2 ? s : 0), q[1] + (n[1] - q[1]) * j / k - (j % 2 ? s : 0)]); } return r; }, []);
    if (part === 'under') { if (era === 3 && rl && !fem) C([[24, 70], [40, 64], [64, 66], [72, 74], [60, 82], [30, 82]], M.white); if (era === 2 && rl) fur(jag([[14, 78], [26, 66], [40, 62], [64, 64], [78, 76], [60, 84], [30, 84]], 1.5), M.white); return; }
    if (part === 'body') {
      if (era === 0) { body(M.fur, { tex: furTex }); if (fem) C([[8, 100], [14, 86], [30, 76], [34, 82], [30, 100]], M.linen, { f: fold }); if (rl || sol) fur(jag([[2, 100], [4, 84], [16, 74], [30, 70], [36, 78], [30, 86], [26, 100]], 1.8)); if (rl || sol) fur(jag([[64, 100], [62, 84], [62, 74], [78, 76], [92, 86], [94, 100]], 1.8)); C([[58, 76], [66, 77], [50, 100], [38, 100]], N, { f: fold }); chain([31, 76], [61, 76], 13, 9, (x, y, i) => i % 2 ? Pp([[x - 1.6, y - 1], [x + 1.8, y - 1], [x + .4, y + 5]], M.bone) : G.ell([x, y], 1.6, 1.5, rl ? M.red : M.wood)); }
      else if (era === 1) {
        if (sol) { body(M.bronze, { f: (x, y) => .5 - (x - 34) / 34 - (y - 84) / 26 + (Math.abs(x - 48) < 2 ? -.6 : 0) }); C([[30, 76], [45, 88], [61, 78], [63, 81], [46, 92], [28, 80]], M.gold); C([[0, 100], [4, 84], [18, 76], [30, 74], [28, 84], [22, 100]], N, { f: fold }); G.ell([28, 80], 4, 4, M.gold); G.ell([27, 79], 1.4, 1.4, M.gold, { v: 1, ol: false }); }
        else { body(M.linen, { f: fold }); C([[30, 76], [45, 88], [61, 78], [63, 81], [46, 91.5], [28, 79]], N); C([[0, 100], [5, 84], [22, 75], [32, 74], [48, 88], [62, 100], [30, 104]], rl ? N : M.brown, { f: fold }); if (rl) { L([33, 76], [48, 90], M.gold[3]); L([33, 77], [48, 91], M.gold[2]); L([48, 90], [58, 100], M.gold[3]); L([48, 91], [57, 100], M.gold[2]); } G.ell([31, 79], 3.4, 3.4, rl ? M.gold : M.bronze); }
      }
      else if (era === 2) {
        if (sol) { body(M.steel, { f: (x, y) => .45 - (x - 34) / 34 - (y - 84) / 30 }); C([[26, 68], [38, 74], [52, 76], [62, 70], [68, 78], [58, 88], [44, 90], [26, 82]], M.iron, { tex: mailTex }); C([[30, 100], [34, 88], [46, 91], [60, 87], [66, 100]], N, { f: fold }); C([[2, 100], [3, 86], [14, 77], [26, 79], [28, 90], [22, 100]], M.steel, { e: 3 }); L([5, 90], [25, 87], M.steel[1]); L([4, 94], [25, 92], M.steel[1]); C([[70, 100], [68, 84], [78, 80], [90, 88], [93, 100]], M.steel, { e: 3 }); }
        else { body(rl ? N : g.seed % 2 ? N : M.brown, { f: fold }); C([[29, 74], [40, 81], [50, 84], [61, 77], [64, 82], [51, 90], [38, 87], [27, 80]], rl ? M.gold : M.linen); if (rl) { fur(jag([[0, 100], [4, 84], [18, 75], [28, 75], [36, 88], [34, 100]], 1.4), M.white); fur(jag([[64, 100], [62, 86], [66, 77], [80, 79], [92, 88], [95, 100]], 1.4), M.white); [[10, 86], [18, 82], [16, 92], [27, 85], [26, 94], [72, 84], [80, 90], [72, 94]].forEach(q => Pp([[q[0], q[1]], [q[0] + 2, q[1]], [q[0] + 1, q[1] + 4]], M.black, { ol: false })); chain([34, 86], [62, 84], 9, 8, (x, y) => G.ell([x, y], 1.6, 1.5, M.gold)); G.ell([48, 95], 3, 3, N); } }
      }
      else if (era === 3) {
        if (sol) { body(N, { f: fold }); C([[20, 100], [24, 82], [34, 78], [46, 88], [60, 80], [72, 82], [76, 100]], M.steel, { e: 3 }); L([48, 88], [49, 100], M.steel[1]); C([[8, 84], [16, 78], [44, 92], [60, 100], [38, 100]], N, { f: fold }); L([10, 82], [46, 99], M.gold[3]); }
        else { body(N, { f: fold }); if (fem) { C([[24, 78], [34, 76], [45, 90], [60, 78], [70, 80], [58, 96], [36, 96]], S1(g), { f: (x, y) => .1 - (x - 44) / 30 }); C([[18, 82], [26, 78], [38, 92], [56, 93], [68, 79], [77, 83], [60, 100], [32, 100]], M.white, { tex: (x, y) => (x + y) % 4 < 1 ? -.7 : 0 }); chain([33, 78], [60, 77], 9, 10, (x, y) => G.ell([x, y], 1.4, 1.3, M.white)); } else { L([28, 80], [40, 100], M.gold[3]); L([66, 80], [58, 100], M.gold[3]); L([27, 80], [39, 100], M.gold[1]); } }
      }
      else if (era === 4) {
        if (fem && !sol) { body(N, { f: fold }); C([[31, 66], [44, 72], [59, 68], [62, 78], [47, 85], [28, 78]], N); C([[31, 63], [44, 69], [59, 65], [59, 69], [45, 73], [31, 67]], M.white, { tex: x => x % 3 ? 0 : -.8 }); G.ell([47, 78], 2.6, 3.2, M.gold); for (let i = 0; i < 3; i++) G.ell([48, 86 + i * 5], 1.3, 1.3, M.gold); }
        else if (sol || rl && g.seed % 2) { body(N, { f: (x, y) => .3 - (x - 36) / 42 - (y - 84) / 34 }); C([[29, 68], [40, 74], [50, 77], [60, 70], [63, 78], [51, 86], [28, 79]], M.black); L([30, 70], [50, 79], M.gold[3]); L([50, 79], [61, 72], M.gold[3]); C([[2, 86], [10, 78], [24, 78], [26, 84], [14, 87]], M.gold); C([[70, 82], [80, 80], [91, 87], [80, 88]], M.gold); for (let i = 0; i < 6; i++) { L([3 + i * 3.4, 88 - i * .3], [2 + i * 3.4, 94], M.gold[i % 2 ? 3 : 1]); if (i < 4) L([80 + i * 3.4, 88], [81 + i * 3.4, 93], M.gold[i % 2 ? 2 : 1]); } for (let i = 0; i < 3; i++) { G.ell([44, 89 + i * 5], 1.6, 1.5, M.gold); G.ell([57, 88 + i * 5], 1.6, 1.5, M.gold); } if (rl || rank === 'general') { G.ell([27, 93], 3.4, 3.4, M.gold); G.ell([27, 93], 1.4, 1.4, N, { ol: false }); } }
        else { body(M.black, { f: fold }); Pp([[36, 78], [46, 86], [58, 78], [54, 100], [42, 100]], M.white); C([[30, 66], [42, 73], [40, 82], [30, 77]], M.white); C([[60, 68], [60, 78], [51, 82], [49, 75]], M.white); C([[40, 77], [48, 80], [57, 76], [57, 82], [49, 84], [41, 83]], N); C([[45, 82], [52, 82], [55, 98], [44, 98]], N, { f: fold }); Pp([[28, 76], [36, 80], [44, 100], [28, 100], [22, 86]], M.black, { v: .4 }); Pp([[62, 77], [58, 82], [55, 100], [68, 100], [71, 86]], M.black, { v: .1 }); }
      }
      else if (era === 5) {
        if (sol || rl && g.seed % 2) { body(M.khaki, { f: fold }); Pp([[37, 78], [47, 86], [58, 78], [53, 98], [43, 98]], M.linen); Pp([[46, 84], [50, 84], [52, 98], [46, 98]], M.olive); Pp([[27, 75], [37, 78], [46, 94], [36, 92], [34, 97], [24, 82]], M.khaki, { v: .3 }); Pp([[64, 76], [58, 78], [52, 94], [62, 92], [64, 96], [71, 82]], M.khaki); Pp([[29, 79], [34, 81], [36, 86], [31, 84]], N); Pp([[62, 80], [66, 79], [65, 84], [61, 85]], N); Pp([[4, 84], [14, 78], [24, 78], [24, 82], [8, 88]], M.khaki, { v: .4 }); L([10, 84], [20, 79], M.gold[3]); Pp([[70, 92], [82, 92], [82, 95], [70, 95]], N, { flat: 1 }); Pp([[74, 92], [77, 92], [77, 95], [74, 95]], M.gold, { flat: 1, ol: false }); if (rank === 'soldier') L([12, 80], [44, 100], M.leather[2]); }
        else if (fem) { body(N, { f: fold }); Pp([[31, 75], [40, 81], [47, 92], [38, 92], [27, 82]], M.white); Pp([[61, 76], [54, 82], [47, 92], [58, 91], [66, 81]], M.white); chain([33, 77], [60, 76], 9, 11, (x, y) => G.ell([x, y], 1.3, 1.2, M.white)); }
        else suit(G, g, M.gray, 1);
      }
      else {
        if (sol) { body(M.camo, { tex: camoTex }); C([[31, 72], [42, 79], [50, 82], [60, 75], [64, 80], [51, 90], [28, 80]], M.camo, { tex: camoTex }); Pp([[24, 100], [24, 87], [34, 82], [46, 92], [60, 84], [70, 87], [71, 100]], M.tan, { tex: (x, y) => y % 6 === 0 ? -.8 : 0 }); Pp([[12, 82], [20, 78], [30, 90], [28, 100], [20, 100]], M.tan); Pp([[72, 100], [66, 88], [72, 80], [78, 82], [80, 100]], M.tan); Pp([[5, 88], [13, 85], [14, 93], [6, 96]], N); L([7, 91], [12, 89], N[4]); }
        else if (fem && g.seed % 2) { body(N, { f: fold }); C([[32, 77], [45, 89], [60, 78], [56, 90], [46, 96], [36, 89]], S1(g), { f: () => 0 }); Pp([[26, 76], [34, 76], [46, 96], [44, 100], [34, 100]], N, { v: .3 }); Pp([[66, 78], [60, 78], [48, 96], [52, 100], [62, 100]], N); }
        else if (rl || rank === 'elder') suit(G, g, M.black, 0); else { body(g.seed % 2 ? M.gray : N, { f: fold }); Pp([[31, 73], [42, 81], [47, 90], [38, 92], [26, 80]], M.white); Pp([[60, 75], [53, 81], [47, 90], [58, 90], [66, 80]], M.white); }
      }
    }
    if (part === 'over') {
      if (era === 3 && !sol && !fem) { C([[36, 73], [46, 78], [58, 74], [60, 82], [56, 98], [47, 102], [40, 96], [35, 82]], M.white, { f: (x, y) => .4 - (x - 42) / 24 + .5 * Math.sin(y * .9 + Math.sin(x * .5)) }); }
      if (era === 3 && sol) { C([[26, 74], [36, 72], [47, 80], [58, 74], [68, 77], [64, 86], [54, 84], [47, 91], [40, 86], [28, 84]], M.white, { tex: (x, y) => (x * 2 + y) % 5 < 1 ? -.7 : 0 }); }
      if (era === 5 && sol && cls === 'medic' || era === 6 && sol && cls === 'medic') { G.ell([13, 90], 5, 5, M.white); G.poly([[13, 86], [16, 91], [13, 94], [10, 91]], M.green, { flat: 1, ol: false }); }
    }
  }
  const S1 = g => g.S;
  function suit(G, g, R, vest) { const Pp = (p, C, o) => G.poly(p, C, o), N = g.N; G.poly([[3, 100], [6, 88], [15, 80], [29, 75], [45, 86], [62, 76], [80, 81], [90, 90], [92, 100]], R, { curve: 1 }); Pp([[36, 78], [47, 86], [58, 78], [54, 100], [42, 100]], M.white); if (vest) Pp([[38, 90], [44, 100], [52, 100], [56, 90], [55, 103], [40, 103]], R, { v: -.3 }); Pp([[45, 84], [51, 83.6], [52, 88], [54, 101], [44, 101], [46, 88]], N, { tex: (x, y) => (x + y) % 6 < 2 ? .5 : 0 }); Pp([[32, 72], [40, 78], [46, 85], [39, 88], [31, 78]], M.white); Pp([[60, 73], [55, 79], [50, 85], [57, 86], [61, 78]], M.white); Pp([[28, 75], [35, 82], [44, 101], [32, 101], [32, 93], [27, 91], [22, 82]], R, { v: .4 }); Pp([[64, 76], [58, 84], [54, 101], [63, 101], [64, 92], [69, 90], [71, 81]], R, { v: .15 }); G.ell([27, 86], 1.6, 1.6, M.gold); }
  // 머리에 쓰는 것. pass 0 = 앞머리 전(가릴지 알려 줌), 1 = 그리기
  function headgear(G, g, pass) {
    const { era, N, rank, fem } = g, C = (p, R, o) => G.poly(p, R, Object.assign({ curve: 1 }, o)), Pp = (p, R, o) => G.poly(p, R, o), L = (a, b, c) => G.line(a, b, c), hat = g.hat; if (!hat) return null;
    if (!pass) return { hide: /^(helm1|coif|helm5|helm6|peak|tri|kepi)$/.test(hat) && false };
    const band = (R, y, t, o) => C([[25, 31 + y], [30, 32.4 + y], [45, 31.6 + y], [58, 29.4 + y], [68, 27 + y], [68.4, 27 + y - t], [58, 29 + y - t], [45, 31 + y - t], [30, 31.6 + y - t], [25, 30 + y - t]], R, o);
    if (hat === 'band') { band(N, -4, 5); for (let i = 0; i < 5; i++) G.ell([33 + i * 7.6, 25.6 - i * i * .16], 1.7, 2, M.bone); Pp([[26, 26], [19, 33], [17, 42], [22, 39], [28, 30]], N); }
    if (hat === 'bone') { G.bar([17, 21], [36, 7], 3, M.bone); G.ell([16, 20], 2, 2, M.bone); G.ell([18, 23], 2, 2, M.bone); G.ell([36, 5], 2, 2, M.bone); G.ell([38, 8], 2, 2, M.bone); }
    if (hat === 'laurel') { band(M.gold, -4, 3); for (let i = 0; i < 7; i++) { const x = 29 + i * 6.2, y = 25.4 - i * .5; C([[x, y], [x + 1, y - 5], [x + 5, y - 7], [x + 4.6, y - 2]], M.gold); } G.ell([53, 24.6], 2.2, 2.4, N); }
    if (hat === 'crown') { band(M.gold, -5, 6); [[27, 21], [36, 21.4], [46, 20.6], [56, 19], [65, 16.6]].forEach((q, i) => { Pp([[q[0] - 3, q[1]], [q[0] - 1, q[1] - 5], [q[0], q[1] - 9], [q[0] + 1.4, q[1] - 5], [q[0] + 3.2, q[1] - .6]], M.gold); G.ell([q[0], q[1] - 9], 1.6, 1.6, M.white); G.ell([q[0] + 1, q[1] + 3], 1.6, 1.6, i % 2 ? M.red : N, { ol: false }); }); }
    if (hat === 'tiara') { band(M.gold, -7, 2.4); for (let i = 0; i < 5; i++) G.ell([38 + i * 5.6, 20.6 - i * .7 - (i === 2 ? 2 : 0)], i === 2 ? 2.8 : 1.9, i === 2 ? 3 : 1.9, i === 2 ? N : M.white); }
    if (hat === 'helm1') { C([[20, 40], [15, 22], [22, 4], [40, -4], [58, -1], [66, 8], [54, 8], [38, 10], [28, 22], [27, 40]], N, { f: (x, y) => .2 - (x - 30) / 50 + .7 * Math.sin(Math.atan2(y - 30, x - 46) * 22) }); C([[25, 34], [25, 20], [33, 9], [47, 4.6], [60, 8], [69, 19], [69.4, 29], [58, 28], [45, 30], [35, 33], [35, 44], [39, 56], [34, 58], [28, 47]], M.bronze, { e: 3 }); L([26, 30], [45, 26], M.bronze[1]); L([45, 26], [69, 24], M.bronze[1]); L([26, 29], [45, 25], M.bronze[4]); C([[66.6, 28], [69.6, 28], [69.4, 46], [66, 52], [66.4, 40]], M.bronze); }
    if (hat === 'coif') { C([[27, 78], [21, 64], [21, 32], [28, 13], [44, 5], [60, 7.6], [70, 20], [71.6, 40], [69, 64], [64, 74], [66, 56], [66.6, 34], [60, 23], [48, 21], [39, 26], [34.6, 38], [34, 54], [38, 64], [47, 73], [40, 80]], M.iron, { tex: mailTex }); band(N, -8, 3); }
    if (hat === 'tri') { C([[28, 24], [30, 10], [44, 4], [60, 8], [66, 22]], M.black); C([[9, 18], [22, 11], [34, 16], [52, 12], [68, 7], [83, 15], [76, 24], [60, 28], [44, 30], [26, 30], [14, 26]], M.black, { e: 2 }); L([11, 20], [27, 29], M.gold[3]); L([27, 29], [44, 29], M.gold[3]); L([44, 29], [60, 27], M.gold[3]); L([60, 27], [80, 17], M.gold[3]); G.ell([36, 20], 4.4, 4.4, N); G.ell([36, 20], 1.6, 1.6, M.gold, { ol: false }); }
    if (hat === 'kepi') { C([[27, 27], [26, 10], [36, 4], [58, 3], [68, 9], [68, 24], [48, 27]], M.black); band(N, -4, 6); L([27, 20], [45, 21], M.gold[3]); L([45, 21], [68, 16], M.gold[3]); C([[42, 27.6], [58, 25.6], [69, 23], [76, 29], [70, 31], [56, 30]], M.black, { v: -.3 }); L([46, 28], [70, 26], M.steel[3]); G.ell([57, 13], 3.6, 4, M.gold); G.ell([57, 13], 1.5, 1.7, N, { ol: false }); }
    if (hat === 'helm5') { C([[27, 28], [28, 14], [36, 5], [48, 2.4], [60, 6], [67, 14], [69, 25], [48, 27]], M.olive, { e: 3 }); C([[14, 30], [25, 23], [46, 24], [69, 19], [80, 23], [70, 27.6], [48, 31], [28, 33]], M.olive); band(N, -7.4, 3); L([34, 33], [39, 56], M.leather[2]); L([35, 33], [40, 56], M.leather[1]); L([39, 57], [49, 71], M.leather[2]); L([40, 57], [50, 71], M.leather[1]); }
    if (hat === 'peak') { C([[19, 18], [28, 6], [48, 2], [68, 3], [77, 12], [69, 20], [46, 25], [27, 26]], M.khaki, { e: 3 }); band(N, -4, 7); C([[42, 28], [58, 26], [69, 23], [77, 30], [70, 32], [56, 31]], M.black); L([46, 29], [72, 27], M.black[4]); G.ell([57, 20], 3.4, 3.8, M.gold); G.ell([57, 20], 1.4, 1.6, N, { ol: false }); }
    if (hat === 'helm6') { C([[25, 44], [23, 28], [27, 13], [37, 5], [49, 2.4], [61, 6], [69, 16], [70, 27], [58, 27], [46, 29], [38, 32], [37, 44], [32, 50]], M.camo, { tex: camoTex, e: 3 }); Pp([[52, 10], [63, 9], [66, 18], [55, 20]], M.black); C([[25, 36], [32, 35], [36, 42], [35, 51], [29, 53], [25, 47]], M.black, { e: 2 }); L([33, 53], [40, 63], M.camoD[1]); L([34, 53], [41, 63], M.camoD[0]); L([41, 64], [50, 71], M.camoD[1]); Pp([[30, 16], [37, 12], [40, 18], [33, 22]], N); }
    if (hat === 'beret') { C([[17, 27], [16, 15], [30, 5], [50, 4], [66, 10], [69, 22], [50, 26], [32, 29], [26, 34]], N, { f: (x, y) => .3 - (x - 34) / 40 - (y - 14) / 22 }); band(M.black, -4.6, 2.4); G.ell([56, 17], 3, 3.4, M.gold); }
    if (hat === 'boon') HTb(G);
  }
  function HTb(G) { G.poly([[30, 24], [33, 8], [48, 4], [62, 8], [67, 22]], M.camo, { curve: 1, tex: camoTex }); G.poly([[12, 32], [27, 22], [47, 23], [68, 19], [82, 25], [68, 28], [47, 31], [27, 34]], M.camo, { curve: 1, tex: camoTex }); }

  const strH = s => { let h = 7; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  // ───────── 얼굴 그림(assets/cut/portrait_<시대>_<0~15>.png) 손질 ─────────
  // 칸 순서(art.py): 0 젊은남 1 젊은여 2 장년남 3 장년여 4 노인남 5 노인여 6 덩치남 7 아이 | 8 젊은왕 9 젊은여왕 10 장년왕 11 장년여왕 12 노인왕 13 노인여왕 14 남장수 15 여장수
  // 칸마다 자리(그림을 눈으로 보고 적음): 가까운눈x,y,먼눈x,눈썹y,입x,입y,모자 아래끝y(음수=머리카락 안 보이는 투구·모자), 표시(L 왼쪽 봄→뒤집음, B 원래 수염, M 원래 콧수염, G 안경, W 원래 흰머리)
  // 그림을 다시 자르면 이 표도 다시 볼 것(test/char.html?v=faces2)
  const FT = [
    '51,31,62,28,57,43,0 50,32,62,29,56,44,0 50,31,61,29,54,46,0,B 50,32,62,29,56,43,0 52,26,62,23,57,41,0,BW 54,32,63,30,57,46,0,W 49,22,61,20,53,38,0 50,32,62,29,57,44,0 53,30,64,28,58,44,0 51,32,65,29,58,45,0 52,29,63,26,58,43,0,B 52,31,64,28,58,44,0 52,28,64,25,58,42,0,BW 53,33,65,30,59,46,0,W 52,26,62,23,56,39,0 51,29,63,27,58,41,0',
    '50,41,61,38,56,53,-38 50,42,63,37,57,53,0 50,36,61,33,55,50,0,W 49,40,62,36,57,51,0 51,34,61,32,54,50,0,BW 50,39,62,36,55,52,-26,W 52,34,61,31,54,50,0,M 49,39,62,34,56,52,0 51,36,62,33,56,49,0 50,39,63,35,56,51,0 51,35,62,32,56,51,25,B 52,38,64,34,57,50,0 51,32,63,29,56,46,0,BW 54,36,66,33,60,49,0,W 52,31,61,28,56,46,-28 52,34,63,30,58,47,0',
    '52,33,63,31,57,47,-29 51,36,66,31,59,49,0 50,31,62,28,56,48,0,B 52,35,64,32,58,49,0 51,29,62,26,57,43,-20,BW 54,33,65,30,59,46,-20,W 49,22,61,20,54,37,0 52,33,65,29,59,47,20 50,34,61,31,54,48,21 51,36,66,31,59,49,21 50,33,62,30,55,50,21,B 51,34,64,30,57,48,21 50,32,62,29,56,47,21,BW 52,36,65,32,58,49,21,W 48,30,62,28,56,46,-28 52,35,65,32,59,48,-29 52,42,66,39,59,58,0 54,42,67,39,61,58,0 48,41,63,35,54,61,0,M',
    '52,29,62,26,56,41,22 50,31,61,28,55,42,0 48,25,36,22,43,41,0,LB 47,30,35,26,40,43,0,L 50,32,60,29,55,45,-23,W 50,33,61,30,55,46,-22,W 49,27,36,25,41,42,-22,L 47,34,34,30,40,46,0,L 49,36,60,33,54,47,22 50,38,60,35,56,49,22 50,36,59,33,54,49,23,B 48,36,59,33,53,47,21 50,29,59,27,54,43,18,W 51,33,60,30,55,44,0,W 50,29,59,27,52,41,-24 46,33,37,30,42,43,26,L',
    '52,37,63,34,55,49,31 50,38,62,34,56,49,0 50,33,61,31,56,49,0,B 50,36,62,33,55,49,0 51,33,62,30,57,46,-26,W 50,36,62,33,55,48,-24,W 51,27,61,25,53,39,-22 51,39,62,35,57,50,30 50,37,59,35,54,48,23 50,41,60,37,56,51,26 50,38,60,36,54,51,28,B 49,41,59,38,52,51,26 50,39,59,36,54,50,-33,W 51,41,60,37,55,49,0,W 49,39,59,37,55,49,-36 48,41,59,39,53,51,-37',
    '49,35,61,33,55,49,-31 50,38,62,34,56,50,0 49,35,61,32,54,49,0 49,36,61,33,55,50,0 51,29,61,27,54,45,0,W 50,34,61,31,56,47,-22,W 51,27,61,25,55,41,-22 49,34,62,30,55,48,-25 51,30,62,27,55,42,-25 49,34,61,30,56,46,21 50,29,61,27,55,45,25,B 50,34,62,31,55,46,20 52,30,61,27,55,43,-25,W 50,35,61,31,55,46,-24,W 51,28,61,26,55,41,-25 49,33,62,30,55,45,-25',
    '52,31,65,28,57,46,0 50,34,64,29,56,48,0 51,30,65,27,56,45,0 52,34,65,29,59,48,0,G 52,34,65,29,56,50,0,GW 51,36,64,32,58,50,0,W 50,25,63,22,56,41,0 51,36,65,32,59,50,0 51,26,63,24,56,39,0 51,30,64,26,57,42,0 49,25,61,22,55,42,0,B 50,29,62,26,58,42,0 51,26,62,23,56,41,0,W 50,30,63,27,56,46,0,W 51,25,63,22,57,39,-18 49,30,63,27,56,43,20 54,41,65,37,60,57,0 53,45,66,41,60,59,0 52,43,66,40,58,59,0,MG 51,41,65,38,58,56,0 53,39,64,34,57,55,0,BW 51,45,64,41,55,58,0,W 52,38,64,34,58,56,0,B'
  ].map(l => l.split(' ').map(s => { const a = s.split(','), f = a[7] || '', L = f.includes('L'), X = v => L ? 95 - v : +v; return { nx: X(a[0]), ny: +a[1], fx: X(a[2]), by: +a[3], mx: X(a[4]), my: +a[5], hat: +a[6], L, B: f.includes('B'), M: f.includes('M'), G: f.includes('G'), W: f.includes('W') }; }));
  // 얼굴이 다 보이는 장수 얼굴(30번부터, 제미나이 2027-01-01): 칸,눈y,입y,표시,모자
  Object.entries({ 0: '30,34,52,B 31,38,51 33,40,54 34,35,51 35,36,51 36,35,50 38,34,51 40,33,51,B 41,37,50', 1: '30,35,50 31,36,51 32,35,51,B 33,38,52 34,36,52 35,35,49,BW 36,36,51,W 37,35,51,B 38,37,52,W 40,36,52 41,33,49,M 60,39,60,B', 2: '30,37,52 31,37,52 32,35,51,B 33,41,52 34,36,51 35,35,50,BW 36,36,51 37,35,50,B 38,36,50,W 39,36,50 40,36,51 41,33,49,M 42,32,50,B 43,38,51 46,39,50 47,36,51,B 49,37,51 50,37,52 52,37,51 53,35,52,B 54,34,50 56,34,49 57,33,50,B 58,34,52 59,33,51 61,37,55 62,33,52 64,34,53 66,41,61', 4: '30,36,49,B 31,38,52 32,35,48,MW 33,38,52 34,36,51 35,35,50 36,36,52,W 37,36,51,,-26 38,34,50,M 39,36,52 40,34,49,MW 41,36,52 60,42,62,MG 62,43,62', 5: '30,35,48,B,-30 35,34,49,BW 39,36,50,W,-24 40,34,49,MW', 6: '31,37,51 32,37,51 33,38,53,G 34,36,51 36,36,50 37,34,48,M 38,35,52 41,36,51'}).forEach(([e, l]) => l.split(' ').forEach(s => { const [k, y, m, f = '', h = 0] = s.split(','); FT[e][k] = { nx: 50, ny: +y, fx: 62, by: y - 3, mx: 57, my: +m, hat: +h, L: false, B: f.includes('B'), M: f.includes('M'), G: f.includes('G'), W: f.includes('W') }; }));
  // 쓴 것과 얼굴이 처음부터 한 장인 그림(광수 2027-01-01 '투구가 떠 있다' → 따로 얹는 길은 모두 없앰). 칸 번호 100부터 = whole_<번호>.png, 굽는 법과 자리표 meet/투구/굽기.py
  // 번호,가까운눈x,y,먼눈x,눈썹y,입x,입y,쓴 것 아래끝,표시(D 대머리 P 안대),자리(1 장수·병사 2 왕 3 백성),시대 처음,끝,여자,나라 느낌(- 는 아무나)
  const WT = {}, WL = []; '100,49,55,62,52,55,68,-49,,1,0,1,0,0 101,49,56,62,54,55,69,-52,B,1,0,1,0,1 102,49,58,62,55,55,72,-50,,1,0,1,0,2 103,49,56,62,51,54,69,-48,B,1,0,1,0,3 104,49,57,61,54,54,72,-50,BW,1,0,1,0,4 105,50,56,62,53,55,70,-51,,1,0,1,0,5 106,51,58,64,53,57,71,-52,,1,0,1,1,0 107,49,57,62,53,55,71,-52,,1,0,1,1,1 108,47,60,61,55,55,72,-53,,1,0,1,1,2 109,51,58,64,53,57,71,-50,,1,0,1,1,3 110,51,58,63,53,56,72,-50,W,1,0,1,1,4 111,49,60,62,57,56,73,-55,,1,0,1,1,5 112,50,54,62,50,56,69,-49,M,1,2,3,0,0 113,47,55,60,52,53,69,-50,B,1,2,3,0,1 114,50,54,62,50,55,68,-48,,1,2,3,0,2 115,50,55,62,52,55,69,-49,,1,2,3,0,3 116,48,58,60,55,54,73,-52,BW,1,2,3,0,4 117,49,56,61,53,54,70,-51,M,1,2,3,0,5 118,51,53,64,49,57,66,-46,,1,2,3,1,0 119,49,55,61,51,54,69,-49,,1,2,3,1,1 120,51,55,64,49,57,68,-46,,1,2,3,1,2 121,51,53,63,49,57,67,-45,,1,2,3,1,3 122,49,56,62,52,54,69,-49,W,1,2,3,1,4 123,50,53,63,49,57,67,-42,,1,2,3,1,5 124,51,62,63,59,57,76,57,M,1,4,4,0,0 125,50,64,62,60,56,78,56,B,1,4,4,0,1 126,50,62,63,58,56,76,53,,1,4,4,0,2 127,51,62,63,59,57,76,57,,1,4,4,0,3 128,51,64,63,60,57,78,58,MW,1,4,4,0,4 129,53,60,65,57,58,75,54,,1,4,4,0,5 130,49,54,62,50,55,68,48,,1,4,4,1,0 131,50,55,62,50,56,69,48,,1,4,4,1,1 132,50,53,63,47,57,66,44,,1,4,4,1,2 133,50,54,62,50,55,68,48,,1,4,4,1,3 134,50,53,62,49,55,67,47,W,1,4,4,1,4 135,50,55,62,51,56,69,49,,1,4,4,1,5 136,51,63,63,59,57,77,-57,,1,5,6,0,0 137,50,66,61,63,55,81,-60,M,1,5,6,0,1 138,49,64,61,60,55,78,-58,,1,5,6,0,2 139,51,64,63,59,56,78,-57,B,1,5,6,0,3 140,50,66,62,62,56,80,-60,BW,1,5,6,0,4 141,52,62,64,59,58,76,-55,,1,5,6,0,5 142,48,56,62,51,55,69,-48,,1,5,6,1,0 143,49,55,61,51,55,69,-48,,1,5,6,1,1 144,46,55,60,49,54,68,-47,,1,5,6,1,2 145,49,57,62,53,55,71,-50,,1,5,6,1,3 146,48,57,61,53,54,71,-50,W,1,5,6,1,4 147,46,58,60,53,54,71,-51,,1,5,6,1,5 200,50,52,61,47,55,67,43,B,2,0,1,0,0 201,49,51,61,46,55,65,43,B,2,0,1,0,1 202,50,50,62,46,56,64,42,,2,0,1,0,2 203,50,50,62,44,56,64,40,B,2,0,1,0,3 204,49,53,61,48,54,67,43,BW,2,0,1,0,4 205,50,49,62,45,56,63,42,,2,0,1,0,5 206,50,47,63,41,57,61,38,,2,0,1,1,0 207,50,48,63,43,56,62,41,,2,0,1,1,1 208,51,47,63,42,56,61,39,,2,0,1,1,2 209,50,47,63,40,57,60,37,,2,0,1,1,3 210,50,47,62,41,55,61,38,W,2,0,1,1,4 211,53,47,65,42,59,61,39,,2,0,1,1,5 212,50,50,61,45,55,65,41,BW,2,2,3,0,0 213,50,50,61,44,55,64,42,B,2,2,3,0,1 214,48,49,60,44,54,63,40,B,2,2,3,0,2 215,49,51,61,47,55,65,42,MW,2,2,3,0,3 216,49,51,62,46,56,65,42,B,2,2,3,0,4 217,49,50,61,45,56,64,43,,2,2,3,0,5 218,51,53,64,48,57,67,38,,2,2,3,1,0 219,51,54,63,49,57,68,45,,2,2,3,1,1 220,52,51,65,46,58,64,33,,2,2,3,1,2 221,51,52,64,47,57,65,38,,2,2,3,1,3 222,51,52,64,47,57,66,36,W,2,2,3,1,4 223,51,53,63,49,57,66,45,,2,2,3,1,5 224,52,48,63,45,57,63,43,MW,2,4,5,0,0 225,49,50,61,47,55,65,44,B,2,4,5,0,1 226,49,49,61,46,54,64,40,BG,2,4,5,0,2 227,51,46,62,43,57,61,39,MW,2,4,5,0,3 228,50,49,62,45,56,63,43,MG,2,4,5,0,4 229,49,45,62,42,55,58,-38,,2,4,5,0,5 230,52,42,64,36,57,56,34,,2,4,5,1,0 231,51,44,63,39,57,58,36,,2,4,5,1,1 232,51,44,64,39,58,58,30,,2,4,5,1,2 233,52,43,64,37,58,57,32,W,2,4,5,1,3 234,51,44,64,38,57,57,35,G,2,4,5,1,4 235,51,43,64,39,57,57,-34,,2,4,5,1,5 236,49,50,61,46,55,64,27,,2,6,6,0,0 237,49,49,61,45,55,63,42,B,2,6,6,0,1 238,47,49,60,44,52,63,39,GW,2,6,6,0,2 242,50,50,63,45,56,63,30,,2,6,6,1,0 243,51,51,63,46,57,65,45,,2,6,6,1,1 244,49,50,63,44,56,62,36,,2,6,6,1,2 300,49,45,62,40,55,59,36,,3,1,4,0,0 301,49,45,62,41,55,59,37,B,3,1,4,0,1 302,50,46,63,41,56,60,35,MW,3,1,4,0,2 306,51,43,64,38,57,56,24,,3,1,4,1,0 307,50,44,64,38,56,57,24,,3,1,4,1,1 308,52,46,64,41,57,59,30,W,3,1,4,1,2 400,52,56,65,52,57,70,-50,BW,1,0,1,0,0 401,49,57,62,53,56,70,-50,,1,0,1,0,1 402,49,57,63,52,56,70,-50,,1,0,1,0,2 403,50,63,62,59,56,77,-55,MWP,1,0,1,0,3 404,51,60,63,56,56,74,-52,,1,0,1,0,4 405,50,56,63,52,56,69,-48,B,1,0,1,0,5 406,52,56,64,52,58,70,-50,,1,0,1,1,0 407,48,56,62,51,55,69,-49,W,1,0,1,1,1 408,47,58,61,54,55,71,-52,,1,0,1,1,2 409,51,57,64,53,57,70,-49,W,1,0,1,1,3 410,48,56,62,52,55,69,-49,P,1,0,1,1,4 411,48,57,61,52,55,70,-49,,1,0,1,1,5 412,49,57,61,53,55,71,-50,MW,1,2,3,0,0 413,46,56,59,53,53,70,-52,B,1,2,3,0,1 414,50,56,61,52,56,70,-46,B,1,2,3,0,2 415,48,58,61,54,54,71,-50,MP,1,2,3,0,3 416,50,53,62,49,55,67,-46,,1,2,3,0,4 417,48,53,60,49,53,67,-47,BW,1,2,3,0,5 418,51,56,64,52,57,70,-49,W,1,2,3,1,0 419,48,56,61,53,54,70,-52,,1,2,3,1,1 420,50,57,63,52,57,70,-49,,1,2,3,1,2 421,49,58,62,53,56,71,-51,W,1,2,3,1,3 422,50,56,63,53,56,69,-49,P,1,2,3,1,4 423,48,56,62,52,55,69,-48,,1,2,3,1,5 424,50,65,62,62,56,79,-59,MW,1,4,4,0,0 425,48,62,61,58,54,76,-55,,1,4,4,0,1 426,49,65,62,62,56,78,-59,,1,4,4,0,2 427,48,64,62,61,55,77,-57,WP,1,4,4,0,3 428,50,63,62,60,56,77,-55,B,1,4,4,0,4 429,49,61,62,56,55,74,-53,B,1,4,4,0,5 430,49,56,62,51,55,69,-48,,1,4,4,1,0 431,49,61,61,57,55,75,-55,W,1,4,4,1,1 432,48,58,64,52,56,70,-49,P,1,4,4,1,2 433,50,60,63,56,56,73,-53,W,1,4,4,1,3 434,49,62,62,58,55,75,-55,,1,4,4,1,4 435,48,58,62,53,55,70,-50,W,1,4,4,1,5 436,48,56,61,51,55,70,-48,M,1,5,6,0,0 437,50,57,61,54,56,72,-51,B,1,5,6,0,1 438,49,56,62,51,55,69,-48,,1,5,6,0,2 439,49,58,62,54,55,72,-50,WP,1,5,6,0,3 440,49,57,61,54,55,71,-51,,1,5,6,0,4 441,50,55,63,51,56,68,-47,B,1,5,6,0,5 442,51,56,63,52,57,70,-48,W,1,5,6,1,0 443,49,56,63,52,56,69,-49,P,1,5,6,1,1 444,48,57,61,53,55,70,-49,,1,5,6,1,2 445,49,59,63,54,56,71,-50,W,1,5,6,1,3 446,49,56,62,52,55,70,-50,,1,5,6,1,4 447,49,54,62,51,55,67,-46,,1,5,6,1,5 500,50,50,63,47,55,63,0,,13,0,1,0,- 501,49,53,61,50,56,67,0,BD,13,0,1,0,- 502,51,48,63,44,56,62,0,,13,0,1,0,- 503,50,53,62,50,56,67,0,G,13,0,1,0,- 504,49,53,61,48,55,67,0,BW,13,0,1,0,- 505,51,50,64,47,57,64,0,,13,0,1,0,- 506,51,50,64,46,58,63,0,,13,0,1,1,- 507,50,49,62,46,56,63,0,,13,0,1,1,- 508,50,48,64,44,57,61,0,,13,0,1,1,- 509,51,52,64,48,58,65,0,,13,0,1,1,- 510,52,53,64,48,57,66,0,W,13,0,1,1,- 511,51,52,64,48,57,65,0,,13,0,1,1,- 512,49,48,61,45,55,62,0,B,13,2,3,0,- 513,48,50,60,46,55,65,0,MD,13,2,3,0,- 514,50,47,63,43,56,61,0,,13,2,3,0,- 515,49,48,61,45,55,62,0,BW,13,2,3,0,- 516,48,47,61,41,55,60,0,B,13,2,3,0,- 517,49,48,63,44,55,61,0,G,13,2,3,0,- 518,50,49,63,45,56,63,0,,13,2,3,1,- 519,50,47,64,43,58,60,0,,13,2,3,1,- 520,50,47,63,42,57,60,0,,13,2,3,1,- 521,50,48,64,42,59,60,0,W,13,2,3,1,- 522,52,48,65,44,57,62,0,WG,13,2,3,1,- 523,51,50,64,47,57,63,0,,13,2,3,1,- 524,47,44,60,39,54,57,0,W,13,4,5,0,- 525,48,43,60,39,55,57,0,D,13,4,5,0,- 526,48,46,61,41,54,59,0,G,13,4,5,0,- 527,48,44,61,39,55,57,0,M,13,4,5,0,- 528,47,44,60,39,54,58,0,BW,13,4,5,0,- 529,48,50,61,47,54,63,0,G,13,4,5,0,- 530,51,50,64,45,57,63,0,,13,4,5,1,- 531,50,50,63,46,57,64,0,,13,4,5,1,- 532,50,50,63,46,56,63,0,,13,4,5,1,- 533,50,51,64,46,57,64,0,,13,4,5,1,- 534,53,49,65,45,57,63,0,WG,13,4,5,1,- 535,50,50,63,45,56,63,0,,13,4,5,1,- 536,44,51,57,46,51,63,0,,13,6,6,0,- 537,45,53,57,50,52,67,0,BD,13,6,6,0,- 538,43,52,57,47,51,64,0,,13,6,6,0,- 539,44,53,58,50,52,67,0,W,13,6,6,1,- 540,44,54,58,50,51,66,0,,13,6,6,1,- 541,44,56,57,53,51,69,0,W,13,6,6,1,- 542,50,50,62,46,56,64,43,BW,2,0,1,0,- 543,50,46,63,42,56,59,38,,2,2,3,0,- 544,51,51,63,47,57,66,-44,MW,2,3,3,0,- 545,51,46,64,42,58,59,37,,2,0,1,1,- 546,51,46,63,42,57,60,33,W,2,2,3,1,- 547,50,46,63,42,56,60,36,,2,6,6,1,- 600,52,40,64,38,58,55,0,B,3,0,0,0,- 601,52,39,65,35,59,52,0,,3,0,0,1,- 602,49,38,61,35,55,52,-31,,3,0,0,0,- 603,53,39,65,36,59,53,-23,,3,0,0,1,- 604,50,38,61,35,55,53,0,BW,3,0,0,0,- 605,51,40,63,36,58,54,0,,3,0,0,1,- 606,48,41,61,37,55,55,-31,B,3,1,1,0,- 607,48,38,61,33,55,51,0,,3,1,1,1,- 608,48,41,60,37,54,55,-31,,3,1,1,0,- 609,48,36,61,31,54,49,-17,,3,1,1,1,- 610,49,40,60,36,55,55,0,BW,3,1,1,0,- 611,47,42,59,37,53,56,0,,3,1,1,1,- 612,45,32,58,27,51,45,-21,M,3,2,2,0,- 613,51,29,63,26,56,43,-16,,3,2,2,1,- 614,45,32,58,29,51,46,-22,BW,3,2,2,0,- 615,45,30,59,25,52,42,-11,,3,2,2,1,- 616,49,29,61,25,54,43,0,WGD,3,2,2,0,- 617,45,30,58,26,52,43,-12,W,3,2,2,1,- 618,48,33,61,29,55,46,-23,B,3,3,3,0,- 619,47,35,59,31,53,49,-19,,3,3,3,1,- 620,46,34,59,29,53,47,-22,B,3,3,3,0,- 621,51,31,65,27,58,44,-13,W,3,3,3,1,- 622,48,33,61,29,53,47,0,WG,3,3,3,0,- 623,46,31,58,26,52,45,0,,3,3,3,1,- 624,50,31,63,27,56,44,-23,W,3,4,4,0,- 625,45,29,58,25,52,43,0,,3,4,4,1,- 626,50,38,62,35,56,52,-31,M,3,4,4,0,- 627,53,31,66,25,59,44,-13,,3,4,4,1,- 628,47,37,59,33,52,51,0,BGW,3,4,4,0,- 629,46,34,59,30,53,47,0,,3,4,4,1,- 630,49,33,62,30,55,47,-27,,3,5,5,0,- 631,46,35,59,31,51,49,-16,W,3,5,5,1,- 632,52,38,65,35,58,52,-28,BW,3,5,5,0,- 633,46,49,59,44,52,62,-31,,3,5,5,1,- 634,48,38,61,33,53,52,0,MWGD,3,5,5,0,- 635,45,37,58,33,51,50,-28,,3,5,5,1,- 636,49,38,61,34,55,52,0,B,3,6,6,0,- 637,45,38,58,34,51,51,0,,3,6,6,1,- 638,43,38,56,35,49,51,-29,W,3,6,6,0,- 639,47,40,61,35,54,53,-28,,3,6,6,1,- 640,47,35,60,31,53,49,0,G,3,6,6,0,- 641,42,34,55,29,47,48,0,WG,3,6,6,1,- 700,51,46,63,42,57,60,0,B,1,0,1,0,- 701,50,47,62,44,56,61,-38,BW,1,0,1,0,- 702,54,43,66,39,59,56,-36,,1,0,1,0,- 703,53,42,65,37,59,55,0,,1,0,1,1,- 704,51,43,64,40,56,57,-36,W,1,0,1,1,- 705,53,42,66,38,58,55,0,,1,0,1,1,- 706,46,45,59,41,53,59,0,M,1,2,3,0,- 707,48,43,60,39,54,58,0,BW,1,2,3,0,- 708,46,46,60,42,52,58,0,,1,2,3,0,- 709,47,44,59,40,53,58,0,,1,2,3,1,- 710,47,45,61,41,54,57,0,,1,2,3,1,- 711,46,41,59,37,53,54,0,W,1,2,3,1,- 712,50,41,61,37,56,56,0,BWD,1,4,5,0,- 713,49,42,61,39,54,56,0,,1,4,5,0,- 714,49,43,61,39,55,57,0,MW,1,4,5,0,- 715,50,44,63,40,56,57,0,G,1,4,5,1,- 716,49,43,62,39,55,56,0,,1,4,5,1,- 717,51,43,63,39,57,56,0,W,1,4,5,1,- 718,50,52,62,49,55,66,0,,1,6,6,0,- 719,50,51,62,48,56,65,-44,B,1,6,6,0,- 720,50,51,62,48,56,65,0,W,1,6,6,0,- 721,51,53,64,48,58,66,0,G,1,6,6,1,- 722,51,52,64,47,57,65,-44,,1,6,6,1,- 723,51,52,64,48,57,65,0,W,1,6,6,1,- 724,49,42,62,39,56,56,-27,BW,3,1,1,0,- 725,49,40,62,35,55,53,-27,W,3,2,2,0,- 726,51,44,63,39,57,58,-35,MG,3,4,4,0,- 727,51,40,64,35,57,53,-24,,3,1,1,1,- 728,50,41,64,37,57,54,-30,,3,3,3,1,- 729,48,42,60,38,53,56,0,W,3,6,6,1,- 730,50,41,62,37,56,56,0,BW,3,1,1,0,- 731,48,42,61,38,54,56,0,G,3,3,3,0,- 732,49,42,61,37,54,56,0,G,3,6,6,0,- 733,49,40,61,37,55,54,-23,W,3,2,2,1,- 734,48,43,60,39,54,57,0,,3,4,4,1,- 735,46,42,59,37,52,55,0,G,3,6,6,1,- 736,50,36,62,32,56,50,-25,BW,3,1,3,0,- 737,51,40,64,36,57,53,-27,,3,1,3,0,- 738,50,36,62,32,56,50,0,D,3,0,3,0,- 739,49,37,62,33,55,50,0,,3,1,3,1,- 740,50,41,64,37,57,54,-23,,3,1,3,1,- 741,50,39,63,34,57,52,0,W,3,0,3,1,- 742,49,47,62,44,56,61,-40,BW,13,4,5,0,- 743,50,44,63,40,55,57,-34,,13,4,6,0,- 744,50,44,62,41,56,59,-36,,13,4,6,0,- 745,51,44,64,40,57,57,-37,,13,4,5,1,- 746,50,41,64,36,56,54,-28,,13,4,6,1,- 747,50,45,63,42,56,59,-34,W,13,4,6,1,-'.split(' ').forEach(s => { const a = s.split(','), f = a[8] || ''; WT[a[0]] = { nx: +a[1], ny: +a[2], fx: +a[3], by: +a[4], mx: +a[5], my: +a[6], hat: +a[7], B: f.includes('B'), M: f.includes('M'), G: f.includes('G') || f.includes('P'), W: f.includes('W'), D: f.includes('D'), P: f.includes('P') }; WL.push({ c: +a[0], k: a[9], a: +a[10], b: +a[11], f: +a[12], t: a[13] === '-' ? -1 : +a[13] }); });
  const faceName = (era, slot) => slot > 99 ? 'whole_' + slot : 'portrait_' + era + '_' + slot, faceT = (era, slot) => slot > 99 ? WT[slot] : FT[era] && FT[era][slot];
  let HW = null; const hasWhole = n => { const l = ISLE.IMG_LIST; if (l && l.length) { if (!HW || HW.l !== l) { HW = new Set(l); HW.l = l; } if (HW.has(n)) return true; } return !!(ISLE.IMG && Object.getOwnPropertyDescriptor(ISLE.IMG, n)); }; // 아직 받는 중인 그림도 목록에 있으면 있는 것
  // 이 사람이 쓸 수 있는 통째 그림들(자리·시대·남녀·나라 느낌·나이가 맞는 것). 백성 셋에 하나는 앞부터 쓰던 얼굴 그림
  function wholeOf(p, S, era, age) {
    const n = S && (S.nations || []).find(q => q.id === p.nation), fo = n && ISLE.Folk && ISLE.Folk.of(S, n.id); if (!fo) return []; const k = p.ruler ? 2 : p.general || p.cls ? 1 : 3, fem = isF(p.sex) ? 1 : 0; if (k === 2 && era > 0 && era < 4 && /공화국|민주국|독재|귀족정/.test(n.gov || '')) return [];
    return WL.filter(w => w.k.includes(k) && era >= w.a && era <= w.b && w.f === fem && (w.t < 0 || w.t === (k === 1 || era < 6 && k === 2 ? fo.f : fo.f % 3)) && (!WT[w.c].W || age >= 46) && hasWhole('whole_' + w.c)).map(w => w.c);
  }
  const SKT = { '1_7': 29, '1_13': 22, '1_8': 25, '3_7': 23, '3_8': 23, '2_7': 22 }, ARM = { 0: [0, 1, 2, 3, 6, 7, 8, 9, 10, 14, 15], 1: [1, 8, 9, 11, 13], 2: [4], 4: [6], 6: [1] }; // 이마 위 끝 / 맨팔이 보이는 칸
  const lumOf = (r, g, b) => (r * .3 + g * .59 + b * .11) / 255;
  // 사람 하나의 생김새: 가문이 머리색·살빛을, 사람 번호가 수염·점·흉터·머리 밝기를 정함(평생 그대로)
  function look0(p) {
    const id = typeof p.id === 'number' ? p.id : strH(p.id == null ? p.face || p.name || 0 : p.id), h = p.house == null || p.house < 0 ? id : typeof p.house === 'number' ? p.house : strH(p.house), f = isF(p.sex);
    const a = f ? id % 3 : id % 5, q = f ? Math.floor(id / 3) : Math.floor(id / 5);
    return { id, hair: (h * 5 + Math.floor(h / 6) * 2 + 1) % 6, skin: [0, 2, 4, 1, 3][(h + Math.floor(h / 5)) % 5], face: a, mark: (id + q) % 4, shade: Math.floor(id / (f ? 12 : 20)) % 3, kid: id % 4, kshade: Math.floor(id / 4) % 3, f }; // 남 face: 0 말끔 1 콧수염 2 짧은 수염 3 턱수염 4 거뭇 / 여 face: 입술 0 보통 1 붉음 2 귀걸이
  };
  // 같은 머리색·살빛·성별에 비슷한 때 태어난 사람끼리 수염·점·머리 밝기가 똑같으면 나중 사람을 다음 조합으로 비켜 줌(번호 차례라 다시 열어도 같음)
  let LT = { k: '' };
  A.look = function (p, S) {
    const l = look0(p); S = S || ISLE.S; const P = S && S.people; if (!P || !P.length || typeof p.id !== 'number') return l;
    const k = [S.seed, P.length, P[0].id, P[P.length - 1].id].join(); if (LT.k !== k || LT.P !== P) {
      const m = new Map(), g = {}; P.slice().sort((a, b) => a.id - b.id).forEach(q => { const t = look0(q), G = g[[t.hair, t.skin, t.f]] = g[[t.hair, t.skin, t.f]] || [], nf = t.f ? 3 : 5, near = G.filter(u => Math.abs(u.b - q.born) < 85), kids = near.filter(u => Math.abs(u.b - q.born) < 18); let a = t.face + nf * (t.mark + 4 * t.shade), c = t.kid + 4 * t.kshade; const N = nf * 12;
        for (let i = 0; i < N && near.some(u => u.a === a); i++) a = (a + nf + 1) % N === a ? a + 1 : (i % 12 === 11 ? a + 1 : a + nf) % N; for (let i = 0; i < 12 && kids.some(u => u.c === c); i++) c = (c + 1) % 12;
        t.face = a % nf; t.mark = Math.floor(a / nf) % 4; t.shade = Math.floor(a / nf / 4); t.kid = c % 4; t.kshade = c >> 2; G.push({ b: q.born, a, c }); m.set(q.id, t); }); LT = { k, P, m };
    }
    return LT.m.get(p.id) || l;
  };
  // 얼굴은 어른이 될 때 그림 하나로 정해 사람에 적어 둠(p.fs 칸, p.fe 그때 시대): 나이·왕·시대가 바뀌어도 같은 그림. 흰머리·주름·관은 덧그림
  const POOL = { m: [[0, 2, 6, 14, 8, 10], [2, 6, 8, 14, 0], [2, 6, 14, 0, 16, 18], [2, 0, 6, 14], [2, 0, 6, 14], [2, 0, 8, 10, 6, 14], [0, 2, 6, 8, 10, 14, 16, 18, 22]], f: [[1, 3, 15, 9, 11], [1, 3, 15, 9], [1, 3, 15, 17], [1, 3, 15], [1, 3, 15], [1, 3, 15, 9, 11], [1, 3, 15, 9, 11, 17, 19]] };
  const MORE = { m: { 0: [30, 36, 38, 40], 1: [30, 32, 37, 41, 60], 2: [30, 32, 37, 39, 41, 42, 47, 49, 53, 57, 59, 62, 64, 66], 4: [30, 35, 37, 38, 60], 5: [30], 6: [32, 37, 38] }, f: { 0: [31, 33, 35, 41], 1: [31, 33, 34, 40], 2: [31, 33, 34, 36, 40, 43, 46, 50, 52, 54, 56, 58, 61], 4: [31, 33, 34, 39, 41, 62], 6: [31, 33, 34, 36, 41] } }; // 이 뒤에 처음 얼굴이 정해지는 사람만 씀(옛 저장은 그대로)
  const wasKing = (p, S) => p.ruler || /왕|족장|황제|으뜸 대표|대통령|의장|총통|총리/.test(p.was || '');
  function setFace(q, S, era) { // 앞 왕·이웃 왕·같은 나라 사람과 가장 덜 겹치는 칸
    const sx = isF(q.sex) ? 'f' : 'm', G = POOL[sx][era].concat((MORE[sx][era] || []).filter(k => ISLE.IMG && ISLE.IMG['portrait_' + era + '_' + k])), c = G.map((_, i) => (A.look(q, S).id + i) % G.length * .01), kin = q.house != null && q.house >= 0;
    for (const o of S.people) { if (o === q || o.fs == null || o.fe !== era) continue; const k = G.indexOf(o.fs); if (k < 0) continue; const near = o.died == null || Math.abs(o.died - q.born) < 90; if (near && o.nation === q.nation) c[k] += wasKing(o, S) ? 5 : kin && o.house === q.house ? 2 : 1.5; else if (o.died == null && o.ruler) c[k] += 1.5; }
    const id0 = A.look(q, S).id, WH = q.ruler || q.general || q.cls || id0 % 3 ? wholeOf(q, S, era, S.year - q.born) : []; // 살아 있는 사람·가까운 때 사람과 같은 통째 얼굴은 안 씀
    for (let i = 0; i < WH.length; i++) { const wh = WH[(id0 * 7 + i) % WH.length]; if (!S.people.some(o => o !== q && o.fs === wh && (o.died == null || o.nation === q.nation && Math.abs(o.died - q.born) < 90))) { q.fe = era; q.fs = wh; q.fk = 1; return; } }
    q.fe = era; q.fs = G[c.indexOf(Math.min(...c))]; q.fk = 1; // fk: 머리 모양·수염도 나라 느낌대로(옛 저장 사람은 이 칸이 없어 그대로)
  }
  function faceOf(p, era, age, S) { // → {slot, era}
    const L = S && S.people, q = L && typeof p.id === 'number' ? L.find(o => o.id === p.id) : null; if (age < (isF(p.sex) ? 15 : 17)) return { slot: 7, era: q && q.fe != null ? q.fe : era };
    if (q) { if (q.fs == null) setFace(q, S, era); if (q.ruler && S.flags) (S.flags.uiFace = S.flags.uiFace || {})[q.id] = [q.fs, q.fe]; return { slot: q.fs, era: q.fe, fk: q.fk }; }
    const k = S && S.flags && S.flags.uiFace && S.flags.uiFace[p.id]; if (k) return { slot: k[0], era: k[1], fk: typeof p.id === 'number' ? null : 1 }; const G = POOL[isF(p.sex) ? 'f' : 'm'][era], id = A.look(p, S).id, WH = typeof p.id === 'string' && id % 3 ? wholeOf(p, S && S.nations ? S : ISLE.S, era, age) : []; return { slot: WH.length ? WH[id % WH.length] : G[id % G.length], era, fk: 1 };
  }
  A.faceSpot = (era, slot) => { const t = faceT(era, slot), d = slot > 99 ? 0 : 14; return t && { nx: t.nx, fx: t.fx, by: t.by + d, ny: t.ny + d, my: t.my + d }; }; // 시험이 씀
  A.faceSlot = (p, era, age, S) => faceOf(p, era, age, S || ISLE.S).slot;
  function dressFace(im, era, slot, p, ab, mood, look) {
    const w = 96, F = faceT(era, slot), c = canvas(w, w), x = c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingEnabled = false; if (!F || im.width !== w || im.height !== w) return null;
    if (F.L) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(im, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
    const I = x.getImageData(0, 0, w, w), d = I.data, o = d.slice(), { nx, ny, fx, by, mx, my } = F, at = (X, Y) => (Y * w + X) * 4, solid = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < w && o[at(X, Y) + 3] > 20, L = i => lumOf(o[i], o[i + 1], o[i + 2]), blue = i => o[i + 3] > 20 && o[i + 2] === 255 && o[i] <= 128;
    const put = (X, Y, q) => { X = Math.round(X); Y = Math.round(Y); if (!solid(X, Y)) return; const i = at(X, Y); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; }, line = (X0, Y0, X1, Y1, q) => { const n = Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1); for (let k = 0; k <= n; k++) put(X0 + (X1 - X0) * k / n, Y0 + (Y1 - Y0) * k / n, q); };
    // 1) 옷 얼룩: 줄일 때 회색·청록으로 튄 파란 천을 천으로 되돌림
    const grey = { '1_5': 1, '1_7': 1, '1_10': 1, '2_3': 1, '2_5': 1 }[era + '_' + slot];
    for (let r = 0; r < 5; r++) { const s = d.slice(), B = i => s[i + 3] > 20 && s[i + 2] === 255 && s[i] <= 128; for (let Y = 2; Y < w - 1; Y++) for (let X = 2; X < w - 2; X++) { const i = at(X, Y); if (s[i + 3] < 20 || B(i)) continue; const R = s[i], g = s[i + 1], b = s[i + 2], l = lumOf(R, g, b), teal = g > R * 1.25 && b > R * 1.15, gr = grey && l > .24 && l < .68 && Math.max(R, g, b) - Math.min(R, g, b) < 46 && b >= R - (slot === 7 ? 40 : 8) && (Math.max(R, g, b) - Math.min(R, g, b)) / Math.max(R, g, b) < .34 && (Y > my + 6 || X < nx - 11 || X > fx || Y < by - 12); if (!teal && !gr) continue; let n = 0; for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) { const Z = Y + v; if (Z < w && B(at(X + u, Z))) n++; } if (n < 4) continue; const q = l < .34 ? [32, 64, 255] : l < .5 ? [64, 96, 255] : [96, 128, 255]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } }
    if (era === 4 && slot === 14) for (let Y = 13; Y < 25; Y++) for (let X = 38; X < 51; X++) { const i = at(X, Y); if (blue(i)) { d[i] = 58; d[i + 1] = 68; d[i + 2] = 82; } }
    // 2) 살: 볼에서 번져 나가며 찾음
    const top = Math.abs(F.hat), smp = []; for (let Y = ny + 3; Y < my - 2; Y++) for (let X = nx - 5; X < fx + 1; X++) { const i = at(X, Y); if (o[i] > o[i + 1] && o[i + 1] > o[i + 2]) smp.push(L(i)); } smp.sort((a, b) => a - b); const med = smp[Math.floor(smp.length * .6)] || .5;
    const skinny = i => { const R = o[i], g = o[i + 1], b = o[i + 2], l = L(i); return o[i + 3] > 20 && R > g && g > b - 4 && R - b > 28 && l > med * .5 && l < med * 1.6; }, sk = new Uint8Array(w * w), cx = (nx + mx) / 2 - 2, st = [];
    for (let Y = ny + 2; Y < my - 1; Y++) for (let X = nx - 4; X < nx + 3; X++) if (skinny(at(X, Y))) { sk[Y * w + X] = 1; st.push(X, Y); }
    while (st.length) { const Y = st.pop(), X = st.pop(); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = X + u, b = Y + v; if (a < cx - 24 || a > cx + 17 || b < Math.max(top + 1, by - (F.D ? 34 : 17), SKT[era + '_' + slot] || 0) || b > my + 26 || b < 0 || b > 94 || sk[b * w + a]) continue; if (!skinny(at(a, b))) continue; if (b > my + 9 && L(at(a, b)) < med * .62 || b > my + 3 && L(at(a, b)) > med * 1.12 && (o[at(a, b)] - o[at(a, b) + 2]) / o[at(a, b)] < .36) continue; sk[b * w + a] = 1; st.push(a, b); } }
    if (ARM[era] && ARM[era].includes(slot)) { // 맨팔·어깨: 밝은 살빛 덩어리를 찾고 그 둘레 그늘까지
      const key = i => o[i * 4] << 16 | o[i * 4 + 1] << 8 | o[i * 4 + 2], cnt = {}; for (let i = 0; i < w * w; i++) if (sk[i] && L(i * 4) > med * .86) cnt[key(i)] = (cnt[key(i)] || 0) + 1; const main = new Set(Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 2).map(Number)), seen = new Uint8Array(w * w), near = i => [i + 1, i - 1, i + w, i - w].filter(k => k > 0 && k < w * w && k / w > my + 8 && !sk[k]);
      for (let i = (my + 10) * w; i < 95 * w; i++) { if (seen[i] || sk[i] || !main.has(key(i))) continue; const g = [i], q = [i]; seen[i] = 1; while (q.length) for (const k of near(q.pop())) if (!seen[k] && main.has(key(k))) { seen[k] = 1; g.push(k); q.push(k); } if (g.length < 45) continue; g.forEach(k => { sk[k] = 1; }); let e = g; for (let n = 0; n < 4; n++) { const z = []; for (const c of e) for (const k of near(c)) if (skinny(k * 4)) { sk[k] = 1; z.push(k); } e = z; } }
    }
    const T = SKIN[look.skin], skinAt = r => { const S = [[.3, T[0]], [.55, T[1]], [.8, mix(T[1], T[2], .7)], [1, mix(T[2], T[3], .45)], [1.25, T[3]], [1.6, mix(T[3], [255, 248, 230], .35)]]; if (r <= .3) return S[0][1]; for (let k = 1; k < 6; k++) if (r <= S[k][0]) return mix(S[k - 1][1], S[k][1], (r - S[k - 1][0]) / (S[k][0] - S[k - 1][0])); return S[5][1]; };
    for (let i = 0; i < w * w; i++) if (sk[i]) { const q = skinAt(L(i * 4) / med); d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; }
    // 3) 머리카락: 가문 색 + 나이 들면 희끗
    const gr = Math.max(0, Math.min(1, (ab - 42 - look.id % 6) / 24)), hb = HAIR[look.hair].map((q, i) => mix([q, mix(q, [255, 214, 160], .16), mix(q, [24, 14, 22], .3)][slot === 7 ? look.kshade : look.shade], [[62, 58, 74], [128, 126, 142], [178, 176, 184], [216, 214, 214], [246, 244, 238]][i], gr)), WH = [[92, 84, 80], [164, 155, 146], [208, 202, 192], [232, 228, 216], [250, 246, 236]], H = F.W ? WH : hb;
    if (!F.W) for (let Y = Math.max(0, F.hat < 0 ? by - 1 : F.hat ? F.hat : 0); Y < my + (look.f ? 26 : 9); Y++) for (let X = 18; X < 78; X++) {
      const i = at(X, Y); if (sk[Y * w + X] || o[i + 3] < 20 || blue(i)) continue; const R = o[i], g = o[i + 1], b = o[i + 2], l = L(i), dark = l < .135; if (l > .43 || !dark && (b > R + 2 || g > R + 6)) continue; if (F.hat < 0 && Math.abs(X - (nx + fx) / 2) > 13) continue;
      if (Math.abs(Y - ny) < 2 && (Math.abs(X - nx) < 5 || Math.abs(X - fx) < 4)) continue; if (dark && (!solid(X - 1, Y) || !solid(X + 1, Y) || !solid(X, Y - 1) || !solid(X, Y + 1))) continue; if (Y > my - 6 && !F.B && !F.M && X > cx - 9 && X < cx + 15) continue; if (Y < ny + 9 && Y > ny + 1 && X > nx - 5 && X < fx + 2) continue;
      const q = dark ? mix(H[0], H[1], .45) : l < .2 ? H[1] : l < .28 ? mix(H[1], H[2], .7) : l < .35 ? H[2] : H[3], mid = Math.abs(X - mx) < 10 && F.B, k = Math.min(1, look.f ? (my + 26 - Y) / 24 : mid ? 1 : (my + 8 - Y) / 12), z = mix([R, g, b], q, Math.max(0, k)); d[i] = z[0]; d[i + 1] = z[1]; d[i + 2] = z[2];
    }
    // 4) 수염·점·흉터 덧그리기
    const S1c = skinAt(.6), S2c = skinAt(.95), ink = [40, 24, 34], isSk = (X, Y) => sk[Y * w + X], mouth = (X, Y) => Math.abs(X - mx) < 4 && Y >= my - 1 && Y <= my + 1;
    if (!look.f && !F.B && ab >= 18 && slot !== 7) { const t = look.face, mus = () => { for (let X = -6; X <= 5; X++) { const A2 = Math.abs(X + .5); put(mx + X, my - 2, H[A2 > 3 ? 1 : 2]); if (A2 < 4) put(mx + X, my - 3, H[X < 0 ? 3 : 2]); } put(mx - 6, my - 1, H[1]); put(mx - 7, my - 1, H[1]); put(mx + 5, my - 1, H[1]); put(mx + 6, my - 1, H[1]); };
      if (t === 2 || t === 4) for (let Y = by + 8; Y < my + 9; Y++) for (let X = cx - 14 | 0; X < cx + 16; X++) { if (!isSk(X, Y) || mouth(X, Y)) continue; const a = (X - mx + 4) / 13.5, b = (Y - my + 4) / 11.5, e = a * a + b * b, low = Y > my - 1 - Math.max(0, mx - 6 - X) * 1.1 + (Math.abs(X - mx) < 5 && Y < my ? 0 : 0); if (e > 1.05 || !low) continue; const i = at(X, Y); if (t === 4) { if ((X + Y) % 2) { const q = mix([d[i], d[i + 1], d[i + 2]], H[1], .34); put(X, Y, q); } } else { const z = hash(X * 3 + 7, Y >> 1); put(X, Y, e > .8 || a > .45 || b > .75 ? H[1] : z > .82 && a < 0 ? H[3] : z < .28 ? H[1] : H[2]); } }
      if ((t === 1 || t === 2 || t === 3) && !F.M) mus(); if (t === 3) for (let Y = 3; Y < 9; Y++) for (let X = -2; X <= 2; X++) if (Math.abs(X) < 4 - (Y - 3) * .4) put(mx + X - 1, my + Y, H[X < 0 ? 2 : 1]);
    }
    if (look.f && slot !== 7) { if (look.face === 1) { line(mx - 3, my, mx + 3, my, [128, 34, 44]); line(mx - 2, my + 1, mx + 2, my + 1, [196, 66, 66]); } if (look.face === 2) { let ex = nx - 12; for (let X = nx - 8; X > nx - 20; X--) if (isSk(X, ny + 5) || isSk(X, ny + 4)) ex = X; put(ex, ny + 8, M.gold[4]); put(ex, ny + 9, M.gold[3]); put(ex + 1, ny + 9, M.gold[2]); put(ex, ny + 10, M.gold[1]); } }
    if (slot === 7 && look.f) { const X = nx - 9, Y = Math.max(by - 6, F.hat + 3); [[-2, -1], [-2, 0], [-2, 1], [-1, 0], [1, 0], [2, -1], [2, 0], [2, 1]].forEach(q => put(X + q[0], Y + q[1], q[1] < 0 ? [128, 160, 255] : q[1] ? [32, 64, 255] : [96, 128, 255])); put(X, Y, [32, 64, 255]); } // 여자아이는 머리끈(나라 색)
    if (slot === 7 && look.kid === 3) for (const q of [[-3, 6], [-2, 6], [-1, 6], [-2, 7], [-3, 7], [0, 6]]) put(nx + q[0], ny + q[1], mix(S2c, [214, 84, 70], .42)); // 발그레한 볼
    { const k = slot === 7 ? (look.kid === 3 ? 0 : look.kid) : look.mark, girl = look.f || slot === 7; if (k === 1) { if (girl) { put(mx - 5, my - 2, S1c); put(mx - 5, my - 3, ink); } else { line(nx - 5, ny + 4, nx - 2, ny + 9, S1c); line(nx - 4, ny + 4, nx - 1, ny + 9, skinAt(1.5)); } } if (k === 2) [[-4, 4], [-1, 5], [-3, 6], [1, 4], [-5, 6]].forEach(q => put(nx + q[0], ny + q[1], mix(S2c, S1c, .6))); if (k === 3) { if (look.f) { put(nx - 2, ny + 6, ink); } else { line(nx + 2, by - 4, nx, by + 1, skinAt(1.5)); line(nx + 3, by - 4, nx + 1, by - 1, S1c); } } }
    if (p.wounded) { line(nx - 6, ny + 5, nx - 2, ny + 8, [176, 52, 44]); line(nx - 5, ny + 7, nx - 3, ny + 5, [176, 52, 44]); }
    // 5) 표정: 눈썹·눈·입 몇 점
    if (mood !== 'calm') {
      const br = F.W ? mix(H[1], ink, .15) : mix(H[0], ink, .4), clear = (X0, X1, Y0, Y1, r) => { for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) if (solid(X, Y)) put(X, Y, skinAt(r || (X > (nx + fx) / 2 + 2 ? .85 : 1))); }, helm = F.hat < 0 && by - 2 <= -F.hat, up = helm ? 0 : 1; // 투구 챙은 지우지 않음
      if (!F.P) {
      clear(nx - 4, nx + 3, by - up, ny - 2); clear(fx - 2, fx + 2, by - up, ny - 2);
      if (mood === 'angry') { line(nx - 4, by - up, nx + 3, by + 2, br); line(nx - 3, by - up + 1, nx + 3, by + 3, br); line(fx - 3, by + 2, fx + 2, by - up, br); line(fx - 3, by + 3, fx + 1, by - up + 1, br); put(Math.round((nx + fx) / 2) - 1, by + 1, S1c); }
      else if (mood === 'happy') { const sb = mix(br, skinAt(.8), .28), y0 = by - up, y1 = Math.max(ny, by + 3); put(nx - 4, y0 + 1, sb); line(nx - 3, y0, nx + 2, y0, sb); line(fx - 1, y0, fx + 1, y0, sb); put(fx + 2, y0 + 1, sb); if (!F.G) { clear(nx - 4, nx + 3, ny - 1, y1 + 1); clear(fx - 2, fx + 2, ny - 1, y1 + 1); line(nx - 2, y1, nx + 1, y1, ink); put(nx - 3, y1 + 1, ink); put(nx + 2, y1 + 1, ink); line(fx - 1, y1, fx + 1, y1, ink); put(fx - 2, y1 + 1, ink); put(fx + 2, y1 + 1, ink); } }
      else { line(nx - 4, by + 2, nx + 3, by - up, br); line(nx - 3, by + 2, nx + 3, by - up + 1, br); line(fx - 2, by - up, fx + 2, by + 1, br); if (mood === 'hurt' && !F.G) { clear(nx - 4, nx + 3, ny - 1, ny + 2); clear(fx - 2, fx + 2, ny - 1, ny + 2); line(nx - 3, ny + 1, nx + 2, ny, ink); line(nx - 2, ny + 2, nx + 1, ny + 1, S1c); line(fx - 2, ny, fx + 2, ny + 1, ink); } if (mood === 'sad') { put(nx - 1, ny + 3, [214, 238, 250]); put(nx - 1, ny + 4, [150, 204, 236]); put(nx - 1, ny + 5, [150, 204, 236]); } }
      }
      const dk = [70, 26, 34], te = [250, 242, 228], base = F.B ? H[2] : null; for (let Y = my - 1; Y <= my + 2; Y++) for (let X = mx - 4; X <= mx + 3; X++) if (Y > my - 1 || !F.B && !F.M) put(X, Y, base && Math.abs(X - mx) > 3 ? base : skinAt(X > mx + 1 ? .85 : .98));
      if (mood === 'happy') { put(mx - 4, my - 1, dk); put(mx + 4, my - 1, dk); line(mx - 3, my, mx + 3, my, dk); line(mx - 2, my + 1, mx + 2, my + 1, te); line(mx - 2, my + 2, mx + 2, my + 2, [150, 50, 52]); }
      else if (mood === 'angry') { line(mx - 3, my - 1, mx + 3, my - 1, dk); line(mx - 3, my, mx + 3, my, te); put(mx - 4, my, dk); put(mx + 4, my, dk); put(mx - 1, my, [196, 186, 180]); put(mx + 2, my, [196, 186, 180]); line(mx - 4, my + 1, mx + 4, my + 1, dk); }
      else if (mood === 'hurt') { line(mx - 3, my, mx + 2, my, te); put(mx - 4, my + 1, dk); line(mx - 3, my + 1, mx + 3, my + 1, dk); line(mx - 2, my - 1, mx + 3, my - 1, dk); put(mx + 3, my, dk); put(mx + 3, my + 2, [176, 40, 40]); put(mx + 3, my + 3, [176, 40, 40]); }
      else { line(mx - 2, my, mx + 2, my, dk); put(mx - 3, my + 1, dk); put(mx + 3, my + 1, dk); put(mx - 4, my + 2, dk); line(mx - 1, my + 2, mx + 1, my + 2, S1c); }
    }
    // 6) 나이 주름
    if (slot !== 7 && !F.W && ab >= 46) { const n = ab >= 66 ? 3 : ab >= 56 ? 2 : 1, wr = mix(S2c, S1c, .4 + n * .15), wl = (a, b, u, v) => { for (let k = 0; k <= 6; k++) { const X = Math.round(a + (u - a) * k / 6), Y = Math.round(b + (v - b) * k / 6); if (isSk(X, Y)) put(X, Y, wr); } }; if (!F.G) { wl(nx - 4, ny + 4, nx + 1, ny + 5); wl(fx - 2, ny + 4, fx + 1, ny + 4); } if (n > 1) { wl(mx - 6, my - 6, mx - 8, my); wl(nx - 7, ny - 1, nx - 9, ny - 3); wl(nx - 7, ny + 1, nx - 9, ny + 2); wl(nx - 4, by - 4, fx, by - 4); } if (n > 2) { wl(nx - 3, by - 7, fx - 1, by - 7); wl(mx - 9, my + 2, mx - 7, my + 6); } }
    x.putImageData(I, 0, 0); c.H = hb; c.T = { nx, ny, fx, by, mx, my, hat: F.hat, B: F.B, M: F.M }; return c; // H·T: 나라 느낌(js/folk.js)이 씀
  }
  A.portrait = function (p, o) {
    p = p || {}; o = o || {}; const S = o.S || ISLE.S || {}, nt = (S.nations || []).find(n => n.id === p.nation), era = Math.max(0, Math.min(6, o.era != null ? o.era | 0 : nt ? nt.era : 0)), color = o.color != null ? o.color : nt ? nt.color : p.nation, mood = MOOD[o.mood] || 'calm', fem = isF(p.sex);
    let age = o.age != null ? o.age : p.born != null && (p.died != null || S.year != null) ? (p.died != null ? p.died : S.year) - p.born : 32; age = Math.max(12, Math.min(90, Number.isFinite(age) ? age : 32)); const ab = age < 36 ? 12 + Math.floor((age - 12) / 6) * 6 : 36 + Math.floor((age - 36) / 5) * 5;
    const hs = p.house != null && p.house !== -1 ? strH('h' + p.house) : (p.face | 0) * 13 + 5, fs = p.face != null ? p.face | 0 : strH(p.id || p.name || 0), lk = A.look(p, S.people ? S : null), fc = faceOf(p, era, age, S.people ? S : null), slot = fc.slot, im = (ISLE.IMG || {})[faceName(fc.era, slot)], rank = p.ruler ? 'ruler' : p.general ? 'general' : p.cls ? 'soldier' : 'people';
    const FK = ISLE.Folk, fo = FK && im && fc.slot !== 7 && (nt ? FK.of(S, nt.id) : FK.byColor(S, color));
    const key = [fo ? [fo.f, fo.v, fc.fk || 0, FK.ready() ? 1 : 0].join('.') : '', im ? Object.values(lk).join('.') : '', hs, fs, era, ckey(color), mood, ab, fem, rank, p.cls, p.trait, p.wounded ? 1 : 0, im ? 'i' + fc.era + '_' + slot : '', o.bg === false ? 0 : 1].join('|');
    const who = faceName(fc.era, slot), pic = memo('p', key, () => {
      const N = nat(color), bg = N, out = canvas(96, 96), x = out.getContext('2d',{willReadFrequently:true}), h = n => hash(hs, n), f = n => hash(fs, n + 50), gene = (n, k) => { k = k == null ? .72 : k; return (h(n) * k + f(n) * (1 - k)) * 2 - 1; };
      if (o.bg !== false) { const im2 = x.createImageData(96, 96), a = mix(mix(N[1], [52, 46, 60], .55), N[2], .1), b = mix(mix(N[1], [30, 26, 40], .7), [30, 26, 40], .2), BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let Y = 0; Y < 96; Y++) for (let X = 0; X < 96; X++) { const d = 1.15 - Math.hypot(X - 34, Y - 30) / 62 * 1.1, t = Math.floor(d * 3 + BY[(Y & 3) * 4 + (X & 3)] / 16) / 3, c = mix(b, mix(a, N[2], .22), Math.max(0, Math.min(1, t))), i = (Y * 96 + X) * 4; im2.data[i] = c[0]; im2.data[i + 1] = c[1]; im2.data[i + 2] = c[2]; im2.data[i + 3] = 255; } x.putImageData(im2, 0, 0); }
      if (im) { const d0 = dressFace(im, fc.era, slot, p, ab, mood, lk), r = A.recolor(d0 && fo && slot < 100 && FK.face(d0, d0.T, { era: fc.era, rank, fem, id: lk.id, age: ab, f: fo.f, v: fo.v, fk: fc.fk, H: d0.H, slot }) || d0 || im, color), s = Math.min(96 / r.width, 96 / r.height); let src = r, cw = r.width, ch = r.height; if (s < 1) { x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; } else x.imageSmoothingEnabled = false; const W = Math.round(cw * (s < 1 ? s : Math.max(1, Math.floor(s)))), H2 = Math.round(ch * (s < 1 ? s : Math.max(1, Math.floor(s)))); x.drawImage(src, Math.round((96 - W) / 2), 96 - H2, W, H2); return out; }
      const gi = Math.floor(h(20) * 6), H0 = HAIR[hash(fs, 21) > .82 ? (gi + 1) % 6 : gi], gr = Math.max(0, Math.min(1, (ab - 42 - h(22) * 8) / 24)), H = H0.map((c, i) => mix(c, [[62, 58, 74], [128, 126, 142], [178, 176, 184], [216, 214, 214], [246, 244, 238]][i], gr)), sk = SKIN[Math.floor(h(23) * 4.99)], Sk = sk.slice(); Sk[4] = mix(sk[3], [255, 248, 230], .4);
      const gen = rank === 'general' || rank === 'soldier'; let style = FW[fem ? 'f' : 'm'][era], v = f(30), hat = 0; if (!fem) { if (era === 3) style = rank === 'ruler' && v > .3 ? 'wig' : gen ? 'tail' : v > .5 ? 'tail' : 'side'; if (era === 2) style = v > .55 ? 'bowl' : v > .25 ? 'tail' : 'side'; if (era === 1) style = v > .4 ? 'curly' : 'crop'; if (era === 4) style = v > .4 ? 'side' : 'slick'; if (era === 6) style = v > .5 ? 'side' : v > .25 ? 'crop' : 'slick'; if (ab > 52 && h(31) > .5 && era > 0 && style !== 'wig') style = 'bald'; } else { if (era === 0 && v > .6) style = 'braid'; if (era === 1 && v > .6) style = 'part'; if (era === 2 && (rank !== 'people' || v > .6)) style = v > .5 ? 'braid' : 'part'; if (era === 6) style = v > .66 ? 'bob' : v > .33 ? 'pony' : 'part'; if (era === 4) style = v > .5 ? 'updo' : 'bun'; if (gen && era > 2) style = era === 5 ? 'bob' : 'bun'; }
      const t = hash(fs, 33); if (rank === 'ruler') hat = [t > .35 ? 'band' : 'bone', 'laurel', 'crown', fem ? 'tiara' : 0, fem ? 'tiara' : 0, 0, 0][era]; else if (rank === 'general') hat = [t > .5 ? 'bone' : 'band', t > .35 ? 'helm1' : 0, t > .45 ? 'coif' : 0, t > .4 ? 'tri' : 0, t > .4 ? 'kepi' : 0, t > .3 ? 'peak' : 0, t > .4 ? 'beret' : t > .2 ? 'helm6' : 0][era]; else if (rank === 'soldier') hat = ['band', t > .3 ? 'helm1' : 0, t > .3 ? 'coif' : 0, t > .3 ? 'tri' : 0, t > .3 ? 'kepi' : 0, 'helm5', p.cls === 'range' ? 'boon' : 'helm6'][era]; if (p.cls === 'medic' && era < 4 && rank !== 'ruler') hat = 0;
      if (style === 'updo' && hat && hat !== 'tiara') style = 'bun';
      const HW = style === 'wig' ? M.white : H, bv = f(40), beard = fem || ab < 20 ? 0 : era === 5 || era === 6 ? (bv > .7 ? 1 : bv > .45 ? .5 : 0) : era === 3 ? (bv > .5 ? 1 : 0) : bv > (era === 4 ? .6 : .45) ? (ab > 50 && bv > .6 ? 3 : 2) : bv > .22 ? 1 : .5;
      const G = portraitPix({ era, mood, age: ab, N, fem, S: Sk, H: HW, H0, rank, cls: p.cls, style, hat, beard, goat: h(41) > .5, burn: !fem && era === 4 && beard < 2 && ab > 26, seed: fs, sd: f(42) * 6, jaw: gene(1) * 2.2, chin: gene(2), nose: gene(3), hook: gene(4), brow: gene(5) + .3, cheek: gene(6) * .8, fat: Math.max(0, gene(7, .4)) * 2.2, gaunt: Math.max(0, gene(8)), recede: h(9), iris: [[74, 46, 30], [104, 66, 34], [52, 82, 112], [66, 98, 66], [88, 84, 92]][Math.floor(h(10) * 5)], scar: p.wounded || rank !== 'people' && p.trait === '용감' && f(44) > .6 });
      const c = canvas(96, 96), y = c.getContext('2d',{willReadFrequently:true}), d = y.createImageData(96, 96); d.data.set(G.d); y.putImageData(d, 0, 0); x.drawImage(c, 0, 0); return out;
    });
    pic.who = who; pic.late = !im && hasWhole(who); return pic; // who: 쓴 얼굴 그림 이름(test/face_one.py 가 사람마다 하나인지 봄), late: 그림이 아직 안 와서 임시로 그린 얼굴
  };
  A.faceReady = () => { const l = ISLE.IMG_LIST || []; return !l.length || ['portrait_2_0', 'whole_'].every(k => { const n = l.find(q => q.startsWith(k)); return !n || ISLE.IMG && ISLE.IMG[n]; }); };
})(typeof window !== 'undefined' ? window : globalThis);
