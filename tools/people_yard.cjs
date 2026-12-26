#!/usr/bin/env node
/* 4층 가운데 마당에서 사람이 걸으면 안 되는 자리: 게임이 그리는 마당·테라스 카페·승강기 모양(commons.js buildRoofYard)을
   화면 없이 그대로 만들어, 바닥에서 5 cm~1.8 m 사이에 무언가 있는 칸(10 cm)을 네모로 묶어 돌려준다. 손으로 적는 자리 0.
   잔디 언덕·휠체어 비탈·무대처럼 바닥보다 높은 곳도 모두 막힘(사람은 평평한 바닥만 걸음).
   쓰기: require('./people_yard.cjs')(a26 폴더) → [[x,z,w,d,h]…] (게임 좌표) · 그림: node tools/people_yard.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm')
const {sandbox}=require('./people_touch.cjs')
module.exports=function(A26,skip=null){// skip(x,z) = 자동문이 열리는 자리(닫힌 유리 문짝을 막힘으로 안 셈)
 const e=sandbox(),h=fs.readFileSync(path.join(A26,'index.html'),'utf8'),k=h.indexOf('{',h.indexOf('window.JYP_DATA='));let d=0,q=false,m=k
 for(;;m++){const c=h[m];if(q){if(c==='\\')m++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d)break}
 e.JYP_DATA=JSON.parse(h.slice(k,m+1));e.urinal26=()=>[]
 // 계단 도구는 index.html 안에 있음: 그 묶음만 떼어 먼저 돌림
 {const i=h.indexOf('window.Stair1910={lowWall'),a=h.lastIndexOf("const LEVELS=['B5'",i),b=h.indexOf('\n})()',i);if(i<0||a<0)throw Error('index.html 에서 Stair1910 을 못 찾음')
  vm.runInContext("(()=>{'use strict'\n"+h.slice(a,b)+'\n})()',e)}
 let s=fs.readFileSync(path.join(A26,'packs/commons.js'),'utf8');const hook='window.buildRoofYard=buildRoofYard'
 if(s.split(hook).length!==2)throw Error('commons.js 에서 buildRoofYard 를 못 찾음')
 s=s.replace(hook,()=>hook+';window.KIT26=kit11')
 vm.runInContext('globalThis.T=globalThis.THREE||THREE',e);try{vm.runInContext(s,e)}catch(x){if(!e.KIT26)throw x}// 뒤쪽 화면용 부분은 없어도 됨
 const {group,T}=vm.runInContext(`(()=>{const C=KIT26('roof');C.THREE??=T;C.floor12=4;buildRoofYard(C.scene,{C,exterior:false,floor:4});C.scene.updateMatrixWorld(true);return {group:C.scene,T}})()`,e)
 const S=.1,X0=278,Z0=-46,W=440,H=620,g=new Float32Array(W*H),v=new T.Vector3(),base=17
 let n=0;group.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;const P=o.geometry.attributes.position,I=o.geometry.index,N=I?I.count:P.count
  const at=k=>{v.fromBufferAttribute(P,I?I.getX(k):k).applyMatrix4(o.matrixWorld);return [v.x,v.z,v.y-base]}
  for(let k=0;k+2<N;k+=3){const p=[at(k),at(k+1),at(k+2)],hs=p.map(q=>q[2]);if(Math.max(...hs)<.05||Math.min(...hs)>1.8)continue;n++
   const m=Math.max(1,Math.ceil(Math.max(...[[0,1],[1,2],[2,0]].map(([a,b])=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1],p[a][2]-p[b][2])))/.06))
   for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const a=i/m,b=j/m,c=1-a-b,y=a*p[0][2]+b*p[1][2]+c*p[2][2];if(y<.05||y>1.8)continue
    const x=Math.floor((a*p[0][0]+b*p[1][0]+c*p[2][0]-X0)/S),z=Math.floor((a*p[0][1]+b*p[1][1]+c*p[2][1]-Z0)/S);if(x>=0&&z>=0&&x<W&&z<H)g[z*W+x]=Math.max(g[z*W+x],y)}}})
 if(n<1e4)throw Error('4층 마당 모양이 비었음 '+n)
 if(skip)for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(g[z*W+x]&&skip(X0+(x+.5)*S,Z0+(z+.5)*S))g[z*W+x]=0
 // 칸을 큰 네모부터 묶음
 const out=[],used=new Uint8Array(W*H);for(let z=0;z<H;z++)for(let x=0;x<W;x++){if(!g[z*W+x]||used[z*W+x])continue
  let w=1;while(x+w<W&&g[z*W+x+w]&&!used[z*W+x+w])w++
  let t=1;for(;z+t<H;t++){let ok=true;for(let i=0;i<w;i++)if(!g[(z+t)*W+x+i]||used[(z+t)*W+x+i]){ok=false;break}if(!ok)break}
  let y=0;for(let j=0;j<t;j++)for(let i=0;i<w;i++){used[(z+j)*W+x+i]=1;y=Math.max(y,g[(z+j)*W+x+i])}
  out.push([X0+(x+w/2)*S,Z0+(z+t/2)*S,w*S,t*S,y])}
 return Object.assign(out,{grid:g,W,H})
}
if(require.main===module){const r=module.exports(path.join(__dirname,'../lab/gpt/a26'));console.log('막는 네모',r.length);for(let z=0;z<r.H;z+=5){let l='';for(let x=0;x<r.W;x+=3){let y=0;for(let a=0;a<5&&z+a<r.H;a++)for(let b=0;b<3&&x+b<r.W;b++)y=Math.max(y,r.grid[(z+a)*r.W+x+b]);l+=!y?'.':y<.5?'-':y<1?'o':'#'}console.log(l)}}
