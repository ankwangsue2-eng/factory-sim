#!/usr/bin/env node
/* 8층 하늘 마당과 쉼터 두 곳(중정 카페 코어 지붕)에서 사람이 걷는 자리: 게임이 그리는 모양(commons.js terrace195A)을 화면 없이 그대로 만들어
   10 cm 칸마다 바닥 높이를 읽고, 바닥이 없는 칸(난간 밖·계단 구멍) · 물건이 있는 칸(바닥 위 5 cm~1.8 m) · 턱(이웃 칸과 4 cm 넘게 차이)을 막는다. 손으로 적는 자리 0.
   쓰기: require('./people_sky.cjs')(a26 폴더) → {solid:[[x,z,w,d,h]…], rise:[[x0,z0,x1,z1,서쪽 높이,동쪽 높이]…], chairs:[…]} (게임 좌표, 높이는 34.7 기준) · 그림: node tools/people_sky.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm')
const {sandbox}=require('./people_touch.cjs')
module.exports=function(A26){
 const e=sandbox(),h=fs.readFileSync(path.join(A26,'index.html'),'utf8'),k=h.indexOf('{',h.indexOf('window.JYP_DATA='));let d=0,q=false,m=k
 for(;;m++){const c=h[m];if(q){if(c==='\\')m++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d)break}
 e.JYP_DATA=JSON.parse(h.slice(k,m+1));e.urinal26=()=>[]
 vm.runInContext(fs.readFileSync(path.join(A26,'packs/sign26.js'),'utf8'),e)
 let s=fs.readFileSync(path.join(A26,'packs/commons.js'),'utf8');const hook='window.buildRoofYard=buildRoofYard'
 if(s.split(hook).length!==2)throw Error('commons.js 에서 buildRoofYard 를 못 찾음')
 s=s.replace(hook,()=>hook+';window.KIT26=kit11;window.SKY26=terrace195A')
 vm.runInContext('globalThis.T=globalThis.THREE||THREE',e);try{vm.runInContext(s,e)}catch(x){if(!e.SKY26)throw x}
 const {sky,T}=vm.runInContext(`(()=>{const C=KIT26('roof');C.THREE??=T;C.scene.position.y=.3;const sky=SKY26(C);C.scene.updateMatrixWorld(true);return {sky,T}})()`,e)
 const S=.1,X0=281.9,Z0=-60.5,W=362,H=390,BASE=34.7,floor=new Float32Array(W*H).fill(-9),top=new Float32Array(W*H),v=new T.Vector3(),M=new T.Matrix4(),tris=[]
 const HANG=/^(회랑|해질녘|밤)/ // 7층 통로·불빛 줄은 바닥도 물건도 아님
 // 도면 좌표(원점 0,0)로 그려져 있으면 게임 좌표로 옮김
 sky.root.updateMatrixWorld(true);v.setFromMatrixPosition(sky.root.matrixWorld);const OX=v.x>200?0:260,OZ=v.x>200?0:18
 sky.root.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position||HANG.test(o.name))return
  const g=(sky.lods.find(l=>l[0]===o)||[])[2]||o.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count
  for(let c=0;c<(o.isInstancedMesh?o.count:1);c++){M.copy(o.matrixWorld);if(o.isInstancedMesh){const L=new T.Matrix4();o.getMatrixAt(c,L);M.multiply(L)}
   for(let i=0;i+2<n;i+=3){const t=[0,1,2].map(j=>{v.fromBufferAttribute(P,I?I.getX(i+j):i+j).applyMatrix4(M);return [v.x+OX,v.z+OZ,v.y-BASE]});tris.push(t)}}})
 if(tris.length<1e4)throw Error('하늘 마당 모양이 비었음 '+tris.length)
 const each=(p,fn)=>{const m=Math.max(1,Math.ceil(Math.max(...[[0,1],[1,2],[2,0]].map(([a,b])=>Math.hypot(...p[a].map((w,i)=>w-p[b][i]))))/.045))
  for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const a=i/m,b=j/m,c=1-a-b,x=Math.floor((a*p[0][0]+b*p[1][0]+c*p[2][0]-X0)/S),z=Math.floor((a*p[0][1]+b*p[1][1]+c*p[2][1]-Z0)/S);if(x>=0&&z>=0&&x<W&&z<H)fn(z*W+x,a*p[0][2]+b*p[1][2]+c*p[2][2])}}
 // 바닥 = 거의 눕고(비탈 1/12 까지) 높이 -2~+13 cm 인 면 가운데 가장 높은 것. 8층 북쪽 복도 끝은 유리문 안쪽까지만 봄
 for(const p of tris){const [a,b,c]=p,u=b.map((w,i)=>w-a[i]),w=c.map((q,i)=>q-a[i]),nx=u[1]*w[2]-u[2]*w[1],nz=u[2]*w[0]-u[0]*w[2],ny=u[0]*w[1]-u[1]*w[0],l=Math.hypot(nx,ny,nz);if(l<1e-9||Math.abs(ny)/l<.99)continue
  const hs=p.map(q=>q[2]);if(Math.min(...hs)<-.02||Math.max(...hs)>.13||l/2<.02&&Math.max(...hs)>.03&&Math.max(...hs)<.1)continue
  each(p,(i,y)=>{floor[i]=Math.max(floor[i],y)})}
 for(const p of tris){const hs=p.map(q=>q[2]);if(Math.max(...hs)<.05||Math.min(...hs)>1.95)continue
  each(p,(i,y)=>{const f=floor[i]>-1?floor[i]:0;if(y>f+.05&&y<f+1.8)top[i]=Math.max(top[i],y-f)})}
 // 넘겨줄 바닥 높이: 자료(caps·roofs·ramps)에서, 실제 그린 바닥과 1.5 cm 안으로 맞는지 여기서 검사
 const D=sky.data,cap=+(D.capH+.012).toFixed(3),rise=[],put=(x0,x1,y0,y1,a,b=a)=>rise.push([260+Math.min(x0,x1),18-y1,260+Math.max(x0,x1),18-y0,x0<x1?a:b,x0<x1?b:a].map(q=>+q.toFixed(3)))
 for(const [a,b,y,z] of [...D.roofs,...D.caps])put(a,b,y,z,cap)
 for(const [a,b] of D.pads)put(a,b,52,53.9,cap)
 for(const [a,b,y,z] of D.ramps)put(a,b,y,z,.012,cap)
 // 남북으로 기운 경사로는 0.2 m 띠로 잘게(엔진 바닥 높이는 동서로만 기울 수 있음)
 for(const [a,b,y,z] of D.slopes)for(let i=0;i<8;i++)put(a,b,y+(z-y)*i/8,y+(z-y)*(i+1)/8,cap+(.012-cap)*(i+.5)/8)
 const at=(x,z)=>{for(const [a,b,c,d,p,q] of rise)if(x>=a&&x<=c&&z>=b&&z<=d)return p+(q-p)*(x-a)/(c-a);return .012}
 let far=0,worst=0;const shut=new Uint8Array(W*H)
 for(let x=0;x<W;x++)shut[x]=shut[(H-1)*W+x]=1;for(let z=0;z<H;z++)shut[z*W]=shut[z*W+W-1]=1
 for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++){const i=z*W+x;if(floor[i]<-1){shut[i]=1;continue}if(top[i])shut[i]=1
  for(const j of [i-1,i+1,i-W,i+W])if(floor[j]>-1&&Math.abs(floor[j]-floor[i])>.04){shut[i]=1}
  }
 // 아치 다리 밖(북쪽 매장 복도)은 층 모형 몫: 다리 폭 x 32.5~47.5 와 데크·쉼터만 봄
 const mine=(X,Z)=>{const x=X-260,y=18-Z;return y>=61.95?x>32.45&&x<47.55:y>=52?x>22.5&&x<57.5:D.roofs.some(([a,b])=>x>a-.05&&x<b+.05)}
 for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(!mine(X0+(x+.5)*S,Z0+(z+.5)*S))shut[z*W+x]=0
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){const i=z*W+x,X=X0+(x+.5)*S,Z=Z0+(z+.5)*S;if(shut[i]||!mine(X,Z)||Z>-22.05)continue;const g=Math.abs(at(X,Z)-floor[i]);worst=Math.max(worst,g);if(g>.02){far++;if(process.env.LOG)console.log((X-260).toFixed(2),(18-Z).toFixed(2),floor[i].toFixed(3),at(X,Z).toFixed(3))}}
 // 앉는 자리: 그리는 목록 그대로. [도면 x, y, 앉아 보는 쪽(도면), 폭, 깊이, 앉는 높이, 이름, 등받이가 있어 옆으로 앉나]
 const chairs=[],sit=(x,y,u,v,w,d,h,label)=>chairs.push({x:260+x,z:18-y,a:Math.atan2(u,-v),w,d,h,label})
 for(const [x,y] of D.duo)for(const s of [1,-1])sit(x,y+.829*s,0,-s,.50,.50,.455,'쉼터 2인 탁자 의자')
 for(const [x,y] of D.nook){for(const s of [-1,1])sit(x+.50,y+.35*s,-1,0,.70,.56,.395,'쉼터 낮은 소파');for(const s of [-1,1])sit(x-.524,y+.617*s,1,0,.56,.56,.377,'쉼터 둥근 의자')}
 for(const [l,u] of [[D.armE,1],[D.armW,-1]])for(const [x,y] of l)sit(x,y,u,0,.70,.80,.38,'쉼터 자두색 라운지 의자')
 for(const [x,y] of D.bistro)for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]])sit(x+.829*u,y+.829*v,-u,-v,.50,.50,.455,'하늘 마당 비스트로 의자')
 // 의자 자리는 엔진이 임자 있는 물건으로 따로 막음(앉는 사람만 들어감)
 for(const c of chairs){const C=Math.cos(c.a),N=Math.sin(c.a);for(let z=0;z<H;z++)for(let x=0;x<W;x++){const p=X0+(x+.5)*S-c.x,q=Z0+(z+.5)*S-c.z;if(Math.abs(p*C-q*N)<c.w/2+.11&&Math.abs(p*N+q*C)<c.d/2+.11)shut[z*W+x]=0}}
 const solid=[],used=new Uint8Array(W*H);for(let z=0;z<H;z++)for(let x=0;x<W;x++){if(!shut[z*W+x]||used[z*W+x])continue
  let w=1;while(x+w<W&&shut[z*W+x+w]&&!used[z*W+x+w])w++
  let t=1;for(;z+t<H;t++){let ok=true;for(let i=0;i<w;i++)if(!shut[(z+t)*W+x+i]||used[(z+t)*W+x+i]){ok=false;break}if(!ok)break}
  let y=.2;for(let j=0;j<t;j++)for(let i=0;i<w;i++){used[(z+j)*W+x+i]=1;y=Math.max(y,top[(z+j)*W+x+i])}
  solid.push([X0+(x+w/2)*S,Z0+(z+t/2)*S,w*S,t*S,y])}
 return {solid,rise,chairs,data:D,floor,top,shut,W,H,S,X0,Z0,check:{far,worst}}
}
if(require.main===module){const r=module.exports(path.join(__dirname,'../lab/gpt/a26'));console.log('막는 네모',r.solid.length,'· 의자',r.chairs.length,'· 바닥 높이 어긋난 칸(2 cm 넘게)',r.check.far,'가장 큰 차이',r.check.worst.toFixed(3));console.log('줄 조명',JSON.stringify(r.data.lights.map(l=>l.map(v=>+v.toFixed(2)))))
 for(let z=0;z<r.H;z+=3){let l='';for(let x=0;x<r.W;x+=2){let f=-9,t=0,s=0;for(let a=0;a<3&&z+a<r.H;a++)for(let b=0;b<2&&x+b<r.W;b++){const i=(z+a)*r.W+x+b;f=Math.max(f,r.floor[i]);t=Math.max(t,r.top[i]);s|=r.shut[i]}l+=t?'o':s?(f<-1?' ':'x'):f<-1?' ':f>.08?'^':f>.03?'/':'.'}console.log(l)}}
