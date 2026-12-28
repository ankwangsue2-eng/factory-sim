/* AN'S 34 K · family / service. Load after wardrobe34.js. Positions in bind metres. */
;(function(G){
'use strict'
const W=G.ANS_WARDROBE
if(!W||W.version!==34)throw Error('wardrobe34.js 먼저')
if(G.ANS_WEAR34_K)return
const seasons=W.seasons, S=['봄','여름','가을','겨울'],index={},ledger=[],jobs={},clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a)), PI=Math.PI
const milk=0xf7edd8, ink=0x233348, brass=0xd2a35d, white=0xf7f4e9
const rgb=h=>[h>>16,(h>>8)&255,h&255],mix=(a,b,t)=>rgb(a).reduce((s,v,i)=>(s<<8)+Math.round(v*(1-t)+rgb(b)[i]*t),0)
const hex=s=>typeof s==='number'?s:parseInt(s,16)
const palette=s=>Array.isArray(s)?s:s.split(' ').map(hex)
const cat={
 c:['아이',2,18,'어린이·학생'], t:['아이',2,8,'유아·저학년'], y:['아이',9,18,'초등·중고등'], m:['아이',13,18,'중고등'],
 b:['아기',0,2,'유모차·아기띠'], p:['여',19,49,'임산부'], e:[['여','남'],60,110,'어르신'],
 u:[['여','남'],18,85,'직원'], a:[['여','남'],19,59,'보호자']
}
const all='0123',slot=['윗옷','아래','겉옷','신발','머리','가방','소품']
const sw=['민무늬','가로줄','세로줄','체크','도트','골지','누빔','배색','헤링본','잔꽃']
// Materials and pieces use the same recipe in the common register and the fitting adapter.
function add(key,which,who,s,name,type,pal,trim,pat=0,pitch=40,mm=0,options={}){
 const [누구,l,h,대상]=cat[who],id='k34_'+key,칸=slot[which],계절=[...s].map(i=>S[+i])
 const desc={형:type,무늬:sw[pat],간격:pitch/1000,두께:mm/1000,배색:hex(trim),재단:key,...options}
 const row={key,id,which,who,계절,name,desc,색:palette(pal)}
 const entry=W.add({id,칸,누구,나이:[l,h],계절,색:row.색,대상,이름:name,직종:options.job||null,
  모양:ctx=>({...desc,parts:extras(row,ctx)})})
 index[key]=row;row.item=entry;ledger.push(row)
}
const P='6a9e93 d27d72 e4b872 6282ad 9482a8',L='f3efe0 d8e7ed f3d4cc d5e5c5 e7daed',D='334b68 36484a 705047 4b445c 64615a',A='a34d37 8c713c 42573f 744052 465e77',Y='d79436 982f48 2d6c80 445f9c 5d8064',B='b9dad3 f0c693 d1c8e0 ecbeb4 a6c5dc'
// Tops. Each recipe specifies a neckline, hem and sleeve in bind space.
add('sail',0,'c','01','바다 줄무늬 티','반팔',L,'315781',1,50,1,{neck:'sail',arm:1.152})
add('pique',0,'c','01','피케 폴로','반팔',P,milk,0,32,2,{neck:'polo',arm:1.104,placket:3})
add('seed',0,'t','01','씨앗 둥근깃','블라우스',L,'b46557',4,34,2,{neck:'round',arm:1.125,placket:3})
add('petal',0,'c','01','꽃잎 퍼프소매','블라우스',L,'9f4b58',9,45,2,{neck:'petal',puff:true,arm:1.126})
add('camp',0,'y','12','캠프 오픈칼라','반팔',P,white,2,29,2,{neck:'camp',arm:1.085,placket:6,pocket:1})
add('pocket',0,'c','1','가슴주머니 반팔','반팔',Y,milk,7,60,1,{neck:'crew',arm:1.15,pocket:1})
add('mint',0,'c','01','배색 야구 티','니트',L,'3f776e',0,38,2,{neck:'crew',raglan:true,arm:.956})
add('check',0,'c','02','잔체크 셔츠','블라우스',L,'526d75',3,48,3,{neck:'polo',arm:.794,placket:6,pocket:1})
add('sweat',0,'c','02','시보리 맨투맨','니트',P,milk,0,31,5,{neck:'crew',band:true,arm:.79})
add('school',0,'y','023','셔츠 겹친 조끼','니트',D,white,5,15,5,{neck:'v',raglan:true,band:true,arm:.79})
add('stripe',0,'c','02','두 줄 럭비 셔츠','니트',A,milk,1,96,4,{neck:'polo',placket:3,band:true,arm:.792})
add('waffle',0,'t','023','와플 단추 티','니트',P,milk,3,16,5,{neck:'crew',placket:3,arm:.79})
add('hood',0,'c','023','포켓 후드','니트',Y,'eee7cf',0,30,6,{neck:'hood',pocket:3,band:true,arm:.79})
add('fair',0,'c','23','눈송이 요크 니트','니트',A,milk,9,39,7,{neck:'high',yoke:true,band:true,arm:.79})
add('turtle',0,'c','23','골지 목폴라','니트',L,'d4b592',5,12,6,{neck:'high',arm:.79})
add('half',0,'c','23','반집업 스웨터','니트',Y,'e3cbb2',7,50,7,{neck:'zip',half:true,arm:.788})
add('oxford',0,'y','023','옥스퍼드 남방','블라우스',L,'8ea3b2',2,13,3,{neck:'polo',placket:6,arm:.79})
// Hem lengths refer to the 1.70 m reference skeleton, never to the person's age.
const trousers=[
 ['denim','c',all,'접어 입은 청바지','365778 66819b 253951',.116,.055,8,'turn'],
 ['cargo','c','012','건빵바지','738368 c3aa7f 485e66',.171,.068,0,'cargo'],
 ['chino','c',all,'면 치노','b69c78 a5afa4 536477',.141,.054,0,'crease'],
 ['pleat','y','012','두 턱 통바지',D,.115,.079,2,'wide'],
 ['track','c',all,'옆선 체육복',D,.128,.053,0,'line'],
 ['jog','c','023','발목 시보리',A,.144,.049,5,'jog'],
 ['seven','c','01','칠부 나들이 바지',P,.332,.061,0,'turn'],
 ['bermuda','c','1','무릎 반바지','bc9763 365675 819687',.479,.077,0,'short'],
 ['twill','y','023','학생 능직바지','455164 3b3b42 313b48',.106,.060,8,'crease'],
 ['bib','t','012','멜빵 면바지','538a86 456187 b4704b',.194,.063,0,'bib'],
 ['snow','c','3','방한 누빔바지',D,.108,.067,6,'snow'],
 ['cord','c','23','골덴 일자바지',A,.102,.065,5,'cord'],
 ['ankle','y','01','복사뼈 기장 바지',D,.21,.057,0,'line']]
