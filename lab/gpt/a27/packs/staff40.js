/* Staff40 · 손님/직원에게 같은 시계, 한 물건, 양쪽의 접점.
 * 이동 목표나 사람 수를 바꾸지 않는다. 기본 24관절을 그린 직후 같은 뼈 배열에 합성한다. */
;(function(G){
'use strict'
const data=G.Staff40Actions,A=G.Audit36,C=G.Audit38B
if(!data||!A?.on||!C||G.Staff40)return
const {abs,sin,cos,min,max,sqrt,hypot,PI}=Math
const add=(p,q,r=1)=>[p[0]+q[0]*r,p[1]+q[1]*r,p[2]+q[2]*r]
const sub=(p,q)=>add(p,q,-1),dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
const mul=(p,r)=>[p[0]*r,p[1]*r,p[2]*r],length=p=>hypot(...p),dist=(p,q)=>length(sub(p,q))
const unit=p=>mul(p,1/(length(p)||1)),cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],mix=(p,q,t)=>add(p,sub(q,p),t)
const clamp=(t,l=0,h=1)=>min(h,max(l,t)),ease=x=>(x=clamp(x),x*x*(3-2*x))
const step=(t,a,b)=>ease((t-a)/(b-a)),span=(t,a,b,c,d)=>step(t,a,b)*step(t,d,c)
function path(t,...keys){
 for(let j=2;j<keys.length;j+=2)if(t<=keys[j])return mix(keys[j-1],keys[j+1],step(t,keys[j-2],keys[j]))
 return keys[keys.length-1]
}
function rotate(v,n,theta){
 const c=cos(theta)
 return add(add(mul(v,c),cross(n,v),sin(theta)),n,(1-c)*dot(n,v))
}
function basis(f){
 const z=unit(f),x=unit(cross(abs(z[1])>.975?Z:Y,z))
 return [x,cross(z,x),z]
}
const offset=(p,axes,x=0,y=0,z=0)=>add(add(add(p,axes[0],x),axes[1],y),axes[2],z)
// One fixed, reusable vertex store per active floor, independent of the camera.
// Flat faces and tapered cylinders share a normal and colour stream.
function surface(T,scene){
 const cap=49152,vertices=new Float32Array(cap*3),normals=new Float32Array(cap*3),tints=new Uint8Array(cap*4)
 const g=new T.BufferGeometry(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.51,metalness:.12,transparent:true,alphaTest:1/255,side:T.DoubleSide})
 const mesh=new T.Mesh(g,mat),colors=new Map()
 mat.forceSinglePass=true
 for(const [name,buffer,size] of [['position',vertices,3],['normal',normals,3],['color',tints,4]]){
   const a=new T.BufferAttribute(buffer,size,size===4)
   a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a)
 }
 mesh.name='직원 응대 · 실물 소품 40';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
 let cursor=0,alpha=1
 function face(a,b,c,d,ink){
   if(cursor+(d?6:3)>cap){api.full=true;return}
   const normal=unit(cross(sub(b,a),sub(c,a)))
   let rgb=colors.get(ink)
   if(!rgb){
     const v=new T.Color(ink)
     rgb=[v.r,v.g,v.b].map(x=>Math.round(255*clamp(x)))
     colors.set(ink,rgb)
   }
   for(const p of d?[a,b,c,a,c,d]:[a,b,c]){
     vertices.set(p,cursor*3);normals.set(normal,cursor*3)
     tints.set(rgb,cursor*4);tints[cursor*4+3]=Math.round(alpha*255);cursor++
   }
 }
 function box(p,axes,w,h,d,ink){
   const corner=(x,y,z)=>offset(p,axes,x*w*.5,y*h*.5,z*d*.5)
   const a=corner(-1,-1,-1),b=corner(1,-1,-1),c=corner(1,1,-1),e=corner(-1,1,-1)
   const f=corner(-1,-1,1),i=corner(1,-1,1),j=corner(1,1,1),k=corner(-1,1,1)
   face(a,e,c,b,ink);face(f,i,j,k,ink);face(a,f,k,e,ink)
   face(i,b,c,j,ink);face(e,k,j,c,ink);face(a,b,i,f,ink)
 }
 function rod(p,q,r,ink,top=r,n=8){
   if(dist(p,q)<.0001)return
   const [x,y]=basis(sub(q,p))
   let a=add(p,x,r),b=add(q,x,top)
   for(let j=1;j<=n;j++){
     const theta=j*PI*2/n,v=add(mul(x,cos(theta)),y,sin(theta))
     const c=add(p,v,r),d=add(q,v,top)
     face(a,c,d,b,ink);face(p,c,a,null,ink);face(q,b,d,null,ink);a=c;b=d
   }
 }
 function tape(p,q,width,h,ink,up=Y){
   const z=unit(sub(q,p)),x=unit(cross(abs(dot(z,up))>.99?X:up,z))
   box(mix(p,q,.5),[x,cross(z,x),z],width,h,dist(p,q),ink)
 }
 const api={box,rod,tape,face,bytes:vertices.byteLength+normals.byteLength+tints.byteLength,
   start(){cursor=0;alpha=1;api.full=false},
   opacity(v){alpha=clamp(v)},
   end(){
     mesh.visible=cursor>0;g.setDrawRange(0,cursor)
     if(cursor)for(const a of Object.values(g.attributes)){a.updateRange.offset=0;a.updateRange.count=cursor*a.itemSize;a.needsUpdate=true}
     return cursor/3
   },
   dispose(){scene.remove(mesh);g.dispose();mat.dispose();colors.clear()}
 }
 return api
}

