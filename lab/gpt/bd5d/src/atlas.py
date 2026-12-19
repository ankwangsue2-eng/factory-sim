"""Draw a searchable vector plan directly from the released building and survey records."""
from verify import *
import gzip
def svgPath(poly):
 return ' '.join('M'+' '.join(f'{x:.3f},{-y:.3f}' for x,y in ring)+'Z'for ring in poly)
markets={row[1]:row for row in list(csv.reader(open(report/'market53.csv',encoding='utf-8-sig')))[1:]}
items=[]
def add(v):items.append(v)
add('<g class="base">')
for l in [*beds,access,*spurs]:
 for q in pp(l):
  add(f'<path d="{svgPath(loops(q))}"/>')
add('</g><g class="survey">')
for b,p in zip(B,P):
 for q in pp(p):add(f'<path data-src="{b["id"]}" class="{"mk" if b["id"]in doc["market"]else ""}" d="{svgPath(loops(q))}"/>')
add('</g>')
group={}
for h in A:
 k=h['id'];x,y,ang,wid=h['gate'];a,b=loc(h['gate'],-wid/2,0),loc(h['gate'],wid/2,0)
 add(f'<g id="{k}" class="parcel {"hero" if h["hero"]else ""}"><path class="lot" d="{svgPath(h["parcel"])}"/>')
 for w in h['wings']:
  add(f'<path d="{svgPath(loops(polyWing(h["r"],w)))}" fill="#{h["colour"] if w[5]!="A1"else "937056"}" />')
 add(f'<path class="gate" d="M{a[0]:.2f},{-a[1]:.2f}L{b[0]:.2f},{-b[1]:.2f}"/>')
 z=loc(h['r'],h['wings'][0][0],h['wings'][0][1])
 if h['hero']:add(f'<text x="{z[0]:.2f}" y="{-z[1]:.2f}" font-size="1.38">{k}</text>')
 add('</g>')
 group[k]=[h['family']+' · '+h['t']+' '+BAYS[h['t']],h['levels'],round(h['site'],1),h['use'],h['ids'],h['hero'],[round(t,2)for t in h['r'][:2]],['닫힘','열림'][h['open']]if not h.get('shops')else '점포 입구 · '+str(len(h['shops']))+'칸']
add(f'<g id="T01" class="parcel"><path class="lot" style="fill:#4e504e" d="{svgPath(loops(theatre))}"/><text x="76" y="-130" font-size="3">T01</text></g>')
group['T01']=['남도극장',1,round(theatre.area,1),'소극장',['T01'],False,[75,128],'정면']
add('<g fill="none" stroke="#00675c" stroke-width=".136" pointer-events="none" opacity=".88">')
for i,j,_ in doc['w']['선']:
 x,y=doc['w']['노드'][i];u,v=doc['w']['노드'][j]
 add(f'<path d="M{x:.3f} {-y:.3f}L{u:.3f} {-v:.3f}"/>')
add('</g>')
add('<g class="crowns"  pointer-events="none">')
for x,y,z,r,kind,lot in doc['trees']:
 c=['e1b23a','b8742e','b0702e','b8402a','b99142','4e6a45'][kind]
 add(f'<circle cx="{x:.2f}" cy="{-y:.2f}" r="{r}" fill="#{c}" opacity=".53"/>')
add('</g><rect x="8" y="-160" width="42" height="55" fill="none" stroke="#a04229" stroke-width=".19" stroke-dasharray=".85 .52" pointer-events="none"/>')
originals={r[0]:[r[3],r[-1],r[6]]for r in list(csv.reader(open(report/'trace637.csv',encoding='utf-8-sig')))[1:]}
for b,v in markets.items():
 originals[b]=[v[2],v[0]+' · '+v[3]+'번째 점포 · 출입 노드',v[-1]]
