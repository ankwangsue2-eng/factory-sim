"""Offline bd6a street atlas. Run python src/lanepage6.py after rebuilding plan.json."""
from pathlib import Path
import csv, json, math, sys, html
from math import dist, sin,cos,pi
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union
args=sys.argv[:]
sys.argv=['lanephotos','atlas']
from lanephotos import areas
sys.argv=args
src=Path(__file__).resolve().parent
report=src.parent/'report'
out=report/'lanes';out.mkdir(exist_ok=True)
old,D=[json.loads(f.read_text())for f in (src/'inspect'/'original5.json',src/'plan.json')]
R=D['revision6'];nodes=D['w']['노드'];walk={k:[nodes[i]for i in ids]for k,ids in R['walks'].items()}
H,B=[{h['id']:h for h in p['b']}for p in (D,old)]
assert all(h['r']==B[i]['r'] and h['wings']==B[i]['wings'] and h['gate']==B[i]['gate'] for i,h in H.items())
assert old['theatre']==D['theatre']
names={k:n for k,n,*_ in areas}
ids={**R['ids'],'W2':'S118','west':'서측 연결','southGate':'남단 대문','NWgate':'북서 대문'}
groups={k:[k] for k in names}
groups['W1']+=['W2','west'];groups['S']+=['southGate']
closed=dict(zip(['N','S','K','W','NWgate'],[[nodes[i],nodes[j]]for i,j in R['cuts']]))
desc={
 'W1':'동쪽 대문 길 두 곳과 서쪽 길을 사선 골목 한 지점에서 이었습니다.',
 'K':'동쪽 지붕에 걸친 통과 구간을 끊고 남동쪽 집 사이로 길을 옮겼습니다.',
 'J':'남단의 두 막다른 끝을 이어 큰길까지 돌아가는 길을 줄였습니다.',
 'F':'북쪽 두 건물 사이로 통로를 이었습니다. 46번 나무는 동쪽으로 옮겼습니다.',
 'E':'북동쪽 갈림길에서 서로 마주 보던 두 끝을 연결했습니다.',
 'M':'네 해의 항공사진에 공통으로 보이는 시장 뒤 사선 골목을 복원했습니다.',
 'N':'서쪽의 잘못된 통과 구간을 끊고 집 사이로 옮겼습니다. 50번 나무를 조금 옮겼습니다.',
 'S':'동쪽 지붕 위 통과 구간을 끊고 서쪽에 길을 놓았습니다. 남단 대문 길도 이었습니다.',
 'W':'기존 집 안을 통과하던 길을 끊고 사선 골목의 입구를 동쪽으로 옮겼습니다.',
 'NWgate':'큰 건물 위로 뻗은 통과 구간을 끊고 대문 진입로를 북서쪽 골목에 연결했습니다.'}
def xy(p):return f'({p[0]:.2f}, {p[1]:.2f})'
def frame(f,u,v):
 x,y,a=f[:3];return x+cos(a)*u+sin(a)*v,y+sin(a)*u-cos(a)*v
def body(h):
 return unary_union([Polygon([frame(h['r'],u+i*w/2,v+j*d/2) for i,j in ((-1,-1),(-1,1),(1,1),(1,-1))])for u,v,w,d,*_ in h['wings']])
def stair(h):
 u,v,w,d=h['wings'][0][:4]
 j,kind,x,depth,L,direction=h['access2']
 assert j==1 and kind=='straight'
 f=(*frame(h['r'],u,v),h['r'][2]+j*pi/2)
 return [frame(f,a,w/2+b)for a,b in ((x,.016),(x,depth),(x+L,depth),(x+L,.016))]
