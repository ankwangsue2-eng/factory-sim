/* sky_title.js — 첫 화면 하늘이 진짜 시각을 따라 바뀜(소장클로드, 2027-01-02 밤). 아침 다섯 시~저녁 다섯 시: 새벽 섬(겨울 12~2월은 눈 내린 섬), 다섯 시~여덟 시: 노을과 등대, 그 밖(밤): 늘 보던 첫 그림.
   그림 assets/look/first_dawn|dusk|snow.png. 못 받으면 늘 보던 그림 그대로. 저장·난수 없음. 끄기: ISLE.SKYT = false */
(function () {
  if (typeof document === 'undefined') return; const I = window.ISLE; if (I.SKYT == null) I.SKYT = true; if (!I.SKYT) return;
  const pick = d => { const h = d.getHours(), m = d.getMonth(); return h >= 17 && h < 20 ? 'dusk' : h >= 5 && h < 17 ? (m === 11 || m < 2 ? 'snow' : 'dawn') : null; }, k = I.skyPick = pick, s = k(new Date()); if (!s) return;
  const i = new Image(); i.onload = () => { document.body.dataset.sky = s; }; i.src = `assets/look/first_${s}.png`;
})();
