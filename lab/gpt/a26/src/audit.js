// Read the shipped source again, independent of the live geometry builders.
function runChecks(){
 const raw=$('data-jyp').textContent
 let h=2166136261
 for(let v of new TextEncoder().encode(raw))h=Math.imul(h^v,16777619)>>>0
 const src=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))
 const errors=[],eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
 const data=window.JYP_DATA
 const counts={outer:300,inner:187,cap:300,lining:63,prisms:43,rails:6,trees:692,people:148,lamps:10}
 if(h!==sourceHash||['levels','outer','inner','cap','arch','passage','rim'].some(k=>!eq(data[k],src[k])))errors.push('jyp_data 원본')
 for(let k in counts)if(src[k].length!==counts[k])errors.push(k)
 if(T.REVISION!=='147')errors.push('Three.js')
 const refs={building,yard,site,trees,road,traffic,crowd},parts={}
 for(let [k,v] of Object.entries(refs)){
  const info=parts[k]=v===yard?v.audit(true):v.audit()
  for(let f of info.errors)errors.push(k+' · '+f)
 }
 const a=parts.building
 if(!eq(a.levels,[0,6,12,17,21.5,26,30.5,34.7,38.9,43.1,47.3,51.5,55.7,59.9,64.1,68.3,72.5,76.7])||!eq(a.glass,[7,11,14,15,16,17]))errors.push('층')
 if(!eq(a.passage,src.passage)||!eq(a.arch.x,[32.5,47.5])||a.arch.points!==src.arch.prof.length||a.arch.crown!==55.7)errors.push('개구부')
 if(a.windows!==15||a.guestDoors!==2||a.serviceDoors!==2||a.steelDoors!==8||a.minimumGap<.1||!eq(a.windowHeight,[.5,5.2])||!eq(a.windowSize,[6,4.7])||a.fitted.length!==15||a.fitted.some(q=>q.depth!==1.4||q.w<2.89||q.w>6||q.hi>3.1||q.lo< -3.1))errors.push('쇼윈도')
 if(a.media.w!==31.5||!eq(a.media.elevations,[6.3,30.2])||!eq(a.media.text,FACADE_JSON.billboard.text_on_image))errors.push('미디어')
 if(a.logos.length!==3||a.logos.some((l,i)=>l.w!==(i===2?10:20)||l.y!==(i===2?9.2:57)||i<2&&(l.Z!==-42||l.X!==264+i*72)))errors.push('로고')
 const bays=window.Show18.bays,photos=bays.map(b=>b.campaign1912)
 const store=['paleyne','HALVIQUE','ONYVÈRE','FERNOLÉ','QUIVELLE','TALVÉO']
 const keys=new Set(),tiles=new Set(),black=[],mismatch=[]
 // Decode a small sample from each mounted atlas tile during the street audit.
 const sample=document.createElement('canvas')
 sample.width=32;sample.height=28
 const ctx=sample.getContext('2d',{willReadFrequently:true})
 for(const [i,bay] of bays.entries()){
  const p=photos[i],label=store[bay.store-5],texture=bay.r19?.[0]?.a.tex
  if(!p||!label||p.label!==label||!p.bg||!p.fg||!R19Art.has(p.key)||
     !p.key.endsWith('_'+label.normalize('NFD').replace(/[\u0300-\u036f]/g,''))||
     texture?.name!==p.pack||!eq(p.rect.slice(2),[640,560])||bay.r19.filter(r=>r.leaf).length>1){
    mismatch.push(bay.id);continue
  }
  keys.add(p.key);tiles.add([p.pack,...p.rect].join('/'))
  ctx.drawImage(texture.image,...p.rect,0,0,32,28)
  const pixels=ctx.getImageData(0,0,32,28).data
  if(!pixels.some((c,n)=>n%4!==3&&c>24))black.push(bay.id)
 }
 const windows1912={keys:keys.size,tiles:tiles.size,mismatch,black,photos}
 if(bays.length!==15||keys.size!==15||tiles.size!==15||black.length||mismatch.length||
    window.Show18.mats1911?.length!==10)errors.push('쇼윈도 / 출입구')
 if(logoImage.naturalWidth!==1024||logoImage.naturalHeight!==512||paintedTexts.length)errors.push('외부 글씨')
 const gait=gaitAudit();if(gait.errors.length)errors.push('보행')
 return {errors,version:T.REVISION,sourceHash:h,counts,paintedTexts:[...paintedTexts],allowedArtwork:['AN’S 백화점','H',...FACADE_JSON.billboard.text_on_image],windows1912,gait,...parts}
}
const paintedTexts=window.__extraText=[]
async function checkpoint(k){
 const next={building:'주차장과 보도',yard:'대지와 경사로',site:'식재',trees:'큰길',road:'차와 사람'}
 const desc={'yard-ramps':'램프','yard-atlas':'바닥 표시','yard-ramp-signs':'램프 안내판','yard-labels':'건물 표지',stone:'석재', 'curtain wall':'외벽 유리',paving:'바닥재',materials:'재질',shell:'벽체',roof:'옥상',display:'쇼윈도',fixtures:'외벽 시설','yard-materials':'주차장 재질','yard-paving':'보도와 주차면','yard-parking':'옥외 주차장','yard-furniture':'옥외 시설'}
 R6Health.watch(next[k]||desc[k]||k)
 boot.event(k)
 await boot.frame()
 if(phone)await new Promise(resolve=>setTimeout(resolve,0))
}
async function assemble(){
 const p=CanvasRenderingContext2D.prototype,methods=['fillText','strokeText'],fn=methods.map(k=>p[k])
 try{
  methods.forEach((k,i)=>{p[k]=function(t,...args){if(!lower&&!this.canvas.dataset?.yard&&this.canvas.dataset?.art!=='onyvere')paintedTexts.push(String(t));return fn[i].call(this,t,...args)}})
  prepareYard()
  building=await buildBuilding();await checkpoint('building')
  yard=await buildYard();yard.setB5(vacancy(0));await checkpoint('yard')
  site=await buildSite();await checkpoint('site')
  trees=buildTrees();await checkpoint('trees')
  road=buildRoad();await checkpoint('road')
  traffic=buildTraffic();road.signals(traffic.phase);crowd=buildCrowd()
 }finally{if(!debugMode)methods.forEach((k,i)=>{p[k]=fn[i]})}
 await boot.frame()
 const report=window.quality=debugMode?runChecks():{errors:[],full:false}
 if(debugMode)report.fleet=checkFleet()
 state.errors=report.errors
 await boot.frame()
 scene=D;stillPose=false;floorY=0
 boot.event('visitors')
}
