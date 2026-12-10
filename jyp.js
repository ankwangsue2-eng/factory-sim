// 이웃 사옥(jyp.js) — 2026-12-10. JYP 말굽 곡선 사옥(shape.json v3 허가안) 겉모양만, 공장 동쪽 약 300 m 이웃 부지.
// 안 들어감(사람·차 길 없음). 공장 길찾기 격자(NAVG x -66~160)·큰길(x 166까지)·2동 트럭 생성 자리(x 166~180)·마스터플랜(동쪽 끝 x 152) 밖.
// 모양 자료: jyp_data.js(tools/jyp_pack.js가 /home/claude/ws/JYP/render/model.js에서 사옥 부지만 골라 줄인 것, 약 60KB).
// 만드는 법은 JYP/render/scene.js를 옮겨 왔고, 폰 속도 때문에 바꾼 것:
//  - 층 줄·창은 건물 높이 전체를 한 장에 그린 작은 캔버스 텍스처(층 높이가 달라도 줄이 층에 맞음) → 벽 한 칸 = 네모 1개.
//  - 재질별로 한 덩어리(직접 합침), 나무·사람·기둥·가로등은 InstancedMesh. 그림자 안 만들고 안 받음, 진짜 빛·반사 없음.
//  - 거리 단계 3개(LOD): 가까이(전부) · 중간(합친 가벼운 판 + 단순 나무) · 멀리(껍데기 + 바닥만). 화면 밖·카메라 뒤면 통째로 숨김.
//  - 가까이 단계는 처음 쓸 때(또는 열고 8초 뒤 한가할 때) 만듦 → 처음 로딩 거의 그대로.
//  - 안개 안 씀(fog:false, 광수 '또렷하게'). 낮밤은 시뮬 해·하늘빛이 그대로 비추고, 밤엔 창 몇 층·로비·가로등만 은은히(발광 텍스처).
// 자리: 부지 원점(자료 0,0) = 시뮬 (OX, OZ). 자료 좌표 x 동·y 북·z 위 → 시뮬 X = x+OX, Y = z, Z = -y+OZ.
(function(){
'use strict';
const OX=260,OZ=18,HT=80;/* 건물 중심(자료 40,33) = 시뮬 (300, -15) — 1공장 가운데에서 약 300 m */
window.JYP={OX,OZ,center:{x:OX+40,z:OZ-33},stat:{}};
const boot=()=>{if(/[?&]nojyp/.test(location.search))return;/* 시험: ?nojyp 면 안 만듦(전·후 비교) */const S=window.SIM;if(!S||!S.scene||!S.cam||!S.ctl||!window.JYP_DATA){setTimeout(boot,300);return}try{init(S)}catch(e){console.warn('jyp',e)}};boot();
function init(S){
const T=S.THREE,D=window.JYP_DATA,ST=JYP.stat;const t0=performance.now();
// ---------- 작은 도구 ----------
const rng=seed=>{let s=seed>>>0||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)};
const cvT=(w,h,draw,rep,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);return t};
const LV=D.levels;
// 건물 높이 전체(0~HT m)를 세로 한 장에: 층마다 칸 색·띠. u = 둘레 24 m(1.5 m 칸 16개), v = z/HT
function facade(W,H,seed,floorFn){return cvT(W,H,(g,w,h)=>{const r=rng(seed);const py=z=>h-z/HT*h;g.fillStyle='#000';g.fillRect(0,0,w,h);
 for(let f=0;f<LV.length;f++){const z0=LV[f],z1=f<LV.length-1?LV[f+1]:HT;floorFn(g,w,py(z1),py(z0)-py(z1),r,f)}})}
const TX={};
TX.out=facade(128,1024,51,(g,w,y,fh,r)=>{for(let i=0;i<16;i++){const k=.92+r()*.1;const gr=g.createLinearGradient(0,y,0,y+fh);gr.addColorStop(0,`rgb(${118*k|0},${146*k|0},${170*k|0})`);gr.addColorStop(1,`rgb(${86*k|0},${114*k|0},${140*k|0})`);g.fillStyle=gr;g.fillRect(i*w/16,y,w/16,fh)}
 g.fillStyle='rgb(246,248,250)';g.fillRect(0,y+fh*.91,w,Math.max(2,fh*.09));g.fillStyle='rgba(236,240,245,.9)';g.fillRect(0,y+fh*.47,w,Math.max(1,fh*.03));g.fillStyle='rgba(70,84,100,.6)';for(let i=0;i<16;i++)g.fillRect(i*w/16,y,1,fh)});
TX.inn=facade(128,1024,57,(g,w,y,fh,r)=>{for(let i=0;i<16;i++){const k=.92+r()*.12;g.fillStyle=`rgb(${140*k|0},${176*k|0},${214*k|0})`;g.fillRect(i*w/16,y,w/16,fh)}
 g.fillStyle='rgb(252,252,250)';g.fillRect(0,y+fh*.74,w,fh*.26);g.fillStyle='rgba(60,80,110,.6)';for(let i=0;i<16;i++)g.fillRect(i*w/16,y,1,fh*.74)});
// 밤 창 불빛: 층마다 칸 72% 켜짐(따뜻한 색 75%), 띠 부분은 꺼짐. 지하·지붕 위 없음
TX.em=facade(64,512,47,(g,w,y,fh,r,f)=>{if(f>=LV.length-1)return;const fl=r()<.3?.55:.06;/* 밤에 켜진 층은 몇 개만(층의 약 30%가 절반쯤 켜짐, 나머지는 드문드문) */for(let i=0;i<16;i++){if(r()>fl)continue;const warm=r()<.85,k=.5+r()*.5;g.fillStyle=warm?`rgba(255,${200*k+20|0},${130*k+10|0},1)`:'rgba(225,235,245,1)';g.globalAlpha=k;g.fillRect(i*w/16+1,y+fh*.1,w/16-2,fh*.62);g.globalAlpha=1}});
TX.em.repeat.set(1,1);
TX.panel=cvT(64,64,(g,w,h)=>{g.fillStyle='rgb(150,158,170)';g.fillRect(0,0,w,h);g.fillStyle='rgb(96,104,114)';g.fillRect(0,0,w,2);g.fillRect(0,0,1,h)});
TX.lobby=cvT(256,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgb(255,214,150)');gr.addColorStop(1,'rgb(170,120,72)');g.fillStyle=gr;g.fillRect(0,0,w,h);const r=rng(83);for(let i=0;i<8;i++)if(i%3!==1)for(let k=0;k<10;k++){const c=120+r()*30;g.fillStyle=`rgb(${c+18|0},${c-14|0},${c-52|0})`;g.fillRect(i*w/8+k*w/80,0,w/80-1,h)}g.fillStyle='rgb(118,86,56)';for(let i=0;i<8;i++)g.fillRect(i*w/8,0,w/8*.06,h);g.fillRect(0,0,w,h*.05);g.fillRect(0,h*.95,w,h*.05)});
TX.wood=cvT(64,64,(g,w,h)=>{const r=rng(21),n=8;for(let i=0;i<n;i++){const k=r()*24;g.fillStyle=`rgb(${150+k|0},${108+k*.8|0},${74+k*.5|0})`;g.fillRect(0,i*h/n,w,h/n-1)}g.fillStyle='rgba(60,40,25,.6)';for(let i=0;i<n;i++)g.fillRect(0,(i+1)*h/n-1,w,1)},[1/2.4,1/2.4]);
TX.plaza=cvT(128,128,(g,w,h)=>{const r=rng(17),n=4;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=205+r()*22|0;g.fillStyle=`rgb(${k},${k-6},${k-14})`;g.fillRect(i*w/n,j*h/n,w/n,h/n)}g.strokeStyle='rgba(120,110,100,.5)';g.lineWidth=1;for(let j=0;j<=n;j++){g.beginPath();g.moveTo(0,j*h/n);g.lineTo(w,j*h/n);g.stroke();g.beginPath();g.moveTo(j*w/n,0);g.lineTo(j*w/n,h);g.stroke()}},[1/4.8,1/4.8]);
TX.tb=cvT(128,96,(g,w,h)=>{g.fillStyle='rgb(226,214,192)';g.fillRect(0,0,w,h);g.fillStyle='rgb(70,92,110)';g.fillRect(w*.04,h*.2,w*.92,h*.72);const r=rng(61);for(let i=0;i<22;i++){const k=r()*20;g.fillStyle=`rgb(${158+k|0},${108+k|0},${66+k|0})`;g.fillRect(w*.05+i*w*.042,h*.2,Math.max(1,w*.018),h*.72)}g.fillStyle='rgb(236,228,212)';g.fillRect(0,0,w,h*.06)},[1/6,1/4.5]);
TX.tbE=cvT(64,48,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='rgb(255,190,120)';g.fillRect(w*.04,h*.2,w*.92,h*.72);g.fillStyle='#000';for(let i=0;i<11;i++)g.fillRect(w*.05+i*w*.084,h*.2,1,h*.72)},[1/6,1/4.5]);
TX.grass=cvT(128,128,(g,w,h)=>{g.fillStyle='#78925a';g.fillRect(0,0,w,h);const r=rng(5);for(let i=0;i<900;i++){g.fillStyle=`hsl(${85+r()*25},${30+r()*20}%,${30+r()*18}%)`;g.fillRect(r()*w,r()*h,2,2)}},[1/8,1/8]);
TX.road=cvT(64,64,(g,w,h)=>{g.fillStyle='#4a4d52';g.fillRect(0,0,w,h);const r=rng(9);for(let i=0;i<300;i++){const v=60+r()*30|0;g.fillStyle=`rgb(${v},${v},${v+3})`;g.fillRect(r()*w,r()*h,1.5,1.5)}g.fillStyle='rgba(240,240,235,.9)';g.fillRect(w/2-1,0,2,h*.55)},[1,1/6]);
// 재질: 안개 안 씀(fog:false). 그림자 안 만들고 안 받음. 유리 바깥만 Phong(해 반짝임), 나머지 Lambert
const L=o=>new T.MeshLambertMaterial(Object.assign({fog:false},o)),P=o=>new T.MeshPhongMaterial(Object.assign({fog:false},o));
const MAT={
 out:P({map:TX.out,specular:0x5a6878,shininess:70,emissive:0xffffff,emissiveMap:TX.em,emissiveIntensity:0}),
 inn:L({map:TX.inn,emissive:0xffffff,emissiveMap:TX.em,emissiveIntensity:0}),
 lin:L({map:TX.inn,side:T.DoubleSide,emissive:0xffffff,emissiveMap:TX.em,emissiveIntensity:0}),
 rim:P({color:0x3a4658,map:TX.panel,specular:0x404a58,shininess:40}),
 lobby:L({map:TX.lobby,emissive:0xffc080,emissiveMap:TX.lobby,emissiveIntensity:.15}),
 wood:L({map:TX.wood,color:0xc9a27a,emissive:0xb07038,emissiveIntensity:0}),
 col:L({color:0x7a5636}),plaza:L({map:TX.plaza,color:0xd8d4cc}),tb:L({map:TX.tb,emissive:0xffffff,emissiveMap:TX.tbE,emissiveIntensity:0}),
 vc:L({vertexColors:true}),grass:L({map:TX.grass}),road:L({map:TX.road}),
 leaf:L({vertexColors:true}),bark:L({color:0x5d4636}),body:L({color:0xffffff}),head:L({color:0x4a3426}),
 pole:L({color:0x3a3d40}),lampH:L({color:0x333333,emissive:0xffd9a0,emissiveIntensity:0}),
 railG:L({color:0xcfe6ee,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}),railH:L({color:0xe0e0e0}),
};
ST.texKB=Object.values(TX).reduce((a,t)=>a+t.image.width*t.image.height*4/1024,0)|0;
// ---------- 기하 모으기(재질별 한 덩어리) ----------
function Acc(){return{p:[],n:[],u:[],c:[]}}
function toGeo(a){if(!a.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));if(a.u.length)g.setAttribute('uv',new T.Float32BufferAttribute(a.u,2));if(a.c.length)g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));g.computeBoundingSphere();return g}
function addGeo(a,g,col,keepUv){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++){a.p.push(P.getX(i),P.getY(i),P.getZ(i));a.n.push(N.getX(i),N.getY(i),N.getZ(i));if(keepUv&&U)a.u.push(U.getX(i),U.getY(i));if(col)a.c.push(col.r,col.g,col.b)}}
// 네모(바깥 법선 NA·NB 쪽이 앞면)
function quad(a,A,B,C,Dd,NA,NB,uA,uB,vA,vB){const e1x=B[0]-A[0],e1z=B[2]-A[2];const ok=(-e1z*NA[0]+e1x*NA[2])>0;
 const V=ok?[[A,NA,uA,vA],[B,NB,uB,vA],[C,NB,uB,vB],[A,NA,uA,vA],[C,NB,uB,vB],[Dd,NA,uA,vB]]:[[A,NA,uA,vA],[C,NB,uB,vB],[B,NB,uB,vA],[A,NA,uA,vA],[Dd,NA,uA,vB],[C,NB,uB,vB]];
 for(const [p,n,u,v] of V){a.p.push(p[0],p[1],p[2]);a.n.push(n[0],n[1],n[2]);if(uA!==undefined)a.u.push(u,v)}}