for(const [k,w,s,n,p,end,cuff,pat,leg] of trousers)add(k,1,w,s,n,'바지',p,'e8d9bf',pat,pat===6?65:pat===5?10:23,pat===6?8:3,{end,cuff,leg})
const coats=[
 ['card','02','브이 가디건','가디건',P,milk,5,5,'v',.902,'button'],
 ['wind','01','얇은 바람막이','가디건',P,white,7,3,'zip',.91,'zip'],
 ['rain','01','후드 비옷','코트','e2a839 858ec0 398482',milk,0,5,'hood',.831,'snap'],
 ['jean','02','트러커 청재킷','코트','53769a 3b5672 76929f','e1cb9b',8,7,'camp',.926,'truck'],
 ['field','02','사파리 재킷','코트','687553 a27a55 4e6261',brass,0,9,'polo',.844,'field'],
 ['varsity','02','배색 야구 점퍼','가디건','3d5778 87624d 7e3246',milk,0,9,'rib',.921,'baseball'],
 ['duffle','23','고리단추 떡볶이 코트','코트','a13e43 c59557 3b526d','e3be88',8,13,'hood',.803,'toggle'],
 ['fleece','23','양털 반목 재킷','코트',L,'526755',5,12,'zip',.893,'fleece'],
 ['quilt','23','마름모 누빔','패딩',A,brass,6,13,'round',.871,'snap'],
 ['down','3','포근한 가로 패딩','패딩',Y,milk,0,20,'high',.844,'puff'],
 ['long','3','긴 후드 패딩','패딩','9387b1 324e5b a46878 404f68','eee5d8',0,21,'hood',.764,'puff'],
 ['pea','23','더블 반코트','코트',D,brass,8,13,'lapel',.837,'double']]
for(const [k,s,n,t,p,r,pat,d,neck,hem,open] of coats)add(k,2,'c',s,n,t,p,r,pat,pat===6?68:pat===5?12:24,d,{neck,hem,open,arm:.787})
const footwear=[
 ['trainer',all,'두 줄 운동화','운동화',L,'395f86',.106,'lace'],['velcro','012','찍찍이 운동화','운동화',P,milk,.096,'velcro'],
 ['deck','01','캔버스 단화','단화',Y,milk,.083,'toe'],['slip','01','슬립온','단화',P,'f1e9db',.088,'slip'],
 ['strap','01','발등 끈 단화','단화','693e40 805e45 344156',brass,.085,'strap'],['loafer','012','학생 로퍼','단화',D,'bba47f',.09,'loafer'],
 ['hiker','023','등산화','부츠',A,'f5d287',.162,'hike'],['high','023','높은 운동화','운동화',D,white,.147,'high'],
 ['rainboot','01','고무 장화','부츠',Y,'f6deaa',.294,'rain'],['fur','3','털 안감 부츠','부츠','986647 735b4e a97f67',milk,.215,'fur'],
 ['ice','3','눈길 방한화','부츠',D,'e5b760',.188,'snow'],['runner',all,'배색 러닝화','운동화',D,'a4c7b3',.12,'runner']]
for(const [k,s,n,t,p,r,h,f] of footwear)add(k,3,'c',s,n,t,p,r,0,40,3,{rise:h,shoe:f})
const hairPalette='211b1b 382623 473329 2c2221 563a2f 1e2024'
for(const [n,w,name,style] of [[21,'t','짧은 앞머리','crop'],[22,'t','양갈래','pair'],[23,'y','단정한 가르마','side'],[24,'y','높은 묶음','tail'],[11,'y','학생 단발','bob'],[3,'m','긴 옆가르마','part'],[2,'m','이마 보이는 짧은 머리','short'],[12,'m','가벼운 앞머리','fringe'],[26,'p','낮게 묶은 머리','low'],[27,'a','짧은 옆가르마','side'],[6,'e','은빛 웨이브','wave'],[16,'e','은빛 짧은 머리','silver'],[20,'e','회갈색 머리','grey'],[7,'e','회색 가르마','salt']]){
 add('h'+n,4,w,all,name,'기본',w==='e'?'63544d 8a817e 595656 423832 9f9591':hairPalette,ink,0,40,0,{원형:'guest_'+String(n).padStart(2,'0'),hair:style})
}
for(const [k,s,n,t,p,r,kind] of [
 ['pack',all,'반달 소풍 가방','배낭',P,milk,'day'],['satchel','023','덮개 책가방','배낭',A,brass,'school'],
 ['roll','012','돌돌 말린 배낭','배낭',D,'bb9060','roll'],['mini',all,'작은 두 포켓 가방','배낭',Y,milk,'mini'],
 ['side',all,'앞 포켓 사선 가방','크로스',D,'dfb373','side'],['pouch','012','둥근 보조 가방','크로스',P,milk,'pouch'],
 ['cap','012','챙 야구모자','모자',D,white,'cap'],['sun','01','여름 벙거지','모자',L,'567766','sun'],
 ['beret','02','가을 베레모','모자',A,milk,'beret'],['knit','23','골지 비니','모자',Y,milk,'knit'],
 ['pom','3','방울 모자','모자',D,'eac383','pom'],['bucket','01','배색 나들이 모자','모자',Y,white,'bucket'],
 ['muff','3','두 줄 목도리','목도리',Y,milk,'muff']])add(k,['배낭','크로스'].includes(t)?5:6,'c',s,n,t,p,r,0,40,0,{kind})
for(let i=0;i<4;i++){
 const s=String(i),n=S[i],r=[0xad635e,0x416d85,0x926331,0x994035][i]
 add('baby'+i,0,'b',s,n+[' 꽃자수 우주복',' 가로줄 여름 내의',' 체크 멜빵 우주복',' 누빔 우주복'][i],i===1?'반팔':'니트',B,r,[9,1,3,6][i],26,[3,1,4,9][i],{infant:i,원형:'baby'})
 add('bLeg'+i,1,'b',s,n+' 발목 밴드 바지','바지',i===1?L:B,r,i===3?6:0,32,3,{원형:'baby'})
 add('bootie'+i,3,'b',s,n+' 덧신',i===3?'부츠':'단화',i===3?A:L,r,0,32,2,{원형:'baby'})
}
add('bHair',4,'b',all,'아기 잔머리','기본',hairPalette,ink,0,40,0,{원형:'baby'})
add('bWrap',2,'b','023','여밈 아기 겉싸개','가디건',B,milk,5,9,5,{원형:'baby'})
for(const w of ['p','e','a']){
 const n=cat[w][3]+' ',p=w==='e'?A:P
 for(let i=0;i<4;i++){
 const kind=w==='p'?['핀턱 튜닉','잔꽃 스목','랩 니트','기모 긴 니트']:w==='e'?['단추 셔츠','시원한 폴로','반목 스웨터','보온 풀오버']:['봄 셔츠','피케 티','단추 니트','폴라 티']
 add(w+'T'+i,0,w,String(i),n+kind[i],i===1?'반팔':!i?'블라우스':'니트',i<2?L:p,w==='p'?0xa55860:0x49657b,w==='p'?[2,9,5,0][i]:[2,0,8,5][i],i===1?39:18,i+2,{neck:w==='p'?['petal','round','v','high'][i]:['polo','polo','v','high'][i],arm:i===1?1.117:.789,placket:i<2?3:0,belly:w==='p',hem:w==='p'?.848:.917})
 }
 add(w+'P',1,w,all,n+(w==='p'?'넓은 허리 밴드':'부드러운 일자바지'),'바지',D,brass,8,20,2,{end:.115,cuff:.059,leg:'crease'})
 add(w+'S',3,w,'012',n+'쿠션 단화','단화',D,milk,0,40,3,{rise:.104,shoe:w==='e'?'velcro':'loafer'})
 add(w+'B',3,w,'3',n+'방한 발목화','부츠',A,milk,0,40,4,{rise:.151,shoe:'hike'})
 for(let i of [0,2,3])add(w+'O'+i,2,w,String(i),n+['가벼운 가디건','','울 재킷','보온 외투'][i],i===3?'패딩':i===0?'가디건':'코트',i===0?P:i===2?A:D,brass,i===0?5:i===2?8:0,18,[4,0,10,17][i],{neck:i===3?'high':i===0?'v':'polo',arm:.791,open:i===3?'puff':'button',hem:w==='p'?.848:w==='e'?.926:.872,belly:w==='p'})
}
add('aHair',4,'a',all,'보호자 단발','기본',hairPalette,ink,0,40,0,{원형:'guest_26'})
// Every service line has one cut per season. Identity belongs to the actor.
const uniform=[
 ['shop','매장','brand',0x29384a,0xb08855,0xebe6dc,'lapel','double','loafer'],
 ['info','안내','desk',0x176366,0xf0be81,0xf2e9d9,'v','scarf','strap'],
 ['guard','보안','security',0x253548,0xb39b5b,0xa3baca,'polo','guard','high'],
 ['care','미화','clean',0x477d82,0xe4dfb2,0xc8dedc,'round','apron','velcro'],
 ['chef','주방','cook',0xf5f0df,0x693732,0xf5f0df,'chef','chef','slip'],
 ['valet','발렛','valet',0x74314a,0xd6ac67,0xefe6d7,'lapel','vest','loafer'],
 ['ship','배송','tech',0x2b485e,0xf3a746,0x5c8196,'zip','safety','runner']]
