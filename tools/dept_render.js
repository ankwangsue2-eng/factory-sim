// 백화점 층 소프트웨어 렌더(브라우저 없이 사진) — node tools/dept_render.js <층> <출력.png> [보기]
// objs: 물건 종류(nav.objs)마다 가까이 사진 obj_<층>_<물건>.png — 물건 앞(법선) 쪽에서 비스듬히.
// 보기: top(위에서 층 전체) | iso(폰 기본 방향 비스듬, 층 전체) | x,z,반폭[,방위각°,높이각°] (가까이)
// 브라우저(헤드리스 크롬)가 없는 작업 공간(Duet2 12/12)용 — dept_build.js가 만든 3D 덩어리를 그대로 z-버퍼로 그림.
// 글씨판(아틀라스)·그림 텍스처는 안 그림(판 색만). 빛 = 해 한 방향 + 하늘빛(평면 음영). 2배로 그린 뒤 줄여 계단 줄임.
const fs=require('fs'),path=require('path'),zlib=require('zlib');global.window=global;
const T=require(path.join(__dirname,'..','vendor','three.min.js'));
const [n,out0,view0='top',wArg0]=process.argv.slice(2);if(!n||!out0){console.log('node tools/dept_render.js <층> <out.png> [top|iso|x,z,반폭[,방위,높이]] [폭px]\n  또는 node tools/dept_render.js <층> objs [폴더] — 물건 종류마다 가까이 사진 obj_<층>_<물건>.png(floor_gate ⑮, 폴더 기본 $DEPT_PHOTOS/<층>)');process.exit(1)}
for(const f of ['dept_park.js','dept_food.js','dept_1f.js'])try{require(path.join(__dirname,'..',f))}catch(e){}
const DB=require(path.join(__dirname,'..','dept_build.js'));
eval(fs.readFileSync(path.join(__dirname,'..','dept',n+'.js'),'utf8'));const F=DEPT_FLOORS[n];
const r=DB.build(T,F,{});const g=r.group;g.updateMatrixWorld(true);
const opaque=[],trans=[];

g.traverse(o=>{if(!o.isMesh||o.visible===false)return;const m=o.material||{};const nm=m.name||'';const geo=o.geometry;const pos=geo.attributes.position,col=geo.attributes.color,idx=geo.index;if(!pos)return;
 const tr=!!m.transparent&&!(nm==='ans_logo');const add=m.blending===T.AdditiveBlending;if(add)return;/* 빛 웅덩이는 안 그림 */
 const alpha=tr?(m.opacity!=null&&m.opacity<1?m.opacity:.5):1;const unlit=m.type==='MeshBasicMaterial';
 const base=m.color?[m.color.r,m.color.g,m.color.b]:[1,1,1];const cs=col?col.itemSize:0;
 const mats=[];if(o.isInstancedMesh){const M=new T.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const W_=new T.Matrix4().multiplyMatrices(o.matrixWorld,M);let ic=null;if(o.instanceColor){ic=[o.instanceColor.getX(i),o.instanceColor.getY(i),o.instanceColor.getZ(i)]}mats.push([W_,ic])}}else mats.push([o.matrixWorld,null]);
 const cnt=idx?idx.count:pos.count;const v=new T.Vector3();
 for(const [Mw,ic] of mats){const P=[];for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(Mw);P.push([v.x,v.y,v.z])}
  for(let t=0;t+2<cnt;t+=3){const ii=[0,1,2].map(q=>idx?idx.getX(t+q):t+q);let C=[0,0,0];if(col){for(const q of ii){C[0]+=col.getX(q)/3;C[1]+=col.getY(q)/3;C[2]+=col.getZ(q)/3}}else C=base.slice();if(ic)C=C.map((c,q)=>c*ic[q]);
   if(cs===4){const a_=ii.reduce((s,q)=>s+col.getW(q),0)/3;if(a_<.05)continue;(tr?trans:opaque).push([ii.map(q=>P[q]),C,Math.min(1,a_*alpha),unlit]);continue}
   (tr?trans:opaque).push([ii.map(q=>P[q]),C,alpha,unlit])}}});