const mesh=(g,m,par)=>{if(!g)return null;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=false;o.matrixAutoUpdate=false;o.updateMatrix();par.add(o);return o};
function inst(geo,mat,list,setM,par,colFn){if(!list.length)return null;const im=new T.InstancedMesh(geo,mat,list.length);const m4=new T.Matrix4(),c=new T.Color();let bx=new T.Box3();
 list.forEach((t,i)=>{setM(m4,t,i);im.setMatrixAt(i,m4);bx.expandByPoint(new T.Vector3().setFromMatrixPosition(m4));if(colFn){colFn(c,t,i);im.setColorAt(i,c)}});
 geo.computeBoundingSphere();const s=new T.Sphere();bx.getBoundingSphere(s);s.radius+=geo.boundingSphere.radius*2.5+2;geo.boundingSphere=s;/* r147 InstancedMesh는 기본 모양 구만 보고 잘라내므로 모든 개체를 덮게 */
 im.castShadow=im.receiveShadow=false;im.matrixAutoUpdate=false;im.updateMatrix();par.add(im);return im}
// ---------- 말굽 고리 껍데기 ----------
const RIM=D.rim,RR=D.rimR,AR=D.arch,PS=D.passage;
const ap=AR.prof;const archZ=x=>{if(x<=AR.x0||x>=AR.x1)return null;let lo=1e9,hi=-1e9;for(let i=0;i<ap.length;i++){const a=ap[i],b=ap[(i+1)%ap.length];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0]){const z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);lo=Math.min(lo,z);hi=Math.max(hi,z)}}return lo<hi?[lo,hi]:null};
const cuts=(x,y)=>{const c=[];if(y>AR.ymin){const a=archZ(x);if(a)c.push(a)}if(y<PS.ymax&&x>PS.x0&&x<PS.x1)c.push([-1,PS.h]);return c};
const isLobby=(x,y)=>y<14||(x>56&&y<34),LOBBY_H=6,REC=3;
const pick=(arr,k)=>arr.filter((_,i)=>i%k===0);
function nrm2(pts){const n=pts.length,r=[];for(let i=0;i<n;i++){const a=pts[(i-1+n)%n],c=pts[(i+1)%n];let nx=c[1]-a[1],ny=-(c[0]-a[0]);const l=Math.hypot(nx,ny)||1;r.push([nx/l,ny/l])}return r}
// 벽 하나(바깥 또는 안쪽): 유리(층 줄 텍스처) + 꼭대기 테두리 띠. 가까이 단계면 1층 들인 로비·나무 처마·기둥
function wall(pts,glass,rim,topOff,det){const n=pts.length,nr=nrm2(pts);let s=0,prevL=null,colAcc=0;
 for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],na=nr[i],nb=nr[(i+1)%n];const Ls=Math.hypot(b[0]-a[0],b[1]-a[1]);const NA=[na[0],0,-na[1]],NB=[nb[0],0,-nb[1]];
  const zt=Math.min(a[2],b[2])-RIM,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;const cs=cuts(mx,my);
  const lob=det&&det.lobby&&isLobby(mx,my),inPass=my<PS.ymax&&mx>PS.x0&&mx<PS.x1;
  let zz=[lob?LOBBY_H:0,zt];for(const c of cs)for(const v of c)if(v>zz[0]&&v<zt)zz.push(v);zz=[...new Set(zz)].sort((p,q)=>p-q);
  for(let k=0;k<zz.length-1;k++){const za=zz[k],zb=zz[k+1],zm=(za+zb)/2;if(cs.some(c=>zm>c[0]&&zm<c[1]))continue;
   quad(glass,[a[0],za,-a[1]],[b[0],za,-b[1]],[b[0],zb,-b[1]],[a[0],zb,-a[1]],NA,NB,s/24,(s+Ls)/24,za/HT,zb/HT)}
  if(det&&det.lobby){const lobNow=lob&&!inPass;
   if(lobNow){const A2=[a[0]-na[0]*REC,a[1]-na[1]*REC],B2=[b[0]-nb[0]*REC,b[1]-nb[1]*REC],H=LOBBY_H;
    quad(det.lobby,[A2[0],0,-A2[1]],[B2[0],0,-B2[1]],[B2[0],H,-B2[1]],[A2[0],H,-A2[1]],NA,NB,s/12,(s+Ls)/12,0,1);
    quad(det.wood,[a[0],H-.8,-a[1]],[b[0],H-.8,-b[1]],[b[0],H,-b[1]],[a[0],H,-a[1]],NA,NB,s,s+Ls,0,.8);/* 나무 처마 앞면 */
    const dn=[0,-1,0];for(const p of [[a[0],H-.8,-a[1]],[B2[0],H-.8,-B2[1]],[b[0],H-.8,-b[1]],[a[0],H-.8,-a[1]],[A2[0],H-.8,-A2[1]],[B2[0],H-.8,-B2[1]]]){det.wood.p.push(...p);det.wood.n.push(...dn);det.wood.u.push(p[0],p[2])}/* 처마 밑(천장) */
    colAcc+=Ls;if(colAcc>7.5){colAcc=0;det.cols.push([a[0],a[1]])}}
   if(prevL!==null&&prevL!==lobNow){/* 로비가 시작·끝나는 곳: 들인 깊이만큼 옆벽(속 빈 고리 안이 안 보이게) */const A2=[a[0]-na[0]*REC,a[1]-na[1]*REC],sd=lobNow?1:-1,tn=[-(b[0]-a[0])/Ls*sd,0,(b[1]-a[1])/Ls*sd];
    quad(det.wood,[a[0],0,-a[1]],[A2[0],0,-A2[1]],[A2[0],LOBBY_H,-A2[1]],[a[0],LOBBY_H,-a[1]],tn,tn,0,REC,0,LOBBY_H)}
   prevL=lobNow}
  quad(rim,[a[0],a[2]-RIM,-a[1]],[b[0],b[2]-RIM,-b[1]],[b[0],b[2]-topOff,-b[1]],[a[0],a[2]-topOff,-a[1]],NA,NB,s/3,(s+Ls)/3,0,(RIM-topOff)/3);
  s+=Ls}}
