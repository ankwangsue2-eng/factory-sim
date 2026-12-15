// p80 껍데기: ../a15/index.html 을 흘려 받으며(스트리밍) <script>·<style>을 받은 차례대로 실행한다.
// - 93 MB를 다 받을 때까지 기다리지 않음 → 앞쪽 스크립트(엔진·지상)가 먼저 돌아 첫 화면이 빨리 뜸.
// - a15 폴더 파일은 안 고침. 바꿔 끼울 곳은 P80.patch(번호, 글)로 실행 직전 글자만 바꿈(apply.js).
(async()=>{
 const SRC=new URLSearchParams(location.search).get('src')||'../a15/index.html'
 const P=window.P80||{}
 const t0=performance.now();P.load={src:SRC,scripts:[],bytes:0}
 const res=await fetch(SRC)
 if(!res.ok){document.getElementById('load').textContent='a15 파일을 못 받음 '+res.status;return}
 const reader=res.body.pipeThrough(new TextDecoderStream()).getReader()
 let head='',inside=null,parts=[],tail='',n=0
 const OPEN=/<(script|style)([^>]*)>/i
 const run=(kind,attrs,code)=>{
  if(kind==='style'){if(!n)return;const s=document.createElement('style');s.textContent=code;document.head.appendChild(s);return}
  const idx=n++,id=(attrs.match(/id="([^"]+)"/)||[])[1]
  if(P.patch)code=P.patch(idx,code)
  const el=document.createElement('script');if(id)el.id=id
  el.text=code;document.body.appendChild(el)
  P.load.scripts.push([idx,code.length,Math.round(performance.now()-t0)])
  if(P.after)P.after(idx)
 }
 for(;;){
  const {value,done}=await reader.read()
  if(value){P.load.bytes+=value.length;let text=value
   while(text){
    if(!inside){
     head+=text;text=''
     const m=OPEN.exec(head)
     if(!m){if(head.length>64)head=head.slice(-64);break}
     inside={kind:m[1].toLowerCase(),attrs:m[2]};parts=[];tail=''
     text=head.slice(m.index+m[0].length);head=''
    }else{
     const close='</'+inside.kind+'>',look=tail+text,at=look.indexOf(close)
     if(at<0){parts.push(text);tail=look.slice(-close.length);text='';break}
     const before=parts.reduce((a,p)=>a+p.length,0),all=parts.join('')+text
     const end=all.indexOf(close,Math.max(0,before-close.length))
     const code=all.slice(0,end);text=all.slice(end+close.length);parts=[];tail=''
     const it=inside;inside=null
     run(it.kind,it.attrs,code)
     // 다른 일(화면 그리기)이 끼어들 틈
     await new Promise(r=>setTimeout(r,0))
    }
   }
  }
  if(done)break
 }
 P.load.ms=Math.round(performance.now()-t0)
 P.loaded?.()
})()