function shot(view,out,wArg){
// 카메라
let bx0=1e9,bz0=1e9,bx1=-1e9,bz1=-1e9;for(const pg of F.plate)for(const p of pg[0]){bx0=Math.min(bx0,p[0]);bz0=Math.min(bz0,p[1]);bx1=Math.max(bx1,p[0]);bz1=Math.max(bz1,p[1])}
let tx=(bx0+bx1)/2,tz=(bz0+bz1)/2,half=Math.max(bx1-bx0,bz1-bz0)/2+2,az=45,el=90;
if(view==='iso'){az=44;el=36}else if(view!=='top'){const v=view.split(',').map(Number);tx=v[0];tz=v[1];half=v[2]||10;az=v[3]!=null&&!isNaN(v[3])?v[3]:44;el=v[4]!=null&&!isNaN(v[4])?v[4]:40}
const PW=+(wArg||1100),SS=2,W=PW*SS,H=Math.round(PW*(view==='iso'?.78:view==='top'?(bz1-bz0+4)/(bx1-bx0+4):.75))*SS;
const ar=az*Math.PI/180,er=el*Math.PI/180;
// 앞 방향(카메라 → 과녁): 위에서 볼 땐 -y, 북쪽(-z)이 화면 위
let fwd=[-Math.cos(er)*Math.sin(ar),-Math.sin(er),-Math.cos(er)*Math.cos(ar)];if(el>=89.9)fwd=[0,-1,0];
const upW=el>=89.9?[0,0,-1]:[0,1,0];const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const nz=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
const rt=nz(cr(fwd,upW)),up=nz(cr(rt,fwd));const ty=(F.y||0)+(view.split(',').length>5?+view.split(',')[5]:0);/* 6번째 = 과녁 높이(물건 가운데) */
const sx=W/(2*half),sy=sx;/* 같은 비율 */const cxp=W/2,cyp=H/2;
const LIGHT=nz([.35,1,.25]);
const zb=new Float32Array(W*H).fill(1e9),img=new Float32Array(W*H*3);
// 배경: 옅은 회색
for(let k=0;k<W*H;k++){img[k*3]=.82;img[k*3+1]=.84;img[k*3+2]=.86}
const tris=[];let nt=0;
function proj(x,y,z){const dx=x-tx,dy=y-ty,dz=z-tz;return[cxp+(dx*rt[0]+dy*rt[1]+dz*rt[2])*sx,cyp-(dx*up[0]+dy*up[1]+dz*up[2])*sy,dx*fwd[0]+dy*fwd[1]+dz*fwd[2]]}
function draw(P,C,alpha,unlit){// P: 3 world pts, C: [r,g,b] linear
 const e1=[P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]],e2=[P[2][0]-P[0][0],P[2][1]-P[0][1],P[2][2]-P[0][2]];let nn=cr(e1,e2);const l=Math.hypot(...nn);if(l<1e-12)return;nn=nn.map(v=>v/l);
 if(nn[0]*fwd[0]+nn[1]*fwd[1]+nn[2]*fwd[2]>0)nn=nn.map(v=>-v);/* 양면: 카메라 쪽 법선 */
 const sh=unlit?1:(.55+.5*Math.max(0,nn[0]*LIGHT[0]+nn[1]*LIGHT[1]+nn[2]*LIGHT[2]));
 const c=[C[0]*sh,C[1]*sh,C[2]*sh];const Q=P.map(p=>proj(...p));
 let x0=Math.max(0,Math.floor(Math.min(Q[0][0],Q[1][0],Q[2][0]))),x1=Math.min(W-1,Math.ceil(Math.max(Q[0][0],Q[1][0],Q[2][0])));
 let y0=Math.max(0,Math.floor(Math.min(Q[0][1],Q[1][1],Q[2][1]))),y1=Math.min(H-1,Math.ceil(Math.max(Q[0][1],Q[1][1],Q[2][1])));if(x0>x1||y0>y1)return;
 const d=(Q[1][1]-Q[2][1])*(Q[0][0]-Q[2][0])+(Q[2][0]-Q[1][0])*(Q[0][1]-Q[2][1]);if(Math.abs(d)<1e-9)return;nt++;
 for(let y=y0;y<=y1;y++){const py=y+.5;for(let x=x0;x<=x1;x++){const px=x+.5;
  const a=((Q[1][1]-Q[2][1])*(px-Q[2][0])+(Q[2][0]-Q[1][0])*(py-Q[2][1]))/d;if(a<-1e-6)continue;const b=((Q[2][1]-Q[0][1])*(px-Q[2][0])+(Q[0][0]-Q[2][0])*(py-Q[2][1]))/d;if(b<-1e-6)continue;const cc=1-a-b;if(cc<-1e-6)continue;
  const z=a*Q[0][2]+b*Q[1][2]+cc*Q[2][2]-.004*(unlit?1:0);const k=y*W+x;if(z>=zb[k])continue;
  if(alpha<1){img[k*3]=img[k*3]*(1-alpha)+c[0]*alpha;img[k*3+1]=img[k*3+1]*(1-alpha)+c[1]*alpha;img[k*3+2]=img[k*3+2]*(1-alpha)+c[2]*alpha}
  else{zb[k]=z;img[k*3]=c[0];img[k*3+1]=c[1];img[k*3+2]=c[2]}}}}