// Transform the columns of the existing joint frame together. No bone scaling.
function actor(a,M,i,stride){
 const base=i*stride,h=a.stature||1
 const col=(j,c=3)=>{const k=base+j*12+c;return [M[k],M[k+4],M[k+8]]}
 const set=(j,c,p)=>{const k=base+j*12+c;M[k]=p[0];M[k+4]=p[1];M[k+8]=p[2]}
 const axes=j=>[col(j,0),col(j,1),col(j,2)].map(unit)
 const forward=[sin(a.ra),0,cos(a.ra)],right=[cos(a.ra),0,-sin(a.ra)]
 function aim(j,src,dst){
   const axis=unit(col(j,1)),dir=unit(sub(dst,src)),v=cross(axis,dir),mag=length(v)
   const r=mag>1e-7?mul(v,1/mag):unit(col(j,0)),theta=Math.atan2(mag,dot(axis,dir))
   for(let k=0;k<3;k++)set(j,k,rotate(col(j,k),r,theta))
   set(j,3,src)
 }
 function turn(j,pivot,axis,theta){
   if(abs(theta)<1e-7)return
   for(let k=0;k<3;k++)set(j,k,rotate(col(j,k),axis,theta))
   set(j,3,add(pivot,rotate(sub(col(j),pivot),axis,theta)))
 }
 function lean(angle,head=0,twist=0){
   const p=col(1)
   for(const j of [1,2,9,10,11,12,13,14,21,22,23]){
     turn(j,p,right,angle);turn(j,p,Y,twist)
   }
   turn(2,col(2),right,head)
 }
 function chain(j,target,pole){
   const p=col(j),m=col(j+1),end=col(j+2)
   const l=dist(p,m),r=dist(m,end),dir=unit(sub(target,p)),d=clamp(dist(p,target),abs(l-r)+.0001,l+r-.0001)
   const along=(l*l-r*r+d*d)/(2*d),bend=sqrt(max(0,l*l-along*along)),proj=unit(add(pole,dir,-dot(pole,dir)))
   const q=add(add(p,dir,along),proj,bend),e=add(p,dir,d)
   aim(j,p,q);aim(j+1,q,e);set(j+2,3,e)
   return e
 }
 const tip=(side,reach=.137)=>{const j=11+side*3;return add(col(j),unit(col(j,1)),reach*h)}
 function hand(side,at,w=1,pin=.137,orient){
   // Closed hands curve across the palm. The handle sits at the
   // second finger joint, not beyond the extended fingertip.
   pin=min(pin,.086)
   if(w<=0)return tip(side,pin)
   const j=9+side*3,p=col(j),m=col(j+1),e=col(j+2),axis=unit(col(j+2,1))
   const line=unit(sub(at,p)),range=dist(p,m)+dist(m,e),offset=pin*h
   let dir=orient?unit(orient):unit(add(line,Y,.19))
   const desired=sub(at,mul(dir,offset))
   if(dist(p,desired)>range-.002)dir=unit(mix(dir,line,clamp((dist(p,desired)-range+.002)*100)))
   const d=unit(mix(axis,dir,w)),target=mix(e,add(at,dir,-offset),w)
   const outward=add(add(mul(right,side?.68:-.68),Y,-.84),forward,-.48)
   const pole=unit(mix(unit(sub(m,mix(p,e,.5))),unit(outward),w))
   const center=chain(j,target,pole)
   aim(j+2,center,add(center,d))
   return tip(side,pin)
 }
 function crouch(w,shift=0){
   const drop=add(mul(Y,-.495*h*w),forward,(-.056*h+shift)*w)

   for(const j of [0,1,2,9,10,11,12,13,14,15,20,21,22,23])set(j,3,add(col(j),drop))
   for(const j of [3,6]){
     const ankle=col(j+2),middle=col(j+1),top=col(j)
     const pole=add(forward,right,j===3?-.29:.29)
     set(j,3,add(top,drop));set(j+1,3,add(middle,drop));set(j+2,3,add(ankle,drop))
     chain(j,ankle,pole)
   }
   lean(1.186*w,-.50*w)
 }
 function face(forwardTo,k){
   const pivot=col(0),theta=Math.atan2(dot(forwardTo,right),dot(forwardTo,forward))*k
   for(const j of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,20,21,22,23])turn(j,pivot,Y,theta)
   const z=rotate(forward,Y,theta),x=rotate(right,Y,theta)
   for(let j=0;j<3;j++){forward[j]=z[j];right[j]=x[j]}
 }
 return {a,h,col,axes,hand,tip,turn,lean,crouch,forward,right,face,chain}

}

