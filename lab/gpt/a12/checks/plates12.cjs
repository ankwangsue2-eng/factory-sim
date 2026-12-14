/* Rebuild after the final capture with node checks/plates12.cjs.
 * The local gallery is the single source of the visible captions, order,
 * reference crops and paths. No network access, no external typefaces.
 */
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const home=path.resolve(__dirname,'..')
const out=path.join(home,'comparisons','boards')
const gallery=pathToFileURL(path.join(home,'01_Compare.html')).href
const width=2240
const css=[
 'html,body{width:2240px;overflow:visible;background:#faf8f3;font-variant-numeric:tabular-nums}',
 'body{margin:0;letter-spacing:-.015em}',
 '.sheet{width:2240px;display:block}',
 '.sheet header{border-top:10px solid #cca365;padding:38px 64px 43px}',
 '.sheet header .line{font-weight:580;letter-spacing:.045em;color:#ebce9d;font-size:26px}',
 '.sheet .edition{font-size:26px}.sheet .edition b{font-size:38px;margin-right:19px}',
 '.sheet h1{font-size:74px;line-height:1.12;letter-spacing:-.046em;margin:21px 0 0}',
 '.sheet .pages{display:flex;flex-direction:column;padding:8px 64px}',
 '.sheet .pair{display:grid;grid-template-columns:392px minmax(0,1fr);align-items:center;gap:32px;padding:23px 0;border-bottom:2px solid #d1d0c4}',
 '.sheet .pair:last-child{border:0}',
 '.sheet .meta{display:flex;flex-direction:column;align-items:start;gap:17px}',
 '.sheet .badge{font:italic 61px/1 Georgia,serif;color:#0e6355}',
 '.sheet h3{font-size:36px;line-height:1.28;letter-spacing:-.03em;max-width:390px}',
 '.sheet .sub{font-size:22px;margin:0;font-weight:600}',
 '.sheet .partial .badge,.sheet .partial .sub{color:#99411e}',
 '.sheet .caption p{margin:29px 6px 0 0;font-size:26px;line-height:1.51;color:#43595a;word-break:keep-all}',
 '.sheet .photos{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px}',
 '.sheet .tagline{font-size:24px;line-height:1.18;margin-bottom:12px;justify-content:flex-start;gap:16px}',
 '.sheet .tagline b{font-weight:630}.sheet .tagline i{display:none}',
 '.sheet .tagline span{font-size:24px;font-weight:660;color:#996635;min-width:46px;text-transform:none}',
 '.sheet .photo{outline:none;pointer-events:none}',
 '.sheet footer{margin:0;border-top:2px solid #b7bba9;padding:27px 64px 33px;color:#3e5557;font-size:23px}',
 '.short .pair{display:block;padding:23px 0 25px}',
 '.short .caption{display:flex;align-items:center;gap:23px;justify-content:space-between;margin:0 0 14px}',
 '.short .meta{flex-direction:row;align-items:center;gap:23px}',
 '.short .badge{font-size:44px}.short h3{font-size:34px;max-width:none}',
 '.short .sub{font-size:22px}.short .caption p{font-size:24px;margin:0;text-align:right;max-width:940px}',
 '.short .tagline{font-size:23px;margin-bottom:10px}',
 '.short .tagline span{display:none}',
 '.ref header{background:#233d36}.ref .badge{color:#8b532c}'
].join('\n')

