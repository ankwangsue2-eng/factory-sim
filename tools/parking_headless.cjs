#!/usr/bin/env node
/* 지하 2~5층을 브라우저 없이 만들어 보기(12/25): 오류 나는지, 횡단보도·매단 판·천장 관 수를 봄.
   쓰기: node tools/parking_headless.cjs B5 [결과 폴더=/tmp]   · 다른 폴더: R=/tmp/wt_X node … */
const fs=require('fs'),vm=require('vm'),R0=(process.env.R||require('path').join(__dirname,'..'))+'/lab/gpt/a26/',LV=process.argv[2]
const mk=n=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='then'?undefined:k==='length'?0:(k==='prototype'?t.prototype:(t['$'+String(k)]??=mk(n+'.'+String(k)))),apply:()=>mk(n+'()'),construct:()=>mk('new '+n),set:(t,k,v)=>{t['$'+String(k)]=v;return true}})
const base={console,Math,setTimeout,clearTimeout,performance,TextDecoder,URL,location:{protocol:'http:',search:''},navigator:{userAgent:'x'},atob:s=>Buffer.from(s,'base64').toString('binary')}
const el=()=>new Proxy({style:{},dataset:{},classList:mk('cl')},{get:(t,k)=>k in t?t[k]:k==='getContext'?()=>new Proxy({},{get:(q,j)=>j==='measureText'?()=>({width:50}):j==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):j==='createLinearGradient'||j==='createRadialGradient'?()=>({addColorStop(){}}):q[j]??(()=>{}),set:(q,j,v)=>{q[j]=v;return true}}):k==='width'||k==='height'?256:typeof k==='string'&&/^(append|remove|add|query|set|get|insert)/.test(k)?()=>el():undefined,set:(t,k,v)=>{t[k]=v;return true}})
const g=new Proxy(base,{has:(t,k)=>k!=='module'&&k!=='exports'&&k!=='define'&&k!=='require',get:(t,k)=>k===Symbol.unscopables?undefined:k in t?t[k]:k in globalThis?globalThis[k]:typeof k==='string'&&/^(window|globalThis|self)$/.test(k)?W:undefined,set:(t,k,v)=>{t[k]=v;return true}})
const W=new Proxy(base,{get:(t,k)=>t[k]??(k in globalThis&&k!=='module'?globalThis[k]:undefined),set:(t,k,v)=>{t[k]=v;return true}})
base.document={createElement:el,getElementById:el,querySelector:el,querySelectorAll:()=>[],fonts:{load:async()=>[],ready:Promise.resolve()},body:el(),head:el()}
base.Image=function(){return el()};base.boot={debug:0,stats:{},mobile:false,frame:async()=>{},event(){}}
for(const k of ['R','cam','Loader18','R6Health','B5Guide','meter','requestAnimationFrame'])base[k]=mk(k)
base.THREE=(()=>{const c={console,Math};c.window=c.self=c.globalThis=c;vm.createContext(c);vm.runInContext('var module,exports,define;'+fs.readFileSync(R0+'B5/src/three.js','utf8'),c);return c.THREE})()
base.T=base.THREE;base.window=base.globalThis=base.self=W
const run=(code)=>Function('g','with(g){'+code+'\n}')(g)
let s=fs.readFileSync(R0+'packs/parking.js','utf8')
s=s.replace('const DEPT_BUILD=window.DEPT_BUILD;',"globalThis.__go=()=>window.DEPT_BUILD.build(T,window.DEPT_FLOORS[LEVEL],{walls:LEVEL!=='B2',cameraWalls:true,full:true,frame:()=>Promise.resolve()});throw Error('여기까지');const DEPT_BUILD=window.DEPT_BUILD;")
s=s.replace(/(const|let) seIslands *=/,'var seIslands=').replace('const DEPT_BUILD=window.DEPT_BUILD;','const DEPT_BUILD=window.DEPT_BUILD;');s=s.replace("globalThis.__go=()=>","var seIslands=[];globalThis.__go=()=>");s=s.replace(/\nfunction createParking\(/,'\nwindow.createParking=createParking;function createParking(')
run(s+'\n;'+fs.readFileSync(R0+'packs/'+LV+'.js','utf8'))
try{base.createParking(LV)}catch(e){if(e.message!=='여기까지')console.log('멈춤',e.stack.split('\n').slice(0,4).join('\n'))}
if(base.__go)base.__go().then(m=>{const n=m.nav;fs.writeFileSync((process.argv[3]||'/tmp')+'/nav_'+LV+'.json',JSON.stringify({...(process.env.FULL?{stalls:n.stalls,bandQ:n.bandQ,xw:n.xw,xwDoor:n.xwDoor,walk21:n.walk21,objs:n.objs,placements:n.placements,drive:n.drive&&Array.from(n.drive),doors:n.doors,wseg:n.wseg,arrows:n.arrows,noEntry:n.noEntry,bandEnds:n.bandEnds,protect:n.protect,dead:n.dead}:{}),z:n.zebras,h:n.hangs,ceil:n.ceil,cs:n.cs,x0:n.x0,z0:n.z0,W:n.W,H:n.H,code:Array.from(n.code),reg:Array.from(n.reg),REG:n.REG,arrowL:n.arrowL,hz:n.hangs&&n.hangs.filter(q=>q.n==='구역판').length}));console.log(LV,'만들어짐','횡단보도',n.zebras.length,'구역판',n.hangs.filter(q=>q.n==='구역판').length,'관 비킴',(n.ceil.PGAP||[]).filter(q=>/구역/.test(q.n)).length,'조명 끊음',(n.ceil.GAP||[]).length,'protect',n.protect.length)}).catch(e=>{process.exitCode=1;console.log(LV,'오류',e.stack.split('\n').slice(0,5).join('\n'))})