const pairs=new WeakMap(),handled=new WeakSet(),pending=new WeakMap(),buffers=new WeakMap()
const api=G.Staff40={actions:data.routines,view:a=>pairs.get(a),sample:null,draw:null,stats:{started:{},capacity:0,bytes:0}}
function open(kind,a,b,t,seconds,extra){
 const s={kind,a,b,t,seconds,...extra}
 pairs.set(a,s);pairs.set(b,s)
 api.stats.started[kind]=(api.stats.started[kind]||0)+1
 return s
}
function valid(s,t){
 const {a,b}=s
 return pairs.get(a)===s&&pairs.get(b)===s&&a.f&&a.f===b.f&&!a.goal&&!b.goal&&!a.wc33&&!b.wc33&&!A.drill&&
   t>=s.t&&t<s.t+s.seconds&&(s.visit?b.v36===s.visit&&!s.visit.u.done&&s.visit.u.phase===s.phase:
     a.state===s.state&&b.state==='at_'+s.state&&a.target===s.token&&b.target===s.token)
}
const busy=a=>a.cart7||a.hands7||a.hand7||a.ride6||a.wc33||a.errand36||a.moment17||a.sale7
const occupied=(a,sign)=>a.carry6?.some(q=>!q.off&&['hand','cup','forearm','umbrella'].includes(q.how)&&(!q.side||q.side===sign))
const route=G.Outfit36
// The visit scheduler already holds both reservations. Extend their stationary
// waits together before the first pick. Never redirect a path or recruit a bystander.
function visit(f,room,t){
 const u=room.open,b=room.staff,a=u?.a,v=b?.v36
 if(!u||!a||!b||handled.has(u)||u.done||u.observed||u.native||u.held||u.worn||u.b||!v||v.u!==u||!v.employee||
    a.f!==f||b.f!==f||a.kid6||a.age29&&a.age29<15||a.fam6||a.party29?.child||busy(a)||busy(b)||occupied(b,-1)||occupied(b,1))return
 const k=data.kind(u.kind)||data.kind(room.r[2])
 if(!k||!['인사하러','인사'].includes(v.task)||!['체험하러','체험','고르러','고르기'].includes(u.phase))return
 // Hair, clothes, existing bags and their owners stay on their original rigs.
 // Mirror the service if a handbag occupies the usual receiving hand.
 const left=occupied(a,1),right=occupied(a,-1)
 if(left&&right||a.carry6?.some(q=>!q.off&&q.how==='umbrella'))return
 if(k==='shoe'&&a.carry6?.some(q=>!q.off&&['hand','cup'].includes(q.how)))return
 const g=a.v36?.u===u?a.v36:u
 if(g===u&&a.o35?.u!==u||g!==u&&room.r[3]!=='touch')return
 const stillA=!a.goal&&['체험','고르기'].includes(u.phase),stillB=!b.goal&&v.task==='인사'
 if(!stillA&&!stillB)return
 const l=hypot(a.x-b.x,a.y-b.y)
 let start=pending.get(u)
 if(start==null){pending.set(u,t);start=t}
 if(t-start>10.3||l>12.2)return
 // Only the early partner waits, and only for this reservation.
 if(!stillA||!stillB){
   if(stillA)g.until=max(g.until,t+.42)
   if(stillB)v.until=max(v.until,t+.42)
   return
 }
 if(l<(k==='shoe'?.955:.75)||l>(k==='shoe'?1.26:1.16)||!f.nav.line(a.x,a.y,b.x,b.y,.158))return
 if(a.sit4>.1||b.sit4>.1||a.play6||b.play6)return
 const seconds=data.routines[k].seconds
 g.until=max(g.until,t+seconds+.62);v.until=max(v.until,t+seconds+.09)
 handled.add(u)
 open(k,a,b,t,seconds,{visit:v,phase:u.phase,loaded:!!(left||right),mirror:!!left&&k!=='jewel'&&k!=='shoe',other:!!right})
}
if(route){
 const make=route.make
 route.make=function(...args){
   const job=make.apply(this,args)
   if(!job)return job
   const tick=job.tick,frame=job.frame,rooms=[...job.rooms.values()].filter(m=>data.kind(m.r[2])||/^[2-6]F$/.test(job.key))
   if(rooms.length){
     job.tick=function(t){
       tick.call(this,t)
       if(!A.drill)for(const m of rooms)visit(args[0].f,m,t)
     }
     job.frame=function(t){
       frame.call(this,t)
       for(const m of rooms){
         const a=m.open?.a,b=m.staff,s=a&&pairs.get(a)
         if(!b||!s?.visit||s.b!==b||!valid(s,t))continue
         const w=span((t-s.t)/s.seconds,.025,.18,.82,.99)
         // Face the partner before the actor's carried items are placed.
         const rotateTo=(q,r)=>{
           const d=Math.atan2(r.rx-q.rx,r.ry-q.ry)-q.ra
           q.ra+=Math.atan2(sin(d),cos(d))*w
         }
         rotateTo(a,b);rotateTo(b,a);s.facing=t
         if(a.reach6)a.reach6.k*=1-w
         if(b.reach6)b.reach6.k*=1-w
         if(b.bow36)b.bow36*=1-w
       }
     }
   }
   return job
 }
}
// Keep the cashier, the real card, the customer's actual shopping bag and the
// store's existing ownership change. Do not run over a food or cart checkout.
const timed=C.timed
C.timed=function(a,k,t,d,b){
 const r=timed.apply(this,arguments)
 if(b&&a.s?.counter&&!a.s.food&&!a.s.lane&&a.role==='guest'&&a.target&&a.target===b.target&&
    !a.hand7&&!a.sale7&&!a.cart7&&!a.kid6&&!A.drill&&d>1.1&&
    (k==='pay'||k==='bag'&&a.new6)&&a.f===b.f&&hypot(a.x-b.x,a.y-b.y)<1.57){
   open(k==='pay'?'card':'bag',a,b,t,d,{state:k,token:a.target})
 }
 return r
}