// 지붕 띠: 바깥 둥근 가장자리(R 2.5) + 평평한 윗면 + 안쪽 둥근 가장자리(R 1.0)
function cap(rows,rim,st){const n=rows.length,R1=RR,R2=1.0;const arc=[0];for(let i=1;i<=n;i++){const a=rows[i-1],b=rows[i%n];arc.push(arc[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
 const strip=fn=>{const rs=[];for(let i=0;i<=n;i++)rs.push(fn(rows[i%n]));const m=rs[0].length,pos=[],uv=[],idx=[];rs.forEach((r,i)=>r.forEach(p=>{pos.push(p[0],p[1],-p[2]);uv.push(arc[i]/3,p[3]/3)}));
  for(let i=0;i<n;i++)for(let k=0;k<m-1;k++){const a=i*m+k,b=(i+1)*m+k;idx.push(a,b,b+1,a,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  let sy=0;const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)sy+=nn.getY(i);if(sy<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}g.setIndex(idx);g.computeVertexNormals()}addGeo(rim,g,null,true)};
 const U=c=>{const dx=c[3]-c[0],dy=c[4]-c[1],W=Math.hypot(dx,dy)||1;return[dx/W,dy/W,W]};
 strip(c=>{const[ux,uy]=U(c);const r=[];for(let k=0;k<=st;k++){const a=k/st*Math.PI/2,d=R1*(1-Math.cos(a));r.push([c[0]+ux*d,c[2]-R1+R1*Math.sin(a),c[1]+uy*d,d])}return r});
 strip(c=>{const[ux,uy,W]=U(c);return[[c[0]+ux*R1,c[2],c[1]+uy*R1,R1],[c[3]-ux*R2,c[5],c[4]-uy*R2,W-R2]]});
 strip(c=>{const[ux,uy,W]=U(c);const r=[];for(let k=st;k>=0;k--){const a=k/st*Math.PI/2,d=W-R2*(1-Math.cos(a));r.push([c[0]+ux*d,c[5]-R2+R2*Math.sin(a),c[1]+uy*d,d])}return r})}
// 아치 안쪽 면(남→북 관통 구멍의 안벽)
function lining(acc){const Ln=D.lining,cx=D.archc[0],cz=D.archc[1];for(let i=0;i<Ln.length-1;i++){const a=Ln[i],b=Ln[i+1];const nA=[cx-a[0],cz-a[1]],nB=[cx-b[0],cz-b[1]];const la=Math.hypot(...nA)||1,lb=Math.hypot(...nB)||1;const NA=[nA[0]/la,nA[1]/la,0],NB=[nB[0]/lb,nB[1]/lb,0];
 const A0=[a[0],a[1],-a[2]],A1=[a[0],a[1],-a[3]],B0=[b[0],b[1],-b[2]],B1=[b[0],b[1],-b[3]];for(const[p,n,u,v]of[[A0,NA,a[2]/24,a[1]/HT],[B0,NB,b[2]/24,b[1]/HT],[B1,NB,b[3]/24,b[1]/HT],[A0,NA,a[2]/24,a[1]/HT],[B1,NB,b[3]/24,b[1]/HT],[A1,NA,a[3]/24,a[1]/HT]]){acc.p.push(...p);acc.n.push(...n);acc.u.push(u,v)}}}
// 남쪽 1층 통로(공원→중정) 양 옆벽: 바깥 선과 안쪽 선 사이
function passSides(acc){const cross=(pts,x)=>{let best=null;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if(a[1]>PS.ymax||b[1]>PS.ymax)continue;if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0]){const y=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);if(best===null||y<best)best=y}}return best};
 for(const [x,s] of [[PS.x0,1],[PS.x1,-1]]){const yo=cross(D.outer,x),yi=cross(D.inner,x);if(yo===null||yi===null)continue;const N=[s,0,0];quad(acc,[x,0,-yo],[x,0,-yi],[x,PS.h,-yi],[x,PS.h,-yo],N,N,yo,yi,0,PS.h)}}
