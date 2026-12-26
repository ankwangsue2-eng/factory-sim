// 마트 식품 설비(market_food.js)의 상품을 손으로 집는 곳. shelfView 를 감싸 같은 이름의 함수로 답함 — 부르는 쪽은 어느 매대인지 몰라도 됨.
// 설비의 칸 하나 = 상품 하나. 손에 들거나 바구니에 담기면 같은 모양을 사람 장면에 그림(든 것이 있을 때만 그리기 1~2회).
function foodView(view,F,{scene,touch,redraw=()=>{}}){
 if(!F?.layer)return view
 const {sin,cos,hypot}=Math,held=new Map(),slots=new Map(),L=F.layer(scene),leaves=new Set(),gone=new Set()
 function slot(s){// 자리 자료(가구 번호·물건 가운데) → 칸 번호. 이 칸이 이 자리의 상품
  if(slots.has(s))return slots.get(s);const q=F.units.get(s.fixture);let r=null
  if(q){let bd=.02;q.U.slots.forEach((o,i)=>{const p=F.world(q,[o[0],o[1],o[2]]),d=hypot(p[0]+260-s.at[0],p[1]+o[8]/2-s.at[1],p[2]+18-s.at[2]);if(d<bd){bd=d;r={q,i,k:F.nameOf(q,i),h:o[4]?o[9]:o[8],yaw:q.a+o[3],pitch:o[4]}}})}
  slots.set(s,r);return r}
 let px=60
 const own=s=>F.units.has(s.fixture),out={group:view.group,hidden:view.hidden,held:view.held,again:view.again,
  can:s=>own(s)?!!slot(s):view.can(s),
  hide(s){if(!own(s))return view.hide(s);const q=slot(s);if(q&&F.hide(q.q.id,q.i))redraw();if(q)gone.add(q);return !!q},
  show(s){if(!own(s))return view.show(s);const q=slot(s);if(q&&F.show(q.q.id,q.i))redraw();gone.delete(q)},
  move(s,w){if(!own(s))return view.move(s,w);if(w==='hand'){if(out.hide(s)){const q=slot(s);held.set(s,q)}}else{held.delete(s);if(w==='shelf')out.show(s);else out.hide(s)}},
  loose(s,key){if(!own(s))return view.loose(s,key);const h=held.get(s);if(h){held.delete(s);held.set(key,h)}return !!h},
  drop(s){held.has(s)?held.delete(s):view.drop(s)},
  // 직원이 건네는 물건: 모양 이름과 놓인 높이만 주고 열쇠를 받음
  give(key,k,size){held.set(key,{k,h:size[1],yaw:key.yaw,pitch:0})},
  name:(id,i)=>F.nameOf(F.units.get(id),i),
  unlist(key){if(key)held.delete(key)},
  lend(s,key){const h=held.get(key);if(h)held.set(s,h);held.delete(key)}, // 건네받은 것도 매대에서 집은 것처럼 loose() 로 넘어가게
  food(id,i,on){if(on?F.show(id,i):F.hide(id,i))redraw()},
  px(v){px=v},
  update(list){const mine=[],rest=[];for(const v of list){const h=held.get(v[0]);if(!h){rest.push(v);continue}
    // v = [열쇠, 가운데 자리, 물건이 보는 방향]
    const [,p,yaw]=v,a=h.yaw+yaw-(v[0].yaw??0),c=cos(a),s=sin(a),k=cos(h.pitch),t=sin(h.pitch),m=h.h/2;mine.push([h.k,[c,s*t,s*k,p[0]-s*t*m,0,k,-t,p[1]-k*m,-s,c*t,c*k,p[2]-c*t*m]])}
   view.update(rest);for(const d of leaves)mine.push(F.leaf(d.fixture,d.name26));L.draw(mine.concat(out.extra||[]),px)},
  // 유리문·뚜껑: 여닫기(doors.js)가 적는 0~1 을 읽음. 열려 있는 동안만 배경에서 빼고 여기서 그림
  doors(){if(!touch)return;let any=false;for(const d of touch.doors){const q=F.units.get(d.fixture);if(!q)continue;d.name26??=q.doors[0].type==='slide'?(d.side<0?'lid_back':'lid_front'):d.side<0?'door_L':'door_R'
    const v=d.open||0,on=v>.001;q.doors.find(o=>o.name===d.name26).open=v;if(on!==leaves.has(d)){any=F.lift(d.fixture,d.name26,on)||any;on?leaves.add(d):leaves.delete(d)}}if(any)redraw()},
  stats:L.stats,
  dispose(){for(const q of gone)F.show(q.q.id,q.i);held.clear();L.dispose();for(const d of leaves){F.units.get(d.fixture).doors.find(o=>o.name===d.name26).open=0;F.lift(d.fixture,d.name26,false)}view.dispose()}}
 return out}
if(typeof module!=='undefined')module.exports={foodView}
