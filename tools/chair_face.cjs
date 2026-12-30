#!/usr/bin/env node
/* 의자가 보는 쪽 검사: node tools/chair_face.cjs <people_drawn.py 결과 폴더> [층…] [--json 파일] [--쓰기]
   --쓰기 = 읽은 방향·높이를 lab/people/drawn/의자.json 에 적음(tools/people_floor.cjs 가 씀. 적은 뒤 node tools/people_floor.cjs <층> --make 로 다시 뽑기)
   화면에 그려진 의자의 등받이 자리(바닥 자국의 높은 칸)로 진짜 보는 쪽을 읽어, 사람이 쓰는 자료(lab/people/floors/<층>.json D.chairs)의 방향과 견줌.
   등받이가 없거나 안 보이면 가장 가까운 식탁 쪽과 견줌. 45도 넘게 다르면 틀림. 끝값 0 = 틀림 0 */
const fs=require('fs'),path=require('path'),{load}=require('./people_drawn.cjs'),{sin,cos,atan2,hypot,abs,PI,floor}=Math
const X0=255,Z0=-68,U=.05,W=1800,args=process.argv.slice(2),W9=args.indexOf('--쓰기'),write=W9>=0&&!!args.splice(W9,1),J=args.indexOf('--json'),json=J<0?null:args.splice(J,2)[1],dir=args.shift(),ang=a=>atan2(sin(a),cos(a))
// 등받이로 읽은 방향(없으면 null)
function drawnFace(img,c){
 const tall=c[7]||0,out=[];if(tall<.6)return null
 const R=.36,L=[];let sx=0,sz=0,n=0,all=0
 for(let j=floor((c[1]-R-Z0)/U);j<=(c[1]+R-Z0)/U;j++)for(let i=floor((c[0]-R-X0)/U);i<=(c[0]+R-X0)/U;i++){const x=X0+(i+.5)*U-c[0],z=Z0+(j+.5)*U-c[1];if(abs(x)>(c[4]||.44)/2+.06||abs(z)>(c[5]||.44)/2+.06)continue;const lo=img.lo[j*W+i],h=img.hi[j*W+i];if(lo===255)continue;all++;L.push([x,z,h])}
 if(!all)return null
 for(const [x,z,h] of L)if(h>=76&&h<=tall*100+14){sx+=x;sz+=z;n++}
 if(n<3||hypot(sx,sz)/n<.09)return null
 return atan2(-sx,-sz)
}
// 앉는 면 높이(m): 보는 쪽 앞 절반 칸의 가운데 값. 등받이·팔걸이가 덮은 칸은 빠짐
function drawnSeat(img,c,a=c[2]){const L=[],k=cos(a),t=sin(a),w=(c[4]||.44)/2*.6,d=(c[5]||.44)/2;for(let j=floor((c[1]-.4-Z0)/U);j<=(c[1]+.4-Z0)/U;j++)for(let i=floor((c[0]-.4-X0)/U);i<=(c[0]+.4-X0)/U;i++){const x=X0+(i+.5)*U-c[0],z=Z0+(j+.5)*U-c[1],u=k*x-t*z,v=t*x+k*z;if(abs(u)>w||v<-.05||v>d*.8)continue;const lo=img.lo[j*W+i],h=img.hi[j*W+i];if(lo!==255&&h>=25&&h<=95)L.push(h/100)}
 if(L.length<4)return null;L.sort((a,b)=>a-b);return L[L.length>>1]}
