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
    return [mix(mul(m, .26), [20, 14, 42], .5), mix(mul(m, .62), [44, 42, 98], .2 * k), m, mix(m, [255, 240, 200], .3 * k), mix(m, [255, 252, 232], .64 * k)];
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
        (x, y) => g * (1 - (x - x0) / (x1 - x0 + .01) * 1.1 - (y - y0) / (y1 - y0 + .01) * .9), R, o);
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
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) < 0) { let i = at(x, y + 1); if (i < 0) i = at(x + 1, y); if (i < 0) i = at(x - 1, y); if (i < 0) i = at(x, y - 1); if (i >= 0) this.set(x, y, mix([s[i] * .22, s[i + 1] * .2, s[i + 2] * .26], [20, 13, 32], .62)); }
    },
    out() { this.outline(); this.T = null; this.fx.forEach(f => f()); const c = canvas(this.w, this.h), x = c.getContext('2d'), im = x.createImageData(this.w, this.h); im.data.set(this.d); x.putImageData(im, 0, 0); return c; }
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
      const a = [hip[0] + s * P.hipd, hip[1]], b = [cx + f[0] * L, gy - P.lr * .8 - (f[1] || 0) * L], v = far ? -.55 : 0; let [kn, an] = ik(a, b, L * 1.02, -1);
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
      const e = (u, w) => { const q = F.h(u, .08), x = Math.round(q[0]), y = Math.round(q[1]); for (let i = 0; i < w; i++) { G.set(x + i, y - 1, ink); G.set(x + i, y, i === 0 ? [250, 246, 236] : ink); G.set(x + i, y + 1, i === 0 ? [225, 220, 220] : ink); } G.set(x + w - 1, y - 0, F.ps.shut ? S[2] : [90, 70, 90]); if (F.ps.shut) for (let i = 0; i < w; i++) { G.set(x + i, y - 1, S[2]); G.set(x + i, y, ink); G.set(x + i, y + 1, S[2]); } };
      e(.05, 3); e(.62, 2); const b1 = F.h(-.05, -.16), b2 = F.h(.35, -.1), b3 = F.h(.6, -.1), b4 = F.h(.85, -.16); G.line(b1, b2, H[1]); G.line(b3, b4, H[1]);
      const n = F.h(.52, .3); G.set(Math.round(n[0]), Math.round(n[1]), S[1]); G.set(Math.round(n[0]) + 1, Math.round(n[1]), S[1]); G.set(Math.round(n[0]) - 1, Math.round(n[1]) - 1, S[4]);
      G.line(F.h(.28, .6), F.h(.62, .58), F.ps.yell ? [70, 20, 30] : S[1]); if (F.ps.yell) G.line(F.h(.32, .68), F.h(.56, .68), [130, 40, 44]);
      G.ell(F.h(-.42, .16), r * .15, r * .22, S, { ol: false });
    } else { const a = F.h(.12, .1), b = F.h(.7, .1), s = F.ps.shut; G.set(Math.floor(a[0]), Math.floor(a[1]), s ? S[2] : ink); G.set(Math.floor(a[0]), Math.floor(a[1]) + 1, ink); G.set(Math.floor(b[0]), Math.floor(b[1]), s ? S[2] : ink); G.set(Math.floor(b[0]), Math.floor(b[1]) + 1, ink); const n = F.h(-.05, .45); G.set(Math.floor(n[0]), Math.floor(n[1]), S[3]); }
    if (O.beard) F.hp([[-.45, .25], [-.1, .55], [.3, .5], [.75, .5], [.85, .55], [.55, 1.25 + (O.beard - 1) * .4], [.1, 1.15 + (O.beard - 1) * .3], [-.35, .8]], H, {});
  }

  // ───────── 자세 ─────────
  // [기울기, 엉덩이x, 앞발, 뒷발, 손N x,y, 손F x,y, 무기각도]  — 6장(준비·당김·더당김·때림·이어짐·돌아옴)
  const K = {
    swing: { i: [.03, 0, -.28, .3, .3, .62, .5, .5, -62], a: [[0, 0, -.28, .3, .3, .5, .5, .5, -70], [-.15, -.1, -.4, .3, -.4, -.45, .6, .4, -125], [-.2, -.12, -.45, .35, -.5, -.6, .6, .35, -150], [.32, .4, -.4, .85, .9, .05, .1, .5, 8], [.36, .45, -.4, .9, .65, .65, 0, .5, 52], [.12, .2, -.3, .5, .4, .6, .4, .5, -20]] },
    thrust: { i: [.03, 0, -.28, .3, .22, .6, .5, .45, -78], a: [[.05, 0, -.3, .3, .2, .5, .5, .4, -45], [-.08, -.15, -.45, .3, -.5, .3, .6, .35, -6], [-.12, -.2, -.5, .3, -.65, .3, .6, .35, -4], [.3, .45, -.5, .95, .9, .25, .35, .4, 0], [.26, .4, -.45, .9, .75, .3, .35, .4, 0], [.08, .15, -.3, .5, .2, .5, .5, .45, -40]] },
    pike: { i: [.02, 0, -.3, .3, -.1, .62, .5, .5, -74], a: [[.05, 0, -.35, .35, -.25, .5, 0, 0, -30], [-.06, -.15, -.5, .35, -.6, .35, 0, 0, -6], [-.1, -.2, -.55, .35, -.75, .35, 0, 0, -4], [.28, .4, -.55, .9, .35, .35, 0, 0, 0], [.24, .35, -.5, .85, .25, .38, 0, 0, 0], [.08, .1, -.35, .5, -.1, .5, 0, 0, -35]] },
    toss: { i: [.02, 0, -.28, .3, .25, .6, .45, .55, -72], a: [[-.05, 0, -.35, .35, -.2, -.3, .7, .1, -10], [-.22, -.15, -.45, .4, -.7, -.45, .85, -.1, -14], [-.28, -.2, -.5, .45, -.8, -.4, .9, -.15, -16], [.34, .4, -.5, .8, .95, -.15, 0, .5, 4], [.38, .4, -.45, .8, .75, .45, -.2, .5, 40], [.1, .15, -.3, .45, .3, .5, .4, .5, -40]] },
    bow: { i: [.02, 0, -.3, .3, .2, .5, .7, .35, -30], a: [[0, 0, -.35, .4, .5, 0, .95, 0, 0], [-.06, 0, -.4, .45, .1, -.02, .98, -.04, 0], [-.08, 0, -.4, .45, -.3, -.04, .98, -.06, 0], [-.05, 0, -.4, .45, -.55, -.1, .98, -.04, 0], [-.02, 0, -.4, .45, -.5, .1, .98, 0, 0], [0, 0, -.3, .35, 0, .4, .8, .2, -10]] },
    gun: { i: [.03, 0, -.28, .3, .05, .62, 0, 0, -58], a: [[.05, 0, -.4, .4, .1, .35, 0, 0, -20], [.08, 0, -.45, .45, .18, .1, 0, 0, 0], [.08, 0, -.45, .45, .18, .08, 0, 0, 0], [-.05, -.08, -.45, .45, .02, .04, 0, 0, -5], [0, -.04, -.45, .45, .08, .1, 0, 0, -3], [.05, 0, -.35, .4, .1, .4, 0, 0, -25]] },
    heal: { i: [.02, 0, -.2, .25, .4, .5, .35, .6, 0], a: [[.05, 0, -.2, .25, .5, .4, .4, .5, 0], [-.04, 0, -.25, .3, .3, -.1, .4, .45, -10], [-.05, 0, -.25, .35, .3, -.3, .5, .4, -15], [.15, .15, -.3, .5, .85, -.1, .6, .3, 0], [.18, .15, -.3, .5, .9, .05, .7, .3, 0], [.05, .05, -.2, .3, .5, .4, .4, .5, 0]] },
    sling: { i: [.02, 0, -.28, .3, .3, .6, .4, .6, 80], a: [[0, 0, -.35, .35, .1, -.6, .6, .2, -120], [-.12, -.1, -.4, .4, -.1, -.9, .8, 0, 170], [-.18, -.12, -.45, .4, -.3, -.85, .85, -.05, 100], [.28, .3, -.5, .7, .9, -.2, .1, .5, -10], [.3, .3, -.45, .7, .7, .5, 0, .5, 60], [.08, .1, -.3, .4, .3, .5, .4, .6, 80]] }
  };
  const toPose = a => ({ lean: a[0], hx: a[1], fN: [a[2], 0], fF: [a[3], 0], hN: [a[4], a[5]], hF: [a[6], a[7]], wa: rad(a[8]) });
  function pose(act, mode, i, n, kneel) {
    const s = K[act]; let p;
    if (mode === 'attack') { const j = n === 4 ? [1, 3, 4, 5][i] : i; p = toPose(s.a[j]); p.phase = j; p.fire = j === 3; p.yell = j === 3 || j === 2; }
    else if (mode === 'hurt') { p = toPose(s.i); p.lean = -.3; p.hx = -.2; p.fF[0] = .1; p.hN = [.1, .2]; p.hF = [.6, .1]; p.shut = 1; p.yell = 1; p.nod = -.2; if (i) { p.lean = -.18; p.crouch = .12; } }
    else if (mode === 'dead') { p = toPose(s.i); p.shut = 1; p.free = 1; p.fN = [-.18, 0]; p.fF = [.18, 0]; p.hN = [.2, .75]; p.hF = [.5, .6]; }
    else if (mode === 'walk' || mode === 'run') { const f = i / n * Math.PI * 2, r = mode === 'run'; p = toPose(s.i); const am = r ? .82 : .5, li = r ? .42 : .22; p.fN = [Math.cos(f) * am, Math.max(0, -Math.sin(f)) * li]; p.fF = [-Math.cos(f) * am, Math.max(0, Math.sin(f)) * li]; p.dy = -Math.abs(Math.sin(f)) * (r ? 1.4 : 1); p.lean = r ? .26 : .09; p.hN = [s.i[4] + Math.cos(f) * -.14, s.i[5] - (r ? .1 : 0)]; }
    else { p = toPose(s.i); const b = [0, 0, 1, 1][i % 4]; p.br = b; p.dy = 0; p.crouch = b * (1 / 26); p.shut = 0; }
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
    spear: (len, tip, back, pen) => F => { const b = back || 6; F.bar(-b, 0, len, 0, .62, M.wood, { t: 3 }); F.wp([[len - .5, -1.1], [len + 1.4, -1.25], [len + 4.6, 0], [len + 1.4, 1.25], [len - .5, 1.1]], tip); if (pen) F.wp([[len - 1, .3], [len - 5, .3], [len - 4, 4.2], [len - 1.6, 2.2]], pen); if (F.big && tip === M.stone) F.bar(len - 1.6, 0, len, 0, 1.2, M.linen); F1.stab(F, len + 5); },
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
      if (c === 'guard') return X({ act: 'pike', two: 6, wpn: W.spear(19, M.steel, 8, N), hat: HT.kettle(), tor: M.khaki, arm: M.khaki, tex: G0quilt, leg: { r: N, b: M.leather, bh: .3 }, skirt: { r: M.khaki, l: .4 }, deco: F => { F.tp([[-1.04, .3], [-1.04, .9], [-.6, 1.06], [.6, 1.06], [1.04, .9], [1.04, .3]], M.steel); D.belt(N)(F); }, beard });
      if (c === 'range') return X({ act: 'gun', two: 5, wpn: W.xbow, back: BK.pavise(N), hat: HT.hood(M.iron), hs: 'none', tor: M.brown, arm: M.brown, leg: { r: M.khaki, b: M.leather }, skirt: { r: M.brown, l: .42 }, deco: D.belt(N), neck: M.iron });
      if (c === 'fast') return X({ act: 'thrust', wpn: W.spear(17, M.steel, 7, N), hat: HT.great(N), hs: 'none', arm: M.steel, tor: N, hand: M.iron, leg: { r: M.steel, b: M.steel }, pad: M.steel, horse: 2, seat: 2, shield: null, deco: D.belt(M.leather) });
      if (c === 'medic') return X({ act: 'heal', wpn: W.jar, tor: M.brown, arm: M.brown, sl: 1.3, skirt: { r: M.brown, l: .92, w: 1.45 }, hs: sex ? 'none' : 'none', hat: sex ? seq(HT.hood(M.brown)) : HT.tonsure, deco: F => { F.tp([[-1.05, .85], [-.7, 1.2], [.7, 1.16], [1, .9], [.4, .75], [-.4, .7]], M.brown, { v: -.2 }); D.belt(M.linen)(F); F.G.bar(F.t(.4, .05), [F.t(.4, 0)[0], F.t(.4, 0)[1] + 5 * F.k], .7 * F.k, M.linen); F.G.ell(F.t(-1.05, 0), 1.8 * F.k, 1.9 * F.k, N); }, beard: 0 });
      return X({ act: 'swing', tor: M.linen, arm: M.linen, hat: HT.hood(N), hs: 'none', leg: { r: M.brown, b: M.leather }, skirt: { r: M.linen, l: .35 }, deco: D.belt(M.leather), veh: 'treb' });
    }
    if (era === 3) {
      const coat = { tor: N, arm: N, fore: N, skirt: { r: N, l: .55, w: 1.45 }, leg: { r: M.linen, s: M.white, b: M.black, bh: .2 } }, lapel = F => { F.tp([[.02, .1], [.62, .1], [.5, 1.02], [.12, 1.02]], M.linen); D.btn(F); };
      if (c === 'melee') return X(Object.assign(coat, { act: 'pike', two: 5, wpn: W.musket({ l: 13, bay: 1 }), hat: HT.tricorne(N), hs: sex ? 'long' : 'braid', deco: seq(lapel, D.sash(M.white)), back: cape }));
      if (c === 'guard') return X(Object.assign(coat, { act: 'toss', hat: HT.mitre(N), deco: seq(lapel, D.sash(M.white), D.belt(M.white)), wpn: F => { const q = F.hN, k = F.k, j = F.ps.phase, h = j === 3 ? [q[0] + 8 * k, q[1] - 2 * k] : j === 4 ? null : [q[0] + .8 * k, q[1] - 1.8 * k]; if (!h) return; F.G.ell(h, 1.9 * k, 1.9 * k, M.black); F.G.fx.push(() => { const s = [h[0] + 1 * k, h[1] - 2.6 * k]; F.G.set(Math.round(s[0]), Math.round(s[1]), [255, 240, 150]); F.G.set(Math.round(s[0]) + 1, Math.round(s[1]) - 1, [255, 150, 50]); if (F.big) F1.puff(F.G, [s[0] + 2, s[1] - 5], 2.5); }); }, back: F => { const a = F.t(-1.6, -.5), b = F.t(-.9, 1.9); F.G.bar(a, b, 1.1 * F.k, M.wood); F.G.bar(b, [b[0] + .8 * F.k, b[1] - 3 * F.k], .5 * F.k, M.steel, { t: 3 }); }, fat: 1.1 }));
      if (c === 'range') return X({ act: 'gun', two: 5, wpn: W.musket({ l: 13, match: 1, smoke: 1 }), hat: HT.plume(N), hs: 'long', beard, tor: M.leather, arm: N, sl: 1.35, leg: { r: N, s: M.linen, b: M.leather, bh: .2, f: 1.35 }, skirt: { r: M.leather, l: .22 }, deco: F => { D.sash(M.brown)(F); for (let i = 0; i < 4; i++) { const q = F.t(-.55 + i * .42, .8 - i * .2); F.G.cap(q, .55 * F.k, [q[0], q[1] + 1.6 * F.k], .6 * F.k, M.wood); } }, post: F => { if (F.ps.phase == null || F.ps.phase > 4 || F.ps.free) return; const a = F.w(7, .8); F.G.bar(a, [a[0] + .5 * F.k, F.gy], .6 * F.k, M.wood, { t: 3 }); F.G.line([a[0] - 1.4 * F.k, a[1] - 1 * F.k], a, M.iron[3]); F.G.line([a[0] + 1.4 * F.k, a[1] - 1 * F.k], a, M.iron[3]); } });
      if (c === 'fast') return X(Object.assign(coat, { act: 'swing', wpn: W.sabre, hat: HT.tricorne(N), hs: 'braid', leg: { r: M.linen, b: M.black, bh: .8 }, deco: seq(lapel, D.sash(M.white)), horse: 1, seat: 2, back: F => { const a = F.t(-1.3, -.4), b = F.t(-1.1, 1.5); F.G.bar(a, b, 1 * F.k, M.wood); F.G.bar(b, [b[0], b[1] - 3 * F.k], .5 * F.k, M.iron, { t: 3 }); } }));
      if (c === 'medic') return X({ act: 'heal', wpn: W.saw, tor: M.brown, arm: M.linen, fore: skin, skirt: { r: M.brown, l: .45 }, leg: { r: M.brown, s: M.white, b: M.black, bh: .15 }, hat: sex ? HT.nurse : HT.cap(M.brown), beard, deco: F => { const { G, hip, P } = F; F.tp([[-.55, .05], [-.5, .85], [.7, .85], [.8, .05]], M.white); G.poly([F.t(-.75, .1), F.t(.95, .1), [hip[0] + P.wh * 1.15, hip[1] + P.leg * .62], [hip[0] - P.wh * .8, hip[1] + P.leg * .62]], M.white); G.ell([hip[0] + P.wh * .3, hip[1] + P.leg * .3], 1.3 * F.k, 1 * F.k, M.red, { ol: false, v: -.2 }); if (F.big) { G.ell([hip[0] - 2, hip[1] + 5], 2, 1.5, M.red, { ol: false }); } D.belt(N)(F); G.poly([[hip[0] - P.wh * 2.2, hip[1] + 1 * F.k], [hip[0] - P.wh * .9, hip[1] + 1 * F.k], [hip[0] - P.wh * .9, hip[1] + 4.4 * F.k], [hip[0] - P.wh * 2.2, hip[1] + 4.4 * F.k]], M.leather); } });
      return X(Object.assign(coat, { act: 'gun', hat: HT.tricorne(N), hs: 'braid', deco: lapel, veh: 'cannon' }));
    }
    if (era === 4) {
      if (c === 'melee') return X({ act: 'pike', two: 5, wpn: W.musket({ l: 13, bay: 1 }), hat: HT.shako(N), tor: N, arm: N, leg: { r: M.white, b: M.black, bh: .3 }, skirt: { r: N, l: .18 }, deco: D.cross, back: BK.pack(M.brown, .7, M.gray), pad: M.gold });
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
      crew(-40, 'gun');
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
      if (T5) { B([18, h(-39) + el * .4], [58 + r, h(-40) + el * 1.6], 5, C); B([52 + r, h(-40) + el * 1.5], [59 + r, h(-40) + el * 1.6], 7, C); P([[-20, h(-29)], [-23, h(-41)], [-14, h(-49)], [12, h(-49)], [22, h(-42)], [22, h(-30)]], C2, { curve: big }); P([[-10, h(-48)], [-9, h(-54)], [3, h(-54)], [4, h(-48)]], C); P([[-12, h(-44)], [2, h(-44)], [2, h(-34)], [-12, h(-34)]], N); if (big) G.ell(q(-5, h(-39)), 3, 3, M.white, { ol: false }); P([[-w + 6, h(-29)], [-w + 6, h(-36)], [-30, h(-36)], [-29, h(-29)]], M.khaki); }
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
      const z = big ? (O.veh === 'mbt' ? .86 : O.veh === 'treb' ? 1 : .98) : (O.veh === 'treb' ? .3 : O.veh === 'mg' ? .33 : /cannon|field|howitzer/.test(O.veh) ? .32 : O.veh === 'mbt' ? .245 : .27), dead = mode === 'dead';
      if (mode === 'hurt') G.rot(-.07, w / 2, gy, big ? -4 : -1, 0); else if (dead) { G.dv = -.75; if (i === n - 1 || n === 1) G.rot(.05, w / 2, gy, 0, big ? 1 : 0); }
      vehicle(G, O.veh, N, z, w / 2 + (/tank|mbt/.test(O.veh) ? -4 * z : O.veh === 'howitzer' || O.veh === 'cannon' || O.veh === 'field' ? 2 * z : 0), gy, { ph, atk: atkJ, run, br, i, n, hurt: mode === 'hurt', dead, smoke: dead }, O);
      return G.out();
    }
    if (O.horse) {
      const f = o.face | 0, R = HC[Math.floor(hash(f, 9) * 4)], z = big ? .8 : .285, ox = big ? 58 : 14.5, dead = mode === 'dead', k = P.k; let dy = 0;
      if (dead) { const t = n === 1 ? 1 : i / (n - 1); if (t < 1) { G.rot(-.25 - t * .5, ox - 10 * z, gy, 0, 0); } else { // 기수만 바닥에
          const p = pose(O.act, 'dead', 0, 1); G.rot(-Math.PI / 2, w / 2, gy, big ? 30 : 11, big ? -11 : -3.5); figure(G, P, p, Object.assign({}, O, { seat: 0 }), w / 2, gy); return G.out(); } }
      if (mode === 'hurt') G.rot(-.16, ox - 20 * z, gy);
      const ps = pose(O.act, mode === 'run' ? 'idle' : mode === 'walk' ? 'idle' : mode, i, n), gal = run || (atkJ != null && atkJ >= 2 && atkJ <= 4), hz = atkJ === 3 ? 4 : 0;
      dy = horse(G, ox + hz * z, gy, z, R, { ph: atkJ != null ? 5.2 : ph, run: gal, br, mane: O.horse === 2 ? N : ramp(mul(R[2], .5)), cloth: N, capar: O.horse === 2 ? N : null, saddle: O.seat === 2, sock: hash(f, 11) > .5 });
      ps.seat = O.seat; ps.crouch = 0; ps.hx = 0; if (run && /thrust/.test(O.act)) { ps.wa = rad(-22); ps.hN = [.1, .5]; } if (run) ps.lean = .16; ps.lean = Math.max(-.3, Math.min(.24, ps.lean));
      const RP = big ? Object.assign({}, P, { tor: 19, r: 8.8, hd: 11, k: 2.4 }) : Object.assign({}, P, { tor: 5.6, hd: 4.6, r: 4.4, arm: 6, k: .86 }), hipY = gy - 53 * z + dy;
      const fg = figure(G, RP, ps, O, ox - 2 * z + hz * z, hipY + RP.leg); if (fg.leg) fg.leg();
      return G.out();
    }
    const cx0 = big ? 58 : 14, ps = pose(O.act, mode, i, n, O.kneel);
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
    const N = nat(color), c = canvas(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const r = d[i], g = d[i + 1], b = d[i + 2]; if (b > 60 && b - r > b * .3 && b - g > b * .22 && Math.abs(r - g) < b * .32) { const l = (r * .3 + g * .59 + b * .11) / 255, t = l < .1 ? [N[0], N[1], l / .1] : l < .32 ? [N[1], N[2], (l - .1) / .22] : l < .65 ? [N[2], N[3], (l - .32) / .33] : [N[3], N[4], (l - .65) / .35], q = mix(t[0], t[1], t[2]); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } }
    x.putImageData(im, 0, 0); return c;
  };
  function imgFrames(im, w, h, gy, color) { // 가로로 이어진 여러 장 또는 한 장
    const fw = im.height * w / h, n = Math.max(1, Math.round(im.width / fw)), cw = Math.floor(im.width / n), out = [], src = A.recolor(im, color), sx = src.getContext('2d');
    let x0 = cw, x1 = 0, y0 = im.height, y1 = 0; for (let k = 0; k < n; k++) { const d = sx.getImageData(k * cw, 0, cw, im.height).data; for (let y = 0; y < im.height; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 < x0) return null; const s = Math.min(1, (w - 2) / (x1 - x0 + 1), (gy - 1) / (y1 - y0 + 1)), W2 = Math.round((x1 - x0 + 1) * s), H2 = Math.round((y1 - y0 + 1) * s);
    for (let k = 0; k < n; k++) { const c = canvas(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, k * cw + x0, y0, x1 - x0 + 1, y1 - y0 + 1, Math.round((w - W2) / 2), gy - H2, W2, H2); out.push(c); } return out;
  }
  const shift = (c, dx, dy, rot, dark) => { const o = canvas(c.width, c.height), x = o.getContext('2d'); x.imageSmoothingEnabled = false; if (rot) { x.translate(c.width / 2, c.height * .94); x.rotate(rot); x.drawImage(c, -c.width / 2 + dx, -c.height * .94 + dy); } else x.drawImage(c, dx, dy); if (dark) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(16,12,30,.55)'; x.fillRect(0, 0, c.width, c.height); } return o; };
  function fromImg(key, color, w, h, gy, spec) {
    const I = ISLE.IMG || {}, a = I[key + '_idle']; if (!a) return null; const id = imgFrames(a, w, h, gy, color); if (!id) return null; const at = I[key + '_attack'] ? imgFrames(I[key + '_attack'], w, h, gy, color) || id : id, veh = /_(fast|siege)_[56]$/.test(key), s = w / 32, r = { w, h };
    const pick = (l, n, f) => Array.from({ length: n }, (_, i) => l.length >= n ? l[Math.floor(i * l.length / n)] : f(l[Math.min(l.length - 1, Math.floor(i * l.length / n))], i));
    r.idle = pick(id, 4, (c, i) => shift(c, 0, i > 1 ? 1 : 0)); const mv = n => Array.from({ length: n }, (_, i) => shift(id[i % id.length], 0, i % 2 ? -Math.ceil(s * .6) : 0)), q = spec.big ? [0, -2, -3, 6, 4, 1] : [-2, 3, 2, 0]; r[spec.big ? 'run' : 'walk'] = mv(spec.big ? 6 : 4);
    r.attack = q.map((dx, i) => at.length > 1 ? at[Math.floor(i * at.length / q.length)] : shift(i >= (spec.big ? 2 : 1) && i < q.length - 1 ? at[0] : id[0], Math.round(dx * (spec.big ? 1.5 : 1)), 0));
    r.hurt = Array.from({ length: spec.big ? 2 : 1 }, (_, i) => shift(id[0], -2 * s * (i ? .5 : 1), 0, -.12)); r.dead = Array.from({ length: spec.big ? 3 : 1 }, (_, i) => { const t = spec.big ? (i + 1) / 3 : 1; return veh ? shift(id[0], 0, 0, .05 * t, 1) : shift(id[0], 0, -h * .1 * t, -Math.PI / 2 * t); }); return r;
  }

  // ───────── 바깥에 주는 함수 ─────────
  const cache = new Map(), counts = {}, LIM = { u: 90, b: 14, p: 160, w: 200 };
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

  /*PORTRAIT*/
})(typeof window !== 'undefined' ? window : globalThis);
