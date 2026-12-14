"""Build a local comparison book. Static IAB photographs plus on-demand game and model views."""
from pathlib import Path
import pairs
import json
p=Path(__file__).resolve().parent
poses=json.loads((p/'poses.json').read_bytes())
css="""
@font-face{font-family:P;src:url(B5/src/P.woff2)}*{box-sizing:border-box}
body{margin:0;background:#f4f4ef;color:#162e2b;font:16px/1.62 P,'Malgun Gothic',system-ui,sans-serif;word-break:keep-all}
main{max-width:1248px;margin:auto;padding:30px 4vw 100px}
a{color:#1d6257;text-decoration-thickness:1px;text-underline-offset:4px}
nav,header,.row,footer{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
nav{justify-content:space-between;padding-bottom:19px;border-bottom:1px solid #c9d1cc;font-size:14px}
nav b,small{letter-spacing:.12em;font-weight:700;font-size:12px}small{color:#347568}
h1,h2,h3,p{margin:0}h1{font-size:clamp(32px,5vw,60px);line-height:1.18;letter-spacing:-.055em;margin:9px 0 16px}
h2{font-size:27px;letter-spacing:-.03em}h3{font-size:21px;letter-spacing:-.02em}p{color:#526561;max-width:810px}
.heading{padding:38px 0 28px}button,.button{font:inherit;display:inline-block;cursor:pointer;color:#173f37;border:1px solid #cbd4d0;background:#fff;padding:9px 16px;border-radius:7px;text-decoration:none}
button.sel,.button.sel{background:#173f37;color:white;border-color:#173f37}button:hover{box-shadow:0 2px 9px #283d3d21}
button:disabled{cursor:default;opacity:.5}.spacer{flex:auto}
header{background:#f4f4eff7;position:sticky;top:0;z-index:4;padding:13px 0;border-bottom:1px solid #c9d1cc}
article{padding:24px 0;border-bottom:1px solid #d0d6d0;break-inside:avoid}
.pair{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:14px}
figure{margin:0;background:white;border:1px solid #d7dfd8;border-radius:9px;overflow:hidden}figcaption{padding:9px 14px;font-size:14px;display:flex;justify-content:space-between;align-items:center}
figure img{width:100%;display:block;cursor:zoom-in}figure img:not([src]){cursor:progress;background:#e1e7e2;aspect-ratio:1.5}
.view{font-size:14px;letter-spacing:.01em;color:#53736d}footer{margin-top:26px;font-size:14px}footer a{margin-right:10px}
.note{padding:18px 20px;background:#e6ece5;border-radius:8px;margin-top:18px;font-size:15px}dialog{max-width:98vw;border:none;border-radius:9px;padding:6px;background:#fff}dialog::backdrop{background:#081d1cc4}dialog img{display:block;width:auto;max-width:95vw;max-height:83vh;cursor:zoom-out}
.ghost{position:fixed;top:0;left:0;width:900px;height:600px;border:0;pointer-events:none;opacity:.01;transform-origin:0 0;transform:scale(.005)}
@media(max-width:680px){main{padding:16px 16px 58px}.pair{grid-template-columns:1fr}header{gap:6px}button,.button{padding:8px 10px;font-size:14px}.heading{padding:23px 0}h3{font-size:18px}.view{font-size:12px}nav{gap:6px}.row{gap:8px}}
@media print{header,nav,button,.ghost,footer{display:none}article{padding:10px 0}.pair{grid-template-columns:1fr 1fr}main{padding:0}body{background:white;color:#111}}
"""
if __name__=='__main__':
 html='''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>지하 2층을 같은 자리에서 · AN’S R8</title><style>_CSS_</style>
 <main><nav><b>AN’S &nbsp; / &nbsp; R8 &nbsp; · &nbsp; 01</b><div class="row"><a href="index.html">모형 열기</a><a href="02_Report.html">검사와 점수</a></div></nav>
 <section class="heading"><small>지하 2층 · 발렛과 서쪽 로비</small><h1>주차층 비교판</h1><p>평면 사진과 대조 도면을 보거나, 3D 탭에서 같은 구도의 게임 원본과 8차를 실행하세요. 사진을 누르면 크게 볼 수 있습니다.</p></section>
 <header><b>지하 2층</b><span class="spacer"></span><button data-mode="plan">평면 6곳</button><button data-mode="live">3D 6곳</button></header>
 <div id="note" class="note"></div><div id="list"></div>
 <footer><a href="https://ankwangsue2-eng.github.io/factory-sim/">공개 게임</a><a href="https://github.com/ankwangsue2-eng/factory-sim/tree/main/lab/gpt/spec">게임 명세</a><a href="tools/gpt_compare_poses.json">매크로용 좌표</a><button onclick="print()">이 층 인쇄</button></footer></main>
 <dialog id="zoom"><img alt=""><div class="row"><span id="desc"></span><span class="spacer"></span><button>닫기</button></div></dialog>
 <script>
 const $=s=>document.querySelector(s),shots=_POSES_
 const regions=shots.map(([id,title])=>[id==='overview'?'overall':id,title])
 const stills=_STILLS_,photos={},allowed=['B2']
 let key='B2',mode=location.hash==='#3d'?'live':'plan',task=0,ifr=null,timer
 const path=(kind,i)=> (kind==='model'?'index.html?debug&':'checks/Original.html?')+'level='+key+'&pose='+shots[i][2].join(',')
 function stop(){task++;clearTimeout(timer);if(ifr)ifr.remove();ifr=null;onmessage=null}
 function card(id,label,title,link,src){
  return '<figure><figcaption><b>'+label+'</b><a target="_blank" rel="noopener" href="'+link+'">원본 크기 ↗</a></figcaption><img id="'+id+'" alt="'+title+' · '+label+'" '+(src?'src="'+src+'"':'')+'></figure>'
 }
 function show(){
  stop();photos[key]??={};const a=photos[key]
  for(const b of document.querySelectorAll('header button')){
   const sel=b.dataset.floor===key||b.dataset.mode===mode
   b.classList.toggle('sel',sel);b.setAttribute('aria-pressed',sel)
  }
  const live=mode==='live'
  $('#note').innerHTML=live?'원본 게임의 층 생성 코드와 8차 모형을 이 기기에서 차례로 렌더링합니다. 두 화면 모두 광수님 매크로와 같은 900 × 600 구도입니다. 8차는 승인된 그림과 벽 보기 규칙을 적용합니다. 차량과 인물의 시각은 다를 수 있습니다. WebGL이 필요합니다. <b id="progress"></b>':'왼쪽은 앱 내 브라우저로 촬영한 게임 공식 평면입니다. 오른쪽은 8차에 적용한 도면 자료로 같은 범위를 다시 그린 대조도입니다. 좁은 화면은 위아래 순서입니다. <a href="levels/'+key+'_plan.jpg" target="_blank">전체 평면 보기 ↗</a>'
  $('#list').innerHTML=(live?shots:regions).map(([name,title,p4,p3],i)=>{
   let n='0'+(i+1),p=p4,f='levels/'+key+'-'+name
   let pair=live?card('original'+i,'게임 원본 코드',title,path('original',i),a['original'+i])+card('model'+i,'8차 모형',title,path('model',i),a['model'+i]):
    card('original'+i,'게임 평면 사진',title,f+'.jpg',stills[key+'-'+name][0])+card('model'+i,'8차 대조 도면',title,f+'.svg',stills[key+'-'+name][1])
   return '<article><div class="row"><small>'+key+' / '+n+'</small><h3>'+title+'</h3><span class="spacer"></span>'+(live?'<span class="view">X '+p[0]+' · Z '+p[2]+' · 세로 '+p[5]+' m</span>':'')+'</div><div class="pair">'+pair+'</div><div class="row" style="margin-top:12px"><button data-save="'+i+'">비교 사진 한 장으로 저장</button>'+(live?'<a href="'+path('model',i)+'" target="_blank">같은 자리 열기</a>':'<a href="comparisons/B2-'+name+'.svg" target="_blank">번호 설명과 비교 사진</a>')+'</div></article>'
  }).join('')
  for(const el of document.querySelectorAll('figure img'))el.onclick=()=>{if(!el.src)return;$('#zoom img').src=el.src;$('#desc').textContent=key+' · '+el.alt;$('#zoom').showModal()}
  for(const b of document.querySelectorAll('[data-save]'))b.onclick=()=>savePair(+b.dataset.save)
  if(live)load(task)
 }
 async function savePair(i){
  const left=$('#original'+i),right=$('#model'+i)
  if(!left.src||!right.src){$('#progress').textContent='해당 구도가 완성되면 저장할 수 있습니다.';return}
  const l=key,m=mode,t=(mode==='plan'?regions:shots)[i][1]
  try{
   await Promise.all([left.decode(),right.decode(),document.fonts.ready])
   const w=mode==='plan'?992:1200,h=mode==='plan'?Math.round(w*left.naturalHeight/left.naturalWidth):800
   const canvas=document.createElement('canvas');canvas.width=2*w+72;canvas.height=h+120
   const c=canvas.getContext('2d');c.fillStyle='#f4f4ef';c.fillRect(0,0,canvas.width,canvas.height)
   c.fillStyle='#173f37';c.font='bold 30px P,sans-serif';c.fillText(l+'   /   '+t,24,42)
   c.font='24px P,sans-serif';c.fillText(m==='plan'?'게임 원본 평면 사진':'게임 원본 코드',24,91)
   c.fillText(m==='plan'?'8차 대조 도면':'8차 모형',48+w,91)
   c.drawImage(left,24,103,w,h);c.drawImage(right,48+w,103,w,h)
   const a=document.createElement('a');a.href=canvas.toDataURL('image/jpeg',.97);a.download=l+'-'+m+'-'+(i+1)+'.jpg';a.click()
  }catch(e){alert('이 기기에서 로컬 사진 저장이 제한됩니다. 인쇄 기능으로 저장해 주세요.')}
 }
 function load(ticket){
  const data=photos[key],sets=['original','model'],n=shots.length
  function notice(){const cnt=Object.keys(data).length;$('#progress').textContent=cnt===n*2?'12장 준비 완료':cnt+' / 12장 준비 중'}
  function fail(msg){if(ticket!==task)return;stop();$('#progress').textContent='준비 중단 · '+msg;const b=document.createElement('button');b.textContent='다시 시도';b.onclick=show;$('#note').append(b)}
  function next(){
   if(ticket!==task)return
   notice()
   const kind=sets.find(s=>shots.some((v,i)=>!data[s+i]))
   if(!kind)return
   let i=shots.findIndex((v,j)=>!data[kind+j])
   ifr=document.createElement('iframe');ifr.className='ghost';ifr.title='3D 비교 화면 생성';ifr.setAttribute('aria-hidden','true')
   function wait(){clearTimeout(timer);timer=setTimeout(()=>fail('WebGL을 사용할 수 있는 브라우저에서 열어 주세요.'),75000)}
   onmessage=e=>{
    if(ticket!==task||e.source!==ifr?.contentWindow||e.data?.kind!==kind||e.data.key!==key)return
    if(e.data.error)return fail(e.data.error)
    if(!e.data.pic?.startsWith('data:image/jpeg;base64,'))return fail('이미지 생성 실패')
    data[kind+i]=e.data.pic;$('#'+kind+i).src=e.data.pic;notice()
    i=shots.findIndex((v,j)=>!data[kind+j])
    if(i===-1){clearTimeout(timer);ifr.remove();ifr=null;onmessage=null;setTimeout(next,250);return}
    wait();ifr.contentWindow.postMessage({action:'pose',pose:shots[i][2]},'*')
   }
   ifr.src=path(kind,i)+'&record=1';document.body.append(ifr);wait()
  }
  next()
 }
 for(let b of document.querySelectorAll('header button'))b.onclick=()=>{if(b.dataset.floor)key=b.dataset.floor;else mode=b.dataset.mode;show();scrollTo(0,0)}
 $('#zoom').onclick=()=>$('#zoom').close()
 show()
 </script></html>'''.replace('_POSES_',json.dumps(poses,ensure_ascii=False)).replace('_CSS_',css).replace('_STILLS_',pairs.generate())
 (p.parent/'01_Compare.html').write_bytes(html.encode())
