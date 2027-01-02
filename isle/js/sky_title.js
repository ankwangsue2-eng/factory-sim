/* sky_title.js — 첫 화면 하늘이 진짜 시각을 따라 바뀜(소장클로드, 2027-01-02 밤). 아침 다섯 시~저녁 다섯 시: 새벽 섬(겨울 12~2월은 눈 내린 섬), 다섯 시~여덟 시: 노을과 등대, 그 밖(밤): 늘 보던 첫 그림.
   그림 assets/look/first_dawn|dusk|snow.png. 못 받으면 늘 보던 그림 그대로. 저장·난수 없음. 끄기: ISLE.SKYT = false */
(function () {
  if (typeof document === 'undefined') return; const I = window.ISLE; if (I.SKYT == null) I.SKYT = true; if (!I.SKYT) return;
  const pick = d => { const h = d.getHours(), m = d.getMonth(); return h >= 17 && h < 20 ? 'dusk' : h >= 5 && h < 17 ? (m === 11 || m < 2 ? 'snow' : 'dawn') : null; }, k = I.skyPick = pick, s = k(new Date()); if (!s) return;
  const i = new Image(); i.onload = () => { document.body.dataset.sky = s; }; i.src = `assets/look/first_${s}.png`;
})();

/* 새 메뉴의 첫 화면: 같은 바닷가가 원시에서 먼 훗날까지 천천히 바뀜. 하던 섬이 있으면 그 섬의 시대에 머묾. 그림 assets/look/era_0~7.webp(같은 자리에서 본 여덟 시대). 그림을 못 받으면 위의 것 그대로. 끄기: ISLE.ERAT = false */
(function () {
  if (typeof document === 'undefined') return; const I = window.ISLE; if (I.ERAT == null) I.ERAT = true; const EY = [-2600, 331, 1340, 1700, 1855, 1938], still = matchMedia('(prefers-reduced-motion: reduce)').matches, src = i => `assets/look/era_${i}.webp`; let box = null, at = -1, timer = 0;
  const saved = t => { const b = [...t.querySelectorAll('button')].find(b => /이어하기/.test(b.innerText)), m = b && /(기원전 )?(\d+)년/.exec(b.innerText); if (!m) return -1; const y = +m[2] * (m[1] ? -1 : 1), k = EY.findIndex(v => y < v); return k < 0 ? 6 : k; };
  function show(i) { if (!box || at === i) return; const g = new Image(); g.alt = ''; g.onload = () => { if (!box || !box.isConnected) return; box.append(g); requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('on'))); setTimeout(() => { while (box && box.children.length > 1) box.firstChild.remove(); }, 2600); at = i; }; g.src = src(i); }
  function step() { const t = document.querySelector('#title'); if (!t || I.MENU5 !== true || I.ERAT !== true) { box = null; return; } if (!box || !box.isConnected) { box = document.createElement('div'); box.className = 'et5'; t.prepend(box); at = -1; const s = saved(t); box.dataset.s = s; show(s < 0 ? 0 : s); timer = performance.now(); return; } const s = saved(t); if (s >= 0) { if (s !== at) show(s); return; } if (!still && performance.now() - timer > 5200 && !document.hidden) { timer = performance.now(); show((Math.max(0, at) + 1) % 8); } }
  setInterval(step, 400); addEventListener('DOMContentLoaded', () => setTimeout(step, 50)); setTimeout(step, 120);
})();