// In this frame, u is common to both people. An object changes carrier only
// during its overlapping grip interval. Distances are measured after IK.
const gold=0xe8b954,teal=0x145e59,cream=0xffefcf,wine=0x9d2941,black=0x29313d
function contact(s,u,key,p,q){
 if(api.sample)api.sample({kind:s.kind,key,u,p,q,error:dist(p,q),guest:s.a.id,staff:s.b.id,floor:s.a.f.key})
}
function demo(s,u,a,b,g,draw,t){
 const z=unit([a.a.rx-b.a.rx,0,a.a.ry-b.a.ry]),basis0=basis(z),[x]=basis0
 const receiver=s.mirror?0:1,giver=1-receiver,side=s.mirror?-1:1
 const root=[b.a.rx,g,b.a.ry],l=hypot(a.a.rx-b.a.rx,a.a.ry-b.a.ry)
 const at=(r,h,d)=>offset(root,basis0,side*r,h,d),w=span(u,.02,.20,.82,.995)
 if(t==null||s.facing!==t){a.face(mul(z,-1),w);b.face(z,w)}
 const nod=span(u,.005,.069,.082,.156),ans=span(u,.045,.103,.115,.18)
 const bow=span(u,.835,.899,.915,.985)
 const lean=span(u,.18,.35,.70,.85)
 const mid=l*.5+.095*(b.h-a.h),y=1.215*min(a.h,b.h)
 const show=span(u,.11,.24,.80,.96)
 b.lean(.14*nod+.22*bow+(s.kind==='shoe'?0:(s.kind==='measure'?.29:.22)*lean),.10*lean)
 if(s.loaded)a.lean(0,.11*ans+.10*bow+.25*lean)
 else a.lean(.092*ans+.09*bow+.095*lean,.16*lean)
 const ink=(k,p,q)=>contact(s,u,k,p,q)
 const {rod,box,tape}=draw
 draw.opacity(span(u,.151,.23,.80,.909))
 if(s.kind==='scent'){
   const pin=at(-.092,y,mid),back=at(-.168,1.00*b.h,.215),n=a.col(2)
   const nose=add(add(n,a.axes(2)[1],.050*a.h),a.axes(2)[2],.139*a.h)
   const lift=span(u,.488,.64,.725,.83)
   const axis=unit(mix(z,unit(add(Y,z,-.34)),lift))
   const origin=path(u,.15,back,.38,pin,.49,pin,.645,add(nose,axis,-.079),.721,add(nose,axis,-.079),.864,at(-.148,.99*a.h,l-.21))
   const tB=add(origin,axis,-.055),tA=add(origin,axis,.055)
   const give=b.hand(giver,u<.49?tB:add(pin,z,-.056),span(u,.085,.24,.474,.62),.124)
   const take=a.hand(receiver,u<.38?add(pin,z,.055):tA,span(u,.218,.38,.842,.964),.124)
   const alpha=step(u,.393,.464)
   const center=mix(add(give,axis,.055),add(take,axis,-.055),alpha)
   const edge=rotate(x,axis,-.74),F=[edge,cross(axis,edge),axis]
   box(center,F,.022,.0016,data.routines.scent.length,cream)
   box(add(center,edge,.009),F,.003,.0019,.151,teal)
   box(add(center,axis,-.009),F,.011,.002,.014,0xb57c35)
   for(const d of [-.069,-.060,.066])box(add(center,axis,d),F,.0225,.0022,.0035,d<0?teal:gold)
   if(u>=.232&&u<=.467)ink('시향지·직원',give,add(center,axis,-.055))
   if(u>=.39&&u<=.84)ink('시향지·손님',take,add(center,axis,.055))
   if(lift>.22)a.lean(0,-.14*lift)
 }else if(s.kind==='makeup'){
   const c=at(-.08,y-.018,mid+.039),roll=span(u,.61,.718,.784,.88)
   const pad=a.hand(receiver,add(c,Y,.07*roll),span(u,.12,.32,.79,.94),.090,add(mul(z,-1),Y,.06+.2*roll))
   const stroke=span(u,.317,.405,.617,.705)
   const axis=unit(add(add(z,Y,-.52),x,side*.25)),target=add(add(pad,Y,.022),x,.014*sin(u*69))
   const goal=add(target,axis,-.102),reach=path(u,.15,at(-.194,.98*b.h,.23),.37,add(goal,Y,.065),.41,goal,.61,goal,.72,add(goal,Y,.086),.862,at(-.18,1.04*b.h,.20))
   const grip=b.hand(giver,mix(reach,goal,stroke),span(u,.105,.24,.835,.941),.111)
   const end=add(grip,axis,.102)
   rod(add(grip,axis,-.041),add(grip,axis,.055),.0075,black,.0055)
   rod(add(grip,axis,.052),add(grip,axis,.081),.006,gold,.0085)
   rod(add(grip,axis,.081),end,.0085,0xc66069,.013)
   const palm=b.hand(receiver,at(.159,y-.131,.289),show,.093)
   rod(add(palm,Y,-.011),add(palm,Y,.008),.043,black,.043,14)
   rod(add(palm,Y,.008),add(palm,Y,.011),.037,0xc45465,.037,14)
   if(u>=.232&&u<.81){ink('붓 손잡이',grip,add(end,axis,-.102));ink('팔레트',palm,add(palm,Y,.008))}
   if(u>=.41&&u<.61)ink('붓끝·손등',end,target)
   if(u>.41){
     const len=.029*step(u,.41,.49)
     box(add(pad,Y,.020),basis0,len,.0017,.011,0xb64153)
   }
 }else if(s.kind==='measure'){
   // Lay the tape along the presented sleeve. Only the side facing the
   // assistant is used. Measure the forearm from cuff to elbow seam.
   const lift=span(u,.121,.29,.767,.918)
   a.hand(receiver,at(-.125,y-.055,mid-.043),lift,.107,unit(sub(mul(z,-1),mul(Y,.174))))
   const cuff=add(add(a.col(11+receiver*3),Y,.035*a.h),z,.006)
   const elbow=add(add(a.col(10+receiver*3),Y,.047*a.h),z,-.036*a.h)
   const sweep=span(u,.302,.532,.67,.823)
   const far=add(mix(cuff,elbow,sweep),x,side*(.051+.043*(1-sweep)))
   const end=b.hand(giver,add(cuff,x,-.019*side),span(u,.149,.311,.784,.903),.127)
   const reel=b.hand(receiver,far,span(u,.169,.311,.806,.931),.124)
   const v=sub(reel,end),len=length(v),dir=unit(v),across=unit(cross(Y,dir))
   const start=add(end,Y,.004)
   tape(start,add(reel,Y,.004),.016,.0028,0xffdf84)
   for(let j=1;j*.01<len-.013;j++){
     const p=add(add(start,dir,j*.01),Y,.0021)
     tape(p,add(p,across,j%5?.005:.009),.0015,.0016,0x503920)
   }
   rod(add(reel,Y,-.011),add(reel,Y,.015),.025,teal,.025,12)
   rod(add(reel,Y,.015),add(reel,Y,.017),.017,gold,.017,12)
   if(lift>.99&&u>.325&&u<.76){ink('줄자·고정',end,start);ink('줄자·감개',reel,add(start,v))}
   if(sweep>.99)ink('소맷단',end,add(cuff,x,-.019*side))

 }else if(s.kind==='jewel'){
   const point=at(.108,y-.074,mid-.13),exhibit=span(u,.388,.567,.708,.798)
   const hand=b.hand(1,point,span(u,.068,.211,.78,.937),.097)
   const seat=add(hand,Y,.049),lid=span(u,.272,.398,.792,.85)*1.89
   const fix=add(b.col(14),Y,.028)
   const center=path(u,.111,fix,.225,fix,.303,add(seat,z,-.039),.422,seat,.55,at(-.062,y+.083,mid-.023),.676,at(-.062,y+.083,mid-.023),.799,seat,.904,add(seat,x,-.123))
   const finger=b.hand(0,add(center,z,-.018),span(u,.053,.162,.82,.963),.128)
   const ring=mix(seat,add(finger,z,.018),exhibit)
   // Fine cotton inspection gloves, separate fingers and cuff on each wrist.
   draw.opacity(span(u,.061,.154,.867,.975))
   for(const [side,j] of [[0,11],[1,14]]){
     const [sideAxis,d,normal]=b.axes(j),p=b.col(j),h=b.h
     const extent=step(u,side?.082:.046,side?.201:.158)
     const pt=(l,r=0,n=0)=>add(add(add(p,d,l*h),sideAxis,r*h),normal,n*h)
     const dir=side?-1:1
     rod(pt(-.018),pt(.014),.033*h,0xdce8e8,.031*h)
     rod(pt(.005),pt(.069*extent,.011*dir),.029*h,0xfffbef,.041*h,10)
     for(let i=0;i<4;i++){
       const n=(i-1.5)*.0185
       const base=pt(.052*extent,.010*dir,n),bend=pt((.095-.004*abs(i-1))*extent,.019*dir,n)
       const end=pt((.129-.007*abs(i-1))*extent,.044*dir,n*.70)
       rod(base,bend,.014*h,0xfffbef,.0125*h,7)
       rod(bend,end,.0126*h,0xfaf8f1,.010*h,7)
     }
     rod(pt(.024*extent,.023*dir,.012),pt(.079*extent,.036*dir,.021),.017*h,0xf2f5f0,.013*h)
   }
   draw.opacity(span(u,.233,.311,.828,.944))
   box(add(hand,Y,.021),basis0,.108,.042,.088,0x122e3a)
   box(add(hand,Y,.041),basis0,.111,.005,.091,gold)
   box(add(hand,Y,.044),basis0,.099,.004,.079,0x293641)
   const hinge=add(add(hand,z,.044),Y,.044),rz=rotate(z,x,lid)
   box(add(hinge,rz,-.044),[x,rotate(Y,x,lid),rz],.109,.013,.088,0x194753)
   let prev=add(ring,x,.013)
   for(let j=1;j<=12;j++){
     const q=add(add(ring,x,.013*cos(j*PI/6)),Y,.013*sin(j*PI/6))
     rod(prev,q,.0028,gold,.0028,5);prev=q
   }
   const gem=add(ring,Y,.014)
   rod(gem,add(gem,Y,.01),.003,0x56e1d1,.009,6)
   rod(add(gem,Y,.01),add(gem,Y,.014),.009,0xabfff6,.005,6)
   a.hand(s.other?1:0,at(s.other?-.164:.164,y-.04,mid+.101),exhibit,.118)
   if(u>.312&&u<.817)ink('보석함',hand,add(seat,Y,-.049))
   if(exhibit>.99)ink('반지·장갑',finger,add(ring,z,-.018))
 }else if(s.kind==='shoe'){
   const kneel=span(u,.096,.377,.71,.951)
   const extra=max(0,l-1.05),short=clamp((.984-b.h)/.074)
   b.crouch(kneel,.035*short+.16*extra)
   a.lean(s.loaded?0:.13*kneel,s.loaded?.34*kneel:.21*kneel)
   const rise=span(u,.216,.409,.661,.803),fit=span(u,.376,.495,.612,.728)
   const j=6,foot=a.col(j+2),extension=clamp(.356+(l-1.05)*.84+.018*short,.284,.553)
   const raised=.169+.024*short+.47*extra
   const support=a.chain(j,add(add(foot,z,-extension*rise),Y,raised*rise),add(mul(z,-1),x,-.59))
   a.turn(j+2,support,x,-.116*rise)
   const ankle=add(support,Y,.042),toe=add(add(ankle,z,-.149),Y,.001)
   const heel=add(ankle,z,.038)
   const hold=span(u,.19,.408,.675,.851)
   const toePin=add(add(toe,x,-.029),Y,.009),back=add(add(heel,x,.038),Y,.006)
   const p=b.hand(0,toePin,hold,.127)
   const slide=add(add(back,x,.032*(1-fit)),Y,.085*(1-fit))
   const r=b.hand(1,slide,hold,.131)
   // Shoe horn slides along the outside of the existing shoe, keeping the selected footwear.
   const base=add(r,Y,-.042),handle=add(r,Y,.079)
   draw.opacity(span(u,.219,.357,.699,.843))
   tape(base,handle,.023,.005,0xe8bb70,z)
   rod(add(handle,Y,-.028),handle,.0085,0x71352a,.009)
   const pull=span(u,.371,.486,.64,.751)
   const edge=add(toe,Y,.037),eye=add(ankle,Y,.043)
   for(const sign of [-1,1]){
     const v=add(mix(edge,eye,.66),x,sign*.023)
     rod(v,add(v,x,sign*.018*pull),.002,cream,.002,5)
   }
   if(fit>.99){ink('신발·앞코',p,toePin);ink('신발·뒤축',r,back);ink('구둣주걱',r,add(base,Y,.042))}
 }
 draw.opacity(1)
}

