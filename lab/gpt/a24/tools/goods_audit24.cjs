// a24 상품 모양 검사 매크로(브라우저 없이): node tools/goods_audit24.cjs [판폴더] [층...]
// C.goodsAudit20(매장별 모양 개수)로 ① 같은 업종 브랜드끼리 모양 겹침률(25% 넘으면 X)
// ② 업종에 안 맞는 모양(그릇·반려·문구·악기 가게의 화장품 병·가방 등) ③ 마네킹 방향(무리 안 차이 0) 을 표로.
const fs=require('fs'),path=require('path'),vm=require('vm')
const base=path.resolve(process.argv[2]||path.join(__dirname,'..')),floors=process.argv.slice(3).length?process.argv.slice(3):['2F','3F','4F','5F','6F','7F','8F','9F','10F']
const brandTab=JSON.parse(fs.readFileSync(path.join(base,'retail/매장_브랜드표.json'),'utf8')).brands
const REAL={'올리브영':'화장품','무신사 스탠다드':'캐주얼','유니클로':'캐주얼','리바이스':'데님','나이키':'스포츠','아디다스':'스포츠','뉴발란스':'스포츠','노스페이스':'아웃도어','레고':'완구','아트박스':'문구','LG베스트샵':'가전','삼성스토어':'가전','자주':'리빙','뉴발란스키즈':'아동'}
const kindOf=name=>{const b=brandTab.find(x=>x.브랜드===name);return b?b.종류:REAL[name]||''}
const group=k=>/명품|가죽|트렁크|스카프|핸드백|가방/.test(k)?'가방·명품':/시계|주얼리/.test(k)?'시계주얼리':/슈즈|구두|신발/.test(k)?'신발':/화장|뷰티|코스메/.test(k)?'화장품':/스포츠|아웃도어|러닝/.test(k)?'스포츠':/여성/.test(k)?'여성복':/남성|정장|골프/.test(k)?'남성복':/아동|키즈/.test(k)?'아동':/완구|장난감|레고/.test(k)?'완구':/가전|IT/.test(k)?'가전':/그릇|주방|리빙|침구|가구|인테리어/.test(k)?'리빙':k
const COS=['lip','toner','cream','tube19','pact','parfum','dropper'],BAG=['bag','satchel20','clutch','pouch20']
const noop=()=>{}
const ctx2d=new Proxy({},{get:(t,k)=>k==='measureText'?(()=>({width:10})):k==='getImageData'?((x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})):/Gradient$/.test(k)?(()=>({addColorStop:noop})):typeof k==='string'&&/^[a-z]/.test(k)&&!['canvas','font','fillStyle','strokeStyle','lineWidth','globalAlpha','textAlign','textBaseline','letterSpacing'].includes(k)?noop:t[k],set:(t,k,v)=>{t[k]=v;return true}})
const canvas=()=>({width:1,height:1,getContext:()=>ctx2d,toDataURL:()=>'',style:{}})
const sb={console,Math,Date,JSON,Promise,setTimeout,clearTimeout,Float32Array,Uint8Array,Uint16Array,Uint32Array,Int32Array,Uint8ClampedArray,Int8Array,Int16Array,Float64Array,Map,Set,WeakMap,Array,Object,Number,String,Symbol,Error,
 document:{createElement:canvas,createElementNS:canvas},Image:class{decode(){return Promise.resolve()}},navigator:{userAgent:'node'},devicePixelRatio:1,innerWidth:800,innerHeight:600,performance:{now:()=>Date.now()},requestAnimationFrame:noop}
sb.self=sb.window=sb.globalThis=sb;vm.createContext(sb)
const run=f=>vm.runInContext(fs.readFileSync(f,'utf8'),sb,{filename:f})
run(path.join(base,'../../../vendor/three.min.js'));run(path.join(base,'packs/retail-kit.js'));run(path.join(base,'packs/retail-fashion.js'))
sb.window.sectionFloors12=[]
const shops=[];let bad=0
for(const F of floors){
 run(path.join(base,`packs/floor-${F}.js`))
 const f=parseInt(F),data=sb.window.sectionFloors12[f-1],C={THREE:sb.THREE,scene:new sb.THREE.Scene()},info={}
 const kit=sb.window.createFashion19(C,{f,h:0,zones:data.zones,cores:data.cores,edges:data.edges,doors:data.doors,field:noop,stamp:noop,ring:noop,pip:noop,at:noop,bounds:noop,fits:()=>true,info,retail20:true})
 kit.install20(data.retail20)
 for(const a of C.goodsAudit20){
  if(a.id.endsWith('-BK')||/휴게실|라운지/.test(a.name))continue // a24 H: 브랜드 매장이 아닌 쉼터는 업종 비교에서 뺌
  const forms=Object.entries(a.forms).filter(([k,n])=>n>=5&&!/^(mannequin|silhouette)/.test(k)).map(([k])=>k)
  const k=kindOf(a.name),g=group(k)
  const wrong=forms.filter(x=>COS.includes(x)&&g!=='화장품'&&!/카페|디저트|식당/.test(k)||BAG.includes(x)&&!/가방|명품|아동|스포츠/.test(g))
  shops.push({F,id:a.id,name:a.name,g,forms,wrong})
 }
 // 마네킹 받침 방향: 매장 안 받침끼리 각도 차이
 for(const s of data.retail20){const m=s.fixtures.filter(x=>x[1].includes('받침')&&x[8]==='마네킹').map(x=>x[4]);if(m.length>1){const d=Math.max(...m)-Math.min(...m);if(Math.abs(Math.sin(d))>1e-3||Math.cos(d)<0){console.log('마네킹 방향 X',F,s.id,s.name,m.join(','));bad++}}}
}
console.log('| 층 | 매장 | 업종 | 모양 | 같은 업종 최대 겹침률 | 업종 안 맞는 모양 | 판정 |\n|---|---|---|---|---|---|---|')
for(const s of shops){
 let worst=0,who=''
 for(const o of shops){if(o===s||o.g!==s.g||o.name===s.name||!s.forms.length)continue
  const r=s.forms.filter(x=>o.forms.includes(x)).length/s.forms.length;if(r>worst){worst=r;who=o.name}}
 const ok=worst<=.25&&!s.wrong.length;if(!ok)bad++
 console.log(`| ${s.F} | ${s.name} | ${s.g} | ${s.forms.join(' ')} | ${Math.round(worst*100)}% ${who} | ${s.wrong.join(' ')||'-'} | ${ok?'O':'X'} |`)
}
console.log('X 수',bad)