function shell(par,k,st,det){const G={o:Acc(),i:Acc(),r:Acc(),l:Acc()};
 const ko=pick(D.outer.map((p,i)=>i),k);const op=ko.map(i=>D.outer[i]);const rows=ko.map(i=>[...D.outer[i],...D.cap[i]]);
 wall(op,G.o,G.r,RR,det);passSides(det?det.wood:G.r);wall(pick(D.inner,k),G.i,G.r,1.0,null);cap(rows,G.r,st);lining(G.l);
 const ms=[mesh(toGeo(G.o),MAT.out,par),mesh(toGeo(G.i),MAT.inn,par),mesh(toGeo(G.r),MAT.rim,par),mesh(toGeo(G.l),MAT.lin,par)];return ms}
// ---------- 중정 테라스동·광장·화단(기둥꼴) ----------
const PCOL={tbwall:'#d8c9ad',tbslab:'#f3e9d6',orange:'#f07a28',planter:'#d9d4ca',wood:'#a27a52',woodceil:'#a27a52',grass2:'#7fa35a',plaza:'#d2cec6',walk:'#c4bcb0'};
const shapeOf=p=>{const sh=new T.Shape(p.o.map(v=>new T.Vector2(v[0],v[1])));for(const h of p.h)sh.holes.push(new T.Path(h.map(v=>new T.Vector2(v[0],v[1]))));return sh};
const prismGeo=p=>{const z0=Math.max(p.z0,-.05);const g=new T.ExtrudeGeometry(shapeOf(p),{depth:Math.max(.02,p.z1-z0),bevelEnabled:false,curveSegments:2});g.rotateX(-Math.PI/2);g.translate(0,z0,0);return g};
function prisms(par,full,extraWood){const A={tb:Acc(),wood:extraWood||Acc(),plaza:Acc(),vc:Acc()};const c=new T.Color();
 for(const p of D.prisms){const g=prismGeo(p);c.set(PCOL[p.m]||'#ccc');
  if(!full)addGeo(A.vc,g,c,false);else if(p.m==='tbwall')addGeo(A.tb,g,null,true);else if(p.m==='wood'||p.m==='woodceil')addGeo(A.wood,g,null,true);else if(p.m==='plaza'||p.m==='walk')addGeo(A.plaza,g,null,true);else addGeo(A.vc,g,c,false);g.dispose()}
 if(full){mesh(toGeo(A.tb),MAT.tb,par);mesh(toGeo(A.wood),MAT.wood,par);mesh(toGeo(A.plaza),MAT.plaza,par)}mesh(toGeo(A.vc),MAT.vc,par)}
