"""Assemble the standalone review. Keep the generated sources and no build caches."""
import json,csv,zipfile,shutil,os,sys,html,hashlib
from pathlib import Path
from PIL import Image
src=Path(__file__).resolve().parent;base=src.parent;top=base.parents[2];R=base/'report';stage=base.name
idx='abc'.index(stage[-1])
prior=['bd5d','bd6a','bd6b'][idx];label='6차-'+stage[-1].upper();prev=['5차-D','6차-A','6차-B'][idx];zipname='Bongdeok_1991_bd6'+stage[-1].upper()+'.zip'
R0=base.parent/prior/'report'
def get(p):return json.loads(p.read_text())
def tests(name):return get(R/'tests'/(name+'.json'))
c=tests('cameras');b=get(R0/'tests/cameras.json');checks=list(csv.reader(open(R/'checks.csv',encoding='utf-8-sig')))[1:]
sim=tests('simulation');mv=tests('movement');transit=tests('transit')
n=len(checks);err=sum(int(q[3])for q in checks);assert not err
size=(base/'index.html').stat().st_size
assert size<=15000000 and n>=141
res=tests('residents');nc=len(mv['cars']);np=len(res)
(R/'before').mkdir(exist_ok=True)
names=['동네 전경','놀이 골목과 이웃집','골목 정면','한옥 처마','아이 눈높이','골목 놀이','양옥 안마당','남도극장 · 종전 시점','봉덕시장','대봉로','바깥계단','옥상과 장독대','불란서식 양옥','꺾이는 층계참']
def shot(q):return f'<a href="{q}"><img loading="lazy" src="{q}" alt="{q}"></a>'
gallery=''
for j,name in enumerate(names,1):
 k=f'C{j}';assert c[k]['view']==b[k]['view'],k
 q='before/'+k+'.webp';before=R0/(k+'.png')
 im=Image.open(before);im.save(R/q,quality=90,method=3)
 assert im.size==Image.open(R/(k+'.png')).size
 gallery+=f'<article id="{k}"><h3><a href="../index.html?fixed&amp;view={j}">{k}　{name} ↗</a></h3><div class="duo"><figure>{shot(q)}<figcaption>{prev}</figcaption></figure><figure>{shot(k+".png")}<figcaption>{label} · {c[k]["stats"]["calls"]}회 · {c[k]["stats"]["triangles"]:,} △</figcaption></figure></div></article>'
data=get(src/'edition.json')
exec((src/'score.py').read_text())
exec((src/'play_report.py').read_text());data['extra']=play_review()
exec((src/'people_report.py').read_text());data['extra']=data.get('extra','')+extra_cast()
exec((src/'live_report.py').read_text());data['extra']=live_review()+data.get('extra','')
exec((src/'revision6.py').read_text())
f=''.join(f'<li>{s}</li>'for s in data['changes'])
testsrows=''.join('<tr>'+''.join(f'<td>{html.escape(str(y))}</td>'for y in x[:4])+'</tr>'for x in checks)
rows='';screen=[]
for s in sim:
 txt='골목'if s['scene']=='lane'else'큰길'
 text=[txt,'%.2f'%s['dpr'],' × '.join(map(str,s['buffer']))]+[str(z['fps'])+' / '+str(z['p95'])for z in s['rows']]+[str(max(z['calls']for z in s['rows']))]
 rows+='<tr>'+''.join('<td>'+a+'</td>'for a in text)+'</tr>';screen.append(' | '.join(text))
