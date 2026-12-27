// AN'S R19.11 vertical circulation. Metres, +X east, +Z south.
// Local Y is measured from the selected floor. Inputs are outer wall axes.
// The same link is computed at both storeys; cutting the upper slab is explicit.
;(()=>{'use strict'
const LEVELS=['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>(i+1)+'F'),'RF']
const HEIGHTS=[-23.9,-19.4,-15.5,-11,-5,0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5,79.7]
const {abs,min,max,PI,atan,ceil,round}=Math
const r4=q=>round(q*10000)/10000
function plan({level,id,box,north=false,below=true,above=true,entry=0,reverse=false,transfer=false,fromFloor=false}){
 const i=LEVELS.indexOf(level)
 if(i<0)throw Error('stair storey '+level)
 const sk=(id==='S'||id==='S서'||id==='S동'||id==='SE'),ab=id==='A'||id==='B'
 // Align the axes at the common portion of two adjacent plans. The B1
 // boundaries include narrower lobbies, not a second stair shaft.
 if(level==='B1'){
  if(ab)box=[box[0],-57.8,box[2],-49.8]
  if(sk)box=[box[0],20.6,box[2],26.4]
  if(/^W[12]$/.test(id))box=[264.05,box[1],268,box[3]]
  if(/^E[12]$/.test(id))box=[332,box[1],335.95,box[3]]
 }
 const [l,b,r,t]=box,W=r-l,D=t-b,X=(l+r)*.5,Z=(t+b)*.5
 const horizontal=W>D,L=max(W,D),B=min(W,D)
 const back=horizontal?/SW|서남|남서|^S$/.test(id):!north
 const sign=back?-1:1
 const point=(p,q=0)=>horizontal?[X+sign*(p-L*.5),Z+q]:[X+q,Z+sign*(p-L*.5)]
 const rect=(p,q,u,v)=>{
  const [x,z]=point(p,q),[y,h]=point(u,v)
  return [min(x,y),min(z,h),max(x,y),max(z,h)]
 }
 const width=(B-.36)/2,center=width*.5+.045
 const small=L<6.2,outer=horizontal,hand=1.065,clear=width-.13
 const launch=reverse||(!horizontal&&north&&X<300)||horizontal&&id==='S'?-1:1
 const heights=HEIGHTS
 function link(n){
  const rise=r4(heights[n+1]-heights[n])
  // The park door on the 1F return needs a clear end of 2.12 m.
  const b1=n===3||n===4, scoped=n<=21
  let landingRiser=sk&&n===3
  let first=b1&&ab?3.44:b1&&sk?2.4:transfer&&n===5?2.00:entry||(small&&[4,5].includes(n)?2.14:outer?1.86:small?1.62:1.93)
  let last=transfer&&n===5?1.46:small?1.32:1.42
  let run=r4(L-last-first)
  let flights=rise>6.00001||ceil((rise-.00001)/.36)*.26>run+.000001?4:2
  let steps=n===LEVELS.length-2?11:ceil((rise-.00001)/(.18*flights))
  if(scoped){
   // On the six renewed cuts, use every available millimetre between
   // the clear door apron and the full-width reversing landing.
   // The far landing is increased only by what cannot fit one tread.
   first=b1&&ab?3.44:b1&&sk?2.21:small&&n===5?2.14:entry||1.52
   const avail=r4(L-first-1.315)
   flights=rise<=6&&avail>=.28*(ceil((rise-.00001)/.36)-1)-.00001?2:4
   const least=ceil((rise-.00001)/(.18*flights))
   landingRiser=avail+.00001<.28*least
   const riser=landingRiser?1:0
   steps=max(least,Math.floor((avail+.00001)/.28)+riser)
   run=r4(min(avail,.30*(steps-riser)))
   last=r4(L-first-run)
  }
  const dy=rise/(flights*steps),going=run/(steps-(landingRiser?1:0)),degree=atan(dy/going)*180/PI
  const from=heights[n]-heights[i],to=heights[n+1]-heights[i]
  return {fromLevel:LEVELS[n],toLevel:LEVELS[n+1],rise,from,to,first,last,run,landingRiser,flights,steps,dy,going,degree,mid:rise/flights,landing:r4(last-.105),
   clear:r4(clear),start:point(first,launch*center),finish:transfer&&n===5?[292.56,25.6175]:point(first-(LEVELS[n+1]==="RF"?1.3:0),-launch*center),
   pass:dy<=.180001&&going>=.259999&&degree<=35.0001&&rise/flights<=3.00001&&clear>=1.19999&&last-.105>=1.19999}
 }
 const up=i<LEVELS.length-1&&above?link(i):null, down=i>0&&below?link(i-1):null
 const B2=width+.045,holes=[]
 if(down&&transfer&&level==='2F')holes.push([287.885,22.60,289.605,24.94],[287.885,24.94,292.56,26.295])
 else if(down&&level==="RF")holes.push(rect(down.first-1.30,-B2,L-1.405,B2))
 else if(down)holes.push(rect(down.first,-B2,L-.105,B2))
 const yaw=horizontal?(back?-PI/2:PI/2):(north?PI:0)
 return {level,id,box,north,horizontal,transfer,fromFloor,point,rect,L,B,Y:heights[i],up,down,width,clear:r4(clear),center,hand,launch,holes,yaw,pass:(!up||up.pass)&&(!down||down.pass)}
}
function draw(P,S){
 const {label,overhead}=S
 const lower=LEVELS.indexOf(P.level)<=5
 const cut=lower?(P.level==='B1'||P.level==='1F'?3.60:3.36):Infinity
 // Clip each run at the section plane while preserving basement returns through the well.
 function box(x,z,y,w,d,h,c){
  if(y<cut&&h>0)S.box(x,z,y,w,d,min(h,cut-y),c)
 }
 function rod(x,z,y,u,v,h,r,c){
  const lim=cut-r
  if(y>=lim&&h>=lim)return
  if(y>lim){const f=(lim-h)/(y-h);x=u+(x-u)*f;z=v+(z-v)*f;y=lim}
  if(h>lim){const f=(lim-y)/(h-y);u=x+(u-x)*f;v=z+(v-z)*f;h=lim}
  S.rod(x,z,y,u,v,h,r,c)
 }
 const {level,id,point,rect,L,B,Y,up,down,width,center,hand,launch,holes,yaw}=P
 const stone='#DCD3C4',edge='#826440',metal='#584D42',top='#A28357',side='#B3A99A'
 const half=width+.045
 const tile=(a,b,c,d,y,h,m)=>{
  const [x,z,u,v]=rect(a,b,c,d)
  if(h>.0001&&u>x+.0001&&v>z+.0001)box((x+u)*.5,(z+v)*.5,y,u-x,v-z,h,m)
 }
 // The joints are indexed before the floor cut. The upper part of a run
 // therefore shares the actual landing and has no artificial end in mid-air.
 const nodes20=new Map()
 let finishing20=false,layer20=false
 const rail=(p,q,h,r,s,k,radius,mat)=>{
  if(!finishing20&&(mat===top||radius===.015||radius===.016)){
   function end(a,b,y,u,v){
    const key=[a,b,y,radius].map(r4).join(',')
    const g=nodes20.get(key)
    if(g)g.degree++
    else nodes20.set(key,{a,b,y,u,v,radius,mat,degree:1,layer:layer20})
   }
   end(p,q,h,r,s);end(r,s,k,p,q)
  }
  const [x,z]=point(p,q),[u,v]=point(r,s)
  rod(x,z,h,u,v,k,radius,mat)
 }
 const metrics={steps:0,nosings:0,rails:0,landings:0,labels:0,connections:0,returns:0,knuckles:0,openEnds:0}
 function guard(a,q,y,b,v,h,extra=false){
  if(abs(a-b)+abs(q-v)<.035)return
  const n=max(1,ceil(max(abs(b-a),abs(v-q))/1.13))
  rail(a,q,y+hand,b,v,h+hand,.025,top)
  rail(a,q,y+.52,b,v,h+.52,.015,metal)
  if(extra)rail(a,q,y+.17,b,v,h+.17,.016,metal)
  for(let j=0;j<=n;j++){
   const p=a+(b-a)*j/n,r=q+(v-q)*j/n,z=y+(h-y)*j/n
   rail(p,r,z-.022,p,r,z+hand,.019,metal)
  }
  metrics.rails++
 }
 const members20=[[hand,.025,top],[.52,.015,metal],[.17,.016,metal]]
 function flight(q,n){
  const {steps,flights,dy,going,from,run}=q
  const offset=q.toLevel==="RF"&&n>=2?1.30:0,first=q.first-offset
  if(P.transfer&&q.fromLevel==='1F'&&n===3){
   if(lower&&from+4.5>=cut)return
   // The 2F south landing points east. The final leg turns above the
   // enclosed park passage, with 4.3 m of headroom below the soffit.
   const low=from+4.50,d=2.92/steps
   for(let j=0;j<steps;j++){
    const x=289.64+(j+.5)*d,y=low+(j+1)*dy
    box(x,25.6175,y-dy-.075,d,1.355,dy+.075,stone)
    box(x-d/2+.036,25.6175,y+.001,.028,1.23,.004,edge)
    metrics.steps++;metrics.nosings++
   }
   for(const zz of [24.98,26.255]){
    guard(zz-20.6,-.01,low+dy,zz-20.6,2.91-d,from+6,true)
    rail(zz-20.6,2.91,from+5.96,zz-20.6,2.91,from+6+hand,.019,metal)
    for(const [z,r,c]of members20)rail(zz-20.6,2.91-d,from+6+z,zz-20.6,2.91,from+6+z,r,c)
   }
   return
  }
  const direction=n%2?-1:1,axis=direction*launch*center
  const a=first+(direction<0?run:0),b=first+(direction>0?run:0),bottom=from+n*dy*steps,tip=bottom+dy*steps
  for(let j=0;j<steps;j++){
   const x=a+direction*j*going,y=bottom+(j+1)*dy
   if(q.landingRiser&&j===steps-1){
    // On the tight B2 south cores the ninth riser is the edge of the landing.
    // Its tread is the landing; the nosing sits on that continuous surface.
    tile(x,axis-width/2,x+direction*.035,axis+width/2,y-dy-.045,dy+.045-(n===flights-1?.14:.145),stone)
   }else tile(x,axis-width/2,x+direction*going,axis+width/2,y-dy-.075,dy+.075,stone)
   tile(x+direction*.022,axis-width/2+.055,x+direction*.049,axis+width/2-.055,y+.001,.004,edge)
   metrics.steps++;metrics.nosings++
  }
  // The aluminium tube follows the line through the upper step noses.
  for(const s of (lower?[-Math.sign(axis)]:[-1,1]))guard(a,axis+s*(width/2-.04),bottom+dy,b-direction*(q.landingRiser?0:going),axis+s*(width/2-.04),tip,true)
  const turn=n<flights-1&&!(P.transfer&&q.fromLevel==='1F'&&n===2)
  for(const s of (lower?[-Math.sign(axis)]:[-1,1])){
   const side=axis+s*(width/2-.04)
   if(!q.landingRiser)rail(b,side,tip-.018,b,side,tip+hand,.019,metal)
   if(turn&&abs(side)<.11)rail(b,-side,tip-.018,b,-side,tip+dy+hand,.019,metal)
   for(const [z,r,c]of members20){
    if(!q.landingRiser)rail(b-direction*going,side,tip+z,b,side,tip+z,r,c)
    if(!turn)continue
    if(abs(side)<.11){
     // A rising half turn stays wholly inside the central gap.
     let last=[b,side,tip+z]
     for(let j=1;j<=7;j++){
      const t=j/7,p=[b+direction*Math.sin(t*PI)*abs(side),side*Math.cos(t*PI),tip+z+dy*t]
      rail(...last,...p,r,c);last=p
     }
     metrics.knuckles++
    }else if(z>.18){
     // Tie the outside rail to the first new riser on the return.
     rail(b,-side,tip+z,b,-side,tip+z+dy,r,c)
    }
   }
  }
  if(n===flights-1)return
  const outside=direction>0?L-.105-offset:(q.fromLevel==="B1"||q.toLevel==="B1")&&["A","B"].includes(id)?1.905:(q.fromLevel==="B1"||q.toLevel==="B1")&&L<6.2?.905:.105
  if(P.transfer&&q.fromLevel==='1F'&&n===2){
   tile(b,-half,outside,-.01,tip-.145,.145,stone)
   if(!lower)guard(b,-half+.04,tip,outside,-half+.04,tip)
   if(!lower)guard(outside,-half+.04,tip,outside,-.01,tip)
   metrics.landings++
   return
  }
  tile(b,-half,outside,half,tip-.145,.145,stone)
  metrics.landings++
  // Full-width returns, no post, rail or kerb across the change of direction.
  if(!lower)for(const s of [-1,1])guard(b,s*(half-.04),tip,outside,s*(half-.04),tip)
  if(!lower)guard(outside,-half+.04,tip,outside,half-.04,tip)
 }
 if(down){
  // Enclose the lower well so it cannot show through to a courtyard or road.
  const start=down.from
  const lowerOffset=down.fromLevel==="B1"?(["A","B"].includes(id)?1.8:L<6.2?.8:0):0
  tile(.105+lowerOffset,-half,L-.105,half,start-.155,.155,stone)
  for(const d of (P.transfer&&down.fromLevel==='1F'?[-1]:[-1,1]))tile(.10+lowerOffset,d*(half+.004),L-.10,d*(half+.034),start,-start-.002,side)
  for(const d of [.105+lowerOffset,L-.105])tile(d-.02,-half,d+.02,half,start,-start-.005,side)
  for(let j=0;j<down.flights;j++)flight(down,j)
  // Vertical reveal of the floor slab. The flight above the opening is open
  // underneath, so it cannot seal the downward stairs with a proxy block.
  const rfOffset=level==="RF"?1.3:0,openingStart=down.first-rfOffset,openingEnd=L-.105-rfOffset
  // 층 바닥판이 계단 구멍 끝까지 덮는다. 받침 윗면을 4 mm 낮춰 같은 높이에 면 두 장이 겹치지 않게 한다.
  tile(openingStart-.135,-half,openingStart,half,-.14,.136,stone)
  if(up&&up.first>down.first)tile(down.first,launch*.045,up.first,launch*half,-.14,.14,stone)
  if(!up&&!P.fromFloor){
   tile(openingStart,launch*.045,openingEnd,launch*half,-.14,.14,stone)
   guard(openingStart,launch*.063,0,openingEnd,launch*.063,0,true)
   guard(openingEnd,-launch*(half-.04),0,openingEnd,launch*.063,0,true)
  }
 }
 if(up){
  if(up.flights>1&&overhead)overhead(()=>{layer20=true;for(let n=1;n<up.flights&&up.from+n*up.mid<cut;n++)flight(up,n);layer20=false})
  flight(up,0)

 }
 finishing20=true
 function finish20(upper){
  for(const m of nodes20.values()){
   if(m.layer!==upper||m.y>=cut-m.radius)continue
   if(m.degree!==1){metrics.connections++;continue}
   const {a,b,y,u,v,radius:r,mat:c}=m,L=Math.hypot(a-u,b-v)
   const dx=L>.0001?(a-u)/L:0,dz=L>.0001?(b-v)/L:0
   // Return back to the post. Solid end fittings on both metal rails
   // and the wood cover share the same centreline, including open wells.
   const R=r>.02?.069:r===.015?.049:.037
   let last=[a,b,y]
   for(let i=1;i<=5;i++){
    const t=PI*i/5,pt=[a+dx*R*Math.sin(t),b+dz*R*Math.sin(t),y-R*(1-Math.cos(t))]
    rail(...last,...pt,r,c);last=pt
   }
   rail(a,b,y-2*R-.027,a,b,y+.004,r*1.08,metal)
   if(Math.abs(y-2*R-last[2])>1e-5||Math.hypot(last[0]-a,last[1]-b)>1e-5)metrics.openEnds++
   metrics.returns++
  }
 }
 finish20(false)
 if(overhead)overhead(()=>finish20(true))
 if(typeof window!=='undefined'){
  const log=window.railQA20??={}
  ;(log[level]??={})[id]=metrics
 }
 if(label){
  for(const q of [up,down])if(q){
   if(P.transfer&&level==="2F"&&q===down){label(293.18,25.62,.031,"↑ "+q.fromLevel+" 하행",-Math.PI/2);metrics.labels++;continue}
   const [x,z]=point(min(up?.first??Infinity,down?.first??Infinity)-.57,(q===up?1:-1)*center*launch)
   label(x,z,.031,(q===up?'↑ '+q.toLevel:'↑ '+q.fromLevel+' 하행'),yaw);metrics.labels++
  }
 }
 return metrics
}
function retail(level,cores){
 const f=parseInt(level,10),parts=[]
 for(const [k,id,n,points] of cores){
  if(k!=='stair')continue
  const xx=points.map(p=>260+p[0]),zz=points.map(p=>18-p[1])
  const box=[min(...xx),min(...zz),max(...xx),max(...zz)].map(r4)
  const make=(opts)=>plan({id,level,box,...opts})
  const top=({S:7,SE:7,E1:10,W1:10,E2:14,W2:14})[id]||18
  // 15F keeps the retired core numbers for reference only.
  if(f>top&&(id==='E2'||id==='W2'))continue
  parts.push(make({north:id==='S'||id==='SE',entry:0,above:f<top}))
 }
 return parts
}
// Roof slab wells share the same millimetre coordinates as the lower top flights.
function roofPlan(id){
 const x=id==='A'?281.2:318.8
 return plan({level:'RF',id,box:[x-2,-57.8,x+2,-49.8],above:false,entry:0})
}
function openRF(R){
 const wells=['A','B'].map(id=>roofPlan(id).holes[0].map((v,i)=>v-(i%2?18:260)))
 const p=[],n=[],u=[]
 function side(poly,i,d,s){
  const out=[]
  for(let j=0;j<poly.length;j++){
   const a=poly[j],b=poly[(j+1)%poly.length]
   const da=s*(a[i]-d),db=s*(b[i]-d)
   if(da>=0)out.push(a)
   if(da*db<0)out.push(a.map((x,k)=>x+(b[k]-x)*da/(da-db)))
  }
  return out
 }
 function cut(poly,idx){
  if(poly.length<3)return
  const well=wells[idx]
  if(well&&poly.some(v=>v[1]>75)){
   let next=poly
   if(!poly.every(v=>v[0]<=well[0])&&!poly.every(v=>v[0]>=well[2])&&!poly.every(v=>v[2]<=well[1])&&!poly.every(v=>v[2]>=well[3])){
    for(let k=0;k<4;k++){
     const i=k%2?2:0,s=k<2?1:-1
     cut(side(next,i,well[k],-s),idx+1)
     next=side(next,i,well[k],s)
     if(next.length<3)break
    }
   }else cut(poly,idx+1)
   return
  }
  for(let k=2;k<poly.length;k++)for(const v of [poly[0],poly[k-1],poly[k]]){
   p.push(v[0],v[1],v[2]);n.push(v[3],v[4],v[5]);u.push(v[6],v[7])
  }
 }
 for(let j=0;j<R.p.length;j+=9){
  const tri=[]
  for(let f=j;f<j+9;f+=3)tri.push([R.p[f],R.p[f+1],R.p[f+2],R.n[f],R.n[f+1],R.n[f+2],R.u[f*2/3],R.u[f*2/3+1]])
  cut(tri,0)
 }
 R.p=p;R.n=n;R.u=u
}
window.Stair1910={plan,draw,retail,roofPlan,openRF,levels:LEVELS,heights:HEIGHTS}
})()