def number(v):return f'{v:.3f}'
def raw(q):return json.dumps(q,ensure_ascii=False,separators=(',',':'))
def row(q):return '<tr>'+''.join('<td>'+html.escape(str(a))+'</td>'for a in q)+'</tr>'
def table(head,rows):return '<div class="wrap"><table><thead>'+row(head)+'</thead><tbody>'+''.join(row(a)for a in rows)+'</tbody></table></div>'
def label(k):return names[k].replace('①','① ').replace('③','③ ').replace('④','④ ')
def length(walls):return sum(dist(a,b)for a,b in walls)
foot={k:body(h)for k,h in H.items()};foot['T01']=Polygon(D['rear'])
changes=[];records=[];allcuts={};wtot=0
for i in R['wallChanges']:
 h,b=H[i],B[i]
 assert h['walls']!=b['walls']
 bef,aft=map(lambda m:length(m['walls']),(b,h))
 delta=bef-aft;wtot+=delta
 assert abs(delta-R['wallChanges'][i])<.00051
 # Five-decimal endpoint rounding can leave microscopic slivers at the joins.
 walls=unary_union(list(map(LineString,b['walls'])))
 kept=unary_union(list(map(LineString,h['walls'])))
 cuts=walls.difference(kept.buffer(.000015,cap_style=3))
 allcuts[i]=cuts
 pos=cuts.interpolate(.5,normalized=True).coords[0]
 k=min(names,key=lambda q:min(LineString(walk[u]).distance(Point(pos))for u in groups[q]))
 records.append((i,k,xy(pos),number(bef),number(aft),number(delta)))
 changes.append(['담장',i,names[k],*map(number,pos),*map(number,pos),number(bef),number(aft),number(delta),'단축 m',raw(b['walls']),raw(h['walls'])])
extra=[];marks=[]
def move(what,id,k,a,b,note,ga,gb):
 delta=dist(a,b);marks.append((k,a,b,what))
 extra.append((what+' '+id,xy(a),xy(b),number(delta)+' m',note))
 changes.append([what,id,names[k],*a,*b,'','',number(delta),'이동 m',raw(ga),raw(gb)])
st0,st1=stair(B['P252']),stair(H['P252'])
move('바깥 계단','P252','S',*[list(Polygon(z).centroid.coords[0])for z in (st0,st1)],'같은 동쪽 벽을 따라 남쪽으로 이동',st0,st1)
for i,(a,b) in enumerate(zip(old['trees'],D['trees']),1):
 if a==b:continue
 assert i in (46,50)
 move('나무',str(i),'F'if i==46 else 'N',a[:2],b[:2],f'{a[5]} → {b[5]} · 높이 {a[2]:.3f} → {b[2]:.3f} m · 수관 반경 {a[3]:.3f} → {b[3]:.3f} m',a,b)
assert len(changes)==31
with (report/'moved6.csv').open('w',encoding='utf-8-sig',newline='') as f:
 csv.writer(f).writerows([['대상','번호','대조 구역','이전 x','이전 y','이후 x','이후 y','이전 길이 m','이후 길이 m','변화량','변화 종류','이전 전체 형상','이후 전체 형상'],*changes])
