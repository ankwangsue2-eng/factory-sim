"""Generate the two self-contained review pages next to index.html. Python 3.9+."""
import json
from html import escape
from verify10 import read, D, A as ROOT
shots=read('poses')
spec=read('survey10')
tests=read('results')
assert tests['pass']
style=(D/'folio.css').read_text('utf8')
def save(name,title,nav,body,css):
 content=f"""<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} · AN’S B1</title><style>{style}
 {css}</style></head><body><main><header><div><b>AN<i>’</i>S</b><span>지하 1층　/　식품관</span></div>
 <nav><a href="index.html">3D 시작 ↗</a>{nav}<a href="03_Before_After.jpg">사진 모아보기</a></nav></header>{body}
 <footer><b>AN’S 백화점　·　10차</b><span class="grow">2026. 12. 14　/　Three.js r147</span><a href="00_Spec.md">명세 대조표</a><a href="checks/poses.json">촬영 좌표</a><a href="checks/results.json">자동 검사</a></footer></main></body></html>"""
 (ROOT/name).write_bytes(content.encode())
cmpcss="""
.choices{padding:0 0 18px}.choices a{font-size:14px;border-bottom:1px solid #bbbcae}.choices a[aria-current=true]{color:#8f571d;border-color:#8f571d}#pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;position:relative}
#pair figure{position:relative;min-width:0}#pair figure b{position:absolute;top:10px;left:10px;background:#142c26df;padding:4px 11px;border-radius:4px;color:white;font-size:13px;pointer-events:none}
#pair figure:last-child b{left:auto;right:10px;background:#875b26ef}
#pair.wipe{display:block;max-width:1050px;margin:auto;--pos:50%}
.wipe figure+figure{position:absolute!important;inset:0;clip-path:inset(0 0 0 var(--pos))}
#pair.wipe:after{content:"";position:absolute;top:0;bottom:0;left:var(--pos);border-left:2px solid white;box-shadow:0 0 3px #0009;pointer-events:none}
#slider{display:block;width:min(100%,1050px);margin:14px auto;accent-color:var(--leaf)}
#slider[hidden]{display:none}#bar{margin:0 0 15px}#desc{padding:12px 0 20px;font-size:14px}#desc code{padding:5px 8px;background:#ecebe4}
#thumbs{margin-top:20px;display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:16px}
#thumbs a{color:var(--ink);text-decoration:none;font-weight:600;font-size:14px}
#thumbs img{border-radius:4px;aspect-ratio:1.5;margin-bottom:6px}
#thumbs a[aria-current=true] img,#thumbs a:hover img{outline:3px solid #947035;outline-offset:2px}
#thumbs em{font:12px Pr,sans-serif;color:#8c602f;margin-right:8px}
#choose{max-width:100%}#bar .flex{gap:7px}
@media(max-width:760px){#pair{grid-template-columns:1fr}#thumbs{grid-template-columns:1fr 1fr;gap:12px}#bar{gap:10px}#bar .grow{display:none}#choose{width:100%}#desc .grow{display:none}#desc code{width:100%}#pair figure b{font-size:11px}}
"""
comp="""<section class="flex top"><div><small id="number"></small><h1 id="title" aria-live="polite"></h1></div><a id="open" class="btn on">이 위치에서 3D 열기 ↗</a></section>
<nav class="choices"><a href="#line">01　배식대</a><a href="#grid">02　식탁</a><a href="#core">03　피난계단</a><a href="#market">04　델리</a><a href="#counter">매대 정면</a><a href="#prep">조리실</a></nav><div id="bar" class="flex"><select id="choose" aria-label="촬영 위치"></select><div class="flex"><button id="prev">← 이전</button><button id="next">다음 →</button></div><div class="grow"></div>
<div class="flex"><button id="side" class="on" aria-pressed="true">나란히</button><button id="swipe" aria-pressed="false">겹쳐 보기</button></div></div>
<div id="pair"><figure><a id="old"><img id="a9" width="1500" height="1000" alt="9차"></a><b>9차</b></figure>
<figure><a id="new"><img id="a10" width="1500" height="1000" alt="10차"></a><b>10차</b></figure></div>
<input hidden id="slider" type="range" min="0" max="100" value="50" aria-label="두 화면 경계 이동">
<div class="flex" id="desc"><code id="pose"></code><span class="grow"></span><a id="base">9차 사진 확대 ↗</a><a href="checks/photo10.json">촬영 기록</a></div>
<section class="slab"><small>19 VIEWS</small><h2>수정 4곳과 세부 화면, 보존 구역</h2>
<p>앞의 네 쌍은 수정한 네 곳입니다. 이어서 근접 사진 아홉 쌍과 변경하지 않은 구역 여섯 쌍을 볼 수 있습니다. 사진을 누르면 원본 크기로 열립니다. 두 화면은 같은 정사영 카메라를 사용합니다. 좌표는 X, 바닥 기준 높이, Z, 방위각, 하향각, 화면 세로 길이 순입니다. 거리는 m, 각도는 라디안입니다.</p>
<div id="thumbs"></div></section>
<script>
const shots=__SHOTS__,el=id=>document.getElementById(id),num=i=>String(i+1).padStart(2,'0')
let at=0
shots.forEach(([key,name],i)=>{
 el('choose').add(new Option(num(i)+'　'+name,key))
 const a=document.createElement('a'),pic=document.createElement('img'),n=document.createElement('em')
 a.href='#'+key;pic.src='comparisons/'+key+'-a10.jpg';pic.loading='lazy';pic.alt='';n.textContent=num(i)
 a.append(pic,n,name);a.onclick=()=>window.scrollTo(0,0);el('thumbs').append(a)
})
function show(){
 at=shots.findIndex(r=>r[0]===location.hash.slice(1));if(at<0)at=0
 const [key,name,pose,level='B1']=shots[at],query='?debug&level='+level+'&pose='+pose.join(',')
 for(let a of document.querySelectorAll('.choices a'))a.setAttribute('aria-current',String(a.hash==='#'+key));el('choose').value=key;el('number').textContent=level+'　/　'+num(at)+'　OF　19';el('title').textContent=name
 el('pose').textContent='['+pose.join(', ')+']'
 el('open').href='index.html'+query;el('base').href='comparisons/'+key+'-a9.jpg'
 for(const [id,link,label] of [['a9','old','9차'],['a10','new','10차']]){
   el(id).alt=label+' · '+name;el(link).href=el(id).src='comparisons/'+key+'-'+id+'.jpg'
 }
 Array.from(el('thumbs').children).forEach((a,i)=>a.setAttribute('aria-current',String(i===at)))
}
function step(n){location.hash=shots[(at+n+shots.length)%shots.length][0]}
function mode(wipe){
 el('pair').classList.toggle('wipe',wipe);el('slider').hidden=!wipe
 for(const [id,state]of [['side',!wipe],['swipe',wipe]]){el(id).classList.toggle('on',state);el(id).setAttribute('aria-pressed',String(state))}
}
el('slider').oninput=e=>el('pair').style.setProperty('--pos',e.target.value+'%')
el('swipe').onclick=()=>mode(true);el('side').onclick=()=>mode(false)
el('prev').onclick=()=>step(-1);el('next').onclick=()=>step(1)
el('choose').onchange=e=>location.hash=e.target.value
onkeydown=e=>{if(!/INPUT|SELECT/.test(e.target.tagName)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}}
onhashchange=show;show()
</script>""".replace('__SHOTS__',json.dumps(shots,ensure_ascii=False))
save('01_Compare.html','같은 위치 비교','<a href="02_Report.html">검사 보고서</a>',comp,cmpcss)