// ---------- 나무·관목·꽃(InstancedMesh) ----------
const shadeY=(g,lo,hi,dark,base)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,c=[];const b=new T.Color(base||'#ffffff');for(let i=0;i<p.count;i++){const t=Math.min(1,Math.max(0,(p.getY(i)-lo)/(hi-lo)));const k=dark+(1-dark)*t;c.push(b.r*k,b.g*k,b.b*k)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g};
function mergeSimple(list){const a=Acc();for(const g of list){const gg=g.index?g.toNonIndexed():g;const C=gg.attributes.color;const P=gg.attributes.position,N=gg.attributes.normal;for(let i=0;i<P.count;i++){a.p.push(P.getX(i),P.getY(i),P.getZ(i));a.n.push(N.getX(i),N.getY(i),N.getZ(i));if(C)a.c.push(C.getX(i),C.getY(i),C.getZ(i));else a.c.push(1,1,1)}}return toGeo(a)}
const TR=D.trees,trees0=TR.filter(t=>t[4]===0||t[4]===2),shrubs=TR.filter(t=>t[4]===1),flowers=TR.filter(t=>t[4]===3);
const leafC=(c,t,i)=>{const r=rng(i*7+3);const pal=[[.27,.45,.15],[.31,.40,.12],[.23,.42,.18]][Math.floor(r()*3)];c.setHSL(pal[0]+(r()-.5)*.04,pal[1]+r()*.1,pal[2]+r()*.05+.12)};
const treeM=(m,t,i,sy)=>{const r=rng(i*13+1);const k=t[3]*(.75+r()*.5);m.compose(new T.Vector3(t[0],t[2],-t[1]),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r()*6.28),new T.Vector3(k,k*(sy||1)*(.9+r()*.25),k))};
function treesNear(par){const R=rng(3);const jit=(g,amt)=>{g=g.toNonIndexed();const p=g.attributes.position,key=new Map();for(let i=0;i<p.count;i++){const kk=p.getX(i).toFixed(3)+','+p.getY(i).toFixed(3)+','+p.getZ(i).toFixed(3);if(!key.has(kk))key.set(kk,1+(R()-.5)*amt);const f=key.get(kk);p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f)}g.computeVertexNormals();return g};
 const parts=[];for(let i=0;i<5;i++){const g=jit(new T.IcosahedronGeometry(.8+R()*.6,0),.45);const a=R()*6.28,rr=i?.5+R()*1.4:0;g.translate(Math.cos(a)*rr,3.4+R()*2.4,Math.sin(a)*rr);parts.push(g)}
 const crown=shadeY(mergeSimple(parts),2.6,6.8,.4);const trunk=new T.CylinderGeometry(.12,.24,4.2,6,1,true);trunk.translate(0,2.1,0);
 inst(crown,MAT.leaf,trees0,(m,t,i)=>treeM(m,t,i),par,leafC);inst(trunk,MAT.bark,trees0,(m,t,i)=>treeM(m,t,i),par);
 const sp=[];for(let i=0;i<2;i++){const s=new T.IcosahedronGeometry(1.0+R()*.3,0);const a=R()*6.28;s.scale(1.15,.75,1.15);s.translate(Math.cos(a)*.6*(i?1:0),.7,Math.sin(a)*.6*(i?1:0));sp.push(s)}/* 관목 덩어리 2개(삼각형 40) — 575그루라 4개면 4만 6천 */
 const shrub=shadeY(mergeSimple(sp),0,1.5,.5);const FC=[0xe85a8a,0xf2c94c,0xb57be0,0xf08a3c,0xffffff];const sf=[...shrubs,...flowers];
 inst(shrub,MAT.leaf,sf,(m,t,i)=>{const k=t[3];if(t[4]===3)m.compose(new T.Vector3(t[0],t[2],-t[1]),new T.Quaternion(),new T.Vector3(k,k*.6,k));else treeM(m,t,i)},par,(c,t,i)=>{if(t[4]===3)c.set(FC[i%FC.length]);else{const r=rng(i*5+9);c.setHSL(.24+(r()-.5)*.03,.42+r()*.1,.3+r()*.06)}})}
