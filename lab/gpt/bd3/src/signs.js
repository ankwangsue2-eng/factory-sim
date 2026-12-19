/* Brush-painted facades, fictional double feature, ticket booth and street lettering. */
const atlasUV={},stores=[
 ['아람문방구','#f5dfae','#a4352b'],['은하전파사','#214959','#ffdd99'],['두잎약국','#ede5cd','#237059'],['달빛다방','#743c33','#f6ddb1'],['샛별비디오','#424863','#fff0cc'],['솔바람이용원','#f3e7d1','#394958'],['금빛제과점','#983f30','#ffe1ab'],['복이네쌀집','#e0d59e','#3c4739'],['재동반점','#992f20','#ffd47d'],['구름신용금고','#d4dbcb','#244963'],['바늘과실','#674a46','#ffe4b9'],['진솔상회','#efe1bf','#28685b'],['한밭사진관','#2d383d','#f4deab'],['명주세탁소','#b6d4cf','#253b58'],['옥이네분식','#ad4c35','#ffedbe'],['영남기름집','#36584d','#ffde9d'],['새봄청과','#e8deb7','#315e3d'],['새길철물','#395673','#e1ca91'],['동산독서실','#ede6ca','#3f515a'],['해광만물사','#385357','#e7cfa6'],['코끼리슈퍼','#f4e8bb','#a64c2b'],['다복방앗간','#efe0bf','#783924'],['강변식육점','#91372f','#ffeccd'],['골목떡집','#eed9ae','#59392e']];
function atlas(){
 let A=document.createElement('canvas'); A.width=A.height=touchScreen?1024:2048;
 let c=A.getContext('2d'), w,h;if(touchScreen)c.scale(.5,.5);
 function part(key,x,y,W,H,under,fn){
  w=W;h=H;c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();c.fillStyle=under;c.fillRect(0,0,w,h);fn();c.restore()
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
 part('nam',0,608,1536,224,'#e3dbbe',()=>{rect(0,5,w,6,'#614849');rect(0,h-14,w,5,'#614849');label('남  도  극  장',775,124,189,'#674031');label('남  도  극  장',767,115,189,'#a5241d','sans-serif',3,'#952d24');patina(1600)})
 part('dual',1536,608,512,108,'#902b26',()=>label('두 편 동시상영',256,54,64,'#ffdf8c','serif'))
 part('ticket',1536,720,256,112,'#873e30',()=>label('매 표 소',128,56,60,'#ffe6ad','serif'))
 part('door',1792,720,256,112,'#265954',()=>label('들어가는 곳',128,56,42,'#ffefd0'))
 part('tt',0,1568,400,464,'#f0dfb5',()=>{
  rect(8,8,384,448,'#382d28');rect(15,15,370,434,'#e9d8b6')
  label('오늘의 상영시간',200,65,44,'#892824','serif',0,null,339)
  for(let i=0;i<4;i++){rect(28,105+i*82,344,2,'#7d4325');label(['1회   오전 11:00','2회   오후  1:30','3회   오후  4:00','4회   오후  6:30'][i],200,147+82*i,38,'#443023')}
 })
 part('bs',408,1568,340,444,'#ebe6cf',()=>{rect(0,0,w,118,'#276046');label('버스정류소',170,61,53,'#faf0d6');label('봉덕시장',170,182,62,'#252d2e');label('7 · 377',170,284,67,'#a0352a');rect(20,345,300,4,'#215c46');label('시 내 버 스',170,397,39,'#2a5545')})
 part('route',752,1568,704,180,'#eee6cb',()=>{label('7',94,87,158,'#ac251b');label('봉덕시장   대구역',433,88,70,'#252e32','sans-serif',0,null,500)})
 part('express',1464,1942,556,104,'#fff9ea',()=>{label('377',91,51,91,'#af2412');label('좌석   반월당',360,53,58,'#264879')})
 part('token',752,1752,512,128,'#e6dfcb',()=>label('회 수 권 · 토 큰',256,62,57,'#923629'))
 part('ph',752,1888,512,128,'#25594b',()=>label('공 중 전 화',256,62,65,'#f6f0d5'))
 part('promo',1464,1568,576,222,'#243e3a',()=>{label('오늘 대개봉',288,67,91,'#ffdaa1','serif');label('특 선   동 시 상 영',288,168,50,'#ece5ca')})
 part('plate',1464,1796,270,138,'#215333',()=>{label('대구 1',135,36,43,'#eeeade');label('가 3457',135,99,60,'#eeeade')})
 part('taxi',1744,1796,270,138,'#e7e3cb',()=>{label('대구 5',135,34,43,'#284b35');label('바 7015',135,100,60,'#284b35')})
 ;['한 소쿠리','오늘 온 것','햇 과일','한 바구니'].forEach((tag,i)=>part('tag'+i,1274,1753+71*i,178,67,'#f4db96',()=>label(tag,89,33,36,'#862e20','serif')))
 let map=new T.CanvasTexture(A);map.anisotropy=4;return map
}