limit=data['limits']
note=f"""비교 사진은 {prev}와 위치·각도·배율·출력 크기를 맞춰서 두 판 모두 1920 × 1080으로 담았습니다. 같은 조건에서 비교하기 위해 C8에는 옛 낮은 각도를 적용했습니다. 제목을 누르면 종전 시점으로 열리며 극장은 앞마당이 보이는 각도로 시작합니다. 처음 실행하는 {label}의 구도는 산책 시점 14곳에서 확인할 수 있습니다."""
desc=f"""삼성폰에서 광수 님이 확인한 2차-C의 DPR 1.25는 고정·회전·확대 60.1 FPS, p95 16.7 ms입니다. 이 판의 삼성폰 FPS는 미확인입니다. 아래 값은 PC의 소프트웨어 렌더러에서 측정해 폰 속도로 환산할 수 없습니다. 창 크기는 384 × 702 CSS 픽셀이며, 두 번째 시험에는 기기 배율 2를 적용했습니다."""
style="""*{box-sizing:border-box}body{margin:0;background:#f4f0e5;color:#232f2a;font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;line-height:1.74;word-break:keep-all}main,header,footer{width:min(1420px,94%);margin:auto}header,section{padding:42px 0;border-bottom:1px solid #c2baa6}header div{padding:12px 0}small{font:700 13px/1.4 monospace;letter-spacing:.12em;color:#965734}h1,h2,h3{margin:0 0 14px;line-height:1.3}h1{font-family:serif;letter-spacing:-.055em;font-size:clamp(30px,5vw,69px);margin-top:16px}h2{font-size:clamp(21px,3.2vw,36px)}a{color:#285947;text-decoration:none}nav{display:flex;gap:12px;flex-wrap:wrap}nav a{border:1px solid #aca794;padding:7px 17px;border-radius:30px}nav a:first-child{background:#254e40;color:white}img{width:100%;display:block;aspect-ratio:16/9;object-fit:cover;border-radius:5px}.duo{display:grid;grid-template-columns:1fr 1fr;gap:14px}figure{margin:0}.phones{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:610px}.phones img,img[src^="Touch"]{aspect-ratio:auto;object-fit:contain}figcaption{padding:6px 0;color:#665743;font-size:14px}p{max-width:850px}article{margin-top:40px}table{border-collapse:collapse;font-size:14px;width:100%}th,td{padding:7px 11px;text-align:right;border-bottom:1px solid #d8d3c2;white-space:nowrap}th{color:#faf1db;background:#254e40}th:first-child,td:first-child{text-align:left}summary{cursor:pointer;color:#305044;padding:12px 0;font-weight:700}.scroll{overflow:auto}em{color:#a15129;font-style:normal;font-weight:bold}footer{padding:34px 0 60px}@media(max-width:760px){.duo{grid-template-columns:1fr}section,header{padding:25px 0}p,li,nav{font-size:14px}}"""
body=f"""<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>봉덕동 1991 · {label} 검수</title><style>{style}</style>
<header id="top"><small>대구 남구　 /　 1991.10.15　 /　 {label}</small><h1>{data['title']}</h1>
<div>인물 {np}명　·　주행 {nc}대　·　{n}항목 중 실패 {err}　·　실행 {size/1e6:.2f} MB</div>
<nav><a href="../index.html">동네 산책 ↗</a>{links6}<a href="lanes/index.html">담·계단 이동 전후</a><a href="alleys.csv">골목 176</a><a href="#lenses">산책 시점 14곳</a><a href="#afternoon">골목 풍경</a><a href="#check">검사표</a><a href="#screen">폰 시험</a><a href="#gallery">C1 – C14</a><a href="plan.html">필지 찾기</a><a href="routes.csv">목적지 표</a></nav></header>
<main>{rubric}<section><div class="duo"><figure>{shot('Apron.png')}<figcaption>남도극장 앞마당 · 가린 집 0채</figcaption></figure><figure>{shot('Booth.png')}<figcaption>정문과 매표구 · 앞마당에서 눈높이로</figcaption></figure></div><ul>{f}</ul><p><em>남은 한계</em>　{limit}</p></section>
{data.get('extra','')}
<section id="check"><small>01　 /　 동선</small><h2>한 집씩 문 앞까지</h2>
<p>4,624개 지점과 5,115개 연결선에 사람의 반경 45cm를 적용했습니다. 정류장 두 곳과 극장 북쪽·시장 동쪽에서 출발해 왕복을 확인했습니다. 주택은 대문을 지나 현관 앞, 가게는 유리문 앞까지입니다. 건물 내부의 보행은 지원하지 않습니다.</p>
<p>주택 314채 · 일반 점포 67칸 · 시장 53칸 · 극장 1곳. 극장 정문은 동쪽 면 북동쪽 끝을 향한 추정 복원이며, 정면 15.07 × 3.5m는 관객 통행과 대기를 위한 설계 치수입니다. 뒤쪽 부속동 벽을 1.43m 물리고 지붕 아래 길을 냈습니다.</p>
<p>최고 상세도에서 실제 삼각형 교차와 바닥 높이별 장애물 투영을 검사했습니다. 손잡이·기둥 부착과 같은 의도한 접합, 나뭇잎의 처마 위 겹침은 제외합니다. 9곳에 시험용 장벽을 넣고, N2의 난간 한 곳을 제거한 뒤 각각 검출했습니다.</p>
<p>이동 기록은 {transit['seconds']:g}초간 10Hz로 저장했습니다. 사람 {transit['peopleSamples']:,}표본, 차량 {transit['vehicleSamples']:,}표본입니다. 보행자끼리 중심 간격 35cm 미만은 {transit['pairs']}쌍·시점이었습니다. 길이 막혔는지 확인하는 검사와 군중 간격은 따로 집계했습니다.</p>
<details><summary>검사 {n}항목 모두 보기</summary><div class="scroll"><table><tr><th>검사</th><th>대상</th><th>통과</th><th>실패</th></tr>{testsrows}</table></div></details>
<nav><a href="checks.csv">전체 검사표</a><a href="rail_edges.csv">난간</a><a href="market53.csv">시장</a><a href="tests/details.json">품목과 좌판 검사</a><a href="tests/movement.json">이동 기록</a></nav></section>
<section id="screen"><small>02　 /　 터치와 선명도</small><h2>화면 배율과 이동 시험</h2><div class="duo" style="max-width:700px"><figure>{shot('Touch.png')}<figcaption>골목 풍경 · 고무줄</figcaption></figure><figure>{shot('TouchTheatre.png')}<figcaption>골목 풍경 · 극장 줄</figcaption></figure></div><p>세로 화면에서 한 손가락 회전과 두 손가락 확대를 입력해 실제 카메라 이동을 확인했습니다. 움직임과 손을 뗀 뒤 8개 시점 모두 768 × 1404 px를 유지했습니다. 실외 대표 다섯 장면의 채도 중앙값은 {min(q['saturation'] for q in c.values() if 'saturation' in q):.1f}~{max(q['saturation'] for q in c.values() if 'saturation' in q):.1f}%였습니다.</p><p>{desc}</p>
<div class="scroll"><table><tr><th>장면</th><th>DPR</th><th>렌더링 px</th><th>고정</th><th>회전</th><th>확대</th><th>최대 호출</th></tr>{rows}</table></div>
<p>각 칸은 평균 FPS / p95 밀리초입니다. <a href="tests/simulation.json">구간별 표본 수와 GPU 정보 ↗</a></p>
<p>기본 상한은 2.0입니다. 실제 폰에서 ⓘ → 최대 선명도 찾기를 실행하면 기기값부터 낮춰 보며 골목과 큰길의 여섯 구간이 모두 58.5 FPS 이상, p95 20.1ms 이하인 가장 높은 시험 배율을 저장합니다. 모두 미달이면 최저 배율로 표시합니다. 기기별 최대 295만 화소이며 조작 중에는 배율을 바꾸지 않습니다.</p></section>
<section id="gallery"><small>03　 /　 같은 카메라</small><h2>{prev}와 {label} 비교</h2><p>{note}</p>{gallery}</section></main><footer><a href="#top">맨 위로 ↑</a></footer></html>"""
(R/'index.html').write_text(body)
(base/'README.md').write_text(f"""# 봉덕동 1991 · {label}

{textscore}

[동네 산책](index.html)　[결과와 사진](report/index.html)　[필지 찾기](report/plan.html)　[골목 수정 전후](report/lanes/index.html)　[176개 검사 구간](report/alleys.csv)

{read6}

{n}항목 중 실패 {err}건 · 인물 {np}명 · 주행 {nc}대 · 실행 {size:,}바이트

"""+'\n'.join('- '+v for v in data['changes'])+f"""

## 폰 확인

{desc}

ⓘ → 최대 선명도 찾기에서 기기 배율과 2.0, 1.75, 1.5, 1.25, 1.0 중 상한과 중복을 제외하고 높은 순으로 시험합니다. 일반 조작 중 화질은 고정됩니다. 실폰 결과는 해당 기기의 저장소에만 기록합니다.

## 읽을 때 유의할 점

{limit}

{note}

## 다시 검사하기

src 폴더에서 python build.py로 실행 HTML을 만듭니다. 실행판 검사는 Linux에서 bash inspect.sh로 시작합니다. makeD.sh는 2차의 원래 배치를 만드는 도구여서 새 나무 위치를 덮어씁니다. 임시 파일은 한 번에 한 판씩 사용합니다. 도구는 Python, Shapely 2.1 이상, SciPy, NumPy, Pillow, g++, Node와 Chromium 및 Playwright입니다. CHROME 환경 변수에 브라우저 경로를 지정합니다. python fieldtest.py motion 180 이후 inspect 폴더에서 python moving.py와 python validate.py를 실행합니다. 촬영과 배율 시험은 src에서 python fieldtest.py photos 및 python fieldtest.py phone을 사용합니다. 새 구도는 python fieldtest.py lenses, 사진 저장과 따라가기는 python fieldtest.py lenscontrols로 검사합니다. 도감은 python fieldtest.py lineup, 승하차는 python fieldtest.py actions, 인물 검사는 python reviews.py로 확인합니다. 골목 카메라는 python fieldtest.py scenes, 간판은 python fieldtest.py signs, 터치는 python fieldtest.py touch로 검사합니다. bash inspect.sh 뒤에는 inspect 폴더에서 python freezone.py와 python horizon.py를 실행한 뒤 다시 빌드합니다. 10분 검사는 node dry.cjs 600을 실행하고 inspect 폴더에서 python long.py를 실행합니다. report/tests에는 저장된 측정치와 동작 표본이 있습니다. 카메라와 촬영은 fieldtest.py gallery로 한 번에 실행할 수 있습니다. 60분 검사는 src에서 node extended.cjs 3600을 실행한 뒤 inspect에서 python hour.py로 분석합니다. 나무 검사는 reviews.py에서 자동으로 실행합니다. 직전 판과 함께 두고 edition.py를 실행하면 비교 보고서와 압축 파일을 만듭니다.
""")
for k in ['pairs','compare','boards']:
 if (R/k).exists():shutil.rmtree(R/k)
