"""Offline original-to-model contact sheet. The reference JPEGs remain unchanged.
Only the HTML view window selects a single person on each 1344 x 756 sheet.
"""
import html,json
import numpy as np
from functools import lru_cache
from PIL import Image
# id / title / height / top / chin / note / front + rear sheets
# Each sheet has a left boundary, inter-pose split and right boundary. Front
# and profile centres are chosen independently so neither view is stretched.
people=[
 (1,'양갈래 머리 아이',128,129,230,'붉은 카디건과 체크 주름치마, 양쪽으로 묶은 머리를 봐 주세요.',('D01',341,535,676,443,601),('R01',347,531,679,443,601)),
 (30,'책가방 멘 학생',168,118,208,'남색 교복의 깃과 반듯한 어깨, 가방이 등에서 떨어진 깊이를 비교해 보세요.',('F08',676,863,1013,773,931),('R08',682,858,1012,773,930)),
 (20,'앞치마 두른 아주머니',155,111,210,'촘촘한 파마와 앞치마 매듭, 꽃무늬가 무릎을 따라 도는 모양을 보세요.',('F06',14,215,344,122,276),('R06',14,211,345,122,276)),
 (13,'은빛 파마 할머니',152,118,215,'은빛 곱슬머리와 회녹색 조끼, 소매와 바지의 잔무늬를 확인해 주세요.',('F04',355,545,668,450,603),('R04',357,541,673,450,603)),
 (24,'서류 가방 든 아저씨',169,115,204,'빗어 넘긴 머리와 넥타이, 손에 든 가방이 뒷모습에서 어떻게 보이는지 살펴보세요.',('F07',13,218,345,125,276),('R07',13,211,345,125,276))]
