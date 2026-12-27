/* AN'S · 직원 40. 시간은 초, 동작 구간은 두 사람에게 공통인 0..1.
 * 소품 / 접촉 도구의 치수는 m. 접촉점의 좌표계는 직원 정면이 +z, 위가 +y.
 * 장소 이름은 O36_DATA의 활동 분류와 층별 F.roomNames를 따른다. */
;(function (G) {
 'use strict'
 const routines = {
   scent:   {label:'시향지 건네기', seconds:6.8, beats:['맞이','시향지 내밀기','받아 들기','향 맡기','거두기'], at:[0,.14,.41,.65,.83], length:.158},
   makeup:  {label:'손등 발색 시연', seconds:7.2, beats:['맞이','손등 펴기','붓으로 발색','손목 돌려 보기','거두기'], at:[0,.17,.40,.69,.84], length:.143},
   shoe:    {label:'신발 신겨 보기', seconds:8.4, beats:['맞이','무릎 굽히기','발끝 맞추기','뒤축 받치기','일어서기'], at:[0,.13,.39,.59,.76]},
   measure: {label:'옷 치수 재기', seconds:6.9, beats:['맞이','팔 내밀기','줄자 펴기','소매 길이 확인','줄자 감기'], at:[0,.13,.33,.56,.72], width:.015},
   jewel:   {label:'장갑 끼고 보석 꺼내기', seconds:8.1, beats:['맞이','장갑 손목 맞추기','함 열기','반지 꺼내 보기','되놓기'], at:[0,.10,.32,.48,.76]},
   wrap:    {label:'포장과 리본', seconds:5.6, beats:['상자 받치기','뚜껑 닫기','띠 두르기','리본 매기','담기'], at:[0,.22,.42,.62,.84], size:[.172,.085,.112]},
   card:    {label:'카드 결제', beats:['카드 꺼내기','내밀기','카드 확인','돌려받기'], at:[0,.19,.42,.66], size:[.054,.001,.086]},
   receipt: {label:'영수증 발급과 전달',seconds:3.6,beats:['출력','집기','건네기','접어 넣기'], at:[0,.20,.41,.71], size:[.062,.0007,.147]},
   bag:     {label:'쇼핑백 두 손 전달',beats:['양손으로 들기','내밀기','손잡이 인계','받쳐 들기'],at:[0,.17,.43,.66]},
   bow:     {label:'배웅 인사',beats:['시선 맞추기','고개 숙이기','답례','펴기'],at:[0,.17,.38,.68]}
 }
 for(const r of Object.values(routines)){
   Object.freeze(r.beats);Object.freeze(r.at);if(r.size)Object.freeze(r.size);Object.freeze(r)
 }
 function kind(name){
   if(/시향|향 맡기|향수/.test(name))return 'scent'
   if(/손등|발색|스킨 견본|메이크업|화장 붓|화장용 브러시/.test(name))return 'makeup'
   if(/신발|구두|운동화|부츠|깔창|러닝화|아동화/.test(name))return 'shoe'
   if(/보석|반지|목걸이|귀걸이|주얼리/.test(name))return 'jewel'
   if(/소매|겉옷|원피스|블라우스|어깨선|바람막이|치수 재기|옷감|재킷|원단|코트|셔츠|상의|패딩|니트|정장|옷$/.test(name))return 'measure'
 }
 G.Staff40Actions=Object.freeze({routines:Object.freeze(routines),kind})
})(globalThis)
