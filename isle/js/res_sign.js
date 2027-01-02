/* res_sign.js — 자원 표지판: 이 자원이 무슨 일을 하는지 보자마자 알게(광수 2027-01-02 "아주 보기 쉽게 하면 되고")
   스위치 ISLE.RESSIGN (기본 켬). 셈은 안 바꿈. 곳간(keep)은 보이는 것만 밥에 합침.
   role(k) 표지판 여섯 가운데 하나 · line(k) 하는 일 한 줄 · big(k) 빈 자리 그림 이름 · chip(k, 둘째인가) 창에 넣는 표지판 · draw(...) 지도(map.js labels 가 부름) · teach 처음 만난 일 한 번씩 */
(function () {
  'use strict';
  const ISLE = window.ISLE, WR = { willReadFrequently: true }; if (ISLE.RESSIGN == null) ISLE.RESSIGN = true;
  const on = () => ISLE.RESSIGN === true, K = k => ISLE.Mines.KIND[k];
  // [글, 판 색, 테 색] 색이 저마다 다름
  const R = { food: ['밥', '#3f7a35', '#9ad07a'], build: ['집짓기', '#7a4a28', '#d09a66'], army: ['병사', '#a8302c', '#f08a7a'], happy: ['웃음', '#8a3f86', '#dc9ad6'], learn: ['배움', '#2b5f9e', '#8abcf0'], gold: ['돈', '#8f6a10', '#f2cc58'] };
  const LINE = {
    stone: '돌로 집과 벽을 싸게 지어요',
    hunt: '짐승 고기로 밥이 늘어요',
    fish: '물고기로 밥이 늘어요',
    honey: '달콤한 꿀에 모두 웃어요',
    fur: '따뜻한 옷에 모두 웃어요',
    herb: '아픈 데가 나아 모두 웃어요',
    copper: '구리로 병사를 더 거느려요',
    iron: '쇠로 병사를 더 거느려요',
    gold: '금을 팔아 돈을 많이 벌어요',
    salt: '소금에 절여 밥을 더 쌓아요',
    clay: '흙판에 글을 써 빨리 배워요',
    panning: '금모래로 돈을 많이 벌어요',
    wood: '나무로 집과 벽을 싸게 지어요',
    sheep: '포근한 털옷에 모두 웃어요',
    cattle: '소고기와 젖으로 밥이 늘어요',
    silver: '은을 팔아 돈을 많이 벌어요',
    gem: '예쁜 보석에 모두 웃어요',
    grape: '달콤한 포도에 모두 웃어요',
    horse: '말을 태워 병사를 더 거느려요',
    pearl: '고운 진주에 모두 웃어요',
    silk: '비단에 글을 써 빨리 배워요',
    charcoal: '숯불로 쇠를 달궈 병사를 늘려요',
    cotton: '목화를 팔아 돈을 많이 벌어요',
    spa: '더운물에 씻고 모두 웃어요',
    coal: '석탄 힘으로 싸게 지어요',
    oil: '차를 굴려 병사를 더 거느려요',
    rubber: '바퀴를 만들어 병사를 더 거느려요',
    gas: '가스 힘으로 싸게 지어요',
    hydro: '전깃불 아래서 빨리 배워요',
    rare: '새 기계를 만들어 빨리 배워요',
    wind: '바람 전기로 싸게 지어요',
    solar: '햇빛 전기로 빨리 배워요',
  };
  const role = k => { const t = K(k)[2]; return t === 'keep' ? 'food' : t; }, line = k => LINE[k] || '', img = n => { const i = ISLE.IMG && ISLE.IMG[n]; return i && i.width ? i : null; };
  const big = k => on() && img('rst_' + k) ? 'rst_' + k : 'node_' + k; // 옆에 쌓인 것이 보여 무엇인지 바로 앎
  const icon = (r, z) => { const c = document.createElement('canvas'); c.width = c.height = 24; const i = img('gin_' + r); if (i) c.getContext('2d', WR).drawImage(i, 0, 0, 24, 24); c.style.cssText = `width:${z}px;height:${z}px;image-rendering:pixelated;flex:none`; c.setAttribute('aria-hidden', 'true'); return c; };
  function chip(k, again) { const r = again ? 'gold' : role(k), q = R[r], e = document.createElement('i'); e.className = 'rsgn'; e.style.background = q[1]; e.style.borderColor = q[2]; e.append(icon(r, 24), q[0]); return e; }
  // 새 메뉴에서는 위 막대와 같은 흰 알약(멀면 동그라미 그림만, 가까우면 글까지)
  function pill(r, word, d, id) {
    const im = img('gin_' + r), q = R[r], m = document.createElement('canvas').getContext('2d'), F = getComputedStyle(document.body).getPropertyValue('--text') || getComputedStyle(document.body).fontFamily, font = `800 ${Math.round(13 * d)}px ${F}`; m.font = font; const p = 3 * d, h = Math.round(26 * d), ic = Math.round(20 * d), tw = word ? Math.ceil(m.measureText(q[0]).width) + 7 * d : 0, w = Math.round(h + tw), c = document.createElement('canvas'); c.width = w + 2 * p; c.height = h + 2 * p; const x = c.getContext('2d');
    x.shadowColor = 'rgba(16,32,48,.35)'; x.shadowBlur = 3 * d; x.shadowOffsetY = d; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(p, p, w, h, h / 2); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = q[1] + '26'; x.beginPath(); x.arc(p + h / 2, p + h / 2, h / 2 - 2 * d, 0, 7); x.fill();
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; if (im) x.drawImage(im, p + (h - ic) / 2, p + (h - ic) / 2, ic, ic); if (word) { x.font = font; x.textBaseline = 'middle'; x.fillStyle = q[1]; x.fillText(q[0], p + h, p + h / 2 + d * .5); } if (im) baked.set(id, c); return c;
  }
  // ── 지도. 판은 (일, 글 있나, 화면 배율)마다 한 번만 구움
  const baked = new Map(); function board(r, word, d) {
    const n5 = ISLE.MENU5 === true, id = r + word + d + n5; let c = baked.get(id); if (c) return c; if (n5) return pill(r, word, d, id); const im = img('gin_' + r), q = R[r], s = Math.max(1, Math.round(d)), px = Math.round(15 * d), m = document.createElement('canvas').getContext('2d'), F = getComputedStyle(document.body).fontFamily; m.font = `${px}px ${F}`;
    const ic = 24 * s, tw = word ? Math.ceil(m.measureText(q[0]).width) + 5 * s : 0, w = ic + tw + 4 * s, h = ic + 2 * s; c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#1b1622'; x.fillRect(0, 0, w, h); x.fillStyle = q[2]; x.fillRect(s, s, w - 2 * s, h - 2 * s); x.fillStyle = q[1]; x.fillRect(2 * s, 2 * s, w - 4 * s, h - 4 * s); if (im) x.drawImage(im, 2 * s, s, ic, ic);
    if (word) { x.font = m.font; x.textBaseline = 'middle'; x.fillStyle = '#fff8e2'; x.fillText(q[0], ic + 3 * s, Math.round(h / 2) + Math.round(d * .5)); } if (im) baked.set(id, c); return c; }
  // pts [{q, x, y}] 그림 발치의 화면 점. 멀면(z < 1) 안 그림, 중간은 색 그림만, 가까우면(1.7~) 글까지. 겹치면 건너뜀. 돌려주는 것: 누를 자리
  function draw(g, pts, o) { const hit = []; if (!on() || o.z < 1) return hit; const word = o.z >= 1.7, box = o.box.slice(); for (const { q, x, y } of pts) { if (q.st !== 'open') continue; const c = board(role(q.k), word, o.dpr), X = Math.round(x - c.width / 2), Y = Math.round(y + (word ? 1 : -4) * o.dpr), b = [X, Y, X + c.width, Y + c.height]; if (Y < o.top || b[3] > o.low || box.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])) continue; box.push(b); if (q.full) g.globalAlpha = .5; g.drawImage(c, X, Y); g.globalAlpha = 1; /* 마을 자리가 다 찬 곳은 흐리게: 차지가 아니라 바꾸기 */ hit.push([X + c.width / 2, Y + c.height / 2, q.i, c.width / 2, c.height / 2]); } return hit; }
  // ── 처음 만난 일: 일마다 평생 한 번, 1분 반에 하나
  let seen = null, at = -1e9; const got = () => seen || (seen = (() => { try { return JSON.parse(localStorage.getItem('isle_res_roles')) || []; } catch (e) { return []; } })());
  const learned = k => { const r = role(k), l = got(); if (!l.includes(r)) { l.push(r); try { localStorage.setItem('isle_res_roles', JSON.stringify(l)); } catch (e) { } } };
  const next = l => { if (!on() || performance.now() - at < 90000 || got().length >= 6) return null; return l.find(q => q.st === 'open' && !q.again && !got().includes(role(q.k))) || null; }, told = k => { at = performance.now(); learned(k); };
  ISLE.ResSign = { on, role, line, big, chip, icon, draw, next, told, learned, R };
})();