async function render(){
 const browser=await chromium.launch({
  headless:true,
  executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  args:['--disable-gpu','--disable-background-networking','--allow-file-access-from-files']
 })
 try{
  fs.mkdirSync(out,{recursive:true})
  const page=await browser.newPage({viewport:{width,height:950},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.route(/^https?:/,route=>route.abort())
  await page.goto(gallery,{waitUntil:'load',timeout:60000})
  const sections=await page.evaluate(()=>{
   const pairs=[...document.querySelectorAll('main .pair')]
   if(pairs.length!==49||new Set(pairs.map(el=>el.dataset.key)).size!==49)throw Error('Expected 49 distinct comparisons')
   window.savedRows=new Map(pairs.map(el=>[el.dataset.key,el]))
   return [...document.querySelectorAll('main section')].map((section,index)=>({
    name:'R12_'+String(index+1).padStart(2,'0'),
    page:String(index+1).padStart(2,'0')+' / 11',
    title:section.dataset.title,keys:[...section.querySelectorAll('.pair')].map(el=>el.dataset.key)
   }))
  })
  if(sections.length!==11||sections.some(s=>s.keys.length<4||s.keys.length>5))throw Error('Chapter layout does not match folio12.py')
  await page.addStyleTag({content:css})
  const boards=[
   ...sections,
   {name:'R12_Before_After',title:'12차에서 달라진 다섯 장면',page:'주요 변경',keys:['02','10','03','11','23b']},
   {name:'R12_Roof_Cafe',title:'지붕 마당과 네 층의 카페',page:'참고 그림 대조',keys:['Ra','Rb','Rc','Rd','R4','R5','R6','R7']}
  ]
  for(const b of boards){
   const size=await page.evaluate(async({title,keys,page})=>{
    const ref=keys[0].startsWith('R')
    const sheet=document.createElement('div')
    sheet.className=['sheet',keys.length===4?'short':'',ref?'ref':''].join(' ')
    sheet.innerHTML='<header><div class="line"><div class="edition"><b>12</b> 백화점 디오라마　/　영화관</div><span></span></div><h1></h1></header><div class="pages"></div><footer class="line"><span></span><strong></strong></footer>'
    sheet.querySelector('header span').textContent=page
    sheet.querySelector('h1').textContent=title
    sheet.querySelector('footer span').textContent=ref?
     '왼쪽은 제공된 참고 그림, 오른쪽은 12차 구현 화면입니다.':
     '사진 위 번호는 수정 목록과 같습니다. 같은 항목의 다른 시점에는 알파벳이 붙습니다.'
    sheet.querySelector('footer strong').textContent=ref?'참고 그림　 /　 12차':'11차　 /　 12차'
    for(const key of keys){
     const row=window.savedRows.get(key)?.cloneNode(true)
     if(!row)throw Error('Missing comparison '+key)
     for(const label of row.querySelectorAll('.tagline')){
      const number=document.createElement('span')
      number.textContent=key
      label.prepend(number)
     }
     for(const img of row.querySelectorAll('img'))img.loading='eager'
     sheet.querySelector('.pages').append(row)
    }
    document.body.replaceChildren(sheet)
    await document.fonts.load('600 32px An','영화관')
    await document.fonts.ready
    await Promise.all([...sheet.querySelectorAll('img')].map(async img=>{
     await img.decode()
     if(!img.naturalWidth)throw Error('Cannot decode '+img.src)
     if(img.parentElement.matches('.crop6,.crop7')&&(img.naturalWidth!==1640||img.naturalHeight!==1060))throw Error('Unexpected 231 image dimensions')
    }))
    const images=[...sheet.querySelectorAll('.photo')]
    if(images.length!==keys.length*2||images.some(el=>el.clientWidth<800||el.clientHeight<495))throw Error('Incomplete board layout')
    return {height:Math.ceil(sheet.getBoundingClientRect().height),width:document.documentElement.scrollWidth}
   },b)
   if(size.width!==width||size.height<2500||size.height>7100)throw Error('Layout '+b.name+' '+JSON.stringify(size))
   const dest=path.join(out,b.name+'.jpg')
   await page.screenshot({path:dest,type:'jpeg',quality:95,fullPage:true,animations:'disabled'})
   console.log(b.name, size.width, size.height, b.keys.join(' '))
  }
  if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
}
render().catch(error=>{console.error(error);process.exitCode=1})
