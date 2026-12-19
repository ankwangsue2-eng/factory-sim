/* Second atlas. Signs are drawn and typeset on device with embedded Korean type. */
const brushUV={},trades=['정이네 야채','대구상회','삼덕생선','영남청과','칠성건어물','한빛상회','청송사과','남해수산','고향채소','풍년과일','달성상회','제일수산','대성청과','우리농산','상주곶감','바다상회','금오양곡','동해생선','형제야채','영천과일','새벽수산','풍년상회','가창채소','태평청과'];
async function loadFonts(){
 await Promise.all(Object.entries(paints).map(async ([name,url])=>{
  let font=await new FontFace(name,'url('+url+')').load();document.fonts.add(font)
 }))
}
function handSigns(){
 let s=document.createElement('canvas');s.width=s.height=touchScreen?1024:2048;
 let c=s.getContext('2d'),i=0;if(touchScreen)c.scale(.5,.5);
 function board(key,title,bg,ink,vertical=false){
  let j=i++,W=vertical?110:448,H=vertical?448:110;
  let x=vertical?(j-56)*112:(j%4)*464,y=vertical?1568:floor(j/4)*112;
  if(vertical&&j>73){x=1860;y=(j-74)*450}
  if(vertical&&j>=77){x=(j-77)*116;y=0}
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,W,H);c.clip();
  c.fillStyle=bg;c.fillRect(0,0,W,H);
  c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(6,6,W-12,H-12);
  let mark=j%3===0&&!vertical;
  let start=mark?76:15,A=vertical?H-30:W-15-start;
  let brush=!vertical&&(j%4!==1||j>=24&&j<48);
  if(mark){
   c.fillStyle=ink;c.beginPath();c.arc(44,53,25,0,TAU);c.fill();
   c.fillStyle=bg;c.beginPath();c.arc(43,45,19,0,TAU);c.fill();
   c.fillStyle=ink;c.fillRect(19,84,50,4)
  }
  let n=title.length;
  for(let l=0;l<n;l++){
   let sz=min(brush?104:80,1.38*A/n),a=sin(j*5+l*2)*.05;
   c.save();c.translate(vertical?W/2:start+A*(l+.5)/n,vertical?15+A*(l+.5)/n:H*.54+(brush?52*a:0));
   if(brush)c.rotate(a);
   c.font=sz+'px '+(brush?'AlleyBrush':'AlleyTitle');
   c.textAlign='center';c.textBaseline='middle';
   if(j%4===2){c.fillStyle='rgba(24,21,15,.33)';c.fillText(title[l],3,4,A/n*1.16)}
   c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=brush?1.92:.65;
   c.strokeText(title[l],0,0,A/n*1.14);c.fillText(title[l],0,0,A/n*1.14);c.restore()
  }
  let gd=c.createLinearGradient(0,0,0,H);gd.addColorStop(0,'#2f241850');gd.addColorStop(.18,'#fffcec12');gd.addColorStop(.94,'#c283520c');gd.addColorStop(1,'#61351950');
  c.fillStyle=gd;c.fillRect(0,0,W,H);
  for(let m=0;m<352;m++){c.fillStyle=m%2?'#fff7d933':'#20110726';c.fillRect((m*47.61)%W,(m*17.379)%H,1+m%6,1.3)}
  c.restore();
  let l=(x+2)/2048,r=(x+W-2)/2048,t=1-(y+2)/2048,b=1-(y+H-2)/2048;
  brushUV[key]=[[l,b],[r,b],[r,t],[l,t]]
 }
 i=24
 let inks=[['#fff0bb','#a73723'],['#2f6b55','#ffefbf'],['#e7dbc0','#203d6c'],['#b4432e','#ffde85'],['#e6c470','#352b2b'],['#365772','#fff5dc']];
 trades.forEach((t,j)=>board('t'+j,t,...inks[j%6]))
 ;['공중전화','우편','깨끗한 거리','냉 음 료','떡볶이','어 묵','봉덕시장','다 방'].forEach((t,j)=>board('a'+j,t,...[inks[5],inks[3],inks[1],inks[3],inks[0],inks[4],inks[1],inks[3]][j]))
 // Projecting signs describe the trade. They never repeat a retired store name.
 const sideWords=['문방구','전파사','약국','다방','비디오','이용원','제과점','쌀집','반점','금고','바늘과실','상회','사진관','세탁소','분식','기름집','청과','철물','독서실','만물사','슈퍼','방앗간','식육점','떡집']
 for(let j=0;j<24;j++)board('v'+j,sideWords[j],stores[j][1],stores[j][2],true);
 // Slots 4–23 are clear of the returned upright signs.
 i=4
 ;['햇배추','통조림','고등어','햇과일','마른 오징어','햅쌀','햇사과','생 고등어','배추 · 무','사과 · 배','참기름','고등어','햇과일','햇무','곶감','마른 생선','햅쌀','생 고등어','채소','단감','생선','통조림','햇배추','청과'].forEach((v,n)=>{
  if(n<20)board('price'+n,v,'#ffe7a6','#732819')
  else brushUV['price'+n]=brushUV['price'+[2,1,0,3][n-20]]
 })
 let tex=new T.CanvasTexture(s);tex.anisotropy=4;return tex
}
function hand(f,s,t,h,w,H,key){
 g.emit([f(s-w/2,t,h-H/2),f(s+w/2,t,h-H/2),f(s+w/2,t,h+H/2),f(s-w/2,t,h+H/2)],0xffffff,22,brushUV[key])
}
