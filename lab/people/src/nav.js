// Plan units are metres. The geometry index tests rounded corners of oriented rectangles.
const U=.28, SX=261,SY=-63, nx=282,ny=344,steps=[1,nx,-1,-nx,nx+1,nx-1,-nx-1,1-nx]
const rad=.25,dsq=(x,y)=>x*x+y*y,sq=(a,b)=>dsq(a[0]-b[0],a[1]-b[1])
const V=(x,y)=>({x,y})
function inside(p,x,y){
 let b=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const u=p[i],v=p[j]
  if((u[1]>y)!==(v[1]>y)&&x<((v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0]))b=!b
 }
 return b
}
function buildNav(d,key){
 const objects=[],boxes=Array.from({length:90*103},()=>[]),bins=Array.from({length:90*103},()=>[])
 const bin=(x,y)=>Math.floor(x-256)+Math.floor(y+66)*90
 const [x0,y0,x1,y1]=d.limits
 function add(x,y,w,h,a,type,id){
   const c=Math.cos(a),s=Math.sin(a),k={x,y,u:w/2,v:h/2,c,s,type,id}
   objects.push(k)
   const dx=(Math.abs(w*c)+Math.abs(h*s))*.5+.76,dy=(Math.abs(w*s)+Math.abs(h*c))*.5+.76
   for(let j=Math.floor(y-dy);j<=y+dy;j++)for(let i=Math.floor(x-dx);i<=x+dx;i++)boxes[bin(i,j)]?.push(k)
 }
 for(let [k,x,y,w,h,a,,id]of d.items)add(x,y,w,h,a,k,id)
 for(const p of d.cores)for(let j=0;j<p.length;j++){
   let [x,y]=p[j],[a,b]=p[(j+1)%p.length]
   add((x+a)/2,(y+b)/2,Math.hypot(x-a,y-b),.025,Math.atan2(y-b,a-x),'core',null)
 }
 for(let i=0;i<d.chairs.length;i++){
   let [x,y,a,,w=.43,h=.44]=d.chairs[i];add(x,y,w,h,a,'chair',i)
 }
 const chairs=d.chairs.length
 // 건물 둘레 밖은 못 디딤. 벽 물건이 없는 앞면(7층 휜 유리)에서 긴 의자 뒤로 빠져나가 건물 밖에 갇히던 것. 칸마다 0 안 · 1 둘레가 지나감 · 2 밖
 const zone=new Uint8Array(90*103),B=d.boundary;for(let k=0;k<zone.length;k++)zone[k]=inside(B,256+k%90+.5,-66+(k/90|0)+.5)?0:2
 for(let i=0;i<B.length;i++){const p=B[i],q=B[(i+1)%B.length],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.05)||1;for(let j=0;j<=n;j++){const k=bin(p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n);if(k>=0&&k<zone.length)zone[k]=1}}
 function free(x,y,r=.258,owner=-1){
   if(x<x0+r||y<y0+r||x>x1-r||y>y1-r)return false
   const cell=bin(x,y);if(zone[cell]&&(zone[cell]===2||!inside(B,x,y)))return false
   let row=boxes[cell]
   for(let i=0;i<row.length;i++){
    const k=row[i];if(k.type==='chair'&&k.id===owner)continue
    const a=x-k.x,b=y-k.y,l=Math.abs(k.c*a-k.s*b)-k.u,t=Math.abs(k.s*a+k.c*b)-k.v
    if(l>=r||t>=r)continue
    if(l<=0||t<=0||l*l+t*t<r*r)return false
   }
   return true
 }
 function line(x,z,y,w,r=.26,id=-1){
   let n=Math.max(1,Math.ceil(Math.hypot(y-x,w-z)/.099))
   for(let i=1;i<=n;i++)if(!free(x+(y-x)*i/n,z+(w-z)*i/n,r,id))return false
   return true
 }
 const grid=(x,y)=>Math.round((x-SX)/U)+nx*Math.round((y-SY)/U),gx=i=>SX+(i%nx)*U,gy=i=>SY+Math.floor(i/nx)*U
 const total=nx*ny,mask=new Uint8Array(total),ids=new Int32Array(total),queue=new Int32Array(total)
 for(let i=0;i<total;i++){
   let x=gx(i),y=gy(i)
   if(!free(x,y,.279)||!inside(d.boundary,x,y))continue
   let busy=false;for(let j=0;j<d.cores.length;j++)if(inside(d.cores[j],x,y)){busy=true;break}
   if(!busy)mask[i]=1
 }
 // 손님이 다니는 덩어리 = 계산대 앞·문 앞 자리(anchors)가 가장 많이 든 덩어리. 없으면 가장 넓은 것.
 const wish=new Map();for(const [x,y] of d.anchors||[]){const m=grid(x,y);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=m+i+j*nx;wish.set(k,(wish.get(k)||0)+1)}}
 let largest=[],regions=[],top=-1
 for(let k=0;k<total;k++){
   if(mask[k]!==1)continue
   let n=1;queue[0]=k;mask[k]=2
   for(let i=0;i<n;i++){
    let a=queue[i]
    for(let j=0;j<4;j++){
     let b=a+steps[j]
     if(mask[b]===1){mask[b]=2;queue[n++]=b}
    }
   }
   let score=n/total;if(wish.size)for(let i=0;i<n;i++)score+=wish.get(queue[i])||0
   if(score>top){top=score;largest=queue.slice(0,n)}
   if(n>230)regions.push([n,gx(k).toFixed(1),gy(k).toFixed(1)])
 }
 mask.fill(0);ids.fill(-1)
 for(let i=0;i<largest.length;i++){ids[largest[i]]=i;mask[largest[i]]=1}
 const N=largest.length,X=Float32Array.from(largest,gx),Y=Float32Array.from(largest,gy)
 const links=new Int32Array(N*8),deg=new Uint8Array(N)
 for(let a=0;a<N;a++){
   let i=largest[a]
   for(let j=0;j<8;j++){
    let b=i+steps[j]
    if(!mask[b])continue
    if(j>3&&(!mask[i+steps[j-4]]||!mask[i+steps[(j-3)%4]]))continue
    if(!free((X[a]+gx(b))*.5,(Y[a]+gy(b))*.5,.266))continue
    links[8*a+deg[a]++]=ids[b]
   }
 }
 // body: 의자에 드나들 때는 몸을 옆으로 틀어 .18 m 로 봄(식탁 밑에 밀어 넣은 의자)
 function nearest(x,y,r=.9,chair=-1,body=0){
   const strict=true
   if(x<x0||y<y0||x>x1||y>y1)return -1
   let best=-1,err=r*r,k=grid(x,y),m=Math.ceil(r/U)
   if(ids[k]>=0&&(!strict||line(x,y,X[ids[k]],Y[ids[k]],body||.255,chair)))return ids[k]
   for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){
     let a=ids[k+j*nx+i];if(a<0)continue
     let e=dsq(X[a]-x,Y[a]-y);if(e>err)continue
     if(strict&&!line(x,y,X[a],Y[a],body||.257,chair))continue
     err=e;best=a
   }
   return best
 }
 // Dial buckets keep per-destination flow fields cheap. Leave the half-metre
 // behind the chairs to their occupants. Prefer a through aisle passable both ways.
 const cache=new Map(),cost=new Uint8Array(N),buckets=Array.from({length:32},()=>[])
 for(let i=0;i<N;i++)cost[i]=free(X[i],Y[i],.665)?0:free(X[i],Y[i],.52)?1:free(X[i],Y[i],.411)?3:8
 function flow(node){
    let field=cache.get(node);if(field)return field
    if(node<0)throw Error('destination missing')
    field=distanceMap(N,links,deg,cost,X,Y,buckets,node)
    if(cache.size>=420)cache.delete(cache.keys().next().value)
    cache.set(node,field);return field
 }
 function insert(a){
   const k=bin(a.x,a.y)
   if(a.bin===k&&a.park===bins)return
   remove(a);bins[k].push(a);a.bin=k;a.park=bins
 }
 function remove(a){
   if(!a.park)return
   const list=a.park[a.bin],i=list.indexOf(a)
   if(i>=0){list[i]=list[list.length-1];list.pop()}
   a.park=null
 }
 function near(x,y,self,range=.54){
   const k=bin(x,y);let best=range*range,out=null
   for(let i=k-90;i<=k+90;i+=90)for(let j=i-1;j<=i+1;j++){
    let q=bins[j]
    for(let k=0;k<q.length;k++){
      let a=q[k];if(a===self||self&&a.master===self)continue
      const t=dsq(a.x-x,a.y-y)
      if(t<best){best=t;out=a}
    }
   }
   return out
 }
 // 자기 의자 바로 곁(0.6 m)에서만 몸을 옆으로 틀어 .178 m 로 지나감. 그 밖의 의자 사이는 .212 m
 const tight=(x,y,c,r=.6)=>{const q=d.chairs[c];return !!q&&dsq(x-q[0],y-q[1])<r*r}
 return {key,N,tight,regions,objects,bins,bin,insert,remove,near,free,line,mask,grid,X,Y,ids,links,deg,flow,cache,nearest,cost}
}

