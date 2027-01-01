// 마을 플러스(그림 36)와 마을 현황(그림 37) 판. 숫자는 World.townPlus·nationPlus 에서만. 누르기는 ui.js 의 귀 하나가 _on 을 부름
// PathsUI.town(마을 id, {thin}) → {top:[맨 위 줄·칸 다섯·막대], mid:[이 마을 덕분에…]}   PathsUI.nation({open(id)}) → [판 속]
(function () {
  'use strict';
  const ISLE = window.ISLE, WR = { willReadFrequently: true }, IC = { war: 'war', learn: 'culture', trade: 'gold', grow: 'food' }, NM = { war: '전쟁', learn: '문화', trade: '장사', grow: '농사' }, GAIN = { war: '군사', learn: '배움', trade: '돈', grow: '식량' }, ORDER = ['war', 'grow', 'trade', 'learn'];
  const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; for (const x of k.flat(9)) if (x != null && x !== false) e.append(x); return e; };
  const ic = (p, z) => { const c = document.createElement('canvas'); c.width = c.height = 16; try { c.getContext('2d', WR).drawImage(ISLE.ART.icon(IC[p], 16), 0, 0, 16, 16); } catch (e) { } c.className = 'ppic'; c.style.width = c.style.height = z + 'px'; c.setAttribute('aria-hidden', 'true'); return c; };
  const pct = v => v <= 0 ? '0' : v < .05 ? '+0.1% 아래' : `+${v < 9.95 ? v.toFixed(1) : Math.round(v)}%`, num = v => v >= 1e4 ? (v / 1e4).toFixed(1).replace('.0', '') + '만' : v >= 100 ? (Math.round(v / 10) * 10).toLocaleString('ko') : String(Math.max(1, Math.round(v)));
  const ask = (f, ...a) => { try { return ISLE.World[f](...a); } catch (e) { console.error('마을 플러스', e); return null; } };
  function town(id, o = {}) {
    const q = ask('townPlus', id); if (!q) return { top: [], mid: [] }; const B = ISLE.Paths.BAR, old = q.past.find(x => x.cell > 2), bar = el('i'); if (q.cell < 5) bar.style.width = Math.max(0, Math.min(1, (q.years - B[q.cell - 1]) / (B[q.cell] - B[q.cell - 1]))) * 100 + '%';
    const head = el('div', 'nx', ic(q.path, 32), el('span', '', `${NM[q.path]} 마을 ${q.cell}칸`, el('small', '', q.cell < 5 ? `${Math.max(1, Math.ceil(q.left))}년 뒤 ${q.cell + 1}칸이 돼요` : `${Math.floor(q.years)}년째예요`)), old ? [ic(old.path, 24), el('b', '', `${NM[old.path]} ${old.cell}칸은 남아요`)] : null);
    const lad = el('div', 'lad', q.steps.map((v, i) => el('div', i + 1 === q.cell ? 'now' : i + 1 < q.cell ? 'ok' : '', `${i + 1}칸`, el('b', '', pct(v)))));
    const more = q.men != null ? `병사 약 ${num(q.men)}명 몫` : q.gold != null ? `한 해에 돈 약 ${num(q.gold)} 몫` : q.birth != null ? `사람도 ${pct(q.birth)} 빨리 늘어요` : '새 기술을 그만큼 빨리 배워요', p0 = q.past[0];
    return { top: [head, lad, q.cell < 5 && !o.thin ? el('div', 'nbar', bar) : null].filter(Boolean), mid: [el('p', 'pbig', ic(q.path, 24), el('span', '', `이 마을 덕분에 ${GAIN[q.path]}`), el('em', '', pct(q.now))), el('p', 'psm', p0 ? `${more} · 옛 ${NM[p0.path]} ${pct(p0.pct)}도 남아요` : `${more} · 사람이 많을수록 커져요`)] };
  }
  function nation(o = {}) {
    const q = ask('nationPlus'), w = ask('nationPath'); if (!q) return []; const go = id => o.open && o.open(id);
    const tot = el('div', 'ptot', ORDER.map(p => el('div', 'p-' + p, ic(p, 24), el('span', '', GAIN[p], el('small', '', `${NM[p]} ${q.towns[p]}곳 · ${w ? w.avg[p].toFixed(1) : 0}칸`)), el('em', q.sum[p] > 0 ? '' : 'no', pct(q.sum[p])))));
    const list = el('div', 'pvl', q.rows.map(r => { const b = el('button', 'prow', ic(r.path, 24), el('span', 'nm', r.name, r.capital ? ' 수도' : '', r.past[0] ? el('small', '', r.past.slice(0, 2).map(x => `옛 ${NM[x.path]} ${pct(x.pct)}`).join(' · ')) : null), el('span', 'pip p-' + r.path, [1, 2, 3, 4, 5].map(k => el('i', k <= r.cell ? 'o' : ''))), el('em', '', pct(r.pct))); b.type = 'button'; b.dataset.city = r.id; b.setAttribute('aria-label', `${r.name}, ${NM[r.path]} 마을 ${r.cell}칸, ${GAIN[r.path]} ${pct(r.pct)}`); b._on = () => go(r.id); return b; }));
    return [el('p', 'pbig t', el('span', '', `우리 마을 ${q.n}곳이 주는 힘`)), tot, w && w.line ? el('p', 'psm', `나라의 뜻은 ${NM[w.way]} · ${w.line}`) : null, el('p', 'psm', q.n > 3 ? '마을마다 · 위로 밀면 더 나와요 · 누르면 그 마을로' : '마을마다 · 누르면 그 마을로'), list].filter(Boolean);
  }
  ISLE.PathsUI = { town, nation, pct };
})();
