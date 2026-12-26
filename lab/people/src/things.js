// 물건 장부: 움직이는 물건 하나하나가 지금 어디 있나. 옮기는 길은 move 하나뿐이고, 있던 곳이 다르면 거절.
// 곳 = 'shelf' 'store' 는 수로만 세고(수만 개), 나머지는 물건마다 적음: 'hand:사람' 'cart:번호' 'belt:계산대' 'bag:사람' 'stand:보관대' 'bin:통' 'out'(건물 밖) …
function createThings(){
 const items=new Map(),bulk={};let next=1,bad=0,total=0;const log=[]
 const kind=w=>w.split(':')[0]
 return {items,bulk,log,
  // 처음 있던 것(카트·장바구니·선반의 상품 수)
  seed(kindName,where,data={}){const o={id:next++,kind:kindName,where,...data};items.set(o.id,o);total++;return o},
  stock(where,n){bulk[where]=(bulk[where]||0)+n;total+=n},
  // 수로 세던 곳에서 하나 꺼내 물건으로 만듦(선반 → 손)
  take(from,kindName,where,data={}){if(!(bulk[from]>0)){bad++;log.push('없는 곳에서 꺼냄 '+from);return null}bulk[from]--;const o={id:next++,kind:kindName,where,...data};items.set(o.id,o);return o},
  move(o,from,to){if(!items.has(o.id)||o.where!==from){bad++;log.push(`${o.kind}#${o.id} ${o.where} ≠ ${from} → ${to}`);if(log.length>40)log.shift();return false}o.where=to;return true},
  // 물건을 다시 수로 셈(선반에 되돌림·건물 밖으로)
  put(o,from,to){if(!this.move(o,from,to))return false;items.delete(o.id);bulk[to]=(bulk[to]||0)+1;return true},
  shift(from,to,n=1){if(!(bulk[from]>=n)){bad++;log.push('모자람 '+from);return false}bulk[from]-=n;bulk[to]=(bulk[to]||0)+n;return true},
  at(where){const L=[];for(const o of items.values())if(o.where===where)L.push(o);return L},
  audit(){let n=items.size;const by={};for(const k in bulk){n+=bulk[k];by[k]=(by[k]||0)+bulk[k]}for(const o of items.values()){const k=kind(o.where);by[k]=(by[k]||0)+1}return {ok:n===total&&!bad,total,now:n,bad,by}}}
}
if(typeof module!=='undefined')module.exports={createThings}
