"""Generate the offline photographic atlas. Source frames remain unmodified."""
import json,html,urllib.parse
from pathlib import Path
D=Path(__file__).resolve().parents[1]
P=D/'comparisons'
poses=json.loads((D/'checks/poses13.json').read_text('utf8'))
by={q['key']:q for q in poses}
def label(k):
 return {'G1':'에스컬레이터와 푸드홀 바닥만 남겼습니다.','G2':'남쪽 옆판에 정문 로고의 글자를 한 번만 썼습니다.','G3':'식탁 4개와 의자 16개를 돌려놓았습니다.','G4':'직원실과 창고를 북동쪽 직원 통로 옆에 배치했습니다.','G5':'승강로를 0.30m 북쪽으로 옮겼습니다.','G6':'벽에 등을 댄 반원형 유리 카입니다.','G7':'두 승강기 사이 유효 폭은 6.2m입니다.','DW':'화물 홀 동쪽 직원 복도에 새 자동문이 있습니다.','DE':'화물 홀 서쪽 직원 복도에 새 자동문이 있습니다.','C1':'끝 벽과 가벽 앞뒤에 소변기 13개가 있습니다.','C2':'세면대 앞 1.0m를 남기고 가벽 앞뒤 3개씩, 끝 벽에 3개를 달았습니다.','C3':'③도 한쪽 벽을 따라 대변기 6칸을 세로로 놓았습니다.','CT4':'칸막이를 사이에 두고 남녀 각 5칸을 배치했습니다.','CT6':'남자 입구 x 31~32m, 청소칸은 장애인실 쪽으로 열립니다.','WBE':'북쪽 화물 통로 1.8m와 여자실을 분리했습니다.','Y1':'같은 야간 시각에 화면 앞 수목의 유무를 비교합니다.','Y2':'돗자리 0개, 북쪽 8그루와 서쪽 5그루입니다.','Y3':'흰 지붕을 걷어내고 보 사이로 내부가 보입니다.','Y4':'가로보 밑에 짧은 등 11개를 붙였습니다.','S3':'이 자리에서는 회랑 처마 끝이 화면 왼쪽 가장자리에 조금 겹칩니다.','ISLE':'가벽의 두 면과 끝 벽이 서로 마주 봅니다.','P4':'제공받은 포스터 파일을 그대로 교체했습니다.','H4':'4관 상영작은 불의 능선입니다.','H3':'3관의 최신 영상을 연결했습니다.'}.get(k,'')
def link(q):
 p=q['p']
 props={'debug':'','level':q['level'],'pose':','.join(map(str,p))}
 if q.get('low'):props['deck']='low'
 if q['key']=='C3':props.update(deck='high',mode='inside')
 if q.get('match'):props['ref']=q['match']
 if q.get('sky'):props['sky']=q['sky']
 if not q.get('cut'):props['mode']='inside'
 return 'index.html?'+html.escape(urllib.parse.urlencode(props,safe=','))
def image(q,tag,ref=None):
 key=q['key']
 if ref:
  hits=sorted((P/'references').glob(ref+'*'))
  if not hits:raise RuntimeError(ref)
  path=hits[0]
  text=tag
 else:
  path=P/tag/(key+'.jpg')
  text={'a12':'12차  ·  변경 전','a13':'13차  ·  변경 후' if not q.get('individual') else '13차  ·  촬영본'}[tag]
 rel=path.relative_to(D).as_posix()
 return f'<a class="im" href="{rel}" target="_blank" rel="noopener"><div class="capt"><b>{q["no"]}</b><span>{text}</span></div><img src="{rel}" loading="lazy" alt="{q["title"]} {text}" width="1440" height="900"></a>'
def pair(k,mode='diff',b=None):
 q=by[k]
 if mode=='match':
  images=image(q,'승인 도면' if q.get('group') in ('wc','floor') else '실사 참고',q['ref'])+image(q,'a13')
 elif mode=='duo':
  images=image(q,'a13')+image(by[b],'a13')
 elif mode=='view':images=image(q,'a13')
 else:images=image(q,'a12')+image(q,'a13')
 name=q['title'] if not b else q['title']+'　/　'+by[b]['title']
 note=q.get('note','')
 desc=label(k)
 return f'''<article id="p-{mode}-{k}"><div class="cap"><h3>{q['no']}　{name}</h3><p>{desc}</p><a class="launch" href="{link(q)}" target="_blank">모형 열기 ↗</a></div>
 <div class="row">{images}</div>{'<strong>'+note+'</strong>' if note else ''}</article>'''
