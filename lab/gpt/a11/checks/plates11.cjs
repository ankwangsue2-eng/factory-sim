const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const home=path.resolve(__dirname,'..'),url=pathToFileURL(home+'/').href
const heading=(section,title,note)=>'<header><div class=line><div class=brand>AN’S <em>CINEMA</em></div><b>11　/　'+section+'</b></div><h1>'+title+'</h1><p>'+note+'</p></header>'
const foot=text=>'<footer>'+text+'<span>AN’S　 ·　 2026.12</span></footer>'
const style='<base href="'+url+'"><style>'+
'@font-face{font-family:A;src:url(B5/src/P.woff2) format("woff2");font-weight:100 900}*{box-sizing:border-box}body{margin:0;background:#f4f1e9;color:#182438;font:24px/1.38 A,sans-serif;word-break:keep-all}'+
'header{background:#152338;color:white;padding:44px 58px 40px;border-top:9px solid #c09e63}.line,footer{display:flex;align-items:center;justify-content:space-between}.line{color:#e1cba0;font-size:20px;letter-spacing:3px}.brand{font:38px Georgia,serif;letter-spacing:6px}em{font:20px Georgia,serif;letter-spacing:4px}h1{font-size:60px;line-height:1.07;margin:32px 0 15px;letter-spacing:-2.1px}p{margin:0;color:#d1d7e1;font-weight:430;font-size:25px}'+
'main{padding:12px 58px 40px}.cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}.cols>strong{letter-spacing:2px;font-size:22px;color:#655c4c;padding:16px 0;border-bottom:2px solid #aa916a}img{width:100%;display:block}h2{font-size:32px;margin:30px 0 15px;letter-spacing:-.8px;line-height:1.3}h2 i{display:inline-block;margin-right:24px;font:italic 32px Georgia;color:#986630}small{font-size:22px;color:#58616d;font-weight:480;letter-spacing:0;margin-left:24px}footer{font-size:20px;letter-spacing:.2px;border-top:1px solid #b6b1a6;padding:28px 58px;color:#545e69}'+
'.person{display:grid;grid-template-columns:286px 1fr;gap:23px;border-bottom:1px solid #c3bcab;padding:36px 0}.person:last-child{border:0;padding-bottom:0}.person h2{font-size:34px;margin:19px 0}.person p{color:#5a6270;line-height:1.6;font-size:23px}.person b{font:italic 53px Georgia;color:#976a35;display:block;margin-top:3px}.person strong{display:block;margin-top:36px;color:#946036;font-size:19px;letter-spacing:1px}</style>'
const pic=(k,tag='a11')=>'<img src="comparisons/'+tag+'/'+k+'.jpg">'
const comparison=(section,title,note,rows)=>heading(section,title,note)+'<main><div class=cols><strong>10차　/　변경 전</strong><strong>11차　/　변경 후</strong></div>'+rows.map(([k,title,caption],i)=>'<h2><i>0'+(i+1)+'</i>'+title+'<small>'+caption+'</small></h2><div class=cols>'+pic(k,'a10')+pic(k)+'</div>').join('')+'</main>'+foot('동일 카메라 · 1280 × 800 원본은 01_Compare.html에서 확인할 수 있습니다.')
async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--disable-gpu','--disable-background-networking']})
 try{
  const pg=await b.newPage({viewport:{width:1780,height:950}})
  const errors=[]
  pg.on('pageerror',e=>errors.push(e.message))
  await pg.goto(url+'01_Compare.html')
  await pg.waitForFunction(()=>document.querySelectorAll('#tiles a').length===65,null,{timeout:4000})
  await pg.locator('#mode').click()
  if(await pg.locator('#bar').isHidden())throw Error('comparison slider')
  await pg.locator('#cat').selectOption('관객 근접')
  await pg.locator('#next').click()
  if(!(await pg.locator('#meta').innerText()).includes('유모차'))throw Error('gallery')
  const plate=async(name,w,html)=>{
   await pg.setViewportSize({width:w,height:900})
   await pg.setContent('<!doctype html><meta charset=utf-8>'+style+'<body>'+html+'</body>')
   const info=await pg.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(s=>s.decode()));return [document.body.offsetHeight,document.documentElement.scrollWidth,document.fonts.check('500 25px A')]})
   if(info[1]!==w||!info[2])throw Error(info)
   console.log(name,w,info[0])
   await pg.setViewportSize({width:w,height:info[0]})
   await pg.screenshot({path:path.join(home,name+'.jpg'),type:'jpeg',quality:95})
  }
  await plate('03_Before_After',1780,comparison('01','지하층에서 달라진 곳','같은 구도로 본 직원 식당, 남동 계단, 시네마 게이트와 지하 로비',[
   ['tables','B1 직원 식당','긴 식탁 28개 · 8명씩 마주 앉는 224석'],
   ['hatch','B1 남동 계단','주차선까지 남은 폭에 맞춘 빗금'],
   ['gate','B1 시네마 게이트','상영 시간표와 소파, 1층으로 이어지는 에스컬레이터'],
   ['B4_exit','B4 출구 안내','게임의 출구 배치 자료에 맞춘 방향판'],
   ['B5_lobby','B5 서쪽 로비','대리석 바닥과 나무 살 벽, 가족과 휴식 공간']]))
  await plate('04_Cinema',1780,comparison('02','정문에서 영화관까지','영화관이 없던 10차 중정과 같은 좌표에 11차 카메라를 놓았습니다.',[
   ['doorPM','정문 야경','오닉스 문틀과 청동 캐노피, 영화 포스터'],
   ['W5','쇼윈도 W5','ORLAVIN 캠페인'],
   ['notes','중정 안벽','확정 도안에 따른 점 창 62개'],
   ['full','영화관 단면','1관과 그 뒤의 3·4관 · 10차는 높이 17m 위를 가린 중정'],
   ['plaza','광장과 매표소','북쪽 벽의 키오스크 8대와 유인 창구 2곳']]))
  await plate('05_People',1450,heading('03','영화관의 사람들','열 명의 시험 관객 중 세 장면을 확대했습니다.')+'<main>'+[
   ['family','손을 잡고','보호자와 아이의 손이 맞닿게 팔꿈치를 구부렸습니다. 걸음 길이는 키에 맞췄습니다.','광장　/　2.55 s'],
   ['pram','유모차와 산책','두 손은 손잡이에 맞추고, 바퀴가 지나갈 앞쪽까지 벽과의 간격을 계산합니다.','시네마 거리　/　2.00 s'],
   ['queue','매표소 앞','팝콘과 음료, 겨울 외투, 배낭을 든 관객이 차례로 창구에 다가갑니다.','매표 줄　/　0.14 s']
  ].map(([k,h,t,c],i)=>'<section class=person><div><b>0'+(i+1)+'</b><h2>'+h+'</h2><p>'+t+'</p><strong>'+c+'</strong></div>'+pic(k)+'</section>').join('')+'</main>'+foot('모델　makePerson　 /　 Three.js r147'))
  await plate('06_Inside',1780,heading('04','네 개의 상영관','1·2관은 영상이 재생됩니다. 3·4관은 파일을 추가하기 전까지 어두운 화면으로 둡니다.')+'<main>'+[
   ['hall1','hall2','1관 · IMAX','2관 · 4D'],['hall3','premium','3관 · 리클라이너','4관 · 프리미엄'],['plaza','passage','광장 · 낮','1관 입구 · 낮'],['tickets','posters','매표소','시네마 거리'],['lounge','roof','상부 로비','4층 · 비어 있는 지붕']
  ].map(([a,b,h,g])=>'<div class=cols><h2>'+h+'</h2><h2>'+g+'</h2></div><div class=cols>'+pic(a)+pic(b)+'</div>').join('')+'</main>'+foot('상영관 일반석 331석 · 휠체어 8자리 · 4관 접이식 동반석 2개 별도'))
  if(errors.length)throw Error(errors.join(','))
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
