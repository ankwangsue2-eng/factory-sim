// 조사용: 층마다 자르는 높이 위로 튀어나온 물건 모으기 (복사본 /tmp/cut14/a14 에서만)
const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url')
const file='/tmp/cut14/a14/index.html'
const floors=(process.argv[2]||'1F').split(',')
const out=process.argv[3]||'/tmp/cut14/raw.json'
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1})
 const errs=[];pg.on('pageerror',e=>errs.push(e.message.slice(0,200)))
 await pg.route(/^https?:/,r=>r.abort())
 await pg.goto(pathToFileURL(file).href+'?debug',{timeout:300000})
 await pg.evaluate(async()=>{await window.ready;paused=true;
  Error.stackTraceLimit=40;window.__st14=true
  window.__pre14=async(C,keep)=>{
   if(!keep.includes('slice'))return
   await Promise.all(C.pending)
   C.scene.updateMatrixWorld(true)
   const recs=[],T=THREE,box=new T.Box3(),tmp=new T.Matrix4(),inst=new T.Matrix4()
   const internal=new Set(['add','box','cyl','sphere','bar','plane','label','text','art','pool','light','ao','Error','dynamic','mtl','memo','geo','glass','glow','exit'])
   C.scene.traverse(o=>{
    if(!o.isMesh||!o.geometry)return
    let ly=o.userData.ly14,p=o;while(!ly&&p){if(p.parent===C.scene)ly=p.name;p=p.parent}
    const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox()
    const st=(o.userData.st14||'').split('\n').slice(1).map(l=>(l.match(/at (?:async )?([\w$.]+) \(/)||[])[1]).filter(Boolean).filter(n=>!internal.has(n))
    const mats=[].concat(o.material)
    const base={layer:ly,name:o.name,type:g.type,skinned:!!o.isSkinnedMesh,tr:mats.some(m=>m.transparent),op:Math.min(...mats.map(m=>m.opacity??1)),map:mats.some(m=>!!m.map),col:mats[0]?.color?.getHexString?.(),shader:mats.some(m=>m.isShaderMaterial),fn:st.slice(0,4).join('<'),live:!!o.userData.live11,block:!!o.userData.block}
    if(o.isInstancedMesh){
     for(let i=0;i<o.count;i++){o.getMatrixAt(i,inst);tmp.multiplyMatrices(o.matrixWorld,inst);box.copy(g.boundingBox).applyMatrix4(tmp);recs.push({...base,inst:i,b:[box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z]})}
    }else{box.copy(g.boundingBox).applyMatrix4(o.matrixWorld)
     const bb=[box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z],cut=window.__cut14
     const big=Math.max(bb[3]-bb[0],bb[5]-bb[2])>3
     if(big&&cut!=null&&bb[1]<cut-.01&&bb[4]>cut+.01&&g.attributes.position){
      // 합쳐진 덩어리: 자르는 높이를 지나는 삼각형만 0.3 m 칸으로 묶어 조각별 상자
      const P=g.attributes.position,I=g.index,n=I?I.count:P.count,v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],cells=new Map(),par=[]
      const find=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a}
      const tris=[]
      for(let t=0;t<n;t+=3){
       for(let j=0;j<3;j++){const i=I?I.getX(t+j):t+j;v[j].fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld)}
       const y0=Math.min(v[0].y,v[1].y,v[2].y),y1=Math.max(v[0].y,v[1].y,v[2].y)
       if(!(y0<cut-.005&&y1>cut+.005))continue
       const x0=Math.min(v[0].x,v[1].x,v[2].x),x1=Math.max(v[0].x,v[1].x,v[2].x),z0=Math.min(v[0].z,v[1].z,v[2].z),z1=Math.max(v[0].z,v[1].z,v[2].z)
       const id=tris.length;tris.push([x0,y0,z0,x1,y1,z1]);par.push(id)
       let cnt=0
       for(let cx=Math.floor(x0/.3);cx<=Math.floor(x1/.3)&&cnt<400;cx++)for(let cz=Math.floor(z0/.3);cz<=Math.floor(z1/.3)&&cnt<400;cz++,cnt++){
        const key=cx*100000+cz;if(cells.has(key)){const a=find(cells.get(key)),b=find(id);if(a!==b)par[a]=b}else cells.set(key,id)
       }
      }
      const comp=new Map()
      tris.forEach((q,i)=>{const r=find(i);const c=comp.get(r);if(!c)comp.set(r,q.slice());else{for(let j=0;j<3;j++)c[j]=Math.min(c[j],q[j]);for(let j=3;j<6;j++)c[j]=Math.max(c[j],q[j])}})
      for(const c of comp.values())recs.push({...base,merged:true,b:c})
     }else recs.push({...base,b:bb})
    }
   })
   window.__recs14=recs
  }
 })
 const all={}
 for(const k of floors){
  const r=await pg.evaluate(async(k)=>{
   window.__recs14=null;window.__cut14=window.JYP_DATA.levels[parseInt(k)-1]+1.8
   const room=await enterFloor(k);if(!room)return {err:'enter fail'}
   B5.home?.()
   const res={level:k,base:window.JYP_DATA.levels[parseInt(k)-1],cut:B5.C.cutHeight,high:B5.high,origin:B5.C.scene.position.toArray(),recs:window.__recs14}
   {const T=THREE,bx=new T.Box3(),un=[];B5.C.scene.updateMatrixWorld(true)
    B5.C.scene.traverse(o=>{if(!o.isMesh||!o.visible)return;let v=true,p=o;while(p){if(!p.visible)v=false;p=p.parent}if(!v)return
     const ms=[].concat(o.material);if(ms.every(m=>m.clippingPlanes&&m.clippingPlanes.length))return
     bx.setFromObject(o);if(bx.min.y<res.cut&&bx.max.y>res.cut+.01)un.push([o.name,o.isSkinnedMesh?'skin':ms.map(m=>m.type).join('/'),[bx.min.x,bx.min.y,bx.min.z,bx.max.x,bx.max.y,bx.max.z].map(x=>Math.round(x*100)/100)])})
    res.unclipped=un}
   if(k==='1F'){B5.toggle();res.cutHigh=B5.C.cutHeight;res.mezz=B5.mezzanine;B5.toggle()}
   // also live meshes after init not in recs (people etc)
   return res
  },k)
  console.log(k,r.err||'',r.cut,r.recs?.length)
  all[k]=r
 }
 fs.writeFileSync(out,JSON.stringify(all))
 console.log('errors',errs)
 await b.close()
})()