parts=[]
def group(k,title,sub,rows,category):
 parts.append((k,title,sub,''.join(rows),category))
group('Gate','지하 1층에서 정문까지','고칠것 1~5　/　게이트 홀과 반원형 유리 승강기',[pair('G'+str(n))for n in [1,2,3,5,6]],'게이트 홀')
group('Access','직원실과 화물 동선','고칠것 4·5와 위층 5　/　승강기 문과 연결 통로',[pair(k)for k in ('G4','G7','WBE','DW','DE')],'게이트 홀')
group('Yard','옥상 마당과 회랑','그림 257·261·287　/　같은 위치에서 낮과 밤을 비교했습니다.',[pair(k)for k in ('Y1','Y2','Y3','Y4')],'지붕')
group('Seats','관람석에서 본 스크린','화면 5면과 248개 눈높이를 대조했습니다. 동쪽 끝 9석은 회랑 처마가 최대 0.082% 겹칩니다.',[pair('S1','duo','S2'),pair('S3','duo','Y1'),pair('S4','duo','S5')],'지붕')
group('Film','불의 능선  ·  FIRELINE','3관과 4관은 각 상영 화면을 촬영했습니다.',[pair('P4'),pair('H4'),pair('H3','duo','H4')],'영화관')
group('Cinema','영화관과 테라스','그림 256·278·283　/　위가 북쪽입니다. 주황색 문구는 좌표를 그대로 둔 두 곳입니다.',[pair(k) for k in ('C1','C2','C3','C4')],'화장실 전후')
group('Terrace','가림벽과 세면대','그림 268·272·275·277·278　/　가림벽 안쪽의 이어진 돌 상판',[pair(k)for k in ('CT4','CT6','WASH','ISLE')],'화장실 전후')
wc=[q['key']for q in poses if q.get('group')=='wc']
def sets(name,title,mode,category,keys):
 for i in range(0,len(keys),4):
  seq=keys[i:i+4]
  group(name+str(1+i//4).zfill(2),title+'　'+str(1+i//4).zfill(2),'북쪽 ↑　/　'+('왼쪽 승인 그림 전체에서 제목에 해당하는 부분과 오른쪽 모형을 대조합니다.' if mode=='match' else '왼쪽 12차, 오른쪽 13차입니다. 사진을 누르면 원본 크기로 열립니다.'),[pair(k,mode) for k in seq],category)
sets('Old','층별 화장실 전후','diff','화장실 전후',[k for k in wc if k[0]=='W' and k!='WBE'])
sets('Plan','화장실 도면 대조','match','화장실 도면',wc)
group('Upper','위층 다섯 곳의 단면','위가 북쪽입니다. 각 층 바닥에서 1.8m 높이로 잘랐습니다.',[pair(str(i)+'F0') for i in range(13,18)],'위층')
for f,name in enumerate(['문화홀과 강의실','직원 식당과 휴게실','사무실과 회의실','전망 레스토랑','VIP 라운지와 전망 바'],13):
 k=str(f)+'F'
 sub='도면과 실내 3개 시점입니다. 원본 폴더에 실사 참고 사진이 없습니다.' if f<15 else '실사 1~3의 조감과 실내를 대조하고, 아래에 원래 도면과 추가 시점을 실었습니다.'
 if f<15:
  rows=[pair(k+'0','match'),pair(k+'a','duo',k+'b'),pair(k+'c','duo',k+'0')]
 else:
  by[k+'0']['ref']=k+'_실사_1'
  rows=[pair(k+'0','match'),pair(k+'a','match'),pair(k+'b','match'),pair(k+'c','duo',k+'0')]
  by[k+'0']['ref']='도면_'+k
  rows+=[pair(k+'0','match').replace(f'id="p-match-{k}0"',f'id="p-plan-{k}0"')]
 group(k,k+'　'+name,sub,rows,'위층')
group('Highlights','13차 주요 변경','12차와 같은 위치에서 촬영　/　B1과 영화관, 지붕, 위층',[pair(k)for k in ['G1','G6','C1','Y1','17F0']],'요약')
style='''
:root{--pine:#173f3c;--ink:#192f30;--gold:#e3c38a;--bg:#f5f4ef}*{box-sizing:border-box}body{background:var(--bg);margin:0;font:16px/1.56 "Malgun Gothic",system-ui,sans-serif;color:var(--ink);word-break:keep-all}a{text-decoration:none;color:inherit}nav{display:flex;gap:12px;flex-wrap:wrap;padding:12px 3%;background:#fcfcf9;position:sticky;top:0;z-index:3;border-bottom:1px solid #b6c4bd}nav a{color:#175749;font-weight:700;padding:7px 9px}section{max-width:1450px;margin:auto auto 38px;scroll-margin-top:95px;background:#fff}header{background:var(--pine);padding:32px 3.5%;color:white;border-top:7px solid #d1b37e}h1{font-size:clamp(25px,3.5vw,50px);line-height:1.18;letter-spacing:-.055em;margin:13px 0}small{color:var(--gold);font-size:15px;letter-spacing:.12em;font-weight:600}header p{color:#dbebe4;margin:0}article{padding:25px 3.5% 26px;border-bottom:1px solid #d5dad3}.row{display:grid;grid-template-columns:1fr 1fr;gap:1.4%}.cap{display:flex;align-items:baseline;gap:18px;flex-wrap:wrap;margin-bottom:10px}h3{margin:0;font-size:clamp(17px,1.5vw,23px);line-height:1.34;letter-spacing:-.035em}.cap p{margin:0;color:#475e59;font-size:15px}.launch{margin-left:auto;font-size:13px;color:#14614d}.capt{font-size:14px;margin-bottom:6px;display:flex;align-items:center;gap:12px;color:#566763}.capt b{font-size:13px;letter-spacing:.045em;padding:3px 10px 4px;background:#e9ece7;color:#34524b;border-radius:4px}.im{min-width:0}.im:last-child .capt b{background:var(--pine);color:#fff3dc}img{display:block;width:100%;height:auto;aspect-ratio:1.6;object-fit:contain;background:#f5f5f2}strong{display:block;background:#fff2da;border-left:5px solid #cb6b37;color:#82441f;padding:8px 14px;margin-top:9px}footer{display:flex;justify-content:space-between;padding:20px 3.5%;font-size:14px;color:#52645c}#top{background:#fff;padding:28px 3%;margin-bottom:0}#top h1{color:var(--pine)}#top p{max-width:820px;margin:8px 0}#top small{color:#916b30}#top a{font-weight:700;color:#14614d}
@media(max-width:700px){nav{gap:3px;position:static;font-size:13px}nav a{padding:6px}article{padding:22px 3%}.cap{gap:7px}.cap p{font-size:13px}.row{grid-template-columns:1fr;gap:14px}header{padding:22px 4%}footer{font-size:12px}}
'''
intro='<div id="top"><small>AN’S　 DEPARTMENT STORE　 /　 13</small><h1>바뀐 자리, 같은 시점</h1><p>전후 64쌍과 추가 21장을 모았습니다. 사진을 누르면 원본이 열립니다. 도면 대조에는 그림 전체를 실어 각 방이 놓인 방향도 확인할 수 있습니다.</p><p><a href="index.html">모형 실행 ↗</a>　　 <a href="02_Report.md">검사와 남은 항목 ↗</a></p></div>'
parts.insert(0,parts.pop())
nav={}
pages=''
for i,(key,title,sub,rows,cat) in enumerate(parts,1):
 nav.setdefault(cat,key)
 pages+=f'<section id="{key}"><header><small>AN’S　 /　 R13　　 {cat}</small><h1>{title}</h1><p>{sub}</p></header>{rows}<footer><span>AN’S　 •　 13차 검토 사진</span><span>{i:02d}　/　{len(parts):02d}</span></footer></section>'
nav='<nav>'+''.join(f'<a href="#{key}">{cat}</a>'for cat,key in nav.items())+'</nav>'
(D/'01_Compare.html').write_text('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AN’S 13차 · 도면과 촬영본</title><style>'+style+'</style><body>'+intro+nav+pages+'</body></html>','utf8')
print(len(parts),'boards',len(wc),'restrooms')
