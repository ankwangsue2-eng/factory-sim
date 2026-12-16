// All future yard modules consume this one public contract. Plan y increases north.
// AN'S 19.7.1 | plan metres north +y, true footprint, no projecting furniture.
window.ANS_Bridge1971=(()=>{
 const Z=[[2,"2F-C1-E",23.5,44.0,2.2],[2,"2F-C1-W",19.0,44.0,2.2],[2,"2F-C2-E",63.97,34.5,2.2],[2,"2F-C2-W",59,34.5,2.2],[4,"4F-E1-E",61,54,3],[4,"4F-E1-W",56.5,54,3],[4,"4F-E2-E",61,34,3.6],[4,"4F-E2-W",56.5,34,3.6],[4,"4F-E3-E",61,17,3],[4,"4F-E3-W",56.5,17,3],[4,"4F-W1-E",23.5,54,3],[4,"4F-W1-W",19,54,3],[4,"4F-W2-E",23.5,34,3.6],[4,"4F-W2-W",19,34,3.6],[4,"4F-W3-E",23.5,17,3],[4,"4F-W3-W",19,17,3],[5,"5F-E1-E",61,54,3],[5,"5F-E1-W",56.5,54,3],[5,"5F-W1-E",23.5,54,3],[5,"5F-W1-W",19,54,3],[6,"6F-E1-E",61,54,3],[6,"6F-E1-W",56.5,54,3],[6,"6F-W1-E",23.5,54,3],[6,"6F-W1-W",19,54,3],[7,"7F-E1-E",61,54,3],[7,"7F-E1-W",56.5,54,3],[7,"7F-W1-E",23.5,54,3],[7,"7F-W1-W",19,54,3],[8,"8F-A-E",48.5,63.7,3.4],[8,"8F-A-W",31.5,63.7,3.4],[9,"9F-A-E",48.5,63.7,3.4],[9,"9F-A-W",31.5,63.7,3.4],[9,"9F-M-E",61,26.0,5.0],[9,"9F-M-W",19,26.0,5.0],[10,"10F-A-E",48.5,63.7,3.4],[10,"10F-A-W",31.5,63.7,3.4],[11,"11F-A-E",48.5,63.7,3.4],[11,"11F-A-W",31.5,63.7,3.4]], index={}, state={};
 for(const v of Z){const [f,key,x,y,w]=v;(index[f]??=[]).push(Object.freeze({key,x,y,w,depth:2}));state[key]={tested:0,forbidden:[]}}
 for(const a of Object.values(index))Object.freeze(a);
 function ends(f){return index[parseInt(f)]||[]}
 function hit(o,x,y,w,d,a=0){
  const X=x-o.x,Y=y-o.y,U=w*.5,V=d*.5,H=o.w*.5,c=Math.cos(a),s=Math.sin(a),C=Math.abs(c),S=Math.abs(s),k=1e-5;
  return Math.abs(X)+k<1+U*C+V*S&&Math.abs(Y)+k<H+U*S+V*C&&Math.abs(X*c+Y*s)+k<U+C+H*S&&Math.abs(Y*c-X*s)+k<V+S+H*C
 }
 function canPlace(f,x,y,w,d,a=0){return [x,y,w,d,a].every(Number.isFinite)&&w>0&&d>0&&!ends(f).some(o=>hit(o,x,y,w,d,a))}
 function allow(f,id,x,y,w,d,a=0){
  if(!ends(f).length)return true;
  for(const z of ends(f)){const q=state[z.key];q.tested++;
   if(!hit(z,x,y,w,d,a))continue;
   if(q.forbidden.length<16)q.forbidden.push({id,x,y,w,d,a});
   return false
  }return true
 }
 return Object.freeze({ends,canPlace,allow,audit:()=>JSON.parse(JSON.stringify(state))})
})();
const PLAN = window.CINEMA_PLAN = Object.freeze({
  origin:[260,0,18],world:(x,y,h=0)=>[260+x,h,18-y],local:(X,Y,Z)=>[X-260,18-Z,Y],
  gate:-5,main:0,second:6,upper:7,third:12,rear:10.75,soffit:16.4,roof:17,
  arc:x=>14-10*Math.sqrt(Math.max(0,1-((x-40)/20)**2)),
  boundary:[...Array.from({length:81},(_,i)=>[40-20*Math.cos(i*Math.PI/80),14-10*Math.sin(i*Math.PI/80)]),[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]],
  alley:[20.3,22.5,13,58], gallery:[],westBox:[29.55,33.95,40,58.5],walks:[[24.5,29.5,14,37.4],[50.5,55.5,14,37.4]],
  lift:[[54,56.2,9.8,12.8],[56.2,58.4,9.8,12.8]],liftDoors:[[55.1,12.8,1.1],[57.3,12.8,1.1]],
  terrace:[17,21.5,26,30.5],stairs:[47.48,50.35,43.95,47.65],secondLift:[47.95,50.35,56,58.5],coreLift:[47.95,50.35,49.3,52.45],coreDoor:[50.5,44,1.8],
  ports:[[20,54,3],[20,34,3.6],[20,17,3],[60,54,3],[60,34,3.6],[60,17,3]],bridges:[17,22.5],
  egress:[[19.58,22.5,42.9,45.1]]
})
function buildRoofYard(scene,opts){
 const {C,exterior=false,floor=4}=opts
 if(C.scene!==scene)throw Error('마당 원점')
 const cfg={plan:PLAN,exterior,floor,layer:C.layer,add:C.add}
 yard12(C,cfg)
 cafe12(C,cfg)
 terraceService12(C,cfg)
 guests12(C,cfg)
}
window.buildRoofYard=buildRoofYard
function shape11(C,contour,holes,h,depth,color){
 const sh=new T.Shape(contour.map(([x,y])=>new T.Vector2(x,y)))
 for(const [x,r,y,t] of holes){
  // R19.10. Use one continuous gate cut through the lobby finish AND
  // the structural court apron. Keep the historical bore for other cuts.
  const classic=x>27.4&&x<=27.5&&y>7.5&&y<=7.6
  const gate1910=C.cine199?.void&&(classic||x===30.98&&r===39.70&&y===7.56)
  const loop=gate1910?C.cine199.void:classic?lifts18.slot():[[x,y],[x,t],[r,t],[r,y]]
  sh.holes.push(new T.Path(loop.map(a=>new T.Vector2(...a))))
 }
 const g=depth?new T.ExtrudeGeometry(sh,{bevelEnabled:false,depth}):new T.ShapeGeometry(sh)
 g.rotateX(-Math.PI/2);g.translate(0,h-depth,0)
 const m=new T.Mesh(g,C.mtl(color));C.add(m);return m
}
function buildRoof(C,opts={}){
 const p=PLAN,k=p.roof
 C.layer('roof')
 // The southeast shaft corner crosses the curved edge. Use an actual notch
 // through that edge instead of a self-intersecting polygon hole.
 const xcut=40+20*Math.sqrt(1-((14-9.8)/10)**2)
 const shell=[...p.boundary.filter(([x,y])=>x<xcut&&y<=14),[xcut,9.8],[54,9.8],[54,12.8],[58.4,12.8],[58.4,p.arc(58.4)],...p.boundary.filter(([x,y])=>x>58.4||y>14)]
 const holes=[p.alley,[p.lift[0][0],p.lift[1][1],p.lift[0][2],p.lift[0][3]],p.stairs,p.coreLift,p.secondLift]
 shape11(C,shell,[p.alley,p.stairs,p.coreLift,p.secondLift],k,k-p.soffit,'#D9D0C2')
 // Flush landing sills only. No heads, canopies, railings or furniture above the slab.
 for(const [x,y,w] of p.liftDoors)C.box(x,y+.015,k-.085,w,.08,.085,'#a98b62')
 for(const [x,y,w] of [p.coreDoor,...p.ports])C.box(x,y,k-.11,.19,w,.11,'#b29874')
 window.buildRoofYard(C.scene,{C,...opts})
}
function outline11(C,k){
 const p=PLAN,h=k==='2F'?p.second:p.third
 C.layer('outline')
 shape11(C,p.boundary,[p.alley],h,.36,'#bdb5a6')
 const seg=(a,b,w,m)=>C.box((a[0]+b[0])*.5,(a[1]+b[1])*.5,h,Math.hypot(a[0]-b[0],a[1]-b[1])+.01,w,.035,m,Math.atan2(b[1]-a[1],b[0]-a[0]))
 p.boundary.forEach((a,i)=>seg(a,p.boundary[(i+1)%p.boundary.length],.14,'#4f4a43'))
 for(const [x,r,y,t] of [[22.5,46,13,36.4],[22.5,40,42,58],[50,60,13.5,37.5],[46,50.5,40,56],[50.5,60,46,57.5]]){
  let v=[[x,y],[x,t],[r,t],[r,y]];v.forEach((a,i)=>seg(a,v[(i+1)%4],.068,'#867868'))
 }
 if(k==='2F') bridges11(C,true)
}
function bridges11(C,highlight=false){
 // R19 #6. Preserve the west egress axis. The hall is at +7 and the retail
 // landing at +6. The west well ended 300 mm short of the plate at x=20.
 const upper=PLAN.upper,lower=PLAN.second,step=(upper-lower)/6
 for(const [x,r,y,t] of PLAN.egress){
  const east=x>45,start=east?x:r,dir=east?1:-1,Y=(y+t)/2,W=t-y
  const landing=1.59,tread=east?.31:.266,foot=landing+5*tread
  const stone=highlight?'#C98E3E':'#BDA889',trim=highlight?'#C98E3E':'#807263'
  const U=d=>start+dir*d
  const slab=(a,b,z)=>{
   const thickness=east?Math.min(.225,z-lower):.225
   C.box(U((a+b)/2),Y,z-thickness,b-a,W-.032,thickness,stone)
   C.box(U(b-.028),Y,z+.001,.044,W-.139,.004,trim)
   for(const yy of [y+.041,t-.041]){
    C.box(U((a+b)/2),yy,z,b-a,.06,.104,trim)
   }
  }
  slab(0,landing,upper)
  for(let i=1;i<=5;++i)slab(landing+(i-1)*tread,landing+i*tread,upper-i*step)
  // Handrail follows the nose line and finishes flush with the retail opening.
  for(const yy of [y+.041,t-.041]){
   for(const [d,z] of [[.153,upper],[landing,upper],[foot-.028,lower+step]]){
    C.box(U(d),yy,z+.015,.035,.035,1.01,trim)
   }
   for(const dz of [.48,1.03]){
    C.bar(U(.153),yy,upper+dz,U(landing),yy,upper+dz,.023,trim)
    C.bar(U(landing),yy,upper+dz,U(foot-.028),yy,lower+step+dz,.023,trim)
   }
  }
  ;(C.landings19||=[]).push({id:'H3-OUT',start,end:U(foot),landing,tread,step,width:W-.142,level:upper})
 }
}
