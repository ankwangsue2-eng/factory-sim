/* Brush-painted facades, fictional double feature, ticket booth and street lettering. */
const atlasUV={},stores=[
 ['아람문방구','#f5dfae','#a4352b'],['은하전파사','#214959','#ffdd99'],['두잎약국','#ede5cd','#237059'],['달빛다방','#743c33','#f6ddb1'],['샛별비디오','#424863','#fff0cc'],['솔바람이용원','#f3e7d1','#394958'],['금빛제과점','#983f30','#ffe1ab'],['복이네쌀집','#e0d59e','#3c4739'],['재동반점','#992f20','#ffd47d'],['구름신용금고','#d4dbcb','#244963'],['바늘과실','#674a46','#ffe4b9'],['진솔상회','#efe1bf','#28685b'],['한밭사진관','#2d383d','#f4deab'],['명주세탁소','#b6d4cf','#253b58'],['옥이네분식','#ad4c35','#ffedbe'],['영남기름집','#36584d','#ffde9d'],['새봄청과','#e8deb7','#315e3d'],['새길철물','#395673','#e1ca91'],['동산독서실','#ede6ca','#3f515a'],['해광만물사','#385357','#e7cfa6'],['코끼리슈퍼','#f4e8bb','#a64c2b'],['다복방앗간','#efe0bf','#783924'],['강변식육점','#91372f','#ffeccd'],['골목떡집','#eed9ae','#59392e']];