for(const [job,title,base,dark,accent,light,neck,open,shoe] of uniform){
 const pant=job==='care'?0x284954:job==='valet'?0x312833:0x232e3b
 jobs[job]={title,base,dark,accent,light}
 for(let i of [1,3]){
 const key=job+i, n=title+' '+S[i]+' ',s=i===1?'01':'23',summer=i===1
 const main=summer&&!['info','valet','care','ship'].includes(job)?light:dark
 add(key+'T',0,'u',s,n+['재킷 셔츠','안내 블라우스','견장 셔츠','앞치마 튜닉','두 줄 조리복','조끼 셔츠','작업 반집업'][uniform.findIndex(x=>x[0]===job)],summer?'반팔':'니트',[main],accent,0,40,summer?2:5,{job,base,neck,open,light,arm:summer?1.097:.793,hem:.907})
 if(!summer)add(key+'O',2,'u',s,n+'긴팔 보온복',job==='ship'||job==='guard'?'패딩':'코트',[dark],accent,job==='ship'?6:0,65,job==='ship'||job==='guard'?16:10,{job,base,neck,open,light,arm:.789,hem:.874})
 add(key+'P',1,'u',s,n+'근무 바지','바지',[pant],accent,0,36,2,{job,leg:job==='ship'?'cargo':'crease',end:.113,cuff:.058})
 add(key+'S',3,'u',s,n+'근무화',summer?'단화':'부츠',[job==='chef'||job==='care'?0xd9ddd6:0x292a2e],job==='ship'?accent:0x777169,0,36,2,{job,shoe:summer?shoe:job==='care'?'velcro':'high',rise:summer?.095:.137})
 }
 if(['chef','guard','ship','valet','care'].includes(job))add(job+'Hat',6,'u',all,title+' 근무모','모자',[dark],accent,0,40,0,{job,kind:({chef:'chef',guard:'guard',valet:'pilot',ship:'cap',care:'band'})[job]})
 add(job+'H',4,'u',all,title+' 근무 머리','기본',hairPalette,ink,0,40,0,{job,원형:base})
}
// Closed ring strips. Each loop runs from +Z towards +X, progressing upwards.
// A part's binding is extra information for ci/17. Standard readers use its closest joint.
const tau=2*PI, sin=Math.sin,cos=Math.cos,abs=Math.abs, pow=(x,b)=>Math.sign(x)*Math.pow(abs(x),b)
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],unit=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)}
function tailor(){
 const list=[]
 function hull(J,C,loops,bind='',fabric=null){
  const n=loops[0].length,position=loops.flat(2),index=[]
  for(let l=1;l<loops.length;l++)for(let i=0;i<n;i++){
   const a=(l-1)*n+i,b=(l-1)*n+(i+1)%n
   index.push(a,b,b+n,a,b+n,a+n)
  }
  for(const e of [0,1]){
   const a=e?(loops.length-1)*n:0,c=position.length/3
   for(let k=0;k<3;k++){let x=0;for(let i=0;i<n;i++)x+=position[(a+i)*3+k];position.push(x/n)}
   for(let i=0;i<n;i++){let x=a+i,y=a+(i+1)%n;if(e)index.push(c,x,y);else index.push(c,y,x)}
  }
  const q={관절:J,position,index,색:C,bind}
  if(fabric)q.fabric=[sw.indexOf(fabric.무늬),fabric.간격,fabric.배색]
  list.push(q);return q
 }
 function lathe(j,c,rows,n=16,bind='',exp=1,fabric=null,warp=null,closeTop=false){
  const loops=rows.map(([y,w,d,x=0,z=0],i)=>Array.from({length:n},(_,k)=>{
   const a=tau*k/n,u=pow(sin(a),exp),v=pow(cos(a),exp),p=[x+w*u,y,z+d*v]
   return warp?warp(p,u,v,i):p
  }))
  // Hollow lining. The base and visor wrap the hair instead of closing through the head.
  if(j===2&&rows[0][1]>.075){
   const visor=rows[0][4]>.09
   if(visor)for(const row of loops)for(const p of row)p[2]=.106+(p[2]-.048)*.72/* 챙이 띠에서 떨어져 뜨지 않게 안으로 물림 */
   else{
    const inner=loops.slice().reverse().map(r=>r.map(([x,y,z])=>{
     const u=Math.max(.01,Math.hypot(x,z)),shrink=1-Math.min(.08,.0028/u)
     return [x*shrink,y,z*shrink]
    }))
    let l=loops.concat(inner)
    if(closeTop||rows.at(-1)[1]<.077){
     // The solid crown terminates well above the forehead.

     for(const p of inner[0])p[1]-=.0014
     const p=hull(j,c,loops,bind,fabric),q=hull(j,c,inner,bind,fabric)
     list.pop()
     const start=loops.length*n
     p.position.splice(start*3,3)
     p.index.splice(p.index.length-n*6,n*3)
     p.index=p.index.map(k=>k>start?k-1:k)
     p.position.push(...q.position.slice(0,-3));p.index.push(...q.index.slice(0,-3*n).map(k=>k+start+1))
     for(let i=0;i<n;i++){
      const a=i,b=(i+1)%n,r=2*start+1-n
      p.index.push(a,r+a,r+b,a,r+b,b)
     }
     return p
    }
    const q=hull(j,c,l,bind,fabric),off=(l.length-1)*n
    q.position.splice(-6);q.index.splice(-6*n)
    for(let a=0;a<n;a++){const b=(a+1)%n;q.index.push(a,a+off,b+off,a,b+off,b)}
    return q
   }
  }
  return hull(j,c,loops,bind,fabric)
 }
 function box(j,c,x,y,z,w,h,d,b='',round=.16,n=12){
  const r=Math.min(h*.24,w*.15)*round
  return lathe(j,c,[[y-h/2,w*.41,d*.45,x,z],[y-h/2+r,w/2,d/2,x,z],[y+h/2-r,w/2,d/2,x,z],[y+h/2,w*.41,d*.45,x,z]],n,b,.38)
 }
 function oval(j,c,x,y,z,w,h,d,b='',n=10){
  return lathe(j,c,[-1.48,-.82,-.29,.29,.82,1.48].map(a=>[y+sin(a)*h,w*cos(a),d*cos(a),x,z]),n,b)
 }
 function cord(j,c,path,r,b='',n=6,flat=1){
  let u
  const loops=path.map((p,i)=>{
   const t=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(i-1,0)]))
   if(!u)u=abs(t[2])<.89?[0,0,1]:[1,0,0]
   const v=unit(cross(t,u));u=unit(cross(v,t))
   return Array.from({length:n},(_,k)=>p.map((x,l)=>x+(v[l]*sin(k*tau/n)+u[l]*cos(k*tau/n)*flat)*r))
  })
  return hull(j,c,loops,b)
 }
 return {list,hull,lathe,box,oval,cord}
}
function extras(row,ctx){
 const {list,lathe,box,oval,cord}=tailor(),g=row.desc,k=g.kind,c=ctx.색,t=g.배색,v=mix(c,ink,.27)
 const y=ctx.나이<=6?.064:ctx.나이<=10?.044:g.job?.023:.014,scale=ctx.나이<=10?1+(y-.011)*2.8:1
 if(g.형==='모자'){
  // 모자 폭은 머리(머리카락 포함) 폭의 1.15배 안(광수 12/27: 5층 아이·순찰 직원 모자가 헬멧처럼 컸음). 넓은 조리모는 그대로
  const snug=k==='chef'?1:ctx.나이<8?.94:ctx.나이<=10?.9:g.job?.88:1
  const h=(a,w,d,z=0)=>[a+y,w*snug*scale*(ctx.나이<8?1.071:1.029),d*snug*scale*(ctx.나이<8?1.125:1.056),0,z]
  if(k==='chef'){
   // 넓은 조리모도 챙과 띠는 그대로 두고 꼭대기만 겉감·안감으로 닫는다.
   lathe(2,c,[h(1.591,.102,.119),h(1.66,.106,.124),h(1.68,.119,.138),h(1.728,.12,.14),h(1.746,.098,.117)],32,'',1,null,(p,u,v,i)=>{let f=i>1?1+.024*cos(14*Math.atan2(u,v)):1;return [p[0]*f,p[1],p[2]*f]},true)
   lathe(2,v,[h(1.644,.107,.126),h(1.65,.107,.126)],26)
  }else if(k==='band'){
   // 미화 모자: 위가 뚫린 띠였던 것(광수 27일 지적)을 꼭대기까지 덮는 작업모로. 띠·짧은 챙·뒤 여밈
   lathe(2,c,[h(1.6,.103,.121),h(1.64,.109,.13),h(1.676,.107,.129),h(1.708,.092,.113),h(1.73,.062,.078),h(1.741,.026,.033)],22,'',1,null,null,true)
   lathe(2,v,[h(1.592,.106,.125),h(1.612,.11,.131)],22)
   lathe(2,v,[h(1.594,.094,.058,.112),h(1.601,.098,.059,.112)],18,'',.86,null,p=>[p[0],p[1]+.13*(.18-p[2]),p[2]])
   box(2,t,0,1.65,.128,.036,.02,.008)
  }else if(k==='beret'){
   lathe(2,c,[h(1.61,.1,.118),h(1.632,.117,.128),h(1.669,.13,.14),h(1.705,.105,.11),h(1.729,.017,.018)],24,'',1,null,p=>[p[0]+.024*(p[1]-1.62-y)*9,p[1]-.19*p[0],p[2]])
   oval(2,v,.024,1.73+y,0,.012,.012,.012)
  }else{
   const knit=k==='pom'||k==='knit',uniform=k==='guard'||k==='pilot',sun=k==='sun'||k==='bucket'
   lathe(2,c,[h(1.598,.101,.119),h(1.622,.108,.128),h(1.661,uniform?.119:.1,.125),h(1.69,uniform?.114:.081,uniform?.132:.097),h(knit?1.753:1.723,uniform?.106:.025,uniform?.124:.034),...(uniform?[h(1.733,.076,.09),h(1.737,.03,.036)]:[])],24,'',1,null,null,uniform/* 보안·발렛 정모도 꼭대기를 막음 */)
   lathe(2,knit?v:uniform?ink:c,[h(1.596,.107,.127),h(1.604,.111,.132),h(knit?1.645:1.625,.11,.13)],24)
   if(sun)lathe(2,c,[h(1.565,.161,.183),h(1.573,.163,.185),h(1.607,.107,.128)],28)
   if(!knit&&!sun)lathe(2,uniform?ink:v,[h(1.585,.099,.065,.113),h(1.593,.104,.066,.113)],22,'',.86,null,p=>[p[0],p[1]+.13*(.18-p[2]),p[2]])
   if(k==='pom')oval(2,t,0,1.763+y,0,.036,.035,.036)
   if(uniform)box(2,t,0,1.643,.13,.043,.012,.008)
   if(sun||knit)lathe(2,t,[h(1.612,.112,.134),h(1.62,.112,.134)],24)
  }
 }
 if(k==='muff'){
  lathe(21,c,[[1.329,.119,.126],[1.372,.128,.131],[1.426,.106,.101],[1.447,.093,.092]],22)
  box(1,c,-.035,1.28,.144,.074,.204,.028,'body')
  for(let i of [0,1])box(1,t,-.035,1.202+i*.016,.16,.074,.008,.005,'body')
 }
 if(row.which===5&&ctx.상태!=='팔걸이'){
  const gradeStrap=u=>1.409-(u-.066)*.40
  const back=g.형==='배낭',little=k==='mini'||k==='pouch',x=back?0:.072,z=back?-.175:.164,h=back?1.155:1.014
  if(back){
   for(let s of [-1,1])cord(1,v,[[s*.092,1.04,-.19],[s*.155,1.061,-.037],[s*.117,1.156,.117],[s*.093,1.3,.128],[s*.11,gradeStrap(.11),.056],[s*.111,gradeStrap(.111),-.048],[s*.1,1.306,-.154]],.017,'body',8,.5)
   cord(1,v,[[-.042,1.288,z],[-.028,1.336,z],[.028,1.336,z],[.042,1.288,z]],.009,'body')
  }else cord(1,v,[[-.106,1.338,-.111],[-.102,1.389,-.032],[-.099,1.379,.069],[-.038,1.277,.146],[.034,1.154,.151],[.078,1.055,.166]],.015,'body',8,.36)
  const w=little?.185:back?.257:.214,hh=little?.152:back?.297:.141,d=back?.131:.081,a=back?-1:1
  box(1,c,x,h,z,w,hh,d,'body',.86,18)
  box(1,v,x,h-hh*.18,z+a*d*.49,w*.84,hh*.44,.042,'body',.48)
  box(1,t,x,h-hh*.05,z+a*(d*.5+.023),w*.75,.009,.006,'body')
  if(k==='roll')oval(1,mix(c,t,.35),0,h+.132,z,.136,.043,.064,'body')
  if(k==='school'||k==='mini')for(let s of [-1,1])box(1,t,x+s*w*.25,h+.023,z+a*(d*.5+.021),.025,.055,.014,'body')
 }
 return list
}
// No shell beneath a closed jacket. Its inset, neckline and sleeves share one skinned surface.
// K2. Slope is measured after build and stature are applied. The end is a tangent arc.
// Original hip, hand, shoulder sockets, head and face remain the engine's own data.
const grades={
 guest_21:[110,.8876,25.6],guest_22:[120,.8817,27],guest_23:[139,.8994,32.5],
 guest_24:[139,.8817,31.7],guest_26:[160.9,.8994,36.6],guest_27:[173.6,1,45.4]
}
function shoulder(set,opt={}){
 const m=G.STAFF6_DATA?.models?.[set.person]||G.STAFF6_FAMILY?.models?.[set.person]
 const [cm,w,width]=grades[set.person]||[m?.h||170,m?.W0||1,null]
 const h=opt.stature||cm/170,B=opt.build||w
 const g=set.outer||set.top,thick=g.형==='패딩'?.025:.015
 const d=Math.min(g.두께,thick/Math.max(1,h*B,h))
 const angle=PI*23.5/180,slope=Math.tan(angle),neck=.066
 const base=width?width*.005/(w*cm/170)-.0105:.211
 const edge=base+.50*d,rad=Math.min(.057,(edge-.145)*B*.83),xc=edge*B-rad
 const tangent=(xc+rad*sin(angle))/B,top=1.411+.16*d
 const y=x=>top-(x-neck)*slope*B
 const yc=y(tangent)-rad*cos(angle)
 const arc=t=>[(xc+rad*sin(t))/B,yc+rad*cos(t)]
 return {d,h,B,neck,edge,rad,xc,tangent,yc,top,y,arc,angle,base}
}
// Refit only the cloth vertices of the existing seated infant. Never move the skeleton or skin.
function babyY(x,y,z){
 const a=abs(x),slope=Math.tan(PI*23.5/180),xc=.0665,r=.047
 const t=xc+r*sin(PI*23.5/180),neck=.05,yn=.2685,y0=yn-(t-neck)*slope-r*cos(PI*23.5/180)
 if(a<.039||a>.114||y<.196)return y
 const ref=[[.039,.272],[.046,.272],[.05125,.2676875],[.0775,.2596875],[.096,.245],[.103,.232],[.110,.22],[.114,.201]]
 const j=Math.max(1,ref.findIndex(k=>k[0]>=a)),[l,h]=ref[j-1],[u,v]=ref[j]
 const before=h+(v-h)*(a-l)/(u-l)
 const target=a<t?yn-(a-neck)*slope:y0+Math.sqrt(Math.max(0,r*r-(a-xc)**2))
 const factor=clamp((a-.039)/.011)*clamp((y-.196)/.031)*clamp((.062-abs(z))/.038)
 return y+(target-before)*factor
}