function treesMid(par){const g=new T.IcosahedronGeometry(2.2,0);g.translate(0,4.6,0);const tr=new T.CylinderGeometry(.18,.24,3.6,4,1,true);tr.translate(0,1.8,0);
 const one=mergeSimple([shadeY(g,2.6,6.8,.45,'#ffffff'),shadeY(tr,0,4,1,'#4a3a2c')]);/* 줄기 색은 진하게 — 개체 색(초록)과 곱해져 짙은 갈색 */inst(one,MAT.leaf,trees0,(m,t,i)=>treeM(m,t,i),par,leafC)}
// ---------- 사람(움직이지 않는 구경꾼)·가로등·난간·기둥 ----------
function smallNear(par,det){
 const body=new T.CylinderGeometry(.2,.17,1.15,6,1,true);body.translate(0,.75,0);const head=new T.SphereGeometry(.13,6,4);head.translate(0,1.5,0);const COLS=[0x22262b,0xe9e4da,0x5c6f8a,0x8a3b3b,0x2f4a3a,0xc9b48a,0x3b3b55,0xd8d8d8,0x8f7a66,0x1a1a1a];
 const pm=(m,p,i)=>{const k=.9+(i%5)*.04;m.makeScale(k,k,k);m.setPosition(p[0],p[2],-p[1])};inst(body,MAT.body,D.people,pm,par,(c,p)=>c.set(COLS[p[3]%COLS.length]));inst(head,MAT.head,D.people,pm,par);
 const pole=new T.CylinderGeometry(.07,.1,6,5,1,true);pole.translate(0,3,0);const hd=new T.BoxGeometry(.9,.15,.3);hd.translate(.35,6,0);const lm=(m,l)=>m.makeTranslation(l[0],0,-l[1]);
 inst(pole,MAT.pole,D.lamps,lm,par);inst(hd,MAT.lampH,D.lamps,lm,par);
 const cg=new T.CylinderGeometry(.4,.4,LOBBY_H-.8,10,1,true);cg.translate(0,(LOBBY_H-.8)/2,0);inst(cg,MAT.col,det.cols,(m,c)=>m.makeTranslation(c[0],0,-c[1]),par);
 const G=Acc(),H=Acc();for(const r of D.rails){const p=r.p;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,N=[dy/l,0,dx/l];
  quad(G,[a[0],r.z,-a[1]],[b[0],r.z,-b[1]],[b[0],r.z+1.1,-b[1]],[a[0],r.z+1.1,-a[1]],N,N);quad(H,[a[0],r.z+1.1,-a[1]],[b[0],r.z+1.1,-b[1]],[b[0],r.z+1.18,-b[1]],[a[0],r.z+1.18,-a[1]],N,N);
  const up=[0,1,0];quad(H,[a[0],r.z+1.18,-a[1]],[b[0],r.z+1.18,-b[1]],[b[0]+N[0]*.06,r.z+1.18,-b[1]+N[2]*.06],[a[0]+N[0]*.06,r.z+1.18,-a[1]+N[2]*.06],up,up)}}
 const gm=mesh(toGeo(G),MAT.railG,par);if(gm)gm.renderOrder=2;mesh(toGeo(H),MAT.railH,par)}
