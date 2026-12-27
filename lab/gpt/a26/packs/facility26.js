// AN’S | Facilities. Coordinates in plan metres. No floor, door or product edits.
;window.Facility26=(()=>{
'use strict'
const {sin,cos,sqrt,hypot,min,max,PI,round,abs,ceil,floor,log}=Math,tau=PI*2
const ink='212a38',rub='333844',white='f8f4e9',ice='d2e3e5',blue='2b5881',aqua='1f948f',lime='85dbb0',ink2='465568',red='c74538',orange='ea9134',gold='ce9956',cream='ecdac1',tan='bc8656',wood='885138',rose='d88584',plum='743040',sage='7ba697',steel='a4b2be',silver='d4dce0',navy='223b58',lemon='f7cb51',black='101826',paper='fff9ef'
const finish=[aqua,plum,blue,sage,'8975a2',wood,red,'456179','de7248','2b706f',gold,'59687d']
const metal=1,gloss=2,cloth=3,timber=4,lit=5,lens=6,shadow=7,print=8
const vert=[
'attribute vec4 tint;', 'attribute vec2 st;', 'varying vec4 color;', 'varying vec2 uv0;', 'varying vec3 p;',
'void main(){color=tint;uv0=st;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
].join('\n')
const frag=[
'varying vec4 color;varying vec2 uv0; varying vec3 p;uniform sampler2D labels;',
'void main(){',
' vec3 c=color.rgb;float f=floor(color.a+.5);float a=1.;',
' vec3 n=normalize(cross(dFdx(p),dFdy(p))+vec3(0.,1.e-10,0.));',
' vec3 V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));',
' vec3 R=reflect(-V,n);float e=1.-abs(dot(V,n));',
' float light=.79+.22*max(dot(n,vec3(-.465,.78,.4)),0.)+.062*n.y;',
' if(f==8.){c=texture2D(labels,uv0).rgb;}',
' else if(f==7.){a=.32*(1.-smoothstep(.46,1.,length(2.*uv0-1.)));}',
' else if(f==6.){a=.095+.22*e*e+.13*smoothstep(.66,1.,sin(dot(p,vec3(6.,2.,5.))));c=mix(c,vec3(1.),.28);}',
' else if(f==5.){c=min(vec3(1.),c*1.14+.049);}',
' else{c*=light;',
' if(f==4.)c*=.97+.03*sin(168.*p.y+sin(26.*p.z+37.*p.x));',
' if(f==3.)c*=.967+.06*fract(52.982*fract(dot(floor(p.xy*450.+p.z*405.),vec2(.06711,.005837))));',
' if(f==1.||f==2.){float r=smoothstep(.73,1.,sin(dot(R,vec3(8.1,4.1,-2.5))));',
' c+=vec3(.96,.98,1.)*(.16*e*e+.22*r+.12*pow(max(0.,dot(R,vec3(.36,.88,.3))),19.))*(f==1.?1.:.46);',
' if(f==1.)c*=.89+.102*sin(R.y*7.+p.y*5.);}',
' }',
' c=clamp(c,.0,1.);gl_FragColor=vec4(mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c)),a);',
' #include <encodings_fragment>',
'}'].join('\n')
function atlas(T){
 const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=1024
 const c=sheet.getContext('2d'),slots=new Map(),tex=new T.CanvasTexture(sheet)
 tex.flipY=false;tex.anisotropy=2;tex.name='AN’S · displays and controls'
 const rect=(x,y,w,h,b)=>{c.fillStyle='#'+b;c.fillRect(x,y,w,h)}
 // What each small screen shows: rows of [left, right], then the button. Only names and numbers, no logos.
 const screens={
  '셀프 계산':[['상품을 찍어 주세요'],['담은 물건','0개'],['낼 돈','0원'],'카드 · 간편 결제'],
  'CARD':[['카드를 꽂거나'],['가까이 대 주세요'],['낼 돈','0원'],'서명 없음'],
  'ORDER':[['주문 번호','-'],['담은 물건','0개'],['낼 돈','0원'],'계산하기'],
  '영화 예매':[['1관','19:30'],['2관','20:10'],['3관','20:50'],'자리 고르기'],
  '결제 내역':[['오늘 결제','128건'],['취소','2건'],['영수증','다시 찍기'],'닫기'],
  '대여 접수':[['유모차','6대 남음'],['휠체어','4대 남음'],['맡긴 물건','3개'],'접수하기'],
  '대여':[['유모차','6대'],['휠체어','4대'],['보조 배터리','9개'],'빌리기'],
  '업무 현황':[['오늘 할 일','8'],['하는 중','3'],['끝난 일','5'],'09:40 고침'],
  '작업 현황':[['오늘 할 일','8'],['하는 중','3'],['끝난 일','5'],'09:40 고침'],
  '근무 일지':[['아침 조','6명'],['낮 조','7명'],['밤 조','4명'],'모두 나옴'],
  '출입 기록':[['19:31','직원 문'],['19:36','화물 문'],['19:40','직원 문'],'이상 없음'],
  '통합 관제':[['승강기','정상'],['소방','정상'],['주차','정상'],'이상 없음'],
  '입고 검수':[['상자','24개'],['검사 끝','18개'],['남음','6개'],'이어서 하기'],
  '입고 온도':[['냉장','4°C'],['냉동','-18°C'],['상온','21°C'],'모두 알맞음'],
  '충전 검사':[['압력','정상'],['무게','1.2 kg'],['날짜','7월'],'합격'],
  'PRESS':[['압력','6 bar'],['덮개','닫힘'],['상태','대기'],'시작'],
  '보행 분석':[['발 길이','262 mm'],['왼발','49%'],['오른발','51%'],'다시 재기'],
  '측정':[['길이','262 mm'],['너비','101 mm'],['사이즈','265'],'다시 재기'],
  '조명':[['밝기','70%'],['매장','켜짐'],['창고','꺼짐'],'한꺼번에 끄기'],
  '공기':[['온도','22°C'],['습도','45%'],['바람','약'],'자동'],
  '설치 예약':[['7/26','오전'],['7/26','오후'],['7/27','오전'],'날짜 고르기'],
  '배송 조회':[['접수','7/23'],['나감','7/24'],['도착','7/26'],'조회하기'],
  '매점 주문':[['팝콘','6,000'],['콜라','3,500'],['핫도그','5,500'],['팝콘 묶음','12,000']]
 }
 // ratio: width / height of the real plate, so that the letters keep their own shape on it.
 function tile(name,ratio=166/94){
  const kin=slots.get(name)
  if(kin&&(name.includes('|tag40')||name.includes('|boutique40')||name.includes('|marquee')||abs(log(kin.ratio/ratio))<.22))return kin
  if(kin){const other=name+'¦'+ratio.toFixed(1);return slots.get(other)||(slots.size<40?make(other,ratio):kin)}
  return make(name,ratio)
 }
 function make(name,ratio){
  const k=slots.size,x=k%6*170,y=floor(k/6)*98
  if(y>924)throw Error('equipment atlas capacity')
  slots.set(name,Object.assign([(x+1)/1024,(y+1)/1024,166/1024,94/1024],{ratio}))
  const pull=166/94/ratio
  c.save();c.translate(x,y)
  const [s,mode='name',bg=navy,fg=white]=name.split('¦')[0].split('|')
  rect(0,0,168,96,bg)
  function text(t,X,Y,col,h){
   c.font='700 '+h+'px Pretendard, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#'+col;c.fillText(t,X,Y,156)
  }
  // One word or number on a plate: as large as fits, in its own proportions.
  function word(t,Y,col,h,wide=150,high=66){
   c.save();c.font='700 '+h+'px Pretendard, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#'+col
   const k=abs(log(pull))<.12?1:pull,W=c.measureText(t).width*k,big=min(wide/W,k===1?1:high/h/.8)
   c.translate(84,Y);c.scale(k*big,big);c.fillText(t,0,0);c.restore()
  }
  const line=(t,X,Y,col,h,al,w)=>{c.font='700 '+h+'px Pretendard, sans-serif';c.textAlign=al;c.textBaseline='middle';c.fillStyle='#'+col;c.fillText(t,X,Y,w)}
  if(mode==='cam'){
   const n=parseInt(s)
   rect(0,0,168,69,['75949e','728594','658388','869cad','4e697f','566578'][n%6])
   c.fillStyle='#bbc7c4';c.beginPath();c.moveTo(72,25);c.lineTo(98,25);c.lineTo(170,94);c.lineTo(0,94);c.fill()
   for(let j=0;j<4;j++){let a=(19*j+n*37)%137;rect(a,26+j*6,19,26,navy);rect(a+2,29+j*6,15,10,ice)}
   rect(0,0,168,20,black);rect(4,6,7,7,red);text('CAM   0'+(n+1)+'    19:42',86,10,ice,14)
   for(let j=0;j<4;j++)rect(18+37*j,79,20,2,white)
  }else if(mode==='fire'){
   for(let j=0;j<6;j++)for(let i=0;i<10;i++)rect(8+i*15,8+j*13,12,10,(j*6+i)%13?i%4===1?'d69d5d':'5b928e':red)
   rect(6,47,154,2,white)
  }else if(mode==='seat'){
   rect(16,10,136,4,ice)
   for(let i=0;i<10;i++)for(let j=0;j<5;j++)rect(15+i*14,24+j*11,11,8,(i+j*2)%9===0?orange:i===4?bg:aqua)
   text('SCREEN   '+s,84,87,white,14)
  }else if(mode==='desk'){
   rect(0,0,168,22,bg);rect(0,22,168,74,ice);text(s==='CARD'?'카드 결제':s==='ORDER'?'주문':s,84,12,fg,17)
   const rows=screens[s]||screens.ORDER
   for(let i=0;i<3;i++){
    const [a,b]=rows[i];line(a,b?8:84,33+15*i,ink,13,b?'left':'center',b?92:152)
    if(b)line(b,160,33+15*i,'205f86',13,'right',74)
   }
   rect(7,76,154,17,'205f86');line(rows[3],84,85,white,12.5,'center',146)
  }else if(mode==='tag40'){
   rect(0,0,168,96,'f8f3e8');rect(0,0,7,96,'946b38')
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#201f1e'
   c.font='bold 46px Pretendard,sans-serif';c.fillText(s,87,49,149)
  }else if(mode==='boutique40'){
   // Customer display, on the original monitor. Keep both the wordmark and accents inside the bezel.
   rect(0,0,168,96,bg)
   rect(0,0,168,4,'d9bb87')
   rect(12,56,144,1,'bca679')
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#'+fg
   c.font='600 22px Pretendard,sans-serif';c.fillText(s,84,32,145)
   c.font='600 17px Pretendard,sans-serif';c.fillStyle='#f4dec0'
   c.fillText('계 산   ·   포 장',84,76,140)
  }else if(mode==='code'){
   rect(0,0,168,96,white)
   for(let x=9;x<157;x+=5)rect(x,8,1+(x*11)%4,55,ink)
   text(s,84,81,ink,17)
  }else if(mode==='marquee'){
   // These physical plaques have different aspect ratios. Fit the actual glyph
   // bounds inside the raised frame, including the side bearings and accents.
   const ratio=+name.split('|')[4]
   rect(4,6,160,84,fg);rect(6,10,156,76,bg)
   c.font='700 60px Pretendard, Arial, sans-serif'
   c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#'+fg
   const m=c.measureText(s),L=m.actualBoundingBoxLeft||0,R=m.actualBoundingBoxRight||m.width
   const up=m.actualBoundingBoxAscent||46,down=m.actualBoundingBoxDescent||0
   const stretch=166/(94*ratio)
   const scale=min(128/((L+R)*stretch),53/(up+down))
   c.translate(84,48);c.scale(stretch*scale,scale)
   c.fillText(s,(L-R)/2,(up-down)/2)
  }else if(mode==='order'){
   rect(0,0,168,32,bg);text(s,84,16,fg,21)
   rect(0,33,168,63,ice)
   for(let i=0;i<4;i++){const [a,b]=screens['매점 주문'][i];line(a,9,41+15*i,ink,13,'left',88);line(b,159,41+15*i,'205f86',13,'right',60)}
  }else if(mode==='card'){
   rect(5,5,158,86,fg);rect(8,8,152,80,bg);word(s,50,fg,31,138,60)
  }else word(s,49,fg,mode==='led'?47:34)
  c.restore();return slots.get(name)
 }
 tile.mapRoom40=()=>slots.size<=36
 return {tex,tile}
}
function install(b,T){
 const key=b.level,F=key==='B1'?0:parseInt(key),rows=window.Shops26?.fac(key,layout[F])||layout[F]
 if(!rows||key!==(F?F+'F':'B1')||b.facility26)return
 const unit=F<2?b.C?.unit21:b.C?.['unit'+F],parent=F<2?unit?.scene:unit?.root
 if(!parent)return
 const eye=window.Shops26?.eye40L?.(key)
 const set=atlas(T),arr=[0,1].map(()=>({v:[],ix:[],groups:[]})),rgb={},reports=[]
 let x0=0,y0=0,z0=0,fx=0,fy=-1,seq=0,accent,dim,group,lo,hi
 const offset=F===0?.022:F===1?.036:0
 function vertex(a,b,h){
  let X=x0-fy*a+fx*b,Y=y0+fx*a+fy*b,H=z0+h
  lo[0]=min(lo[0],X);hi[0]=max(hi[0],X);lo[1]=min(lo[1],Y);hi[1]=max(hi[1],Y);lo[2]=min(lo[2],H);hi[2]=max(hi[2],H)
  return [X,H,-Y]
 }
 function face(pp,c,m=0,uv=null){
  const o=arr[+(m===lens||m===shadow)],first=o.v.length/9
  let col=rgb[c]??=(a=>[(a>>16)/255,(a>>8&255)/255,(a&255)/255])(parseInt(c,16))
  for(let i=0;i<pp.length;i++){
   const p=pp[i],u=i===1||i===2?1:0,v=i<2?1:0
   const a=vertex(p[0],p[1],p[2])
   o.v.push(a[0],a[1],a[2],col[0],col[1],col[2],m,uv?uv[0]+u*uv[2]:u,uv?uv[1]+v*uv[3]:v)
   if(i>=2)o.ix.push(first,first+i-1,first+i)
  }
 }
 // All shapes use the base as their height datum. Positive depth faces the user.
 function plane(x,y,z,w,h,c,m=0,dy=0){
  face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+dy,z+h],[x-w/2,y+dy,z+h]],c,m)
 }
 function label(x,y,z,w,h,str,dy=0){
  face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+dy,z+h],[x-w/2,y+dy,z+h]],white,print,set.tile(str,w/hypot(h,dy)))
 }
 function top(x,y,z,w,d,c,m=0,uv=null){
  face([[x-w/2,y+d/2,z],[x+w/2,y+d/2,z],[x+w/2,y-d/2,z],[x-w/2,y-d/2,z]],c,m,uv)
 }
 function shade(x,y,z,w,d){top(x,y,z+.0018,w*1.07,d*1.07,'392917',shadow)}
 function skin(a,b,c,m=0,cap=3){
  for(let i=0,j=a.length-1;i<a.length;j=i++)face([a[j],a[i],b[i],b[j]],c,m)
  if(cap&1)face(a,c,m)
  if(cap&2)face(b,c,m)
 }
 function box(x,y,z,w,d,h,c,m=0,r=0){
  let a=[],W=w*.5,D=d*.5
  if(r>0){
   r=min(r,W*.98,D*.98)
   for(let j=0;j<4;j++)for(let i=0;i<=2;i++){
    let t=(j+i*.5)*PI*.5
    a.push([x+(j===0||j===3?1:-1)*(W-r)+r*cos(t),y+(j<2?1:-1)*(D-r)+r*sin(t),z])
   }
  }else a=[[x-W,y-D,z],[x+W,y-D,z],[x+W,y+D,z],[x-W,y+D,z]]
  skin(a,a.map(([u,v])=>[u,v,z+h]),c,m)
 }
 function rod(x,y,z,u,v,w,r,c=steel,m=metal,n=7,end=r){
  let dx=u-x,dy=v-y,dz=w-z,L=hypot(dx,dy,dz)||1,t=hypot(dx,dy)
  const ax=t?-dy/t:1,ay=t?dx/t:0,bx=-ay*dz/L,by=ax*dz/L,bz=t/L
  let a=[],b=[]
  for(let i=0;i<n;i++){
   const angle=i*tau/n,s=cos(angle),q=sin(angle),A=ax*s+bx*q,B=ay*s+by*q,C=bz*q
   a.push([x+r*A,y+r*B,z+r*C]);b.push([u+end*A,v+end*B,w+end*C])
  }
  skin(a,b,c,m)
 }
 function cy(x,y,z,r,h,c,m=0,n=12,e=r){rod(x,y,z,x,y,z+h,r,c,m,n,e)}
 function disc(x,y,z,r,d,c,m=0,n=14){rod(x,y,z,x,y+d,z,r,c,m,n)}
 function rail(x,y,z,w,h,c=steel,r=.012){for(const s of [-1,1])rod(x+s*w/2,y,z,x+s*w/2,y,z+h,r,c);rod(x-w/2,y,z+h,x+w/2,y,z+h,r,c)}
 function dot(x,y,z,r,c){disc(x,y,z,r,.006,c,lit,8)}
 function stripe(x,y,z,w,h,c){plane(x,y,z,w,h,c)}
 function line(x,y,z,w,d,c){top(x,y,z,w,d,c)}
 function sheet(x,y,z,w=.17,d=.209){box(x,y,z,w,d,.009,paper);for(let i=0;i<4;i++)line(x-.01,y+i*d*.15-.041,z+.010,w*.69,.005,i?steel:blue)}
 function castors(w,d,r=.055,h=.12,x=0,y=0){
  for(let i of [-1,1])for(let j of [-1,1]){
   let u=x+i*(w/2-r-.012),v=y+j*(d/2-r-.011)
   disc(u,v-r*.39,r,r,r*.78,rub,0,10)
   disc(u,v-r*.42,r,r*.48,r*.84,silver,1,8)
   box(u,v,r*1.41,.029,.03,h-r*1.41+.006,steel,metal)
  }
 }
 function foot(x,y,z,w,d,h,c=ink){
  for(let i of [-1,1])for(let j of [-1,1])box(x+i*(w/2-.047),y+j*(d/2-.047),z,.046,.046,h,c,metal)
 }
 function work(w,d,h,c=steel,m=1){
  foot(0,0,0,w,d,h-.064,ink2)
  box(0,0,.13,w-.088,d-.072,.034,c,m)
  box(0,0,h-.072,w,d,.072,c,m,.021)
  shade(0,0,0,w*.92,d*.92)
 }
 function counter(w,d,h,c=ink2,cap=cream){
  box(0,0,0,w-.068,d-.064,.1,ink)
  box(0,0,.089,w-.032,d-.04,h-.145,c,timber,.024)
  box(0,0,h-.068,w,d,.068,cap,gloss,.025)
  stripe(0,d/2-.019,h-.135,w-.094,.014,gold)
  let q=max(1,round(w/.55))
  for(let j=1;j<q;j++)stripe((j/q-.5)*(w-.06),d/2-.018,.125,.007,h-.29,ink)
 }
 function handle(x,y,z,w,c=silver){for(let i of [-1,1])box(x+i*w*.47,y+.017,z,.013,.036,.018,c,1);rod(x-w/2,y+.035,z+.009,x+w/2,y+.035,z+.009,.01,c)}
 function bottle(x,y,z,r,h,c,pump=false){
  cy(x,y,z,r,h*.67,c,gloss,9);cy(x,y,z+h*.67,r,h*.135,c,2,9,r*.41)
  cy(x,y,z+h*.802,r*.43,h*.157,white,2,8);cy(x,y,z+h*.23,r*1.018,h*.267,paper,0,9)
  if(pump)box(x+r*.5,y,z+h*.95,r*1.7,.018,.018,white)
 }
 function cup(x,y,z,c=white,r=.042,h=.114){
  cy(x,y,z,r*.72,h,c,0,10,r);cy(x,y,z+h-.008,r+.003,.011,white,0,10);cy(x,y,z+h+.003,r*.844,.002,wood,0,10)
 }
 function tilt(x,y,z,w,h,c,screen=true){
  let s=h*.245
  for(let v of [0,-.032])plane(x,y+v,z,w,h,c,0,-s)
  for(let i of [-1,1])face([[x+i*w/2,y,z],[x+i*w/2,y-.032,z],[x+i*w/2,y-.032-s,z+h],[x+i*w/2,y-s,z+h]],ink2)
  top(x,y-.016-s,z+h,w,.032,black)
  if(screen)label(x,y+.002-.004,z+.018,w-.036,h-.036,typeof screen==='string'?screen:'ORDER|desk',-s+.009)
 }
 function monitor(x,y,z,w=.51,h=.3,s='작업 현황|desk'){
  box(x,y,z,.194,.131,.017,ink2,1,.01);box(x,y-.013,z+.012,.053,.036,h*.74,steel,1)
  tilt(x,y+.076,z+h*.351,w,h,black,s)
 }
 function keys(x,y,z,w=.317){
  box(x,y,z,w,.12,.015,ink2)
  for(let j=0;j<4;j++)line(x,y-.041+j*.025,z+.016,w-.026,.014,j===3?steel:rub)
  box(x+w*.5+.049,y,z,.051,.082,.024,ink,2,.022)
 }
 function printer(x,y,z,c=ink){
  box(x,y,z,.149,.177,.116,c,2,.021);box(x,y-.024,z+.113,.119,.032,.012,black)
  plane(x,y-.025,z+.116,.081,.062,paper,0,-.025);dot(x+.041,y+.09,z+.086,.005,lime)
 }
 function wand(x,y,z){
  box(x,y,z,.089,.097,.018,ink,1,.012)
  rod(x,y+.014,z+.01,x,y-.037,z+.147,.018,ink,0)
  box(x,y-.022,z+.132,.063,.106,.053,ink,0,.013);stripe(x,y+.032,z+.141,.043,.024,red)
 }

 // Work stations. Model sizes are bounded by each scheduled footprint.
 function payment(w,d,h,mode=0){
  let tall=w>1.45,u=tall?w*.215:w*.193,sign=mode%2===0?1:-1
  if(mode===4)sign=-1
  let x=sign*u
  monitor(-x,0,h,tall?.41:.29,tall?.246:.175,mode===1?'대여 접수|desk':mode===2?'영화 예매|desk':'결제 내역|desk')
  if(d>.53)keys(-x-.012,.182,h,tall?.246:.17)
  if(tall)printer(.025,.013,h)
  box(x,0,h,.162,.201,.04,ink,0,.016)
  tilt(x,.067,h+.038,.137,.122,black,'CARD|desk')
  box(x,.088,h+.035,.115,.041,.018,steel)
  if(w>1.61)wand(x+.216,.01,h)
 }
 function radio(x,y,z,n){
  box(x,y,z,n*.078+.018,.113,.041,black,0,.01)
  for(let j=0;j<n;j++){
   let u=x+(j-(n-1)/2)*.078
   box(u,y,z+.033,.058,.042,.123,rub,0,.011);cy(u-.017,y,z+.155,.006,.096,ink,0,6)
   cy(u+.018,y,z+.157,.009,.016,steel,1,6)
   stripe(u,y+.0215,z+.105,.041,.024,lime);dot(u,y+.058,z+.02,.005,lime)
  }
 }
 function keysafe(x,y,z,w,h){
  box(x,y,z,w,.102,h,steel,1,.011);plane(x,y+.052,z+.019,w-.045,h-.04,navy)
  label(x,y+.055,z+h-.112,w*.74,.06,'KEYS|name|223b58|ffffff')
  for(let i=0;i<6;i++){
   let a=x+((i%3)-1)*w*.235,b=z+h*(i<3?.617:.291)
   disc(a,y+.054,b,.023,.018,gold);box(a,y+.071,b-.067,.013,.012,.062,silver,1);stripe(a,y+.078,b-.08,.039,.041,[rose,white,lime][i%3])
  }
 }
 function guard(w,d,h,fire){
  const main=w>=1.8,N=w>2.75?4:main?3:2,fw=w*.22,lw=w-fw-.10,bw=lw/N
  h=.755;work(w,d,h,ink2)
  let y=-d*.5+.085
  box(0,y,h,w-.022,.112,1.397,navy,1,.014)
  for(let j=0;j<2;j++)for(let k=0;k<N;k++){
   let x=-w*.5+.042+bw*(k+.5),z=h+.473+.396*j+(1-j)*.02
   box(x,y+.067,z,bw-.021,.058,.355,black)
   label(x,y+.097,z+.016,bw-.051,.32,(j*N+k)%6+'|cam')
   dot(x+bw*.35,y+.099,z+.008,.004,lime)
  }
  let x=w*.5-fw*.5-.041,z=h+.4
  box(x,y+.085,z,fw-.028,.132,.884,fire?'bc4a3c':steel,1,.012)
  label(x,y+.152,z+.727,fw-.056,.106,fire?'화재 수신기|card|ae392d':'보안 관제|card')
  label(x,y+.155,z+.343,fw-.077,.341,'area|fire|293444')
  for(let a=0;a<3;a++){
   dot(x+fw*.227*(a-1),y+.154,z+.247,.018,[lime,orange,red][a])
   stripe(x+fw*.227*(a-1),y+.156,z+.102,fw*.157,.081,white)
  }
  monitor(-w*.207,.028,h,min(.482,w*.287),.256,'통합 관제|desk')
  keys(-w*.21,d*.286,h,.288);radio(w*.33,.082,h,main?4:2)
  if(main) {monitor(.119,.015,h,.4,.243,'출입 기록|desk');box(.115,.212,h,.26,.094,.018,ink);disc(.185,.264,h+.075,.035,.013,silver,1)}
  else sheet(.087,.087,h)
  label(-fw*.36,y+.058,h+1.274,.477,.102,fire?'방재센터|name':'감시 기록|name')
 }
 function office(w,d,h){
  h=.75;work(w,d,h,cream,timber)
  monitor(-w*.147,-.081,h,.474,.267,seq%2?'근무 일지|desk':'업무 현황|desk');keys(-w*.154,.119,h)
  sheet(.242,.071,h)
  if(seq%3)radio(w*.316,-.16,h,2)
  else{cy(.337,-.139,h,.052,.083,accent);for(let i=0;i<4;i++)rod(.338,-.136,h+.04,.301+i*.019,-.132,h+.158,.004,ink,0,5)}
  box(-w*.5+.199,0,.061,.308,d*.82,.6,ink2)
  for(let a of [.083,.34,.5])stripe(-w*.5+.199,d*.41+.001,a,.282,.126,silver)
 }
 function locker(w,d,h){
  box(0,-.012,.024,w-.01,d-.070,h-.024,ink2,1)
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
   let x=w*(i-.5)*.49,z=.064+j*(h-.101)/3
   box(x,d/2-.023,z,w*.477,.021,(h-.101)/3-.013,(i+j+seq)%3?ice:sage,1)
   box(x+w*.16,d/2-.018,z+.26,.061,.032,.115,navy)
   dot(x+w*.16,d/2-.002,z+.334,.007,lime)
   stripe(x-w*.117,d/2-.001,z+.424,.116,.045,navy)
  }
 }
 function carton(x,y,z,w,d,h,c=tan){
  box(x,y,z,w,d,h,c)
  box(x,y,z+h,.067,d-.004,.004,cream);stripe(x,y+d/2+.001,z+h-.066,.067,.066,cream)
  label(x+w*.21,y+d/2+.001,z+h*.24,min(w*.34,.163),min(.091,h*.41),'A-26|code')
 }
 function roll(x,y,z,r,l,c){rod(x-l/2,y,z,x+l/2,y,z,r,c,0,12);rod(x-l/2-.005,y,z,x+l/2+.005,y,z,r*.41,wood,0,8)}
 function pack(w,d,h,mode=0){
  work(w,d,h,mode?cream:silver,mode?timber:1)
  const q=min(1,w/1.79),back=-d*.37
  rail(0,back,h,w*.855,.618,steel,.018)
  roll(.02,back,h+.613,.091,.425,mode?tan:ice)
  plane(.02,back+.09,h+.375,.424,.236,mode?cream:white)
  if(w>1.49)roll(-.431,back,h+.617,.065,.278,'bb9172')
  let x=-w*.288
  box(x,.052,h,.383*q,.336,.061,ink2,1,.012)
  box(x,.052,h+.06,.36*q,.32,.023,silver,1)
  label(x,.221,h+.007,.157,.045,'1.225|led|192736|a4ffe2')
  carton(x,.046,h+.083,.288*q,.236,.164)
  box(0,.119,h,.208,.104,.079,accent,2,.022);roll(.033,.118,h+.089,.046,.06,'d8b181')
  printer(w*.312,-.093,h,black);sheet(w*.23,.117,h,.184,.164);wand(-w*.12,.027,h)
  if(w>1.8)monitor(.375,-.11,h,.38,.254,'입고 검수|desk')
  else label(w*.276,-d*.34,h+.358,min(w*.24,.351),.136,mode?'포장|card':'검품|card')
 }
 function scale(w,d){
  box(0,0,.012,w-.019,d-.02,.067,ink2,1,.023)
  box(0,.05,.076,w-.052,d-.167,.023,silver,1,.02)
  for(let i=-4;i<=4;i++)line(i*.154,.05,.10,.004,d*.75,steel)
  for(let j of [-1,1])for(let a=0;a<4;a++)line(j*(w*.5-.065),-.483+a*.324,.102,.039,.18,lemon)
  box(0,-.627,.073,.089,.102,1.049,ink2,1)
  box(0,-.616,1.068,.453,.143,.244,steel,1,.025)
  label(-.041,-.543,1.104,.316,.164,'0.00|led|193431|aaffcf')
  for(let i=0;i<3;i++)dot(.163,-.542,1.14+i*.05,.013,[lime,orange,red][i])
  label(0,-.566,.678,.249,.107,'검수|card')
 }
 function trolley(w,d,h,type){
  let c=type===1?red:accent
  if(type!==1){castors(w,d,.061,.157);box(0,0,.145,w-.021,d-.015,.056,c,1,.02)
  top(0,0,.202,w*.93,d*.927,rub)}
  if(type===1){
   for(let j of [-1,1]){
    let a=w*.27*j
    box(a,.13,.041,.153,d-.305,.07,'e8b128',1,.025)
    disc(a,d*.37,.06,.052,.074,ink)
   }
   for(let i of [-1,1])disc(i*.25,-d*.39,.082,.082,.092,black,1);box(0,-d*.342,.097,w*.814,.248,.33,lemon,1,.032)
   rod(0,-d*.35,.402,0,-d*.28,.963,.034,ink);rail(0,-d*.28,.905,.326,.173,rub,.024)
  }else if(type===2){
   for(let i of [-1,1]){
    rod(-w*.434,i*d*.418,.193,-w*.434,i*d*.418,.975,.021,silver)
    rod(w*.434,i*d*.418,.193,w*.434,i*d*.418,.975,.021,silver)
    rod(-w*.435,i*d*.418,.97,w*.435,i*d*.418,.97,.018,steel)
   }
   box(0,0,.57,w-.03,d-.024,.034,silver,1)
   for(let i=0;i<3;i++)carton((i-1)*w*.258,0,.606,w*.228,d*.7,.184,i===1?cream:tan)
  }else{
   rail(0,-d*.409,.182,w*.79,.746,silver,.021)
   rod(-w*.307,-d*.409,.928,w*.307,-d*.409,.928, .028,rub,0)
   if(type===3)carton(0,.036,.205,w*.722,d*.601,.325)
  }
 }
 function clean(w,d,h,machine=false){
  let c=machine?blue:orange
  castors(w,d,.055,.126)
  box(0,0,.11,w*.962,d*.962,.055,rub,0,.034)
  if(machine){
   let r=min(.219,w*.26,d*.36)
   cy(0,d*.044,.051,r,.126,ink2,0,18);cy(0,d*.044,.15,r*.95,.093,c,2,18)
   box(0,-.052,.178,w*.652,d*.512,.36,ice,2,.048)
   box(0,-.056,.525,w*.657,d*.529,.115,c,2,.042)
   cy(.091,-.05,.637,.055,.034,ink)
   for(let i of [-1,1])rod(i*.141,-.03,.336,i*.141,-d*.392,1.045,.022,ink2)
   rod(-.215,-d*.392,1.041,.215,-d*.392,1.041,.031,rub,0)
   for(let i of [-1,1])disc(w*.31*i,.042,min(.113,w*.184),min(.113,w*.184),.074,ink2,1,14)
   label(0,d*.256-.051,.321,.237,.127,'FLOOR|card|2b5881')
   return
  }
  let q=min(.95,w/.887,d/.54),x=-w*.239
  for(let i of [-1,1])for(let j of [-1,1])box(i*w*.426,j*d*.408,.146,.025,.025,.849,steel,1)
  box(.193*q,0,.18,.344*q,d*.717,.196,c,2,.031)
  box(.193*q,0,.375,.36*q,d*.741,.035,red,2,.017)
  top(.193*q,0,.411,.314*q,d*.638,'573933')
  for(let a=0;a<2;a++)box(.19*q,-.082+a*.074,.414,.29*q,.051,.124,lemon,2,.018)
  rod(.317*q,-.081,.49,.33*q,.083,.863,.014,ink)
  box(x,0,.209,w*.347,d*.78,.514,sage,3,.035)
  box(x,0,.698,w*.382,d*.834,.061,lemon,2,.024)
  box(x,0,.788,w*.427,d*.873,.044,steel,1)
  for(let a=-1;a<2;a++)bottle(x+a*.087,0,.834,.034,.192,[cream,aqua,orange][a+1],true)
  rail(0,-d*.41,.91,w*.857,.11,rub,.018)
  box(.07,d*.363,.17,.231,.081,.067,ice,3)
  rod(.07,d*.365,.22,.036,d*.35,1.42,.014,silver)
  cy(.036,d*.35,1.4,.018,.091,blue)
 }
 function supply(w,d,h,type){
  const N=min(5,max(3,floor(h/.4)))
  for(let i of [-1,1])for(let j of [-1,1])box(i*(w*.5-.028),j*(d*.5-.03),.006,.034,.036,h-.009,ink2,1)
  for(let i=0;i<N;i++){
   let z=.111+(h-.251)*i/N
   box(0,0,z-.042,w,d,.042,i%2?silver:steel,1)
   let count=min(8,max(2,floor(w/.27))),s=w/(count+.31)
   for(let j=0;j<count;j++){
    let x=(j-(count-1)*.5)*s,c=finish[(i*2+j+seq)%finish.length]
    if(type==='janitor'){
     if(!i||i===2){
      box(x,0,z,s*.73,d*.67,.241,c,2,.021);cy(x-.022,0,z+.24,.024,.03,white)
      label(x,d*.336,z+.043,s*.52,.11,'CLEAN|name|f3ecdf|26404a')
     }else if(i===1)for(let t of [-1,1])bottle(x+t*.056,0,z,.043,.225,c,true)
     else for(let j=0;j<3;j++)box(x,0,z+.074*j,s*.85,d*.78,.073,[sage,ice,cream][j],cloth,.02)
    }else if(type==='fire'){
     if(i<2){
      box(x,0,z,s*.78,d*.66,.225,red,0,.016)
      plane(x,d*.334,z+.026,s*.566,.161,white)
      stripe(x,d*.34,z+.044,.033,.114,red);stripe(x,d*.34,z+.082,.101,.034,red)
     }else if(i===2){
      disc(x,-d*.261,z+.12,.113,d*.496,cream,3,12);disc(x,d*.236,z+.12,.047,.023,ink2,1,10)
     }else{
      cy(x,0,z,.101,.031,orange);cy(x,0,z+.03,.086,.086,lemon,2,10,.056)
     }
    }else if(type==='catering'){
     if(i===1||i===3)for(let t of [-1,1]){
      cy(x+.052*t,0,z,.037,.252,white,0,7,.046);cy(x+.052*t,0,z+.113,.046,.066,c,0,7)
     }else carton(x,0,z,s*.86,d*.81,.223,i===0?tan:cream)
    }else if(type==='medical'){
     box(x,0,z,s*.82,d*.82,.174,c,0,.013)
     stripe(x,d*.411,z+.037,s*.581,.094,white)
     box(x,0,z+.176,s*.86,d*.85,.025,cream)
    }else if(type==='suit'){
     box(x,0,z,s*.822,d*.767,.178,c,0)
     box(x,0,z+.171,s*.857,d*.79,.038,cream)
     stripe(x,d*.385,z+.054,.103,.052,ice)
    }else{
     box(x,0,z,s*.816,d*.826,.239,c,0)
     box(x,0,z+.223,s*.865,d*.846,.022,white)
     stripe(x,d*.417,z+.096,.102,.052,ice)
    }
   }
  }
  box(0,0,h-.06,w,d,.045,steel,metal)
  label(0,d*.5+.002,h-.121,min(.39,w*.73),.112,({fire:'비상 장비|card|973a32',janitor:'미화 용품|card|317165',catering:'컵 · 용기|card',medical:'소모품|card',suit:'포장재|card'}[type]||'재고|card'))
 }

 function oven(x,y,h){
  box(x,y,h,.442,.334,.261,white,2,.016)
  box(x-.041,y+.167,h+.024,.315,.014,.213,ink,2,.009)
  plane(x-.049,y+.1745,h+.049,.25,.153,'354451',2)
  for(let j=0;j<8;j++)stripe(x-.049,y+.175,h+.059+j*.018,.235,.004,ink)
  rod(x+.105,y+.189,h+.05,x+.105,y+.189,h+.206,.011,silver)
  label(x+.166,y+.169,h+.183,.077,.045,'1:20|led|122431|acffdb')
  for(let j of [.061,.132])disc(x+.165,y+.168,h+j,.028,.018,steel,1)
 }
 function sanitize(x,y,h){
  box(x,y,h,.295,.293,.077,sage,2,.031)
  box(x,y,h+.061,.275,.264,.283,ice,lens,.026)
  box(x,y,h+.341,.296,.285,.044,white,2,.024)
  for(let i of [-1,1])for(let j of [-1,1]){
   let u=x+i*.056,v=y+j*.057
   cy(u,v,h+.08,.021,.029,rose,2);cy(u,v,h+.109,.034,.143,i===j?white:'e7d6aa',2)
   for(let k=0;k<4;k++)stripe(u,v+.0345,h+.124+k*.027,.017,.005,sage)
  }
  dot(x+.064,y+.15,h+.034,.011,lime);handle(x,y+.10,h+.381,.134)
 }
 function changing(w,d,h,type){
  if(type===3){
   box(0,-d*.294,.796,w,.123,.658,silver,1)
   box(0,.025,.796,w-.018,d*.896,.073,white,2,.044)
   box(0,.032,.869,w*.844,d*.68,.046,sage,3,.036)
   for(let s of [-1,1])rod(w*.429*s,-d*.381,1.25,w*.429*s,d*.334,.86,.014,steel)
   return
  }
  if(type===4){
   box(0,0,.771,w,d*.74,.592,white,2,.023)
   label(0,d*.39,.983,w*.481,.174,'아기 교환대|card|538887')
   for(let j of [-1,1])rod(w*.381*j,-.008,.826,w*.216*j,-.008,.826,.038,steel)
   stripe(0,.031,1.288,w*.49,.034,ink2)
   return
  }
  const a=type===2?.34:.475,u=-a/2,X=(w-a)/2,b=w-a-.029
  counter(w,d,h,sage,cream)
  for(let i=0;i<3;i++){
   let z=.135+.222*i
   box(u,d*.5-.023,z,b-.023,.022,.207,white,2,.01);handle(u,d*.5-.011,z+.123,.16,gold)
  }
  box(u,0,h,b,d-.025,.083,'fdf5e5',3,.071)
  for(let i of [-1,1])box(u,i*(d*.5-.063),h+.046,b-.022,.091,.094,'e4caab',3,.038)
  box(u-.013,0,h+.081,b*.794,d*.63,.018,white,3,.021)
  line(u-.11,0,h+.101,.038,d*.624,sage)
  if(type!==2)oven(X,-.035,h)
  if(type===1){
   for(let i of [-1,1])for(let j of [-1,1])box(X+i*.229,j*.157,h,.016,.017,.34,gold,1)
   box(X,0,h+.332,.471,.35,.031,cream,4);sanitize(X,0,h+.363)
  }else if(type===2)sanitize(X,-.061,h)
  box(X,d*.5-.072,h,.198,.115,.091,ice,2,.019);plane(X,d*.5-.07,h+.09,.115,.057,white,0,.02)
 }
 function recline(w,d,h){
  const c=seq%2?'d1a492':'97b8ad'
  box(0,0,.044,w*.898,d*.834,.184,wood,4,.056);box(0,0,.209,w*.968,d*.963,.213,c,3,.079)
  box(0,-d*.354,.386,w*.981,d*.275,.591,c,3,.067)
  box(0,-d*.24,.628,w*.689,.138,.21,cream,3,.042)
  box(0,.067,.397,w*.72,d*.69,.077,cream,3,.039)
  for(let j of [-1,1])box(w*.423*j,.034,.397,w*.149,d*.834,.249,c,3,.056)
  for(let j=0;j<6;j++)rod(-.205+.082*j,-d*.223,.868,-.205+.082*j,-d*.223,.914,.004,cream,0,5)
 }
 function booth(w,d){
  let x=-w*.211,y=-d*.179
  box(x,y+.057,.413,.603,.467,.076,cream,3,.029)
  for(let i of [-1,1])box(x+.354*i,y+.042,.405,.109,.537,.223,'d2a38e',3,.047)
  box(x,y-.179,.617,.601,.122,.245,ice,3,.052)
  cy(.269,y,.011,.168,.031,wood,4);cy(.269,y,.041,.026,.49,gold,1);cy(.269,y,.526,.209,.038,cream,4,18)
  bottle(.308,y-.065,.564,.036,.163,sage)
  box(.213,y+.041,.564,.179,.101,.089,white,2,.016)
  plane(.213,y+.04,.653,.088,.056,paper,0,.011)
 }
 function pram(x,y,w,d,fold,c){
  let a=w*.389,q=d/.9
  for(let t of [-1,1]){
   let r=fold?.278:.096,v=fold?-.147:-.302*q
   for(let i=0;i<12;i++){
    let j=i*tau/12,k=j+tau/12
    rod(x+t*a,y+v+r*cos(j),r+.017+r*sin(j),x+t*a,y+v+r*cos(k),r+.017+r*sin(k),.017,rub,0,5)
    if(fold&&i%2===0)rod(x+t*a,y+v,r+.017,x+t*a,y+v+r*cos(j),r+.017+r*sin(j),.005,silver,1,4)
   }
   rod(x+t*a,y+v,r+.017,x+t*a,y+v+.009,r+.017,.041,steel,1)
   rod(x+t*a-.024,y+q*.307,.075,x+t*a+.024,y+q*.307,.075,.074,rub,0,11)
   rod(x+t*a,y+v,r+.017,x+t*a,y+.239*q,.611,.016,silver)
   rod(x+t*a,y+.307*q,.074,x+t*a,y-.344*q,1.016,.015,steel)
   rod(x+t*a,y+.201*q,.607,x+t*a,y-.186*q,.608,.019,rub,0)
  }
  box(x,y,.391,w*.772,.407*q,.083,c,cloth,.031)
  box(x,y-.179*q,.452,w*.759,.054,fold?.388:.341,c,3,.022)
  rod(x-a,y-.351*q,1.017,x+a,y-.351*q,1.017,.024,ink)
  if(fold)box(x,y+.334*q,.144,.203,.126,.037,ink)
  else{
   for(let i=0;i<7;i++){
    let j=i*.315,k=j+.315
    function p(t,a){return [x+t*w*.42,y+q*(.243*(1-cos(a))-.252),.682+.24*sin(a)]}
    face([p(-1,j),p(1,j),p(1,k),p(-1,k)],i===6?cream:c,3)
    for(let t of [-1,1])face([p(t,j),p(t,k),[x+t*w*.42,y-.037,.668]],c,3)
   }
   box(x,y+.213*q,.281,w*.625,.167,.042,ink)
  }
 }
 function soap(w,d,h){
  let x=-w/2+.089,y=-d*.335
  h=min(.89,h)
  box(x,y,h+.307,.144,.117,.219,white,2,.014)
  stripe(x,y+.059,h+.341,.037,.123,aqua);box(x,y+.03,h+.281,.061,.047,.028,steel,1)
  if(w>1.06){
   let u=w/2-.162
   box(u,y,h+.303,.278,.158,.32,silver,metal,.021);stripe(u,y+.08,h+.339,.21,.027,ink)
   plane(u,y+.079,h+.237,.159,.11,paper,0,-.002)
  }
 }
 // Cinema equipment. All food preparation is inside the original rear counter.
 function menuPlaque(x,y,z,w,h,title,bg,fg){
  label(x,y,z,w,h,title+'|marquee|'+bg+'|'+fg+'|'+(w/h))
 }
 function snack(w,d,h){
  h=.898;counter(w,d,h,plum,silver)
  function cabinet(x,z,W,D,H,col,title){
   box(x,0,z,W,D,.14,col,1,.029);box(x,0,z+H-.152,W,D,.155,col,2,.026)
   for(let i of [-1,1])for(let j of [-1,1])box(x+i*(W*.5-.028),j*(D*.5-.025),z+.1,.033,.032,H-.21,gold,1)
   box(x,0,z+.128,W-.052,D-.051,H-.255,ice,lens)
   box(x,0,z+H-.167,W-.056,D-.067,.019,'ffdfa1',lit)
   menuPlaque(x,D*.5+.003,z+H-.143,W*.735,.123,title,'943128','ffdf8e')
   stripe(x,D*.5+.002,z+.024,W-.092,.083,ink2)
   handle(x,D*.5,z+.055,W*.39)
  }
  let x=1.786
  cabinet(x,h,1.08,.695,1.143,'a12823','POPCORN')
  for(let i of [-1,1]){
   rod(x+i*.173,0,h+.939,x+i*.173,0,h+.58,.014,steel)
   rod(x+i*.052,.332,h+.451,x+i*.052,.332,h+.747,.013,gold)
  }
  cy(x,.0,h+.579,.16,.192,steel,metal,20,.218);cy(x,.0,h+.768,.238,.028,gold,metal,20)
  cy(x,0,h+.796,.069,.062,ink2,metal)
  rod(x+.141,0,h+.721,x+.336,.051,h+.681,.021,ink)
  for(let i=0;i<13;i++)for(let j=0;j<8;j++){
   let t=sin(i*118+j*17),a=x+(i-6)*.073+t*.014,b=(j-3.5)*.072+cos(i+9*j)*.011
   let l=.105+.072*(1-abs(i-6)/6)+.025*t
   cy(a,b,h+.138,.059,l,[lemon,'ffd666','fff2ad','e9a947'][(j*13+i*5)%4],0,6,.037)
   if((i+j)%3)cy(a-.013,b+.01,h+.128+l,.036,.036,'ffea9c',0,5,.012)
  }
  // Five-valve fountain and ice chute.
  x=.485
  box(x,0,h,1.066,.636,.115,ink,1,.028);box(x,-.175,h+.1,1.016,.267,.754,ink2,1)
  box(x,-.027,h+.589,1.054,.61,.374,'213048',1,.031)
  menuPlaque(x,.282,h+.813,.949,.136,'SODA & ICE','17394b',white)
  for(let i=0;i<5;i++){
   let a=x+.191*(i-2),c=[orange,aqua,blue,plum,red][i]
   box(a,.293,h+.632,.152,.067,.162,c,2,.018)
   label(a,.328,h+.668,.142,.089,['유자','민트','얼음','포도','체리'][i]+'|name|'+c)
   cy(a,.153,h+.491,.027,.11,black,2,8,.048);rod(a,.101,h+.357,a,.071,h+.537,.012,silver)
   rod(a,.101,h+.357,a,.119,h+.326,.024,ink)
  }
  for(let i=-9;i<=9;i++)line(x+.052*i,.121,h+.116,.017,.327,steel)
  cup(x+.18,.131,h+.117,red,.054,.162)
  // Roller grill with a hinged cover, warming drawer and tongs.
  x=-.79
  box(x,0,h,.962,.657,.233,steel,1,.031)
  box(x,0,h+.215,.893,.605,.04,ink)
  for(let i=-4;i<=4;i++){
   let y=.061*i
   rod(x-.423,y,h+.286,x+.423,y,h+.286,.028,silver)
   if(i%2)for(let j of [-1,1]){
    let v=x+.183*j
    rod(v-.128,y+.03,h+.335,v+.128,y+.03,h+.335,.028,i>0?'b44920':'da6728',2,10)
    for(let s of [-1,1])rod(v+.127*s,y+.03,h+.335,v+.145*s,y+.03,h+.335,.028,'b95324',2,9,.011)
   }
  }
  box(x,-.03,h+.26,.916,.565,.294,'f7d29a',lens,.035)
  for(let i of [-1,1])rod(x+i*.45,-.31,h+.23,x+i*.45,-.31,h+.553,.014,gold)
  handle(x,.256,h+.52,.33);menuPlaque(x-.108,.332,h+.041,.592,.151,'HOT DOGS','892b28','ffdd94')
  for(let i of [0,1])disc(x+.258+.117*i,.329,h+.119,.037,.031,ink,1)
  espresso(-2.11,0,h,1)
  for(let j of [-1,1])for(let i=0;i<6;i++)cy(1.126,j*.135,h+.033*i,.048,.128,red,0,10,.065)
  for(let i=0;i<4;i++)carton(-1.46,(i-1.5)*.144,h,.175,.127,.19,i%2?tan:cream)
 }
 function espresso(x,y,z,q){
  const b=(a,d,e,w,l,h,c,m=1,r=0)=>box(x+a*q,y+d*q,z+e*q,w*q,l*q,h*q,c,m,r*q)
  b(0,0,0,.747,.56,.069,ink2,1,.022);b(0,-.182,.061,.731,.177,.361,steel)
  b(0,-.02,.33,.761,.53,.22,plum,2,.025)
  for(let i of [-1,1]){
   let a=x+.159*i*q
   cy(a,y+.127*q,z+.25*q,.064*q,.083*q,steel,1)
   rod(a,y+.127*q,z+.259*q,a+.042*q,y+.33*q,z+.263*q,.017*q,black)
   disc(a,y+.246*q,z+.442*q,.056*q,.016*q,silver,1);dot(a,y+.265*q,z+.442*q,.041*q,white)
   cup(a,y+.124*q,z+.07*q,white,.046*q,.085*q)
   rod(a+.148*i*q,y,z+.33*q,a+.154*i*q,y+.176*q,z+.13*q,.009,silver)
  }
  for(let i=-2;i<=2;i++)cup(x+i*.116*q,y-.011*q,z+.55*q,white,.041*q,.076*q)
  b(-.541,-.04,0,.227,.285,.345,ink,1,.032)
  cy(x-.541*q,y-.05*q,z+.339*q,.06*q,.207*q,wood,2,12,.108*q)
  cy(x-.541*q,y-.05*q,z+.549*q,.112*q,.022*q,black)
  label(x,y+.248*q,z+.403*q,.15*q,.072*q,'87°|led|282421|efbd74')
 }
 function ticket(w,d,h){
  let c=seq%2?navy:plum
  box(0,0,0,w-.018,d-.01,.069,ink,1,.032)
  box(0,-.021,.059,w-.068,d-.088,.991,c,1,.029)
  box(0,-.068,1,w-.038,.154,.706,black,2,.02)
  label(0,.0105,1.138,w-.094,.411,1+seq%4+'|seat|132541')
  label(0,.011,1.557,w-.094,.115,'TICKETS|card|a23138')
  box(0,.014,.891,w-.042,.29,.132,steel,1,.022)
  tilt(.133,.102,1.018,.136,.112,ink,'CARD|desk')
  stripe(-.112,.16,.922,.213,.046,black);plane(-.112,.178,.874,.138,.082,paper,0,-.017)
  stripe(0,d*.5-.064,.537,.319,.099,black)
  stripe(0,d*.5-.061,.563,.25,.025,gold)
  label(0,d*.5-.061,.674,.249,.087,'예매 · 발권|name|'+c)
  for(let i=0;i<4;i++)stripe(0,d*.5-.062,.154+i*.034,.26,.009,ink)
 }
 function candy(w,d,h){
  counter(w,d,h,plum,cream)
  for(let j of [-1,0,1]){
   let a=j*1.97
   monitor(a,-.036,h,.431,.261,'매점 주문|order');keys(a,.158,h,.268)
   printer(a-.45,-.058,h);tilt(a+.419,.123,h,.179,.151,ink,'CARD|desk')
   box(a+.42,.163,h,.224,.098,.033,ink)
   menuPlaque(a,d*.5-.016,.389,.949,.289,j===1?'03 PICK UP':j?'01 CAFE':'02 SNACKS','772332','f5d5a6')
  }
  for(let j of [-1,1]){
   let x=.97*j;box(x,0,h,.346,.249,.064,wood,4)
   for(let k=-1;k<=1;k++)cy(x+k*.105,0,h+.066,.042,.19,k===0?gold:cream,0,8,.05)
  }
 }
 function speaker(w,d,h){
  box(0,0,.02,w,d-.018,h-.02,black,0,.022)
  for(let i of [-1,1]){
   let x=w*i*.228
   for(let r of [1,.826,.59,.289])disc(x,d*.5-.014+(1-r)*.018,h*.459,.206*r,.013,r===1?ink2:r>.8?black:r>.5?rub:ink,2,20)
   stripe(x,d*.5,.827,w*.357,.072,ink2)
  }
 }
 function glasses(w,d,h){
  counter(w,d,h,navy,steel);label(0,d*.5-.018,h-.39,w*.691,.213,'안경 반납  /  RETURN|card')
  for(let j of [-1,1]){
   let x=w*j*.252;box(x,0,h,w*.43,d*.798,.071,ink,1,.029)
   line(x,0,h+.072,w*.371,d*.614,black)
   for(let i=-1;i<=1;i++){
    for(let s of [-1,1])box(x+i*.18+s*.033,0,h+.075,.062,.068,.021,s<0?blue:plum,2,.015)
    box(x+i*.18,0,h+.08,.146,.015,.017,silver)
   }
  }
 }
 // Checkout belts end at +.1805w and their guide rails at +.2215w.
 // Keep the raised window, both rails, screen, till and number pole clear.
 function laneTools(w,d,h){
  const z=h-.001, x=w*.5
  // Compact produce scale with brushed weighing pan and a front readout.
  const a=x-.429
  box(a,-.171,z,.216,.264,.034,ink2,1,.012)
  box(a,-.186,z+.034,.206,.220,.012,silver,1,.01)
  top(a,-.059,z+.0344,.145,.025,black)
  for(let k=0;k<4;k++)top(a-.043+.029*k,-.059,z+.035,.017,.009,lime,lit)
  // Stagger the printer and scan cradle around the existing monitor.
  printer(x-.111,-.178,z)
  wand(x-.475,.123,z)
  const t=x-.090
  box(t,.155,z,.14,.157,.024,ink,0,.012)
  box(t,.126,z+.024,.078,.045,.022,steel,1)
  tilt(t,.171,z+.045,.125,.116,black,'CARD|desk')
 }
 // Folded paper carrier. Local +y faces the buyer. The bottom sits on the host surface.
 function bag40(x,y,z,w,d,H,col,trim,brand){
  const l=x-w/2,r=x+w/2,a=y-d/2,b=y+d/2,t=z+H
  box(x,y,z,w,d,.003,col)
  for(const side of [-1,1]){
   const v=y+side*d/2
   plane(x,v,z,w,H,col)
   const P=side>0?r:l,m=P-side*w*.062
   face([[P,a,z],[P,a,t],[m,y,t],[P,y,z]],trim)
   face([[P,y,z],[m,y,t],[P,b,t],[P,b,z]],col)
   // 손잡이는 납작한 직물 띠 한 줄. 양 끝이 앞뒷면의 접힘선 아래까지 내려간다.
   const Y=v+side*.0009
   plane(x,Y,z+.012,w-.006,.004,trim)
   plane(x,v+side*.0005,t-.009,w,.009,trim)
   let prev
   for(let i=0;i<=10;i++){
    const A=i*PI/10,C=cos(A),S=sin(A),X=x-w*.215*C,Z=t-.024+S*w*.425
    const a=[X-.004*C,Y,Z+.004*S],b=[X+.004*C,Y,Z-.004*S]
    if(prev)face([prev[0],a,b,prev[1]],trim)
    prev=[a,b]
   }
  }
  // Reuse just the wordmark on the upper half of the POS tile.
  const [u,v,du,dv]=set.tile(brand+'|boutique40|'+col,1.68)
  const X=w*.4,Y=b+.0015,Z=z+H*(F===1?.67:.39),A=Z+w*.194
  face([[x-X,Y,Z],[x+X,Y,Z],[x+X,Y,A],[x-X,Y,A]],white,print,[u,v+dv*.102,du,dv*.438])
 }
 function addPOS(w,d,h,mode){
  if(eye&&F===1&&!mode){
   const q=unit.objects.get(seq-F*13)?.v
   if(q?.kind==='count'&&/^계산대/.test(q.label)){
    // The original stand reaches 25 mm. Keep the display face just ahead of it.
    const name=q.room.startsWith('팝업존')?'AN’S POP-UP':q.room.split('(')[0],tone=/잡화|가방/.test(q.room)?'45342b':/팝업/.test(q.room)?'273e43':'643f45'
    const faceW=min(.37,w*.34)
    label(-w*.17,.0258,h+.157,faceW,.21,name+'|boutique40|'+tone)
    const small=w<.98
    bag40(small?.199:w*.294,-.187,h+.001,small?.209:.269,.127,small?.223:.284,tone,'efdab0',name)
    if(small)printer(-.067,-.19,h+.001)
   }
  }
  // Preserve the in-store stonework, original screen, recessed till and any suspended signs.
  let x=w*.31
  if(w>1.09)printer(-.008,-.157,h+.002)
  tilt(x,.045,h+.066,.125,.116,black,mode?'대여|desk':'CARD|desk')
  wand(w>.98?w*.121:.071,.094,h+.002)
  if(w>=1.78){
   box(-w*.349,-.08,h+.003,.373,.39,.022,steel,1,.017)
   line(-w*.349,-.08,h+.026,.181,.16,'384452')
   stripe(-w*.349,.116,h+.007,.127,.012,lime)
  }
 }
 function info(w,d,h){
  radio(-.205,.943,h,2)
  box(.184,.94,h,.21,.123,.107,wood,4)
  for(let i=0;i<3;i++)label(.184,.979-i*.024,h+.048,.186,.159+.022*i,['안내|card','FLOOR|card|99623a','MAP|card|246974'][i],-.013)
  cy(0,1.041,h,.059,.03,gold,1);cy(0,1.041,h+.03,.048,.04,gold,1,12,.024);cy(0,1.041,h+.07,.011,.014,ink)
 }
 function sample(w,d,h,mode){
  let z=h+.003
  box(-.09,0,z,.39,.27,.023,ink2,3,.013)
  for(let i=0;i<6;i++)box(-.23+i*.056,-.01,z+.023+i*.002,.084,.182,.005,finish[(i+seq)%12],mode?3:1)
  sheet(.21,.06,z,.172,.227);rod(.31,0,z+.006,.31,.153,z+.006,.007,gold)
  cup(.146,-.183,z,cream);cy(-.233,-.173,z,.037,.096,aqua,2)
 }
 function keybox(w,d,h){
  counter(w,d,h*.401,ink2,silver);box(0,-d*.334,h*.401,w,.141,h*.599,ink2,1)
  keysafe(0,-d*.334+.122,h*.505,w*.85,.841);radio(0,.08,h*.401,6)
 }
 function sink(w,d,h){
  work(w,d,h)
  box(-.048,.013,h,w*.731,d*.694,.064,steel,1,.052)
  box(-.048,.013,h+.064,w*.665,d*.619,.009,'657780',1,.039)
  cy(-.051,.022,h+.073,.044,.006,ink2,1);cy(-.05,-d*.409,h,.021,.29,steel,1)
  rod(-.05,-d*.409,h+.29,-.05,-.041,h+.29,.019,silver);cy(-.05,-.041,h+.226,.022,.067,silver,1)
  for(let i of [-1,1])cy(-.052+i*.135,-d*.42,h,.027,.084,i===1?red:blue,2,8)
  bottle(w*.39,-.05,h,.042,.185,aqua,true)
  rod(.14,-d*.403,.175,.14,-d*.403,h,.037,steel)
 }
 function water(w,d,h,type){
  box(0,0,.029,w-.019,d-.06,h-.029,type?steel:ice,1,.028)
  let a=d*.5-.026
  if(type){
   box(0,a-.033,.288,w-.062,.089,.539,ink2,1,.017)
   plane(0,a+.013,.313,w-.109,.481,steel,1,-.023)
   handle(0,a,.671,.438);label(-.155,a+.002,h-.117,.329,.102,'ICE|led|2e5162')
   for(let i=0;i<6;i++)stripe(0,a,.071+i*.028,w*.85,.011,ink)
   rod(.19,a-.078,h+.055,.348,a-.292,h+.045,.014,silver)
   box(.119,a-.068,h+.004,.198,.123,.053,silver,1,.031)
   return
  }
  plane(0,a,.589,w*.764,.446,ink2)
  box(0,a-.053,.533,w*.772,.145,.066,steel,1,.024)
  for(let j of [-1,1]){
   let x=.101*j
   cy(x,a-.017,.932,.017,.089,silver,1);disc(x,a,1.079,.031,.013,j>0?blue:red,2)
  }
  label(0,a,.334,.264,.113,'WATER|card|307b80')
  for(let i=0;i<4;i++)cy(w*.33,0,h+i*.024,.034,.085,white,0,8,.044)
 }
 // 마당 한가운데 물·수저 섬: 높이 0.9 m 장 위에 실제 크기 정수기(폭 0.34, 깊이 0.42)를 한 대씩
 // 양쪽으로 놓아, 길에서 걸어오는 손님과 자리에서 오는 손님이 모두 꼭지와 컵을 앞에서 만난다.
 function waterBar(w,d){
  const z=.9
  box(0,0,0,w-.07,d-.07,.1,ink);box(0,0,.095,w-.03,d-.03,z-.15,'ac8062',timber,.024)
  box(0,0,z-.06,w,d,.06,cream,gloss,.025)
  for(const s of [1,-1]){
   const y=d*.5-.022
   for(let j=0;j<4;j++){
    const x=(j-1.5)*w*.242;box(x,y-.012,.13,w*.232,.024,.66,'c39a72',timber);handle(x,y,.7,.15)
   }
   // One slim dispenser at each customer's left, tap line 0.18 m behind the counter edge.
   const X=-w*.5+.24,Y=d*.5-.29
   box(X,Y,z,.34,.42,.46,ice,2,.03);plane(X,Y+.212,z+.12,.27,.2,ink2)
   box(X,Y+.225,z,.3,.13,.028,steel,1,.02);for(let i=0;i<5;i++)line(X-.1+i*.05,Y+.225,z+.029,.012,.1,ink)
   for(const j of [-1,1]){cy(X+j*.07,Y+.24,z+.215,.012,.06,silver,1);box(X+j*.07,Y+.232,z+.27,.036,.05,.026,j<0?blue:red,2,.01)}
   label(X,Y+.213,z+.345,.2,.075,'WATER|card|307b80')
   // Cups, then chopsticks, spoons and napkins, all to the right of the water.
   for(const j of [0,1]){box(X+.27+j*.11,Y+.1,z,.1,.12,.016,steel,1);for(let i=0;i<5;i++)cy(X+.27+j*.11,Y+.1,z+.016+i*.024,.034,.085,white,0,8,.044)}
   for(const j of [0,1,2]){
    const u=X+.56+j*.16,v=d*.5-.17;box(u,v,z,.13,.2,.09,steel,1,.012);line(u,v,z+.0915,.1,.17,ink)
    if(j<2)for(let i=0;i<7;i++)rod(u-.036+i*.012,v-.07,z+.095,u-.036+i*.012,v+.07,z+.1,.005,j?silver:wood,j?1:0,5)
    else box(u,v,z+.088,.085,.12,.02,white)
   }
   label(X+.72,y+.0005,.57,.46,.1,'물 · 수저|card|7c614b')
   fx=-fx;fy=-fy
  }
 }
 function vend(w,d,h){
  let Y=d*.5-.037,c=[plum,aqua,blue][seq%3]
  // 앞이 트인 몸통 속에 선반과 캔이 세 줄로 들어 있고 그 앞에 유리문이 선다(광수 12/23 "입체로").
  const F=Y+.002,B=-d*.5+.02,X0=-.079-w*.3735,X1=-.079+w*.3735,deep=.34,L=-w/2+.008,R=w/2-.008
  foot(0,0,0,w,d,.104,black)
  box(0,(B+F-deep)/2,.09,w-.015,F-deep-B,h-.09,c,2)
  box((L+X0)/2,F-deep/2,.09,X0-L,deep,h-.09,c,2);box((X1+R)/2,F-deep/2,.09,R-X1,deep,h-.09,c,2)
  box((X0+X1)/2,F-deep/2,.09,X1-X0,deep,.488,c,2);box((X0+X1)/2,F-deep/2,1.481,X1-X0,deep,h-1.481,c,2)
  box(-.079,F-deep+.008,.578,X1-X0-.01,.012,.903,'dfe9ea',lit)
  for(const s of [-1,1])box(-.079+s*(X1-X0-.012)/2,F-deep/2,.578,.01,deep,.903,white,2)
  for(let j=0;j<4;j++){box(-.079,F-deep/2,.6+j*.214,X1-X0-.022,deep-.02,.01,steel,1)
   for(let r=1;r<3;r++)for(let i=0;i<6;i++)cy(-.081+(i-2.5)*.111,F-.075-r*.095,.612+j*.214,.033,.134,finish[(seq+j*3+i)%12],2,6)}
  box(-.079,F-.03,1.462,X1-X0-.05,.022,.014,'fff6d8',lit)
  plane(-.079,F+.012,.585,X1-X0-.02,.89,'cfeef2',lens)
  for(let j=0;j<4;j++){
   for(let i=0;i<6;i++){
    let x=-.081+(i-2.5)*.111,z=.581+j*.214
    stripe(x,F-.004,z,.093,.026,ink2)
    cy(x,F-.075,z+.031,.033,.134,finish[(seq+j*3+i)%12],2,7)
    cy(x,F-.075,z+.161,.033,.006,steel,1,7);stripe(x,F-.041,z+.08,.042,.042,white)
   }
   stripe(-.079,F-.002,.607+j*.214,.719,.009,silver)
  }
  label(.392,F+.004,1.097,.151,.198,'CARD|desk')
  stripe(.392,F+.004,1.016,.127,.047,black)
  label(-.02,F+.004,1.49,.69,.097,'C O O L|card|'+c)
  box(-.021,F-.006,.219,.678,.042,.202,ink,1,.019);handle(-.02,F+.012,.351,.363)
 }
 const sgn=v=>v<0?-1:1
 function washer(w,d,h){
  const a=d*.5
  for(let j=0;j<2;j++){
   let z=.012+j*.819
   // 앞판에 둥근 구멍을 내고 안으로 0.4 m 깊이의 통, 돌림 날개와 빨래, 볼록한 유리문을 단다.
   const c=seq%3===1?ice:white,H=.806,W=(w-.016)/2,b=-d/2+.007,f=a-.063,Z=z+.367,N=16
   face([[-W,b,z+H],[W,b,z+H],[W,f,z+H],[-W,f,z+H]],c,2);face([[-W,b,z],[W,b,z],[W,b,z+H],[-W,b,z+H]],c,2)
   for(const s of [-1,1])face([[s*W,f,z],[s*W,b,z],[s*W,b,z+H],[s*W,f,z+H]],c,2)
   const at=(r,y,i)=>{const t=(i+.5)*tau/N;return [r*cos(t),y,Z+r*sin(t)]}
   const rim=[],hole=[],back=[]
   for(let i=0;i<N;i++){const t=(i+.5)*tau/N,k=min(W/abs(cos(t)),(sin(t)>0?z+H-Z:Z-z)/abs(sin(t)));rim.push([k*cos(t),f,Z+k*sin(t)]);hole.push(at(.205,f,i));back.push(at(.2,f-.4,i))}
   skin(rim,hole,c,2,0);skin(hole,back,'8fa1a9',1,0);face(back,'5d6d75',1)
   for(const [q,p] of [[rim[1],rim[2]],[rim[5],rim[6]],[rim[9],rim[10]],[rim[13],rim[14]]])face([q,[sgn(q[0])*W,f,q[2]>Z?z+H:z],p],c,2)
   for(let i=0;i<3;i++){const t=i*tau/3+.5;rod(.17*cos(t),f-.05,Z+.17*sin(t),.17*cos(t),f-.37,Z+.17*sin(t),.022,silver,1,5)}
   if((seq+j)%2)for(let i=0;i<4;i++)cy((i-1.5)*.075,f-.13-(i%2)*.09,Z-.18,.062,.075+.02*(i%2),[blue,cream,rose,sage][(i+seq)%4],3,7,.035)
   skin(hole.map(([x,,q])=>[x*1.22,f+.004,Z+(q-Z)*1.22]),hole.map(([x,,q])=>[x*1.12,f+.032,Z+(q-Z)*1.12]),steel,1,0)
   skin(hole.map(([x,,q])=>[x*1.12,f+.032,Z+(q-Z)*1.12]),hole.map(([x,,q])=>[x*.92,f+.022,Z+(q-Z)*.92]),ink,1,0)
   face(hole.map(([x,,q])=>[x*.92,f+.02,Z+(q-Z)*.92]),'c9e6ea',lens)
   box(.243,f+.026,Z-.05,.022,.034,.1,ink,1,.008)
   stripe(-.179,a-.061,z+.677,.219,.082,steel)
   disc(-.006,a-.063,z+.712,.052,.026,silver,1,12)
   label(.183,a-.061,z+.669,.187,.097,(j?'0:35':'0:52')+'|led|202e35|a8eced')
   stripe(0,a-.061,z+.061,w*.836,.013,steel)
  }
 }
 function press(w,d){
  box(0,0,.03,w,d,.189,ink2,1)
  box(-.368,0,.219,2.106,d*.937,1.415,'3d756f',1,.047)
  box(-.368,.846,.34,1.857,.217,.964,ink,1,.047)
  box(-.368,.912,.483,1.678,.114,.69,steel,1)
  box(-.368,.963,.819,1.62,.028,.29,black,1)
  for(let i of [-2,-1,0,1,2])box(-.368+i*.32,.976,.514,.075,.019,.256,ink2,1)
  handle(-.368,.963,1.19,1.046,orange)
  for(let i of [-1,1]){
   cy(-.368+i*.618,-.311,1.622,.101,.242,steel,1)
   cy(-.368+i*.618,-.311,1.86,.051,.159,gold,1)
  }
  box(-.368,-.308,1.988,1.699,.373,.119,ink2,1)
  box(1.09,.251,.219,.574,.987,1.349,steel,1)
  label(1.09,.746,1.16,.433,.304,'PRESS|desk')
  for(let i=0;i<3;i++)disc(.931+.159*i,.745,1.013,.051,.034,[lime,orange,red][i],2)
  for(let i=0;i<6;i++)stripe(1.09,.745,.392+i*.069,.361,.024,ink)
  label(-.368,.947,1.362,.94,.203,'압축기  /  주의|card|e6b13c|162731')
 }
 function probe(w,d,h,type){
  let v=d*.5
  box(0,v-.034,h-.424,.338,.093,.221,ink2,1,.013)
  label(0,v+.014,h-.397,.277,.139,type===1?'-18°C|led|183543|91dfed':type===2?'4°C|led|163048|bbf1aa':'PICK|code')
  if(type)dot(.143,v+.015,h-.231,.008,lime)
 }
 // The wire mesh uses narrow two-sided ribbons, with solid corner posts and hubs.
 function wheelrack(w,d,h){
  const X=w*.468,Y=d*.449
  for(let j of [-1,1]){
   let x=X*j
   for(let i of [-1,1]){
    box(x,i*Y,.133,.023,.024,h-.133,steel,1)
    let u=x-j*.047,v=i*(Y-.041)
    disc(u,v-.017,.064,.064,.035,rub,0,7)
    box(u,v,.069,.051,.041,.083,steel,1)
   }
   for(let i=-1;i<=1;i++){
    let y=i*Y*.5
    face([[x,y-.006,.182],[x,y+.006,.182],[x,y+.006,h],[x,y-.006,h]],steel,1)
   }
   for(let i=0;i<5;i++){
    const z=.34+(h-.358)*i/4
    face([[x,-Y,z],[x,Y,z],[x,Y,z+.016],[x,-Y,z+.016]],silver,1)
   }
  }
  box(0,0,.146,w-.014,d-.017,.046,steel,1)
  for(let i=0;i<4;i++)stripe(0,-Y,.344+i*.373,w*.945,.021,steel)
  for(let i=0;i<2+seq%3;i++){
   let z=.194+.287*i
   box(0,0,z,w*.808,d*.806,.283,i===1?cream:tan)
   top(0,0,z+.284,.076,d*.807,cream)
   label(-w*.215,d*.405,z+.116,.174,.094,'A-26|code')
  }
  label(0,Y+.006,1.264,w*.43,.14,'A-26|code')
  box(0,Y,1.404,w*.947,.031,.032,orange,1)
 }
 function utility(w,d,h){
  const shift=.229
  x0-=fy*shift;y0+=fx*shift
  supply(w-.46,d,h,'janitor')
  x0+=fy*(w/2-.226+shift);y0-=fx*(w/2-.226+shift)
  box(0,-d*.443,.01,.436,.045,h-.02,ink2,1)
  for(let i of [-1,1])box(.213*i,0,.012,.025,d,h-.012,steel,1)
  box(0,0,.04,.427,d,.047,ink2)
  box(0,0,.087,.327,.315,.207,orange,2,.019)
  for(let i of [-1,1])box(.072*i,0,.295,.101,.273,.119,lemon,2,.012)
  rod(.114,0,.353,.14,.112,.593,.012,ink)
  for(let i of [-1,1]){
   rod(.104*i,-.086,.56,.104*i,-.086,1.835,.014,silver)
   box(.107*i,-.089,.465,.178,.109,.106,i>0?ice:sage,3,.011)
   cy(.104*i,-.086,1.739,.019,.136,blue)
  }
  box(0,-.127,1.44,.402,.124,.054,steel,1)
 }
 // Back of house. Local surfaces are evaluated from the measured furniture record.
 function washTop(x,y,h,W,D){
  box(x,y,h,W,D,.029,silver,1,.052)
  box(x,y+.018,h+.027,W-.044,D-.085,.009,'68919c',1,.062)
  cy(x,y+.042,h+.036,.031,.006,ink2,1,10)
  cy(x,y-D*.424,h,.015,.202,steel,1)
  rod(x,y-D*.424,h+.201,x,y,h+.201,.016,silver)
  cy(x,y,h+.159,.016,.043,steel,1)
  for(let i of [-1,1])cy(x+.071*i,y-D*.424,h+.028,.016,.031,i<0?blue:red,2)
 }
 function spring(x,y,z){
  box(x,y,z,.244,.315,.333,ice,2,.025)
  box(x,y+.133,z+.032,.209,.07,.241,navy,2,.018)
  for(let s of [-1,1]){
   cy(x+s*.047,y+.162,z+.176,.013,.063,silver,1,8)
   dot(x+s*.046,y+.158,z+.294,.016,s===1?blue:red)
  }
  box(x,y+.16,z+.018,.219,.11,.028,steel,1,.01)
  top(x,y+.164,z+.047,.171,.061,ink2)
  label(x,y+.17,z+.062,.137,.056,'WATER|card')
 }
 function shelfMount(x,y,z,w,d){
  for(let j of [-1,1]){
   box(x+j*w*.418,y-d*.457,0,.022,.023,z+.089,ink2,1)
   rod(x+j*w*.418,y-d*.457,z-.161,x+j*w*.418,y+d*.261,z-.03,.011,silver)
  }
  box(x,y,z-.034,w,d,.034,cream,4,.009)
 }
 function pantry(w,d,h,mode){
  const z=.873
  counter(w,d,z,F%2?'809591':'ac8062',ice)
  washTop(-w*.232,.015,z,min(.398,w*.438),d*.787)
  spring(w*.268,-.042,z)
  bottle(-.011,-d*.317,z,.031,.164,sage,true)
  const back=-d/2+.205
  shelfMount(0,back,1.371,w-.04,.397)
  oven(-w*.5+.274,back,1.371)
  for(let i=0;i<(w>.9?2:1);i++){
   const x=w/2-.138-i*.126
   for(let j=0;j<5;j++)cy(x,back+.055,1.371+j*.021,.034,.088,i?ice:white,0,8,.042)
   cy(x,back+.055,1.545,.038,.008,tan)
  }
  handle(0,d/2-.035,.62,.187)
  for(let a of [-1,1])stripe(a*w*.231,d*.5-.019,.34,w*.362,.048,'664936')
 }
 function deskTools(w,d,h,mode){
  work(w,d,h,mode===7?steel:cream,mode===7?metal:timber)
  let a=w*.276
  if(mode===9||mode===8){
   box(-a,.023,h,.312,.319,.046,navy,2,.02)
   for(let i=-1;i<=1;i++){
    let x=-a+.088*i
    box(x,0,h+.046,.072,.119,.027,black)
    box(x,-.037,h+.067,.061,.023,.129,ink,1,.008)
    stripe(x,-.024,h+.083,.052,.094,i?blue:aqua)
    dot(x,.043,h+.076,.006,lime)
   }
   monitor(.132,-.047,h,.322,.197,'충전 검사|desk')
   wand(.375,.09,h);sheet(.092,.133,h,.176,.127)
   box(.09,-.168,h,.323,.066,.045,ice,2)
   for(let i=0;i<4;i++)line(-.016+i*.071,-.168,h+.046,.047,.024,black)
  }else if(mode===6){
   box(-.382,-.022,h,.517,.402,.408,ice,2,.029)
   box(-.382,.174,h+.066,.457,.031,.293,navy,2,.014)
   label(-.405,.191,h+.126,.317,.163,'소독 중|card|2b7768')
   handle(-.378,.193,h+.316,.222)
   for(let i=0;i<3;i++)dot(-.51+i*.072,.18,h+.032,.012,[lime,orange,blue][i])
   box(.197,.032,h,.475,.32,.089,steel,1,.022);line(.197,.032,h+.09,.421,.274,ice)
   for(let j=-1;j<=1;j++)box(.198+j*.117,.034,h+.092,.098,.192,.071,[sage,rose,cream][j+1],3,.024)
   bottle(.543,-.081,h,.043,.238,white,true);bottle(.56,.079,h,.046,.169,aqua,true)
  }else{
   let a=-w*.282
   box(a,.04,h,.34,.286,.055,ink,2,.02);box(a,.04,h+.055,.319,.269,.018,silver,1)
   label(a,.185,h+.012,.144,.036,mode===7?'2.18|led|18303a|b9efcf':'0.62|led|18303a|b9efcf')
   if(mode===7){
    box(a,.04,h+.073,.286,.211,.142,sage,2,.018)
    box(a,.04,h+.215,.299,.228,.032,cream,2,.012)
    rod(a+.092,.03,h+.244,a+.092,.03,h+.439,.009,silver)
    label(a+.092,.043,h+.397,.098,.056,'4°C|led|192736|a4ffe2')
    box(a+.095,.01,h+.383,.118,.059,.085,white,2,.01)
   }else carton(a,.032,h+.073,.265,.216,.157,F%2?tan:cream)
   printer(w*.337,.027,h);wand(.037,.14,h)
   sheet(w*.19,.179,h,.168,.141)
   if(mode!==7){
    rail(-.154,-d*.413,h,.621,.452,steel)
    roll(-.154,-d*.412,h+.443,.074,.49,F===3?'e1c2b2':F===4?'a7cabc':F===5?'89a6b2':cream)
    plane(-.154,-d*.412+.073,h+.235,.477,.209,cream)
   }else monitor(.094,-.146,h,.49,.28,'입고 온도|desk')
   if(mode!==7){
    box(.264,-.175,h,.223,.102,.093,navy,2,.012)
    for(let i=0;i<4;i++)box(.265+(i-1.5)*.049,-.175,h+.089,.035,.057,.083+i*.017,finish[(F+i)%12])
   }
  }
 }
 // 기존 계산대와 수납장만 사용한다. 상품이 올라가는 매대와 통로는 건드리지 않는다.
 const unit40=eye&&F>1?window.sectionFloors12?.[F-1]?.['unit'+F]:null
 const marks40=new Map(),more40=[],shops40=new Map(),guides40=[]
 if(unit40){
  const local=window.Shops26.names40
  const tones=['244749','513540','394760','604333','4f5336','343136','304967','613448','403442']
  const styles=new Map()
  for(const [i,q] of unit40.items){
   if(q.kind==='sign'&&q.label?.startsWith('층 안내판')&&unit.bounds[i]){
    const [x,y,a,w,d,h,z]=unit.bounds[i]
    guides40.push([i,'guide40',x,y,sin(a),-cos(a),w,d,z||0,x<40?0:1,0])
   }
   const tags=unit.tags40?.get(i)
   if(tags){
    const [x,y,a,w,d,h,z]=unit.bounds[i]
    const spec=F<4&&q.label?.includes('유리')?{...tags,glass:true}:tags
    more40.push([i,'ticket40',x,y,sin(a),-cos(a),w,d,z||0,spec,0])
   }
   if(q.kind!=='counter'&&!unit.wrap40?.has(i))continue
   const brand=local[q.room]||unit40.rooms[q.room]?.name?.split(' (')[0]||'AN’S'
   if(!styles.has(brand))styles.set(brand,tones[(styles.size+F*3)%tones.length])
   marks40.set(i,[brand,styles.get(brand)])
   if(q.kind==='counter')shops40.set(q.room,[brand,unit40.rooms[q.room].rings])
   const levels=unit.wrap40?.get(i)
   if(levels){
    const [x,y,a,w,d,h,z]=unit.bounds[i]
    more40.push([i,'wrap40',x,y,sin(a),-cos(a),w,d,z||0,levels,0])
   }
  }
  if(shops40.size)more40.push(...guides40)
 }
 // 승강기 홀 안내판의 비어 있던 하단. 매장 외곽과 현 위치는 현재 층 도면에서 읽는다.
 // 위쪽 여섯 줄은 기존 표식용이다. 마지막에 그리는 두 장은 그림판 아래쪽만 쓴다.
 function guide40(w,d,z,side){
  const c=set.tex.image.getContext('2d'),u=6+512*side,v=634
  const X=x=>133+(x-40)*2.86,Y=y=>205-(y-33)*2.86
  function text40(t,x,y,sz,width,color,align='center'){
   c.fillStyle=color;c.textAlign=align;c.font='bold '+sz+'px Pretendard,sans-serif';c.fillText(t,x,y,width)
  }
  function mark(x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()}
  const dark=['#284859','#64384c','#2c4b44'][F-2],paper='#faf7ee',pin='#b73924'
  c.save();c.translate(u,v);c.textBaseline='middle'
  c.fillStyle=paper;c.fillRect(-3,-3,506,384)
  c.fillStyle=dark;c.fillRect(0,0,500,50)
  text40('매장 위치',15,26,26,174,paper,'left')
  text40(side?'동쪽 승강기':'서쪽 승강기',484,26,21,205,paper,'right')
  c.fillStyle='#e2daca';c.fillRect(265,62,2,304)
  let j=0
  for(const [name,rings] of shops40.values()){
   let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
   c.beginPath()
   for(const shape of rings)for(const ring of shape){
    for(let i=0;i<ring.length;i++){
     const [x,y]=ring[i]
     l=min(l,x);r=max(r,x);b=min(b,y);t=max(t,y)
     if(i)c.lineTo(X(x),Y(y));else c.moveTo(X(x),Y(y))
    }
    c.closePath()
   }
   c.fillStyle=j%2?'#e5cfaf':'#d7ded5';c.fill('evenodd');c.lineWidth=1.2;c.strokeStyle='#988568';c.stroke()
   const x=X((l+r)/2),y=Y((b+t)/2),row=72+31.4*j,no=String(++j)
   mark(x,y,12,dark);text40(no,x,y+1,17,21,paper)
   text40(no,290,row,18,25,dark)
   text40(name+(j===10?' 서쪽':''),312,row,19,178,'#1c292a','left')
  }
  mark(X(x0),Y(y0),11,'#ffffff');mark(X(x0),Y(y0),8,pin)
  mark(73,354,8,pin);text40('현 위치',140,354,20,110,pin)
  c.restore()
  const a=w*.47,y=d*.5+.0055,h=z+.078
  face([[-a,y,h],[a,y,h],[a,y,h+.854],[-a,y,h+.854]],white,print,[u/1024,v/1024,500/1024,378/1024])
 }
 // 층별 가격대는 retail-fashion의 price24와 같다. 매대와 칸 번호로 정한 게임용 표시가.
 function ticket40(w,d,z,spec){
  const span={2:[89,590],3:[19,89],4:[29,159]}[F],byHeight=new Map()
  const price=k=>'₩'+(Math.round(span[0]+(span[1]-span[0])*(k%16)/15)*(F===4?1000:10000)).toLocaleString('en-US')+'|tag40'
  if(F===4){
   spec.tags.forEach(([x,h,lip],j)=>label(x,d/2-lip+.0018,z+h-.016,.086,.019,price(seq*7+j*3)))
   return
  }
  for(const [x,h] of spec.tags){
   if(!byHeight.has(h))byHeight.set(h,[])
   if(!byHeight.get(h).includes(x))byHeight.get(h).push(x)
  }
  for(const [h,X] of byHeight){
   // 같은 높이에 칸이 나뉜 경우 가장 가까운 앞턱에 한 번씩만 넣는다.
   // 유리문 가운데 9 mm 세로대의 양옆은 비워 비스듬히 봐도 숫자를 가리지 않게 한다.
   const parts=[]
   for(const [a,b,H] of spec.levels)if(H===h){
    const l=a-w/2,r=b-w/2
    if(spec.glass&&l<-.014&&r>.014)parts.push({l,r:-.014,at:[]},{l:.014,r,at:[]})
    else parts.push({l,r,at:[]})
   }
   if(!parts.length)continue
   for(const x of X.sort((a,b)=>a-b)){
    const gap=p=>max(0,p.l-x,x-p.r)
    parts.reduce((a,b)=>gap(a)<=gap(b)?a:b).at.push(x)
   }
   for(const {l,r,at} of parts){
    if(!at.length)continue
    const dx=min(.086,(r-l-.004)/at.length-.004),step=dx+.004
    if(dx<=0)continue
    let end=l+.002+dx/2
    for(let j=0;j<at.length;j++){
     const u=max(end,min(at[j],r-.002-dx/2-step*(at.length-1-j)))
     end=u+step
     const k=(seq*7+j*3+Math.round(h*100)+Math.round((l+w/2)*100))%16
     label(u,d/2+.0028,z+h-.024,dx,.023,price(k))
    }
   }
  }
 }
 function wrap40(w,d,z,levels){
  const [name,tone]=marks40.get(seq-F*13),gold='d6b078',paper='f3e7d3'
  const sign=(seq+floor(seq/2))%2?1:-1
  // 뚜껑, 띠, 옆면이 이어진 선물 상자. 폭과 높이는 선반의 안쪽 치수에 맞춘다.
  function pack(x,y,b,W,D,H,body,ribbon){
   box(x,y,b,W,D,H-.026,body)
   box(x,y,b+H-.026,W+.008,D+.008,.026,body===tone?tone:'cabda2')
   plane(x,y+D/2+.001,b,.022,H-.026,ribbon)
   plane(x,y+D/2+.005,b+H-.026,.022,.026,ribbon)
   top(x,y,b+H+.001,.022,D+.008,ribbon)
   top(x,y,b+H+.0014,W+.008,.019,ribbon)
  }
  const z2=z+levels[0],z3=z+levels[1]
  for(const j of [-1,0,1]){
   const x=w*.298*j,dark=j===sign,low=j===0?.138:dark?.105:.17
   pack(x,.012,z2,w*.256,.195,low,dark?tone:paper,dark?gold:tone)
   if(j!==-sign||seq%3)pack(x,.012,z2+low+.0014,w*.222,.163,j===0?.121:.095,dark?paper:tone,dark?tone:gold)
  }
  bag40(-sign*w*.292,.015,z3,w*.242,.14,.27,tone,gold,name)
  bag40(0,.027,z3,w*.226,.128,.224,tone,'ead8b7',name)
  pack(sign*w*.283,.012,z3,w*.237,.19,.152,paper,tone)
  pack(sign*w*.283,.012,z3+.1534,w*.218,.179,.102,tone,gold)
 }
 function tillKit(w,d,h,mode){
  const mark=marks40.get(seq-F*13)
  if(mark&&!mode){
   const [name,tone]=mark
   label(-.14,.0325,h+.141,.31,.178,name+'|boutique40|'+tone)
   const x=w<1.6?-.033:.122,y=w<1.6?.206:.137
   // 3층 가구의 깊이 보정으로 키가 가려지지 않게 본체와 키를 같은 재질로 그린다.
   if(F===3){
    box(x,y,h,.132,.165,.063,'333a3b',0,.007)
    top(x,y-.029,h+.0635,.108,.071,'83b5ac')
   }
   for(let j=0;j<3;j++)for(let i=0;i<4;i++)
    top(x+(i-1.5)*.026,y+.023+.019*j,h+.064,.02,.013,i<3?'c7d1d0':j===0?'b55140':j===1?'deb55e':'6caa8e')
   // 전면의 얇은 명판은 낮은 상판과 왼쪽 세로 홈 사이에만 둔다.
   if(w>=2){
    const X=-.22,Y=d/2-.012
    box(X,Y+.003,.396,.625,.006,.147,'b89b6b',metal)
    plane(X,Y+.0065,.403,.611,.133,tone)
    const [u,v,du,dv]=set.tile(name+'|boutique40|'+tone)
    face([[X-.259,Y+.007,.410],[X+.259,Y+.007,.410],[X+.259,Y+.007,.53],[X-.259,Y+.007,.53]],white,print,[u,v+dv*.102,du,dv*.438])
   }
  }
  const a=-w*.5+.156
  if(mode===1){
   // self-checkout
   box(0,.062,h+.188,.402,.035,.392,ink,2,.009);label(0,.081,h+.221,.373,.317,'셀프 계산|desk')
   box(-.211,.146,h,.162,.219,.029,steel,1,.015)
   line(-.211,.146,h+.03,.123,.154,navy);line(-.211,.146,h+.031,.103,.011,red)
   printer(-.251,-.128,h)
   return
  }
  if(mode===2){printer(-.665,.036,h);radio(-.209,-.108,h,2);return}
  let x=w===2.6?-.68:a
  if(w>3.35)x=a+.018
  printer(x,-.041,h)
  if(w>=1.59){
   wand(x+.195,.111,h)
   if(w>1.86){
    top(x+.179,-.142,h+.002,.142,.156,ice)
    for(let i=0;i<4;i++)line(x+.179,-.189+i*.027,h+.003,.098,.012,ink)
   }
  }
  if(F<6&&w>1.88){
   box(-.164,.166,h,.249,.078,.026,ink2,1)
   for(let i=0;i<4;i++)line(-.164,.138+i*.018,h+.027,.21,.009,silver)
  }
 }
 function fitKit(w,d,h){
  // Two side hooks and a hanger inside the existing cubicle, away from the curtain and transfer rail.
  let x=-w*.5+.062,y=d*.032,H=F===6?1.28:1.612
  box(x,y,H-.065,.038,.491,.106,wood,4)
  for(let j of [-1,1]){
   let u=y+.143*j
   rod(x,u,H,x+.087,u,H,.012,gold);cy(x+.086,u,H,.014,.041,gold,1)
  }
  x+=.063;y-=.143
  for(let i=0;i<6;i++){
   let a=i*PI/6
   rod(x,y+.028*cos(a),H+.027*sin(a)+.012,x,y+.028*cos(a+PI/6),H+.027*sin(a+PI/6)+.012,.005,steel)
  }
  rod(x,y-.028,H+.012,x,y,H-.091,.005,steel)
  let span=F===6?.137:.183
  for(let s of [-1,1])rod(x,y,H-.09,x,y+s*span,H-.172,.016,F===6?sage:tan,4)
  rod(x,y-span,H-.172,x,y+span,H-.172,.008,steel)
  if(w>1.45){
   box(-w*.5+.077,-d*.354,1.126,.062,.125,.169,ice,2,.011)
   rod(-w*.5+.081,-d*.354,1.214,-w*.5+.119,-d*.354,1.214,.027,red,2)
  }
 }
 function vip(w,d,h,mode){
  if(mode===3){
   // Reader beside the mechanical locks.
   let x=-w*.5+.091,y=d/2+.016
   box(x,y,1.097,.157,.047,.218,ink,1,.013)
   label(x,y+.024,1.211,.127,.071,'LOCK|led|254b48|adffd0')
   for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)stripe(x+.034*i,y+.024,1.124+j*.024,.026,.018,ice)
   return
  }
  if(mode===4){
   box(-.127,.1,h+.016,.267,.104,.043,wood,4,.014)
   for(let i=-1;i<=1;i++)box(-.127+i*.071,.1,h+.059,.057,.029,.056,finish[3+i])
   return
  }
  let x=.469
  if(mode===1){
   sheet(x,.02,h,.221,.283)
   box(x,-.106,h+.011,.092,.045,.012,gold,1)
   rod(x+.149,-.078,h+.009,x+.129,.093,h+.009,.007,ink)
   cy(x-.123,-.214,h,.063,.056,navy,3)
   cy(x-.123,-.214,h+.055,.04,.068,gold,1)
  }else{
   box(x,0,h,.43,.285,.033,plum,3,.018)
   for(let i=-2;i<=2;i++)box(x+i*.077,0,h+.033,.067,.222,.024,finish[(i+10)%12],3,.017)
   rod(x,-.192,h+.011,x+.142,-.192,h+.011,.008,gold)
   cy(x-.174,-.19,h,.043,.019,silver,1)
  }
 }
 function sewing(w,d,h){
  work(w,d,h,'d2a97e',4)
  // Flat-bed sewing head and needle plate, foot control and cord.
  let x=-.347
  box(x,.097,h,.604,.321,.052,ice,2,.019)
  box(x+.19,.07,h+.05,.163,.207,.282,white,2,.041)
  box(x-.013,.079,h+.292,.566,.215,.128,white,2,.041)
  box(x-.218,.084,h+.223,.161,.212,.157,white,2,.034)
  rod(x+.241,.081,h+.311,x+.324,.081,h+.311,.075,steel,1,12)
  disc(x+.105,.19,h+.351,.041,.026,steel,1)
  label(x+.18,.178,h+.171,.103,.077,'02|led|124059|b4ffdb')
  cy(x-.233,.117,h+.075,.009,.152,ink,1)
  box(x-.233,.122,h+.065,.033,.059,.008,steel,1)
  box(x-.23,.27,h+.053,.249,.204,.008,sage,3)
  for(let i=0;i<8;i++)line(x-.228,.198+i*.019,h+.062,.004,.011,white)
  cy(x+.087,.079,h+.409,.009,.117,steel);cy(x+.087,.079,h+.423,.028,.092,red,3)
  rod(x+.086,.093,h+.488,x-.224,.127,h+.435,.002,plum,3)
  rod(x-.224,.127,h+.435,x-.233,.127,h+.088,.002,plum,3)
  box(x+.22,.011,.167,.161,.183,.042,ink2,1)
  rod(x+.221,-.054,.206,x+.204,-.121,h-.011,.007,rub,0)
  box(-.391,-.33,h,.901,.088,.582,wood,4)
  for(let j=0;j<3;j++){
   let z=h+.082+j*.164
   box(-.391,-.275,z,.892,.156,.032,tan,4)
   for(let i=0;i<9;i++){
    let a=-.392+(i-4)*.095
    cy(a,-.244,z+.032,.031,.095,finish[(i+4*j)%12],3,8)
    cy(a,-.244,z+.127,.035,.009,cream,0,8)
   }
  }
  // Padded sleeve board, steam iron and tape.
  for(let j of [-1,1]){
   rod(.242,.013+j*.106,h,.652,.013+j*.106,h+.14,.012,silver)
   rod(.652,.013+j*.106,h,.242,.013+j*.106,h+.14,.012,silver)
  }
  box(.475,.015,h+.14,.747,.31,.058,'81a8af',3,.121)
  box(.563,0,h+.199,.231,.132,.021,silver,1,.061)
  box(.558,0,h+.22,.206,.114,.081,navy,2,.052)
  rail(.58,0,h+.29,.125,.063,ice,.016);dot(.596,.058,h+.251,.009,red)
  cy(.346,-.264,h,.087,.038,lemon);cy(.346,-.264,h+.038,.044,.002,wood)
  line(.565,-.288,h+.002,.39,.027,lemon)
  for(let i=0;i<17;i++)line(.439+i*.019,-.288,h+.004,.002,i%4?.013:.023,ink)
  for(let i of [-1,1]){
   cy(.163,.265+.03*i,h,.034,.014,red,0,10)
   cy(.163,.265+.03*i,h+.014,.023,.001,cream)
   rod(.177,.266+.026*i,h+.008,.369,.266-.018*i,h+.008,.006,silver)
  }
  cy(.24,.266,h+.011,.009,.009,gold)
  for(let j=0;j<3;j++)box(.481,-.105,.164+j*.078,.496,.364,.077,[navy,sage,cream][j],cloth,.026)
 }
 function makeup(w,d,h){
  for(let s of [-1,1]){
   let a=s*.55
   cy(a,-.076,h,.051,.117,plum,1)
   for(let j=-1;j<=1;j++){
    rod(a,-.074,h+.03,a+.031*j,-.068,h+.223,.007,gold)
    cy(a+.031*j,-.068,h+.215,.013,.036,wood,3,7,.018)
   }
   box(s*.34,.179,h,.283,.14,.019,ink,2,.013)
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)cy(s*.34+(i-1.5)*.063,.179+(j-.5)*.061,h+.02,.026,.01,[rose,tan,plum,'cd7651','dfc6ac'][i+j],3,10)
  }
  bottle(-.153,-.135,h,.041,.205,sage,true)
 }
 function basket(w,d,h){
  work(w,d,h,cream,timber)
  for(let i=0;i<3;i++){
   box(-.135,-.066,h+.052*i,.411,.301,.108,seq%2?blue:sage,2,.027)
   box(-.135,-.066,h+.1+.052*i,.424,.313,.022,navy,2,.019)
  }
  line(-.135,-.067,h+.228,.371,.25,ink2)
  rail(-.135,-.085,h+.228,.289,.085,cream,.01)
  for(let i=0;i<4;i++)box(.249,.018,h+.017*i,.209,.327,.016,i%2?tan:cream)
  roll(.239,.009,h+.116,.047,.071,wood)
  for(let j of [-1,1])rod(.039+j*.124,-.29,h,.039+j*.124,-.29,h+.488,.011,gold)
  label(.039,-.291,h+.353,.322,.135,'포장·정리|card|275b5d')
 }
 function runner(w,d,h){
  work(w,d,h,ice,1)
  monitor(.095,-.066,h,.36,.224,'보행 분석|desk')
  keys(.087,.168,h,.216)
  box(-.359,0,h,.271,.522,.048,navy,1,.024)
  for(let j=0;j<19;j++)line(-.358,-.216+.024*j,h+.049,j%5?.167:.219,.003,j%5?steel:gold)
  for(let i of [-1,1]){
   box(-.359+.11*i,.031,h+.049,.022,.398,.023,silver,1)
   box(-.36,-.193*i,h+.049,.18,.029,.018,orange,2)
  }
  for(let i=0;i<6;i++)cy(-.37+.017*sin(i),-.106+i*.042,h+.05,i===3?.027:.037,.004,aqua,2,10)
  box(.494,0,h,.19,.307,.088,ice,2,.019);tilt(.494,.118,h+.08,.171,.119,ink,'측정|desk')
  wand(.34,-.152,h)
 }
 function rangeKit(w,d,h){
  // Receive sensor fixed to the rear net. Nothing occupies the swing envelope.
  const z=2.562
  x0+=fx*.019;y0+=fy*.019
  box(0,.012,z,.46,.088,.211,ink,1,.024)
  for(let i of [-1,1]){
   disc(.162*i,.041,z+.112,.054,.023,silver,1)
   disc(.162*i,.062,z+.112,.039,.017,navy,2)
   dot(.162*i,.079,z+.112,.018,blue)
  }
  label(0,.059,z+.063,.199,.104,'SENSOR|led|2b475b')
 }
 function safeKit(w,d,h,mode){
  // Sealed food transfer boxes are paired in a single footprint.
  for(let i of [-1,1]){
   let x=i*w*.246,b=w*.449
   castors(b,d,.054,.121,x,0)
   box(x,0,.122,b,d-.038,.546,steel,1,.033)
   box(x,0,.668,b+.013,d-.023,.072,i===1?aqua:blue,2,.024)
   rail(x,-.069,.741,.205,.051,ink,.013)
   label(x,d*.5-.018,.36,.302,.162,i===1?'밀봉|card|376962':'저온|card|26446c')
   box(x,d*.5-.021,.576,.052,.042,.124,ink,1)
   for(let a of [-1,1])rod(x+b*.338*a,-d*.412,.499,x+b*.338*a,-d*.412,.921,.015,silver)
   rod(x-b*.338,-d*.412,.922,x+b*.338,-d*.412,.922,.021,navy,0)
  }
 }
 function restTop(w,d,h,mode){
  const z=mode===1?.65:mode===2?.74:.87
  counter(w,d,z,mode===4?'998574':'92ae9f',white)
  if(mode!==2&&mode!==4)washTop(-w*.244,.018,z,min(.484,w*.43),d*.738)
  if(mode===2){
   box(.155,0,z,.313,.187,.106,ice,2,.018)
   plane(.155,0,z+.106,.147,.084,white,0,-.022)
   bottle(-.165,0,z,.059,.236,aqua,true)
  }else if(mode===4){
   spring(-w*.336,-.032,z)
   box(-.036,.041,z,.234,.141,.096,ice,2,.014);plane(-.036,.049,z+.097,.143,.059,white,0,-.018)
   box(.296,-.016,z,.362,.313,.046,navy,2,.028)
   for(let i=-1;i<=1;i++){
    let a=.296+.1*i
    cy(a,.004,z+.046,.041,.006,ink2,1);box(a,-.133,z+.048,.069,.025,.036,steel,1)
    stripe(a,-.119,z+.062,.029,.009,black);dot(a,.108,z+.049,.005,lime)
   }
   label(.292,d*.5-.018,z-.227,.395,.125,'충전|card')
  }else if(mode===3||mode===5){
   let x=mode===5?w*.405:w*.366
   spring(x,-.043,z)
   let a=mode===5?.065:w*.087
   cy(a,.042,z,.084,.136,white,2,12,.094)
   cy(a,.042,z+.135,.081,.01,ink2,1);bottle(a,.042,z+.144,.034,.169,cream)
   label(a,.135,z+.028,.084,.053,'37°|led|293444|89eed4')
   bottle(-w*.031,-.131,z,.032,.184,sage,true)
   if(mode===5){
    oven(.548,-.041,z);sanitize(-w*.414,-.019,z)
   }else{
    shelfMount(.074,-d*.5+.174,1.354,.381,.343);sanitize(.073,-d*.5+.174,1.354)
   }
  }else{
   if(mode!==1)spring(w*.294,-.028,z)
   bottle(.033,-.123,z,.034,.176,sage,true)
   if(mode===1){
    box(w*.319,-.092,z,.174,.122,.178,white,2,.017)
    stripe(w*.319,-.029,z+.04,.092,.017,ink)
    plane(w*.319,-.016,z+.018,.082,.036,ice)
   }
  }
 }
 function nursing(w,d,h){
  let x=-w*.21,y=-d*.15
  for(let i of [-1,1])box(x+i*.282,y,.438,.091,.443,.18,'8daf9d',3,.041)
  box(x,y-.182,.684,.461,.111,.171,cream,3,.036)
  // Folded side shelf, kept above knee space.
  let a=w*.229,b=-d*.403
  box(a,b,.743,.356,.245,.039,wood,4,.016)
  box(a,-d*.485,.617,.29,.036,.141,tan,4)
  box(a-.062,b,.783,.177,.096,.083,white,2,.016)
  bottle(a+.108,b,.784,.035,.17,ice)
  box(x,-d*.481,1.372,.234,.051,.052,gold,1)
  plane(x,-d*.451,1.369,.218,.018,'ffdd99',lit)
 }
 function diaper(w,d,h){
  const n=w>1.4?2:1
  for(let j=0;j<n;j++){
   let a=w*((j+.5)/n-.5),W=w/n
   for(let i of [-1,1])box(a+W*.445*i,.0,h,.062,d*.891,.071,'c29878',3,.024)
   box(a,-.025,h+.011,W*.717,d*.64,.017,white,3,.008)
   top(a,.004,h+.029,W*.824,.032,blue,3)
   box(a+.091,0,h+.03,.063,.044,.013,steel,1,.006)
   box(a,-.308,h+.002,W*.79,.067,.043,cream,2,.009)
   for(let i=0;i<3;i++){stripe(a,d*.5+.001,.174+i*.201,W*.85,.168,'f8f0dc');handle(a,d*.5,.244+i*.201,.186,gold)}
  }
 }
 function toys(w,d,h,mode){
  let s=seq%5
  if(mode<2){
   shade(0,0,.02,w,d);foot(0,0,0,w,d,h-.064,'7fa072')
   box(0,0,h-.067,w,d,.067,cream,4,.045)
   if(mode===1){
    const m=w>1.32?6:4
    for(let i=0;i<m;i++){
     let x=w*((i+.5)/m-.5),W=w/m-.019
     box(x,0,h,W,d*.727,.081,ice,0,.024);top(x,0,h+.082,W-.036,d*.624,navy)
     for(let j=-1;j<=1;j++){
      let a=x+j*.049,b=j*d*.139,c=finish[(i+seq)%12]
      if(i%2)cy(a,b,h+.083,.043,.064,c,2,9)
      else box(a,b,h+.084,.068,.069,.072,c,0,.01)
     }
     stripe(x,d*.365,h+.011,W*.739,.058,finish[(i+seq)%12])
    }
    return
   }
  }
  if(mode===3){
   for(let j=0;j<3;j++){
    let c=finish[(seq+j)%12]
    box(-.237,.017,h+j*.037,.269,.183,.037,c,0,.007)
    stripe(-.237,.111,h+j*.037+.009,.187,.009,paper)
   }
   box(.127,.005,h,.422,.23,.021,sage,3,.012)
   for(let i of [-1,1]){top(.127+i*.095,.005,h+.022,.181,.202,paper);top(.127+i*.098,-.015,h+.023,.128,.103,i<0?rose:blue)}
   return
  }
  let r=mode===2?.72:1
  for(let i=0;i<(mode===2?1:2);i++){
   let x=mode===2?0:(i-.5)*.51
   box(x,0,h,.448*r,.553*r,.034,seq%2?ice:sage,3,.015)
   let a=x-.1*r,b=h+.034
   if((s+i)%3===0){
    for(let j=-2;j<=2;j++){
     let u=x+.073*j*r,z=.12+.036*(j+2)
     cy(u,.0,b,.012,z,wood,4)
     for(let l=0;l<j+3;l++)cy(u,0,b+.033*l,.041*r,.031,finish[(l+seq+j+2)%12],2,8)
    }
   }else if((s+i)%3===1){
    for(let j=-2;j<=2;j++){
     let y=.087*j*r
     box(x,y,b,(.298+.029*j)*r,.057*r,.041,finish[(i+j+seq)%12],2,.009)
     for(let t of [-1,1])cy(x+.097*t*r,y,b+.041,.009,.007,ink2)
    }
    rod(a-.054,-.187*r,b+.048,a-.054,.063*r,b+.048,.009,tan)
    cy(a-.054,.071*r,b+.039,.024,.038,gold)
   }else{
    for(let u=0;u<3;u++)for(let j=0;j<4-u;j++){
     let X=x+(j-1.5+u/2)*.093*r,Y=(u%2===0?.053:-.053)*r,z=b+.076*u
     box(X,Y,z,.09*r,.238*r,.076,finish[(seq+j+u)%12],2,.009)
     cy(X,Y,z+.076,.021,.014,cream)
    }
   }
  }
  if(mode===0){
   let x=0,y=.419
   box(x,y,h,.604,.192,.076,'d6b78c',4,.011)
   for(let i=-2;i<=2;i++)cy(x+.106*i,y,h+.074,.037,.066+i*.009,finish[(seq+i+4)%12],2,7)
   box(0,-y,h,.411,.179,.039,navy,0,.01);top(0,-y,h+.04,.357,.132,paper)
   for(let j=-2;j<=2;j++)line(.057*j,-y,h+.041,.046,.075,finish[(seq+j+2)%12])
  }
 }

 function grinder(x,y,z,c){
  box(x,y,z,.22,.291,.044,ink,1,.018)
  box(x,y-.068,z+.04,.208,.154,.289,c,2,.028)
  box(x,y-.027,z+.278,.213,.264,.09,steel,1,.02)
  cy(x,y+.073,z+.213,.031,.066,ink,1,9,.054)
  cy(x,y-.036,z+.368,.058,.209,wood,2,14,.116)
  cy(x,y-.036,z+.367,.063,.246,ice,lens,14,.128)
  cy(x,y-.036,z+.611,.127,.023,ink,1)
  cup(x,y+.079,z+.046,steel)
  dot(x+.049,y+.107,z+.317,.012,lime)
 }
 function jug(x,y,z,c){
  cy(x,y,z,.065,.167,c,1,12,.056)
  cy(x,y,z+.166,.051,.003,ink2,1)
  for(let a of [.048,.133])rod(x+.053,y,z+a,x+.098,y,z+a,.008,steel)
  cy(x+.097,y,z+.048,.008,.088,silver,1)
 }
 function terrace(w,d,h,mode){
  if(mode===4||mode===5){
   grinder(-.309,0,h,mode===4?navy:wood)
   box(.031,0,h,.237,.305,.034,ink,2,.018)
   cy(.031,0,h+.032,.087,.031,steel,1)
   cy(.031,0,h+.063,.031,.089,wood,4,10,.023)
   cy(.031,0,h+.15,.042,.041,wood,4,10,.031)
   jug(.275,.054,h,silver);cup(.386,-.091,h,cream)
   if(mode===5)label(.039,.17,h+.048,.203,.081,'원두|card|6e4b36')
  }else if(mode===6){
   // Cold finishing station for the dessert counter.
   espresso(-1.354,-.02,h,.98)
   let x=.479
   box(x,0,h,.435,.358,.079,pink(),2,.033)
   box(x-.114,-.102,h+.067,.187,.166,.398,pink(),2,.046)
   box(x,.008,h+.401,.428,.211,.122,pink(),2,.042)
   cy(x+.072,.047,h+.072,.09,.169,silver,1,17,.152)
   cy(x+.072,.047,h+.241,.146,.006,cream)
   cy(x+.072,.047,h+.24,.009,.17,steel,1)
   for(let a=-2;a<=2;a++)rod(x+.072,.047,h+.369,x+.072+a*.029,.047,h+.244,.004,silver)
   disc(x-.123,.031,h+.29,.039,.034,steel,1)
   function pink(){return 'c97871'}
   cy(-.357,0,h,.128,.033,gold,1);cy(-.357,0,h+.033,.059,.111,steel,1)
   cy(-.357,0,h+.14,.198,.02,white,2,24)
   cy(-.357,0,h+.16,.138,.112,'e9bd91',0,24)
   for(let j=0;j<7;j++)cy(-.357+.097*cos(j*tau/7),.097*sin(j*tau/7),h+.272,.027,.041,red,2,8,.014)
   for(let i=0;i<3;i++)bottle(.892+i*.142,-.151,h,.047,.249,[rose,tan,wood][i])
   box(1.774,0,h,.659,.536,.153,ice,1,.036)
   box(1.774,.251,h+.02,.389,.046,.109,ink,1)
   label(1.774,.275,h+.038,.284,.069,'085 g|led|21303b|c1edd3')
   box(1.774,0,h+.153,.512,.398,.037,silver,1,.029)
   for(let j=-1;j<=1;j++)cy(1.774+j*.154,0,h+.191,.065,.111,j?cream:rose,2,10)
  }else{
   let x=-.957
   box(x,0,h,.684,.387,.133,steel,1,.031)
   top(x,0,h+.134,.612,.34,ink2)
   for(let i=-2;i<=2;i++)for(let j of [-1,1])box(x+.109*i,.071*j,h+.135,.081,.089,.042+(j*i+3)*.011,ice,2,.013)
   for(let i=0;i<3;i++){
    let a=-.361+i*.168
    cy(a,0,h,.046,.202,i===1?gold:silver,1,12,.062)
    cy(a,0,h+.201,.063,.054,steel,1,12,.031)
    cy(a,0,h+.253,.033,.049,ink,1)
   }
   box(.509,0,h,.701,.314,.034,ink)
   for(let i=0;i<4;i++){
    let a=.256+i*.171
    cy(a,0,h+.034,.052,.012,gold,1)
    cy(a,0,h+.046,.006,.094,ice,1)
    cy(a,0,h+.14,.013,.077,ice,lens,12,.067)
    cy(a,0,h+.14,.012,.061,i%2?'de9877':rose,2,12,.05)
   }
   for(let i=0;i<3;i++)bottle(1.041+.171*i,-.076,h,.061,.27+.04*i,[sage,plum,wood][i],true)
   for(let i=0;i<2;i++)cy(1.107+.15*i,.127,h,.036,.098,gold,1,10,.061)
  }
 }
 function demoKit(w,d,h,n){
  if(F===8){
   if(n===116){
    box(1.019,-.102,h,.278,.391,.028,tan,4,.017)
    for(let i=-1;i<=1;i++){
     let x=1.019+.074*i
     rod(x,-.227,h+.045,x,.041,h+.045,.011,i===0?wood:steel)
     cy(x,-.209,h+.028,.028,.031,i===0?wood:steel,1)
    }
    box(-.429,-.249,h,.292,.157,.074,ice,2,.014)
    for(let i=0;i<3;i++)cy(-.514+i*.086,-.25,h+.074,.038,.061,finish[(i+3)%12],2,8)
   }else if(n===18){
    grinder(-.381,-.033,h,plum);jug(.348,-.084,h,silver)
    cup(1.041,-.075,h,cream);cup(1.041,.054,h,white)
   }else{
    box(.362,0,h,.165,.206,.077,wood,4,.011)
    for(let j=0;j<3;j++){cy(.323+j*.037,0,h+.073,.008,.182,cream);cy(.323+j*.037,0,h+.249,.017,.062,sage)}
    for(let i=0;i<4;i++)cy(-.381,.007,h+i*.024,.059,.049,white,2,12,.09)
   }
   return
  }
  if([46,94,218].includes(n)){
   // Retain the original hobs, sink, pans and dishwasher.
   box(-.953,-.219,h,.304,.183,.048,steel,1,.011)
   for(let i=-2;i<=2;i++)disc(-.953,-.22+i*.034,h+.096,.088,.012,i%2?white:cream,2,12)
   if(n!==94)bottle(-.994,.061,h,.04,.199,aqua,true)
   if(n===94){
    cy(.407,.096,h+.019,.091,.089,steel,1,12,.102)
    cy(.407,.096,h+.108,.097,.005,ink,2)
    rod(.477,.093,h+.088,.699,.211,h+.113,.018,ink)
   }
   box(1.027,-.098,h,.195,.197,.166,n===218?sage:ink2,2,.019)
   for(let j=-1;j<=1;j++){
    let a=1.027+.046*j
    rod(a,-.089,h+.117,a+.013*j,-.116,h+.328,.009,j===0?steel:tan)
    disc(a+.013*j,-.124,h+.328,.028,.019,j===0?silver:wood,1,9)
   }
   return
  }
  const isPC=n===131||n===174||n===176
  if(isPC){
   let x=n===131?.392:w*.359
   box(x,0,h,.234,.246,.022,ink2,1,.029)
   box(x,0,h+.022,.031,.066,.309,steel,1)
   for(let i=0;i<9;i++){
    let a=PI*i/9,b=PI*(i+1)/9
    rod(x+.101*cos(a),.036,h+.253+.116*sin(a),x+.101*cos(b),.036,h+.253+.116*sin(b),.015,ink,0)
   }
   for(let i of [-1,1]){
    let u=x+.097*i
    rod(u-.025,.036,h+.23,u+.026,.036,h+.23,.059,navy,2,12)
    rod(u+.023*i,.036,h+.23,u+.034*i,.036,h+.23,.046,steel,1)
   }
   if(n===131){keys(-.361,.211,h);box(-.365,-.063,h,.161,.084,.047,navy,2,.011)}
   return
  }
  if(n===6||n===7){
   let x=-.35
   box(x,0,h,.262,.213,.034,navy,2,.019)
   if(n===6){
    cy(x,0,h+.034,.054,.027,gold,1);cy(x,0,h+.061,.016,.158,steel,1)
    cy(x,0,h+.218,.083,.135,lemon,lit,15,.052)
    dot(x,.107,h+.017,.011,lime)
   }else{
    cy(x,0,h+.033,.078,.19,white,2);label(x,.079,h+.12,.09,.056,'18|led|223338|a1ffc6')
    for(let j=-2;j<=2;j++)line(x,.016*j,h+.224,.091,.006,ink)
   }
   tilt(.362,.082,h,.21,.139,ink,n===6?'조명|desk':'공기|desk')
   box(.362,.027,h,.225,.189,.023,silver,1);return
  }
  // Demo products are supplied by the shop. Only the support hardware is added here.
  for(let i of [-1,1]){
   let x=.735*i,y=-d*.334
   box(x,y,h,.216,.09,.033,ice,2,.014)
   for(let j of [-1,1])cy(x+j*.064,y,h+.033,.011,.006,j<0?ink:lime,2,8)
   for(let j=0;j<6;j++){
    let a=j/6,b=(j+1)/6
    rod(x+.045*sin(PI*a),y*(1-a),h+.04+.04*sin(PI*a),x+.045*sin(PI*b),y*(1-b),h+.04+.04*sin(PI*b),.005,steel)
   }
  }
  if(n===23){
   box(.366,.012,h,.245,.214,.021,rub)
   cy(.366,.01,h+.021,.085,.135,black,1,16)
   for(let i=0;i<4;i++)cy(.366,.01,h+.026+.032*i,.088,.012,steel,1)
   cy(.366,.01,h+.156,.076,.008,'214053',2)
  }else if(n===179||n===227){
   let x=.387
   box(x,-.059,h,.187,.219,.029,ice,2,.026)
   rod(x,-.077,h+.03,x,-.123,h+.184,.014,steel)
   disc(x,-.132,h+.181,.073,.035,silver,1)
   disc(x,-.097,h+.181,.058,.012,white,2)
   label(x,-.08,h+.153,.069,.053,'75%|led|435869')
   box(-x,.002,h,.19,.245,.024,navy,2,.019)
   for(let i of [-1,1]){
    box(-x+.041*i,.016,h+.026,.055,.126,.016,i<0?gold:silver,1,.023)
    cy(-x+.041*i,.016,h+.041,.031,.017,black,1,12)
    cy(-x+.041*i,.016,h+.058,.026,.004,i<0?rose:blue,2)
   }
  }else {
   box(.342,0,h,.121,.215,.034,navy,2,.019)
   tilt(.342,.043,h+.034,.09,.151,ink,'5G|led|235869')
  }
 }
 function consult(w,d,h,mode){
  if(mode===8){
   box(0,0,h,.365,.26,.021,wood,4,.013)
   for(let i=-2;i<=2;i++){
    box(.061*i,-.017,h+.021+.005*(i+2),.091,.17,.012,finish[(i+seq)%12],3,.005)
    top(.061*i,.037,h+.034+.005*(i+2),.044,.029,paper)
   }
   cy(-.259,-.224,h,.051,.036,orange,2,12);line(-.084,-.224,h+.001,.294,.023,lemon)
  }else{
   box(.011,-.02,h,.336,.184,.011,ink,1,.009)
   tilt(.011,.017,h+.011,.317,.186,navy,seq%2?'설치 예약|desk':'배송 조회|desk')
   rod(-.12,.124,h+.008,.089,.124,h+.008,.006,steel)
   if(w>=1.79)printer(.322,-.143,h)
  }
 }
 const make={
  utility,snack,ticket,candy,speaker,glasses,addPOS,info,sample,keybox,sink,water,waterBar,vend,washer,press,probe,wheelrack,
  changing,recline,booth,soap,payment,guard,office,locker,pack,scale,trolley,clean,supply,
  buggy(w,d,h,mode){
   if(mode===2){
    // 대여실 벽의 소파 앞을 비우되 개별 유모차 실물 크기는 유지한다.
    const count=F===0&&seq===397?4:6
    for(let i=0;i<count;i++)pram((i-(count-1)/2)*.598,0,.55,.898,i===count-1,finish[(i+3)%12])
   }
   else pram(0,0,w,d,mode,mode?navy:accent)
  },
  pantry,deskTools,tillKit,wrap40,ticket40,guide40,fitKit,vip,sewing,makeup,basket,runner,rangeKit,safeKit,restTop,nursing,diaper,toys,terrace,demoKit,consult,

 }
 const replaced=[],boxes=[],blocked=new Map()
 for(const row of more40.length?rows.concat(more40):rows){
  const [n,kind,x,y,u,v,w,d,h,mode,expected]=row
  const host=F<2?unit.objects?.get(n):null
  if(F<2&&(!host||expected&&host.v?.label!==expected))continue
  x0=x;y0=y;z0=offset;fx=u;fy=v;seq=n+F*13;accent=finish[seq%finish.length]
  // 실내 집기와 정밀 모형은 같은 중심을 쓴다. 향하는 방향은 장비별 원래 축을 유지한다.
  if(F===0&&[397,1095,1099].includes(n)&&host.v?.basis){x0=host.v.basis[0];y0=host.v.basis[1]}
  lo=[Infinity,Infinity,Infinity];hi=[-Infinity,-Infinity,-Infinity]
  let start=arr.map(a=>a.ix.length)
  if(F>=2&&n<8000&&unit.bounds[n]==null)continue
  // 상품이나 상차림이 이미 놓인 상판(그 층이 busy26으로 알려 줌)에는 소품을 겹쳐 놓지 않는다.
  if(unit.busy26?.has(n)||kind==='guide40'&&!set.tile.mapRoom40())continue
  if(F===0&&kind==='addPOS'&&host.v?.kind==='count'&&host.v.lane)laneTools(w,d,h)
  else make[kind](w,d,h,mode)
  if(!isFinite(lo[0]+lo[1]+lo[2]+hi[0]+hi[1]+hi[2]))throw Error('Equipment #'+n)
  if(expected){if(F<2)replaced.push(host);else blocked.set(n,expected)}
  boxes.push(new T.Box3(new T.Vector3(lo[0],lo[2],-hi[1]),new T.Vector3(hi[0],hi[2],-lo[1])))
  for(let j=0;j<2;j++)arr[j].groups.push([start[j],arr[j].ix.length])
  reports.push([n,kind,...lo,...hi,arr.reduce((a,o,j)=>a+(o.ix.length-start[j])/3,0)])
 }
 if(!boxes.length){set.tex.dispose();return}
 const root=new T.LOD(),fr=new T.Frustum(),vp=new T.Matrix4(),parts=[]
 root.name='시설 장비 '+key
 const stats={level:key,sites:boxes.length,replaced:replaced.length+blocked.size,draws:0,tris:0,full:0,visible:0,buffer:0}
 set.tex.needsUpdate=true
 for(let j=0;j<2;j++){
  const a=arr[j]
  if(!a.v.length)continue
  const buf=new T.InterleavedBuffer(new Float32Array(a.v),9),geo=new T.BufferGeometry()
  for(const [n,l,k]of [['position',3,0],['tint',4,3],['st',2,7]])geo.setAttribute(n,new T.InterleavedBufferAttribute(buf,l,k))
  const Idx=buf.count<65535?Uint16Array:Uint32Array,all=new Idx(a.ix),dst=new Idx(all.length)
  const idx=new T.BufferAttribute(dst,1).setUsage(T.DynamicDrawUsage)
  geo.setIndex(idx);geo.setDrawRange(0,0)
  const mat=new T.ShaderMaterial({uniforms:{labels:{value:set.tex}},vertexShader:vert,fragmentShader:frag,
   extensions:{derivatives:true},side:T.DoubleSide,toneMapped:false,transparent:!!j,depthWrite:!j})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat)
  mesh.name=root.name+(j?' · 유리와 접지 그림자':' · 기구');mesh.frustumCulled=false
  mesh.renderOrder=j?2:0;root.add(mesh)
  parts.push({mesh,idx,all,dst,groups:a.groups})
  stats.full+=all.length/3;stats.buffer+=buf.array.byteLength+all.byteLength*2
  a.v=a.ix=null
 }
 // Re-index only when a whole workstation enters or leaves the frustum.
 // No camera-distance thresholds and no clipping of partially visible equipment.
 const mask=new Uint8Array(boxes.length).fill(2)
 root.update=function(camera){
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrixWorld)
  fr.setFromProjectionMatrix(vp)
  let dirty=false,visible=0
  for(let i=0;i<boxes.length;i++){
   const hit=+fr.intersectsBox(boxes[i]);visible+=hit
   if(mask[i]!==hit){mask[i]=hit;dirty=true}
  }
  if(!dirty)return
  stats.visible=visible;stats.draws=stats.tris=0
  for(const {mesh,idx,all,dst,groups} of parts){
   let n=0
   for(let i=0;i<groups.length;i++)if(mask[i]){
    const [a,b]=groups[i];if(a===b)continue
    dst.set(all.subarray(a,b),n);n+=b-a
   }
   mesh.visible=!!n;mesh.geometry.setDrawRange(0,n)
   if(n){idx.updateRange.offset=0;idx.updateRange.count=n;idx.needsUpdate=true;stats.draws++;stats.tris+=n/3}
  }
 }
 const old=b.dispose,original=replaced.map(o=>[o,o.key,o.draw])
 for(let o of replaced){o.draw=()=>{};o.key+='_facility26'}
 // Floor batches expose a per-row visibility predicate. Only skip the old body
 // when both row number and fixture category match, across all original passes.
 const delegates=[]
 if(blocked.size){
  for(let i=0;i<unit.draw.length;i++){
   const draw=unit.draw[i]
   let previous,filter
   const wrap=(span,show,...rest)=>{
    if(previous!==show){
     previous=show
     filter=r=>blocked.get(r.row)!==r.kind||r.kind===undefined?show(r):false
    }
    return draw(span,filter,...rest)
   }
   delegates.push([i,draw,wrap]);unit.draw[i]=wrap
  }
 }
 parent.add(root)
 b.facility26={reports,stats,root}
 b.dispose=function(...args){
  if(this.facility26){
   root.removeFromParent()
   for(const [i,fn,wrap]of delegates)if(unit.draw[i]===wrap)unit.draw[i]=fn
   for(const {mesh}of parts){mesh.geometry.dispose();mesh.material.dispose()}
   for(const [o,k,fn]of original){o.key=k;o.draw=fn}
   set.tex.dispose();delete this.facility26
  }
  return old?.apply(this,args)
 }
}
const layout={"0":[[1095,"waterBar",21.4,13.2,-1,0,1.6,0.8,1.2,0,"정수·수저대 0.8×1.6"],[1099,"waterBar",58.6,13.2,1,0,1.6,0.8,1.2,0,"정수·수저대 0.8×1.6"],[388,"booth",74.725,44.85,0,-1,2.25,2,2.3,0,0],[389,"booth",74.725,42.75,0,-1,2.25,2,2.3,0,0],[390,"booth",74.725,40.5,0,-1,2.25,2,2.3,0,0],[391,"changing",72.9,35.55,0,1,1.2,0.7,0.9,2,"기저귀 교환대 1.2×0.7"],[392,"changing",74.2,35.55,0,1,1.2,0.7,0.9,0,"기저귀 교환대 1.2×0.7"],[397,"buggy",69.97,39.45,1,0,3.7,0.95,1,2,"유모차 보관 줄"],[398,"water",71,35.4,0,1,0.45,0.5,1.2,0,"정수기 0.80×0.60"],[399,"guard",74.06,66.31,0,1,1.4,0.7,0.74,1,"방재 책상 1.4×0.7"],[555,"guard",26.5,84.27,0,-1,3,0.8,0.74,0,"CCTV 관제 데스크 3.0×0.8"],[559,"office",23.83,94.82,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[560,"office",23.83,94.12,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[561,"office",25.23,94.82,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[562,"office",25.23,94.12,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[563,"office",26.63,94.82,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[564,"office",26.63,94.12,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[565,"office",28.03,94.82,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[566,"office",28.03,94.12,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[567,"office",23.83,91.92,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[568,"office",23.83,91.22,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[569,"office",25.23,91.92,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[570,"office",25.23,91.22,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[571,"office",26.63,91.92,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[572,"office",26.63,91.22,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[573,"office",28.03,91.92,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[574,"office",28.03,91.22,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[575,"office",23.83,89.02,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[576,"office",23.83,88.32,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[577,"office",25.23,89.02,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[578,"office",25.23,88.32,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[579,"office",26.63,89.02,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[580,"office",26.63,88.32,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[581,"office",28.03,89.02,0,1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[582,"office",28.03,88.32,0,-1,1.4,0.7,0.74,0,"사무 책상 1.4×0.7"],[583,"pack",35.2,85.05,0,-1,2.4,0.9,0.9,0,"검품대 2.4×0.9"],[584,"scale",45.75,85.05,0,-1,1.5,1.5,1.2,0,"바닥 저울 1.5 1.50×1.50"],[585,"trolley",32.9,96.5,1,0,1,1.2,1.5,1,"팔레트 자리 1.2×1.0"],[590,"trolley",38.9,96.5,0,-1,1.2,1,1.5,3,"팔레트 자리 1.2×1.0"],[970,"press",85,60,0,-1,3,2,1.2,0,"쓰레기 압축기 3.0×2.0"],[1009,"vend",83.5,37.51,0,-1,1,0.8,1.83,0,"자판기 1.0×0.8"],[1010,"vend",86,37.51,0,-1,1,0.8,1.83,0,"자판기 1.0×0.8"],[1011,"vend",88.5,37.51,0,-1,1,0.8,1.83,0,"자판기 1.0×0.8"],[1092,"pack",102.4,26.55,0,1,1.8,0.9,0.9,1,"포장 작업대 1.8×0.9"],[1093,"pack",104.9,26.55,0,1,1.8,0.9,0.9,0,"포장 작업대 1.8×0.9"],[1118,"trolley",40,73.55,0,-1,0.64,1,1,0,"접는 손수레 0.64×1.0"],[1119,"trolley",40,72.35,0,-1,0.64,1,1,0,"접는 손수레 0.64×1.0"],[1120,"trolley",40,71.15,0,-1,0.64,1,1,0,"접는 손수레 0.64×1.0"],[1121,"trolley",40,69.95,0,-1,0.64,1,1,0,"접는 손수레 0.64×1.0"],[1424,"locker",4.47,44.91,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1425,"locker",4.47,44.01,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1426,"locker",4.47,43.11,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1427,"locker",4.47,42.21,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1428,"locker",4.47,41.31,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1429,"locker",4.47,40.41,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1430,"locker",4.47,39.51,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1431,"locker",4.47,38.61,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1432,"locker",4.47,37.71,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1433,"locker",4.47,36.81,1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1434,"locker",7.53,44.91,-1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1435,"locker",7.53,44.01,-1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1436,"locker",7.53,43.11,-1,0,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1437,"locker",7.77,35.47,0,1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1438,"locker",8.67,35.47,0,1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1439,"locker",9.57,35.47,0,1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1440,"locker",9.07,41.13,0,-1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1441,"locker",9.97,41.13,0,-1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1442,"locker",6.65,38.6,0,1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1443,"locker",7.55,38.6,0,1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1444,"locker",8.45,38.6,0,1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1445,"locker",9.35,38.6,0,1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1446,"locker",6.65,38,0,-1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1447,"locker",7.55,38,0,-1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1448,"locker",8.45,38,0,-1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1449,"locker",9.35,38,0,-1,0.886,0.59,1.9,0,"물품 보관함 0.9×0.5"],[1888,"supply",8.6,70.23,-1,0,0.89,0.45,2.1,"janitor","랙 — 미화 용품"],[1889,"supply",8.6,69.326,-1,0,0.89,0.45,2.1,"janitor","랙 — 미화 용품"],[1890,"supply",8.6,68.422,-1,0,0.89,0.45,2.1,"janitor","랙 — 미화 용품"],[1891,"supply",8.6,67.518,-1,0,0.89,0.45,2.1,"janitor","랙 — 미화 용품"],[1892,"clean",8.6,66.614,0,1,0.45,0.89,2.1,1,"랙 — 미화 용품"],[1893,"clean",6.55,66.36,0,1,0.91,0.56,1.2,0,"청소 대차 0.91×0.56"],[1894,"supply",71.4,70.23,1,0,0.89,0.45,2.1,"fire","랙 — 소방 장비"],[1895,"supply",71.4,69.326,1,0,0.89,0.45,2.1,"fire","랙 — 소방 장비"],[1896,"supply",71.4,68.422,1,0,0.89,0.45,2.1,"fire","랙 — 소방 장비"],[1897,"supply",71.4,67.518,1,0,0.89,0.45,2.1,"fire","랙 — 소방 장비"],[1898,"keybox",71.4,66.614,1,0,0.89,0.45,2.1,0,"랙 — 소방 장비"],[1946,"supply",36.98,-9.81,0,-1,0.88,0.43,2.1,"catering","랙 — 보드레"],[1950,"supply",40.97,-9.81,0,-1,0.88,0.43,2.1,"catering","랙 — 크레몰"],[1955,"probe",50.48,95.94,1,0,1.78,0.6,2.1,2,0],[1969,"probe",52.84,94.35,-1,0,1.78,0.6,2.1,2,0],[2021,"probe",64.42,87.174,-1,0,1.78,0.6,2.1,2,0],[2017,"probe",64.42,94.35,-1,0,1.78,0.6,2.1,1,0],[2056,"probe",70.83,87.174,1,0,1.78,0.6,2.1,1,0],[2087,"probe",83.34,96.585,0,-1,2.68,1.1,2.1,0,0],[2105,"probe",86.514,91.64,0,-1,2.68,1.1,2.1,0,0],[2159,"probe",102.27,51.84,-1,0,1.78,0.6,2.1,0,0],[2173,"probe",102.89,48.252,1,0,1.78,0.6,2.1,0,0],[2195,"probe",106.01,51.84,1,0,1.78,0.6,2.1,0,0],[2232,"probe",109.13,29.444,1,0,1.78,0.6,2.1,0,0],[2263,"wheelrack",102.23,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2264,"wheelrack",103.04,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2265,"wheelrack",103.85,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2266,"wheelrack",104.66,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2267,"wheelrack",105.47,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2268,"wheelrack",106.28,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2269,"wheelrack",109.95,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2270,"wheelrack",110.76,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2271,"wheelrack",111.57,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2272,"wheelrack",112.38,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2273,"wheelrack",113.19,5.12,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2274,"wheelrack",102.23,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2275,"wheelrack",103.04,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2276,"wheelrack",103.85,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2277,"wheelrack",104.66,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2278,"wheelrack",105.47,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2279,"wheelrack",106.28,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2280,"wheelrack",109.95,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2281,"wheelrack",110.76,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2282,"wheelrack",111.57,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2283,"wheelrack",112.38,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2284,"wheelrack",113.19,2.81,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2285,"wheelrack",102.23,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2286,"wheelrack",103.04,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2287,"wheelrack",103.85,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2288,"wheelrack",104.66,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2289,"wheelrack",105.47,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2290,"wheelrack",106.28,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2291,"wheelrack",109.95,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2292,"wheelrack",110.76,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2293,"wheelrack",111.57,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2294,"wheelrack",112.38,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2295,"wheelrack",113.19,2.09,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2296,"wheelrack",102.23,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2297,"wheelrack",103.04,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2298,"wheelrack",103.85,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2299,"wheelrack",104.66,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2300,"wheelrack",105.47,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2301,"wheelrack",106.28,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2302,"wheelrack",109.95,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2303,"wheelrack",110.76,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2304,"wheelrack",111.57,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2305,"wheelrack",112.38,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2306,"wheelrack",113.19,-1.54,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2307,"wheelrack",102.23,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2308,"wheelrack",103.04,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2309,"wheelrack",103.85,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2310,"wheelrack",104.66,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2311,"wheelrack",105.47,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2312,"wheelrack",106.28,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2313,"wheelrack",109.95,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2314,"wheelrack",110.76,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2315,"wheelrack",111.57,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2316,"wheelrack",112.38,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2317,"wheelrack",113.19,-2.26,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2318,"wheelrack",103.32,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2319,"wheelrack",104.13,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2320,"wheelrack",104.94,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2321,"wheelrack",105.75,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2322,"wheelrack",106.56,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2323,"wheelrack",109.95,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2324,"wheelrack",110.76,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2325,"wheelrack",111.57,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2326,"wheelrack",112.38,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2327,"wheelrack",113.19,-4.62,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2328,"wheelrack",103.32,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2329,"wheelrack",104.13,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2330,"wheelrack",104.94,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2331,"wheelrack",105.75,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2332,"wheelrack",106.56,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2333,"wheelrack",109.95,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2334,"wheelrack",110.76,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2335,"wheelrack",111.57,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2336,"wheelrack",112.38,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2337,"wheelrack",113.19,-5.34,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2338,"wheelrack",103.32,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2339,"wheelrack",104.13,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2340,"wheelrack",104.94,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2341,"wheelrack",105.75,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2342,"wheelrack",106.56,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2343,"wheelrack",109.95,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2344,"wheelrack",110.76,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2345,"wheelrack",111.57,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2346,"wheelrack",112.38,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2347,"wheelrack",113.19,-7.7,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2348,"wheelrack",103.32,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2349,"wheelrack",104.13,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2350,"wheelrack",104.94,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2351,"wheelrack",105.75,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2352,"wheelrack",106.56,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2353,"wheelrack",109.95,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2354,"wheelrack",110.76,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2355,"wheelrack",111.57,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2356,"wheelrack",112.38,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2357,"wheelrack",113.19,-8.42,0,-1,0.78,0.69,1.5,0,"출고 롤테이너"],[2358,"wheelrack",103.32,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2359,"wheelrack",104.13,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2360,"wheelrack",104.94,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2361,"wheelrack",105.75,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2362,"wheelrack",106.56,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2363,"wheelrack",109.95,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2364,"wheelrack",110.76,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2365,"wheelrack",111.57,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2366,"wheelrack",112.38,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2367,"wheelrack",113.19,-11.22,0,1,0.78,0.69,1.5,0,"출고 롤테이너"],[2444,"changing",24.93,-1.55,1,0,1.05,0.53,0.9,3,"접이식 교환대 0.53×1.05"],[2453,"changing",55.07,-1.55,-1,0,1.05,0.53,0.9,3,"접이식 교환대 0.53×1.05"],[2488,"washer",114.174,61.9,-1,0,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2489,"washer",114.174,61.14,-1,0,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2490,"washer",114.174,60.38,-1,0,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2491,"washer",114.174,59.62,-1,0,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2492,"washer",114.174,58.86,-1,0,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2493,"washer",114.174,58.1,-1,0,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2525,"washer",101.3195,13.444,0,-1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2526,"washer",102.0815,13.444,0,-1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2527,"washer",102.8435,13.444,0,-1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2528,"washer",103.6055,13.444,0,-1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2529,"washer",104.3675,13.444,0,-1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2530,"washer",105.1295,13.444,0,-1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2531,"washer",105.8915,13.444,0,-1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2532,"washer",106.6535,13.444,0,-1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2533,"washer",107.4155,13.444,0,-1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2534,"washer",108.178,13.444,0,-1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2535,"washer",108.94,13.444,0,-1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2536,"washer",109.702,13.444,0,-1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2537,"washer",110.464,13.444,0,-1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2538,"washer",111.226,13.444,0,-1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2539,"washer",111.988,13.444,0,-1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2540,"washer",112.75,13.444,0,-1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2541,"washer",113.512,13.444,0,-1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2542,"washer",101.3195,6.556,0,1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2543,"washer",102.0815,6.556,0,1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2544,"washer",102.8435,6.556,0,1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2545,"washer",103.6055,6.556,0,1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2546,"washer",104.3675,6.556,0,1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2547,"washer",105.1295,6.556,0,1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2548,"washer",105.8915,6.556,0,1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2549,"washer",106.6535,6.556,0,1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2550,"washer",107.4155,6.556,0,1,0.725,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2551,"washer",108.178,6.556,0,1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2552,"washer",108.94,6.556,0,1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2553,"washer",109.702,6.556,0,1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2554,"washer",110.464,6.556,0,1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2555,"washer",111.226,6.556,0,1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2556,"washer",111.988,6.556,0,1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2557,"washer",112.75,6.556,0,1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2558,"washer",113.512,6.556,0,1,0.724,0.72,1.6,0,"세탁·건조기 0.72×0.72"],[2742,"sink",4.87,61.42,0,-1,1.2,0.72,0.95,0,"싱크 1.2×0.7"],[2743,"sink",5.995,61.42,0,-1,1,0.72,0.95,0,"싱크 1.0×0.7"],[2744,"water",6.99,61.42,0,-1,0.94,0.72,0.95,1,"제빙기 0.9×0.7"],[395,"addPOS",71.85,37,-1,0,2,0.7,0.95,1,0],[4,"addPOS",22.95,37.75,-1,0,2,0.7,0.95,0,0],[7,"addPOS",25,37.75,-1,0,2,0.7,0.95,0,0],[10,"addPOS",27.05,37.75,-1,0,2,0.7,0.95,0,0],[13,"addPOS",29.1,37.75,-1,0,2,0.7,0.95,0,0],[16,"addPOS",31.15,37.914,-1,0,2,0.7,0.95,0,0],[19,"addPOS",33.2,37.914,-1,0,2,0.7,0.95,0,0],[22,"addPOS",35.25,37.914,-1,0,2,0.7,0.95,0,0],[25,"addPOS",37.3,37.914,-1,0,2,0.7,0.95,0,0],[28,"addPOS",39.35,37.914,-1,0,2,0.7,0.95,0,0],[31,"addPOS",41.4,37.914,-1,0,2,0.7,0.95,0,0],[34,"addPOS",43.45,37.914,-1,0,2,0.7,0.95,0,0],[37,"addPOS",45.5,37.914,-1,0,2,0.7,0.95,0,0],[40,"addPOS",47.55,37.914,-1,0,2,0.7,0.95,0,0],[43,"addPOS",49.6,37.75,-1,0,2,0.7,0.95,0,0],[46,"addPOS",51.65,37.75,-1,0,2,0.7,0.95,0,0],[49,"addPOS",53.7,37.75,-1,0,2,0.7,0.95,0,0],[52,"addPOS",55.95,37.75,-1,0,2,0.7,0.95,0,0],[290,"addPOS",65.85,2.4,-1,0,2,0.7,0.95,0,0],[402,"addPOS",35.75,67.685,-1,0,1.8,0.7,0.95,0,0],[434,"addPOS",44.25,67.685,1,0,1.8,0.7,0.95,0,0],[393,"soap",75.3,35.45,0,-1,0.8,0.5,0.8,0,0],[2388,"soap",82.42,-0.876,0,1,1.86,0.56,0.8,0,0],[2399,"soap",93.71,-2.53,0,1,2.27,0.56,0.8,0,0],[2404,"soap",-4.954,93.43,1,0,1.54,0.56,0.8,0,0],[2409,"soap",-1.29,92.604,1,0,1.64,0.56,0.8,0,0],[2413,"soap",9.458,66.58,1,0,1.51,0.56,0.8,0,0],[2428,"soap",70.542,66.58,-1,0,1.51,0.56,0.8,0,0],[2443,"soap",27.295,-2.16,-1,0,0.91,0.56,0.8,0,0],[2447,"soap",27.295,-6.89,-1,0,0.91,0.56,0.8,0,0],[2452,"soap",52.705,-2.16,1,0,0.91,0.56,0.8,0,0],[2456,"soap",52.705,-6.89,1,0,0.91,0.56,0.8,0,0],[2481,"soap",104.0895,60.29,0,1,2.413,0.56,0.8,0,0],[2482,"soap",104.0895,59.71,0,-1,2.413,0.56,0.8,0,0],[2483,"soap",106.5295,60.29,0,1,2.413,0.56,0.8,0,0],[2484,"soap",106.5295,59.71,0,-1,2.413,0.56,0.8,0,0],[2485,"soap",108.9705,60.29,0,1,2.413,0.56,0.8,0,0],[2486,"soap",108.9705,59.71,0,-1,2.413,0.56,0.8,0,0],[2518,"soap",104.0895,19.29,0,1,2.413,0.56,0.8,0,0],[2519,"soap",104.0895,18.71,0,-1,2.413,0.56,0.8,0,0],[2520,"soap",106.5295,19.29,0,1,2.413,0.56,0.8,0,0],[2521,"soap",106.5295,18.71,0,-1,2.413,0.56,0.8,0,0],[2522,"soap",108.9705,19.29,0,1,2.413,0.56,0.8,0,0],[2523,"soap",108.9705,18.71,0,-1,2.413,0.56,0.8,0,0],[2559,"soap",103.4105,10.29,0,1,2.413,0.56,0.8,0,0],[2560,"soap",103.4105,9.71,0,-1,2.413,0.56,0.8,0,0],[2561,"soap",105.8395,10.29,0,1,2.413,0.56,0.8,0,0],[2562,"soap",105.8395,9.71,0,-1,2.413,0.56,0.8,0,0],[2563,"soap",108.2695,10.29,0,1,2.413,0.56,0.8,0,0],[2564,"soap",108.2695,9.71,0,-1,2.413,0.56,0.8,0,0],[2565,"soap",110.6995,10.29,0,1,2.413,0.56,0.8,0,0],[2566,"soap",110.6995,9.71,0,-1,2.413,0.56,0.8,0,0],[3229,"soap",14.742,66.2025,-1,0,0.755,0.56,0.8,0,0],[3230,"soap",14.742,66.9575,-1,0,0.755,0.56,0.6,0,0],[3233,"soap",65.258,66.2025,1,0,0.755,0.56,0.8,0,0],[3234,"soap",65.258,66.9575,1,0,0.755,0.56,0.6,0,0]],"1":[[381,"addPOS",23.88,2.45,0.0,1.0,1.04,0.6,0.95,1,0],[408,"addPOS",34.69,60.44,0.0,-1.0,3.38,0.74,0.86,1,0],[383,"buggy",23.95,-1.585,-1.0,0.0,0.55,0.9,1.0,0,"빌려 주는 유모차 0.55×0.9"],[384,"buggy",23.95,-1.005,-1.0,0.0,0.55,0.9,1.0,0,"빌려 주는 유모차 0.55×0.9"],[385,"buggy",23.95,-0.425,-1.0,0.0,0.55,0.9,1.0,0,"빌려 주는 유모차 0.55×0.9"],[386,"buggy",23.95,0.055,-1.0,0.0,0.35,0.9,0.95,1,"빌려 주는 휠체어(접음) 0.35×0.9"],[387,"buggy",23.95,0.435,-1.0,0.0,0.35,0.9,0.95,1,"빌려 주는 휠체어(접음) 0.35×0.9"],[388,"recline",20.165,0.11,1.0,0.0,0.82,0.57,0.8,0,"수유 소파 0.8×0.58"],[389,"recline",20.2,-1.06,1.0,0.0,0.84,0.64,0.97,0,"수유 의자 0.84×0.6"],[391,"changing",21.65,-1.36,0.0,1.0,1.3,0.6,0.9,1,"기저귀 가는 대 1.3×0.6"],[395,"info",40.0,2.6135,0.0,-1.0,2.394,2.155,1.0,0,0],[410,"sample",39.6,60.0,0.0,1.0,1.0,1.0,0.77,1,0],[414,"sample",44.2,60.0,0.0,1.0,1.0,1.0,0.77,0,0],[419,"guard",8.415,68.545,-1.0,0.0,2.15,0.79,0.84,1,"방재·보안 모니터 책상 2.1×0.8"],[421,"keybox",8.47,70.77,-1.0,0.0,0.94,0.66,2.0,0,"보관장 0.9×0.6"],[422,"utility",5.8,65.975,0.0,1.0,1.2,0.45,2.0,0,"청소 도구장 1.2×0.45"],[423,"sink",6.8,66.0,0.0,1.0,0.6,0.5,0.85,0,"걸레 빠는 싱크 0.6×0.5"],[424,"supply",71.395,67.81,1.0,0.0,1.22,0.55,2.0,"suit","창고 랙 1.2×0.55"],[427,"trolley",73.6,66.35,0.0,1.0,1.2,0.7,0,0,"손수레 자리 0.7×1.2"],[614,"speaker",25.0135,17.9,1.0,0.0,1.04,0.367,1.0,0,"저음 스피커"],[615,"speaker",25.0135,31.5,1.0,0.0,1.04,0.367,1.0,0,"저음 스피커"],[616,"speaker",24.9835,47.08,1.0,0.0,1.04,0.507,1.0,0,"저음 스피커"],[617,"speaker",24.9835,52.52,1.0,0.0,1.04,0.507,1.0,0,"저음 스피커"],[618,"glasses",20.325,26.7,1.0,0.0,1.7,0.32,1.1,0,"안경 돌려주는 대 0.45×1.7"],[619,"glasses",20.325,47.5,1.0,0.0,1.7,0.32,1.1,0,"안경 돌려주는 대 0.45×1.7"],[638,"ticket",45.893793,4.747468,-0.152598,0.988288,0.650577,0.350316,1.7,0,"무인 매표·주문 기계 0.65×0.35"],[639,"ticket",47.042901,4.945481,-0.185104,0.982719,0.650355,0.350715,1.7,0,"무인 매표·주문 기계 0.65×0.35"],[640,"ticket",48.191554,5.184262,-0.219291,0.97566,0.650055,0.350561,1.7,0,"무인 매표·주문 기계 0.65×0.35"],[641,"ticket",49.339832,5.466956,-0.255596,0.966784,0.650536,0.349805,1.7,0,"무인 매표·주문 기계 0.65×0.35"],[642,"ticket",50.487919,5.798263,-0.294788,0.955563,0.65004,0.350477,1.7,0,"무인 매표·주문 기계 0.65×0.35"],[643,"ticket",51.636447,6.184481,-0.337299,0.941398,0.6494,0.350539,1.7,0,"무인 매표·주문 기계 0.65×0.35"],[646,"candy",55.36,27.35,-1.0,0.0,5.9,0.68,1.0,0,"매점 주문대 5.9×0.7"],[647,"snack",57.4,26.75,-1.0,0.0,5.76,0.8,1.0,0,"팝콘·음료 만드는 대 5.8×0.8"],[648,"supply",59.61,25.8,-1.0,0.0,1.6,0.46,2.1,"catering","재고 선반 1.6×0.46"],[649,"supply",59.61,27.45,-1.0,0.0,1.6,0.46,2.1,"catering","재고 선반 1.6×0.46"],[650,"supply",59.61,29.1,-1.0,0.0,1.6,0.46,2.1,"catering","재고 선반 1.6×0.46"],[651,"supply",56.57,33.6585,0.0,-1.0,5.64,0.455,2.1,"catering","재고 선반 5.6×0.46"],[652,"supply",56.57,30.8325,0.0,1.0,5.64,0.455,2.1,"catering","재고 선반 5.6×0.46"],[653,"office",52.13,34.54,0.0,1.0,1.94,0.694,0.74,0,"사무 책상 1.9×0.7"],[654,"office",54.58,34.54,0.0,1.0,1.94,0.694,0.74,0,"사무 책상 1.9×0.7"],[655,"office",57.03,34.54,0.0,1.0,1.94,0.694,0.74,0,"사무 책상 1.9×0.7"],[663,"clean",23.55,40.851,0.0,-1.0,1.47,1.1,1.2,0,"청소차·카트 자리 1.5×1.1"],[664,"clean",25.33,40.851,0.0,-1.0,1.47,1.1,1.2,1,"청소차·카트 자리 1.5×1.1"],[665,"trolley",27.11,40.851,0.0,-1.0,1.47,1.1,1.2,2,"청소차·카트 자리 1.5×1.1"],[666,"supply",30.32,41.2195,0.0,-1.0,4.752,0.455,2.1,"janitor","비품 선반 깊이 0.46"],[668,"supply",40.56,41.2195,0.0,-1.0,5.112,0.455,2.1,"suit","비품 선반 깊이 0.46"],[670,"supply",39.59,38.8695,0.0,1.0,5.94,0.455,2.1,"medical","비품 선반 깊이 0.46"],[821,"changing",27.65,-1.319,1.0,0.0,0.75,0.08,0.8,4,"접이 기저귀대(벽)"],[828,"changing",52.35,-1.319,1.0,0.0,0.75,0.08,0.8,4,"접이 기저귀대(벽)"],[835,"changing",43.7,39.485,1.0,0.0,0.75,0.08,0.8,4,"접이 기저귀대(벽)"],[836,"supply",20.475,54.3,1.0,0.0,1.4,0.45,2.1,"fire","안전용품 선반 1.4×0.45"],[837,"supply",20.475,55.8,1.0,0.0,1.4,0.45,2.1,"fire","안전용품 선반 1.4×0.45"],[838,"supply",20.475,57.3,1.0,0.0,1.4,0.45,2.1,"fire","안전용품 선반 1.4×0.45"],[839,"supply",20.475,58.8,1.0,0.0,1.4,0.45,2.1,"fire","안전용품 선반 1.4×0.45"],[840,"supply",20.475,60.3,1.0,0.0,1.4,0.45,2.1,"fire","안전용품 선반 1.4×0.45"],[50,"addPOS",9.74,34.075,1.0,0.0,1.29,0.7,0.95,0,0],[71,"addPOS",70.26,34.075,-1.0,0.0,1.29,0.7,0.95,0,0],[92,"addPOS",14.65,15.445,1.0,0.0,1.29,0.7,0.95,0,0],[159,"addPOS",65.35,15.445,-1.0,0.0,1.29,0.7,0.95,0,0],[226,"addPOS",18.93,4.25,-0.0,1.0,0.79,0.7,0.95,0,0],[254,"addPOS",61.07,4.25,0.0,1.0,0.79,0.7,0.95,0,0],[282,"addPOS",59.265922,4.086934,-0.642768,0.766061,1.290366,0.700631,0.95,0,0],[295,"addPOS",30.14,59.83,-0.0,1.0,1.29,0.7,0.95,0,0],[307,"addPOS",49.86,59.83,0.0,1.0,1.29,0.7,0.95,0,0],[318,"addPOS",11.3,59.65,1.0,0.0,1.8,0.7,0.95,0,0],[325,"addPOS",68.7,59.65,-1.0,0.0,1.8,0.7,0.95,0,0],[390,"soap",20.13,1.525,1.0,0.0,0.75,0.46,0.85,0,0],[736,"soap",56.58,50.5,0.0,1.0,2.96,0.52,0.8,0,0],[737,"soap",58.43,50.5,0.0,1.0,0.74,0.52,0.6,0,0],[754,"soap",51.8,50.5,0.0,1.0,2.4,0.52,0.8,0,0],[755,"soap",53.4,50.5,0.0,1.0,0.8,0.52,0.6,0,0],[762,"soap",56.637,14.73,1.0,0.0,1.54,0.314,0.8,0,0],[763,"soap",56.637,15.885,1.0,0.0,0.77,0.314,0.6,0,0],[769,"soap",56.637,20.395,1.0,0.0,1.01,0.314,0.8,0,0],[770,"soap",56.637,21.405,1.0,0.0,1.01,0.314,0.6,0,0],[781,"soap",9.8665,67.449,0.0,1.0,1.533,0.314,0.8,0,0],[782,"soap",11.0165,67.449,0.0,1.0,0.767,0.314,0.6,0,0],[791,"soap",12.925,67.449,0.0,1.0,0.85,0.314,0.8,0,0],[792,"soap",13.775,67.449,0.0,1.0,0.85,0.314,0.6,0,0],[803,"soap",69.3665,67.449,0.0,1.0,1.533,0.314,0.8,0,0],[804,"soap",70.5165,67.449,0.0,1.0,0.767,0.314,0.6,0,0],[813,"soap",66.225,67.449,0.0,1.0,0.85,0.314,0.8,0,0],[814,"soap",67.075,67.449,0.0,1.0,0.85,0.314,0.6,0,0],[818,"soap",27.32,-3.13,0.0,1.0,0.54,0.44,0.8,0,0],[825,"soap",52.68,-3.13,0.0,1.0,0.54,0.44,0.8,0,0],[832,"soap",44.03,41.32,0.0,-1.0,0.54,0.44,0.8,0,0]],"2":[[0,"fitKit",74.744,39.8931,-1.0,3.7e-06,1.9,2.0,2.4,0,0],[2,"fitKit",30.359,70.3398,1.0,3.7e-06,1.9,2.0,2.4,0,0],[3,"fitKit",30.359,68.5398,1.0,3.7e-06,1.7,2.0,2.4,0,0],[5,"fitKit",9.5319,33.359,-7.3e-06,1.0,1.9,2.0,2.4,0,0],[7,"fitKit",32.609,-5.7322,1.0,3.7e-06,1.9,2.0,2.4,0,0],[8,"fitKit",32.609,-7.5322,1.0,3.7e-06,1.7,2.0,2.4,0,0],[10,"fitKit",25.6702,-7.6188,0.4120408,0.9111654,1.9,2.0,2.4,0,0],[27,"tillKit",63.7042,0.3214,-0.6724396,-0.740152,2.4,0.7,0.95,0,0],[34,"tillKit",68.9267,6.2646,-0.8533578,0.5213257,2.4,0.7,0.95,0,0],[41,"tillKit",74.1789,44.171,0.0,-1.0,2.4,0.7,0.95,0,0],[48,"tillKit",70.52,51.36,-1.0,3.7e-06,1.4,0.6,0.95,0,0],[52,"tillKit",31.129,75.0723,1.0,3.7e-06,2.4,0.7,0.95,0,0],[59,"tillKit",9.829,51.3753,1.0,3.7e-06,2.4,0.7,0.95,0,0],[66,"tillKit",5.7847,44.171,0.0,-1.0,2.4,0.7,0.95,0,0],[73,"tillKit",13.8488,2.9578,-0.6625309,0.7490346,2.4,0.7,0.95,0,0],[80,"tillKit",40.19,-9.9298,-0.0069926,0.9999756,2.4,0.7,0.95,0,0],[87,"tillKit",16.3459,0.2829,0.6625364,-0.7490297,2.4,0.7,0.95,0,0],[604,"soap",27.4,-2.95,-1.0,3.7e-06,0.6,0.5,0.8,0,0],[611,"soap",52.6,-2.95,1.0,3.7e-06,0.6,0.5,0.8,0,0],[506,"deskTools",13.75,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[517,"deskTools",66.25,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[128,"vip",71.716,55.7127,-1.0,3.7e-06,0.8,0.45,0.9,4,0],[527,"pantry",8.68,70.97,-1.0,3.7e-06,0.8,0.5,1.2,0,"pantry"],[534,"pantry",71.32,70.97,1.0,3.7e-06,0.8,0.5,1.2,0,"pantry"],[116,"vip",68.78,54.6,1.0,3.7e-06,1.6,0.85,0.74,1,0],[120,"vip",68.78,57.35,1.0,3.7e-06,1.6,0.85,0.74,2,0],[125,"vip",69.3633,59.316,0.0,-1.0,2.4,0.45,2.0,3,0],[153,"vip",71.3252,7.3425,-0.8806785,0.4737144,1.2,0.5,2.0,3,0],[154,"vip",7.8582,8.9828,0.9049204,0.4255809,1.2,0.5,2.0,3,0]],"3":[[0,"fitKit",57.6189,-5.8843,-0.5266821,0.8500624,1.9,2.0,2.4,0,0],[1,"fitKit",59.1491,-4.9363,-0.5266821,0.8500624,1.7,2.0,2.4,0,0],[3,"fitKit",74.744,38.003,-1.0,3.7e-06,1.9,2.0,2.4,0,0],[4,"fitKit",74.744,39.803,-1.0,3.7e-06,1.7,2.0,2.4,0,0],[6,"fitKit",30.359,70.3398,1.0,3.7e-06,1.9,2.0,2.4,0,0],[7,"fitKit",30.359,68.5398,1.0,3.7e-06,1.7,2.0,2.4,0,0],[9,"fitKit",9.059,55.995,1.0,3.7e-06,1.9,2.0,2.4,0,0],[10,"fitKit",9.059,54.195,1.0,3.7e-06,1.7,2.0,2.4,0,0],[12,"fitKit",8.3449,9.8031,0.9027812,0.4301001,1.9,2.0,2.4,0,0],[13,"fitKit",9.1191,8.1781,0.9027812,0.4301001,1.7,2.0,2.4,0,0],[15,"fitKit",32.609,-5.7322,1.0,3.7e-06,1.9,2.0,2.4,0,0],[16,"fitKit",32.609,-7.5322,1.0,3.7e-06,1.7,2.0,2.4,0,0],[18,"fitKit",25.6702,-7.6188,0.4120408,0.9111654,1.9,2.0,2.4,0,0],[35,"tillKit",63.8375,0.2003,-0.6724396,-0.740152,2.0,0.7,0.95,0,0],[42,"tillKit",68.9345,6.2614,-0.8529927,0.5219229,2.0,0.7,0.95,0,0],[49,"tillKit",74.359,44.171,0.0,-1.0,2.0,0.7,0.95,0,0],[56,"tillKit",70.171,51.135,-1.0,3.7e-06,2.0,0.7,0.95,0,0],[63,"tillKit",31.129,75.3124,1.0,3.7e-06,2.0,0.7,0.95,0,0],[70,"tillKit",9.529,50.8948,1.0,3.7e-06,2.0,0.7,0.95,0,0],[75,"tillKit",5.6047,44.171,0.0,-1.0,2.0,0.7,0.95,0,0],[82,"tillKit",13.7139,2.8385,-0.6625309,0.7490346,2.0,0.7,0.95,0,0],[89,"tillKit",40.1901,-9.9374,-0.0069926,0.9999756,2.0,0.7,0.95,0,0],[96,"tillKit",19.4109,-2.9798,0.6074867,0.7943299,2.0,0.7,0.95,0,0],[570,"soap",27.4,-2.95,-1.0,3.7e-06,0.6,0.5,0.8,0,0],[577,"soap",52.6,-2.95,1.0,3.7e-06,0.6,0.5,0.8,0,0],[472,"deskTools",13.75,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[483,"deskTools",66.25,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[493,"pantry",8.68,70.97,-1.0,3.7e-06,0.8,0.5,1.2,0,"pantry"],[500,"pantry",71.32,70.97,1.0,3.7e-06,0.8,0.5,1.2,0,"pantry"]],"4":[[0,"fitKit",73.4991,14.7347,-0.9631001,0.2691436,1.7,1.9,2.3,0,0],[2,"fitKit",30.309,67.0607,1.0,3.7e-06,1.7,1.9,2.3,0,0],[4,"fitKit",7.155,12.5877,0.9449994,0.3270722,1.7,1.9,2.3,0,0],[6,"fitKit",73.4166,13.209,-0.9505471,0.3105805,1.2,1.2,2.3,0,0],[7,"fitKit",73.0127,12.027,-0.9427868,0.3333963,1.2,1.2,2.3,0,0],[8,"fitKit",72.5644,10.8478,-0.9273594,0.3741719,1.2,1.2,2.3,0,0],[9,"fitKit",70.95,40.91,0.0,-1.0,1.2,1.2,2.3,0,0],[10,"fitKit",71.2,58.9,0.0,-1.0,1.2,1.2,2.3,0,0],[11,"fitKit",33.0856,76.9044,0.0609622,-0.9981401,1.2,1.2,2.3,0,0],[12,"fitKit",29.959,68.5113,1.0,3.7e-06,1.2,1.2,2.3,0,0],[13,"fitKit",29.959,69.7118,1.0,3.7e-06,1.2,1.2,2.3,0,0],[14,"fitKit",29.959,70.9123,1.0,3.7e-06,1.2,1.2,2.3,0,0],[15,"fitKit",8.68,54.32,1.0,3.7e-06,1.2,1.2,2.3,0,0],[16,"fitKit",8.68,55.62,1.0,3.7e-06,1.2,1.2,2.3,0,0],[17,"fitKit",9.88,32.98,-7.3e-06,1.0,1.2,1.2,2.3,0,0],[18,"fitKit",8.9344,7.6066,0.8808206,0.4734502,1.2,1.2,2.3,0,0],[19,"fitKit",8.3702,8.7261,0.9049204,0.4255809,1.2,1.2,2.3,0,0],[20,"fitKit",7.8419,9.8881,0.9162803,0.4005378,1.2,1.2,2.3,0,0],[21,"fitKit",33.7628,-10.5639,0.178432,0.9839522,1.2,1.2,2.3,0,0],[22,"fitKit",32.521,-10.3157,0.2167584,0.9762253,1.2,1.2,2.3,0,0],[23,"fitKit",27.02,-7.87,-1.0,3.7e-06,1.2,1.2,2.3,0,0],[24,"fitKit",27.02,-6.53,-1.0,3.7e-06,1.2,1.2,2.3,0,0],[60,"tillKit",63.879,0.5139,-0.6724396,-0.740152,2.4,0.7,0.95,0,0],[66,"tillKit",66.0132,2.8148,0.6725822,0.7400224,2.4,0.7,0.95,0,0],[72,"tillKit",63.3044,5.2766,0.6725822,0.7400224,2.4,0.7,0.95,0,0],[78,"tillKit",74.234,38.0329,-1.0,3.7e-06,2.4,0.7,0.95,0,0],[84,"tillKit",70.431,50.5944,-1.0,3.7e-06,2.4,0.7,0.95,0,0],[90,"tillKit",38.9229,76.2174,0.0075999,-0.9999711,2.4,0.7,0.95,0,0],[96,"tillKit",9.569,50.5944,1.0,3.7e-06,2.4,0.7,0.95,0,0],[102,"tillKit",5.766,38.4166,1.0,3.7e-06,2.4,0.7,0.95,0,0],[108,"tillKit",13.6164,2.4051,-0.6625309,0.7490346,2.4,0.7,0.95,0,0],[114,"tillKit",40.1918,-10.1898,-0.0069926,0.9999756,2.4,0.7,0.95,0,0],[120,"tillKit",19.3475,-3.2444,0.6025502,0.798081,2.4,0.7,0.95,0,0],[565,"soap",27.4,-2.95,-1.0,3.7e-06,0.6,0.5,0.8,0,0],[572,"soap",52.6,-2.95,1.0,3.7e-06,0.6,0.5,0.8,0,0],[467,"deskTools",13.75,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[478,"deskTools",66.25,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[488,"pantry",8.68,70.97,-1.0,3.7e-06,0.8,0.5,1.2,0,"pantry"],[495,"pantry",71.32,70.97,1.0,3.7e-06,0.8,0.5,1.2,0,"pantry"],[130,"sewing",10.12,57.95,0.0,-1.0,1.8,0.8,0.9,0,"work2"],[135,"makeup",58.21,-2.35,-7.3e-06,1.0,1.4,0.65,0.9,0,0],[126,"tillKit",50.291,75.9397,-1.0,3.7e-06,0.9,0.7,0.95,1,0],[127,"tillKit",50.291,74.3397,-1.0,3.7e-06,0.9,0.7,0.95,1,0],[131,"tillKit",17.8394,4.5917,-0.6625309,0.7490346,0.9,0.7,0.95,1,0],[132,"tillKit",16.7533,3.631,-0.6625309,0.7490346,0.9,0.7,0.95,1,0],[128,"basket",50.291,73.2897,-1.0,3.7e-06,0.9,0.7,0.9,0,"pack"],[133,"basket",15.9668,2.9354,-0.6625309,0.7490346,0.9,0.7,0.9,0,"pack"],[8100,"terrace",35.77,47.42,1,0,1.16,0.74,1.02,4,0]],"5":[[0,"fitKit",73.4991,14.7347,-0.9631001,0.2691436,1.7,1.9,2.3,0,0],[2,"fitKit",30.309,67.0607,1.0,3.7e-06,1.7,1.9,2.3,0,0],[4,"fitKit",17.787,5.348,-0.6625309,0.7490346,1.7,1.9,2.3,0,0],[6,"fitKit",65.55,0.15,-0.6742879,-0.7384686,1.2,1.2,2.3,0,0],[7,"fitKit",64.65,0.97,-0.6742879,-0.7384686,1.2,1.2,2.3,0,0],[8,"fitKit",73.4166,13.209,-0.9505471,0.3105805,1.2,1.2,2.3,0,0],[9,"fitKit",73.0127,12.027,-0.9427868,0.3333963,1.2,1.2,2.3,0,0],[10,"fitKit",72.5644,10.8478,-0.9273594,0.3741719,1.2,1.2,2.3,0,0],[11,"fitKit",70.95,40.91,0.0,-1.0,1.2,1.2,2.3,0,0],[12,"fitKit",71.2,58.9,0.0,-1.0,1.2,1.2,2.3,0,0],[13,"fitKit",33.0856,76.9044,0.0609622,-0.9981401,1.2,1.2,2.3,0,0],[14,"fitKit",29.959,68.5113,1.0,3.7e-06,1.2,1.2,2.3,0,0],[15,"fitKit",29.959,69.7118,1.0,3.7e-06,1.2,1.2,2.3,0,0],[16,"fitKit",8.68,54.32,1.0,3.7e-06,1.2,1.2,2.3,0,0],[17,"fitKit",9.88,32.98,-7.3e-06,1.0,1.2,1.2,2.3,0,0],[18,"fitKit",8.9344,7.6066,0.8808206,0.4734502,1.2,1.2,2.3,0,0],[19,"fitKit",8.3702,8.7261,0.9049204,0.4255809,1.2,1.2,2.3,0,0],[20,"fitKit",7.8419,9.8881,0.9162803,0.4005378,1.2,1.2,2.3,0,0],[21,"fitKit",33.7628,-10.5639,0.178432,0.9839522,1.2,1.2,2.3,0,0],[22,"fitKit",32.521,-10.3157,0.2167584,0.9762253,1.2,1.2,2.3,0,0],[23,"fitKit",27.02,-7.87,-1.0,3.7e-06,1.2,1.2,2.3,0,0],[24,"fitKit",27.02,-6.53,-1.0,3.7e-06,1.2,1.2,2.3,0,0],[95,"tillKit",61.4789,2.6943,-0.6724396,-0.740152,2.4,0.7,0.95,0,0],[101,"tillKit",66.0132,2.8148,0.6725822,0.7400224,2.4,0.7,0.95,0,0],[107,"tillKit",74.234,38.0329,-1.0,3.7e-06,2.4,0.7,0.95,0,0],[113,"tillKit",67.6799,58.031,0.0,-1.0,2.4,0.7,0.95,0,0],[119,"tillKit",30.869,73.2323,1.0,3.7e-06,2.4,0.7,0.95,0,0],[125,"tillKit",49.131,75.095,-1.0,3.7e-06,2.4,0.7,0.95,0,0],[131,"tillKit",40.9423,76.2174,-0.0067999,-0.9999769,2.4,0.7,0.95,0,0],[137,"tillKit",9.569,50.5944,1.0,3.7e-06,2.4,0.7,0.95,0,0],[143,"tillKit",5.766,37.3964,1.0,3.7e-06,2.4,0.7,0.95,0,0],[149,"tillKit",14.0211,2.7631,-0.6625309,0.7490346,2.4,0.7,0.95,0,0],[155,"tillKit",6.7529,16.0531,0.972653,0.232263,2.4,0.7,0.95,0,0],[161,"tillKit",40.1918,-10.1898,-0.0069926,0.9999756,2.4,0.7,0.95,0,0],[167,"tillKit",19.3475,-3.2444,0.6025502,0.798081,2.4,0.7,0.95,0,0],[572,"soap",27.4,-2.95,-1.0,3.7e-06,0.6,0.5,0.8,0,0],[579,"soap",52.6,-2.95,1.0,3.7e-06,0.6,0.5,0.8,0,0],[474,"deskTools",13.75,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[485,"deskTools",66.25,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[495,"pantry",8.68,70.97,-1.0,3.7e-06,0.8,0.5,1.2,0,"pantry"],[502,"pantry",71.32,70.97,1.0,3.7e-06,0.8,0.5,1.2,0,"pantry"],[173,"runner",54.3,-3.85,0.0,-1.0,1.4,0.7,1.0,0,"work2"],[46,"rangeKit",4.81,21.62,1.0,3.7e-06,4.5,0.12,3.3,0,0],[8100,"terrace",35.71,51.57,1,0,0.89,0.64,1.02,5,0]],"6":[[14,"fitKit",70.98,33.41,-7.3e-06,1.0,1.2,1.2,2.3,0,0],[15,"fitKit",71.33,58.93,0.0,-1.0,1.2,1.2,2.3,0,0],[16,"fitKit",8.74,54.264,1.0,3.7e-06,1.2,1.2,2.3,0,0],[17,"fitKit",10.64,33.384,-7.3e-06,1.0,1.2,1.2,2.3,0,0],[20,"fitKit",70.505,7.2141,-0.8751727,0.4838107,1.6,1.8,2.3,0,0],[21,"fitKit",72.7828,11.4195,-0.9343721,0.3562988,1.2,1.2,2.3,0,0],[22,"fitKit",73.822,14.51,-0.9601372,0.2795291,1.2,1.2,2.2,0,0],[13,"tillKit",66.3,2.3,0.6725082,0.7400897,2.4,0.7,0.95,0,0],[23,"tillKit",63.7997,0.4626,-0.6724396,-0.740152,2.4,0.7,0.95,0,0],[24,"tillKit",64.434,10.5391,-0.9939007,0.1102789,2.4,0.7,0.95,0,0],[25,"tillKit",74.16,43.56,-1.0,3.7e-06,2.4,0.7,0.95,0,0],[26,"tillKit",70.34,50.38,-1.0,3.7e-06,2.4,0.7,0.95,0,0],[27,"tillKit",49.04,75.01,-1.0,3.7e-06,2.4,0.7,0.95,0,0],[28,"tillKit",49.04,69.43,-1.0,3.7e-06,2.4,0.7,0.95,0,0],[29,"tillKit",30.96,75.156,1.0,3.7e-06,2.4,0.7,0.95,0,0],[30,"tillKit",9.66,50.42,1.0,3.7e-06,2.4,0.7,0.95,0,0],[31,"tillKit",5.84,43.51,1.0,3.7e-06,2.4,0.7,0.95,0,0],[550,"soap",27.4,-2.95,-1.0,3.7e-06,0.6,0.5,0.8,0,0],[557,"soap",52.6,-2.95,1.0,3.7e-06,0.6,0.5,0.8,0,0],[286,"deskTools",13.75,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[297,"deskTools",66.25,62.23,0.0,-1.0,1.2,0.6,0.9,0,"work"],[305,"deskTools",46.2257,-3.559,0.0,-1.0,1.4,0.6,0.9,6,"work"],[345,"restTop",5.2618,17.1312,0.9802245,0.1978888,2.4,0.6,0.9,5,"pantry"],[473,"pantry",8.68,70.89,-1.0,3.7e-06,1.0,0.5,1.2,0,"pantry"],[480,"pantry",71.32,70.89,1.0,3.7e-06,1.0,0.5,1.2,0,"pantry"],[381,"tillKit",16.1828,10.7701,-0.5155014,0.8568888,1.6,0.6,0.95,2,0],[380,"vip",7.8129,23.691,0.0,-1.0,1.8,0.5,1.8,3,0],[19,"restTop",57.1159,-7.0666,-0.4646087,0.8855161,0.9,0.5,0.65,1,"sink"],[216,"restTop",47.95,66.73,0.0,-1.0,0.8,0.4,0.65,2,"sink"],[301,"restTop",48.035,-3.95,-1.0,3.7e-06,0.9,0.55,1.2,0,"sink"],[389,"restTop",36.63,-2.35,-1.0,3.7e-06,1.3,0.5,0.86,3,"sink"],[431,"restTop",27.441,-4.9937,-1.0,3.7e-06,1.2,0.5,0.9,4,"sink"],[458,"restTop",36.3968,-8.35,0.0,-1.0,1.2,0.5,0.9,4,"sink"],[171,"toys",36.75,67.53,0.0,-1.0,1.2,1.2,0.5,0,"playt"],[172,"toys",42.75,67.53,0.0,-1.0,1.2,1.2,0.5,0,"playt"],[173,"toys",43.99,67.53,0.0,-1.0,1.2,1.2,0.5,0,"playt"],[174,"toys",45.23,67.53,0.0,-1.0,1.2,1.2,0.5,0,"playt"],[175,"toys",46.47,67.53,0.0,-1.0,1.2,1.2,0.5,0,"playt"],[176,"toys",36.725,69.95,0.0,-1.0,1.15,1.2,0.5,0,"playt"],[191,"toys",34.025,67.666,-0.0,-1.0,1.2,0.6,0.9,1,"playt"],[214,"toys",32.01,71.014,-1.0,3.7e-06,1.6,0.48,0.9,1,"sorting"],[352,"toys",10.2,7.2,0.0,-1.0,0.8,0.8,0.5,2,0],[357,"toys",12.6,6.6,0.0,-1.0,0.8,0.8,0.5,2,0],[378,"toys",13.7674,4.5194,0.6754632,0.7373937,1.1,0.5,0.4,3,0],[443,"toys",19.47,-1.488,0.7895037,-0.6137457,0.6,0.5,0.4,3,0],[390,"diaper",31.98,-3.95,1.0,3.7e-06,1.0,0.7,0.85,0,0],[391,"diaper",31.98,-5.0,1.0,3.7e-06,1.0,0.7,0.85,0,0],[385,"nursing",32.43,-7.14,-7.3e-06,1.0,1.48,1.45,1.9,0,0],[386,"nursing",33.96,-7.14,-7.3e-06,1.0,1.48,1.45,1.9,0,0],[387,"nursing",35.75,-6.97,-7.3e-06,1.0,2.06,1.82,1.9,0,0],[8100,"terrace",35.79,53.06,1,0,4.94,0.763,1.02,6,0]],"7":[[632,"soap",27.4,-2.95,-1.0,3.7e-06,0.6,0.5,0.8,0,0],[639,"soap",52.6,-2.95,1.0,3.7e-06,0.6,0.5,0.8,0,0],[543,"deskTools",7.2242,62.2413,-0.0004,-0.9999999,1.5,0.6,0.9,7,"work"],[549,"deskTools",72.7705,62.241,0.0,-1.0,1.5,0.6,0.9,7,"work"],[557,"pantry",8.68,70.89,-1.0,3.7e-06,1.0,0.5,1.2,0,"pantry"],[564,"pantry",71.32,70.89,1.0,3.7e-06,1.0,0.5,1.2,0,"pantry"],[832,"restTop",17.4894,3.3236,0.6625364,-0.7490297,1.15,0.5,0.86,3,"sink"],[544,"safeKit",4.556,60.4765,1.0,3.7e-06,1.2,0.6,0.9,0,"cart"],[550,"safeKit",75.434,60.5399,-1.0,3.7e-06,1.2,0.6,0.9,0,"cart"],[831,"diaper",18.8777,4.418,0.6625364,-0.7490297,1.9,0.7,0.85,0,0],[829,"nursing",15.8384,-0.3797,-0.6621563,0.7493657,2.2,1.5,1.9,0,0],[830,"nursing",17.4241,0.8548,-0.6621563,0.7493657,1.7,1.25,1.9,0,0],[8100,"terrace",35.65,53.95,1,0,3.44,0.527,1.02,7,0]],"8":[[53,"fitKit",71.075,58.72,-1,0,1.76,1.85,2.3,0,0],[7,"tillKit",31.42,74.35,0,-1,2.0,0.7,0.95,0,0],[20,"tillKit",48.58,74.35,0,-1,2.0,0.7,0.95,0,0],[30,"tillKit",12.0,50.35,0,1,2.0,0.7,0.95,0,0],[48,"tillKit",68.0,50.35,0,1,2.0,0.7,0.95,0,0],[59,"tillKit",9.6,40.25,0,-1,2.0,0.7,0.95,0,0],[117,"tillKit",70.4,40.25,0,-1,2.0,0.7,0.95,0,0],[155,"tillKit",18.5,20.25,0,1,2.6,0.7,0.95,0,0],[269,"tillKit",61.5,20.25,0,1,2.6,0.7,0.95,0,0],[11,"deskTools",32.17,76.4,-1,0,1.0,0.5,0.9,8,"work"],[24,"deskTools",47.83,76.4,1,0,1.0,0.5,0.9,8,"work"],[312,"deskTools",8.45,62.3,0,-1,1.0,0.5,0.9,0,"work"],[318,"deskTools",71.95,62.3,0,-1,1.0,0.5,0.9,0,"work"],[335,"pantry",8.635,71.25,-1,0,0.8,0.57,0.9,0,"sink"],[342,"pantry",71.36500000000001,71.25,1,0,0.8,0.57,0.9,0,"sink"],[18,"demoKit",47.879999999999995,68.4,1,0,2.4,0.6,0.9,18,0],[19,"demoKit",47.879999999999995,71.35,1,0,2.4,0.6,0.9,19,0],[116,"demoKit",70.7,38.16,0,1,2.4,0.8,0.9,116,0],[64,"consult",10.399999999999999,35.019999999999996,0,-1,1.4,0.8,0.74,8,0],[196,"consult",15.8,10.05,0,-1,1.4,0.8,0.74,8,0],[201,"consult",18.6,10.05,0,-1,1.4,0.8,0.74,8,0],[8201,"soap",12.469999999999999,57.459999999999994,1,0,0.54,0.6,0.8,0,0],[8202,"soap",67.53,57.25,-1,0,0.54,0.6,0.8,0,0]],"9":[[8,"tillKit",31.42,74.35,0,-1,2.0,0.7,0.95,0,0],[27,"tillKit",48.58,74.35,0,-1,2.0,0.7,0.95,0,0],[44,"tillKit",12.0,50.35,0,1,2.0,0.7,0.95,0,0],[65,"tillKit",68.0,50.35,0,1,2.0,0.7,0.95,0,0],[95,"tillKit",9.6,40.25,0,-1,2.0,0.7,0.95,0,0],[132,"tillKit",70.4,40.25,0,-1,2.0,0.7,0.95,0,0],[161,"tillKit",8.55,21.7,1,0,2.0,0.7,0.95,0,0],[207,"tillKit",71.44999999999999,21.7,-1,0,2.0,0.7,0.95,0,0],[12,"deskTools",32.17,76.4,-1,0,1.0,0.5,0.9,9,"work"],[31,"deskTools",47.83,76.4,1,0,1.0,0.5,0.9,9,"work"],[240,"deskTools",8.45,62.3,0,-1,1.0,0.5,0.9,0,"work"],[244,"deskTools",71.95,62.3,0,-1,1.0,0.5,0.9,0,"work"],[263,"pantry",8.635,71.25,-1,0,0.8,0.57,0.9,0,"sink"],[270,"pantry",71.36500000000001,71.25,1,0,0.8,0.57,0.9,0,"sink"],[6,"demoKit",32.120000000000005,68.4,-1,0,2.4,0.6,0.9,6,0],[7,"demoKit",32.120000000000005,71.35,-1,0,2.4,0.6,0.9,7,0],[19,"demoKit",47.879999999999995,68.4,1,0,2.4,0.6,0.9,19,0],[23,"demoKit",47.879999999999995,71.35,1,0,2.4,0.6,0.9,23,0],[46,"demoKit",11.25,52.4,0,1,2.4,0.8,0.9,46,0],[94,"demoKit",9,38.45,0,1,2.4,0.8,0.9,94,0],[131,"demoKit",70.7,38.16,0,1,2.4,0.8,0.9,131,0],[179,"demoKit",11.600000000000001,21.950000000000003,0,1,2.4,0.8,0.9,179,0],[218,"demoKit",67.8,18.32,0,-1,2.4,0.8,0.9,218,0],[227,"demoKit",68.4,21.950000000000003,0,1,2.4,0.8,0.9,227,0],[174,"demoKit",15.75,19.049999999999997,0,1,1.4,0.7,0.74,174,0],[176,"demoKit",17.25,19.049999999999997,0,1,1.4,0.7,0.74,174,0],[49,"consult",13.0,59.22,0,-1,1.4,0.6,0.74,9,0],[100,"consult",10.399999999999999,35.019999999999996,0,-1,1.4,0.8,0.74,9,0],[137,"consult",69.6,35.019999999999996,0,-1,1.4,0.8,0.74,9,0],[162,"consult",7.9,18.4,0,-1,2.0,0.8,0.74,9,0],[208,"consult",72.1,18.4,0,-1,2.0,0.8,0.74,9,0],[8201,"soap",12.469999999999999,57.459999999999994,1,0,0.54,0.6,0.8,0,0],[8202,"soap",67.53,57.25,-1,0,0.54,0.6,0.8,0,0]]}
return {install,report:()=>window.B5?.facility26?.stats}
})()
