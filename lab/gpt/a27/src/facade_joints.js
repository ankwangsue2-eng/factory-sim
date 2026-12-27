// 17F, courtyard side only. Clip the old curved parapet against the surveyed
// flat inside wall. The north facade, outer glass and roof hardware are separate
// accumulators and never go through this operation.
function courtRim17(G){
 const {west:x0,east:x1,privateX:xp,south,base,low,high}=window.ANS17;
 const z=-south,fh=LV[17]-base,lo=base+low,hi=base+high,t=LV[17];
 const glass=Acc(),mask=[];
 let trimmed=0,flat=0;
 function trimInterior(old){
 const rim=Acc();
 const point=i=>[old.p[i],old.p[i+1],old.p[i+2],old.n[i],old.n[i+1],old.n[i+2],old.u[2*i/3],old.u[2*i/3+1]];
 const eps=1e-7;
 function plane(points,axis,limit,above){
   const outside=[],inside=[];
   if(!points.length)return [outside,inside];
   let a=points[points.length-1];
   for(const b of points){
     const l=a[axis]-limit,r=b[axis]-limit;
     if(l*r<0){
       const q=l/(l-r),v=a.map((x,k)=>x+q*(b[k]-x));
       v[axis]=limit;outside.push(v);inside.push(v)
     }
     if(above?r<=0:r>=0)outside.push(b);
     if(above?r>=0:r<=0)inside.push(b);
     a=b
   }
   return [outside,inside]
 }
 function put(list,seal=false){
   for(let j=2;j<list.length;j++){
     const a=list[0],b=list[j-1],c=list[j];
     // Dropping the removed upward faces onto the sill makes the reveal
     // follow the original curved roof on both sides, even at the thin tips.
     if(seal){
       const area=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
       if(area<1e-9)continue;
       flat++;
     }
     for(const v of seal==='soffit'?[a,c,b]:[a,b,c]){
       if(seal){rim.p.push(v[0],seal==='soffit'?t:base,v[2]);rim.n.push(0,seal==='soffit'?-1:1,0);rim.u.push(v[0]/20,RV(.48))}
       else{rim.p.push(v[0],v[1],v[2]);rim.n.push(v[3],v[4],v[5]);rim.u.push(v[6],v[7])}
     }
   }
 }
 for(let i=0;i<old.p.length;i+=9){
   const tri=[point(i),point(i+3),point(i+6)];
   if(tri.every(v=>v[1]<=base+eps)||tri.every(v=>v[2]<=z+eps)||
      tri.every(v=>v[0]<=x0+eps)||tri.every(v=>v[0]>=x1-eps)){put(tri);continue}
   let keep=tri;
   for(const [axis,limit,above] of [[1,base,true],[2,z,true],[0,x0,true],[0,x1,false]]){
     if(keep.every(v=>above?v[axis]>=limit:v[axis]<=limit))continue;
     const [out,inside]=plane(keep,axis,limit,above);
     put(out);keep=inside;
     if(keep.length<3)break
   }
   if(keep.length>=3){
     const [below,above]=plane(keep,1,t,true);
     if(above.length>=3)put(above);
     if(below.length>=3)trimmed++;
     put(keep,true);
     put(above,'soffit')
   }
 }
 return rim
 }
 G.r=trimInterior(G.r);
 // Original courtyard stone ends at or below +72.50. Its vertices are untouched.
 // The front panes share the same physical edge with their stone sill and
 // lintel. Privacy changes at a real mesh boundary, never by interpolation.
 const eps17=1e-7,F=[0,0,1],B=[0,0,-1];
 function pane(a,b,privatePane){
   quad(glass,[a,lo,z],[b,lo,z],[b,hi,z],[a,hi,z],F,F,a/80,b/80,low/fh,high/fh);
   for(let i=0;i<6;i++)mask.push(+privatePane)
 }
 pane(x0,xp,false);pane(xp,x1,true);
 const stone=G.i;
 function face(a,b,c,d,n){
   const V=p=>new T.Vector3().fromArray(p);
   const winding=V(b).sub(V(a)).cross(V(c).sub(V(a))).dot(V(n));
   const tri=V(c).distanceToSquared(V(d))<1e-14;
   for(const p of tri?(winding>=0?[a,b,c]:[a,c,b]):(winding>=0?[a,b,c,a,c,d]:[a,d,c,a,c,b])){
     stone.p.push(...p);stone.n.push(...n);
     stone.u.push((n[0]?p[2]:p[0])/24,(n[1]?-p[2]:p[1])/HT)
   }
 }
 function slab(h0,h1,depth){
   const w=z-depth;
   face([x0,h0,z],[x1,h0,z],[x1,h1,z],[x0,h1,z],F);
   face([x0,h0,w],[x1,h0,w],[x1,h1,w],[x0,h1,w],B);
   for(const [h,k] of [[h0,-1],[h1,1]])
     face([x0,h,z],[x1,h,z],[x1,h,w],[x0,h,w],[0,k,0]);
   for(const [x,k] of [[x0,-1],[x1,1]])
     face([x,h0,z],[x,h0,w],[x,h1,w],[x,h1,z],[k,0,0])
 }
 slab(base,lo,.08);slab(hi,t,.17);
 // The side trim projects 35 cm past the straight glass. Its back face
 // must be closed right up to the variable underside of the rolled edge.
 for(const [x,k] of [[x0,1],[x1,-1]])for(let i=0;i<D.outer.length;i++){
   let a=D.outer[i],b=D.outer[(i+1)%D.outer.length];
   if(Math.abs(a[0]-x)>1e-6||Math.abs(b[0]-x)>1e-6)continue;
   if(a[1]>b[1])[a,b]=[b,a];
   if(a[1]>=south||b[1]<=50||b[1]-a[1]<1e-7)continue;
   const p=window.ANS17.up(a[2])-RR,q=window.ANS17.up(b[2])-RR;
   const h=y=>p+(q-p)*(y-a[1])/(b[1]-a[1]);
   const cuts=[a[1],Math.min(south,b[1])];
   for(const H of [base,t])if((h(cuts[0])-H)*(h(cuts[1])-H)<0)cuts.push(a[1]+(H-p)*(b[1]-a[1])/(q-p));
   cuts.sort((u,v)=>u-v);
   for(let j=1;j<cuts.length;j++){
     const u=cuts[j-1],v=cuts[j],hu=Math.min(t,Math.max(base,h(u))),hv=Math.min(t,Math.max(base,h(v)));
     if(Math.max(hu,hv)-base<eps17)continue;
     if(hu>base+eps17)face([x,base,-u],[x,hu,-u],[x,hv,-v],[x,base,-v],[k,0,0]);
     else face([x,base,-v],[x,hv,-v],[x,hu,-u],[x,base,-u],[k,0,0])
   }
 }
 // The weather-side glass and all six old sill lines are untouched.
 
 for(const [x,k] of [[x0,1],[x1,-1]]){
   face([x,lo,z],[x,lo,z-.17],[x,hi,z-.17],[x,hi,z],[k,0,0])
 }
 const geo=toGeo(glass);
 geo.setAttribute('blocked17',new T.Float32BufferAttribute(mask,1));
 geo.userData.court17={trimmed,flat};
 return geo
}
// Both ends of the supplied intrados are recessed by ~25 cm. Return them
// to the actual north wall rather than lengthening or translating D.lining.
function sealArch(acc){
  archOpenings198(acc)
  function yAt(x,ring){
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      if(a[1]<=AR.ymin||b[1]<=AR.ymin||a[0]===b[0]||(a[0]-x)*(b[0]-x)>0)continue;
      return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
    }
    throw new Error('Missing north wall at '+x)
  }
  const normal=p=>{
    const x=D.archc[0]-p[0],y=D.archc[1]-p[1],len=Math.hypot(x,y);
    return [x/len,y/len,0]
  };
  for(const [ring,idx] of [[D.inner,2],[D.outer,3]]){
    for(let k=1;k<D.lining.length;k++){
      const a=D.lining[k-1],b=D.lining[k];
      const v=(p,end)=>[p[0],p[1],-(end?yAt(p[0],ring):p[idx])];
      const start=acc.p.length;
      quad(acc,v(a,false),v(b,false),v(b,true),v(a,true),normal(a),normal(b),0,1,0,1);
      for(let i=start;i<acc.p.length;i+=3){
        acc.u[i/3*2]=-acc.p[i+2]/24;acc.u[i/3*2+1]=acc.p[i+1]/HT
      }
    }
  }
  // 삼각형 도는 방향이 면 방향과 거꾸로라, 안쪽에서 볼 때 빛이 반대편에서 오는 것처럼 어두웠음 → 면 방향에 맞춤
  for(let t=0;t<acc.p.length;t+=9){
    const v=i=>new T.Vector3().fromArray(acc.p,t+i*3),a=v(0);
    if(v(1).sub(a).cross(v(2).sub(a)).dot(new T.Vector3().fromArray(acc.n,t))>=0)continue;
    for(const [key,n] of [['p',3],['n',3],['u',2]])for(let q=0;q<n;q++){
      const b=t/3*n+n+q,c=b+n;[acc[key][b],acc[key][c]]=[acc[key][c],acc[key][b]]
    }
  }
}
// R19.6. Keep the original wall up to the existing eave, including the arch.
// Only the higher part is lifted. The underside of the overhang is closed at
// the two exact intersections with the straight 17F south elevation.
function northRim17(gl,rim,a,b,NA,NB,s,L,off,rv){
 const rule=window.ANS17,low=LV[16]+rule.low,high=LV[16]+rule.high
 const south=rule.south
 const ranges=[0,1]
 if((a[1]-south)*(b[1]-south)<0)ranges.splice(1,0,(south-a[1])/(b[1]-a[1]))
 function point(t){
  const x=a[0]+t*(b[0]-a[0]),z=-a[1]-t*(b[1]-a[1])
  const normal=[NA[0]+t*(NB[0]-NA[0]),0,NA[2]+t*(NB[2]-NA[2])]
  const h=a[2]+t*(b[2]-a[2]),H=rule.up(a[2])+t*(rule.up(b[2])-rule.up(a[2]))
  return {x,z,n:normal,h,H,u:s+L*t,pt:(y,d=0)=>[x+d*normal[0],y,z+d*normal[2]]}
 }
 // Small unlit returns still share the original rough-metal batch.
 function returnFace(P,n){
  const x=P[0],y=P[1],z=P[2],u=y.map((v,i)=>v-x[i]),v=z.map((a,i)=>a-x[i])
  const outward=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2]>0
  for(const i of outward?[0,1,2,0,2,3]:[0,2,1,0,3,2]){
   rim.p.push(...P[i]);rim.n.push(...n);rim.u.push(P[i][0]/20,RV(.18))
  }
 }
 for(let i=1;i<ranges.length;i++){
  const A=point(ranges[i-1]),B=point(ranges[i]),front=-(A.z+B.z)/2>=south
  const a0=(front?A.H:A.h)-RIM,b0=(front?B.H:B.h)-RIM,a1=A.H-off,b1=B.H-off
  const skin=(batch,loA,loB,hiA,hiB,d=0)=>{
   const g=batch===gl
   quad(batch,A.pt(loA,d),B.pt(loB,d),B.pt(hiB,d),A.pt(hiA,d),A.n,B.n,
     A.u/(g?24:20),B.u/(g?24:20),g?loA/HT:rv,g?hiA/HT:RV(.06))
  }
  if(front){
   skin(rim,A.h-RIM,B.h-RIM,low,low)
   skin(gl,low,low,high,high)
   skin(rim,high,high,a0,b0)
   for(const c of [A,B])if(Math.abs(c.z+south)<.00001){
    returnFace([c.pt(c.h-RIM),c.pt(c.H-RIM),c.pt(c.H-RIM,.35),c.pt(c.h-RIM,.35)],[0,0,-1])
   }
  }
  skin(rim,a0,b0,a1,b1,.35)
  for(const [h0,h1,n] of [[a0,b0,-1],[a1,b1,1]])returnFace([A.pt(h0),B.pt(h1),B.pt(h1,.35),A.pt(h0,.35)],[0,n,0])
 }
}