// ---------- 땅(안개 없음): 부지 둘레 풀밭 + 서쪽 짧은 길 + 건물 밑 옅은 그림자 판 ----------
const uvS=(g,sx,sy)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*sx,u.getY(i)*sy);return g};
const root=new T.Group();root.name='jyp';root.position.set(OX,0,OZ);root.matrixAutoUpdate=false;root.updateMatrix();S.scene.add(root);
const common=new T.Group();common.matrixAutoUpdate=false;root.add(common);
{const gx0=-40,gx1=130,gy0=-62,gy1=130;const g=uvS(new T.PlaneGeometry(gx1-gx0,gy1-gy0),gx1-gx0,gy1-gy0);g.rotateX(-Math.PI/2);g.translate((gx0+gx1)/2,-.05,-(gy0+gy1)/2);mesh(g,MAT.grass,common);
 const r=uvS(new T.PlaneGeometry(9,gy1-gy0),1,gy1-gy0);r.rotateX(-Math.PI/2);r.translate(-24,.01,-(gy0+gy1)/2);mesh(r,MAT.road,common);
 /* 공장 땅 동쪽 끝(x 180)~사옥 풀밭 사이: 공장과 같은 안개 풀밭(멀리 보면 공장 땅과 똑같이 흐려짐) */const c=uvS(new T.PlaneGeometry(OX+gx0-180+.5,160),OX+gx0-180+.5,160);c.rotateX(-Math.PI/2);const lm=new T.MeshLambertMaterial({map:TX.grass});lm.onBeforeCompile=sh=>{/* 서쪽 끝(x 180)은 공장 땅처럼 안개, 동쪽(사옥 풀밭 x 220)으로 갈수록 안개 0 → 이음매 없음 */
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vWX;').replace('#include <fog_vertex>','#include <fog_vertex>\nvWX=(modelMatrix*vec4(transformed,1.0)).x;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWX;').replace('#include <fog_fragment>','#ifdef USE_FOG\nfloat fogF=smoothstep(fogNear,fogFar,vFogDepth)*(1.0-smoothstep(182.0,'+(OX+gx0-2).toFixed(1)+',vWX));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogF);\n#endif')};
 const cm=new T.Mesh(c,lm);cm.position.set((180+OX+gx0)/2,-.06,0);cm.matrixAutoUpdate=false;cm.updateMatrix();S.scene.add(cm);JYP.link=cm;
 const pad=14;let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(const v of D.outer){bx0=Math.min(bx0,v[0]);by0=Math.min(by0,v[1]);bx1=Math.max(bx1,v[0]);by1=Math.max(by1,v[1])}bx0-=pad;by0-=pad;bx1+=pad;by1+=pad;
 const st=cvT(256,256,(gg,W,H)=>{gg.clearRect(0,0,W,H);gg.filter='blur(4px)';gg.fillStyle='rgba(0,0,0,.45)';gg.beginPath();D.outer.forEach((v,i)=>{const x=(v[0]-bx0)/(bx1-bx0)*W,y=(1-(v[1]-by0)/(by1-by0))*H;i?gg.lineTo(x,y):gg.moveTo(x,y)});gg.closePath();gg.fill()});st.wrapS=st.wrapT=T.ClampToEdgeWrapping;
 const sp=new T.PlaneGeometry(bx1-bx0,by1-by0);sp.rotateX(-Math.PI/2);sp.translate((bx0+bx1)/2,.14,-(by0+by1)/2);const so=mesh(sp,new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2}),common);so.renderOrder=1}