function distanceMap(N,links,deg,cost,X,Y,buckets,node){
    const field=new Uint16Array(N);field.fill(65535)
    buckets[0].push(node);field[node]=0
    let pending=1,v=0
    while(pending){
      let bucket=buckets[v&31];if(!bucket.length){v++;continue}
      let k=bucket.pop();pending--
      if(field[k]!==v)continue
      let w=v+cost[k]+2
      for(let j=k*8,stop=j+deg[k];j<stop;j++){
       let a=links[j],val=w+((X[a]!==X[k]&&Y[a]!==Y[k])?1:0)
       if(field[a]>val){field[a]=val;buckets[val&31].push(a);pending++}
      }
    }
  return field
}
// Optional, local route preparation. Never blocks offline file: use. No external
// worker or assets required. An immediate cache miss uses the very same solver.
function routeWarmup(sim){
  if(typeof Worker==='undefined')return
  const requests=[]
  for(let f of Object.values(sim.frames)){
    let {N,links,deg,cost,X,Y}=f.nav,p=f.p
    let points=[...sim.active.filter(a=>a.f===f&&a.goal).map(a=>a.goal),
      ...f.shops.flatMap(s=>[...s.queue,...s.wait,s.pickup,s.server&&s.home]),
      ...p.portals.flatMap(s=>[s.out]),...f.returns.flatMap(v=>v.line),
      ...p.desks.map(o=>o.seat),...p.walk,...p.pairs.flat(),...p.look,...p.seats]
    let pending=new Set()
    for(let q of points){
      if(!q)continue
      let node=f.route.anchor(q)
      if(!f.nav.cache.has(node))pending.add(node)
    }
    requests.push({key:f.key,N,links,deg,cost,X,Y,nodes:[...pending]})
  }
  function workerTask(e){
    let maps=e.data,buckets=Array.from({length:32},()=>[])
    let index=0
    function pump(){
      for(let p of maps){
        let {key,N,links,deg,cost,X,Y,nodes}=p
        for(let n of nodes.slice(index,index+4)){
          let field=distanceMap(N,links,deg,cost,X,Y,buckets,n)
          postMessage({key,n,field},[field.buffer])
        }
      }
      index+=4
      if(maps.some(p=>index<p.nodes.length))setTimeout(pump,3)
      else{postMessage(null);close()}
    }
    pump()
  }
  let url
  try{
    url=URL.createObjectURL(new Blob([distanceMap.toString(),'\nonmessage=',workerTask.toString()],{type:'text/javascript'}))
    let worker=new Worker(url)
    function end(){worker.terminate();URL.revokeObjectURL(url)}
    worker.onerror=e=>{e.preventDefault();end()}
    worker.onmessage=e=>{
      if(!e.data){end();return}
      const {key,n,field}=e.data,m=sim.frames[key].nav.cache
      if(!m.has(n)&&m.size<420)m.set(n,field)
    }
    worker.postMessage(requests)
  }catch(e){if(url)URL.revokeObjectURL(url)}
}