# Photographs are orthographic, facing north, elevation 76 degrees. Project
# ground-plane coordinates in exactly that view, without moving silhouettes.
roads=[(nodes[i],nodes[j])for i,j,*_ in old['w']['선']]
def atlas(k,cx,cy,width,index):
 ppm=960/width
 def point(v):
  return f'{480+(v[0]-cx)*ppm:.2f},{270-(v[1]-cy)*ppm*sin(76*pi/180):.2f}'
 def poly(q):return 'M'+'L'.join(map(point,q))
 def local(p):return abs(p[0]-cx)<width*.52+8 and abs(p[1]-cy)<width*.32+8
 def pieces(g):return list(g.geoms)if hasattr(g,'geoms')else [g]
 background='';walls='';net='';labels='';path='';scars=''
 for i,v in foot.items():
  if not local(v.centroid.coords[0]):continue
  for part in pieces(v):background+=poly(part.exterior.coords)+'Z'
  if i in H:
   for line in H[i]['walls']:walls+=poly(line)
  if i in allcuts:
   for line in pieces(allcuts[i]):scars+=poly(line.coords)
   x,y=point(v.representative_point().coords[0]).split(',')
   labels+=f'<text x="{x}" y="{y}">{i}</text>'
 for a,b in roads:
  if local(a)or local(b):net+=poly([a,b])
 for u in groups[k]:path+=poly(walk[u])
 gone=poly(closed[k])if k in closed else ''
 dots=''
 for u in groups[k]:
  for p in [walk[u][0],walk[u][-1]]:
   x,y=point(p).split(',');dots+=f'<circle cx="{x}" cy="{y}" r="5"/>'
 moved=''
 for key,a,b,typ in marks:
  if key!=k:continue
  for p,color in ((a,'#b33f21'),(b,'#075d51')):
   x,y=point(p).split(',')
   moved+=f'<circle cx="{x}" cy="{y}" r="8" stroke="{color}" fill="#fff" stroke-width="4"/>'
  moved+=f'<path d="{poly([a,b])}" stroke="#4b365f" stroke-width="3" stroke-dasharray="6 3"/>'
 if k=='S':moved+=f'<path d="{poly(st0)}Z" fill="#bb503766"/><path d="{poly(st1)}Z" fill="#634c86aa"/>'
 start=f'<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
 draw=f'<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="{path}" stroke="#fff" stroke-width="13"/><path d="{path}" stroke="#00826c" stroke-width="8"/><g fill="#fff" stroke="#006753" stroke-width="3">{dots}</g></g>'
 cut=f'<path fill="none" d="{gone}" stroke="#fff" stroke-width="13"/><path fill="none" d="{gone}" stroke="#bf4229" stroke-width="9" stroke-dasharray="13 5"/>'
 missing=f'<path fill="none" d="{path}" stroke="white" stroke-width="6"/><path fill="none" d="{path}" stroke="#984511" stroke-width="5" stroke-dasharray="8 5"/>'
 plan=start+f'<path fill="#cbc9bd" stroke="#93978b" d="{background}"/><path fill="none" stroke="#827f71" stroke-width="2" d="{walls}"/><path fill="none" stroke="#97a99c" stroke-width="3.4" d="{net}"/><path fill="none" stroke="#d88c18" stroke-width="4" d="{scars}"/><g class="labels">{labels}</g>'+draw+cut+moved+'</svg>'
 images=''
 for which,text,layer in [('old','5-D · 수정 전',missing+cut),('new','6-A · 수정 후',draw)]:
  name=which+k+'.webp'
  images+=f'<a class="photo" href="{name}"><img src="{name}" loading="lazy" width="1152" height="648" alt="{names[k]} {text}">{start}{layer}</svg><b>{text}</b></a>'
 info=[]
 for u in groups[k]:
  q=walk[u];l=LineString(q).length
  info.append(f'<p><strong>{ids[u]} · {l:.2f} m</strong><br>{xy(q[0])} → {xy(q[-1])}</p>')
 if k in closed:
  a,b=closed[k];info.append(f'<p class="lost"><strong>기존 통과 구간 폐지 · {dist(a,b):.2f} m</strong><br>{xy(a)} → {xy(b)}</p>')
 return f'''<article id="{k}"><h2><i>{index:02}</i> {names[k]}</h2><p>{desc[k]}</p>
 <div class="pair">{images}</div><div class="trace"><figure>{plan}<b>평면도 · 북쪽 ↑</b></figure><div>{''.join(info)}</div></div></article>'''
