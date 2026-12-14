"""Offline comparison gallery and print plates. No photo manipulation or image synthesis."""
import json,html
from pathlib import Path
root=Path(__file__).resolve().parents[1]
check=root/'checks'
load=lambda n:json.loads((check/n).read_text('utf8'))
poses=load('poses11.json')
lookup={q['key']:q for q in poses}
def save(n,s):(root/n).write_text(s,'utf8')
css="""
@font-face{font-family:An;src:url(B5/src/P.woff2) format("woff2");font-weight:100 900}
:root{--ink:#182438;--ivory:#f4f2eb;--gold:#d6bc8b;--rust:#92572c;--line:#cac5b9}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font:16px/1.6 An,"Malgun Gothic",sans-serif;word-break:keep-all}header{background:#142137;color:white;border-top:5px solid #c99e58}.wrap,main{max-width:1540px;margin:auto;padding:0 clamp(14px,4vw,70px)}.wrap{padding-top:20px;padding-bottom:25px}.top{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}.mark{font:23px Georgia,serif;letter-spacing:4px;color:#e2c997}.mark small{font:600 11px An;letter-spacing:2px;margin-left:10px}.links a{border-bottom:1px solid #968362;margin-left:1rem;font-size:14px}.links a:first-child{margin-left:0}a{color:inherit;text-decoration:none}a:hover{text-decoration:underline}h1{font-size:clamp(30px,4vw,52px);font-weight:680;letter-spacing:-.05em;line-height:1.14;margin:30px 0 12px}h2{letter-spacing:-.03em;line-height:1.25;font-size:25px}header p{margin:0;color:#cbd2dd;max-width:965px}button,select{font:inherit;cursor:pointer;border:1px solid var(--line);border-radius:5px;color:inherit;background:white;padding:6px 13px}button:hover{border-color:var(--rust)}.controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:24px 0 0}button[aria-pressed=true]{background:var(--ink);color:white;border-color:var(--ink)}#place{max-width:100%;min-width:0;flex:1}#photos{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}figure{margin:0;min-width:0;position:relative}img{width:100%;display:block;background:#e4e5e2}figure span,.tag{position:absolute;top:10px;left:10px;font-size:12px;font-weight:690;letter-spacing:.09em;background:#142137e8;color:white;padding:4px 13px;border-radius:3px}figure:last-child span{background:#79512eec}#photos.one{display:block;margin-left:auto;margin-right:auto;max-width:1080px}#photos.swipe{position:relative}#photos.swipe figure+figure{position:absolute;inset:0}#photos.swipe figure+figure span{left:auto;right:10px}
#bar{width:100%;accent-color:#ab7e45;margin:10px 0 16px}.sub{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;color:#495469;font-size:14px;border-bottom:1px solid var(--line);padding:0 0 15px}.sub a{font-weight:700;color:#824c26}.sub code{overflow-wrap:anywhere}#note{color:#5d5c59;font-size:15px}#tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:20px 13px;margin:30px 0 90px}#tiles a{position:relative;font-size:14px;line-height:1.35;font-weight:620}#tiles a[aria-current=true] img{outline:3px solid #a57039}#tiles img{margin-bottom:9px}#tiles b{color:#8f6030;font-weight:570;margin-right:5px}
@media(max-width:760px){#photos{grid-template-columns:1fr}.controls{gap:5px}button,select{font-size:14px;padding:6px 9px}#place{flex-basis:100%;order:3}#tiles{grid-template-columns:1fr 1fr}.wrap{padding-top:13px}h1{margin-top:20px}}
"""
def heading(title,desc):
 return f'<!DOCTYPE html><html lang=ko><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} · AN’S R11</title><style>{css}</style><body><header><div class=wrap><div class=top><div class=mark>AN’S<small>CINEMA　/　11</small></div><div class=links><a href="index.html?level=1F">영화관 실행 ↗</a><a href="01_Compare.html">전후 비교</a><a href="02_Report.html">검사와 평가</a></div></div><h1>{title}</h1><p>{desc}</p></div></header>'
