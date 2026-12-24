async ([floors,PORT])=>{
 for(const [k,v] of [['innerWidth',1500],['innerHeight',600],['devicePixelRatio',1]])Object.defineProperty(window,k,{get:()=>v,configurable:true});resize(); // 층 너비를 한 번에 담음
 // 층마다: 유리·바깥벽 곡선(JYP_DATA.outer)·중정 곡선(inner)과 실내 모형의 거리
 const out={},O=JYP_DATA.outer.map(p=>[p[0],p[1]]),I=JYP_DATA.inner.map(p=>[p[0],p[1]])
 const inside=(x,y,p)=>{let k=0;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k^=1}return k}
 const dist=(x,y,p)=>{let v=1e9;for(let i=0;i<p.length;i++){const [a,b]=p[i],[c,d]=p[(i+1)%p.length],dx=c-a,dy=d-b,L=dx*dx+dy*dy||1e-9,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/L));v=Math.min(v,Math.hypot(a+t*dx-x,b+t*dy-y))}return v}
 // 원래 유리·벽 바깥에 있어야 하는 것(정원 갑판, 다리, 땅, 나무, 바깥 간판)
 const OUTER=/테라스 카페|노을 언덕|하늘 마당|하늘 정원 바닥|회랑|S-OUT|바깥벽|단면 유리|yard|Ground|ground|road|Wide|Courtyard|R19\.8|sloping|나무|Tree|손님|사람|actor|파라솔|티크|테라조|자두색|노을바|테라스카페/i
 for(const k of floors){
  const q=await enterFloor(k);if(!q){out[k]={err:'못 들어감'};continue}
  q.setInside?.(false);const n=parseInt(k),lv=JYP_DATA.levels[n-1];q.pose([300,lv+1,-15,0,1.2,100]);q.render(9.9,true);await boot.frame();await new Promise(r=>setTimeout(r,1500));q.render(9.9,true);q.C.scene.updateMatrixWorld(true)
  const M=new T.Matrix4(),IM=new T.Matrix4(),v=new T.Vector3(),cell=new Map(),bad={outer:{},inner:{}};let tri=0,all=0,apart=0,cap=0,flat=0;const sum={outer:[0,0],inner:[0,0]},deck={}
  q.C.scene.traverse(o=>{if(!o.isMesh)return;for(let p=o;p;p=p.parent)if(!p.visible)return
   let path='';for(let p=o;p&&p!==q.C.scene;p=p.parent)path+=(p.name||'')+'<'
   const g=o.geometry,P=g.attributes.position;if(!P)return;const X=g.index,s=g.drawRange.start,e=Math.min(X?X.count:P.count,s+g.drawRange.count),ext=OUTER.test(path)
   for(let c=0;c<(o.isInstancedMesh?o.count:1);c++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(c,IM);M.multiply(IM)}
    for(let t=s;t+2<e;t+=3){const w=[];for(let j=0;j<3;j++){v.fromBufferAttribute(P,X?X.getX(t+j):t+j).applyMatrix4(M);w.push([v.x-260,18-v.z,v.y-lv])}
     const lo=Math.min(w[0][2],w[1][2],w[2][2]),hi=Math.max(w[0][2],w[1][2],w[2][2]);if(lo>4.1||hi<-.3)continue;tri++
     if(ext)continue
     if(hi<.07&&lo>-.12){ // 바닥: 1 m 칸에 담아 둠
      const x0=Math.floor(Math.min(w[0][0],w[1][0],w[2][0])),x1=Math.floor(Math.max(w[0][0],w[1][0],w[2][0])),y0=Math.floor(Math.min(w[0][1],w[1][1],w[2][1])),y1=Math.floor(Math.max(w[0][1],w[1][1],w[2][1]))
      if((x1-x0)*(y1-y0)<9000)for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){const h=a+','+b;let l=cell.get(h);if(!l)cell.set(h,l=[]);l.push(w)}}
     for(const p of w){const a=!inside(p[0],p[1],O),b=!a&&inside(p[0],p[1],I);if(!a&&!b)continue
      const side=a?'outer':'inner',d=dist(p[0],p[1],a?O:I);if(d<=.03)continue
      if(d>1){apart++;break} // 1 m 넘게 떨어진 것 = 정원 건물·다리·앞마당처럼 따로 선 것
      if(b&&n<4){apart++;break} // 1~3층은 중정이 없음(영화관)
      if(d<.105&&(p[2]>3.3||/^R11 solid/.test(o.name))){cap++;break} // 바깥벽 두께의 바깥 반
      if(a&&n===1&&p[0]>35&&p[0]<45&&p[1]<-10.5){apart++;break} // 정문 회전문은 원래 벽 앞으로 나옴
      if(hi<.06){flat++;break} // 바닥에 깔린 그림자·깔개 끝
      const key=(o.name||path).slice(0,40),r=bad[side][key]||(bad[side][key]=[0,0,0,0,0]);r[0]++;if(d>r[1])r.splice(1,4,+d.toFixed(3),+p[0].toFixed(2),+p[1].toFixed(2),+p[2].toFixed(2));sum[side][0]++;sum[side][1]=Math.max(sum[side][1],d);break}
    }}})
  const tin=(x,y,w)=>{const [a,b,c]=w,D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(D)<1e-9)return false;const s=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/D,t=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/D;return s>=-1e-4&&t>=-1e-4&&s+t<=1.0001}
  // 유리 끝과 바닥 사이 뜬 틈: 곡선을 0.5 m 마다, 안쪽으로 들어가며 처음 바닥을 만나는 거리
  const gap={}
  for(const [nm,R] of [['outer',O],['inner',I]]){const g=[];for(let i=0;i<R.length;i++){const [a,b]=R[i],[c,d]=R[(i+1)%R.length],L=Math.hypot(c-a,d-b);if(L<.01)continue
    for(let s=.25;s<L;s+=.5){const x=a+(c-a)*s/L,y=b+(d-b)*s/L;let nx=-(d-b)/L,ny=(c-a)/L;const good=(X,Y)=>inside(X,Y,O)&&!inside(X,Y,I);if(!good(x+nx*.05,y+ny*.05)){nx=-nx;ny=-ny;if(!good(x+nx*.05,y+ny*.05))continue}
     let f=9;for(const z of [.01,.03,.06,.1,.2,.3,.45]){const X=x+nx*z,Y=y+ny*z;if((cell.get(Math.floor(X)+','+Math.floor(Y))||[]).some(w=>tin(X,Y,w))){f=z;break}}g.push([f,+x.toFixed(1),+y.toFixed(1)])}}
   const on=g.filter(q=>q[0]<9);gap[nm]={재음:g.length,바닥있음:on.length,'3cm넘게뜸':on.filter(q=>q[0]>.03).length,최대:on.length?Math.max(...on.map(q=>q[0])):null,자리:on.filter(q=>q[0]>.06).slice(0,12)}}
  const top=o=>Object.entries(o).sort((a,b)=>b[1][1]-a[1][1]).slice(0,8)
  out[k]={세모:tri,바깥:[sum.outer[0],+sum.outer[1].toFixed(3)],중정쪽:[sum.inner[0],+sum.inner[1].toFixed(3)],바깥것:top(bad.outer),중정것:top(bad.inner),틈:gap,따로선것:apart,벽두께:cap,바닥그림자:flat}
  await fetch(PORT+'/fit_'+k+'.json',{method:'POST',mode:'no-cors',body:JSON.stringify(out[k])})
 }
 if(lower)leaveB5()
 await fetch(PORT+'/curve.json',{method:'POST',mode:'no-cors',body:JSON.stringify({outer:JYP_DATA.outer,inner:JYP_DATA.inner,levels:JYP_DATA.levels,bay17:ANS17.bay})})
 return Object.keys(out)
}
