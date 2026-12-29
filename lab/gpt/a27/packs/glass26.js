// 유리 한 가지(광수 12/26 21:03 "유리는 다 투명색인데 … 일정하지가 않아"): 색 기운 없는 맑은 유리. 색·투명도·테 색은 여기서만 정함.
// 바깥 창·쇼윈도·매장 앞·중정·난간·유리문·회전문·냉장고·진열장이 모두 이 값. 빛을 안 받는 재질이라 낮과 밤, 가까이와 멀리가 같음.
// 유리가 아닌 비치는 것(빛 번짐·그늘·가림 필름·차 유리·유리컵)은 해당 없음. 새 유리를 만들 때 색을 따로 적지 말 것(검사 tools/glass_one_check.cjs)
// .07 = 진열장처럼 유리가 서너 겹 겹쳐도 상품색이 뿌옇지 않은 값(.12 는 2층 유리장 상품이 하얗게 떴음)
;(()=>{
const color='#F3F3F3',opacity=.07,frame='#514238',edge='#a3a6a1',v=parseInt(color.slice(1,3),16)/255
window.GLASS26={color,opacity,frame,
 // 맑은 유리는 밝은 바닥 위에서 안 보임(지하 1층 영화관 에스컬 12/29) → 유리색은 그대로 두고, 잘린 가장자리·이음 선(edge, 색 기운 없는 회색)과 비스듬한 얇은 반사 한 줄(glint)로 유리인 줄 알게 함
 edge,
 glint(T){const m=new T.MeshBasicMaterial({name:'GLASS26 반사',color:0xffffff,transparent:true,opacity:.2,depthWrite:false,fog:false,side:T.FrontSide});m.userData.glass26=true;return m},
 // three.js 재질. side 는 THREE.FrontSide 처럼. 부를 때마다 새 재질(층 보기에서 자르는 식을 물건마다 따로 붙이므로)
 mat(T,side=T.DoubleSide){
  const m=new T.MeshBasicMaterial({name:'GLASS26',color:new T.Color(color).convertSRGBToLinear(),transparent:true,opacity,depthWrite:false,fog:false,side});m.userData.glass26=true;return m
 },
 // 셰이더에서: 화면에 보이는 색(감마 값) · 빛 계산용 색(선형) · 투명도
 rgb:`vec3(${v.toFixed(4)})`,lin:`vec3(${(((v+.055)/1.055)**2.4).toFixed(4)})`,a:opacity.toFixed(3),
 // 이 색이 유리색인가: 밝고 누런 빛이 아님(그늘·조명 제외)
 is:(r,g,b)=>Math.min(r,g,b)>.5&&b>.72*r,
 test:c=>`min(${c}.r,min(${c}.g,${c}.b))>.5&&${c}.b>.72*${c}.r`
}
})();
