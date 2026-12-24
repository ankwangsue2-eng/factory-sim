// 중정 벽 '빛 장식칸' 검사 (광수 12/25 "유리가 아니고 빛 나오는 장식장처럼").
// 화면에 실제로 올라간 세모를 전부 읽어, 칸마다 빛판 앞 1.2 m 안에 가리는 것이 있는지 셈.
//   node tools/niche_check.js [작업폴더(기본 이 저장소)]      끝 코드 0 = 가려진 칸 0, 1 = 있음, 2 = 못 돌림
//   (화면 띄우기는 /tmp/mg/cue.sh 가 있으면 그 줄서기를 쓰고, 없으면 --job 이 내준 JSON을 shot 도구에 넣음)
'use strict'
const PAGE=()=>{
 const T=window.THREE,N=9,cells=[]
 let top=null;S.traverse(o=>{if(o.name==='Courtyard.lights')top=o})
 if(!top)return {error:'Courtyard.lights 없음'}
 const P=top.geometry.attributes.position,V=T.Vector3,F=top.geometry.attributes.noteAspect
 S.updateMatrixWorld(true)
 for(let i=0;i<P.count&&F.getX(i)>0;i+=36){   // 뒤쪽 음수 = 칸 목(옆면)
  // 상자 36점 가운데 24~29번이 앞면
  const q=[];for(let k=24;k<30;k++)q.push(new V().fromBufferAttribute(P,i+k).applyMatrix4(top.matrixWorld))
  const n=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize(),u=new V(n.z,0,-n.x)
  const c=q.reduce((a,b)=>a.add(b),new V()).multiplyScalar(1/6)
  let w=0,h=0;for(const p of q){w=Math.max(w,Math.abs(p.clone().sub(c).dot(u)));h=Math.max(h,Math.abs(p.y-c.y))}
  cells.push({c,n,u,w,h,hit:{},on:new Set(),r:Math.hypot(w,h)+1.3})
 }
 const A=new V(),B=new V(),C=new V(),M=new T.Matrix4(),box=new T.Box3(),L=[A,B,C]
 let tris=0
 S.traverse(o=>{
  if(!o.isMesh||o===top||!o.geometry?.attributes?.position)return
  for(let p=o;p;p=p.parent)if(!p.visible)return
  const m=[].concat(o.material)[0];if(m.colorWrite===false||m.visible===false||m.transparent)return
  const g=o.geometry,Q=g.attributes.position,ix=g.index?.array
  const a0=Math.max(0,g.drawRange.start),a1=Math.min(ix?ix.length:Q.count,a0+g.drawRange.count)
  for(let z=0;z<(o.isInstancedMesh?o.count:1);z++){
   if(o.isInstancedMesh){o.getMatrixAt(z,M);M.premultiply(o.matrixWorld)}else M.copy(o.matrixWorld)
   for(let i=a0;i<a1;i+=3){
    L.forEach((v,k)=>v.fromBufferAttribute(Q,ix?ix[i+k]:i+k).applyMatrix4(M))
    box.setFromPoints(L);tris++
    for(const e of cells){
     if(box.min.x>e.c.x+e.r||box.max.x<e.c.x-e.r||box.min.z>e.c.z+e.r||box.max.z<e.c.z-e.r||box.min.y>e.c.y+e.h+.45||box.max.y<e.c.y-e.h)continue
     const t0=L.map(v=>{const d=v.clone().sub(e.c);return [d.dot(e.u),d.y,d.dot(e.n)]})
     // 앞에서 똑바로 한 번, 카메라처럼 위에서 비스듬히 한 번(누운 판의 끝은 비스듬히 봐야 걸림)
     for(const lean of [0,.365]){
     const t=t0.map(q=>[q[0],q[1]-lean*q[2],q[2]])
     const D=(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1]);if(Math.abs(D)<1e-9)continue
     for(let j=0;j<N;j++)for(let k=0;k<N;k++){
      const x=e.w*.94*(j/(N-1)*2-1),y=e.h*.94*(k/(N-1)*2-1)
      const s=((x-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(y-t[0][1]))/D,r=((t[1][0]-t[0][0])*(y-t[0][1])-(x-t[0][0])*(t[1][1]-t[0][1]))/D
      if(s<0||r<0||s+r>1)continue
      const f=t[0][2]+s*(t[1][2]-t[0][2])+r*(t[2][2]-t[0][2]);if(f<.002||f>1.2)continue
      e.on.add(j*N+k);let key=o.name||m.name||m.type;for(let p=o.parent;p&&p!==S;p=p.parent)if(p.name)key=p.name+' > '+key
      const H=e.hit[key]??=[f,f,0];H[0]=Math.min(H[0],f);H[1]=Math.max(H[1],f);H[2]++
     }
     }
    }
   }
  }
 })
 const bad=cells.map((e,i)=>({i,at:e.c.toArray().map(v=>+v.toFixed(2)),n:e.n.toArray().map(v=>+v.toFixed(2)),size:[+(e.w*2).toFixed(2),+(e.h*2).toFixed(2)],'가림%':Math.round(e.on.size/N/N*100),by:e.hit})).filter(e=>e['가림%'])
 return {'칸':cells.length,'세모':tris,'가려진 칸':bad.length,bad}
}
module.exports=PAGE
if(require.main===module){
 const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process')
 // 가까이 가야 붙는 실내 모형까지 올라온 뒤에 셈
 const job=[{name:'다가감',noshot:true,day:0,pose:[318,60,0,.6,.35,70],wait:6000},{name:'niche',noshot:true,wait:200,js:'()=>('+PAGE.toString()+')()'}]
 if(process.argv[2]==='--job'){console.log(JSON.stringify(job));process.exit(0)}
 const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),run='/tmp/mg/cue.sh',out='/tmp/niche_'+process.pid
 if(!fs.existsSync(run)||path.dirname(root)!=='/tmp'){console.error('cue.sh 없음 또는 /tmp/wt_* 폴더 아님 → --job 으로 받은 JSON을 shot 도구에 넣으세요');process.exit(2)}
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/job.json',JSON.stringify(job))
 execFileSync('bash',[run,path.basename(root),out,out+'/job.json'],{stdio:'ignore'})
 const line=fs.readFileSync(out+'/q_log.txt','utf8').split('\n').filter(l=>l.startsWith('niche js→')).pop()
 if(!line){console.error('화면을 못 읽음: '+out+'/q_log.txt');process.exit(2)}
 const r=JSON.parse(line.slice(line.indexOf('→')+1));console.log(JSON.stringify(r,null,1))
 process.exit(r.error||r['가려진 칸']||r['칸']!==62?1:0)
}
