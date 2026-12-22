// W1·E1·A·B 승강로를 1층 자리로 옮긴 층 자료(시험용, 게임 파일은 안 고침)
module.exports=P=>{const R=(a,b,c,d)=>[[[[a,b],[c,b],[c,d],[a,d]]]],m=(e,b)=>e?[600-b[2],b[1],600-b[0],b[3]]:b,V=P.n==='B2'
 for(const [e,w,a] of [[0,'W1','A'],[1,'E1','B']]){
  const c=P.cores.find(q=>q.id===w),d=P.cores.find(q=>q.id===a),s=(q,n,b)=>{q.parts.find(p=>p.n===n).p=R(...m(e,b))}
  s(c,'고객 EV 1',[268,-10.6,270.5,-8]);s(c,'고객 EV 2',[268,-14.3,270.5,-10.6]);s(d,'비상용 EV',[275.2,-57.2,279.2,-51.6]);s(d,'승강장',[275.2,-51.6,279.2,-47.6])
  const f=(x,z)=>{const n=x.p[0];x.p=[n,z]};for(const x of P.doors){if(x.a===w+'.고객 EV 1')f(x,-9.3);if(x.a===w+'.고객 EV 2')f(x,-12.45);if(x.a===w+'.부속실'&&Math.abs(x.p[1]+7.5)<.1){f(x,+(process.env.DZ||-7));x.w=+(process.env.DW||1.8)}if(x.a===a+'.비상용 EV')f(x,-51.6)}
  const D=+(process.env.VS||0)
  if(D){const z=-6+D;s(c,'부속실',[264.05,-9,268,z]);for(const x of P.doors)if(x.a===w+'.부속실'&&Math.abs(x.p[1]+7)<.1){f(x,(-8+z)/2-.05);x.w=1.8}
   const cut=(id,q)=>{const r=P.rooms.find(r=>r.id===id);if(!r)throw Error(id+' '+P.rooms.map(r=>r.id));r.p=[[q.map(([x,z])=>[e?600-x:x,z])]]}
   if(!e&&V)cut('B2-26',[[264.05,z],[271.5,z],[271.5,-6],[284.5,-6],[284.5,10],[264.05,10]]);else cut(w+'.비품창고',[[264.05,z],[268,z],[268,-4],[264.05,-4]])}
  // 남쪽 로비: 승강로가 1 m 들어온 만큼 뺌 / 비는 2.7 m = 옆 홀(보조실)에 붙임
  const sub=(id,pg)=>{const r=P.rooms.find(r=>r.id===id);if(!r)throw Error(id);r.p=[[pg.map(([x,z])=>[e?600-x:x,z])]]}
  const S=e?(V?'발렛라운지남':'동큰로비남'):'서큰로비남',X=e?(V?275:279):(V?294.6:279),z1=!e&&V?-6:-4
  sub(S,[[270.5,-9],[X,-9],[X,z1],...(D&&z1===-6?[[271.5,-6],[271.5,-6+D],[268,-6+D]]:[[268,z1]]),[268,-8],[270.5,-8]])
  sub(e?(V?'기사장비창고':'동큰로비보조'):'서큰로비보조',[[264.05,-23.6],[270.5,-23.6],[270.5,-14.3],[268,-14.3],[268,-17],[264.05,-17]])
 }}