function sale(s,u,a,b,g,D,t){
 const n=unit([a.a.rx-b.a.rx,0,a.a.ry-b.a.ry]),F=basis(n),[x]=F
 const [cx,cz,h]=s.token,top=g+(s.a.s?.top||.95)
 const p=[cx,g+h,cz],at=(r,y,d)=>offset(p,F,r,y-g-h,d)
 const {rod,box,tape}=D,ink=(k,p,q)=>contact(s,u,k,p,q)
 const free=(a,m)=>!a.carry6?.some(q=>!q.off&&q.side===(m?1:-1)&&['hand','cup','forearm','umbrella'].includes(q.how))
 const main=a=>a.xs6?(a.xs6>0?1:0):a.pose===20?0:1
 if(s.kind==='bag'){
   const handed=s.a.last8?.t===t?s.a.last8:s.b.last8?.t===t?s.b.last8:null
   if(!handed)return
   const c=handed.P,alpha=span(u,.085,.34,.614,.865)
   const both=span(u,.291,.422,.55,.649)
   const grip=span(u,.003,.12,.56,.765)
   const forward=span(u,.055,.36,.594,.89)
   const y=handed.yaw,across=[cos(y),0,-sin(y)],upright=[sin(y),0,cos(y)]
   const r=dot(across,x)>=0?1:-1
   const welcome=span(u,.688,.822,.875,.994),reply=span(u,.743,.865,.913,1)
   b.lean(.28*welcome+.056*forward,.123*welcome)
   a.lean(.105*reply+.072*forward,.087*reply)
   // Both sets of fingers touch separate loops on the same bag, even across the handover.
   D.opacity(span(u,.005,.135,.758,.954))
   for(let side=0;side<2;side++){
     const sign=side?1:-1
     const end=add(add(c,across,r*sign*.050),upright,-r*.022)
     const other=add(add(c,across,r*sign*.031),upright,r*.022)
     const grasp=b.hand(side,end,grip,.126)
     const take=free(a.a,1-side)?a.hand(1-side,other,span(u,.118,.401,.675,.928),.128):null
     for(const q of [end,other]){
       const anchor=add(c,upright,q===end?-r*.022:r*.022)
       rod(add(anchor,Y,-.004),q,.0033,0x553924,.0033,5)
       rod(q,add(add(q,across,sign*r*.016),Y,-.066),.0033,0x553924,.0033,5)
     }
     if(both>.996&&alpha>.996){
       ink('쇼핑백·직원'+side,grasp,end)
       if(take)ink('쇼핑백·손님'+(1-side),take,other)
     }
   }
   D.opacity(1)
   return
 }
 const m=main(a.a),k=main(b.a),loose=1-m
 // Do the wrapping on the staff's side, next to the purchased item.
 if(u<.391){
   const v=clamp(u/.391),fold=step(v,.13,.46),knot=step(v,.48,.79)
   const reach=hypot(b.a.rx-cx,b.a.ry-cz)
   const c=at(.025,top+.047,-.134-.64*max(0,reach-.661)),[w,h,d]=data.routines.wrap.size
   const lid=add(c,Y,.043+.053*(1-fold))
   const pack=span(v,.005,.219,.811,1)
   D.opacity(span(v,0,.133,.849,1))
   box(c,F,w,h,d,0x257067);box(lid,F,w+.008,.018,d+.007,teal)
   const center=add(lid,Y,.012)
   const draw=step(v,.35,.57),ribbon=0xf5cd82
   if(draw>0){
     box(center,F,.018,.002,.121*draw,ribbon)
     box(add(center,Y,.001),F,.179*draw,.003,.013,ribbon)
     for(const y of [-1,1])box(add(c,n,y*.057),F,.018,.084*draw,.003,ribbon)
   }
   b.lean(-.093*pack,.217*pack);a.lean(0,.128*pack)
   for(const side of [0,1]){
     const dir=side?1:-1
     const edge=add(lid,x,dir*.085)
     const pinch=add(add(center,x,dir*(.019+.024*knot)),Y,.009)
     const target=mix(edge,pinch,step(v,.37,.61))
     const q=b.hand(side,target,pack,.124)
     if(v>.26&&v<.37)ink('포장·뚜껑',q,edge)
     if(knot>0){
       let prev=add(center,Y,.004)
       for(let j=1;j<=10;j++){
         const phi=j*PI/5,p=offset(center,F,dir*.023*knot*(1-cos(phi)),.004+.012*knot*(1-cos(phi)),.012*knot*sin(phi))
         tape(prev,p,.008,.002,ribbon,Y);prev=p
       }
       const tail=offset(center,F,dir*.059*knot,.005,.04*knot)
       tape(add(center,Y,.004),tail,.011,.002,ribbon)
       if(v>.65&&v<.8)ink('포장·리본',q,pinch)
     }
   }
 }
 // Keep the single engine-issued card. Matrix 18 is the physical card, not
 // the actor's target. The cashier and visitor grasp opposite short edges.
 const own=u<.5||hypot(a.a.rx-cx,a.a.ry-cz)>.681?a:b
 if(u>=.347&&u<.658){
   const mid=own.col(18),weight=span(u,.347,.416,.58,.658)
   const cardAxis=own.axes(18),z=cardAxis[2],sign=dot(z,n)>0?1:-1
   const g0=add(mid,z,.034*sign),g1=add(mid,z,-.034*sign)
   const left=a.hand(m,g0,weight,.131),right=b.hand(k,g1,weight,.131)
   if(weight>.999){ink('카드·손님',left,g0);ink('카드·직원',right,g1)}
 }
 // The slip passes from one hand to the other, on the free side of the card.
 if(u>=.606&&free(s.a,loose)){
   const v=(u-.606)/.394,side=loose?0:1
   const sign=side?1:-1,dx=sign*.103
   const height=max(top+.145,g+1.127)
   const start=at(dx,height-.064,-.233),middle=at(dx,height,0),finish=at(dx,height-.037,.231)
   const center=path(v,0,start,.188,start,.435,middle,.60,middle,.88,finish)
   // The original card pose is retracting. Only lean into the remaining
   // gap, so a short cashier and a tall visitor meet on the very same slip.
   const share=span(v,.146,.417,.61,.88)
   function present(q,arm,at){
     if(!share)return
     const j=9+3*arm,base=q.col(1),shoulder=q.col(j),elbow=q.col(j+1)
     const range=dist(shoulder,elbow)+dist(elbow,q.col(j+2))+.076*q.h
     if(dist(shoulder,at)<=range)return
     const ray=sub(shoulder,base)
     let low=0,high=.635
     for(let r=0;r<7;r++){
       const angle=(low+high)/2
       if(dist(add(base,rotate(ray,q.right,angle)),at)>range)low=angle
       else high=angle
     }
     q.lean(high*share,-.35*high*share)
   }
   present(a,loose,add(middle,n,.051));present(b,side,add(middle,n,-.051))
   const take=a.hand(loose,add(v<.435?middle:center,n,.051),span(v,.118,.43,.849,1),.130)
   const give=b.hand(side,add(v>.6?middle:center,n,-.051),span(v,0,.21,.60,.925),.130)
   const change=step(v,.465,.57),line=mix(add(give,n,.051),add(take,n,-.051),change)
   const [w,h,d]=data.routines.receipt.size
   D.opacity(span(v,.062,.244,.841,.99))
   box(line,F,w,h,d,0xfff8e9)
   for(let j=-4;j<=4;j++){
     const tag=offset(line,F,0,.0009,.012*j)
     box(tag,F,j%3?.048:.031,.0007,j===-4?.007:.002,0x41413e)
   }
   if(v>.25&&v<.569)ink('영수증·직원',give,add(line,n,-.051))
   if(v>.467&&v<.83)ink('영수증·손님',take,add(line,n,.051))
   D.opacity(1)
 }
}