for q in [*R.glob('Phone*.png'),*(R/'tests').glob('*.json')]:
 if q.stem not in ['long6','ledger6','alley6','opposition','cameras','movement','simulation','rail','proportions','edges','residents','transit','pilot','actions','routeEvents','cast','street','palette3','games','touch','assets','stress','signs','trees','control','hour','details','bodies','lenses','origins','pose']:q.unlink()
for q in ['publish.py','release_check.py','recapture.py','runtime_check.py','verify_motion.py','gesture_test.py','artcheck.py','launch.py','rebuild.py','control.py','plate.html','inspect/gates.py']:
 if (src/q).exists():(src/q).unlink()
sha=hashlib.sha256((base/'index.html').read_bytes()).hexdigest()
record=dict(stage=stage,previous=prior,sha256=sha,checks=n,failures=err,terrain=get(src/'plan.json')['w']['goals'],physicalPhoneVerified=False)
(R/'tests'/'release.json').write_text(json.dumps(record,ensure_ascii=False,indent=1))
with zipfile.ZipFile(top/zipname,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4)as z:
 for q in sorted(base.rglob('*')):
  if not q.is_file() or '__pycache__'in str(q)or q.suffix in ['.so','.dat','.pkl','.pyc']or q.name in ['obj.json','gates.json']:continue
  z.write(q,q.relative_to(top))
with zipfile.ZipFile(top/zipname)as z:assert z.testzip()is None and z.read('lab/gpt/'+stage+'/index.html')==(base/'index.html').read_bytes()
print(top/zipname,(top/zipname).stat().st_size,n,'checks',sha)