function bodice(T,set,opt){
 const grade=shoulder(set,opt)
 const {lathe,box,cord,oval}=T,g=set.outer||set.top,c=g.색,a=g.배색,inner=set.top.색,d=grade.d
 const job=g.job,summer=set.season==='여름'||set.season==='봄',neck=g.neck,op=g.open,bel=g.belly
 const trim=mix(c,ink,.31),pale=mix(c,white,.52),rib=mix(c,ink,.2)
 const cuff=g.arm||.79,hem=g.hem||.91,bar=g.band||op==='baseball',puff=op==='puff'
 const w0=opt.carrier?.149:.154+d*.75,R=opt.carrier?.11:.112+d*.85
 const belly=y=>bel?.104*Math.exp(-(((y-1.066)/.15)**2)):0
 const scale=y=>1-.078*Math.exp(-(((y-1.088)/.099)**2))+(bel?.13*Math.exp(-(((y-1.024)/.164)**2)):0)
 function row(y,w=w0*scale(y),dep=R,z=-.004){let q=belly(y);return [y,w,dep+q*.5,0,z+q*.5]}
 const lower=hem+(bar?.028:.012)
 let rows=[row(hem,w0*(bar?1.016:1.072),R*1.008),row(lower,w0*1.044,R)]
 if(puff){
  const m=Math.max(4,Math.round((1.339-lower)/.082)),s=(1.339-lower)/m
  for(let j=0;j<m;j++)for(let f of [.19,.53,.84,1]){
   const y=lower+(j+f)*s,r=sin(f*PI)*.011
   rows.push(row(y,w0*(.94+Math.max(0,1-y)*.34)+r,R-.004+r))
  }
 }else for(let y of [.884,.921,.952,1.005,1.063,1.125,1.18,1.236,1.296,1.332])if(y>lower+.004)rows.push(row(y,Math.max(w0*scale(y),y>1.2?w0*1.035:0),R*(y>1.2?1.048:1)))
 for(const u of [.163,.155,.145,.135,.125,.115,.105,.095,.086,.076,grade.neck]){
  const y=grade.y(u)
  if(y>rows.at(-1)[0]+.001)rows.push(row(y,u,.053+(R*.873-.053)*(u-grade.neck)/(.163-grade.neck)))
 }
 const exp=.85,front=(x,y,e=.005)=>{
  const i=rows.findIndex(r=>r[0]>=y),v=rows[i<0?rows.length-1:i],u=rows[Math.max(0,(i<0?rows.length-1:i)-1)]
  const t=clamp((y-u[0])/(v[0]-u[0]||1)),l=k=>u[k]+t*(v[k]-u[k])
  return l(4)+l(2)*Math.pow(Math.max(.012,1-(abs(x)/l(1))**(2/exp)),exp/2)+e
 }
 const pt=(x,y,e)=>[x,y,front(x,y,e)]
 const strip=(col,ps,r=.005,e=.006,flat=.57)=>cord(1,col,ps.map(p=>pt(...p,e)),r,'body',8,flat)
 function panel(col,x0,x1,y0,y1,off=.004){
  const n=6,Q=[]
  const ys=[y0,...rows.map(r=>r[0]).filter(y=>y>y0+.003&&y<y1-.003),y1]
  for(let y of ys){
   let h=typeof x0==='function'?x0(y):x0,l=typeof x1==='function'?x1(y):x1
   const ring=[]
   for(let k=0;k<=n;k++)ring.push(pt(h+(l-h)*k/n,y,off))
   for(let k=n;k>=0;k--)ring.push(pt(h+(l-h)*k/n,y,off-.004))
   Q.push(ring)
  }
  T.hull(1,col,Q,'body')
 }
 const button=(x,y,C=a,r=.008)=>oval(1,C,x,y,front(x,y,.011),r,r,.005,'body',8)
 lathe(1,c,rows,32,'body',exp,g.yoke?null:g).k2='torso'
 if(g.yoke)lathe(1,c,[row(1.228,.16,R*1.07),row(1.299,.163,R*1.069),row(1.333,.161,R*1.062)],28,'body',exp,g)
 if(bar)lathe(1,rib,[row(hem-.004,w0*1.015,R*1.008),row(lower,w0*1.049,R*1.013)],24,'body',exp)
 if(bel){lathe(1,trim,[row(1.207,w0*1.06,R*1.07),row(1.231,w0*1.055,R*1.066)],24,'body',exp);for(let s of [-1,1])oval(1,a,-.063+s*.014,1.218,front(-.065,1.216,.018),.019,.012,.009,'body')}
 for(let s of [-1,1]){
  const j=s<0?9:12,x=.169*s,b='arm',ar=.042+d*.45
  const sr=(y,k=1,o=0,z=0)=>[y,ar*k,(ar+.006)*k,x+o*s,-.004+z]
  const sh=g.raglan?a:op==='baseball'?a:job&&summer&&['valet','care','ship','info'].includes(job)?g.light:c
  let sl=[sr(cuff,.864),sr(cuff+.019,.952)]
  if(puff){
   for(let i=0;i<6;i++)for(let f of [.16,.51,.87,1])sl.push(sr(cuff+.02+(i+f)*(1.308-cuff-.02)/6,1+.15*sin(f*PI)))
  }else for(let y of [.868,.936,.966,.991,1.015,1.036,1.057,1.08,1.106,1.169,1.223,1.277,1.314])if(y>cuff+.022)sl.push(sr(y,g.puff?1.25:1+(y-1)*.18))
  // A section through the outer meridian. Curved to a vertical tangent before the arm.
  const tip=grade.edge, stop=grade.yc,start=Math.min(1.255,stop-.031)
  sl=sl.filter(r=>r[0]<start)
  const full=tip-.169
  sl.push([start,full*.977,ar+.008,x,-.004])
  const sections=[]
  for(let i=0;i<=9;i++){
   const t=PI*.5+(grade.angle-PI*.5)*i/9,[u,y]=grade.arc(t)
   const w=(u-.169)*.49+full*.51
   sl.push([y,w,(ar+.009)*(1-.15*i/9),s*(u-w),-.004])
   sections.push([u,y])
  }
  for(let i=1;i<=7;i++){
   const a=i/7,u=grade.tangent+(.106-grade.tangent)*a
   const w=(sl.at(-1)[1]*(1-a*.22))*(1-.19*a)
   const y=grade.y(u)
   sl.push([y,w,(ar+.008)*(.85-.58*a),s*(u-w),-.004])
   sections.push([u,y])
  }
  const cloth=lathe(j,sh,sl,20,b,1,g.raglan||job||op==='baseball'?null:g)
  cloth.k2='sleeve'
  lathe(j,job==='guard'||op==='baseball'||neck==='polo'||g.band?a:mix(sh,ink,.175),[sr(cuff-.004,.908),sr(cuff+.011,.99),sr(cuff+.027,1.034)],16,b)
  if(cuff>.842){
   // The summer forearm is a continuation of the original wrist, with the body's own skin swatch.
   lathe(j,opt.skin,[sr(.771,.52,-.002),sr(.79,.594),sr(.839,.67),sr(.952,.812),sr(1.003,.826),sr(1.036,.78),sr(1.075,.79),sr(1.135,.824),sr(1.2,.831)].filter((r,i)=>i<3||r[0]<cuff+.081),16,b)
  }
  if(job==='ship'||job==='guard'){
   lathe(j,job==='ship'?0xe8e7cd:a,[sr(1.182,1.073),sr(1.211,1.073)],16,b)
   if(job==='guard')cord(1,ink,[[s*.079,grade.y(.079)+.001,.003],[s*.122,grade.y(.122)+.001,.003],[s*.156,grade.y(.156)+.001,.003]],.007,'body',8,3)
  }
 }
 const bandcol=neck==='polo'||neck==='camp'?job?trim:a:neck==='v'&&!job?inner:rib
 lathe(21,bandcol,[[1.378,.089,.079],[1.403,.086,.074],['zip','high','chef','hood'].includes(neck)?[1.453,.076,.069]:[1.421,.071,.065]],22,'neck')
 if(neck==='hood')oval(1,trim,0,1.341,-.107,.147,.111,.078,'body',18)
 if(['v','camp','lapel','polo','sail','round','petal'].includes(neck)){
  let lap=neck==='lapel'||neck==='v'||neck==='sail',end=lap?1.217:1.308
  if(lap)panel(job?white:inner,y=>-.003-(y-end)*.365,y=>.003+(y-end)*.365,end,1.396)
  for(let s of [-1,1]){
   if(neck==='petal'||neck==='round')oval(1,a,s*.04,1.365,.079,.046,.032,.022,'body')
   else if(lap)strip(job==='info'?a:neck==='sail'?a:trim,[[.072*s,1.384],[s*.081,1.355],[s*.055,1.331],[s*.066,1.32],[s*.012,1.231],[0,end]],.014,.009)
   else strip(bandcol,[[s*.066,1.396],[s*.059,1.365],[s*.041,1.325],[s*.021,1.36],[s*.004,1.375]],.015,.008)
  }
 }
 if(op==='scarf'){
  for(let s of [-1,1])strip(a,[[.056*s,1.387],[-.021,1.351],[-.028+s*.022,1.295]],.017,.02)
  button(-.021,1.347,milk,.013)
 }
 const start=Math.max(hem+.037,g.half?1.219:0),end=neck==='lapel'||neck==='v'?1.201:1.347
 if(op||g.placket||g.half){
  let z=['zip','puff','fleece','safety'].includes(op)||g.half
  let stop=!op&&g.placket===3?1.217:start
  if(op!=='apron'&&op!=='chef'){
   panel(z?mix(ink,c,.27):trim,-.008,.008,stop,end,.006)
   if(z){strip(milk,rows.filter(r=>r[0]>stop&&r[0]<end).map(r=>[0,r[0]]).concat([[0,end],[0,end+.008]]),.002,.011);box(1,a,.003,end-.022,front(0,end-.022,.014),.012,.039,.009,'body')}
   else if(op==='toggle')for(let y of [1.03,1.159,1.286]){strip(ink,[[-.06,y],[0,y],[.06,y]],.006,.01);oval(1,a,0,y,front(0,y,.016),.034,.009,.009,'body')}
   else for(let x of op==='double'?[-.048,.048]:[0])for(let j=0;j<(g.placket||4);j++)button(x,stop+.016+(end-stop-.028)*j/((g.placket||4)-1),job?a:op?mix(a,ink,.27):milk)
  }
 }
 if(op==='chef'){
  panel(mix(c,ink,.08),-.061,.061,hem+.02,1.356)
  strip(a,[[-.063,hem+.025],[-.063,1.15],[-.063,1.316],[.039,1.38]],.004,.012)
  for(let s of [-1,1])for(let j=0;j<5;j++)button(s*.048,.987+j*.08,0x493d32)
 }
 if(op==='safety'){
  for(let s of [-1,1]){panel(a,s<0?-.116:.074,s<0?-.074:.116,hem+.07,1.354,.008);panel(0xdfe2d4,s<0?-.106:.084,s<0?-.084:.106,hem+.07,1.354,.012)}
  for(let y of [1.034,1.091])lathe(1,y<1.08?a:0xe8e4d8,[row(y,w0*.977,R+.006),row(y+.026,w0*.977,R+.006)],24,'body',exp)
 }
 if(op==='apron'){
  panel(trim,-.122,.122,hem+.008,1.231,.009)
  for(let s of [-1,1])strip(trim,[[s*.1,1.201],[s*.09,1.294],[s*.109,1.361]],.023,.011)
  panel(a,-.127,.127,1.106,1.121,.016)
 }
 if(job&&job!=='chef'){
  panel(white,.042,.109,1.239,1.27,.019)
  panel(a,.047,.056,1.244,1.267,.024);panel(ink,.061,.101,1.25,1.256,.024)
 }
 if(g.pocket===1||op==='truck'||op==='guard'||op==='field')for(let s of g.pocket===1?[1]:[-1,1]){
  let x=.079*s;panel(trim,x-.037,x+.037,1.142,1.226,.007);panel(job?ink:pale,x-.038,x+.038,1.207,1.226,.012)
 }
 if(g.pocket===3||op==='apron')panel(rib,-.096,.096,hem+.031,1.072,.017)
 else if(op&&op!=='chef')for(let s of [-1,1])strip(trim,[[s*.104,hem+.142],[s*.092,hem+.111],[s*.067,hem+.058]],.009,.012)
}
function lower(T,set,opt){
 const {lathe,box,cord,oval}=T,g=set.bottom,F=set.shoes,c=g.색,f=opt.inks42?-1:F.색,a=g.배색,r=opt.inks42?-2:F.배색
 const end=Math.max(g.end,F.rise-.015),b=g.cuff,sole=['loafer','strap','hike'].includes(F.shoe)?(opt.inks42?-3:mix(f,ink,.58)):0xe9e5da
 // One continuous trouser mesh. Above the inseam both leg loops share a single waistband.
 const pants={관절:0,position:[],index:[],색:c,bind:'tailored',fabric:[sw.indexOf(g.무늬),g.간격,g.배색]}
 const vertex=(...p)=>{pants.position.push(...p);return pants.position.length/3-1}
 const join=(a,b,rev=false)=>{
  for(let i=0;i<a.length;i++){
   const u=(i+1)%a.length
   if(rev)pants.index.push(a[i],b[u],a[u],a[i],b[i],b[u])
   else pants.index.push(a[i],a[u],b[u],a[i],b[u],b[i])
  }
 }
 const cap=(ring,x,y,z,reverse)=>{
  const a=vertex(x,y,z)
  ring.forEach((k,i)=>{const t=ring[(i+1)%ring.length];pants.index.push(...(reverse?[a,t,k]:[a,k,t]))})
 }
 let upper=[]
 for(let y of [.789,.822,.87,.901,.934]){
  const w=y<.8?.156:y<.9?.153:.143,d=y<.8?.091:y<.9?.097:.088
  const a=Array.from({length:32},(_,i)=>{
   let z=i*PI/16,u=pow(sin(z),.878),v=pow(cos(z),.878)
   return vertex(w*u,y-(y===.789?.009*(1-abs(u)):0),d*v-.004)
  })
  if(upper.length)join(upper.at(-1),a)
  upper.push(a)
 }
 cap(upper.at(-1),0,.934,-.004,false)
 const center=[-.048,-.004,.04].map(z=>vertex(0,.762,z))
 T.list.push(pants)
 for(let s of [-1,1]){
  const j=s<0?3:6,x=.086*s,J=j+2,l='leg',boot=F.rise>.13
  const row=(y,w,z=0,d=1.13)=>[y,w,w*d,x,z]
  const profile=[row(end,b),row(end+.023,b*1.012)]
  for(let y of [.153,.194,.235,.318,.398,.421,.443,.468,.493,.518,.544,.564,.634,.702,.758,.799,.832,.858,.895,.913])if(y>end+.026){
   const w=y>.87?.058:y>.81?.067:y<.421?b*(1+.11*sin((y-.132)*11)):y<.565?Math.max(b,.061):Math.max(.059+(y-.564)*.067,b)
   profile.push(row(y,w,y>.7?-.004:.002,1.16))
  }
  let prev
  for(const [y,w,d,xx,z] of profile.filter(q=>q[0]<.785)){
   const ring=Array.from({length:20},(_,i)=>{
    const angle=(-.355+i*.10)*PI
    return vertex(xx+s*w*pow(sin(angle),.888),y,z+d*pow(cos(angle),.888))
   })
   if(prev)join(prev,ring,s<0)
   else cap(ring,x,y,z,s>0)
   prev=ring
  }
  const ring=Array.from({length:17},(_,i)=>upper[0][(32+s*i)%32]).concat(center)
  join(prev,ring,s<0)

  if(['turn','jog','snow','short','bib'].includes(g.leg))lathe(j,mix(c,white,g.leg==='turn'?.27:.095),[row(end-.005,b*1.04),row(end+.035,b*1.079)],18,l,.885)
  if(g.leg==='cargo'){
   box(j,mix(c,ink,.14),x+s*.069,.682,0,.024,.123,.119,l)
   box(j,mix(c,milk,.18),x+s*.077,.728,0,.021,.031,.126,l)
  }
  if(g.leg==='line'||g.leg==='crease'){
   const path=profile.filter(q=>q[0]<.77).map(([y,w,d,xx,z])=>g.leg==='line'?[xx+s*w,y,z]:[xx,y,z+d])
   cord(j,g.leg==='line'?a:mix(c,ink,.28),path,g.leg==='line'?.007:.0025,l)
  }
  if(g.leg==='bib'&&!set.outer){
   const band=[[s*.074,.908,.107],[s*.068,1.115,.121],[s*.102,1.301,.102],[s*.116,1.38,.051],[s*.108,1.365,-.088],[s*.068,.911,-.121]]
   cord(1,c,band,.02,'body',8,.52);oval(1,brass,s*.074,1.105,.136,.01,.01,.005,'body')
  }
  if(end>F.rise-.002){
   let trim=Math.min(.225,end+.008)
   if(end>.273)lathe(j,opt.skin,[row(.155,.041),row(.25,.044),row(.325,.052),row(.41,.049),row(.492,.049),row(.56,.051)].filter(q=>q[0]<=end+.08),16,l)
   lathe(j,white,[row(.073,.036),row(.101,.038),row(Math.max(.108,trim),.04)],16,l)
   if(trim>.138)lathe(j,r,[row(trim-.024,.04),row(trim-.014,.041)],16,l)
  }
  const rise=F.rise, form=F.shoe,wide=form==='runner'?.064:.06,front=.055,seg=20
  const shoe=(y,w,d,z=front)=>[y,w,d,x,z]
  lathe(J,sole,[shoe(.001,wide*.94,.124),shoe(.011,wide,.132),shoe(.026,wide,.131),shoe(.032,wide*.95,.13)],seg,'',.75)
  lathe(J,f,[shoe(.029,wide*.982,.131),shoe(.049,wide*.966,.127),shoe(.067,wide*.91,.119,.049),shoe(.081,wide*.872,.086,.024),shoe(.096,wide*.846,.066,.001)],seg,'',.77)
  if(boot){
   lathe(j+1,f,[row(.08,.058,0,1.18),row(.11,.056),row(rise-.014,Math.max(b,.054)+.006),row(rise,Math.max(b,.054)+.009)],18,'shin')
   lathe(j+1,form==='fur'?milk:r,[row(rise-.023,Math.max(b,.054)+.011),row(rise+.003,Math.max(b,.054)+.012)],18,'shin')
  }
  if(form==='toe'||form==='runner')oval(J,r,x,.052,.146,.052,.022,.043)
  if(form==='loafer'||form==='strap'||form==='slip')box(J,r,x,.081,.072,.09,form==='slip'?.007:.012,.023)
  if(['velcro','lace','snow','high','runner','hike'].includes(form)){
   for(let i=0;i<(form==='velcro'?2:4);i++){
    const z=.048+.018*i,y=.099-.0055*i
    cord(J,r,[[x-.039,y-.012,z],[x,y,z+.005],[x+.039,y-.012,z]],form==='velcro'?.008:.0035)
   }
   if(form==='runner'||form==='high')for(let m of [0,.026])cord(J,r,[[x+s*.057,.037,.082+m],[x+s*.054,.067,.039+m]],.005)
  }
 }
 if(g.leg==='bib'&&!set.outer)box(1,c,0,1.01,.12,.17,.22,.029,'body')
}
function resolve(spec={}){
 const season=spec.season||W.season(),i=S.indexOf(season),age=spec.age??(spec.job?32:({b:1,e:70,p:31,a:35,c:8}[spec.group]??8)),seed=spec.id??1,job=spec.job,who=spec.job?'u':spec.group||(age<=1?'b':age<=18?'c':age>=60?'e':'a')
 if(i<0)throw Error('계절')
 if((who==='c'||who==='b')&&spec.guardian==null)throw Error('어린이에게 보호자 번호가 필요합니다')
 const choose=(a,k)=>a[W.hash(seed+'/'+k)%a.length]
 let keys=[],person=spec.body
 if(job){
  if(!jobs[job])throw Error('직종 '+job)
  let b=job+(i<2?1:3)
  keys=[b+'T',b+'P',i>=2?b+'O':null,b+'S',job+'H',null,index[job+'Hat']?job+'Hat':null]
  person=person||jobs[job].base
 }else if(who==='b'){
  keys=['baby'+i,'bLeg'+i,i===3?'bWrap':null,'bootie'+i,'bHair'];person='baby'
 }else if(who==='c'){
  const p=spec.pick||[],group=age<=8?'t':'y'
  for(let n=0;n<7;n++){
   let options=ledger.filter(row=>row.which===n&&[group,'c'].includes(row.who)&&row.계절.includes(season)&&age>=row.item.나이[0]&&age<=row.item.나이[1])
   const best=options.filter(q=>n===3?i===3?q.desc.형==='부츠':q.desc.형!=='부츠':
    n===2&&i!==3?q.desc.형!=='패딩':n===0&&i===1?q.desc.형==='반팔':n===6&&i===3?q.desc.형==='목도리':true)
   if(best.length)options=best
   if(n===2&&i===1||n===5&&W.hash('bag'+seed)%3===1||n===6&&i!==3&&W.hash('cap'+seed)%2)options=[]
   keys.push(n in p?p[n]:choose(options,'item'+n)?.key)
  }
  if(!p[4]){
   const sex=spec.sex||choose(['M','F'],'profile')
   const face=age<=6?'h21':age<=8?'h22':age<=12?(sex==='M'?'h23':choose(['h24','h11'],'face')):(sex==='M'?choose(['h2','h12'],'face'):'h3')
   const existing=person&&Object.values(index).find(o=>o.which===4&&o.desc.원형===person)
   keys[4]=existing?.key||face
  }
  person=person||index[keys[4]].desc.원형
 }else{
  let ref=who==='e'?choose(['h6','h7','h16','h20'],'elder'):who==='p'?'h26':spec.sex==='M'?'h27':'aHair'
  keys=[who+'T'+i,who+'P',i===1?null:who+'O'+i,who+(i===3?'B':'S'),ref]
  person=person||index[ref].desc.원형
 }
 const out={seed,season,age,person,job,who,guardian:spec.guardian,carrier:!!spec.carrier,unit:spec.unit,ids:[]}
 keys.forEach((key,j)=>{
  if(!key)return
  const row=index[key]
  if(!row||row.which!==j||!row.계절.includes(season))throw Error('K34 '+season+' '+key)
  const 색=spec.colors?.[j]??choose(row.색,'dye'+j)
  const form=spec.names40?{...row.desc,id:row.id,색,칸:W.get(row.id).칸,parts:[]}:
   W.shape(row.id,{seed,나이:age,계절:season,색,상태:spec.state||'착용'})
  out[['top','bottom','outer','shoes','hair','bag','hat'][j]]=form
  out.ids.push(row.id)
 })
 return out
}
function cut(set,opt={}){
 const T=tailor()
 if(set.who==='b')return []
 const opts={skin:0xd9ab8d,carrier:set.carrier,...opt}
 bodice(T,set,opts);lower(T,set,opts)
 if(set.person==='guest_21'&&!set.hat){
  const h=set.hair.색
  T.lathe(2,h,[[1.638,.124,.149,0,.012],[1.681,.119,.128,0,.012],[1.709,.105,.114,0,.009],[1.737,.079,.086,0,.004],[1.755,.032,.035,0,.004]],24)
 }
 if(set.bag&&!set.carrier)T.list.push(...set.bag.parts)
 if(set.hat)for(const p of set.hat.parts){
  if(p.관절===2&&['guest_21','guest_22'].includes(set.person)){
   const f=set.person==='guest_21'?1.063:1.032
   T.list.push({...p,position:p.position.map((v,i)=>i%3===1?v+.004:v*f)})
  }else T.list.push(p)
 }
 return T.list
}
// Resolve a complete family/staff list once, before animation starts.
// Fixed source faces stay on their own rig. Staff take turns through available originals.
const variants=['brand','security','desk','guest_12','guest_01','guest_02','guest_03','guest_27','clean','guest_26','tech','guest_07','guest_06','guest_20','office','cinema','guest_04','guest_05']
function signature(q){
 return [q.person,q.unit||'',q.carrier?1:0,...['top','bottom','outer','shoes','hair','bag','hat'].map(k=>{
  const p=q[k];return !p?'-':(k==='hair'?q.person:p.id)+'#'+p.색
 })].join('/')
}
function roster(specs,season=W.season()){
 const people=new Map(),used=new Set(),byJob={},out=new Map()
 for(const spec of specs){
  if(spec.id==null||people.has(spec.id))throw Error('고유 사람 번호 필요')
  people.set(spec.id,spec)
 }
 for(const spec of [...specs].sort((a,b)=>String(a.id)<String(b.id)?-1:1)){
  const minor=spec.group==='b'||spec.group==='c'||(spec.age??20)<19&&!spec.job
  if(minor){
   const adult=people.get(spec.guardian)
   if(!adult||adult===spec||adult.group==='b'||adult.group==='c'||(adult.age??0)<19)throw Error('같은 명단에 성인 보호자 필요 '+spec.id)
  }
  let body=spec.body
  if(!body&&spec.job){
   const pool=[...new Set([jobs[spec.job].base,...variants])],n=byJob[spec.job]||0
   body=pool[n%pool.length];byJob[spec.job]=n+1
  }
  if(!body&&spec.group==='p')body=chooseBody(['guest_26','guest_01','guest_03','guest_05'],spec.id)
  if(!body&&spec.age>=60)body=chooseBody(spec.sex==='F'?['guest_06','guest_17']:spec.sex==='M'?['guest_16','guest_07','guest_20']:['guest_06','guest_07','guest_16','guest_20'],spec.id)
  const look=resolve({...spec,body,season})
  const hair=look.hair.색
  let key=signature(look)
  for(let attempt=1;used.has(key)&&attempt<8192;attempt++){
   const h=W.hash([spec.id,attempt].join('.'))
   if(look.who==='b'){
    look.top.색=mix(look.top.색,h&0xffffff,.075)
   }else{
    const shade=rgb(hair).map((v,i)=>clamp(v+((h>>>(i*8))%25)-12,9,204))
    look.hair.색=shade.reduce((a,b)=>a*256+b,0)
   }
   key=signature(look)
  }
  if(used.has(key))throw Error('외양 조합 소진 '+spec.id)
  used.add(key);out.set(spec.id,look)
 }
 return out
}
function chooseBody(list,id){return list[W.hash(String(id)+'-body')%list.length]}