// 식탁으로 읽은 방향: 네 쪽 가운데 0.35~0.55 m 앞에 0.6~1.15 m 높이 물건이 있는 쪽이 하나뿐일 때
function tableFace(items,c){
 const T=items.filter(o=>o[6]>.6&&o[6]<1.15&&(o[0]==='solid'||o[0]==='counter')&&hypot(o[1]-c[0],o[2]-c[1])<4),hit=(x,z)=>T.some(o=>{const k=cos(o[5]||0),t=sin(o[5]||0),p=x-o[1],q=z-o[2];return abs(k*p-t*q)<o[3]/2&&abs(t*p+k*q)<o[4]/2}),ok=[]
 for(let w=0;w<4;w++){const a=c[2]+w*PI/2;if([.35,.45,.55].some(u=>hit(c[0]+sin(a)*u,c[1]+cos(a)*u)))ok.push(a)}
 return ok.length===1?ang(ok[0]):null
}
module.exports={drawnFace,tableFace,drawnSeat}
if(require.main===module){let bad=0;const res={}
 for(const F of args.length?args:['B2','B1',...Array.from({length:17},(_,i)=>i+1+'F')]){let img;try{img=load(path.join(dir,F+'_자국.bin.gz'))}catch(e){console.log(F,'자국 없음');bad++;continue}
  const J0=JSON.parse(fs.readFileSync(path.join(__dirname,'../lab/people/floors',F+'.json'))),D=J0.D,UH=J0.P?.upper?.chairs||J0.F?.upper?.chairs||[];const rows9=[],odd=[];let hbad=0,hn=0;const HL=[];let read=0,table=0,both=0,clash=0;const L=[]
  D.chairs.forEach((c,i)=>{const a=drawnFace(img,c),b=tableFace(D.items,c);if(a!=null&&b!=null){both++;if(abs(ang(a-b))>PI/4)clash++}const row=[c[0],c[1],null,null,a!=null?1:0];rows9.push(row);const h=drawnSeat(img,c,a??c[2]),use=UH[i]||.451;const okh=h!=null&&(c[6]===2?h>.55&&h<.79:h>.3&&h<=.53)&&c[7]<1.3;if(okh){row[3]=h;hn++;if(abs(h-use)>.05){hbad++;HL.push([i,c[0],c[1],+h.toFixed(2),use])}}const t=a??(c[8]?null:b);if(t==null)return;a!=null?read++:table++;const d=abs(ang(t-c[2]))*180/PI;const off9=abs(d-90*Math.round(d/90)),fight=a!=null&&b!=null&&abs(ang(a-b))>PI/4;if(d<=45&&(fight||off9>25))return;if(fight&&abs(ang(b-c[2]))<PI/4||a!=null&&off9>(b!=null&&!fight?25:8))return void odd.push([i,c[0],c[1],+c[2].toFixed(2),+t.toFixed(2),b==null?null:+b.toFixed(2)]);if(d>45)row[2]=+ang(c[2]+Math.round(ang(t-c[2])/(PI/2))*PI/2).toFixed(4);if(d>45)L.push([i,c[0],c[1],+c[2].toFixed(2),+t.toFixed(2),a!=null?'등받이':'식탁'])})
  bad+=L.length;res[F]=L;if(write){const P9=path.join(__dirname,'../lab/people/drawn/의자.json');let o={};try{o=JSON.parse(fs.readFileSync(P9))}catch(e){}const was=o[F]||[];o[F]=rows9.map(r=>{if(r[2]==null){const w=was.find(w=>hypot(w[0]-r[0],w[1]-r[1])<.06);if(w)r[2]=w[2]}return r}).filter(r=>r[2]!=null||r[3]!=null||r[4]);fs.writeFileSync(P9,'{\n'+Object.entries(o).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n')}console.log(`[${F}] 의자 ${D.chairs.length} 등받이로 ${read} 식탁으로 ${table} (둘 다 ${both}, 서로 다름 ${clash}) · 틀림 ${L.length}`,JSON.stringify(L.slice(0,12)));console.log(`     앉는 면 높이 잰 것 ${hn} · 5 cm 넘게 다름 ${hbad}`,JSON.stringify(HL.slice(0,14)));if(odd.length)console.log('     못 정함(사진으로 볼 것)',odd.length,JSON.stringify(odd))}
 if(json)fs.writeFileSync(json,JSON.stringify(res));console.log('모두 틀림',bad);process.exit(bad?1:0)}
