// 다리·하늘 마당으로 나가는 유리 자동문(광수 12/26 21:03 "중정 안에 다 유리로 막혀 있어야 되는데"). 자리·크기·모양은 여기서만 정함.
// 밖(building.js)·층 모형(commons.js)·사람 길(tools/people_floor.cjs)이 모두 이 목록을 읽음. 사람이 있으면 사람 엔진의 문(doors.js, kind 'slide')이 연 만큼 그대로 열림.
;(()=>{
const list=[],handles=[]
// 아치 다리(7·9·10·11층)와 8층 하늘 마당: 문틀(폭 3.4, 높이 2.65)은 이미 있음. 바깥쪽 절반은 고정 유리, 가운데 1.68 m 가 열림
for(let f=7;f<=11;f++)for(const s of [-1,1])list.push({id:`${f}F-${f===8?'하늘 마당':'아치 다리'}-${s<0?'서':'동'}`,f,x:40+7.5*s,y:63.7,a:Math.PI/2,w:3.36,H:2.64,go:.84,clear:1.68,off:0,still:true})
// 9층 중정 다리: 중정 통유리(COURT26_OPEN.gates)의 트인 3.8 m. 문짝은 통유리 안쪽 면으로 겹쳐 들어감
for(const s of [-1,1])list.push({id:'9F-중정 다리-'+(s<0?'서':'동'),f:9,x:40+20*s,y:26.4,a:Math.PI/2,w:3.8,H:2.34,go:1.88,clear:3.8,off:.1*s,wide:1.93,still:false})
// 부품: [문짝쪽 k, 움직임, 가운데에서 길이쪽 l, 두께쪽 q, 높이 b, 폭, 두께, 키, 유리인가]
function parts(g){
 const out=[],W=g.wide||g.go
 for(const k of [-1,1])for(const [c,still] of g.still?[[0,0],[g.go,1]]:[[0,0]]){
  const q=g.off+(still?0:g.still?.05*Math.sign(g.x-40):0),add=(l,b,w,d,t,glass=0)=>out.push([k,!still,k*(c+l),q,b,w,d,t,glass])
  add(W/2,.08,W-.06,.014,g.H-.15,1)
  for(const l of [.02,W-.02])add(l,.012,.04,.045,g.H-.02)
  add(W/2,.012,W-.08,.045,.07);add(W/2,g.H-.075,W-.08,.045,.067);add(W/2,1.03,W-.08,.03,.045)
 }
 return out
}
const place=(g,[k,go,l,q],open)=>{const L=l+(go?k*g.go*open:0),u=Math.cos(g.a),v=Math.sin(g.a);return [g.x+u*L+v*q,g.y+v*L-u*q]}
window.Gate26={list,handles,hold:null,parts,place,of:f=>list.filter(g=>g.f===f),
 // 층 모형: C = 층 모형 도구, h = 바닥 높이
 build(C,h,f){
  handles.length=0
  for(const g of this.of(f)){
   const rows=parts(g).map(p=>{const [x,y]=place(g,p,0),m=C.box(x,y,h+p[4],p[5],p[6],p[7],p[8]?C.glass():window.GLASS26.frame,g.a);m.name='유리 자동문 · '+g.id;m.userData.wall18={x:g.x,y:g.y,a:g.a,outer:true};return {p,m}})
   const handle={id:g.id,x:g.x,y:g.y,h,w:g.clear,kind:'auto',gate26:g,open:0,leaves:[-1,1].map(k=>({k,parts:rows.filter(r=>r.p[0]===k&&r.p[1])})),setOpen(t){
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