// ---------- 단계 만들기 ----------
const LOD={far:new T.Group(),mid:new T.Group(),near:null};
for(const k of ['far','mid']){const g=LOD[k];g.matrixAutoUpdate=false;g.visible=false;root.add(g)}
shell(LOD.far,4,2,null);prisms(LOD.far,false);
shell(LOD.mid,2,3,null);prisms(LOD.mid,false);treesMid(LOD.mid);
ST.buildMs=+(performance.now()-t0).toFixed(1);
function buildNear(){if(LOD.near)return;const t1=performance.now();const g=new T.Group();g.matrixAutoUpdate=false;g.visible=false;
 const det={lobby:Acc(),wood:Acc(),cols:[]};shell(g,1,4,det);mesh(toGeo(det.lobby),MAT.lobby,g);prisms(g,true,det.wood);treesNear(g);smallNear(g,det);root.add(g);LOD.near=g;ST.nearMs=+(performance.now()-t1).toFixed(1)}
const tri=g=>{let n=0;g.traverse(o=>{if(!o.geometry)return;const c=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;n+=o.isInstancedMesh?c*o.count:c});return Math.round(n)};
const calls=g=>{let n=0;g.traverse(o=>{if(o.isMesh)n++});return n};
// 처음 열고 8초 뒤 한가할 때 가까이 단계 미리 만듦(그 전에 가까이 가면 그때 만듦)
setTimeout(()=>{const f=()=>{try{buildNear();ST.tris={far:tri(LOD.far),mid:tri(LOD.mid),near:tri(LOD.near),common:tri(common)};ST.calls={far:calls(LOD.far),mid:calls(LOD.mid),near:calls(LOD.near),common:calls(common)}}catch(e){console.warn('jyp near',e)}};window.requestIdleCallback?requestIdleCallback(f,{timeout:4000}):f()},8000);
// 카메라: 사옥 끝(약 x 340)까지 깊이가 닿게 far만 늘림(직교 카메라라 깊이 정밀도는 거리와 같이 고름 — near -300 그대로)
const cam=S.cam;if(cam.far<700){cam.far=700;cam.updateProjectionMatrix()}
// ---------- 매 프레임: 보이는지·단계·밤 불빛 ----------
const ctr=new T.Vector3(OX+40,30,OZ-33),box=new T.Box3(new T.Vector3(OX-45,-1,OZ-135),new T.Vector3(OX+135,80,OZ+65));
const fr=new T.Frustum(),pm=new T.Matrix4(),fw=new T.Vector3();let cur='',lastN=-1;
function lodStep(){const ctl=S.ctl;cam.updateMatrixWorld();pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);cam.getWorldDirection(fw);
 const behind=ctr.clone().sub(cam.position).dot(fw)<0;/* 직교 카메라는 near가 음수라 카메라 뒤 것도 그려짐 — 사옥이 카메라 뒤면 숨김(앞의 공장 위에 겹쳐 보이지 않게) */
 const on=!JYP.off&&!behind&&fr.intersectsBox(box);/* JYP.off = 시험용 끄기 */if(JYP.link)JYP.link.visible=!JYP.off;let want='off';
 if(on){const d=Math.hypot(ctl.target.x-ctr.x,ctl.target.z-ctr.z);const h=cur==='near'?10:cur==='far'?-10:0;want=d<120+h?'near':d<230+(cur==='far'?-10:cur==='mid'?10:0)?'mid':'far'}
 if(want==='near'&&!LOD.near)buildNear();
 if(want!==cur){cur=want;root.visible=want!=='off';LOD.far.visible=want==='far';LOD.mid.visible=want==='mid';if(LOD.near)LOD.near.visible=want==='near';ST.lod=want}
 // 밤 불빛(nightlights.js와 같은 기준): 밤 1, 퇴근 뒤 서서히, 낮 0
 const ph=S.PH(),G=S.G;const n=ph==='밤'?1:ph==='퇴근'?Math.min(.45,Math.max(0,(G.t-16*60-20)/30)*.45):0;
 if(Math.abs(n-lastN)>.01){lastN=n;MAT.out.emissiveIntensity=.6*n;MAT.inn.emissiveIntensity=MAT.lin.emissiveIntensity=.5*n;MAT.tb.emissiveIntensity=.8*n;MAT.lobby.emissiveIntensity=.15+.7*n;MAT.wood.emissiveIntensity=.35*n;MAT.lampH.emissiveIntensity=1.4*n;ST.night=n}}
(function loop(){requestAnimationFrame(loop);try{lodStep()}catch(e){}})();
JYP.LOD=LOD;JYP.root=root;JYP.buildNear=buildNear;JYP.count=()=>({tris:{far:tri(LOD.far),mid:tri(LOD.mid),near:LOD.near&&tri(LOD.near),common:tri(common)},calls:{far:calls(LOD.far),mid:calls(LOD.mid),near:LOD.near&&calls(LOD.near),common:calls(common)}});
}
})();