const counts=parts=>parts.reduce((n,p)=>n+p.index.length/3,0)
// Separate uniform fit from the individual shoe palette. Negative markers
// are private to this path and are consumed before any part is registered.
function staff42(d){
 const grade=shoulder(d),top=d.outer||d.top,shoe=d.shoes,opts={skin:0xd9ab8d,carrier:false,inks42:true}
 const torso={key42:JSON.stringify(['KT',top.id,top.색,d.top.색,grade.base,grade.B,grade.d,d.season]),make42(){
  const t=tailor();bodice(t,d,opts);return t.list
 }}
 const legs={key42:JSON.stringify(['KB',d.bottom.id,d.bottom.색,shoe.id,!!d.outer]),
  inks42:[0,shoe.색,shoe.배색,mix(shoe.색,ink,.58)],make42(){
   const t=tailor();lower(t,d,opts)
   for(const p of t.list)if(p.색<0){p.tint=-p.색;p.색=0}
   return t.list
  }}
 const jobs=[torso,legs]
 if(d.hat){
  const h=d.hat
  jobs.push({key42:JSON.stringify(['KH',h.id,h.색]),make42(){
   return W.shape(h.id,{seed:d.seed,나이:d.age,계절:d.season,색:h.색,상태:'착용'}).parts
  }})
 }
 return jobs
}
G.ANS_WEAR34_K={staff42,version:34,revision:2,shoulder,babyY,roster,signature,ledger,index,jobs,resolve,cut,counts,tailor,mix,slot}
})(typeof window==='undefined'?globalThis:window)