views=[(0,'정면'),(90,'옆모습'),(180,'뒷모습'),(135,'뒤 45°')]
def publish(out,c,m,gates):
 @lru_cache(maxsize=12)
 def sheet(key):
  return np.asarray(Image.open(out/'original'/(key+'.jpg'))).min(axis=2)
 @lru_cache(maxsize=40)
 def rule(key,split):
  # Slightly nonparallel margins between two neighbouring figures, e.g., an
  # overhanging briefcase. Find a paper-only path for the CSS clipping edge.
  A=sheet(key).astype(float)
  l=max(split-35,0);r=min(split+36,1344)
  cost=np.maximum(0,247-A[:,l:r])**1.2+np.abs(np.arange(l,r)-split)*.075
  links=np.zeros(cost.shape,np.int32)
  for j in range(1,len(cost)):
   v=cost[j-1]
   choices=np.stack([np.pad(v[1:],(0,1),constant_values=1e8)+.85,v,np.pad(v[:-1],(1,0),constant_values=1e8)+.85])
   links[j]=1-np.argmin(choices,axis=0)
   cost[j]+=choices.min(axis=0)
  u=np.zeros(len(cost),np.int32);u[-1]=cost[-1].argmin()
  for j in range(len(cost)-1,0,-1):u[j-1]=u[j]+links[j,u[j]]
  knots=[0,*list(np.nonzero(np.diff(u,2))[0]+1),len(u)-1]
  return [f'{100*(l+u[y]+.5)/1344:.4f}% {100*y/755:.4f}%' for y in knots]
 def ref(data,v,small):
  id,title,cm,top,chin,guide,first,back=data
  src,left,sep,right,x1,x2=first if v<2 else back
  x=x1 if v in(0,2)else x2
  inside=(left,sep) if v in(0,2)else(sep,right)
  h=(chin-top)*1.57 if small else (686-top)*1.105
  w=h if small else h*536/1240
  y=(top+chin)*.5 if small else (top+686)*.5
  xa,xb=inside
  poly=','.join(rule(src,xa)+list(reversed(rule(src,xb))))
  css=f'width:{134400/w:.5f}%;left:{50-x*100/w:.5f}%;top:{50-y*100/h:.5f}%;clip-path:polygon({poly})'
  return f'<span class="cell source"><img width="1344" height="756" src="original/{src}.jpg" style="{css}" alt="{title} {views[v][1]} 원화"></span>'
 def pair(data,v,small):
  id,title=data[:2];ang,pose=views[v]
  shot='%02d-%03d'%(id,ang)+('-head'if small else'')+'.webp'
  hint='머리'if small else'전신'
  return f'<button type="button" class="pair {"head"if small else"full"}" data-hint="{title} · {pose} · {hint}" aria-label="{title} {pose} {hint} 크게 비교">{ref(data,v,small)}<span class="cell"><img src="{shot}" alt="{title} {pose} 모형"></span></button>'
 def article(data,position):
  id,title,cm,top,chin,guide,first,back=data
  code=f'D{id//4+1:02d}-{1+id%4}'
  body=''
  for v,(angle,pose)in enumerate(views):
   body+=f'''<div class="panel"><a class="pose" href="../../index.html?portrait={id}&amp;angle={angle}">{pose} <span>{angle}° ↗</span></a>
   <div class="compare"><div class="label"><span>원화</span><span>3D</span></div>{pair(data,v,False)}{pair(data,v,True)}</div></div>'''
  strip=''.join(f'<a href="{x["file"]}"><img src="{x["file"]}" alt="{title} 걸음 {x["angle"]}°"><span>{x["angle"]}°</span></a>'for x in c['motion'] if x['id']==id and x.get('file'))
  return f'''<section id="who{id}">
  <div class="detail"><div><small>0{position}　/　{code}　·　{cm} cm</small><h2>{title}</h2><p>{guide}</p></div>
  <div class="links"><a href="original/{first[0]}.jpg">원화 {first[0]}</a><a href="original/{back[0]}.jpg">원화 {back[0]}</a><a class="main" href="../../index.html?portrait={id}">직접 돌려보기 ↗</a></div></div>
  <div class="cards">{body}</div><details><summary>걸음 확인　·　여덟 방향</summary><div class="steps">{strip}</div></details><a class="up" href="#top">다섯 사람 목록 ↑</a></section>'''
 hero=''.join(f'<a href="#who{d[0]}"><img src="{d[0]:02d}-000.webp" style="height:{d[2]/169*100:.3f}%" alt="{d[1]}"></a>'for d in people)
 cards=''.join(article(d,j+1)for j,d in enumerate(people))
 styles="""*{box-sizing:border-box}html{scroll-padding-top:13px}body{margin:0;background:#f5f2e9;color:#25342c;font-family:'Apple SD Gothic Neo','Noto Sans CJK KR','Malgun Gothic',sans-serif;word-break:keep-all;letter-spacing:-.024em;line-height:1.6}body:has(dialog[open]){overflow:hidden}main{width:min(94%,1550px);margin:auto}a{color:#215740;text-decoration:none}a:hover{color:#873f2b}a:focus-visible,button:focus-visible{outline:3px solid #9f6039;outline-offset:2px}h1,h2,p{margin:0}h1,h2{font-family:'Noto Serif CJK KR','Batang',serif;letter-spacing:-.058em;line-height:1.3}h1{font-size:clamp(33px,3.66vw,67px);margin:12px 0 20px}h2{font-size:clamp(25px,2.36vw,44px);margin:5px 0 8px}
 section,header{border-bottom:1px solid #ccc6b7;padding:38px 0}small{font-size:13px;font-weight:750;letter-spacing:.035em;color:#944e30}p{font-size:clamp(14px,1.07vw,17px);color:#5c6055;max-width:780px}
 header{display:grid;gap:4vw;grid-template-columns:1fr 1.22fr;align-items:center;padding:50px 0}.strip{display:flex;align-items:end;justify-content:center;background:white;padding:2.5% 1%;border-radius:15px;overflow:hidden}.strip a{display:flex;justify-content:center;align-items:end;height:min(23vw,408px);width:20%;transition:background .15s}.strip img{max-width:115%;object-fit:contain;display:block;object-position:center bottom;mix-blend-mode:multiply}.strip a:hover{background:#f6eee3}
 .links{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.links a,.links button{display:inline-flex;min-height:40px;align-items:center;border-radius:24px;border:1px solid #cac5b8;font-size:14px;padding:7px 15px;white-space:nowrap;cursor:pointer;font-weight:630;letter-spacing:-.022em}.links .main,.links button.main{color:white;background:#254936;border-color:#254936}.links .main:hover{background:#42644e}.detail,.dialogtitle{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}
 .cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px;margin-top:21px}.pose{display:flex;justify-content:space-between;padding:7px 3px;font-size:15px;font-weight:700}.pose span,.up{font-weight:540;color:#75685b;font-size:13px}.up{display:block;text-align:right;padding:13px 2px 0}
 .compare{border-radius:10px;overflow:hidden;background:white;border:1px solid #dcd8ce}.label,.pair{display:grid;grid-template-columns:1fr 1fr;text-align:center;width:100%}.label{font-size:12px;font-weight:690;color:#77634a;padding-top:8px}.label span+span{color:#315941}
 button{font-family:inherit;color:inherit;background:none;border:0;padding:0;margin:0}.pair{cursor:zoom-in}.pair:hover{outline:2px solid #b1bdae;outline-offset:-2px}.pair.head{border-top:1px solid #d7d2c9}.cell{display:block;position:relative;overflow:hidden;aspect-ratio:536/1240;background:white}.head .cell{aspect-ratio:1}.cell img{display:block;width:100%;height:auto}.source img{position:absolute;max-width:none}
 .steps{margin-top:12px;display:grid;grid-template-columns:repeat(8,1fr);gap:5px}.steps a{border-radius:8px;padding:4px 0;text-align:center;font-size:12px;background:#fff}.steps img{width:100%;height:auto;display:block}@media(max-width:800px){.steps{grid-template-columns:repeat(4,1fr)}}
 .checking{display:grid;grid-template-columns:1fr 1fr;gap:38px}.rules{display:grid;grid-template-columns:1fr 1fr;gap:12px}.rules img{width:100%;height:auto;border-radius:10px}details{margin-top:18px}summary{font-weight:710;cursor:pointer;color:#285a40}ul{padding-left:1.4em}li{font-size:14px;margin:7px 0}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;font-size:14px;margin:14px 0 20px}th,td{padding:8px 10px;border-bottom:1px solid #c8c1b4;text-align:right;white-space:nowrap}th{text-align:right;background:#e5e6d9}th:first-child,td:first-child{text-align:left}.scroll{overflow:auto}.phone{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:20px 0 12px}.phone img{width:100%;height:auto;border-radius:10px}
 dialog{border:none;border-radius:17px;background:#fcfaf3;width:min(96vw,930px);max-height:95dvh;padding:15px 18px;box-shadow:0 10px 72px #17161140}dialog::backdrop{background:#222d25bd}.dialogtitle{margin-bottom:7px}.dialogtitle b{font-size:16px}.dialogtitle .links button{min-height:36px}.big{width:min(100%,58dvh);margin:auto;background:white}.big:has(.head){width:min(100%,132dvh)}.big .pair{cursor:default}.big .pair:hover{outline:none}.over .pair{display:grid;grid-template-columns:1fr}.over .cell{grid-row:1;grid-column:1}.over .source{z-index:2;opacity:.48}.over .label{display:none}.over.big{width:min(92%,31dvh)}.over.big:has(.head){width:min(92%,70dvh)}.legend{font-size:12px;color:#736956;text-align:center;margin-top:9px}.overlay-hint{display:none}.over+.legend .overlay-hint{display:inline}.over+.legend .hint{display:none}
 @media(max-width:1024px){.cards{grid-template-columns:1fr 1fr}.checking{grid-template-columns:1fr}.phone{max-width:720px}header{grid-template-columns:1fr;gap:20px}.strip a{height:39vw}.detail{gap:14px}}
 @media(max-width:586px){main{width:92%}header,section{padding:25px 0}.cards{gap:14px 7px;margin-top:10px}.pose{font-size:14px}.pose span{font-size:12px}.links a,.links button{font-size:12px;padding:6px 12px;min-height:36px}.links{gap:5px}dialog{padding:12px}.dialogtitle b{font-size:14px}.checking{gap:30px}.phone{gap:7px}.legend{font-size:11px}th,td{font-size:13px;padding:7px}.label{font-size:11px}.strip a{height:41vw}}
 @media(max-height:480px){dialog{padding:8px 11px}.dialogtitle{margin-bottom:5px}.legend{display:none}.big{width:min(92%,57dvh)}.over.big{width:min(92%,29dvh)}.over.big:has(.head){width:min(92%,65dvh)}}"""
 mesh={x['id']:x for x in c['geometry']}
 levels=''.join('<tr><td>'+d[1]+'</td>'+''.join(f'<td>{u:,}</td>'for u in mesh[d[0]]['triangles'])+'</tr>'for d in people)
 rows=''.join('<tr>'+''.join(f'<td>{v}</td>'for v in [r['mode'],r['samples'],r['fps'],r['p95'],r['calls']])+'</tr>'for r in m['rows'])
 checkrows=''.join('<li>'+x['test']+'　'+f"{x['n']:,}"+'　'+('통과'if x['ok']else'미통과')+'</li>'for x in gates)
 tests=c['records']+c['motion']+c['sweep']
 bright_frames=[v for v in tests if v.get('extrema')]
 notes=''
 if bright_frames:
  shot=max(bright_frames,key=lambda x:len(x['extrema']))
  xx,yy,kind=zip(*shot['extrema'])
  if all(v['id']==13 and v['dark']==0 for v in bright_frames):notes='모두 할머니 은발의 밝은 점입니다. '
  notes+=f"이 점들이 가장 많이 나온 {shot['width']} × {shot['height']} 사진에서는 {1+max(xx)-min(xx)} × {1+max(yy)-min(yy)}픽셀 안에 모여 있습니다. "
 checks=f'''<section class="checking" id="check"><div>
 <small>자체 검사　/　입체 형태와 색</small><h2>원화를 가려도 형태와 색이 남는가</h2>
 <p>기존에 몸 전체를 칠할 때 쓰던 그림을 시험 중에만 자홍색 한 칸으로 바꾸고 같은 장면을 다시 그렸습니다. 기존 방식으로 만든 아이의 정면에서 {c['control']['changed']:,}픽셀이 바뀌었습니다. 새 다섯 사람의 전신·머리·걸음 {len(tests)}장에서는 총 {sum(x['changed']for x in tests):,}픽셀이 바뀌었습니다.</p>
 <div class="scroll"><table><tr><th>인물</th><th>정밀 △</th><th>표준 △</th><th>간소화 △</th></tr>{levels}</table></div>
 <p>15°마다 머리를 돌려 120개 시점에서 머리 중앙의 타원 안에 빈 곳이 있는지도 확인했습니다. 머리 확대 140장의 위쪽 63%에서 배경과 반투명한 가장자리를 빼고 세 색 성분이 모두 251 이상 또는 7 이하인 픽셀은 {sum(x['bleach']+x['dark']for x in tests if x['head']):,}개였습니다. {notes}대각선도 이웃으로 보고 사진 너비의 1% 이상 이어진 흰 점이나 검은 점을 찾았습니다. 이 시험만으로 모든 줄무늬를 판별할 수는 없습니다. 바깥 머리카락 끝이나 옷의 작은 틈, 원화와의 닮음은 위 사진과 직접 회전 화면에서 함께 봐 주세요.</p>
 <details><summary>검사표 {len(gates)}개 항목</summary><ul>{checkrows}</ul>
 <div class="links"><a href="checks.json">검사표</a><a href="comparison.json">촬영 기록</a><a href="references.json">원본 대조값</a></div></details></div>
 <div><small>부하 시험　/　대표 5명</small><h2>같은 화면에서 함께 걷기</h2>
 <p>기기 화면을 본뜬 PC의 소프트웨어 렌더링 결과입니다. 창 {m['inner'][0]} × {m['inner'][1]}, 화면 {m['pixels'][0]} × {m['pixels'][1]} px, DPR {m['dpr']}에서 정밀 인물 5명 {m['rows'][0]['triangles']:,}삼각형만 그렸습니다. 시가지 전체 및 삼성폰 실측 성능은 별도로 확인해야 합니다.</p>
 <div class="scroll"><table><tr><th>화면</th><th>표본</th><th>FPS</th><th>p95 ms</th><th>호출</th></tr>{rows}</table></div>
 <p>폰에서 동네를 열고 ⓘ → 다섯 사람 자세히 보기 → 5명 시험을 누르세요. 세 동작을 마치면 해당 기기의 수치가 표시됩니다.</p>
 <div class="phone">{''.join(f'<a href="phone-{n}.jpg"><img src="phone-{n}.jpg" alt="{t}"></a>'for n,t in [('head','머리 확대'),('step','걷기'),('group','다섯 사람 함께 걷기'),('result','시험 결과')])}</div><div class="links"><a href="mobile.json">측정 기록</a><a class="main" href="../../index.html?portrait=1">기기에서 시험하기 ↗</a></div></div></section>'''
 page=f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>다섯 사람 · 1991년 봉덕동</title><style>{styles}</style></head><body>
 <main id="top"><header><div><small>대구 봉덕동　/　1991년 10월　/　6차-C</small><h1>골목의 다섯 사람</h1>
 <p>각 방향의 왼쪽이 원화, 오른쪽이 실제 3D 모형입니다. 사진을 누르면 같은 자리에 겹쳐 볼 수 있습니다. 위쪽은 전신, 아래쪽은 머리 확대입니다.</p>
 <div class="links" style="margin-top:20px"><a class="main" href="../../index.html?portrait=1">직접 돌려보기 ↗</a><a href="#check">자체 검사</a><a href="../index.html">전체 보고서</a></div></div>
 <div class="strip">{hero}</div></header>
 {cards}{checks}
 <footer style="padding:28px 0 42px"><p>공유해 주신 제미나이 원화 10장을 그대로 담았습니다. 앞과 옆은 D01과 F04·F06·F07·F08, 뒤와 뒤 45°는 R01·R04·R06·R07·R08입니다. 각 원화의 인물에 맞춰 보이는 창의 위치를 정하고, 머리끝과 발바닥을 기준으로 같은 배율을 적용했습니다.</p><div class="links" style="margin-top:19px"><a href="#top">다섯 사람 목록 ↑</a><a href="../index.html">전체 보고서</a></div></footer></main>
 <dialog id="inspect"><div class="dialogtitle"><b></b><div class="links"><button id="fold">겹쳐 보기</button><a id="original">원화</a><a id="rendered">3D 사진</a><button class="main" id="close">닫기</button></div></div><div class="big"></div><div class="legend"><span class="hint">왼쪽은 원화, 오른쪽은 3D 모형입니다.</span><span class="overlay-hint">원화를 반투명하게 겹쳤습니다.</span></div></dialog>
 <script>
 const q=s=>document.querySelector(s),dialog=q('#inspect'),big=q('.big'),fold=q('#fold')
 fold.onclick=()=>{{let overlay=big.classList.toggle('over');fold.textContent=overlay?'나란히 보기':'겹쳐 보기';fold.setAttribute('aria-pressed',overlay)}}
 q('#close').onclick=()=>dialog.close()
 for(let b of document.querySelectorAll('button.pair'))b.onclick=()=>{{
   q('.dialogtitle b').textContent=b.dataset.hint
   big.innerHTML='<div class="label"><span>원화</span><span>3D</span></div><div class="'+b.className+'">'+b.innerHTML+'</div>'
   let [a,c]=big.querySelectorAll('img');q('#original').href=a.src;q('#rendered').href=c.src
   dialog.showModal()
 }}
 </script></body></html>'''
 (out/'index.html').write_text(page)
