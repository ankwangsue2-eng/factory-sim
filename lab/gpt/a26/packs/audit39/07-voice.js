;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const speech=G.speechSynthesis,tag={en:'en-US',zh:'zh-CN',ja:'ja-JP',vi:'vi-VN',ko:'ko-KR'}
const queue=[]
let node,busy,unlocked=false,epoch=0
function subtitle(lang,line,speaker){
 if(!G.document?.body?.appendChild)return
 if(!node){
  node=G.document.createElement('div')
  node.setAttribute('role','status')
  node.style.cssText='position:fixed;z-index:500;left:50%;transform:translateX(-50%);bottom:17%;max-width:min(85vw,500px);width:max-content;box-sizing:border-box;padding:8px 12px;border-radius:10px;color:#fff;background:rgba(22,28,37,.89);font:500 14px/1.5 system-ui;pointer-events:none;white-space:pre-line'
  G.document.body.appendChild(node)
 }
 node.lang=tag[lang];node.textContent=speaker+' · '+line;node.hidden=false
 clearTimeout(node.timer39);node.timer39=G.setTimeout(()=>node.hidden=true,3500)
}
function pump(){
 if(!unlocked||busy||!queue.length||!speech||!G.SpeechSynthesisUtterance)return
 const voices=speech.getVoices().filter(v=>v.localService)
 if(!voices.length)return
 while(queue.length){
  const q=queue.shift(),l=tag[q.lang],low=s=>s.toLowerCase().replace('_','-')
  if(q.epoch!==epoch||Date.now()-q.when>30000)continue
  const lang=voices.filter(v=>low(v.lang).split('-')[0]===q.lang)
  const voice=lang.find(v=>low(v.lang)===low(l))||lang[0]
  if(!voice){C.log('subtitle39',{lang:q.lang});continue}
  const u=new G.SpeechSynthesisUtterance(q.line)
  busy=u;u.lang=l;u.voice=voice;u.rate=1;u.pitch=q.staff?.96:1.04
  u.onend=u.onerror=()=>{if(busy===u){busy=null;pump()}}
  u.onstart=()=>subtitle(q.lang,q.line,q.name)
  try{speech.speak(u)}catch{busy=null;continue}
  break
 }
}
Q.unlockSpeech=()=>{unlocked=true;pump()}
G.addEventListener?.('pointerdown',Q.unlockSpeech,{passive:true})
G.addEventListener?.('keydown',Q.unlockSpeech)
speech?.addEventListener?.('voiceschanged',pump)
C.resetters.push(()=>{epoch++;queue.length=0;if(node)node.hidden=true})
C.say=(a,lang,line)=>{
 if(!a?.f||!tag[lang]||!line)return false
 const name=lang==='ko'?'통역':a.role==='guest'?'손님':'안내'
 subtitle(lang,line,name)
 A.notify(Math.floor(A.now*10),a.f.key,'talk38',line)
 if(A.flags.get('voice38')!=='1'||!speech||!G.SpeechSynthesisUtterance)return false
 if(queue.length>=16)queue.splice(0,4)
 queue.push({epoch,line,lang,name,when:Date.now(),staff:a.role!=='guest'})
 pump();return true
}
// Replay missed turns on low refresh rate devices without repeating a sentence.
const dialog=C.dialog
C.dialog=(t,p)=>{
 if(p.a.f===p.b.f&&t>=p.t){
  const k=min(3,Math.floor((t-p.t)*4/p.d))
  for(let j=p.step+1;j<k;j++)dialog(p.t+(j+.25)*p.d/4,p)
  if(t>=p.t+p.d&&p.step<3)dialog(p.t+.88*p.d,p)
 }
 return dialog(t,p)
}

})(globalThis)
