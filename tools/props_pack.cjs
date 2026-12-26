#!/usr/bin/env node
/* 손에 드는 물건 묶기: node tools/props_pack.cjs <결과.js> <폴더…>   (폴더마다 manifest.json 과 models/*.glb)
   모든 물건·모든 단계(L0~L2)를 한 덩어리로: 점 하나 16바이트(자리 16비트×3, 그림 자리 16비트×2, 색 8비트×3, 방향 8비트×2, 재질 8비트), 세모는 차례 번호, 그림은 한 장(webp).
   바퀴처럼 따로 도는 부품(이름 wheel_*)은 조각으로 나눠 축 자리를 남김. */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{execFileSync}=require('child_process')
const [out,...dirs]=process.argv.slice(2);if(!dirs.length){console.log('쓰기: node tools/props_pack.cjs <결과.js> <폴더…>');process.exit(2)}
const RANGE=1.5,V=[],I=[],items={};let atlas=null,worst=0
const mul=(q,v)=>{const [x,y,z,w]=q,[a,b,c]=v,t=[2*(y*c-z*b),2*(z*a-x*c),2*(x*b-y*a)];return [a+w*t[0]+y*t[2]-z*t[1],b+w*t[1]+z*t[0]-x*t[2],c+w*t[2]+x*t[1]-y*t[0]]}
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]
const oct=n=>{const l=Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2])||1;let x=n[0]/l,y=n[1]/l;if(n[2]<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)];return [x,y].map(v=>Math.round((v*.5+.5)*255))}
for(const dir of dirs){
 const info=new Map(JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8')).map(m=>[m.id,m]))
 for(const f of fs.readdirSync(path.join(dir,'models')).filter(f=>f.endsWith('.glb')).sort()){
  const b=fs.readFileSync(path.join(dir,'models',f)),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),id=path.basename(f,'.glb'),m=info.get(id)
  const view=k=>{const v=j.bufferViews[k];return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)}
  const acc=k=>{const a=j.accessors[k],w={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],[C,s,nm]={5126:[Float32Array,4,1],5125:[Uint32Array,4,1],5123:[Uint16Array,2,65535],5121:[Uint8Array,1,255]}[a.componentType],v=view(a.bufferView),st=j.bufferViews[a.bufferView].byteStride||w*s,o=a.byteOffset||0,r=new Float64Array(a.count*w)
   for(let i=0;i<a.count;i++)for(let c=0;c<w;c++){const p=o+i*st+c*s;r[i*w+c]=(C===Float32Array?v.readFloatLE(p):s===4?v.readUInt32LE(p):s===2?v.readUInt16LE(p):v[p])/(a.normalized?nm:1)}return {r,w,n:a.count}}
  if(!atlas){const im=j.images[0],raw=im.bufferView!=null?view(im.bufferView):null;atlas=raw}
  const lods=[]
  for(const sc of j.scenes){const L=sc.extras?.lod??+sc.name.slice(1),variant=sc.extras?.variant||'',parts=[]
   const walk=(k,q,t,name)=>{const nd=j.nodes[k],T0=nd.translation||[0,0,0],Q0=nd.rotation||[0,0,0,1],S=nd.scale||[1,1,1],r=mul(q,T0),t2=[t[0]+r[0],t[1]+r[1],t[2]+r[2]],q2=qm(q,Q0),own=nd.extras?.part||nd.name,wheel=/^wheel_/.test(own)?own:name
    if(nd.mesh!=null)for(const p of j.meshes[nd.mesh].primitives){const M=j.materials[p.material]||{},clear=M.alphaMode==='BLEND',P=acc(p.attributes.POSITION),N=acc(p.attributes.NORMAL),C=p.attributes.COLOR_0!=null?acc(p.attributes.COLOR_0):null,U=p.attributes.TEXCOORD_0!=null?acc(p.attributes.TEXCOORD_0):null,ix=p.indices!=null?acc(p.indices).r:Float64Array.from({length:P.n},(_,i)=>i),base=V.length
     const F=M.pbrMetallicRoughness||{},bf=F.baseColorFactor||[1,1,1,1],rough=F.roughnessFactor??.8,metal=F.metallicFactor??0,glow=(M.emissiveFactor||[0,0,0]).some(v=>v>.05)
     // 재질 8비트: 0~3 = 매끈함 단계, 4 = 쇠, 5 = 스스로 밝음, 128+ = 비침(하위 7비트가 짙기)
     const mat=clear?128+Math.round(bf[3]*127):glow?5:metal>.5?4:rough<.3?3:rough<.5?2:rough<.7?1:0,pv=wheel&&m?.scenes.find(s=>s.scene===sc.name)?.parts?.[wheel]
     for(let i=0;i<P.n;i++){let v=mul(q2,[P.r[i*3]*S[0],P.r[i*3+1]*S[1],P.r[i*3+2]*S[2]]).map((x,c)=>x+t2[c]);const nn=mul(q2,[N.r[i*3],N.r[i*3+1],N.r[i*3+2]]),h=v.map(x=>Math.round(x/RANGE*32767));worst=Math.max(worst,...v.map((x,c)=>Math.abs(x-h[c]/32767*RANGE)));if(h.some(x=>Math.abs(x)>32767))throw Error(id+' 크기가 '+RANGE+' m 를 넘음')
      const col=[0,1,2].map(c=>Math.round(Math.pow(Math.min(1,Math.max(0,(C?C.r[i*C.w+c]:1)*bf[c])),1/2.2)*255)),uv=U?[U.r[i*2],U.r[i*2+1]]:[0,0];V.push([...h,...uv.map(x=>Math.round(Math.min(1,Math.max(0,x))*65535)),...col,...oct(nn),mat])}
     parts.push({clear,wheel,pivot:wheel?t2:null,ix:Array.from(ix,k=>k+base)})}
    for(const c of nd.children||[])walk(c,q2,t2,wheel)}
   for(const k of sc.nodes)walk(k,[0,0,0,1],[0,0,0],null)
   const runs=[];for(const key of [...new Set(parts.map(p=>(p.wheel||'')+'|'+p.clear))]){const g=parts.filter(p=>(p.wheel||'')+'|'+p.clear===key),s=I.length;for(const p of g)for(const k of p.ix)I.push(k);runs.push([s/3,(I.length-s)/3,+g[0].clear,g[0].wheel||'',g[0].pivot])}
   ;(lods[L]||=[]).push({variant,runs})}
  const s0=m.scenes[0];items[id]={n:m.title,min:s0.min_m,max:s0.max_m,a:Object.fromEntries(Object.entries(s0.anchors).map(([k,v])=>[k,[...v.position,...v.q_xyzw].map(x=>+x.toFixed(4))])),l:lods}
 }}
