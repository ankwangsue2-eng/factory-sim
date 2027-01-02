/* towns5.js — 새 메뉴의 "우리 마을" 화면(소장클로드, 2027-01-03 새벽). 마을마다 그림·이름·식구·하는 일 한 줄. 힘든 마을이 맨 위. 누르면 그 마을로.
   셈은 안 바꿈. menu5.js의 [모두 보기]·[모든 마을]이 부름. 못 열면 옛 판. 끄기: ISLE.TOWNS5 = false */
(function () {
  if (typeof document === 'undefined') return; const I = window.ISLE; if (I.TOWNS5 == null) I.TOWNS5 = true;
  const S = () => I.S, safe = (f, d) => { try { return f(); } catch (e) { return d; } }, num = v => v >= 1e4 ? (v / 1e4).toFixed(v >= 1e6 ? 0 : 1).replace('.0', '') + '만' : Math.round(v).toLocaleString('ko-KR');
  const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; for (const x of k.flat()) if (x != null && x !== '') e.append(x); return e; }, B = (c, f, ...k) => { const b = el('button', c, ...k); b.type = 'button'; b.addEventListener('click', f); return b; };
  const PN = { war: '전쟁', learn: '문화', trade: '장사', grow: '농사' }; let box = null, sp = 0, run = 0;
  function close(back) { if (!box) return; box.remove(); box = null; run++; if (sp && back !== false) I.UI.setSpeed(sp); sp = 0; }
  const shot = (cv, c) => { const p = safe(() => I.MapView.cityPicture(c.id)); if (!p || !p.width) return; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#7fb257'; x.fillRect(0, 0, 144, 88); const k = Math.min(1, 144 / p.width, 1); x.drawImage(p, Math.round((144 - p.width * k) / 2), Math.round(46 - p.height * k / 2), Math.round(p.width * k), Math.round(p.height * k)); };
  function open() {
    const s = S(); if (!s || s.player < 0 || !I.TOWNS5) return false; const n = s.nations[s.player], L = I.World.cities(s, n.id), sad = new Set(safe(() => I.World.sadTowns().map(q => q.id ?? q.c ?? q), []) || []); if (!L.length) return false; close(); sp = I.UI.state().speed; if (sp) I.UI.setSpeed(0); safe(() => I.UI.debug.close());
    const bad = c => sad.has(c.id) || c.loyal < 30, l = L.slice().sort((a, b) => bad(b) - bad(a) || !!b.capital - !!a.capital || b.pop - a.pop), b = el('div', 'sb5'), q = [];
    b.append(el('div', 'sh5', el('b', '', `우리 마을 ${l.length}곳`), B('sx5', () => close(), '✕')), el('p', 'tp5', `식구 ${num(l.reduce((a, c) => a + c.pop, 0))}명`));
    for (const c of l) { const cv = el('canvas', 'tc5'); cv.width = 144; cv.height = 88; q.push([cv, c]); b.append(B('tl5', () => { close(); I.UI.debug.town(c.id); }, cv, el('span', '', el('b', '', c.name), el('small', '', `${c.capital ? '수도 · ' : ''}${num(c.pop)}명 · ${PN[c.path] || '아직 안 고름'}`)), bad(c) ? el('em', '', '힘들어해요') : null)); }
    if (l.length > 1 && I.QolUI && I.QolUI.roads) b.append(B('tb55', () => { close(false); I.QolUI.roads(); }, '하는 일 한꺼번에 바꾸기'));
    box = el('div', '', b); box.id = 'sw5'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '우리 마을'); box.addEventListener('pointerdown', e => e.stopPropagation()); document.body.append(box); const me = ++run, go = () => { if (me !== run || !q.length) return; shot(...q.shift()); setTimeout(go, 16); }; go(); return true;
  }
  I.Towns5 = { open, close, isOpen: () => !!box };
})();
