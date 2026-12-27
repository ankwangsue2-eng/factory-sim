/* 문 뚫기 재는 틀(노드 tools/door_frames.cjs 와 화면 tools/door_live.py 가 같이 씀).
   doorMeter(doors, way, R): doors = lab/people/doors/<층>.json, way(q) = 그 문의 움직이는 문 부품(없으면 null; 화면에서는 '그림이 이어진 것'만), R = 몸 원 반지름.
   .frame(사람들, 때) 를 그린 장마다 부름. 사람 = {id,rx,ry,role,state}. .result() = 표
   미닫이: 열린 만큼(v×폭)만 트임(두 짝 = 가운데부터, 한 짝 = 몸이 들어가는 쪽이 있으면 안 겹침) · 여닫이·카드문: 경첩에서 도는 문짝 선분 · 방화문·그 밖·안 이어진 문 = 닫힌 선분. 승강기는 안 잼 */
function doorMeter(doors,way,R=.17){const {hypot,sin,cos,abs,min,max,sqrt}=Math,TURN=1.534
 const NAME={slide:'자동 미닫이',swing:'자동 여닫이',card:'직원 카드문',fire:'방화문(닫힘)',exit:'피난·반입문',open:'늘 열린 입구',held:'평소 열린 방화문',ev:'승강기',shut:'그 밖'}
 function leaves(q){const w=way(q),k=q.kind,h=q.w/2
  if(k==='open'||k==='held')return {o:1,seg:[]}
  if(k==='ev')return {ev:1,o:1,seg:[]}
  if(!w)return {o:0,seg:[[-h,0,h,0]],off:1}
  if(k==='card'&&!w.slide||k==='swing'){const seg=[],dir=w.dir||1,o=k==='card'?max(...w.th)/TURN:w.v
   for(const j of [0,1]){if(q.pair<2&&k==='swing'&&j)continue;if(k==='card'&&j!==(w.leaf>0?1:0))continue
    const th=k==='card'?w.th[j]:w.v*TURN,g=k==='card'?(w.leaf>0?1:-1):(q.pair<2?(w.h||-1):(j?1:-1)),hu=k==='card'?(w.hu??g*(h-.042)):g*(h-.042),l=k==='card'?(w.lw||q.w-.084):(q.w-.084)/q.pair
    seg.push([hu,0,hu-g*l*cos(th),l*sin(th)*(k==='card'?1:dir)])}
   return {o,seg}}
  const o=k==='card'?min(1,max(...w.th)/TURN):w.v,c=o*q.w;if(c>=q.w-1e-6)return {o,seg:[]}
  return {o,slide:1,c,seg:q.pair>1?[[-h,0,-c/2,0],[c/2,0,h,0]]:null}}
 const dseg=(x,y,[a,b,c,e])=>{const ux=c-a,uy=e-b,L=ux*ux+uy*uy||1e-9,t=max(0,min(1,((x-a)*ux+(y-b)*uy)/L));return hypot(x-a-ux*t,y-b-uy*t)}
 const hits={},cross={},by={},who=new Set(),was=new Map();let frames=0
 function frame(people,time){frames++;const seen=new Set()
  for(const a of people){const x=a.rx,z=a.ry;if(x==null||!isFinite(x))continue;seen.add(a.id);const p=was.get(a.id);was.set(a.id,[x,z])
   for(const q of doors){if(abs(q.x-x)>2.6||abs(q.z-z)>2.6)continue
    const L=(X,Z)=>[(X-q.x)*q.u[0]+(Z-q.z)*q.u[1],(X-q.x)*q.n[0]+(Z-q.z)*q.n[1]],B=L(x,z),S=leaves(q);if(S.ev)continue
    let hit=false
    if(S.slide&&!S.seg){if(abs(B[1])<R){const r=sqrt(R*R-B[1]*B[1]),h=q.w/2;hit=abs(B[0])<h&&!(B[0]-r>=-h-1e-6&&B[0]+r<=-h+S.c)&&!(B[0]+r<=h+1e-6&&B[0]-r>=h-S.c)}}
    else for(const g of S.seg)if(dseg(B[0],B[1],g)<R){hit=true;break}
    const k=q.i+' '+NAME[q.kind]+(S.off&&!/fire|exit|shut/.test(q.kind)?'(안 이어짐)':'')+' '+q.name.slice(0,26),note=()=>by[k]??={n:0,pass:0,ppl:{},ex:null}
    if(hit){(hits[q.kind]??=[0,0])[0]++;const e=note();e.n++;e.ppl[a.id]=1;e.ex??=[+time.toFixed(1),a.role,a.state,'열림 '+S.o.toFixed(2),B.map(v=>+v.toFixed(2))];const key=q.i+'/'+a.id;if(!who.has(key)){who.add(key);hits[q.kind][1]++}}
    if(p&&hypot(x-p[0],z-p[1])<=2){const A=L(...p);if(A[1]*B[1]<0||A[1]!==0&&B[1]===0){const T=A[0]+(B[0]-A[0])*abs(A[1])/(abs(A[1])+abs(B[1])||1);if(abs(T)<=q.w/2+.02){const need=q.kind==='card'?.35:.8;(cross[q.kind]??=[0,0])[0]++;if(S.o<need){cross[q.kind][1]++;const e=note();e.pass++;e.ex??=[+time.toFixed(1),a.role,a.state,'열림 '+S.o.toFixed(2),'통과']}}}}}}
  for(const id of was.keys())if(!seen.has(id))was.delete(id)}
 function result(top=8){const tot=Object.values(hits).reduce((n,v)=>n+v[0],0),pass=Object.values(cross).reduce((n,v)=>n+v[1],0),all=Object.values(cross).reduce((n,v)=>n+v[0],0)
  return {frames,all,tot,pass,hits:Object.fromEntries(Object.entries(hits).map(([k,v])=>[NAME[k],v])),cross:Object.fromEntries(Object.entries(cross).map(([k,v])=>[NAME[k],v])),doors:Object.entries(by).sort((a,b)=>b[1].n+b[1].pass-a[1].n-a[1].pass).slice(0,top).map(([k,e])=>({k,n:e.n,ppl:Object.keys(e.ppl).length,pass:e.pass,ex:e.ex}))}}
 return {frame,result}}
if(typeof module!=='undefined')module.exports={doorMeter}