// This callback runs after the real props have published their matrices,
// before the renderer uploads the bone texture. Never store a batch or scene on a visitor.
// A shop-floor seller can hand over the same purchase away from the desk.
// Let its paired clip keep the bag. Bow only in the recovery after transfer.
function farewell(q,list,i,M,stride,t){
 if(q.role!=='guest'||q.after6!=='giveBag'||q.state!=='act'||q.goal||!q.host6)return
 const seller=q.host6.agent
 if(!seller||seller.state!=='act'||seller.after6!=='giveBag'||seller.goal||q.f!==seller.f)return
 const left=min(seller.due,q.due)-t
 if(!(left>0&&left<1.12)||q.last8?.t===t||seller.last8?.t===t)return
 const j=list.indexOf(seller)
 if(j<0)return
 const since=max(q.last8?.t??-Infinity,seller.last8?.t??-Infinity)
 const length=min(1.12,min(seller.due,q.due)-since)
 if(length<.26||left>length)return
 const u=1-left/length,offer=span(u,.01,.34,.54,.92),answer=span(u,.19,.5,.63,.996)
 actor(seller,M,j,stride).lean(.23*offer,.111*offer)
 // The guest is holding an actual purchase. Keep both arms on the original bag.
 actor(q,M,i,stride).lean(0,.16*answer)
}
function paint(T,scene,list,M,t,g,stride){
 let d=buffers.get(scene)
 if(d)d.start()
 if(M&&!A.drill&&!G.Audit38B.evacuating?.()){
   for(let i=0;i<list.length;i++){
     const guest=list[i],s=pairs.get(guest)
     if(guest.after6==='giveBag'){farewell(guest,list,i,M,stride,t);continue}
     if(!s||s.a!==guest||!valid(s,t))continue
     const j=list.indexOf(s.b)
     if(j<0)continue
     if(!d){
       d=surface(T,scene);buffers.set(scene,d);d.start()
       api.stats.bytes+=d.bytes
     }
     const u=(t-s.t)/s.seconds,a=actor(guest,M,i,stride),b=actor(s.b,M,j,stride)
     if(s.visit)demo(s,u,a,b,g,d,t)
     else sale(s,u,a,b,g,d,t)
     guest.raise48=s.b.raise48=t // 이 장에 정말 물건을 들고 보여 주는 두 사람(몸 검사가 봄)
     api.draw?.(s,u,a,b)
   }
 }
 if(d){d.end();if(d.full)api.stats.capacity++}
}
const detail=A.detail,dispose=A.dispose36
A.detail=function(T,scene,list,M,t,g,stride){
 detail.apply(this,arguments)
 paint(T,scene,list,M,t,g,stride)
}
A.dispose36=function(scene){
 const d=buffers.get(scene)
 if(d){d.dispose();buffers.delete(scene);api.stats.bytes-=d.bytes}
 return dispose.apply(this,arguments)
}
})(globalThis)