function atlas(){
 let A=document.createElement('canvas'); A.width=A.height=touchScreen?1024:2048;
 let c=A.getContext('2d'), w,h;if(touchScreen)c.scale(.5,.5);
 function part(key,x,y,W,H,under,fn){
  w=W;h=H;c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();c.fillStyle=under;c.fillRect(0,0,w,h);if(imagesT01[key])c.drawImage(imagesT01[key],0,0,w,h);else fn();c.restore()
  let l=(x+2)/2048,r=(x+w-2)/2048,b=1-(y+h-2)/2048,t=1-(y+2)/2048;atlasUV[key]=[[l,b],[r,b],[r,t],[l,t]]
 }
 function rect(x,y,a,b,k){c.fillStyle=k;c.fillRect(x,y,a,b)}
 function label(txt,x,y,s,k,family='sans-serif',sw=0,sk='#251f1a',width=w*.94){
  c.fillStyle=k;c.font='900 '+s+'px '+family;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  if(sw){c.lineWidth=sw;c.strokeStyle=sk;c.strokeText(txt,x,y,width)}
  c.fillText(txt,x,y,width)
 }
 function form(p,k){c.fillStyle=k;c.fill(new Path2D(p))}
 function oval(x,y,rx,ry,k){c.fillStyle=k;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()}
 function patina(n){
  c.save();for(let i=0;i<n;i++){c.globalAlpha=.015+rand()*.115;rect(rand()*w,rand()*h,1+rand()*w/16,1+rand()*2.7,rand()>.52?'#271819':'#fbe399')}c.restore()
 }
 function poster(love){
  let blue=love?'#472d38':'#102e39',warm=love?'#f9cd8d':'#ffa641',skin=love?'#f8c793':'#dc8656',shade=love?'#ba5741':'#994334';
  let grd=c.createLinearGradient(0,0,0,h);grd.addColorStop(0,love?'#9c3831':'#225264');grd.addColorStop(.69,warm);grd.addColorStop(1,blue);rect(0,0,w,h,grd)
  oval(710,219,176,176,love?'#f9dd9c':'#d35832')
  for(let j=0;j<20;j++)rect(460+rand()*500,80+rand()*230,50+rand()*235,3+rand()*10,'#ffe1a06d')
  if(love){
   form('M0 248 L120 157 340 266 520 177 581 219 713 257 875 140 1030 243 V510 H0Z','#984638')
   form('M240 377 Q490 204 639 333 Q867 212 1030 288 V600 H0Z','#67353b')
   for(let j=0;j<25;j++){let x=530+j*21;rect(x,283+rand()*99,4+rand()*3,145,'#4e3036');oval(x,291+rand()*65,14+rand()*37,20+rand()*19,pick(['#a3322b','#6e3433','#d96b2b']))}
   form('M338 602 Q472 354 676 342 Q508 409 740 602Z','#de8c52')
   for(let i of [648,692]){let y=i===648?343:351;oval(i,y,10,12,blue);rect(i-7,y+22,6,51,blue);rect(i+3,y+22,6,51,blue);form('M'+(i-12)+' '+(y+10)+' h24 l9 43 h-43Z',blue)}
   form('M568 330 Q674 252 752 330 L727 326 705 334 666 325 620 332Z','#f0c581');rect(662,322,3,44,blue)
  }else{
   for(let j=0;j<28;j++){let x=j*39,y=137+rand()*178;rect(x,y,40,330,blue);for(let k=0;k<6;k++)rect(x+7,y+10+k*22,14,4,rand()>.45?'#d97c45':'#466264')}
   form('M360 577 L744 313 1090 485 960 657Z','#355867')
   for(let i=0;i<8;i++)form('M680 '+(320+i*22)+' L1050 '+(332+i*26)+' V'+(332+i*26+4)+'Z','#f59f56')
   c.save();c.translate(776,390);c.rotate(-.13);form('M-150 -19 L-106 -37 -60 -86 58 -86 108 -35 140 -20 154 32 -151 32Z',blue)
   form('M-90 -39 L-50 -75 42 -75 70 -41Z','#b4baa2');rect(-152,-11,75,21,'#ffd287');rect(100,-12,48,18,'#ffcf83')
   for(let k=0;k<4;k++)rect(-77,-14+k*7,162,2,'#8a7c65');c.restore()
  }
  // Original portrait, built in broad gouache colour planes.
  c.save();c.translate(love?15:29,love?0:5)
  form('M-60 561 Q6 420 189 379 L179 278 360 310 363 400 Q486 409 569 558Z',blue)
  form('M175 258 L247 306 368 288 336 379 399 427 262 512 134 396Z',shade)
  form('M265 302 L351 322 320 385 360 418 281 475 220 398Z',skin)
  if(love)form('M-70 406 Q118 366 62 191 Q92 8 285 13 Q401 1 468 140 C530 230 445 355 606 354 Q551 397 500 368 Q556 423 613 412 Q466 471 377 368Z',blue)
  form('M156 169 Q196 64 351 88 L411 137 404 195 433 242 412 258 410 299 Q383 356 352 362 L253 321 212 277 186 234Z',skin)
  form('M187 122 L332 87 250 170 278 197 230 233 245 284 355 360 256 329 190 273 160 184Z',shade)
  form('M313 118 L386 119 400 166 358 170 377 228 390 234 350 242 359 282 305 281 268 241 320 228 282 195Z',love?'#ffdda2':'#f9ba76')
  form('M258 184 Q313 144 345 185 L315 172 264 196Z M367 180 L405 166 410 187 392 179Z',blue)
  form('M257 207 Q307 184 336 204 L307 203 291 213Z M381 203 L405 194 408 204Z',blue)
  oval(313,206,8,8,blue);oval(398,202,5,6,blue);oval(315,203,2,2,'#fee0b5')
  form('M360 194 L366 246 389 249 371 256 347 247Z',shade)
  form('M317 279 L352 269 366 273 389 270 365 289 348 288Z',love?'#a5202a':'#592934')
  form('M142 274 Q31 144 190 46 Q333 -18 440 83 L420 147 364 95 Q285 156 211 158 L206 248 176 213 185 288Z',blue)
  if(love)form('M78 87 Q61 251 190 158 Q123 241 246 361 Q171 306 161 278 Q172 452 318 486 C161 470 102 396 106 340 Q52 454 -70 396Z',blue)
  else{form('M6 451 L175 336 255 494 388 363 481 408 402 435 350 509 160 533Z','#1a303b');form('M35 449 L157 372 114 469 156 469 193 530Z','#546f76')}
  for(let j=0;j<10;j++){c.strokeStyle=love?'#824443':'#38505a';c.lineWidth=2+rand()*4;c.beginPath();c.moveTo(90+j*9,142);c.quadraticCurveTo(148+j*8,39,290+j*11,40+j*3);c.stroke()}
  c.restore()
  rect(0,478,w,122,blue+'df');rect(0,478,w,5,warm)
  label(love?'그 골목, 잊지 못할 첫사랑':'마지막 승부가 시작된다',746,47,31,'#fff0bd','serif',4,blue,484)
  c.save();c.translate(520,520);c.rotate(-.047);c.transform(1,0,-.18,1,0,0)
  label(love?'단풍길의 약속':'새벽을 쫓는 사나이',4,8,111,'#b12720','serif',14,blue,939)
  label(love?'단풍길의 약속':'새벽을 쫓는 사나이',0,0,111,love?'#ffdea0':'#ffce54','serif',3,'#f8d999',939);c.restore();patina(5300)
 }
 part('filmA',0,0,1024,600,'#292626',()=>poster(false));part('filmB',1024,0,1024,600,'#292626',()=>poster(true));
 part('nam',0,608,1536,224,'#e3dbbe',()=>{rect(0,5,w,6,'#614849');rect(0,h-14,w,5,'#614849');label('남  도  극  장',775,124,189,'#674031');label('남  도  극  장',767,115,189,'#a5241d','sans-serif',3,'#952d24');patina(1600)})
 part('dual',1536,608,512,108,'#902b26',()=>label('두 편 동시상영',256,54,64,'#ffdf8c','serif'))
 part('ticket',1536,720,256,112,'#873e30',()=>label('매 표 소',128,56,60,'#ffe6ad','serif'))
 part('door',1792,720,256,112,'#265954',()=>label('들어가는 곳',128,56,42,'#ffefd0'))
 stores.forEach(([text,bg,fg],i)=>part('s'+i,(i%4)*512,840+floor(i/4)*120,512,116,bg,()=>{
   let f=i%3?'sans-serif':'serif';rect(0,5,512,3,fg);rect(0,108,512,3,fg)
   label(text,256,58,86,fg,f,1.5,fg);patina(120)
 }))
 part('tt',0,1568,400,464,'#f0dfb5',()=>{
  rect(8,8,384,448,'#382d28');rect(15,15,370,434,'#e9d8b6')
  label('오늘의 상영시간',200,65,44,'#892824','serif',0,null,339)
  for(let i=0;i<4;i++){rect(28,105+i*82,344,2,'#7d4325');label(['1회   오전  10:30','2회   오후   1:50','3회   오후   5:10','4회   오후   8:30'][i],200,147+82*i,38,'#443023')}
 })
 part('bs',408,1568,340,444,'#ebe6cf',()=>{rect(0,0,w,118,'#276046');label('버스정류소',170,61,53,'#faf0d6');label('봉덕시장',170,182,62,'#252d2e');label('7·20·204',170,284,67,'#a0352a');rect(20,345,300,4,'#215c46');label('시 내 버 스',170,397,39,'#2a5545')})
 part('route',752,1568,704,180,'#eee6cb',()=>{label('7',94,87,158,'#ac251b');label('봉덕시장   대구역',433,88,70,'#252e32','sans-serif',0,null,500)})
 part('token',752,1752,512,128,'#e6dfcb',()=>label('회 수 권 · 토 큰',256,62,57,'#923629'))
 part('ph',752,1888,512,128,'#25594b',()=>label('공 중 전 화',256,62,65,'#f6f0d5'))
 part('promo',1464,1568,576,222,'#243e3a',()=>{label('오늘 대개봉',288,67,91,'#ffdaa1','serif');label('특 선   동 시 상 영',288,168,50,'#ece5ca')})
 part('plate',1464,1796,270,138,'#215333',()=>{label('대구 1',135,36,43,'#eeeade');label('가 3457',135,99,60,'#eeeade')})
 part('taxi',1744,1796,270,138,'#e7e3cb',()=>{label('대구 5',135,34,43,'#284b35');label('바 7015',135,100,60,'#284b35')})
 ;['한 소쿠리','오늘 온 것','햇 과일','한 바구니'].forEach((tag,i)=>part('tag'+i,1274,1753+71*i,178,67,'#f4db96',()=>label(tag,89,33,36,'#862e20','serif')))
 let map=new T.CanvasTexture(A);map.anisotropy=4;return map
}
