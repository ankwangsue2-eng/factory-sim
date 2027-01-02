/* art_sojang.js — 소장클로드가 더한 카드 그림을 어느 카드에 쓰는지(제미나이 그림, 2027-01-02 밤부터). 글만 있음.
   그림 파일은 공개 저장소에 없음: PC 섬문명\\소장그림 의 card-s-N.png 와 map.json. 묶은 뒤 map.json 의 줄을 assets/manifest.js 의 그림 목록에 더함(더하기.py).
   U: 그림 → 쓸 카드들(카드@시대-시대). card_art.js 와 같은 꼴이고 먼저 쓰임. 그림이 목록에 없으면 옛 그림. 끄기: ISLE.SJART = false */
(function (root) {
  const I = root.ISLE; if (!I || I.SJART === false) return;
  const U = {"lftrain":"pw_4_seaside@4","lffactory":"factory_novel@4","lfcrane":"loan_port@4","lfradio":"d_radio_play@5 fn_snoring_radio@5","lfletter":"un_sorry_letter@4-5 border_love@4-5","lfbakery":"ration_card@5","lfhome":"factory_women@5","lfbeach":"pq_6_beach@6","lfclinic":"d_heir_returns@4-5","lfgarden":"d_park_cabbage@5","lfmarket":"highway_shop@6","mcafter":"pm_after@6","mcself":"pm_self@6","mctoken":"pm_token@6","mcheat":"pm_heat@6","mcdrain":"pm_drain@6","mccross":"pm_cross@6","mckick":"pm_kick@6","mcpostbox":"pm_postbox@6","mcfridge":"pm_fridge@6","mcugly":"pm_ugly@6","mcsand":"pm_sand@6","mcfishless":"pm_fishless@6","mcguide":"pm_guide@6","mchello":"pm_hello@6","mcbag":"pm_bag@6","mcbus":"pm_bus@6","mcsnow":"ma_first_snow@2"};
  const W = {}; for (const k in U) for (const q of U[k].split(' ')) { const [id, r] = q.split('@'), [a, b] = r ? r.split('-') : [0, 6]; (W[id] = W[id] || []).push([k, +a, b == null ? +a : +b]); }
  const old = I.moreArt; I.moreArt = (id, e, has) => { for (const [k, a, b] of W[id] || []) if (e >= a && e <= b && has(k, e)) return k; return old ? old(id, e, has) : null; };
})(typeof window !== 'undefined' ? window : globalThis);