def table(cols,rows,wide=False):
 return '<div class="t'+(' wide' if wide else '')+'"><table><thead><tr>'+''.join(f'<th scope="col">{i}</th>'for i in cols)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{elem}</td>' for elem in row)+'</tr>'for row in rows)+'</tbody></table></div>'

mobile=read('mobile')
pc=read('desktop')
f=mobile['floors']['B1']
perf=[]
for k,info in [('PC',pc),('휴대폰 모의',mobile)]:
 g=info['floors']['B1']
 perf.append((k,f"{info['boot']['first']/1000:.2f}초",f"{g['timing']['preview']:.2f}초",f"{g['timing']['full']:.2f}초",f"{g['home']['fps']:.1f}",f"{g['close']['fps']:.1f}"))
case=[
('line','주방과 식당 사이의 배식대','12m 상판 한 줄을 식당 쪽에 놓았습니다. 양끝에서 식판과 수저를 집어 가운데로 이동합니다. 양쪽 여섯 칸씩 바닥에 표시했고 중앙에 정수기를 두었습니다. 출입문 옆 반납대는 9차 자리입니다.','queue','대기 칸과 정수기'),
('grid','6행 6열, 마주 보는 216석','6인용 식탁 36개를 한 칸도 비우지 않고 배치했습니다. 중심 간격은 가로 2.6m, 세로 2.7m입니다. 의자를 포함해 양방향으로 1.2m씩 비웠습니다. 직원 출입문에서 각 의자 옆까지 0.25m 격자로 경로를 확인했습니다.','chairs','좌판과 등받이'),
('core','계단 북쪽에 이어진 부속실','지하 1층 식당의 남동쪽 28.8㎡를 비우고 부속실을 넣었습니다. 식당 쪽 방화문은 북쪽 벽에 있습니다. 아래 네 층과 코어 세 부분의 꼭짓점 좌표가 모두 같습니다. 겹쳐 보이는 계단 표면만 벽에서 3mm 띄웠습니다.','door','방화문 두 곳'),
('market','B 엘리베이터 홀에서 보이는 델리','마켓 북쪽의 굽은 경계에 맞춰 길이 2.5m의 냉장 매대 두 칸을 한 줄로 놓았습니다. 오늘찬 델리의 간판과 사진도 옮겼습니다. 50개 단면에서 매대 앞 통로 폭이 최소 2.75m였습니다.','counter','매대 정면')]
entries=''
for i,(key,title,desc,other,label)in enumerate(case):
 entries+=f"""<section class="slab"><small>0{i+1}　/　B1</small><h2>{title}</h2><p>{desc}</p><div class="gallery">"""
 for version,what in [('a9','9차'),('a10','10차')]:
  entries+=f'<figure><a href="01_Compare.html#{key}"><img width="1500" height="1000" src="comparisons/{key}-{version}.jpg" alt="{title} · {what}"></a><figcaption><b>{what}</b><a href="comparisons/{key}-{version}.jpg">원본 크기 ↗</a></figcaption></figure>'
 entries+=f'</div><nav><a class="btn on" href="01_Compare.html#{key}">두 화면 비교</a><a href="01_Compare.html#{other}">{label} ↗</a>'
 if key=='core':entries+=''.join(f'<a href="01_Compare.html#B{j}">지하 {j}층</a>'for j in range(2,6))
 if key=='market':entries+='<a href="01_Compare.html#prep">조리실 전경</a><a href="01_Compare.html#access">동쪽 카드문</a><a href="01_Compare.html#east">막은 입구</a>'
 entries+='</nav>'
 if key=='market':
  entries+='<div class="note"><b>옛 매장 B1-12</b>　화장실 벽 때문에 기존 북쪽 직원문으로 들어가면 재료 수납 공간까지만 갈 수 있습니다. 손님 입구는 막고, 조리 공간의 동쪽 벽에 직원용 카드문을 한 곳 더 냈습니다. 직원은 1.25m 폭으로 개수대와 조리대에 갈 수 있습니다. 손님이 들어갈 수 있는 칸은 0개입니다.</div>'
 entries+='</section>'