for(const q of opaque)draw(...q);
// 반투명은 뒤에서 앞으로
trans.sort((a,b)=>{const za=a[0].reduce((s,p)=>s+proj(...p)[2],0),zb_=b[0].reduce((s,p)=>s+proj(...p)[2],0);return zb_-za});for(const q of trans)draw(...q);
// 줄이기 + sRGB
const OW=W/SS,OH=H/SS,raw=Buffer.alloc((OW*3+1)*OH);const s=v=>Math.round(255*Math.min(1,Math.max(0,v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)));
for(let y=0;y<OH;y++){raw[y*(OW*3+1)]=0;for(let x=0;x<OW;x++)for(let ch=0;ch<3;ch++){let a=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++)a+=img[((y*SS+j)*W+x*SS+i)*3+ch];raw[y*(OW*3+1)+1+x*3+ch]=s(a/(SS*SS))}}
const crc=(()=>{const t=new Int32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[i]=c}return b=>{let c=-1;for(const x of b)c=t[(c^x)&255]^(c>>>8);return(c^-1)>>>0}})();
const chunk=(ty_,d)=>{const L=Buffer.alloc(4);L.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(ty_),d]);const C=Buffer.alloc(4);C.writeUInt32BE(crc(td));return Buffer.concat([L,td,C])};
const hd=Buffer.alloc(13);hd.writeUInt32BE(OW,0);hd.writeUInt32BE(OH,4);hd[8]=8;hd[9]=2;hd[10]=0;hd[11]=0;hd[12]=0;
fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hd),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
return(`${out}: ${OW}x${OH}, 삼각형 ${opaque.length+trans.length} (그림 ${nt}), 그리기 ${r.stat.calls}, stat 삼각형 ${r.stat.tris}`);
}
if(out0==='objs'){const dir=path.join(view0!=='top'?view0:path.join(process.env.DEPT_PHOTOS||'/home/claude/ws/dept_photos',n));fs.mkdirSync(dir,{recursive:true});const O=r.nav.objs||{};
 for(const k of Object.keys(O)){const [x,y,z,nx,nz]=O[k];const az=Math.atan2(nx||0,nz||1)*180/Math.PI+25;console.log(shot(`${x},${z},3.6,${az.toFixed(1)},35,${(y||1).toFixed(2)}`,path.join(dir,`obj_${n}_${k}.png`),640).replace(/,.*$/,''))}}
else console.log(shot(view0,out0,wArg0));