def build():
 groups=[('영화관','full low plaza plazaPM tickets street streetPM snack posters passage passagePM hall1 hall2 hall3 hall4 premium premiumPM rear4 rear4PM'),('관객 근접','family pram queue'),('로비와 동선','esc elevator upperLobby core lounge wc1 wc2 wc3 wc4'),('정문과 외벽','door doorPM front vestibule W2 W5 W11 court notesDay notes'),('지하 1층','gate sign gateNight tables chairs hatch corner'),('주차층','B2_SE B3_SE B4_SE B5_SE B2_exit B4_exit B4_exitSouth B5_lobby B5_family B5_pram B5_full'),('층별 단면','upper steps trace roof yard yardPM')]
 ordered=[dict(lookup[k],group=g) for g,ks in groups for k in ks.split()]
 assert len(set(q['key'] for q in ordered))==len(poses)==len(ordered)
 out=heading('같은 자리에서 본 10차와 11차','62개 시점에서 촬영한 전후 사진과 관객 근접 사진 3장입니다. 좌우 화살표 키로 이동하고 사진을 누르면 원본이 열립니다.')
 out+='''<main><div class=controls><select id=cat aria-label="분류"><option value="">모두 보기</option>''' + ''.join('<option>'+g+'</option>' for g,_ in groups)+'''</select><select id=place aria-label="장면"></select><button id=prev aria-label="이전">←</button><button id=next aria-label="다음">→</button><button id=mode aria-pressed=false>겹쳐 보기</button></div>
 <div id=photos></div><input id=bar type=range min=0 max=100 value=50 aria-label="전후 경계" hidden><div class=sub><strong id=meta></strong><code id=position></code><a id=live target=_blank rel=noopener>이 장면 열기 ↗</a></div><p id=note></p><section id=tiles></section></main>
 <script>const all='''+json.dumps(ordered,ensure_ascii=False)+r''';
 const $=s=>document.getElementById(s),sel=$('place'),cat=$('cat'),bar=$('bar'),photos=$('photos'),mode=$('mode')
 let rows=all,i=0,swipe=false
 const url=(q,v='a11')=>'comparisons/'+v+'/'+q.key+'.jpg'
 function items(){rows=all.filter(q=>!cat.value||cat.value===q.group);sel.replaceChildren(...rows.map((q,n)=>new Option((n+1)+' / '+rows.length+'　'+q.title,q.key)))
 $('tiles').innerHTML=rows.map((q,n)=>'<a href="#'+q.key+'"><img loading=lazy width=1280 height=800 style="height:auto" alt="" src="'+url(q)+'"><b>'+q.level+'</b>'+q.title+'</a>').join('')}
 function split(){if(!bar.hidden)photos.lastChild.style.clipPath='inset(0 0 0 '+bar.value+'%)'}
 function show(n){i=(n+rows.length)%rows.length;const q=rows[i];sel.selectedIndex=i
 Array.from($('tiles').children).forEach((el,j)=>el.setAttribute('aria-current',j===i))
 mode.hidden=q.individual||false;mode.textContent=swipe?'나란히 보기':'겹쳐 보기';mode.setAttribute('aria-pressed',swipe)
 bar.hidden=!!q.individual||!swipe;photos.className=q.individual?'one':swipe?'one swipe':''
 photos.innerHTML=(q.individual?['a11']:['a10','a11']).map(k=>'<figure><a target=_blank rel=noopener href="'+url(q,k)+'"><img src="'+url(q,k)+'" alt="'+k+' '+q.title+'"><span>'+(k==='a10'?'10차 · 이전':'11차 · 현재')+'</span></a></figure>').join('')
 split();$('meta').textContent=q.level+'　'+q.title+'　'+(q.sky===2?'밤':'낮')
 $('position').textContent='pose='+q.p.join(',')
 $('live').textContent=q.level==='EXT'?'외부 전경 열기 ↗':'이 장면 열기 ↗'
 $('live').href=q.level==='EXT'?'index.html':'index.html?debug&level='+q.level+'&pose='+q.p.join(',')+'&sky='+(q.sky||0)+'&time='+(q.time||0)+(q.low?'&deck=low':'')
 $('note').textContent=q.individual?'새 인물 동작을 보여 주는 단독 사진입니다. 촬영 시각은 시작 후 '+q.time+'초입니다.':q.level.endsWith('F')?'10차에 영화관이 없어 같은 월드 좌표에 있던 중정을 비교했습니다. 10차에는 높이 17m 위쪽을 가린 단면을 썼습니다. 신설 층의 내부 구성은 11차에만 있습니다.':'두 장 모두 1280 × 800입니다. 카메라 중심과 각도, 화면 높이를 고정했습니다.'
 if(location.hash!=='#'+q.key)history.replaceState(null,'','#'+q.key)}
 function hash(){const k=location.hash.slice(1);if(!rows.some(q=>q.key===k)){cat.value='';items()}show(Math.max(0,rows.findIndex(q=>q.key===k)))}
 cat.onchange=()=>{items();show(0)};sel.onchange=()=>show(sel.selectedIndex);$('prev').onclick=()=>show(i-1);$('next').onclick=()=>show(i+1)
 mode.onclick=()=>{swipe=!swipe;show(i)};bar.oninput=split;addEventListener('hashchange',hash)
 addEventListener('keydown',e=>{if(['INPUT','SELECT'].includes(e.target.tagName))return;if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)})
 items();hash()</script></body></html>'''
 save('01_Compare.html',out)
if __name__=='__main__':build()