report=f"""<section class="flex top"><div><small>REVIEW　10　/　2026.12.14</small><h1>직원 식당과 식품관</h1></div>
<nav><a class="btn" href="00_Spec.md">대조표</a><a class="btn on" href="01_Compare.html">같은 위치에서 비교 ↗</a></nav></section>
<p>9차와 10차의 실행 화면을 같은 좌표, 같은 각도와 배율로 출력했습니다. 네 곳의 사진을 누르면 비교판에서 두 화면의 경계를 밀어 볼 수 있습니다.</p>
<div class="numbers"><div>배식대 길이<strong>12 m</strong></div><div>식탁과 좌석<strong>36개 · 216석</strong></div><div>SE 코어 일치<strong>5개 층</strong></div><div>델리 앞 통로<strong>최소 2.75 m</strong></div></div>
{entries}
<section class="slab"><small>05　/　VERIFICATION</small><h2>검사 {tests['assertions']}개 통과</h2>
<p>수정 구역 바깥에서 설명되지 않는 삼각형과 길찾기 격자 변화는 0건입니다. 기존 직원 주차 91칸과 지하 2~5층 자료, 외부, 카메라 조작은 유지했습니다. 식당 손님의 줄서기는 바닥 칸과 이동 경로로 확인했습니다. 사람을 움직이는 시뮬레이션은 추가하지 않았습니다.</p>
{table(['항목','9차','10차','확인 내용'],[('벽 조각',556,559,'부속실과 조리실 경계'),('문과 트임',78,79,'조리실 동쪽에 직원문 추가'),('글씨',227,228,'직원문 표기 포함'),('벽 부착물',109,111,'추가 문 부속물 포함'),('매단 판',11,11,'냉장 매대와 함께 기존 표지를 이동'),('대표 물건',149,149,'배치 변경은 좌표 기록에서 확인'),('방',41,41,'B1-12의 용도를 반찬 조리실로 변경')],True)}
<nav><a href="checks/cafeAudit.json">식당 동선</a><a href="checks/cafeMesh.json">완성 모형</a><a href="checks/stairs.json">계단</a><a href="checks/deli-audit.json">델리</a><a href="checks/preserve10.json">다른 구역</a><a href="checks/changes.json">좌표 변경</a><a href="checks/photo10.json">사진 검증</a></nav></section>
<section class="slab"><small>06　/　RENDERING</small><h2>지하 1층 전체 {f['food']['total']:,}삼각형</h2>
<p>보이지 않는 면을 없애고 같은 평면의 면을 합쳐 삼각형을 {read('pack10')['reduction']['saved']:,}개 줄였습니다. 모든 간판과 글씨, 지하 단면 및 화면 합성을 포함해 12만 개 이내입니다. 최적화 전후 지하 1층 사진 15쌍을 비교했습니다.</p>
{table(['환경','외부 첫 화면','B1 미리보기','B1 준비 완료','전경 FPS','근접 FPS'],perf)}
<p>층을 선택한 순간부터 시간을 쟀습니다. 휴대폰 모의 환경은 화면 390 × 844, CPU 4배 감속, DPR 2, 정적 굽기 배율 1입니다. 소프트웨어로 화면을 그렸고 카메라를 멈춘 상태에서 전경 5초와 근접 3.3초를 측정했습니다. 실기기나 이동 중 속도는 다를 수 있습니다.</p>
<nav style="margin-top:15px"><a href="checks/desktop.json">PC 기록</a><a href="checks/mobile.json">휴대폰 모의 기록</a><a href="checks/pack10.json">모형 복원</a><a href="checks/sources10.json">파일 비교</a></nav></section>"""
save('02_Report.html','10차 확인 결과','<a href="01_Compare.html">비교 사진</a>',report,"""
main{max-width:1240px}p{max-width:98ch}.slab p{margin:14px 0}
.numbers{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;padding:24px;color:#e0e8e3;font-size:14px;background:#113e34;border-radius:6px;margin:24px 0 35px}
.numbers strong{display:block;font-weight:650;color:#fffaf2;font-size:clamp(24px,2.35vw,36px);line-height:1.35;letter-spacing:-.035em}.gallery{display:grid;grid-template-columns:1fr 1fr;gap:15px;margin:19px 0 6px}.gallery img{aspect-ratio:1.5}.gallery figure{min-width:0}nav{gap:12px 19px}
@media(max-width:760px){.numbers{grid-template-columns:1fr 1fr;padding:16px;gap:16px 8px}.gallery{grid-template-columns:1fr;gap:6px}.numbers strong{font-size:22px}}
""")
