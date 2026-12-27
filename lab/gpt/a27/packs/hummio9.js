// AN'S Department Store • 9F-06 / HUMMIO • Three r147. Source 13424a08.
// 9층에서만 불러옴. 진열안 A(그린 상품)/B(사진 상품, 기본) = 주소 ?goods=A / ?goods=B
;(()=>{
'use strict'
const catalog={"cases":{"K1":[71.52,49.6,71.92,50.5,-1,0,2.1,52],"K2":[71.52,50.5,71.92,51.4,-1,0,2.1,53],"K3":[71.52,51.4,71.92,52.3,-1,0,2.1,54],"K4":[71.52,52.3,71.92,53.2,-1,0,2.1,55],"K5":[71.52,53.2,71.92,54.1,-1,0,2.1,56],"K6":[71.52,54.1,71.92,55,-1,0,2.1,57],"K7":[71.52,55,71.92,55.9,-1,0,2.1,58],"V1":[71.52,55.9,71.92,56.8,-1,0,2.1,59],"V2":[71.52,56.8,71.92,57.7,-1,0,2.1,60],"H1":[71.52,57.7,71.92,58.6,-1,0,2.1,61],"R1":[70.1,59.12,71,59.52,0,-1,2.1,62],"R2":[69.2,59.12,70.1,59.52,0,-1,2.1,63],"V3":[67.4,59.12,68.3,59.52,0,-1,2.1,72],"R3":[68.3,59.12,69.2,59.52,0,-1,2.1,64],"P1":[66.5,59.12,67.4,59.52,0,-1,2.1,73],"P2":[65.6,59.12,66.5,59.52,0,-1,2.1,74],"T1":[68.8,52,70.3,52.9,0,1,0.8,67],"T2":[67.3,52,68.8,52.9,0,1,0.8,68],"T3":[69.5,55.1,70.3,56.3,-1,0,0.8,69],"T4":[69.5,56.3,70.3,57.5,-1,0,0.8,70],"W1":[65.58,49.3,66.03,50.5,-1,0,0.6,71],"W2":[65.58,51.35,66.03,52.55,-1,0,0.6,66],"POS":[67,50,69,50.7,0,1,0.95,65]},"items":[["H01","K1",3,0.32,0.38,0.36,1,"D1-1","에스프레소 기계"],["H02","K1",2,0.26,0.22,0.12,2,"N1-1","모카 포트"],["H03","K1",2,0.13,0.2,0.14,1,null,"거품 우유기"],["H04","K1",1,0.28,0.24,0.13,2,null,"프렌치 프레스"],["H05","K1",1,0.16,0.03,0.18,1,null,"커피 저울"],["H06","K2",3,0.28,0.4,0.42,1,"D1-2","전자동 커피 기계"],["H07","K2",2,0.24,0.35,0.22,1,"N1-2","물 내림 커피 기계"],["H08","K2",2,0.16,0.38,0.14,1,"N1-3","사이펀"],["H09","K2",1,0.24,0.15,0.16,4,"S1-1","에스프레소 잔 세트"],["H10","K3",3,0.19,0.42,0.2,1,"N1-5","믹서기"],["H11","K3",3,0.14,0.36,0.18,1,null,"전동 분쇄기"],["H12","K3",2,0.24,0.4,0.24,1,"D1-4","푸드 프로세서"],["H13","K3",1,0.15,0.24,0.15,1,"N1-4","손 분쇄기"],["H14","T1",0,0.42,0.26,0.32,1,"D1-3","오븐 토스터"],["H15","T1",0,0.32,0.2,0.18,1,"N1-6","토스터"],["H16","T1",0,0.28,0.24,0.16,1,"N1-7","전기 주전자"],["H17","T1",0,0.24,0.14,0.3,1,"N1-8","와플 기계"],["H18","T1",0,0.18,0.17,0.18,1,null,"계란 찜기"],["H19","P1",3,0.44,0.26,0.2,2,"S1-2","원통 공기 필터"],["H20","P1",2,0.36,0.28,0.1,3,"S1-3","납작 숯 필터"],["H21","P1",1,0.2,0.16,0.12,40,"S1-4","커피 종이 필터"],["H22","P2",3,0.3,0.24,0.08,5,"S1-5","먼지 봉투"],["H23","P2",2,0.36,0.1,0.26,4,"S1-6","전선 꾸러미"],["H24","P2",1,0.3,0.14,0.16,8,"S1-7","걸레 패드 묶음"],["H25","K4",3,0.07,0.25,0.07,1,null,"전동 칫솔"],["H26","K4",2,0.14,0.24,0.12,1,null,"구강 세정기"],["H27","K4",1,0.18,0.12,0.08,10,"S1-8","칫솔모 묶음"],["H28","K5",3,0.1,0.26,0.2,1,null,"고리형 드라이어"],["H29","K5",2,0.05,0.05,0.3,1,null,"고데기"],["H30","K5",1,0.24,0.12,0.18,10,"S1-9","헤어 롤 묶음"],["H31","K6",3,0.14,0.28,0.16,1,"N1-9","스팀 다리미"],["H32","K6",2,0.07,0.16,0.07,1,null,"보풀 제거기"],["H33","K6",1,0.3,0.45,0.28,1,null,"세움 스팀기"],["H34","K7",3,0.22,0.12,0.14,1,null,"나무 충전대"],["H35","K7",2,0.12,0.05,0.18,1,null,"건전지 충전기"],["H36","K7",1,0.11,0.22,0.11,1,null,"원통 멀티탭"],["H37","V1",0,0.25,1.15,0.22,1,null,"막대 청소기"],["H38","V2",0,0.28,1.1,0.26,1,null,"물걸레 청소기"],["H39","V1",3,0.38,0.13,0.12,1,null,"손 청소기"],["H40","V2",3,0.26,0.18,0.38,1,null,"침구 청소기"],["H41","V3",1,0.3,0.3,0.42,1,null,"통 청소기"],["H42","V3",2,0.36,0.14,0.14,5,"S1-10","청소기 솔 세트"],["H43","H1",3,0.36,0.26,0.28,2,"S1-11","접이 바구니"],["H44","H1",2,0.34,0.24,0.16,9,"S1-12","양념병 받침"],["H45","H1",1,0.28,0.14,0.12,4,"S1-13","세탁 솔 세트"],["H46","R1",2,0.34,0.09,0.34,1,null,"로봇청소기 둥근 것"],["H47","R1",1,0.3,0.45,0.4,1,null,"로봇청소기 받침탑"],["H48","R2",2,0.32,0.1,0.32,1,null,"물걸레 로봇"],["H49","R2",1,0.26,0.08,0.26,1,null,"창문 로봇"],["H50","R3",2,0.33,0.06,0.33,1,null,"얇은 로봇청소기"],["H51","R3",1,0.32,0.12,0.14,6,"S1-14","로봇 솔 묶음"],["H52","T2",0,0.08,0.18,0.08,1,null,"면도기"],["H53","T2",0,0.3,0.03,0.3,1,null,"체중계"],["H54","T2",0,0.4,0.22,0.38,1,null,"발 마사지기"],["H55","T3",0,0.4,0.05,0.4,3,"S1-15","카펫 견본"],["H56","T3",0,0.4,0.05,0.4,3,"S1-16","마루 견본"],["H57","T4",0,0.26,0.36,0.2,1,null,"탁상 선풍기"],["H58","T4",0,0.34,0.27,0.16,1,null,"미니 재봉틀"],["H59","W1",0,0.6,0.9,0.4,1,null,"떠 있는 커피 모형"],["H60","W2",0,0.9,0.8,0.4,1,null,"청소기 물결 모형"]],"coords":{"D1-1":[4,4,200,230],"D1-2":[210,4,147,230],"D1-3":[443,240,230,149],"D1-4":[363,4,145,230],"N1-1":[679,240,172,146],"N1-2":[514,4,147,172],"N1-3":[667,4,89,172],"N1-4":[762,4,139,172],"N1-5":[907,4,90,172],"N1-6":[265,240,172,166],"N1-7":[4,418,172,140],"N1-8":[4,240,149,172],"N1-9":[159,240,100,172],"S1-1":[4,663,128,76],"S1-10":[138,663,128,75],"S1-11":[450,418,128,114],"S1-12":[138,564,128,92],"S1-13":[316,418,128,126],"S1-14":[808,564,128,81],"S1-15":[540,564,128,87],"S1-16":[584,418,128,110],"S1-2":[406,564,128,87],"S1-3":[718,418,128,99],"S1-4":[852,418,128,99],"S1-5":[272,564,128,88],"S1-6":[182,418,128,127],"S1-7":[674,564,128,86],"S1-8":[4,564,128,93],"S1-9":[272,663,128,62]}};
const views={angle:[70.5,51.2,.85,-1.15,.5,4.2],front:[71.3,50.9,1,-1.5708,.28,3.2],close:[71.6,50.2,1.05,-1.35,.35,1.4],table:[69.6,52.4,.85,-2.6,.60,1.8],shop:[69,54,.9,-1.2,.89,13.5],care:[70.9,54.1,.9,-1.32,.4,4],north:[68.3,58.8,1,.04,.38,5.7],entry:[66.3,51,1,-1.2,.47,4.8],t2:[68,52.48,.87,-2.57,.55,1.9],t3:[69.79,56.24,.86,-1.4,.7,2.8],vac:[70.8,57.24,.88,-1.4,.38,3.3]};
function look(key){
 if(window.B5?.level!=='9F')return;
 const [x,v,y,a,e,s]=views[key]||views.angle;
 finishInertia();armed=false;flight=null;view=-2;follow=null;B5.setInside(true);
 setPose([260+x,sectionFloors12[8].h+y,18-v,a,e,s]);dirty=true
}
const mode=new URLSearchParams(location.search).get('goods')?.toUpperCase()==='A'?'A':'B';
function mount(C,h,variant=mode,base='packs/hummio9/'){
 const t0=performance.now(),T=C.THREE,root=new T.Group();root.position.y=h;
 root.name='9F · HUMMIO';C.scene.add(root)
 const report={variant,fixtures:[],products:[],pictures:[],buildMs:null};
 const all=[],loaded=[];
 function load(file){
  const t=new T.Texture();t.flipY=false;t.anisotropy=2;all.push(t)
  loaded.push(new Promise((ok,no)=>{const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;ok()};im.onerror=()=>no(Error('HUMMIO '+file));im.src=base+file}));return t
 }
 const skin=load('surfaces.webp'),pic=variant==='B'?load('products.webp'):null;
 const {min,max,cos,sin,abs,PI,hypot}=Math,TAU=2*PI;

 // The mixed atlas is read as sRGB colour data. Mirrored tiles have a 10px perimeter.
 const uni={skin:{value:skin},photo:{value:pic},night:{value:0}};
 const vert=`
 attribute vec4 tint, imprint;
 attribute vec2 face;
 varying vec4 paint, art;
 varying vec3 pos, normalH;
 varying vec2 st, param;
 void main(){
  pos=position;normalH=normal;paint=tint;st=uv;art=imprint;param=face;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
 const frag=`
 varying vec4 paint, art;
 varying vec3 pos, normalH;
 varying vec2 st, param;
 uniform sampler2D skin;
 #ifdef CUTS
 uniform sampler2D photo;
 #endif
 uniform float night;
 float sq(float a){return a*a;}
 void main(){
  vec3 col=paint.rgb;
  float a=1.;
  #ifdef CONTACT
   vec2 q=abs(st*2.-1.);
   float dist=paint.a>0.?dot(q,q):pow(dot(q*q,q*q),.5);
   a=abs(paint.a)*(1.-smoothstep(.05,1.,dist))*(.59+.41*(1.-dist));
   if(a<.003)discard;
  #else
   vec3 n=normalize(normalH);
   vec3 v=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
   vec3 l=normalize(vec3(-.53,.81,-.29));
   vec3 uvn=abs(n);
   float id=floor(paint.a+.01), type=floor(param.x+.1);
   vec2 u=uvn.y>.64?pos.xz:(uvn.x>uvn.z?pos.zy:pos.xy);
   float scale=id>4.5?1.03:(id==3.?5.4:id==4.?2.3:3.4);
   if(id>=5.&&id<=7.&&param.y>.5)u=u.yx;
   vec2 tile=vec2(mod(id,3.),floor(id/3.));
   vec2 uv=abs(fract(u*scale*.5)*2.-1.);
   vec3 raw=texture2D(skin,(tile*340.+12.+320.*uv)/1024.).rgb;
   float mixgrain=id==7.?1.32:id==6.?1.55:id==5.?2.4:id==8.?1.37:id==4.?1.8:1.;
   vec3 avg=id==0.?vec3(.925,.897,.827):id==1.?vec3(.161,.162,.167):id==2.?vec3(.711,.481,.35):id==3.?vec3(.54,.54,.56):id==4.?vec3(.56,.58,.61):id==5.?vec3(.886,.83,.75):id==6.?vec3(.77,.70,.62):id==7.?vec3(.395,.286,.214):vec3(.952,.936,.908);
   col=max(vec3(.015),col+(raw-avg)*mixgrain);
   float rim=1.-clamp(abs(dot(n,v)),0.,1.),top=max(0.,n.y);
   vec3 r=reflect(-v,n);
   float sheen=pow(max(0.,dot(r,normalize(vec3(-.52,.75,.37)))),12.);
   float bar=pow(max(0.,1.-abs(dot(r,vec3(.25,.78,.38))-.61)),15.);
   
   float light=.763+.222*max(dot(n,l),0.)+.107*top+.042*n.z;
   float add=.014*rim*rim;
   if(type==1.||type==2.||type==3.){
    float b=abs(sin(r.y*4.7+r.x*1.66+r.z*3.77));
    if(type==1.){light*=.81+.24*b;add+=.13*pow(b,9.)+.18*sheen+.21*bar+.058*rim;}
    if(type==2.){add+=.052*sq(rim)+.071*sheen+.063*bar;}
    if(type==3.){light*=.80+.19*b;add+=.15*sq(rim)+.14*bar+.11*sheen+.052*top;}
   }
   if(type==4.){ // wall lining, warm spill from the upper lip and occlusion in corners
    vec2 edge=min(st,1.-st);
    float vertical=1.-st.y;
    light*=.71+.17*smoothstep(.0,.135,edge.x)+.065*smoothstep(.0,.13,edge.y);
    col+=vec3(.33,.22,.096)*exp(-vertical*5.3);
    col*=1.-.19*exp(-st.y*13.);
   }
   if(type==5.){light=1.;col=vec3(1.23,1.09,.793);add=0.;}
   if(type==6.){ // product pedestal, fine radius on the board's leading edge
    light*=.84+.17*smoothstep(.02,.42,st.y)+.16*smoothstep(.80,1.,st.y);}
   if(type==7.){float line=step(.84,fract(st.x*23.));light*=.86+.14*line;}
   if(type==8.){light*=.79+.20*step(.38,fract(st.y*22.));}
   if(type==9.){vec2 grid=abs(fract(pos.xz/vec2(.6,1.2))-.5);light*=.915+.07*smoothstep(.0,.006,.5-max(grid.x,grid.y));}
   if(type==10.){vec2 p=st-.5;float radius=length(p);float fade=1.-smoothstep(.45,.5,radius);
    if(fade<.3||min(abs(fract(atan(p.x,p.y)*4.456)-.5)*radius,abs(fract(radius*9.)-.5)*.37)>.022) discard;}
   if(type==11.){float p=length(fract(vec2(st.x*17.,st.y*13.))-.5);light*=.52+.48*smoothstep(.26,.46,p);}
   if(type==6.)add+=.077*smoothstep(.86,1.,st.y);
   if(type==9.)light*=.947;
   if(type==7.)light*=.87+.13*step(.25,fract(st.x*17.));
   if(type==12.)light*=.62+.36*smoothstep(.0,.58,st.y);
   if(type==13.)light*=.84+.14*smoothstep(.0,.16,min(st.x,1.-st.x));
   col=col*light*vec3(1.031,1.004,.974)+add*vec3(1.,.965,.89);
   #ifdef GLAZE
    a=.29+.39*pow(rim,1.35)+.18*bar;
    col+=vec3(.095,.115,.133);
   #endif
   #ifdef CUTS
    if(art.z>.01){
     vec4 img=texture2D(photo,art.xy);
     float f=smoothstep(.16,.81,art.z)*img.a*art.w;
     col=mix(col,img.rgb*(.79+.19*light)*vec3(1.018,1.,.975)+add*.18,f);
     #ifdef GLAZE
     a=mix(a,.88,f);
     #endif
    }
   #endif
   col*=mix(vec3(1.),vec3(.80,.744,.696),night);
  #endif
  col=clamp(col,0.,1.);
  gl_FragColor=linearToOutputTexel(vec4(mix(col/12.92,pow((col+.055)/1.055,vec3(2.4)),step(vec3(.04045),col)),a));
 }`;

 const batches=['cabinets','goods','glaze','contact'].map(name=>({name,p:[],n:[],uv:[],t:[],f:[],art:[],ix:[]}));
 let plane,part=null,boxGrid=null,proj=null,turns=[],model=[0,0,0,1,1,1],solid=0;
 const scale=(p,s)=>p.map(x=>x*s),plus=(a,b)=>a.map((x,i)=>x+b[i]),minus=(a,b)=>a.map((x,i)=>x-b[i]);
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=v=>scale(v,1/(hypot(...v)||1));
 let pending=null;const swatches={};
 function paint(name,hex,id=0,s=0,grain=0){const n=parseInt(hex,16);swatches[name]=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255,id,s,grain]}
 for(const row of [
 ['en','efe6d3',0,2],['wh','faf7f1',0,2],['por','f4e9d7',0,2],['black','25272b',1,2],['ink','181b20',1,0],['fog','505359',1,0],
 ['metal','bfc6cb',4,1],['steel','9099a0',4,1],['chrome','e1e3e1',4,1],['brass','dcaa5e',2,1],['copper','c77f55',2,1],['pink','edb6a0',2,1],
 ['glass','a3bac0',4,3],['ice','72b9d5',4,3],['blue','6499be',0,2],['coal','202b34',1,3],['coffee','593224',7,2],
 ['oak','bf9977',6],['edge','a47d5e',6,6,1],['shelf','e2c7a4',5,13,1],['trim','855d43',7,0,1],['walnut','754a31',7],['ash','e3c7a2',5],['bleach','f0dbb5',5,0,1],
 ['felt','999897',3],['denim','304c69',3],['sand','cfb595',3],['taupe','b6a590',0,2],['sky','9ac7da',0,2],['navy','1f405d',0,2],
 ['red','b73529',0,2],['clay','aa4630',0,2],['peach','ef8870',0,2],['amber','e79e43',0,2],['butter','f2d894',0,2],['yellow','f7c442',0,2],
 ['plum','833b65',0,2],['lilac','c9aadf',3],['violet','7f589c',0,2],['teal','248b90',0,2],['aqua','6bc4bf',0,2],['sage','798d82',0,2],
 ['paper','cb9f72',5,8],['filter','e9e6dd',0,7],['char','3f4344',1,11],['toast','d5944d',5,11],['bun','d99a55',5],['grill','bbb7aa',4,10],
 ['pad','8db1cb',3,8],['thread','bf2e36',3,8],['screen','2c3640',1,2],['rubber','2e343a',1],['wave','318994',0,2],
 ['marble','f2eadc',8],['tile','d9cfc0',8,9],['light','fff4c9',0,5],['panel','daceba',5,4],['panel2','d9c7b0',6,4],['line','594433',7,0,1]
 ])paint(...row);
 function pivot(x,y,z,axis,a,fn){turns.unshift([[x,y,z],axis,cos(a),sin(a)]);fn();turns.shift()}
 function transform(p,dir=false){
  for(const [center,k,c,s] of turns){
   const u=(k+1)%3,v=(k+2)%3,q=dir?p.slice():minus(p,center);
   [q[u],q[v]]=[q[u]*c-q[v]*s,q[u]*s+q[v]*c];p=dir?q:plus(q,center)
  }return p
 }
 function world([x,y,z],vector=false){
  const {X,Z,c,s}=plane;
  return [c*x+s*z+(vector?0:X),y,-s*x+c*z+(vector?0:Z)]
 }
 const square=[[0,0],[1,0],[1,1],[0,1]];
 function face(ps,m,ns=null,uv=square,force=-1){
  if(pending){
   pending.push({ps:ps.map(p=>transform(p)),m,ns:ns&&ns.map(v=>transform(v,true)),uv,force});return
  }
  const card=typeof m!=='string',v=card?m:swatches[m];if(!v)throw Error('paint '+m);
  const glass=m==='glass'||m==='ice',batch=batches[force>=0?force:glass?2:solid];
  const i0=batch.p.length/3;
  const normal=unit(cross(minus(ps[1],ps[0]),minus(ps[2],ps[0])));
  for(let i=0;i<ps.length;i++){
   const pt=transform(ps[i]),n=transform(ns?ns[i]:normal,true),[x,y,z]=pt;
   const [dx,dy,dz,w,ht,d]=model,uvw=[dx+x*w,dy+y*ht,dz+z*d];
   const nn=unit([n[0]/w,n[1]/ht,n[2]/d]);
   batch.p.push(...world(uvw));batch.n.push(...world(nn,true));batch.t.push(v[0],v[1],v[2],v[3]);batch.f.push(v[4]||0,v[5]||0);
   batch.uv.push(...(uv[i]||[.5,.5]));
   if(part&&!card)for(let k=0;k<3;k++){part.low[k]=min(part.low[k],uvw[k]);part.high[k]=max(part.high[k],uvw[k])}
   if(proj&&!card){
    const [a,b,W,H]=proj,flat=part.flat;
    let U=.5+x,V=flat?.5+z:1.-y;
    let mask=flat?nn[1]:nn[2];
    if(part.id==='H14'){U=U*.953+.021;V=V*.906+.085;}
    if(part.id==='H15'){U=U*.994+.005;V=V*.973+.008;}
    if(part.id==='H17'){V=V*.987+.006;}
    batch.art.push((a+.7+(W-1.4)*min(1,max(0,U)))/1024,(b+.7+(H-1.4)*min(1,max(0,V)))/1024,mask,flat?.96:.92);
   }else batch.art.push(0,0,0,0);
  }
  for(let i=2;i<ps.length;i++)batch.ix.push(i0,i0+i-1,i0+i)
 }
 // Coordinates in a product are fractions of its actual width, height and depth.
 // x points right from the aisle, y goes up from the bearing surface, +z faces the customer.
 function B(x,y,z,w,h,d,m,faces='frbltu'){
  const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;
  if(faces.includes('f'))face([[a,y,e],[b,y,e],[b,t,e],[a,t,e]],m)
  if(faces.includes('r'))face([[b,y,e],[b,y,c],[b,t,c],[b,t,e]],m)
  if(faces.includes('b'))face([[b,y,c],[a,y,c],[a,t,c],[b,t,c]],m)
  if(faces.includes('l'))face([[a,y,c],[a,y,e],[a,t,e],[a,t,c]],m)
  if(faces.includes('t'))face([[a,t,e],[b,t,e],[b,t,c],[a,t,c]],m)
  if(faces.includes('u'))face([[a,y,c],[b,y,c],[b,y,e],[a,y,e]],m)
 }
 function F(x,y,z,w,h,m){B(x,y,z,w,h,0,m,'f')}
 function top(x,y,z,w,d,m){B(x,y,z,w,0,d,m,'t')}
 // Revolved profile, possibly tapered. Smooth sides, sharp lip, shared cap fan.
 function spin(x,y,z,w,h,d,m,rows,n=8,smooth=true,caps=3){
  const ring=(a,r)=>[x+w*.5*r[1]*sin(a),y+h*r[0],z+d*.5*(r[2]??r[1])*cos(a)];
  for(let j=1;j<rows.length;j++){
   const lo=rows[j-1],hi=rows[j];
   function norm(a,k){
    const u=rows[max(0,k-1)],v=rows[min(rows.length-1,k+1)];
    return unit([sin(a)*d/w,(u[1]-v[1])*.5*d/((v[0]-u[0])*h),cos(a)])
   }
   for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n;
    face([ring(a,lo),ring(b,lo),ring(b,hi),ring(a,hi)],m,smooth?[norm(a,j-1),norm(b,j-1),norm(b,j),norm(a,j)]:null,
      [[i/n,lo[0]],[(i+1)/n,lo[0]],[(i+1)/n,hi[0]],[i/n,hi[0]]])
   }
  }
  for(let i of [0,1])if(caps&(1<<i)){
   const r=rows[i?rows.length-1:0],ps=[],uv=[];
   for(let k=0;k<n;k++){const a=(i?1:-1)*k*TAU/n;ps.push(ring(a,r));uv.push([.5+.5*sin(a),.5+.5*cos(a)])}
   face(ps,m,null,uv)
  }
 }
 function L(x,y,z,w,h,d,m,n=8,end=1,caps=3,smooth=true){spin(x,y,z,w,h,d,m,[[0,1],[1,end]],n,smooth,caps)}
 function O(x,y,z,w,h,d,m,n=7){spin(x,y,z,w,h,d,m,[[0,.40],[.42,1],[.72,.91],[1,.32]],n,true,2)}
 // Rounded corners on each upright edge, with softly turning normals.
 function Rb(x,y,z,w,h,d,m,r=.14,cap=3){
  if(part && ['H01','H06','H12','H14','H15','H54','H58','H47'].includes(part.id)&&h>.14&&d>.32&&w>.33){
   const a=w*.5,b=d*.5,W=model[3],H=model[4],D=model[5];
   const rad=min(w*W*r,d*D*r,h*H*.35),rx=rad/W,rz=rad/D;
   const fil=min(rad*.55,h*H*.16),ry=fil/H;
   const loop=[],normals=[];
   for(let j=0;j<4;j++)for(let i=0;i<=2;i++){
    const ang=(j+i/2)*PI/2,dx=sin(ang),dz=cos(ang);
    loop.push([(j<2?1:-1)*(a-rx),((j===0||j===3)?1:-1)*(b-rz),dx,dz])
   }
   const row=(t,e)=>loop.map(([p,q,s,c])=>[x+p+(rx-e/W)*s,y+t,z+q+(rz-e/D)*c]);
   const bot=row(0,0),upper=row(h-ry,0),rim=row(h,fil);
   const n=loop.map(([p,q,s,c])=>[s*W,0,c*D]),up=[0,H,0]
   for(let i=0;i<12;i++){
    let j=(i+1)%12;
    face([bot[i],bot[j],upper[j],upper[i]],m,[n[i],n[j],n[j],n[i]]);
    face([upper[i],upper[j],rim[j],rim[i]],m,[n[i],n[j],up,up])
   }
   if(cap&1)face(bot.reverse(),m);if(cap&2)face(rim,m)
   return
  }
  const X=w*.5,Z=d*.5,rx=w*r,rz=d*r;
  const loop=[[X-rx,Z,0,1],[X,Z-rz,1,0],[X,-Z+rz,1,0],[X-rx,-Z,0,-1],[-X+rx,-Z,0,-1],[-X,-Z+rz,-1,0],[-X,Z-rz,-1,0],[-X+rx,Z,0,1]];
  const row=t=>loop.map(([a,b])=>[x+a,y+t*h,z+b]),bot=row(0),up=row(1);
  for(let i=0;i<8;i++){
   const j=(i+1)%8,n=k=>[loop[k][2],0,loop[k][3]],u=i%2;
   face([bot[i],bot[j],up[j],up[i]],m,u?[n(i),n(j),n(j),n(i)]:null)
  }
  if(cap&1)face(bot.reverse(),m);
  if(cap&2)face(up,m)
 }
 function rod(a,b,r,m,n=4,r2=r){
  const v=unit(minus(b,a)),x=unit(cross(v,abs(v[1])>.8?[0,0,1]:[0,1,0])),z=cross(x,v);
  const q=i=>plus(scale(x,sin(i*TAU/n)),scale(z,cos(i*TAU/n)));
  for(let i=0;i<n;i++){
   const u=q(i),w=q(i+1);
   face([plus(a,scale(u,r)),plus(a,scale(w,r)),plus(b,scale(w,r2)),plus(b,scale(u,r2))],m,[u,w,w,u]);
  }
 }
 function path(points,r,m,n=4){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,m,n)}
 function band(x,y,z,w,h,m,th=.05,n=12){
  const p=(i,r)=>[x+w*.5*cos(i*TAU/n)*r,y+h*.5*sin(i*TAU/n)*r,z]
  for(let i=0;i<n;i++)face([p(i,1-th),p(i,1),p(i+1,1),p(i+1,1-th)],m)
 }
 function disk(x,y,z,w,h,m,n=10){
  const ps=[];for(let i=0;i<n;i++)ps.push([x+w*.5*cos(i*TAU/n),y+h*.5*sin(i*TAU/n),z]);face(ps,m)
 }
 function knob(x,y,z,w,h,m='metal',n=8){
  pivot(x,y,z,0,PI/2,()=>L(x,y,z,w,.037,h,m,n,1,2))
 }
 function shadow(x,y,z,w,d,opacity,wall=false,round=true){
  const p=wall?[[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z]]:
    [[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]];
  const uv=square.map(t=>t.slice());
  // Clip each soft ellipse to the physical board instead of casting into the air.
  if(y>.08){
   const W=plane.W/2-.009,D=plane.D/2-.009;
   for(let i=0;i<4;i++){
    const q=p[i],a=max(-W,min(W,q[0]));uv[i][0]+=(a-q[0])/w;q[0]=a;
    if(!wall){const b=max(-D,min(D,q[2]));uv[i][1]-=(b-q[2])/d;q[2]=b}
   }
  }
  face(p,[.099,.057,.036,opacity*(round?1:-1)],null,uv,3)
 }
 // Fit the assembled parts once to the surveyed envelope. This also moves
 // a tilted bottom down to its actual support and preserves all part offsets.
 function fitted(id){
  pending=[];product(id);const faces=pending;pending=null
  const low=[9,9,9],hi=[-9,-9,-9];
  for(const f of faces)for(const p of f.ps)for(let k=0;k<3;k++){
   low[k]=min(low[k],p[k]);hi[k]=max(hi[k],p[k])
  }
  const dim=minus(hi,low);
  const norm=p=>p.map((v,i)=>(v-low[i])/dim[i]-(i===1?0:.5));
  for(const f of faces)face(f.ps.map(norm),f.m,f.ns?.map(n=>unit(n.map((v,i)=>v*dim[i]))),f.uv,f.force)
 }
 function orient(key){
  const [a,b,c,d,u,v,H,number]=catalog.cases[key],W=v?c-a:d-b,D=u?c-a:d-b;
  plane={X:(a+c)/2,Z:-(b+d)/2,c:-v,s:u,W,D,H,number,key};return plane
 }

 function product(id){
  const two=[-1,1],rib='frlt',sides='frblt';
  const loop=(s,y0,y1,z,x=.46,m='black',r=.034)=>path([[s*.22,y1,z],[s*x,y1-.05,z],[s*x,y0+.05,z],[s*.22,y0,z]],r,m,5)
  const grid=(x,y,z,w,d,n,m)=>{for(let i=0;i<n;i++)top(x+w*((i+.5)/n-.5),y,z,w*.4/n,d,m)}
  switch(id){
   case 1: // Brushed steel espresso, recessed drip area, controls on the lintel.
    B(0,0,0,.88,.06,.77,'ink',sides)
    Rb(0,.055,0,.99,.104,.95,'metal',.08,2)
    B(0,.12,-.26,.96,.68,.42,'steel',sides)
    F(0,.158,-.047,.768,.44,'metal')
    for(const s of two)B(s*.437,.113,-.08,.078,.65,.64,'rubber',sides)
    Rb(0,.585,-.038,1,.263,.844,'metal',.055)
    B(0,.835,-.065,.92,.038,.788,'chrome',sides)
    for(const s of two)path([[s*.41,.863,.255],[s*.41,.956,.23],[s*.41,.956,-.38],[s*.41,.863,-.38]],.013,'steel',4)
    rod([-.416,.957,-.33],[.416,.957,-.33],.014,'metal')
    for(let j=-2;j<=2;j++){
     const a=abs(j)===2?.103:.061;
     knob(j*.174,.714,.39,a,a*.846,'steel',7)
     disk(j*.174,.714,.428,a*.77,a*.65,'chrome',7)
    }
    L(-.055,.437,.169,.28,.156,.284,'steel',10,.86,1)
    L(-.055,.398,.169,.185,.056,.173,'metal',8,1.2,1)
    rod([-.055,.451,.237],[-.175,.407,.49],.039,'black',6)
    path([[.29,.6,.134],[.36,.509,.20],[.38,.22,.31]],.018,'metal',5)
    B(0,.157,.228,.78,.012,.402,'steel','t')
    grid(0,.171,.236,.72,.33,12,'ink')
    break;
   case 2:
    for(const s of two){
     const x=s*.227,t=s<0?.95:.76;
     spin(x,0,0,.336,t,.84,'metal',[[0,.92],[.39,.65],[.45,.7],[.84,1],[.918,.32]],8,false,2)
     L(x,.38*t,0,.243,.056*t,.62,'black',8,1,0);
     B(x,.907*t,0,.079,.082,.17,'black',sides)
     path([[x+s*.136,.775*t,0],[x+s*.23,.754*t,0],[x+s*.242,.579*t,0],[x+s*.195,.395*t,0]],.033,'black',4)
    }break;
   case 3:
    L(-.061,0,0,.813,.095,.97,'black',10,1,2)
    L(-.074,.082,0,.727,.826,.824,'black',10,1,2)
    L(-.074,.905,0,.755,.087,.842,'metal',10,.9,2);
    loop(1,.28,.825,0,.451,'black',.046);disk(-.068,.29,.422,.125,.081,'metal');break;
   case 4:
    for(const s of two){
     const x=s*.239;
     L(x,.045,0,.33,.712,.78,'glass',8,1,0)
     L(x,.03,0,.317,.397,.729,'coffee',8,1,2)
     for(const y of [.0,.676])L(x,y,0,.351,.076,.819,'copper',8,1,2)
     for(const i of two)for(const j of two)rod([x+i*.119,.056,j*.271],[x+i*.119,.71,j*.271],.011,'copper',3)
     rod([x,.404,0],[x,.935,0],.011,'metal')
     L(x,.904,0,.08,.087,.144,'brass',6,1,2)
     path([[x+s*.14,.675,0],[x+s*.228,.604,0],[x+s*.228,.27,0],[x+s*.145,.226,0]],.021,'copper',3)
    }break;
   case 5:
    Rb(0,0,0,1,.52,.992,'black',.09,2);top(0,.53,0,.963,.901,'screen')
    L(-.046,.535,-.065,.413,.464,.391,'steel',9,1.21,2)
    L(-.046,.992,-.065,.399,.009,.392,'ink',9,1,2);break;
   case 6:
    Rb(0,0,0,.92,.061,.865,'ink',.093,2)
    Rb(0,.06,-.027,.993,.77,.943,'en',.11,2)
    B(0,.076,.331,.796,.72,.24,'black',sides)
    F(0,.523,.454,.696,.238,'coal')
    F(0,.608,.456,.273,.046,'screen')
    for(let j=0;j<4;j++)disk((j-1.5)*.063,.565,.457,.017,.012,'light',6)
    for(const s of two){disk(s*.191,.657,.456,.045,.031,'ash');L(s*.073,.423,.424,.061,.092,.068,'metal',6,1,1)}
    Rb(0,.045,.334,.86,.055,.321,'steel',.079,2)
    grid(0,.101,.351,.736,.216,11,'ink')
    Rb(0,.827,-.047,.768,.136,.633,'glass',.135,2)
    Rb(0,.83,-.047,.73,.094,.596,'coffee',.12,2)
    Rb(0,.959,-.047,.773,.04,.649,'black',.12,2);break;
   case 7:
    Rb(0,0,0,.94,.103,.998,'en',.15,2)
    Rb(-.244,.08,-.06,.398,.78,.72,'en',.16,0)
    Rb(-.074,.725,-.035,.855,.267,.898,'en',.16)
    L(.135,.586,.031,.446,.15,.52,'taupe',8,1.26,1)
    spin(.096,.113,.044,.545,.432,.67,'glass',[[0,.75],[.23,1],[.676,.901],[1,.57]],8,true,2)
    L(.096,.125,.044,.472,.216,.569,'coffee',8,1.044,2)
    loop(1,.154,.52,.055,.465,'walnut',.046);break;
   case 8:
    L(0,0,0,.945,.069,.913,'brass',10,1,2)
    rod([.28,.042,0],[.28,.782,0],.035,'brass',6)
    rod([.28,.571,0],[-.173,.571,0],.028,'brass')
    for(const y of [.238,.621])O(-.128,y,0,.577,.328,.68,'glass',8)
    L(-.128,.554,0,.208,.088,.216,'brass',7)
    L(-.128,.916,0,.433,.084,.5,'metal',7,1,2)
    L(-.128,.067,0,.324,.11,.402,'brass',8,.72,2)
    L(-.128,.173,0,.082,.063,.095,'ink',6,1,2);break;
   case 9:
    for(const s of two)for(let j=0;j<2;j++){
     const x=s*.24,y=j*.49;
     L(x,y,0,.46,.071,.79,'clay',8,1,2)
     L(x,y+.061,0,.223,.39,.386,'clay',8,1.47,2)
     L(x,y+.448,0,.291,.008,.476,'coffee',8,1,2)
     band(x+s*.156,y+.273,.024,.116,.215,'clay',.32,6)
    }break;
   case 10:
    L(-.075,0,0,.836,.286,.92,'navy',10,.81,2)
    knob(-.073,.148,.436,.267,.115,'metal',10)
    L(-.075,.28,0,.635,.094,.68,'steel',9,1,2)
    L(-.075,.36,0,.546,.55,.558,'glass',9,1.393,2,false)
    for(const s of two)rod([-.075+s*.121,.375,.25],[-.075+s*.161,.906,.354],.015,'chrome',3)
    loop(1,.471,.837,0,.455,'glass',.041)
    L(-.075,.891,0,.809,.071,.81,'navy',9,1,2)
    L(-.075,.958,0,.354,.042,.36,'metal',7,1,2);break;
   case 11:
    Rb(0,0,0,.892,.07,.977,'black',.12,2)
    B(0,.065,-.176,.676,.61,.595,'black',sides)
    L(0,.081,.218,.699,.32,.533,'glass',8,.856,2)
    L(0,.071,.218,.67,.153,.482,'coffee',8,1,2)
    knob(0,.515,.136,.422,.166,'steel')
    L(0,.623,-.035,.78,.08,.709,'metal',8,1,2)
    L(0,.697,-.035,.483,.264,.455,'glass',8,1.996,2)
    L(0,.957,-.035,.983,.043,.933,'black',8,1,2);break;
   case 12:
    Rb(-.051,0,0,.882,.32,.96,'wh',.19,2)
    knob(-.051,.157,.477,.286,.163,'metal',10)
    L(-.087,.321,0,.777,.398,.833,'glass',10,1,2)
    L(-.087,.319,0,.142,.343,.147,'en',7,1,2)
    B(-.087,.392,0,.687,.024,.13,'metal',sides)
    loop(1,.381,.688,0,.45,'glass',.042)
    L(-.087,.709,0,.805,.054,.861,'steel',10,1,2)
    L(-.075,.754,0,.303,.239,.317,'glass',9,.94,2);break;
   case 13:
    B(-.09,0,0,.789,.524,.95,'walnut',sides);B(-.09,.064,.476,.629,.286,.023,'edge',rib)
    knob(-.09,.208,.496,.13,.088,'brass',6)
    spin(-.09,.524,0,.763,.254,.824,'brass',[[0,1],[.67,.759],[1,.264]],9,true,2)
    path([[-.09,.756,0],[-.09,.828,0],[.377,.904,0]],.023,'brass',5)
    O(.39,.873,0,.159,.124,.164,'walnut',6);break;
   case 14:
    for(const x of two)for(const z of two)B(x*.376,0,z*.35,.106,.086,.12,'black',sides)
    Rb(0,.067,-.018,1,.911,.948,'en',.061)
    Rb(0,.961,-.019,.964,.039,.907,'por',.083,2)
    B(-.079,.147,.444,.785,.739,.043,'metal',sides)
    F(-.079,.171,.468,.746,.685,'ink')
    F(-.079,.218,.47,.686,.517,'coal')
    for(const s of two)Rb(-.07+.126*s,.325,.472,.223,.136,.004,'bun',.117,2)
    for(const y of [.317,.481,.599])F(-.079,y,.473,.647,.009,'steel')
    for(let i=0;i<7;i++)F(-.322+i*.079,.296,.474,.005,.041,'steel')
    for(const x of [-.392,.226])B(x,.784,.458,.048,.061,.052,'steel',sides)
    Rb(-.082,.781,.49,.696,.065,.047,'chrome',.088)
    for(const y of [.336,.673]){
     knob(.402,y,.454,.131,.205,'metal',12)
     disk(.402,y,.492,.104,.171,'steel',10)
     F(.402,y+.023,.494,.009,.049,'ink')
    }
    for(let i=0;i<8;i++)B(.5,.295+i*.05,-.165,.003,.015,.344,'fog','r')
    break;
   case 15:
    Rb(0,.0,0,.833,.119,.769,'black',.157)
    Rb(0,.086,0,.976,.106,.932,'metal',.19,2)
    Rb(0,.178,0,1,.599,1,'butter',.21,2)
    Rb(0,.765,0,.917,.038,.886,'en',.17,2)
    for(const s of two){
     top(0,.806,.157*s,.699,.158,'ink');
     Rb(.027*s,.809,.157*s,.558,s>0?.156:.184,.105,'bun',.123,2)
    }
    B(.498,.306,0,.012,.302,.039,'steel',sides)
    B(.519,.499,0,.059,.048,.173,'chrome')
    knob(.359,.324,.452,.084,.121,'steel',7);break;
   case 16:
    L(-.036,0,0,.63,.089,.987,'rubber',16,1,2);L(-.036,.074,0,.613,.014,.978,'metal',16,1,0)
    spin(-.039,.082,0,.582,.717,.95,'black',[[0,.896],[.122,1],[.31,.92],[.88,.6],[1,.579]],12,true,2)
    L(-.039,.801,0,.391,.05,.69,'walnut',10,1,2)
    L(-.039,.846,0,.108,.139,.17,'walnut',8,1.3,2)
    path([[-.234,.334,.049],[-.331,.377,.049],[-.377,.592,.049],[-.416,.774,.049],[-.493,.791,.049]],.028,'black',6)
    path([[.089,.761,0],[.262,.791,0],[.329,.714,0]],.042,'rubber',5)
    rod([.322,.735,0],[.466,.334,0],.067,'walnut',7,.061)
    break;
   case 17:
    L(0,0,0,.87,.191,.709,'black',12,1.11,2)
    L(0,.173,0,.988,.15,.765,'red',12,.99,2)
    L(0,.302,0,.895,.076,.694,'ink',12,1,2)
    L(0,.372,.017,.756,.091,.593,'bun',12,1,2)
    for(let i=-3;i<=3;i++){
     const w=.672*Math.sqrt(1-i*i/13)
     top(0,.468,.017+i*.072,w,.018,'amber');top(i*.091,.47,.017,.024,w*.8,'toast')
    }
    pivot(0,.326,-.341,0,-1.006,()=>{
     L(0,.313,-.012,.97,.181,.735,'red',12,.93,3)
     L(0,.269,-.012,.876,.068,.644,'ink',12,1,1)
     for(let j=-2;j<=2;j++)B(0,.224,-.01+j*.107,.67-.071*abs(j),.046,.032,'fog','uf')
     B(0,.268,.383,.416,.113,.121,'black')
    })
    break;
   case 18:
    L(0,0,0,.912,.078,.9,'rubber',9,1,2)
    L(0,.066,0,.903,.274,.899,'yellow',12,1.088,2)
    disk(0,.203,.472,.132,.117,'wh',8)
    for(let k=0;k<7;k++){
     const a=k*TAU/6,r=k===6?0:.298;
     spin(sin(a)*r,.346,cos(a)*r,.248,.355,.248,'por',[[0,.88],[.57,1],[1,.42]],5,true,2)
    }
    spin(0,.332,0,.996,.553,.97,'glass',[[0,1],[.53,.933],[.885,.62],[1,.38]],10,true,2)
    L(0,.877,0,.22,.123,.202,'yellow',8,1.06,2)
    break;
   case 19:
    for(const s of two){
     const x=s*.254;
     L(x,.046,0,.431,.904,.942,'filter',10,1,0)
     for(const y of [0,.922])L(x,y,0,.447,.078,.998,'fog',10,1,y?2:0)
     L(x,.998,0,.365,.002,.772,'ink',9,1,2)
    }break;
   case 20:
    for(let i=-1;i<=1;i++){
     let x=i*.295;
     pivot(x,0,0,0,-.049,()=>{
      B(x,0,i*.31,.391,.966,.294,'por',sides)
      F(x,.041,i*.31+.149,.354,.877,'char')
     })
    }break;
   case 21:
    for(let j=0;j<5;j++)B((j-2)*.01,.016,j*.076-.24,.43,.046,.42,'fog','frl')
    spin(0,.017,0,.409,.96,.324,'paper',[[0,.63],[.742,2.32],[1,1.78]],9,false,2)
    path([[-.454,.685,.365],[-.209,.013,.3],[.209,.013,.3],[.454,.685,.365]],.017,'ink',3)
    rod([-.437,.632,.374],[.437,.632,.374],.017,'ink',3);break;
   case 22:
    for(let j=-2;j<=2;j++){
     const x=j*.17,z=-j*.147;
     B(x,0,z,.31,.93,.152,'sand',sides)
     F(x,.56,z+.079,.235,.306,'oak')
     disk(x,.71,z+.084,.128,.164,'walnut',7)
     F(x,.13,z+.082,.281,.009,'taupe')
    }break;
   case 23:
    for(const i of two)for(const j of two){
     const x=i*.244,z=j*.235;
     L(x,0,z,.401,.672,.425,i===j?'black':'por',8,1,2)
     top(x,.677,z,.179,.223,'fog');B(x,.662,z,.05,.154,.438,'rubber',rib)
    }break;
   case 24:
    for(let i=0;i<8;i++)Rb(0,i*.117,0,.952-i*.009,.112,.955,i%2?'pad':'felt',.057,i===7?2:0)
    B(0,.006,0,.103,.937,.978,'ash','fbt');break;
   case 25:
    L(0,0,0,.97,.137,.99,'black',8,.923,2)
    L(0,.12,0,.55,.564,.561,'fog',8,.92,2);
    rod([0,.668,0],[0,.947,0],.078,'wh')
    B(0,.862,.057,.308,.138,.291,'por',sides)
    F(0,.884,.207,.242,.085,'blue');disk(0,.535,.266,.192,.053,'metal',7);break;
   case 26:
    L(-.058,0,-.044,.811,.55,.743,'ice',8,1.106,2)
    Rb(-.061,0,.185,.807,.468,.579,'wh',.16,2)
    L(.291,.169,.169,.183,.551,.23,'en',6,.805,2)
    path([[.29,.712,.169],[.296,.946,.177],[.137,.977,.177]],.023,'chrome')
    band(.204,.185,.486,.458,.235,'por',.162,9)
    disk(-.166,.331,.478,.122,.081,'blue');break;
   case 27:
    B(0,.026,0,.986,.293,.862,'glass',sides)
    for(const j of two)for(let i=-2;i<=2;i++){
     const x=i*.192,z=j*.19,y=j<0?.973:.809;
     L(x,0,z,.098,.576,.237,'wh',5,.66,0)
     B(x,.567,z,.066,y-.566,.167,'por','frt')
     F(x,y-.167,z+.087,.057,.147,'ash')
    }break;
   case 28:
    Rb(0,0,0,.938,.057,.813,'steel',.167,2)
    L(-.031,.055,-.003,.333,.688,.213,'plum',7,.937,2)
    pivot(0,.794,0,0,PI/2,()=>L(0,.472,0,.968,.728,.371,'metal',10,1,0))
    band(0,.794,.405,.965,.367,'plum',.43,12)
    band(0,.794,-.307,.965,.367,'ink',.43,12)
    path([[0,.138,.013],[.324,.061,.134],[.467,.293,.162],[.204,.39,.044]],.022,'plum',3)
    break;
   case 29:
    B(0,0,0,.99,.185,.99,'felt',sides)
    for(let j=0;j<2;j++)pivot(0,.307,-.373,0,j?-.395:0,()=>{
     Rb(0,.202,.004,.731,.283,.758,'peach',.14,3)
     B(0,j?.172:.488,.095,.599,.049,.462,'coal',rib)
    })
    rod([0,.364,-.379],[.083,.366,-.49],.093,'rubber',5);break;
   case 30:
    B(0,0,0,.998,.179,.999,'por',sides)
    for(const j of two)for(let i=-2;i<=2;i++){
     const x=.187*i,z=j*.211,y=j>0?.616:.82;
     L(x,.175,z,.175,y,.297,'lilac',7,1,2)
     L(x,y+.174,z,.121,.005,.191,'violet',6,1,2)
    }break;
   case 31:
    Rb(0,0,0,.912,.176,.898,'wh',.116,2)
    spin(0,.151,.057,.909,.846,.564,'metal',[[0,1],[.54,.83],[1,.076]],9,false,2)
    O(-.013,.13,-.139,.931,.642,.704,'violet',7)
    path([[.011,.177,-.163],[.017,.217,-.416],[.016,.651,-.42],[.014,.731,.024]],.073,'por')
    for(const s of two)for(let j=0;j<4;j++)disk(s*(.23-j*.033),.25+j*.121,.338-j*.025,.036,.02,'fog',5)
    break;
   case 32:
    L(0,0,-.071,.64,.517,.719,'glass',7,.89,2)
    O(0,.375,0,.956,.616,.918,'wh',8)
    disk(0,.698,.468,.848,.364,'brass',10)
    disk(0,.698,.472,.747,.316,'char',10);break;
   case 33:
    L(0,0,0,.896,.245,.864,'en',10,.85,2)
    L(0,.106,0,.843,.127,.798,'ice',8,1,2)
    rod([0,.203,0],[0,.925,0],.026,'metal',5)
    path([[-.22,.213,0],[-.433,.341,0],[-.42,.664,0],[-.29,.778,0],[-.2,.864,0]],.034,'fog')
    B(-.216,.843,0,.237,.081,.226,'en',sides)
    path([[-.306,.832,.026],[0,.956,.025],[.333,.832,.025],[-.306,.832,.026]],.017,'brass',3)
    break;
   case 34:
    Rb(0,0,0,.984,.178,.934,'oak',.11,2)
    pivot(-.153,.18,0,0,-.254,()=>{
     B(-.174,.18,.034,.383,.804,.073,'black',sides)
     F(-.174,.226,.079,.349,.724,'screen')
    })
    for(let j=0;j<2;j++)L(.154+j*.175,.178,.208,.054,.223,.091,'walnut',5,1,2)
    path([[.187,.137,-.185],[.187,.678,-.185],[.369,.678,-.185]],.039,'metal')
    disk(.334,.634,-.168,.231,.341,'por');break;
   case 35:
    Rb(0,0,0,.991,.477,.981,'black',.073,2)
    for(let j=0;j<4;j++){
     const x=(j-1.5)*.224;
     pivot(x,.515,-.36,0,PI/2,()=>{
      L(x,.515,-.36,.193,.608,.769,'fog',6,1,0)
      L(x,1.119,-.36,.193,.14,.769,'yellow',6,1,2)
     })
    }
    F(.352,.183,.491,.089,.136,'light');break;
   case 36:
    L(0,0,0,.961,.095,.973,'rubber',8,1,2)
    for(let j=0;j<3;j++){
     L(0,.095+j*.3,0,.816,.297,.81,'wh',8,1,2)
     for(let i=0;i<4;i++)pivot(0,0,0,1,PI*.25+i*PI/2,()=>disk(0,.238+j*.3,.385,.31,.162,'fog',6))
    }
    band(0,.086,.447,.822,.144,'black',.33,9);break;
   case 37:
    Rb(0,0,.09,.983,.084,.801,'plum',.127,2)
    rod([-.422,.048,.449],[.422,.048,.449],.033,'steel',6)
    rod([0,.072,-.029],[0,.766,-.121],.039,'metal',7)
    L(0,.637,-.12,.114,.075,.116,'plum',6)
    L(0,.682,-.103,.411,.195,.485,'glass',8,1,2)
    L(0,.733,-.103,.219,.151,.271,'steel',7,1,2)
    L(0,.874,-.103,.433,.081,.493,'plum',8,.84,2)
    path([[.094,.933,-.102],[.259,.973,-.063],[.242,.787,-.083],[.096,.77,-.104]],.052,'ink',4)
    break;
   case 38:
    Rb(0,0,0,1,.044,.996,'rubber',.116,2)
    Rb(0,.042,.075,.92,.066,.693,'wh',.103,2)
    rod([-.408,.072,.396],[.404,.072,.396],.043,'teal',6)
    Rb(0,.1,-.132,.47,.352,.519,'wh',.197,2)
    L(0,.117,.061,.414,.293,.379,'ice',8,.809,2)
    L(0,.436,-.132,.248,.071,.214,'teal',7,1,2)
    rod([0,.47,-.132],[0,.891,-.165],.064,'wh',6)
    path([[0,.785,-.166],[.182,.849,-.174],[.129,.957,-.176],[0,.945,-.16],[0,.862,-.158]],.041,'teal')
    break;
   case 39:
    Rb(.213,.023,0,.434,.572,.873,'red',.189,2)
    path([[.056,.507,0],[.07,.892,0],[.373,.831,0],[.437,.467,0]],.069,'rubber',5)
    rod([.062,.298,0],[-.293,.24,0],.244,'glass',8,.111)
    rod([-.195,.231,0],[-.488,.164,0],.101,'ink',6,.071)
    B(.203,0,.022,.312,.04,.604,'black',sides);break;
   case 40:
    Rb(0,0,0,.981,.143,.976,'sky',.131)
    spin(0,.132,0,.973,.394,.981,'wh',[[0,1],[.613,.88],[1,.63]],8,true,2)
    path([[0,.434,-.277],[0,.809,-.234],[0,.921,.154],[0,.487,.287]],.074,'sky',6)
    L(0,.0,.111,.277,.056,.191,'ice',8,1,1);break;
   case 41:
    Rb(-.073,.054,-.047,.719,.549,.746,'yellow',.18,2)
    for(const s of two)pivot(s*.373,.224,-.178,2,PI/2,()=>{
     L(s*.373,.161,-.178,.449,.13,.367,'black',9,1,3)
    })
    path([[0,.312,.33],[.151,.423,.423],[.239,.814,.419],[.062,.961,.299],[-.218,.87,.169],[-.212,.688,-.123]],.052,'rubber',5)
    rod([.327,.186,.365],[.326,.855,.201],.029,'steel',5)
    for(let j=0;j<5;j++)L(.189+j*.009,.518+j*.051,.416,.126,.02,.11,'fog',5,1,0)
    break;
   case 42:
    for(let j=-2;j<=2;j++){
     const x=j*.195,ht=[.53,.386,.639,.216,.357][j+2];
     B(x,0,0,.176,ht*.5,.627,'rubber',sides)
     B(x,ht*.48,0,.176,ht*.288,.634,j%2?'red':'fog',rib)
     L(x,ht*.76,0,.091,.407,.321,'black',5,j%2?.79:1.18,2)
    }break;
   case 43:
    for(let j=0;j<2;j++){
     const x=j*.103-.06,y=j*.313;
     Rb(x,y,0,.864-j*.121,.663,.947-j*.147,'felt',.111,0)
     top(x,y+.427,0,.728-j*.121,.856-j*.142,'fog')
     for(const side of two)path([[x+side*.294,y+.555,.441-j*.067],[x+side*.223,y+.81,.208],[x+side*.27,y+.61,-.292]],.019,'walnut',3)
    }break;
   case 44:
    B(0,0,0,.998,.094,.962,'oak',sides)
    B(0,.091,-.224,.987,.328,.486,'ash',sides)
    for(let i=0;i<9;i++){
     const j=i<5,x=j?(i-2)*.187:(i-6.5)*.219,y=j?.094:.42,z=j?.237:-.222;
     L(x,y,z,.166,.442,.362,'glass',6,1,0)
     L(x,y,z,.159,.311,.338,['clay','sand','coffee','amber','sage'][i%5],5,1,2)
     L(x,y+.425,z,.168,.103,.364,'oak',6,1,2)
    }break;
   case 45:
    Rb(0,0,0,.918,.493,.944,'en',.136,2)
    for(let j=0;j<4;j++){
     const x=(j-1.5)*.213;
     rod([x,.453,0],[x*1.234,.793,0],.047,'oak')
     L(x*1.203,.731,0,.14,.137,.204,'walnut',6,1,2)
     L(x*1.203,.853,0,.146,.14,.217,'ash',6,j%2?1.3:.87,2)
    }break;
   case 46: // Fixed 60° display, dimensions refer to the puck before tilt.
    for(const s of two)path([[s*.279,.02,.332],[s*.279,.02,-.34],[s*.279,.549,-.186]],.018,'metal',3)
    pivot(0,.488,0,0,PI/3,()=>{
     L(0,.375,0,1,.205,1,'wh',14,1,3);L(0,.423,0,1.008,.031,1.008,'ink',14,1,0)
     L(-.045,.581,-.174,.215,.087,.217,'por',8,1,2)
    });break;
   case 47:
    Rb(0,0,-.137,.987,.983,.649,'taupe',.156)
    Rb(0,.943,-.137,.962,.057,.643,'en',.217,2)
    F(0,.019,.192,.943,.274,'rubber');L(0,.012,.183,.886,.183,.626,'wh',12,.99,2)
    F(0,.593,.191,.84,.007,'trim');disk(.243,.74,.191,.047,.031,'light');break;
   case 48:
    L(0,0,0,.962,.756,.998,'wh',12,1,2)
    L(0,.599,0,.976,.171,1,'fog',12,1,2)
    for(const s of two){
     L(s*.209,.757,.135,.347,.217,.356,'pad',8,1,2)
     B(s*.254,.761,-.137,.114,.189,.211,'rubber',sides)
    }break;
   case 49:
    B(0,0,0,.999,.047,.72,'metal',sides)
    B(0,.044,-.11,.991,1.105,.035,'glass',sides)
    Rb(0,.117,0,.798,.98,.197,'wh',.093)
    for(const s of two)disk(s*.171,.616,-.105,.31,.414,'peach',8)
    path([[-.207,.514,.088],[-.17,.762,.201],[.169,.762,.201],[.206,.518,.088]],.052,'amber',5)
    break;
   case 50:
    L(0,0,-.019,.991,.812,.956,'pink',14,.994,2)
    L(0,.807,-.019,.917,.176,.885,'metal',14,1,2)
    Rb(0,.067,.301,.761,.73,.244,'pink',.074,2)
    top(0,.992,.048,.34,.068,'black');break;
   case 51:
    B(0,0,0,.998,.094,1,'en',sides)
    for(const s of two){
     const y=.623+s*.154;
     rod([-.371,y,-.148],[.367,y,-.148],.129,'black',6)
     path([[-.308,y-.043,-.022],[0,y+.056,-.02],[.321,y-.043,-.022]],.029,'amber',3)
    }
    for(const x of [-.351,-.117,.117,.351]){
     disk(x,.253,.413,.044,.137,'amber',6)
     for(let j=0;j<3;j++){let a=j*TAU/3;rod([x,.248,.382],[x+cos(a)*.11,.248+sin(a)*.137,.382],.016,'rubber',3)}
    }break;
   case 52:
    L(0,0,0,.981,.22,.976,'black',8,.775,2)
    pivot(0,.145,0,0,-.283,()=>{
     spin(0,.14,0,.596,.602,.532,'rubber',[[0,.779],[.4,.844],[.78,.986],[1,.731]],7,true,2)
     disk(0,.534,.261,.157,.065,'steel',7)
     for(const [a,b] of [[0,.78],[-.222,.918],[.222,.918]]){
      disk(a,b,0,.465,.199,'black',8);disk(a,b,.067,.385,.161,'metal',8);
      disk(a,b,.085,.262,.107,'char',7)
     }
    });break;
   case 53:
    for(const s of two)path([[s*.318,.031,.21],[s*.318,.031,-.309],[s*.318,.747,-.181]],.02,'brass',3)
    pivot(0,.5,0,0,-.301,()=>{
     Rb(0,.012,0,.998,.963,.092,'wh',.097)
     F(0,.808,.05,.315,.086,'coal')
     for(const x of two)for(const y of two)disk(x*.321,.5+y*.287,.051,.191,.198,'metal',8)
    });break;
   case 54:
    Rb(0,0,0,.964,.637,.993,'taupe',.174,2)
    Rb(0,.61,-.322,.941,.389,.348,'en',.16,2)
    for(const s of two){
     L(s*.215,.628,.086,.396,.095,.609,'ice',9,1,2)
     L(s*.215,.641,.086,.367,.034,.593,'sky',9,1,2)
     for(let i=-1;i<=1;i++)rod([s*.215-.106,.676,.08+i*.115],[s*.215+.103,.676,.08+i*.115],.044,'blue',5)
    }top(0,1.001,-.307,.312,.159,'ink');break;
   case 55:case 56:
    for(let i=-1;i<=1;i++){
     const w=id===55?.657:.344,x=i*(id===55?.091:.185);
     pivot(0,.4,.272,1,-i*.41,()=>{
      Rb(x,.044+(i+1)*.307,0,w,.292,.748,id===55?['felt','sand','denim'][i+1]:['ash','oak','walnut'][i+1],.063,2);
      if(id===55)F(x,.088+(i+1)*.307,.378,w*.89,.05,'ash')
     })
    }
    if(id===56)B(0,.896,.305,.09,.083,.273,'trim',sides);break;
   case 57:
    L(0,0,0,.756,.115,.807,'en',9,.798,2);
    rod([0,.076,-.05],[0,.641,-.05],.054,'brass',6)
    pivot(0,.646,0,0,PI/2,()=>L(0,.406,0,.971,.444,.693,'metal',14,1,0))
    for(let i=0;i<4;i++)pivot(0,.646,.087,2,i*PI/2,()=>face([[-.043,.665,.067],[.178,.765,.146],[.136,.934,.132],[-.092,.893,.068]],'en'))
    F(0,.296,.228,.989,.702,'grill')
    band(0,.646,.239,.997,.71,'brass',.055,16)
    knob(0,.646,.237,.234,.168,'brass',10);break;
   case 58:
    Rb(0,0,0,.969,.143,.942,'wh',.091,2)
    Rb(.249,.135,0,.349,.744,.851,'sky',.175,2)
    Rb(-.019,.603,0,.868,.277,.873,'por',.12)
    B(-.341,.441,0,.213,.18,.498,'sky',sides)
    rod([-.344,.154,0],[-.344,.453,0],.011,'metal')
    B(-.314,.138,.06,.331,.02,.851,'pad',sides)
    pivot(.443,.671,0,2,-PI/2,()=>L(.443,.644,0,.299,.078,.597,'metal',8,1,2))
    L(.196,.878,0,.146,.122,.283,'thread',6,1,2)
    rod([.19,.966,.023],[-.343,.865,.042],.006,'red',3)
    knob(.173,.692,.442,.139,.155,'sky',6);break;
   case 59:
    L(-.074,0,0,.821,.044,.887,'clay',12,1.19,2)
    pivot(-.068,.176,0,2,-.165,()=>{
     L(-.068,.047,0,.411,.343,.636,'clay',11,1.386,2)
     L(-.068,.385,0,.493,.006,.776,'coffee',10,1,2)
     band(.24,.226,0,.341,.167,'clay',.333,9)
    })
    for(let i=0;i<14;i++){
     const a=i*1.27,r=.088+i*.016;
     pivot(r*cos(a),.411+.04*i,r*sin(a),2,.40*sin(a),()=>spin(r*cos(a),.411+i*.04,r*sin(a),.113,.058,.086,'coffee',[[0,.55],[.56,1],[1,.41]],5,true,2))
    }break;
   case 60:
    Rb(0,0,0,.994,.044,.91,'en',.103,2)
    for(let j=-1;j<=1;j++){
     const z=j*.268;
     for(let i=0;i<10;i++){
      const v=k=>[-.495+.966*k/10,.026+.497*(.5+.5*sin(k*.622+1.74+j*.407))+.013*k,z]
      const p=v(i),q=v(i+1),s=[0,0,.106]
      face([plus(p,s),plus(q,s),minus(q,s),minus(p,s)],['teal','aqua','wh'][j+1])
      face([plus(p,s),plus(q,s),plus(plus(q,s),[0,-.035,0]),plus(plus(p,s),[0,-.035,0])],'wave')
     }
    }
    rod([.379,.792,0],[-.071,.666,0],.159,'wh',9,.053)
    path([[.079,.772,0],[.126,.932,0],[.321,.952,0],[.34,.805,0]],.034,'teal')
    rod([-.077,.663,0],[-.251,.599,0],.058,'teal',6,.046)
    break;

  }
 }

 // 23 fixtures include a working counter. Exact 9F v2.1 envelopes, not a26 positions.
 const shelves=[.132,.326,.9,1.476];
 const tableGrid={
 T1:[[-.445,-.154,.058],[-.451,.217,0],[.046,-.142,.078],[.042,.209,0],[.466,-.025,.025]],
 T2:[[-.47,.073,.019],[-.077,-.047,0],[.396,.046,0]],
 T3:[[-.27,0,0],[.268,0,0]],T4:[[-.259,0,.03],[.21,.028,0]],W1:[[0,0,0]],W2:[[0,0,0]]};
 const wall=key=>/^[KVHRP][0-9]+$/.test(key);
 const tower=key=>key==='V1'||key==='V2';
 function buildCase(key){
  const {W:w,D:d,H:h,number}=orient(key);
  solid=0;
  report.fixtures.push({id:key,number,w,d,h});
  shadow(0,.013,0,w+.243,d+.29,.295,false,false)
  if(wall(key)){
   const high=tower(key),robot=key.startsWith('R')||key==='V3';
   const stops=high?[.132,1.476]:robot?[.326,.9]:shelves.slice(1)
   const topY=h-.068;
   const boards=[...stops,topY];
   B(0,0,-.015,w-.033,.109,.35,'line','frbl');
   B(0,.093,0,w-.031,stops[0]-.106,.377,'oak','frl');
   if(!high){
    F(0,.129,.1895,.003,.155,'trim');
    F(0,.126,.1896,.8,.003,'line')
    F(0,.278,.19,.137,.005,'brass')
   }
   for(let side of [-1,1]){
    B(side*(w/2-.011),.073,0,.022,h-.073,d,'oak','frlt');
    F(side*(w/2-.012),.087,d/2+.0004,.003,h-.103,'brass')
   }
   for(let i=0;i<boards.length;i++){
    const y=boards[i],n=boards[i+1],lip=d/2-.002;
    if(n){
     B(0,y,-d/2+.009,w-.042,n-y,.018,key==='H1'?'panel2':'panel','f')
     F(0,n-.055,-d/2+.0184,w-.044,.028,'light')
    }
    B(0,y-.020,-.005,w-.043,.020,d-.018,'shelf','ut')
    // Two chamfers bound the 20 mm bullnose and share the shelf material.
    const a=w/2-.0215;
    for(const [a1,z1,a2,z2,m] of [[-.020,lip-.012,-.016,lip,'trim'],[-.016,lip,-.003,lip,'edge'],[-.003,lip,0,lip-.012,'bleach']])
     face([[-a,y+a1,z1],[a,y+a1,z1],[a,y+a2,z2],[-a,y+a2,z2]],m)
    if(i>0){
     B(0,y-.024,.148,w-.075,.004,.023,'light','fu')
     F(0,y-.019,.197,w-.064,.003,'light')
    }
    if(n){
     // Unprinted ecru card in a copper holder, at the shelf lip.
     const x=(i%2?.30:-.30)
     B(x,y,.158,.086,.009,.031,'brass','ft')
     pivot(x,y,.159,0,-.31,()=>F(x,y+.008,.164,.077,.038,'por'))
    }
   }
   B(0,topY,-.001,w,.068,.398,'edge','ftbl');
   F(0,topY+.011,.1987,w-.016,.004,'brass')
  }else if(key==='POS'){
   B(0,.0,0,w-.09,.083,d-.058,'walnut')
   Rb(0,.076,0,w-.028,.82,d-.03,'oak',.04);
   for(let i=0;i<36;i++)F((i-17.5)*.052,.11,d/2-.014,.003,.737,'trim')
   Rb(0,.89,0,w,.06,d,'marble',.038)
   B(-.49,.95,.1,.205,.013,.14,'ink')
   B(-.49,.96,.1,.044,.11,.035,'metal')
   pivot(-.49,1.12,.1,0,-.21,()=>Rb(-.49,1.03,.1,.286,.192,.025,'black',.049))
   Rb(.53,.95,.06,.14,.032,.212,'rubber')
   top(.53,.983,.08,.116,.11,'screen')
  }else if(key[0]==='W'){
   B(0,0,0,w-.087,.07,d-.077,'trim')
   Rb(0,.065,0,w-.015,.489,d-.01,'en',.075,0)
   Rb(0,.542,0,w-.01,.008,d,'brass',.075,0)
   Rb(0,.55,0,w,.05,d,'marble',.075,2)
  }else{
   // Thin stone over oak frame. Fluted legs and a recessed brass shoe.
   for(const i of [-1,1])for(const j of [-1,1]){
    const x=i*(w*.5-.12),z=j*(d*.5-.12);
    B(x,0,z,.067,.076,.067,'brass','frlb')
    B(x,.076,z,.072,h-.14,.072,'trim','frlb')
    shadow(x,.013,z,.254,.25,.64)
   }
   B(0,h-.126,0,w-.132,.067,d-.132,'edge','frbl')
   Rb(0,h-.073,0,w-.015,.047,d-.015,'oak',.037,1)
   Rb(0,h-.029,0,w,.029,d,'marble',.046,2)
   for(let i of [-1,1])F(0,h-.066,i*(d/2-.007),w-.14,.005,'brass')
  }
 }
 function placeGroup(key,tier,rows){
  const {W,D,H,number}=orient(key),onWall=wall(key);
  const span=rows.reduce((s,r)=>s+r[3],0),gap=min(.13,(W-.078-span)/(rows.length+1));
  let cursor=-(span+(rows.length-1)*gap)/2;
  for(let i=0;i<rows.length;i++){
   const [id,,level,w,nomH,nomD,count,picture,title]=rows[i],flat=id==='H55'||id==='H56';
   const d=onWall?id==="H49"?.207:min(.374,picture?nomD*.8:nomD):id==="H53"?.147:nomD;
   let [x,z,plinth]=onWall?[cursor+w/2,min(.16-d/2,.19-d/2),0]:tableGrid[key][i];cursor+=w+gap;
   if(onWall&&d>.338)z=.194-d/2;
   if(onWall&&!picture&&d<=.33)z=.129-d/2;
   if(onWall)z=max(-.18+d/2,min(.193-d/2,z));
   let y=onWall?shelves[level]:H;
   const ht=flat?.04:id==="H46"?.34:id==="H49"?.26:id==="H53"?.295:nomH;
   if(flat)plinth=.01;
   if(onWall&&[1,6,10,12,13,31,46,48,50].includes(+id.slice(1)))plinth=id==='H01'||id==='H06'?.038:.026
   const footW=min(w+.075,W-.055),footD=min(d+.045,.375);
   solid=0;
   if(plinth>0){
    if(onWall)z=max(-.18+footD/2,min(.196-footD/2,z));
    shadow(x,y+.001,z,footW*1.35,footD*1.23,.36,false,false)
    Rb(x,y,z,footW,plinth,footD,flat?'trim':onWall?'walnut':'edge',.059,2)
    if(!flat)F(x,y+plinth-.009,z+footD/2+.0006,footW*.87,.003,'brass')
    y+=plinth;
   }
   shadow(x,y+.001,z,w*1.47,d*1.39,.47,false,false);
   shadow(x,y+.0016,z,w*1.29,d*1.23,.66)
   if(onWall)shadow(x+.025,y+ht*.43,-D/2+.019,min(w*1.75,.796),ht*1.75,.54,true,false)
   part={id,key,tier,number,count,picture,title,flat,anchor:[x,y,z],size:[w,ht,d],low:[9,9,9],high:[-9,-9,-9]};
   if(variant==='B'&&picture){proj=catalog.coords[picture];report.pictures.push(picture)}
   const start=batches[1].ix.length+batches[2].ix.length;
   solid=1;model=[x,y,z,w,ht,d];fitted(+id.slice(1))
   part.triangles=(batches[1].ix.length+batches[2].ix.length-start)/3;
   if(!part.triangles)throw Error(id+' empty geometry');
   report.products.push(part);model=[0,0,0,1,1,1];part=null;proj=null;solid=0
  }
 }
 for(const key of Object.keys(catalog.cases)){
  buildCase(key)
  for(let level=0;level<4;level++){
   const items=catalog.items.filter(x=>x[1]===key&&x[2]===level)
   if(items.length)placeGroup(key,level,items)
  }
 }

 const gpu=[];
 report.faces={};let tri=0;
 for(let j=0;j<batches.length;j++){
  const b=batches[j];
  if(!b.ix.length)continue;
  const g=new T.BufferGeometry();
  for(const [key,arr,n] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2],['tint',b.t,4],['face',b.f,2],['imprint',b.art,4]])
   g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  g.setIndex(b.ix);g.computeBoundingBox();g.computeBoundingSphere();
  const m=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:uni,side:j>=2?T.FrontSide:T.DoubleSide,transparent:j>=2,depthWrite:j<2,
    defines:{...(j===2?{GLAZE:1}:{}),...(j===3?{CONTACT:1}:{}),...(pic&&(j===1||j===2)?{CUTS:1}:{})}});
  m.forceSinglePass=true;
  const mesh=new T.Mesh(g,m);mesh.name='HUMMIO · '+b.name;mesh.renderOrder=j===3?1:j===2?2:0;
  mesh.onBeforeRender=()=>{uni.night.value=typeof day==='number'?[0,.28,1][day]:0}
  root.add(mesh);gpu.push(mesh);tri+=b.ix.length/3;report.faces[b.name]=b.ix.length/3
 }
 report.triangles=tri;report.calls=gpu.length;report.goods=tri-report.faces.cabinets;
 report.buildMs=performance.now()-t0
 const ready=Promise.all(loaded).then(()=>{report.readyMs=performance.now()-t0})
 // Reject triangles only if all three vertices lie beyond the same clip plane.
 // Never exchange silhouettes for a billboard, even at full-floor scale.
 const fr=new T.Frustum(),vp=new T.Matrix4();
 const cuts=gpu.map(mesh=>{
  const g=mesh.geometry,a=g.index,p=g.getAttribute('position'),mask=new Uint8Array(p.count),src=a.array.slice();
  a.setUsage(T.DynamicDrawUsage);
  return ()=>{
   const arr=p.array,planes=fr.planes;
   if(!fr.intersectsBox(g.boundingBox)){mesh.visible=false;return}
   let any=0;
   for(let i=0,k=0;i<p.count;i++,k+=3){
    const x=arr[k],y=arr[k+1],z=arr[k+2];let flag=0
    for(let j=0;j<6;j++){
     const q=planes[j],n=q.normal
     if(x*n.x+y*n.y+z*n.z+q.constant<-.003)flag|=1<<j
    }
    mask[i]=flag;any|=flag
   }
   let n=0;
   if(any)for(let j=0;j<src.length;j+=3){
    const i=src[j],u=src[j+1],v=src[j+2]
    if(mask[i]&mask[u]&mask[v])continue;
    a.array[n++]=i;a.array[n++]=u;a.array[n++]=v
   }else{
    n=src.length;
    if(g.drawRange.count===n){mesh.visible=true;return}
    a.array.set(src)
   }
   g.setDrawRange(0,n);mesh.visible=n>0
   if(n){a.updateRange.count=n;a.needsUpdate=true}
  }
 });
 const prev=new T.Matrix4()
 function update(cam){
  if(!cam)return;
  root.updateWorldMatrix(true,false)
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(root.matrixWorld);
  if(prev.equals(vp))return;prev.copy(vp);
  fr.setFromProjectionMatrix(vp)
  for(const cut of cuts)cut()
 }
 const cleanup=guard(C,h,T);
 function dispose(){cleanup();root.removeFromParent();for(const o of gpu){o.geometry.dispose();o.material.dispose()}for(const t of all)t.dispose()}
 return {root,report,dispose,ready,update}
}
// The original 9F background submits even the courtyard eight-floor terrace under an opaque slab.
// Reject only a completely covered exterior, or objects outside a ray's possible depth.
// This guard is scoped to the shop and released when exiting 9F.
function guard(C,h,T){
 const W=C.scene.parent;if(!W?.isScene)return ()=>{};
 const before=W.onBeforeRender,after=W.onAfterRender,hidden=[];
 const test=new T.Vector3(),dir=new T.Vector3();
 function covered(cam){
  if(!cam.isOrthographicCamera)return false;
  cam.getWorldDirection(dir);
  if(dir.y>-.18)return false;
  const span=(cam.top-cam.bottom)/cam.zoom;
  if(span>9)return false;
  const ct=new T.Vector3(0,0,0).unproject(cam);
  ct.addScaledVector(dir,(h+.9-ct.y)/dir.y)
  if(ct.x<325.4||ct.x>332.2||ct.z< -41.8||ct.z> -31.0)return false;
  // Project each corner first onto the solid shop floor, then cap it against
  // the opaque E2 lining. Require the whole quadrilateral to be inside.
  let left=Infinity,right=-Infinity,v0=Infinity,v1=-Infinity,y1=0;
  for(const i of [-1,1])for(const j of [-1,1]){
   test.set(i,j,-1).unproject(cam);
   if(test.y<h+.025)return false;
   const k=(h-test.y)/dir.y,limit=dir.x>.001?(331.918-test.x)/dir.x:Infinity;
   if(limit<0)return false;
   test.addScaledVector(dir,Math.min(k,limit));
   left=Math.min(left,test.x-260);right=Math.max(right,test.x-260);y1=Math.max(y1,test.y-h);
   v0=Math.min(v0,18-test.z);v1=Math.max(v1,18-test.z);
  }
  return left>65.51&&right<71.93&&v0>49.06&&v1<58.83&&y1<3.43
 }
 W.onBeforeRender=function(r,s,cam){
  before?.apply(this,arguments);
  if(C.scene.visible||!covered(cam))return;
  for(const o of W.children)if(o.visible&&!o.isLight){o.visible=false;hidden.push(o)}
 }
 W.onAfterRender=function(){for(const o of hidden)o.visible=true;hidden.length=0;after?.apply(this,arguments)}
 return ()=>{W.onBeforeRender=before;W.onAfterRender=after}
}
// 2026-12-22 새 9층(unit9 v2.1)에 끼우기: 새 9층이 자기 가구를 그리므로, 이 매장 23개 자리(번호 52~74)만 unit9 가 비우고 여기서 그림.
// 바닥은 이웃 매장과 같은 새 9층 바닥(+14 mm)을 그대로 쓰고, 이 매장 그림자만 그 위에 얹음. 간판·벽 그림은 그대로.
const items=new Set(Object.values(catalog.cases).map(v=>v[7]));
function attach(C,h){
 const shop=C.hummio=mount(C,h+.004),kit=C.fashion19,refresh=kit.update,free=kit.dispose;
 C.retailReady20=Promise.all([C.retailReady20,shop.ready]);
 kit.update=function(pose,cam){const r=refresh.apply(this,arguments);shop.update(cam);return r};
 kit.dispose=function(){shop.dispose();C.hummio=null;return free.apply(this,arguments)};
}
window.Hummio9={mount,attach,items,views,look,mode,catalog}
})();
