;(function(G){
const A=G.Audit36;if(!A?.on)return
const points={"B5":[[270.55,-47.6],[273.65,-47.6],[329.45,-47.6],[326.35,-47.6]],"B4":[[270.55,-47.6],[273.65,-47.6],[329.45,-47.6],[326.35,-47.6]],"B3":[[270.55,-47.6],[273.65,-47.6],[329.45,-47.6],[326.35,-47.6]],"B2":[[270.55,-47.6],[273.65,-47.6],[329.45,-47.6],[326.35,-47.6]],"B1":[[256.38,-73.0],[262.0,-74.33],[342.43,21.0],[356.38,21.0],[271.38,-47.6],[272.82,-47.6],[328.62,-47.6],[327.18,-47.6]],"1F":[[311.3,-30.5],[315.8,-30.5],[315.0,2.9],[315.0,-2.9],[273.5,-47.6],[270.4,-47.6],[326.5,-47.6],[329.6,-47.6]],"2F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"3F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"4F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6],[286.5,-34.0],[284.8,-34.0]],"5F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"6F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6],[284.9,-34.4],[287.1,-34.4]],"7F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"8F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"9F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"10F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"11F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6],[272.0,-15.85],[272.0,-16.95],[328.0,-15.85],[328.0,-16.95]],"12F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"13F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"14F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"15F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"16F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]],"17F":[[270.4,-47.6],[273.5,-47.6],[329.6,-47.6],[326.5,-47.6]]}
const date=A.flags.get('date')||'2026-12-26',day=new Date(date+'T12:00:00+09:00').getUTCDay()
const weekend=A.flags.has('date')&&[5,6,0].includes(day)
const classes=[['수채화',640,720],['영어',750,830],['만들기',870,950],['꽃꽂이',990,1080]]
A.lesson=t=>classes.find(c=>t>=c[1]&&t<c[2])?.[0]||''
A.close=k=>weekend&&/^[2-6]F$/.test(k)?1230:1200
A.special=(k,s)=>{
 if(k==='17F')return [660,1185,1230]
 if(k==='B1'&&/CAVELIAN/.test(s?.title||''))return [630,1170,1200]
 if(k==='11F'||k==='12F')return [630,A.close(k)-30,A.close(k)]
}
A.orderEsc=level=>G.Day33?.state?.(A.now)?.escalator??(A.now>=630&&A.now<(weekend&&+level<=6?1230:1200))
A.plans.push((k,q)=>{
 if(k==='13F'){
  const lesson=A.lesson(A.now);q.F.class36=lesson
  if(lesson)A.notify(Math.floor(A.now/60),k,'lesson','13층 문화센터 · '+lesson+' 수업 중')
 }
 if((k==='11F'||k==='12F')&&A.now>=A.close(k)-30&&A.now<A.close(k))q.guests=Math.ceil(q.guests*(A.close(k)-A.now)/30)
 const f=q.F
 if(f.patrol?.length&&points[k]?.length){
  const n=Math.floor(A.now/60),goal=points[k][n%points[k].length]
  const stops=f.walk.slice().sort((a,b)=>Math.hypot(a[0]-goal[0],a[1]-goal[1])-Math.hypot(b[0]-goal[0],b[1]-goal[1]))
  if(stops.length)f.check36=stops[0].slice()
 }
})
A.inspection=(a,t)=>{
 const f=a.f
 if(a.kind6!=='미화'||!f.p.check36||A.now%60>=12||a.checkHour36===Math.floor(A.now/60))return
 const v=f.p.check36
 if(f.nav.near(v[0],v[1],a,.5))return
 a.checkHour36=Math.floor(A.now/60);a.washroom36=v
 return v
}
const before=A.staffAction
A.staffAction=(a,t,stop,play)=>{
 if(a.washroom36&&Math.hypot(a.x-a.washroom36[0],a.y-a.washroom36[1])<.45){
  const p=a.washroom36;a.washroom36=null
  stop(a,'inspect36',17,8);a.duty36='mop';a.board36=true
  A.emit('wc-check',a,{x:p[0],z:p[1]})
  return true
 }
 a.board36=false;return before(a,t,stop,play)
}
const byScene=new WeakMap()
function counterTree(T){
 const tree=new T.Group()
 function mesh(geo,c,x,y,z){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.7}));m.position.set(x,y,z);tree.add(m);return m}
 mesh(new T.CylinderGeometry(.071,.052,.085,12),0xb27648,0,.042,0)
 for(let i=0;i<5;i++)mesh(new T.ConeGeometry(.154-.019*i,.215-.009*i,13),[0x254737,0x21543f,0x35684c,0x307252,0x487e54][i],0,.178+i*.067,0).rotation.y=.33*i
 const ball=new T.SphereGeometry(.015,8,6)
 for(let i=0;i<20;i++){const r=.137-i*.0038;mesh(ball,[0x9a2f37,0xf3c969,0xffeed6][i%3],r*Math.sin(i*2.35),.102+i*.016,r*Math.cos(i*2.35))}
 const s=new T.Shape()
 for(let i=0;i<10;i++){const r=i%2?.018:.046,x=r*Math.sin(.6283*i),y=r*Math.cos(.6283*i);if(!i)s.moveTo(x,y);else s.lineTo(x,y)}
 s.closePath();mesh(new T.ExtrudeGeometry(s,{depth:.007,bevelEnabled:false}),0xe7b856,0,.539,0)
 return tree
}
const holiday42=date.slice(5,7)==='12'||date.slice(5)==='01-01'
A.dressFloor=(T,scene,sim,ground)=>{
 if(!sim||!G.document?.body)return
 let entry=byScene.get(scene)
 if(!entry){
  const root=new T.Group()
  entry={root};byScene.set(scene,entry)
  root.add(new T.HemisphereLight(0xfff6e9,0xdbe4ef,.64));const key=new T.DirectionalLight(0xfff4d9,.59);key.position.set(4,8,3);root.add(key);scene.add(root)
 }
 // 기본 영업일은 12월이므로 실제 화면의 계절도 확인한다. 조명은 계절과 무관하다.
 const show=holiday42&&G.ANS_SEASON==='겨울'
 if(entry.show===show)return
 entry.show=show
 if(entry.tree){entry.tree.visible=show;return}
 if(!show)return
 const f=Object.values(sim.frames)[0]
 const s=f.shops.find(s=>s.counter?.[2]>1.5&&s.counter[3]>.38&&!s.food&&!s.loan36)
 if(s){
  const [x,z,w,d,b]=s.counter,l=w*.5-.19
  const p=counterTree(T);p.position.set(x+l*Math.cos(b),ground+s.top,z-l*Math.sin(b));p.rotation.y=b;entry.root.add(p)
  entry.tree=p
 }
}
const prev=A.dispose36;A.dispose36=s=>{
 const o=byScene.get(s)?.root
 if(o){o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});o.removeFromParent();byScene.delete(s)}
 prev(s)
}
const props=A.props36
A.props36=(a,j,M,part,g,n,t)=>{
 props?.(a,j,M,part,g,n,t)
 if(a.state==='inspect36'&&a.board36){
  for(let sign of [-1,1])part(a.rx+.42,g+.21,a.ry+sign*.066,.265,.418,.03,a.ra,0xe7a926,sign*.27)
  part(a.rx+.42,g+.332,a.ry,.219,.04,.151,a.ra,0x2d363a)
 }
}
})(globalThis)