pages=''.join(atlas(k,x,y,w,j)for j,(k,n,x,y,w)in enumerate(areas,1))
print('Generated',len(pages),'characters')
# A north-up locator, built from the same rectangles as each area plan.
def dxy(q):return 'M'+'L'.join(f'{x:.2f},{235.2-y:.2f}'for x,y in q)
lands=''.join(dxy(v.exterior.coords)+'Z'for p in foot.values() for v in ([p]if p.geom_type=='Polygon'else p.geoms))
newmap=''.join(dxy(q)for q in walk.values());oldmap=''.join(dxy(q)for q in closed.values())
avenues=''.join(f'<path d="{dxy(v["중심선"])}" fill="none" stroke="#d1d7c9" stroke-width="{v["폭_m"]}"/>'for v in D['streets'][:2])
spots='';jump=''
for j,(k,n,x,y,w) in enumerate(areas,1):
 x,y={'NWgate':(35,212),'N':(11,201),'W1':(30,143),'W':(14,168),'F':(58,217),'K':(181,20),'S':(88,17),'J':(111,12),'E':(235,196),'M':(108,133)}[k]
 u,v=walk[k][len(walk[k])//2]
 spots+=f'<a href="#{k}" aria-label="{n}"><path d="M{x},{235.2-y}L{u},{235.2-v}" stroke="#0b6154" stroke-width=".8"/><circle cx="{x}" cy="{235.2-y}" r="6.45"/><text x="{x}" y="{237.05-y}">{j}</text></a>'
 jump+=f'<a href="#{k}"><i>{j:02}</i>{n}</a>'
locator=f'''<svg class="locator" viewBox="-3 -3 270 241.2" xmlns="http://www.w3.org/2000/svg" aria-label="열 곳의 수정 위치, 번호를 누르면 해당 사진으로 이동">
{avenues}<path fill="#bcbcb0" d="{lands}"/><path d="{newmap}" stroke="#087462" stroke-width="1.7" fill="none"/><path d="{oldmap}" stroke="#ca4427" stroke-width="1.7" fill="none"/>{spots}</svg>'''
data=''.join(f'<tr><td><a href="#{k}">{i} ↗</a></td><td>{names[k]}</td><td>{p}</td><td>{x}</td><td>{y}</td><td>{z}</td></tr>'for i,k,p,x,y,z in records)
doc='''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>골목을 잇다 · 봉덕동 1991</title>
<style>
*{box-sizing:border-box}html{scroll-padding-top:76px;scroll-behavior:smooth}body{margin:0;background:#f8f5ec;color:#253b34;font:16px/1.66 system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all}main,nav,header{max-width:1110px;margin:auto;padding-inline:24px}a{color:#0b6553;text-underline-offset:4px}header{padding-top:30px}header div{font-size:13px;font-weight:750;display:flex;justify-content:space-between;letter-spacing:.04em}
h1{margin:25px 0 4px;font:800 clamp(36px,6vw,69px)/1.25 Georgia,"Nanum Myeongjo",serif;letter-spacing:-.055em}h2{margin:0 0 7px;font-size:clamp(21px,3vw,29px);line-height:1.45;letter-spacing:-.035em}i{font:italic 600 .92em Georgia,serif;color:#a14122;margin-right:.5em}p{margin:.4em 0 1em}article,section{padding:36px 0;border-top:1px solid #d3d3c7}article:target h2{color:#006f5a}section:first-child{padding-top:22px;border:none}
.top{position:sticky;top:0;z-index:3;background:#124d43;color:#fff;box-shadow:0 2px 9px #172b2314}nav{display:flex;align-items:center;gap:24px;min-height:55px;font-size:14px;font-weight:670}nav a{color:#fff;text-decoration:none}button{cursor:pointer;margin-left:auto;border:1px solid #a2c7b9;border-radius:30px;background:#fffceb;color:#174438;font:inherit;padding:6px 13px}button[aria-pressed=false]{background:none;color:#fff}
.grid,.pair,.trace{display:grid;gap:12px;grid-template-columns:1fr 1fr}.grid{align-items:center;gap:32px}svg{display:block;width:100%;height:auto}svg.locator,figure{background:#edeade;border:1px solid #dedbcc}.locator a circle{fill:#075745;stroke:#fff9ea;stroke-width:.7}.locator a:hover circle,.locator a:focus circle{fill:#ba4d2b}.locator text{font:700 5.3px system-ui;fill:white;text-anchor:middle}
.list a{display:block;padding:5px;color:inherit;text-decoration:none;border-bottom:1px solid #d7d8cc;font-size:15px}.list a:hover,.list a:focus{color:#006d58;background:#ecefdd}.list i{display:inline-block;min-width:2em}.list p,.foot{font-size:14px;color:#5b685e}.photo,figure{position:relative;display:block;margin:0;overflow:hidden;border-radius:4px}.photo{background:#e6dfd2;cursor:zoom-in}.photo img{width:100%;height:auto;display:block}.photo svg{position:absolute;inset:0;pointer-events:none}.bare .photo svg{display:none}.photo b,figure b{position:absolute;top:9px;left:9px;background:#17382fe6;color:white;padding:4px 10px;border-radius:3px;font-size:12px;letter-spacing:.015em}.photo:first-child b{background:#4b3a2ae6}
.trace{margin-top:12px;align-items:center}.trace>div{padding:0 5%;font-size:15px;font-variant-numeric:tabular-nums}.trace p{margin:.5em 0}.trace strong{color:#00644e}.trace .lost strong{color:#a63b25}.labels{font:bold 19px system-ui;text-anchor:middle;fill:#364a40;paint-order:stroke;stroke:#eae8df;stroke-width:5px}
.legend{display:flex;gap:8px 24px;flex-wrap:wrap;font-size:14px;margin:.85em 0}.legend span:before{content:"";display:inline-block;width:21px;vertical-align:middle;border-top:4px solid #00826c;margin-right:7px}.legend span:nth-child(2):before{border-top:3px dashed #984511}.legend span:nth-child(3):before{border-top:4px dashed #bf4229}.legend span:nth-child(4):before{border-color:#d88c18}
.wrap{overflow-x:auto;margin:14px 0 28px}table{width:100%;white-space:nowrap;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums;text-align:left}td{padding:9px 12px;border-bottom:1px solid #daddd1}thead{font-weight:700;background:#23564a;color:white}tbody tr:nth-child(even){background:#eeeede}td:first-child{font-weight:650}table a{font-weight:bold}footer{padding:2em 0 5em}
@media(max-width:730px){main,header,nav{padding-inline:15px}.grid,.trace,.pair{grid-template-columns:1fr;gap:8px}.grid{gap:18px}.trace>div{padding:0}.list{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}.list a{font-size:13px;padding:8px 0}.list i{min-width:1.25em}.list h2,.list p{grid-column:1/-1}nav{gap:14px;font-size:13px}body{font-size:15px}button{padding:5px 9px}.photo b,figure b{top:6px;left:6px;font-size:11px}article,section{padding:27px 0}.legend{font-size:13px;gap:6px 14px}header div{font-size:12px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}@media print{.top{display:none}article{break-inside:avoid}}
</style>
<header id="top"><div><span>봉덕동 1991　/　6-A</span><a href="../index.html">검사 보고서로 ↗</a></div>
<h1>다시 이은 골목</h1>
<p>1992년 항공사진 대조표에 따라 끊긴 다섯 곳을 잇고 빠진 네 곳을 반영했습니다. 옛길과 짝이 맞는 네 곳은 통과 구간을 옮겼습니다. 건물과 대문은 모두 원래 자리입니다.</p></header>
<div class="top"><nav><a href="#top">위치도 ↑</a><a href="#W1">전후 사진</a><a href="#change">변경표</a><button id="overlay" aria-pressed="true">사진 선 숨기기</button></nav></div>
<main><section><div class="grid">'''+locator+'''<div class="list"><h2>열 곳의 수정 위치</h2><p>북쪽이 위입니다. 번호나 지명을 눌러 두 시점을 비교하세요.</p>'''+jump+'''</div></div>
<div class="legend"><span>수정한 길</span><span>수정 전 사진 위의 예정선</span><span>폐지한 옛 통과 구간</span><span>줄인 담장</span></div>
<p class="foot">양쪽 사진은 같은 위치에서 북쪽을 향해 76°로 내려다봤습니다. 사진을 누르면 원본을 엽니다. 선은 지면에 맞췄으므로 위에서 가리는 지붕 위에도 표시됩니다. 평면도의 회색은 건물, 가는 회녹색 선은 기존 보행로입니다. 붉은 원과 초록 원은 계단과 나무의 이전 위치와 새 위치입니다.</p>
<p class="foot">괄호는 남서 모서리에서 동쪽과 북쪽으로 잰 거리 (x, y)이며 단위는 m입니다. 수치는 모형 좌표로, 항공사진의 실제 측량 정밀도를 뜻하지 않습니다.</p></section>'''+pages+'''
<section id="change"><h2>옮긴 계단과 나무</h2><p>계단은 바닥 중심, 나무는 줄기 중심을 기준으로 쟀습니다. 표를 옆으로 밀면 전체 항목을 볼 수 있습니다.</p>'''+table(['대상','이전 위치','이후 위치','이동 거리','변경 내용'],extra)+f'''
<h2>담장을 줄인 28필지</h2><p>담장 중심선을 필지별로 합산하면 이전보다 {wtot:.3f} m 짧아졌습니다. 양쪽 담은 각각 계산합니다. 표시 위치는 줄인 구간의 대표점이며, 전체 끝점 좌표는 <a href="../moved6.csv" download>moved6.csv</a>에서 확인할 수 있습니다.</p>
<div class="wrap"><table><thead>{row(['필지','가까운 구역','대표점 (x, y)','이전 m','이후 m','단축 m'])}</thead><tbody>{data}</tbody></table></div>
<h2>판독을 보류한 네 구역</h2><p>북동 X자 골목, 서쪽 x≈45의 막다른 끝, 동쪽 블록의 사선, 북쪽 띠 중앙과 남서쪽 큰 집 동편은 기존 경로를 유지했습니다.</p>
<p>보행 검사에서는 기존 184개 중 차로와 지붕 경계 등 12개를 빼고 대조표에서 확인한 네 구간을 포함했습니다. <a href="../alleys.csv">176개 검사 구간과 제외 목록</a></p></section>
<footer><a href="#top">위치도로 돌아가기 ↑</a></footer></main>
<script>
const btn=document.getElementById('overlay')
btn.addEventListener('click',()=>{{
 const hidden=document.body.classList.toggle('bare')
 btn.setAttribute('aria-pressed',String(!hidden))
 btn.textContent=hidden?'사진 선 보이기':'사진 선 숨기기'
}})
</script></html>'''
(out/'index.html').write_text(doc,encoding='utf-8')
print('Wall reductions',number(wtot),'m, entries',len(changes),'photos',len(list(out.glob('*.webp'))))
