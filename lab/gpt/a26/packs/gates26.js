// 다리·하늘 마당으로 나가는 유리 자동문(광수 12/26 21:03 "중정 안에 다 유리로 막혀 있어야 되는데"). 자리·크기·모양은 여기서만 정함.
// 밖(building.js)·층 모형(commons.js)·사람 길(tools/people_floor.cjs)이 모두 이 목록을 읽음. 사람이 있으면 사람 엔진의 문(doors.js, kind 'slide')이 연 만큼 그대로 열림.
;(()=>{
const list=[],handles=[]
// panels = 유리 한 장씩 [시작 자리 l, 폭, 다 열렸을 때 옮겨 간 거리(0 = 안 움직임), 두께 쪽 자리 q, 피난문이면 'push']. l 은 g 의 가운데에서 a 쪽으로 잰 길이
// 아치 다리(7·9·10·11층)와 8층 하늘 마당: 문틀(y 62~65.4, 높이 2.65)은 이미 있음.
// 남쪽 1.06 m = 셔터 옆 방화문(y 62.1~63.0) 앞이라 늘 비워 두는 피난 유리문: 다리 쪽에서 가로대를 밀면 건물 안으로 열림(평소 닫힘). 자동문 짝이 이 앞으로 오지 않음(12/26 팀장: 대피로는 막지 않음)
// 북쪽 = 자동 미닫이 1.46 m: 두 짝이 북쪽 고정 유리 앞으로 차례로 겹쳐 들어감
for(let f=7;f<=11;f++)for(const s of [-1,1])list.push({id:`${f}F-${f===8?'하늘 마당':'아치 다리'}-${s<0?'서':'동'}`,f,x:40+7.5*s,y:63.85,a:Math.PI/2,H:2.64,clear:1.46,push:-s,panels:[[-1.83,1.08,0,0,'push'],[.71,.79,0,0],[-.02,.75,.74,.05*s],[-.75,.76,1.46,.10*s]]})
// 9층 중정 다리: 중정 통유리(COURT26_OPEN.gates)의 트인 3.8 m. 두 짝이 양쪽 통유리 안쪽 면으로 겹쳐 들어감
for(const s of [-1,1])list.push({id:'9F-중정 다리-'+(s<0?'서':'동'),f:9,x:40+20*s,y:26.4,a:Math.PI/2,H:2.34,clear:3.8,panels:[[-1.93,1.93,-1.88,.1*s],[0,1.93,1.88,.1*s]]})
// 4층 마당 승강기 탑(x 54.75~56.65, y 12.8 벽): 문틀만 있고 뚫려 있었음(12/26). 밖의 겉벽은 이 자리에서 비스듬해 층 모형에만 그림(inner)
list.push({id:'4F-승강기 홀',f:4,x:55.38,y:12.8,a:0,H:2.48,clear:1.26,inner:true,panels:[[.63,.64,0,.04],[-.01,.65,.64,.09],[-.63,.64,1.26,.14]]})
// 부품: [유리 번호, 다 열렸을 때 옮겨 간 거리, 가운데에서 길이쪽 l, 두께쪽 q, 높이 b, 폭, 두께, 키, 유리인가]
function parts(g){
 const out=[]
 g.panels.forEach(([l0,W,go,q,push],k)=>{
  const add=(l,b,w,d,t,glass=0)=>out.push([k,go,l0+l,q,b,w,d,t,glass])
  add(W/2,.08,W-.06,.014,g.H-.15,1)
  for(const l of [.02,W-.02])add(l,.012,.04,.045,g.H-.02)
  add(W/2,.012,W-.08,.045,.07);add(W/2,g.H-.075,W-.08,.045,.067);add(W/2,1.03,W-.08,.03,.045)
  if(push){const n=q;q+=g.push*.055;add(W/2,.98,W-.16,.03,.06);q=n+g.push*.03;for(const l of [.12,W-.12])add(l,.975,.03,.05,.07);q=n} // 미는 가로대(다리 쪽)
 })
 return out
}
const place=(g,[,go,l,q],open)=>{const L=l+go*open,u=Math.cos(g.a),v=Math.sin(g.a);return [g.x+u*L+v*q,g.y+v*L-u*q]}
(globalThis.Left46??=[]).push(()=>{handles.length=0})// 문이 층 모형을 붙잡고 있던 것(12/28)
window.Gate26={list,handles,hold:null,parts,place,of:f=>list.filter(g=>g.f===f),
 // 층 모형: C = 층 모형 도구, h = 바닥 높이
 build(C,h,f){
  handles.length=0
  for(const g of this.of(f)){
   const rows=parts(g).map(p=>{const [x,y]=place(g,p,0),m=C.box(x,y,h+p[4],p[5],p[6],p[7],p[8]?C.glass():window.GLASS26.frame,g.a);m.name='유리 자동문 · '+g.id;m.userData.wall18={x:g.x,y:g.y,a:g.a,outer:true};return {p,m}})
   const handle={id:g.id,x:g.x,y:g.y,h,w:g.clear,kind:'auto',gate26:g,open:0,leaves:g.panels.map((v,k)=>({k,parts:rows.filter(r=>r.p[0]===k&&r.p[1])})).filter(v=>v.parts.length),setOpen(t){
    this.open=Math.max(0,Math.min(1,t));for(const {p,m} of rows)if(p[1]){const [x,y]=place(g,p,this.open);m.position.x=x;m.position.z=-y;m.updateMatrix();m.userData.rewrite?.()}}}
   C.doors.push(handle);handles.push(handle)
  }
  if(!handles.length)return
  const mine=handles.slice()
  C.hooks.push(dt=>{
   const ways=globalThis.People6?.live?.sim?.ways?.all||[]
   for(const d of mine){
    const q=ways.find(q=>q.kind==='slide'&&Math.hypot(q.x-260-d.x,18-q.z-d.y)<.3),goal=this.hold??(q?q.v:window.AutoDoor26?.near({...d,w:1.8})?1:0)
    const v=q||this.hold!=null?goal:goal>d.open?Math.min(1,d.open+dt/.5):Math.max(0,d.open-dt/.7)
    if(Math.abs(v-d.open)>1e-4)d.setOpen(v)
   }
  })
 }}
})();
