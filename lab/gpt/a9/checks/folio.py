"""Generate the two self-contained review pages next to index.html. Python 3.9+."""
import json
from html import escape
from verify9 import read, D, ROOT
shots=read('poses')
spec=read('spec9')
tests=read('results')
assert tests['pass']
style=(D/'folio.css').read_text('utf8')
def save(name,title,nav,body,css):
 content=f"""<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} · AN’S B1</title><style>{style}
 {css}</style></head><body><main><header><div><b>AN<i>’</i>S</b><span>지하 1층　/　식품관</span></div>
 <nav><a href="index.html">3D 시작 ↗</a>{nav}<a href="B1/B1_plan.png">원본 도면</a></nav></header>{body}
 <footer><b>AN’S 백화점　·　9차</b><span class="grow">2026. 12. 14　/　Three.js r147</span><a href="00_Spec.md">명세 대조표</a><a href="checks/poses.json">촬영 좌표</a><a href="checks/results.json">자동 검사</a></footer></main></body></html>"""
 (ROOT/name).write_bytes(content.encode())
cmpcss="""
#pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;position:relative}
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
<div id="bar" class="flex"><select id="choose" aria-label="촬영 위치"></select><div class="flex"><button id="prev">← 이전</button><button id="next">다음 →</button></div><div class="grow"></div>
<div class="flex"><button id="side" class="on" aria-pressed="true">나란히</button><button id="swipe" aria-pressed="false">겹쳐 보기</button></div></div>
<div id="pair"><figure><a id="old"><img id="game" width="1500" height="1000" alt="본 게임"></a><b>본 게임</b></figure>
<figure><a id="new"><img id="a9" width="1500" height="1000" alt="9차"></a><b>9차</b></figure></div>
<input hidden id="slider" type="range" min="0" max="100" value="50" aria-label="두 화면 경계 이동">
<div class="flex" id="desc"><code id="pose"></code><span class="grow"></span><a id="base">원본 코드로 보기 ↗</a><a href="checks/renders.json">촬영 기록</a></div>
<section class="slab"><small>26 VIEWS</small><h2>공간 8곳과 간판 18곳</h2>
<p>사진을 누르면 원본 크기로 열립니다. 두 화면은 같은 정사영 카메라를 사용합니다. 좌표는 X, 바닥 기준 높이, Z, 방위각, 하향각, 화면 세로 길이 순입니다. 거리는 m, 각도는 라디안입니다.</p>
<div id="thumbs"></div></section>
<script>
const shots=__SHOTS__,el=id=>document.getElementById(id),num=i=>String(i+1).padStart(2,'0')
let at=0
shots.forEach(([key,name],i)=>{
 el('choose').add(new Option(num(i)+'　'+name,key))
 const a=document.createElement('a'),pic=document.createElement('img'),n=document.createElement('em')
 a.href='#'+key;pic.src='comparisons/'+key+'-a9.jpg';pic.loading='lazy';pic.alt='';n.textContent=num(i)
 a.append(pic,n,name);a.onclick=()=>window.scrollTo(0,0);el('thumbs').append(a)
})
function show(){
 at=shots.findIndex(r=>r[0]===location.hash.slice(1));if(at<0)at=3
 const [key,name,pose]=shots[at],query='?debug&level=B1&pose='+pose.join(',')
 el('choose').value=key;el('number').textContent='B1　/　'+num(at)+'　OF　26';el('title').textContent=name
 el('pose').textContent='['+pose.join(', ')+']'
 el('open').href='index.html'+query;el('base').href='checks/Original.html'+query
 for(const [id,link,label] of [['game','old','본 게임'],['a9','new','9차']]){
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
def fmt(n):
 return '—' if n==None else f'{n:,}'
names=['B1','B2','B3','B4','B5']
counts=[(label,*[fmt(spec['floors'][k]['counts'][attr]) for k in names]) for attr,label in [('walls','벽'),('doors','문과 트임'),('labels','글씨'),('hangs','매단 판'),('wallAttach','벽 부착물'),('objs','대표 물건'),('restroomEntries','화장실 입구'),('stalls','주차층 칸 수')]]
mobile=read('mobile')
pc=read('desktop')
floor=mobile['floors']['B1']
total=floor['food']['total']
timing=floor['timing']
perf=[]
for label,rec in [('PC · 1배',pc),('모바일 · 4배 감속',mobile)]:
 b=rec['boot']
 f=rec['floors']['B1']
 perf.append((label,f"{b['first']/1000:.2f}초",f"{b['full']/1000:.2f}초",f"{f['timing']['preview']:.2f}초",f"{f['timing']['full']:.2f}초",f"{f['home']['fps']:.1f}",f"{f['close']['fps']:.1f}"))
scores=[
 ('도면·게임 일치',30,30,'방 41개와 벽·문·표지·물건의 필드를 대조했다. 원본이 제외하는 문과 매대를 그대로 제외했다.'),
 ('간판·홍보판',18,20,'그림 36장의 매장과 방향이 맞다. 판 위치는 별도 좌표가 없어 매장 경계와 기존 집기를 기준으로 정했다.'),
 ('재질·근접 표현',15,20,'게임의 재료와 접지 그림자를 살렸다. 확대하면 진열 상품과 식기 윤곽이 단순하고, 판 조명이 균일하다.'),
 ('층 전환과 조작',14,15,'지하 1층과 2층 왕복, 외부 복귀를 확인했다. 식품관은 정적인 공간 모형으로 문과 손님 동작은 평가하지 않았다.'),
 ('성능 검증',11,15,'삼각형 수와 준비 시간은 목표 안에 들었다. 실기기 연속 이동과 발열에 따른 속도 저하는 측정하지 못했다.')]
score=sum(a[1] for a in scores)
preview=''.join(f'<figure><a href="01_Compare.html#{key}"><img loading="lazy" width="1500" height="1000" alt="{escape(title)}" src="comparisons/{key}-a9.jpg"></a><figcaption><b>{escape(title)}</b><a href="01_Compare.html#{key}">비교 ↗</a></figcaption></figure>'for key,title,pose in shots if key in ['overview','produce','staff','noodle'])
p=read('framePixels')
rep=f"""<section class="flex top"><div><small>REVIEW　09　/　2026.12.14</small><h1>지하 1층 식품관</h1></div>
<div class="flex"><a class="btn" href="00_Spec.md">명세 대조표</a><a class="btn on" href="01_Compare.html#kitchen">같은 위치 비교 26쌍 ↗</a></div></section>
<section class="hero"><figure><a href="01_Compare.html#kitchen"><img src="comparisons/kitchen-a9.jpg" alt="푸드홀 매대 세 곳의 간판과 음식 사진, 대기선" width="1500" height="1000"></a></figure>
<div class="story"><small>AN’S　/　FOOD HALL</small><h2>게임과 같은 매대 위에<br>가게별 간판과 음식 사진</h2>
<p>외부에서 건물을 확대하고 오른쪽에서 <b>지하1</b>을 누르면 식품관으로 들어갑니다. 손님 통로부터 뒤쪽 직원 검수장까지 같은 조작으로 둘러볼 수 있습니다.</p>
<a class="btn" href="index.html?debug&amp;level=B1&amp;pose={','.join(map(str,shots[6][2]))}">사진 위치에서 바로 열기 ↗</a></div></section>
<div class="numbers"><div>자동 검사<strong>{tests['assertions']}개 통과</strong></div><div>삼각형 상한 합계<strong>{total:,}개</strong></div><div>모바일 모의 · B1 준비<strong>{timing['full']:.2f}초</strong></div><div>자체 평가<strong>{score} / 100</strong></div></div>
<section class="slab"><small>01　/　PLAN</small><h2>벽 556개와 문 78곳의 위치가 일치합니다</h2>
<p>본 게임의 지하 1층 생성 코드를 실행해 명세와 비교했습니다. 방 41개와 벽·문·글씨·매단 판·벽 부착물·대표 물건·화장실 입구의 기록에서 값이 다른 항목은 없었습니다. 원본 문 후보 141개 중 게임이 제외하는 63개를 뺐습니다.</p>
{table(['항목']+names,counts)}
<p>문 78곳은 냉장·냉동문 5개, 직원문 26개, 방화문 18개, 화장실문 6개, 엘리베이터문 21개와 트임 2곳입니다. 지하 2~5층과 외부에 쓰인 8차 파일 {len(read('inherited'))}개의 내용이 동일한지도 확인했습니다.</p>
<div class="note"><b>지하 1층 바닥</b>　손님 길과 직원 길은 평면과 게임의 구획을 따랐습니다. 별도 바닥 명세가 없어 임의의 유도선이나 문구를 더하지 않았습니다. 게임이 B1-27에 그리는 직원 주차 91칸과 횡단보도 10개는 보존하고 주차층 집계와 분리했습니다.</div>
<nav><a href="checks/audit9.json">게임 실행 대조</a><a href="checks/spec9.json">층별 집계</a><a href="checks/inherited.json">8차 원본 대조</a><a href="B1/B1_plan.png">평면도 ↗</a></nav></section>
<section class="slab"><small>02　/　STORE FRONTS</small><h2>간판 18장과 음식 사진 18장</h2>
<p>브랜드표 19행 중 그림이 있는 18개 항목을 사용했습니다. 자료에 없는 든든 직원식당의 그림은 만들지 않았습니다. 판의 좌표는 매장 경계와 매대 방향을 기준으로 잡았습니다. 보드레 과자점은 원본에 별도 매대가 없어 매장 입구에 붙였습니다.</p>
<div class="note"><b>한식 매대 한 곳에 두 브랜드</b>　브랜드표에는 주방 7개가 있습니다. 본 게임은 승강기 앞 통로를 비우려고 매대 하나를 건너뛰어 6개만 그립니다. 매대 수와 자리 모두 게임을 따르고, 무쇠솥 곰탕과 면가락 칼국수의 간판과 음식 사진을 한식 매대 위에 각각 나란히 달았습니다. <a href="01_Compare.html#noodle">자세히 보기 ↗</a></div>
<p>가게 앞에서 출력한 18개 화면의 간판과 사진을 종류별 원본 18장과 8개 방향으로 대조했습니다. {p['candidateTests']:,}번 비교한 결과 36장 모두 자기 매장 원본의 정방향과 가장 가까웠습니다. RGB 평균 차이는 255 중 {p['meanError']:.2f}입니다. 작은 가림은 평균값만으로 확인하기 어려워 글씨와의 교차 및 시선 324개도 별도로 검사했습니다.</p>
<nav style="margin-top:15px"><a href="B1/placements.json">배치 좌표</a><a href="checks/brandPixels.json">원본·텍스처</a><a href="checks/framePixels.json">화면·원본</a><a href="checks/brandCheck.json">매장 경계와 가림</a></nav></section>
<section class="slab"><small>03　/　CAMERA</small><h2>같은 위치, 같은 배율로 확인한 26쌍</h2>
<p>앱 내 브라우저에서 로컬 연결이 시간 초과돼, 저장소에서 받은 본 게임의 지하 1층 생성 코드와 9차를 오프라인으로 실행하고 각 3D 캔버스에서 사진을 직접 출력했습니다. 두 화면은 모두 1,500 × 1,000픽셀입니다. 비교 범위는 건물 내부이며 본 게임의 전체 메뉴와 동작은 제외했습니다.</p>
<div class="gallery">{preview}</div>
<nav><a href="01_Compare.html">26쌍 전체 보기 ↗</a><a href="checks/Original.html?debug&amp;level=B1&amp;pose={','.join(map(str,shots[0][2]))}">게임 원본 3D</a><a href="tools/gpt_compare_poses.json">비교 매크로 좌표</a></nav></section>
<section class="slab"><small>04　/　PERFORMANCE</small><h2>세부 모형 준비까지 {timing['full']:.2f}초</h2>
<p>지하 1층을 선택한 시점부터 쟀습니다. 게임에서 생성한 모형을 미리 묶어 두고, 선택한 층만 풀어서 그립니다. 간판과 홍보판 36장은 네 장의 텍스처로 묶었습니다. 8차 기준 11초와 비교한 값이며 기존 층의 준비 시간은 따로 유지됩니다.</p>
{table(['테스트 환경','외부 첫 화면','외부 완성','B1 미리보기','B1 완성','전경 FPS','근접 FPS'],perf)}
<p>모바일 모의 환경은 390 × 844 화면, CPU 4배 감속, DPR 2, 정적 굽기 배율 1을 사용했습니다. PC와 모바일 모두 오프라인 소프트웨어 렌더링입니다. 모바일 전경 {floor['home']['seconds']:.1f}초, 근접 {floor['close']['seconds']:.1f}초 동안 카메라를 멈추고 잰 값으로, 실제 폰이나 이동 중의 프레임 속도와 차이가 날 수 있습니다.</p>
<div class="note"><b>삼각형 예산</b>　본 게임 117,141개에 간판·홍보판 1,572개, 글씨 608개, 지하 단면 12개, 최종 화면 2개를 더했습니다. 모두 합쳐도 12만 개까지 {120000-total:,}개가 남습니다. 전경에서는 {floor['home']['baseTriangles']+floor['home']['movingTriangles']:,}개를 사용했습니다. 카메라를 멈추면 저장해 둔 화면을 한 번에 그립니다.</div>
<nav><a href="checks/mobile.json">모바일 모의</a><a href="checks/desktop.json">PC</a><a href="checks/pack9.json">모형 복원 검사</a><a href="checks/light9.json">그림자 계산</a></nav></section>
<section class="slab"><small>05　/　SELF ASSESSMENT</small><h2>자체 평가 {score}점</h2>
{table(['항목','점수','배점','판단 근거'],scores,True)}
<p>자동 검사는 수량·좌표·그림·실행 상태와 측정값을 확인합니다. 위 점수에는 화면을 보고 판단한 근접 표현과 검증 범위의 한계도 반영했습니다.</p></section>"""
save('02_Report.html','9차 검사 보고서','<a href="01_Compare.html">비교 사진</a>',rep,"""
main{max-width:1260px}.hero{display:grid;grid-template-columns:1.6fr 1fr;align-items:center;background:#103f35;color:white;border-radius:6px;overflow:hidden}
.hero img{border-radius:0}.story{padding:clamp(20px,3vw,40px)}.story small{color:#e1be8d}.story p{color:#e2ede7}.story a{display:inline-block;color:#fff;margin-top:20px}.story a:hover{background:#ffffff26}
.numbers{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;padding:24px 0 31px;color:var(--muted);font-size:14px}
.numbers strong{display:block;font-weight:650;color:var(--leaf);font-size:clamp(24px,2.4vw,36px);line-height:1.35;letter-spacing:-.035em}
.t+p{margin-top:12px}.gallery{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:22px 0}.gallery img{aspect-ratio:1.5}
@media(max-width:920px){.hero{display:block}.numbers{grid-template-columns:1fr 1fr}.gallery{grid-template-columns:1fr}.story h2 br{display:none}}
""")