// 줄별로 모아 차이만 적으면 훨씬 잘 줄어듦
const nv=V.length,cols=[];for(let c=0;c<11;c++){const wide=c<5,lo=new Uint8Array(nv),hi=new Uint8Array(wide?nv:0);let p=0;for(let i=0;i<nv;i++){const d=(V[i][c]-p)&(wide?65535:255);p=V[i][c];lo[i]=d&255;if(wide)hi[i]=d>>8}cols.push(lo,hi)}
const ni=I.length,z=[new Uint8Array(ni),new Uint8Array(ni),new Uint8Array(ni)];let p=0;for(let i=0;i<ni;i++){const d=I[i]-p;p=I[i];const u=(d<<1)^(d>>31);z[0][i]=u&255;z[1][i]=u>>8&255;z[2][i]=u>>16&255}
const bin=zlib.deflateSync(Buffer.concat([...cols,...z].map(u=>Buffer.from(u))),{level:9})
fs.mkdirSync(path.dirname(out),{recursive:true});const tmp=out+'.png';fs.writeFileSync(tmp,atlas);execFileSync('python3',['-c','import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGBA").save(sys.argv[2],"WEBP",quality=88,method=6)',tmp,out+'.webp']);const img=fs.readFileSync(out+'.webp');fs.unlinkSync(tmp);fs.unlinkSync(out+'.webp')
const js='/* 손에 드는 물건 자료 — tools/props_pack.cjs 가 만듦(손으로 고치지 않음) */\nglobalThis.PROPS6_DATA='+JSON.stringify({v:1,range:RANGE,nv,ni,items,atlas:'data:image/webp;base64,'+img.toString('base64'),bin:bin.toString('base64')})+';\n'
fs.writeFileSync(out,js)
console.log(`물건 ${Object.keys(items).length}종 · 점 ${nv} · 세모 ${ni/3} · 자리 오차 ${(worst*1e6).toFixed(0)} µm · 그림 ${(img.length/1024).toFixed(0)} KB · 모양 ${(bin.length/1024).toFixed(0)} KB · 파일 ${(js.length/1024).toFixed(0)} KB (전송 때 압축 ${(zlib.gzipSync(js).length/1024).toFixed(0)} KB)`)
