#!/usr/bin/env node
/* 전 층 승강기 통로의 겹친 면(깜빡이는 점무늬)·안 덮인 콘크리트 띠를 브라우저 없이 셈(광수 12/25).
   쓰기: node tools/lift_face_check.cjs [층 …]   · 다른 폴더: R=/tmp/wt_X node …   · 0건이면 끝값 0
   packs/plaza.js의 lifts18()을 그대로 불러 상자 자리를 읽음.
   ① 겹친 면: 다른 색 상자 두 개의 바깥 면이 2.5 mm 안에 겹치고(두 변 모두 1.5 cm 넘게) 그 앞이 막히지 않은 곳. 승강기 칸 안쪽(통로 벽 안)은 뺌
   ② 안 덮인 띠: 영화관 승강기(EV-C·EV-R)의 바깥 네 면을 2 cm 칸으로 쏘아 처음 닿는 것이 진회색 콘크리트인 곳. 맞붙은 다른 승강기 쪽은 뺌 */
const fs=require('fs'),vm=require('vm'),R=(process.env.R||require('path').join(__dirname,'..'))+'/lab/gpt/a26/'
const c={console,Math,performance};c.window=c.self=c.globalThis=c;vm.createContext(c)
vm.runInContext('var module,exports,define;'+fs.readFileSync(R+'B5/src/three.js','utf8'),c)
vm.runInContext(fs.readFileSync(R+'packs/glass26.js','utf8'),c);let s=fs.readFileSync(R+'packs/plaza.js','utf8');s=s.slice(s.indexOf('\nfunction lifts18('));s=s.slice(0,s.indexOf('\nwindow.Show18='))
vm.runInContext(s+'\n;window.lifts18=lifts18',c)
const T=c.THREE,LV=process.argv.slice(2),all=LV.length?LV:['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>i+1+'F')]
const DARK=new Set(['3e4248','474b50','39393a','3f4042'])
let total=0
const TIMES=[0,7,31,83,151]   // 문이 열린 때·닫힌 때를 여러 번 봄
for(const level of all)for(const at of TIMES){
 const scene=new T.Group(),S=c.lifts18.survey(level),api=c.lifts18(T,level,scene,{});api?.tick?.(at,false)
 const base=S.heights[S.index],off=S.index<5?0:1,box=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),z=new T.Vector3(),e=new T.Euler(),col=new T.Color()
 scene.traverse(o=>{if(!o.isInstancedMesh||o.material.transparent||!/EV · car/.test(o.name))return
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);m.decompose(p,q,z);e.setFromQuaternion(q,'YXZ')
   if(z.y<.0005||Math.abs(e.z)>.001||Math.abs(e.x)>.001)continue
   const k=Math.abs(Math.sin(e.y));if(k>.001&&k<.999)continue
   const W=k>.5?z.z:z.x,D=k>.5?z.x:z.z;o.getColorAt?.(i,col);col.fromArray(o.instanceColor.array,i*3)
   box.push({l:[p.x-W/2,p.y-z.y/2,p.z-D/2],h:[p.x+W/2,p.y+z.y/2,p.z+D/2],c:col.clone().convertLinearToSRGB().getHexString()})
  }})
 const out=[]
 for(const s of S.shafts){
  const [l,t,r,b]=s.bay,near=box.filter(o=>o.h[0]>l-.3&&o.l[0]<r+.3&&o.h[2]>t-.3&&o.l[2]<b+.3)
  const inner=(x,y,z)=>x>l+.13&&x<r-.13&&z>t+.13&&z<b-.13
  const inBox=(P,me)=>near.some(o=>!me.includes(o)&&P.every((v,i)=>v>o.l[i]&&v<o.h[i]))
  const found=new Map()
  for(let ax=0;ax<3;ax++)for(const side of ['l','h'])for(let i=0;i<near.length;i++)for(let j=i+1;j<near.length;j++){
   const A=near[i],B=near[j];if(A.c===B.c||Math.abs(A[side][ax]-B[side][ax])>.0025)continue
   const [u,v]=[0,1,2].filter(k=>k!==ax),a=[Math.max(A.l[u],B.l[u]),Math.max(A.l[v],B.l[v])],d=[Math.min(A.h[u],B.h[u]),Math.min(A.h[v],B.h[v])]
   if(d[0]-a[0]<.015||d[1]-a[1]<.015)continue
   let open=0
   for(const f of [.1,.5,.9])for(const g of [.1,.5,.9]){
    const P=[0,0,0];P[ax]=(side==='h'?Math.max(A.h[ax],B.h[ax])+.004:Math.min(A.l[ax],B.l[ax])-.004);P[u]=a[0]+(d[0]-a[0])*f;P[v]=a[1]+(d[1]-a[1])*g
    if(P[1]<(off?0:base)+.01||inner(...P))continue
    if(!inBox(P,[A,B]))open++
   }
   if(open){const k=A.c+'/'+B.c+'/'+ax+side;const w=[d[0]-a[0],d[1]-a[1]];const f=found.get(k);if(!f||w[0]*w[1]>f[0]*f[1])found.set(k,w)}
  }
  for(const [k,w] of found)out.push(['겹친 면',s.id,k,w.map(v=>v.toFixed(3)).join('×')])
  if(/^EV-[CR]/.test(s.id)&&(S.index===4||S.index===5||/^EV-C/.test(s.id)&&S.index<8)){   // 4층부터·EV-R 위층은 건물 벽(service lift)이 감쌈
   const lo=S.index===5?.02:S.index===4?base+.02:.02-base,hi=S.index<=5?lo+3.4:10.7-base
   for(const [ax,sg] of [[0,-1],[0,1],[2,-1],[2,1]]){
    const w=ax?0:2,A=s.bay[w?1:0],B=s.bay[w?3:2],face=ax?(sg<0?t:b):(sg<0?l:r)
    if(S.shafts.some(o=>o!==s&&Math.abs((ax?(sg<0?o.bay[3]:o.bay[1]):(sg<0?o.bay[2]:o.bay[0]))-face)<.05&&(ax?o.bay[0]<r&&o.bay[2]>l:o.bay[1]<b&&o.bay[3]>t)))continue
    let bad=0,n=0
    for(let u=A+.01;u<B;u+=.02)for(let y=lo;y<hi;y+=.1){
     let best=null
     for(const o of near)if(u>o.l[w]&&u<o.h[w]&&y>o.l[1]&&y<o.h[1]){const d=sg>0?o.h[ax]:-o.l[ax];if(!best||d>best[0])best=[d,o.c]}
     n++;if(best&&DARK.has(best[1]))bad++
    }
    if(bad)out.push(['안 덮인 진회색',s.id,(ax?'남북':'동서')+(sg>0?'+':'-'),(100*bad/n).toFixed(1)+'%'])
   }
  }
 }
 total+=out.length;if(out.length||!at)console.log(level,at+"초",'승강기',S.shafts.length,'상자',box.length,'→',out.length+'건');for(const o of out)console.log('   X',...o)
}
console.log('모두',total,'건');process.exit(total?1:0)
