;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math
const prior=Q.finishWork,register=C.register,reclaim=C.reclaim,events=new WeakMap()
C.register=(a,item,t)=>{
 const claim=register(a,item,t)
 if(claim){claim.customer39=a;claim.deposit39=t}
 return claim
}
C.reclaim=(a,b,id,token,t)=>{
 const s=C.claims.get(id)
 if(!s||s.customer39!==a||!a.carry6?.includes(s.item)||s.item.id37!==id)return false
 return reclaim(a,b,id,token,t)
}
Q.claims=true
const held=(s,t)=>s.stage==='handoff'&&t-s.t>=.825?s.a:s.staff
const middle=(a,b,y)=>[(a.rx+b.rx)*.5,y,(a.ry+b.ry)*.5]
function contact(s,t){
 const a=s.a||s.customer39,b=s.staff
 if(!a||!b||!a.f||a.f!==b.f||s.stage!=='handoff')return
 const yaw=atan2(b.rx-a.rx,b.ry-a.ry),g=G.PEOPLE_FLOOR?.[a.f.key]?.ground||0
 const age=(t-s.t)/1.65,w=C.ease(age/.39)*C.ease((1-age)/.39)
 return {yaw,w,p:middle(a,b,g+1.112)}
}
Q.finishWork=(a,i,t,M,stride,per,hand)=>{
 prior(a,i,t,M,stride,per,hand)
 for(const s of C.claims.values()){
  if(a!==s.staff&&a!==s.a)continue
  const q=contact(s,t);if(!q)continue
  const {w,yaw,p}=q,r=a===s.a?-.028:.028
  Q.contact(a,i,[p[0]+r*cos(yaw),p[1],p[2]-r*sin(yaw)],yaw+(a===s.a?0:PI),w,M,stride,per,hand,'return')
 }
}
Q.claimItems=(a,L,j,M,stride,t)=>{
 for(const s of C.claims.values()){
  if(s.stage!=='desk'&&s.stage!=='handoff'||held(s,t)!==a)continue
  if(!s.item||s.item.id37!==s.id||!s.customer39?.carry6?.includes(s.item))continue
  const q=contact(s,t),yaw=q?.yaw??a.ra
  const h=C.palm(j,M,stride,0,.085),p=q?C.mix(h,q.p,q.w):h
  const show={...s.item,off:false,how:'set',P:p,X:[cos(yaw),0,-sin(yaw)],Z:[sin(yaw),0,cos(yaw)],H:s.customer39.stature||1}
  L=L.concat([show])
 }
 return L
}
const list=Q.scripts={
 "S1": [
  "선물 받은 사람들",
  "교환 줄 (1층·3층·6층)",
  [
   "선물 상자 안고 줄",
   "\"사이즈가…\"",
   "직원이 큰 것으로",
   "거울",
   "만족"
  ],
  "교환대에 상자 산더미, 옷 크기 바뀜",
  "오전 손님 25%"
 ],
 "S2": [
  "남편",
  "똑같은 목도리 두 장",
  [
   "교환대에서 두 장을 펼침",
   "직원이 눈치",
   "아내가 옆에서 웃음",
   "하나는 장갑으로"
  ],
  "목도리 2→목도리 1+장갑",
  "하루 3~5번(어림)"
 ],
 "S3": [
  "산타 옷 직원",
  "마지막 근무 끝",
  [
   "수염 떼어 주머니에",
   "어깨 두드림",
   "아이가 봄",
   "얼른 다시 붙임",
   "쉿"
  ],
  "수염 떨어졌다 붙음",
  "하루 한 번"
 ],
 "S4": [
  "장식 직원",
  "큰 트리 장식 내리기",
  [
   "사다리차",
   "방울 하나씩 상자에",
   "별은 마지막",
   "구경하던 아이가 별을 받아 봄"
  ],
  "트리가 위에서부터 벌거벗음",
  "12/26 밤~12/28 새벽"
 ],
 "S5": [
  "케이크 가게 직원",
  "반값 케이크",
  [
   "값표 바꿔 붙임",
   "손님 우르르",
   "마지막 하나를 두고 할머니와 청년",
   "반반 나눠 갖기로"
  ],
  "진열장이 비어 감",
  "저녁 6시부터"
 ],
 "S6": [
  "아이",
  "산타에게 답장 보내기",
  [
   "빨간 우체통",
   "까치발",
   "안 닿음",
   "아빠가 들어 올림",
   "쏙"
  ],
  "편지가 들어감",
  "아이 10%"
 ],
 "S7": [
  "사람들",
  "트리 앞 사진 줄",
  [
   "앞 팀 찍는 동안 자세 연습",
   "차례",
   "뛰어들기",
   "눈 감음",
   "다시"
  ],
  "전화 번쩍, 줄 3~20팀",
  "광장 손님 40%"
 ],
 "S8": [
  "연인",
  "눈 오는 광장에서 우산 하나",
  [
   "눈 내림",
   "한 명이 혀 내밈",
   "우산 기울여 줌",
   "어깨에 눈"
  ],
  "바닥·나무·차 지붕이 하얘짐",
  "눈 오는 날 커플 60%"
 ],
 "S9": [
  "아이들",
  "눈사람 만들기",
  [
   "굴림",
   "커짐",
   "아빠가 머리 얹음",
   "목도리 양보",
   "추워서 도로 가져감"
  ],
  "눈사람이 하나 늘어남, 다음 날 작아짐",
  "눈 온 날 하루 2~4개"
 ],
 "S10": [
  "제설 직원",
  "눈 쓸고 소금 뿌리기",
  [
   "넓은 삽",
   "길 한 줄",
   "소금 훌훌",
   "뒤돌아보니 또 쌓임"
  ],
  "하얀 길에 까만 줄",
  "눈 오는 날 20분마다"
 ],
 "S11": [
  "거리 연주자",
  "중정 무대 겨울 노래",
  [
   "악기 조율",
   "연주",
   "지나던 사람 멈춤",
   "아이가 춤",
   "박수"
  ],
  "둥글게 모인 사람 10~80명",
  "토·일 3번"
 ],
 "S12": [
  "이웃 돕기 종지기",
  "빨간 냄비에 종소리",
  [
   "딸랑딸랑",
   "아이가 동전",
   "종지기 허리 숙임",
   "아이도 따라 숙임"
  ],
  "냄비 돈 조금 참",
  "지나는 가족 10%, 12월 말까지"
 ],
 "S13": [
  "사람들",
  "벽 화면 영상 시작",
  [
   "불 어두워짐",
   "모두 고개 듦",
   "전화기 숲",
   "\"와\"",
   "끝나고 박수"
  ],
  "벽이 겨울 그림으로 움직임",
  "30분에 한 번"
 ],
 "S14": [
  "청년 무리",
  "홀리데이 마켓 군밤",
  [
   "냄새 따라",
   "봉투 받음",
   "앗 뜨거",
   "입에서 굴림",
   "하나씩 나눔"
  ],
  "봉투가 비어 감, 김",
  "광장 손님 15%"
 ],
 "S15": [
  "손님들",
  "복주머니 줄 (1/2 첫 영업일)",
  [
   "새벽부터 접이의자",
   "문 열림",
   "주머니 하나씩",
   "구석에서 바로 열어 봄",
   "환호·탄식"
  ],
  "주머니 더미 0까지",
  "선착순 100명(어림)"
 ],
 "S16": [
  "친구들",
  "복주머니 바꾸기",
  [
   "같은 양말이 두 켤레",
   "옆 친구 것과 교환",
   "모르는 사람까지 끼어듦"
  ],
  "물건이 서로 오감",
  "주머니 산 사람 30%"
 ],
 "S17": [
  "할머니",
  "새 달력 여러 부 받기",
  [
   "한 부 받음",
   "다시 줄 섬",
   "모자 바꿔 쓰고 또",
   "직원이 알면서 드림"
  ],
  "달력 3부가 가방에",
  "하루 2~3명"
 ],
 "S18": [
  "아이",
  "세뱃돈 봉투 고르기 (10층 문구)",
  [
   "봉투 그림 비교",
   "말 말고 양(새해 띠)",
   "엄마에게 \"크게 넣어 주세요\""
  ],
  "봉투 하나 줄어듦",
  "12/28부터"
 ],
 "S19": [
  "사람들",
  "제야 숫자 세기 (12/31 밤)",
  [
   "광장에 모임",
   "화면에 10…",
   "다 같이",
   "0에 껴안기·종이 조각"
  ],
  "종이 눈이 쌓임, 미화 직원이 쓸기",
  "200~800명(어림)"
 ],
 "S20": [
  "부지런한 손님",
  "옥상 정원 해돋이 (1/1 07:30쯤, 매장은 쉬고 옥상만 연다고 칠 때)",
  [
   "담요 두르고",
   "동쪽 봄",
   "해 올라옴",
   "두 손 모으기",
   "소원"
  ],
  "하늘이 파랑→주황",
  "100~200명(어림)"
 ],
 "S21": [
  "식당 직원",
  "떡국 나눔 (1/2, 7층)",
  [
   "큰 솥",
   "그릇 줄",
   "파·김 올림",
   "어르신께 두 손으로"
  ],
  "솥이 줄어듦",
  "1/2 하루"
 ],
 "S22": [
  "길 잃은 아이",
  "안내 직원 손잡고 엄마 찾기",
  [
   "울먹",
   "직원이 쪼그려 눈 맞춤",
   "풍선",
   "방송",
   "엄마",
   "와락"
  ],
  "눈물→웃음, 풍선 하나",
  "주말 하루 1~3번(어림)"
 ],
 "S23": [
  "청년",
  "에스컬레이터 앞 청혼",
  [
   "꽃 숨김",
   "무릎 꿇음",
   "지나던 사람 멈춤",
   "끄덕",
   "모두 박수"
  ],
  "상자가 열림, 구경꾼 20명",
  "일주일에 한 번쯤"
 ],
 "S24": [
  "풍선 든 아이",
  "풍선 놓침",
  [
   "스르륵 위로",
   "다들 올려다봄",
   "7층 난간에서 손님이 잡음",
   "줄 내려 줌"
  ],
  "풍선이 층층이 올라감",
  "하루 2~3번(어림)"
 ],
 "S25": [
  "어르신",
  "무거운 짐 들어 드리기",
  [
   "계단 앞에서 멈춤",
   "학생이 말없이 듦",
   "위에서 귤 하나 받음"
  ],
  "짐이 옮겨짐, 귤 하나",
  "하루 여러 번"
 ],
 "S26": [
  "두 사람",
  "서로 비키다 춤추기",
  [
   "왼쪽·왼쪽",
   "오른쪽·오른쪽",
   "둘 다 웃음",
   "한 명이 손으로 \"먼저\""
  ],
  "없음",
  "붐빌 때 300번에 1번"
 ],
 "S27": [
  "아이",
  "장난감 가게 앞 드러눕기 (6층)",
  [
   "\"사 줘!\"",
   "바닥에 큰대자",
   "부모가 모른 척 두 걸음",
   "아이 슬쩍 봄",
   "벌떡 따라옴"
  ],
  "없음",
  "아이 가족 4%"
 ],
 "S28": [
  "유명인",
  "몰래 온 배우",
  [
   "모자·마스크",
   "한 명이 갸우뚱",
   "셋이 갸우뚱",
   "보안 직원이 살짝 길 터 줌",
   "발렛으로"
  ],
  "따라오는 사람 0→15명",
  "한 달 2~3번(어림)"
 ],
 "S29": [
  "손님과 직원",
  "잃어버린 반지 찾기",
  [
   "피팅룸 앞에서 얼굴 하얘짐",
   "직원 네 명이 바닥에 엎드림",
   "장갑 속에서 나옴",
   "안도"
  ],
  "바닥 기는 직원들",
  "열흘에 한 번"
 ],
 "S30": [
  "처음 만난 아이 둘",
  "벤치에서 친구 되기",
  [
   "서로 봄",
   "과자 하나 내밈",
   "나란히 앉음",
   "부모가 부르니 둘 다 싫다고"
  ],
  "과자 하나 줄어듦",
  "아이 가족 5%"
 ],
 "S31": [
  "미화 직원",
  "쏟은 커피 구조대",
  [
   "컵 떨어짐",
   "손님 얼음",
   "직원이 바로 표지",
   "걸레",
   "\"괜찮으세요?\"",
   "새 커피"
  ],
  "갈색 물웅덩이→마른 바닥",
  "하루 10번쯤(어림)"
 ],
 "S32": [
  "직원들",
  "수도관에서 물 뚝뚝",
  [
   "천장에서 한 방울",
   "양동이",
   "표지",
   "시설 직원 사다리",
   "멈춤"
  ],
  "양동이가 참",
  "한 달 한 번"
 ],
 "S33": [
  "시설 직원",
  "멈춘 에스컬레이터",
  [
   "덜컥 섬",
   "다들 걸어 올라감",
   "가림판",
   "뚜껑 열고 고침",
   "다시 스르르",
   "박수"
  ],
  "계단 멈춤→움직임",
  "한 달 1~2번(어림)"
 ],
 "S34": [
  "손님들",
  "정전 5초",
  [
   "불이 탁",
   "전화 불빛들이 반짝",
   "비상등",
   "다시 환",
   "다 같이 \"오~\""
  ],
  "어둠→빛",
  "일 년에 한 번쯤"
 ],
 "S35": [
  "전 직원",
  "대피 훈련",
  [
   "방송",
   "직원이 문마다 섬",
   "손님을 계단으로",
   "옥상·광장에 모임",
   "끝 박수"
  ],
  "사람이 문으로 빠져나감",
  "일 년 두 번(어림)"
 ],
 "S36": [
  "새 한 마리",
  "열린 문으로 들어온 참새",
  [
   "중정으로 휙",
   "매장으로",
   "사람들 고개 휙휙",
   "직원이 문 열고 불 끔",
   "나감"
  ],
  "빵 부스러기 하나 없어짐",
  "한 달 한 번"
 ],
 "S37": [
  "마네킹인 줄 알았던 사람",
  "가만히 있던 직원",
  [
   "아이가 만져 보려 함",
   "직원이 눈 깜빡",
   "아이 비명",
   "둘 다 웃음"
  ],
  "없음",
  "주말 한 번"
 ],
 "S38": [
  "직원 둘",
  "거대한 소파 승강기에 넣기 (8층)",
  [
   "세워서",
   "안 들어감",
   "돌려서",
   "문이 닫히려 함",
   "성공",
   "이번엔 안 나옴"
  ],
  "소파가 층을 옮김",
  "배송 있는 날"
 ],
 "S39": [
  "보안 직원",
  "물건 숨긴 사람 말 걸기",
  [
   "망설이는 손님",
   "직원이 다가와 \"계산 도와드릴까요?\"",
   "얼굴 빨개짐",
   "도로 놓고 감"
  ],
  "상품이 제자리로",
  "일주일 한두 번"
 ],
 "S40": [
  "쓰러진 손님과 직원들",
  "어지러운 손님 돕기",
  [
   "주저앉음",
   "직원이 눕히고 다리 올림",
   "사람 둘러서 가림",
   "물",
   "일어나 앉아 끄덕"
  ],
  "의자·담요가 옴",
  "주말 하루 한 번"
 ]
}
const playing=new Map()
Q.scene39=(id,actor,t,other=null)=>{
 if(!list[id]||!actor?.f||!Number.isFinite(t)||playing.size>=3||playing.has(actor)||other&&other.f!==actor.f)return false
 if(actor.kid6&&!(actor.fam6?.lead?.f===actor.f))return false
 const [role,name,steps,change,branch]=list[id]
 const q={id,actor,other,t,name,role,steps,change,branch,step:-1,key:actor.f.key}
 playing.set(actor,q);return q
}
Q.events39=(t,active)=>{
 for(const [a,o]of playing){
  if(!a.f||a.f.key!==o.key||o.other&&o.other.f!==a.f||t<o.t){playing.delete(a);continue}
  if(active&&a.f!==active)continue
  const j=Math.floor((t-o.t)/1.6)
  if(j>=o.steps.length){playing.delete(a);if(a.speech6?.event39)a.speech6=null;continue}
  if(j===o.step)continue
  o.step=j;const line=o.steps[j]
  const type=/사진|촬영/.test(line)?'photo':/닦|쓸|줍|치우/.test(line)?'clean':/손|받|건네|교환/.test(line)?'offer':/살피|고개|보|찾/.test(line)?'inspect':'talk'
  if(!a.goal&&!a.target&&!a.sit4){
   a.speech6={event39:true,lift:type==='photo'?.65:.18,nod:type==='inspect'?.28:.06,bye:type==='offer'?.38:0,intensity:type==='talk'?.6:.14}
   if(o.other&&!o.other.goal)a.a=atan2(o.other.x-a.x,o.other.y-a.y)
  }
  C.log('scene39',{id:o.id,title:o.name,step:j,line,type,who:a.id,key:o.key})
  Q.onScene?.(o,line,type)
 }
}
C.resetters.push(()=>playing.clear())
const incident=C.incident
C.incident=(o,t)=>{
 incident(o,t)
 if(o.b&&!o.story39)o.story39=Q.scene39(({lost:'S22',found:'S29',aid:'S40'})[o.kind],o.a,t,o.b)
}
A.observers.push(()=>{
 const s=B.sim();if(!s||A.drill)return
 Q.events39(s.clock,s.frames?.[G.People6?.live?.key])
})

})(globalThis)