page="""<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>필지 찾기 · 1991 봉덕동</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f5f0e4;color:#372e24;font:15px/1.65 system-ui,sans-serif}main{margin:auto;max-width:1360px;padding:22px;display:grid;grid-template-columns:minmax(280px,340px) 1fr;gap:22px}svg{width:100%;height:calc(100vh - 46px);background:#d8cbb0;border-radius:12px}h1{font-size:27px;margin:12px 0 7px;font-weight:700}small,a{color:#884228}button,input{padding:10px 13px;font:inherit;border:none;border-radius:7px;margin:3px 0;background:#e5dac1;color:inherit}button{cursor:pointer}button:hover,button:focus{background:#b96039;color:white}input{background:white;width:69%;text-transform:uppercase}form button{background:#783b2b;color:white}p{margin:12px 0}#detail{border-top:1px solid #b9ac94;border-bottom:1px solid #b9ac94;margin:12px 0;min-height:119px;padding:10px 0}#detail b{color:#7c311f;font-size:18px}.base{fill:#fffbed}.parcel{cursor:pointer}.parcel .lot{fill:#e7decb;stroke:#b8ab92;stroke-width:.079}.hero .lot{fill:#e2c59c}.parcel:hover .lot,.parcel.picked .lot{stroke:#bc2c10;stroke-width:.34;fill:#f6a268}.gate{stroke:#197166;stroke-width:.62;stroke-linecap:round}.survey{display:none}.overlay .survey{display:block;pointer-events:none;stroke:#873925;fill:#df8543;fill-opacity:.24;stroke-width:.128}.survey .mk{fill:#2b5589;stroke:#2b5589}.overlay .parcel{opacity:.47}.overlay .survey .find{fill:#eb1919;stroke:#951205;stroke-width:.35;fill-opacity:.83}.parcel text{fill:white;stroke:#262322;stroke-width:.119;paint-order:stroke;text-anchor:middle;dominant-baseline:middle}.crowns{display:none}.leaf .crowns{display:block}@media(max-width:800px){main{padding:12px;display:flex;flex-direction:column;gap:4px}svg{height:63svh}p{font-size:13px;margin:4px 0}#detail{min-height:0;font-size:13px;margin:3px 0;padding:5px 0}button,input{padding:7px 9px}h1{font-size:20px;margin:3px 0}}</style>
<main><section><a href="index.html">← 검수 사진</a><h1>대문으로 찾는 봉덕동</h1>
<p>원본 637개를 필지 413곳에 연결했습니다. 집을 누르거나 원본 번호와 필지 이름으로 찾으세요.</p>
<form><input id="query" list="choices" placeholder="B292 · P200 · M1 · T01" aria-label="원본 또는 필지 번호"><datalist id="choices"></datalist> <button>찾기</button></form>
<div><button id="near">대표 16곳</button> <button id="all">전체</button> <button id="over">원도 겹치기</button> <button id="tree">나무</button></div>
<div id="detail" aria-live="polite"></div><p>위쪽이 북쪽입니다. 적갈색 점선은 42 × 55m 검토 범위, 청록 선은 실제 보행망, 초록 선은 출입구, 흰 띠는 도로와 공동 진입로입니다. 원도의 파란 구역은 시장 53동입니다. 시장 번호를 검색하면 배정한 점포의 필지와 칸 번호가 나옵니다.</p><small>대지 경계와 대문은 재구성한 추정치입니다. 측량도와 지적도에는 사용할 수 없습니다.</small></section>
<svg id="map" viewBox="-2 -237 268 239" aria-label="필지와 주동 평면도" xmlns="http://www.w3.org/2000/svg">__SVG__</svg></main>
<script>let lots=__DATA__,src=__REF__,map=document.querySelector('svg'),sel,by=id=>document.getElementById(id),view=b=>map.setAttribute('viewBox',b);
by('choices').innerHTML=[...new Set([...Object.keys(lots),...Object.keys(src)])].map(k=>'<option value="'+k+'">').join('');
function clearPick(){if(sel)sel.classList.remove('picked');let last=map.querySelector('.find');if(last)last.classList.remove('find')}
function pick(k,z=false){
 clearPick();let j=src[k],ref=j?j[0]:k,u=lots[ref];if(!u){by('detail').textContent='번호를 확인하세요. B001부터 B636까지, 극장은 T01입니다.';return}
 sel=by(ref);sel.classList.add('picked');let [t,f,s,use,ids,hero,[x,y],door]=u;
 if(z){let m=ref=='T01'?77:43;view([x-m/2,-y-m/2,m,m].join(' '));map.classList.toggle('overlay',!!j);if(j)for(let p of map.querySelectorAll('.survey path'))if(p.dataset.src==k)p.classList.add('find')}
 by('detail').innerHTML='<b>'+ref+'　'+t+'</b><br>'+use+'  ·  '+f+'층  ·  '+s+'㎡  ·  '+door+'<br>겹치는 원본　'+(ids.join(' · ')||'없음')+(j?'<br>'+k+'　'+j[1]+' '+j[2]:'')
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();pick(by('query').value.trim().toUpperCase(),true)};
by('over').onclick=()=>map.classList.toggle('overlay');by('tree').onclick=()=>map.classList.toggle('leaf');
by('all').onclick=()=>view('-3 -238 270 241');by('near').onclick=()=>view('-2 -164 58 65');
map.onclick=e=>{let p=e.target.closest('.parcel');if(p)pick(p.id)};pick('C2');</script></html>"""
(report/'plan.html').write_text(page.replace('__SVG__',''.join(items)).replace('__DATA__',json.dumps(group,ensure_ascii=False)).replace('__REF__',json.dumps(originals,ensure_ascii=False)),encoding='utf8')
