"""Generate the offline contact sheets out of paired, unmodified game frames."""
from pathlib import Path
import json,html,urllib.parse
D=Path(__file__).resolve().parents[1]
load=lambda k:json.loads((D/'checks'/k).read_text(encoding='utf8'))
q={a['key']:a for a in load('poses14.json')}
fleet=load('vehicles14.json')['cars']
P=D/'comparisons'
sheets=[
('Windows1','03','쇼윈도와 매장 경계','계단과 벽의 평면을 유지하고 진열 유리와 받침을 다시 맞췄습니다.','1F_01 1F_02 1F_03 1F_04'),
('Windows2','03','유리와 출입구의 간격','쇼윈도 안과 바깥에서 생긴 간섭을 따로 점검했습니다.','1F_05 1F_06 1F_07 1F_08'),
('Inside','03','매장에서 본 쇼윈도','광수님 사진 두 곳을 안쪽에서 확인하고 서쪽 두 칸의 뒷면도 살폈습니다.','SW1 SW2 WEST WEST2'),
('Jamb','03','통로와 외벽의 문틀','개구부와 실제 출입문 위치는 원본 그대로입니다.','1F_09 1F_10 2F_01 6F_02'),
('Retail','03','바닥과 가구','정문 상부의 겹침, 에스컬레이터 난간, 외벽 쪽 가구를 대조했습니다.','2F_02 2F_03 6F_01'),
('Landing','03','테라스동의 승강장','4층과 5층의 하차 공간을 나란히 확인합니다.','4F_01 5F_01 ES4 ES5 4F_01b'),
('Seven','03','7층 북쪽 데크와 승강기','같은 원인이 반복된 층도 하나씩 촬영했습니다.','7_1 7_2 7_3 7_4 7_5'),
('Eight','03','8층 침구 매장','침대가 있던 곳과 옮긴 곳을 함께 수록했습니다.','8_1 BED 8_2 8_3 8_4'),
('Nine','03','9층 칸막이와 난간','낮은 벽, 기둥 받침과 유리 아래틀을 대조했습니다.','9_1 9_2 9_3'),
('Ten','03','10층 책장과 단면','선반의 옆판 34개가 바닥까지 내려옵니다.','10_1 10_2 10_3 10_4'),
('Eleven','03','11층과 12층의 마감','화장실 위치와 기구 중심을 유지하고 끝 길이만 맞췄습니다.','11_1 11_2 11_3 12_1'),
('Court','03','중정 이음부와 바','13~16층의 꺾인 벽과 선반, 의자가 만나는 부분을 확인합니다.','13F_1 13F_2 16F_1 16F_2 BAR'),
('High','03','17층 외곽과 지하 게이트홀','가장자리 유리와 천장 테두리가 단면에 남는 현상을 바로잡았습니다.','17F_1 17F_2 B1_1'),
('Garden','03','영화관 정문과 지붕 마당','원형 벤치와 화단, 나무 데크를 가까이에서 대조했습니다.','영화관_1 END 영화관_2 영화관_3 7D'),
('Grass','01','지붕 잔디와 야외 스크린','두 사진 모두 잔디 위 돗자리는 0장입니다. 이전 비교판의 빨간 매트는 12차 쪽에 있었습니다.','Y1 Y2'),
('LiftPair','02','정문 양쪽 유리 승강기','원통 지름 2.20m  ·  마감 안쪽 통로 6.186m  ·  B1과 1층 높이 차 5m','EV1 EV2 UP DOOR'),
('LiftTravel','02','승강기 이동과 개방','두 카가 반대 방향으로 움직입니다. 18초 주기에서 카 위치와 승강장 문을 확인했습니다.','SHAFT MID DOWN'),
('Valet1','04','B2 발렛 차량  01–04','조감 7,178개  ·  근접 77,737개 삼각형  ·  8대 합계','V1 V2 V3 V4'),
('Valet2','04','B2 발렛 차량  05–08','사이드미러와 차체 끝을 포함한 모형을 사용해 간격을 확인했습니다.','V5 V6 V7 V8'),
('Parking','04','발렛 동쪽 주차열','같은 칸에 서 있던 8대를 교체했습니다. 배치와 통로를 확인할 수 있습니다.','V0 VA HALL'),
('Extra1','03','추가 검사  ·  지하 공용부','자동 검사에서 찾은 작은 접촉도 따로 촬영했습니다.','K5 K4 K3 OFFICE'),
('West','03','B5 서쪽 로비','실제로 설치된 서쪽 로비 장식과 안내판 받침을 추가 검사했습니다.','STAND FOOT'),
('Extra2','03','추가 검사  ·  발렛과 1층','화분과 조명, 소화전함의 위치를 확인했습니다.','POT LAMP HYD1 HYD2')]
notes={
'1F_01':'서남쪽 벽 두 개 사이에서 마네킹과 받침 위치를 조정했습니다.',
'1F_02':'계단 끝을 피해 동쪽 진열 폭을 2.12m로 줄였습니다.',
'1F_03':'계단과 끝벽 사이에 3개 받침이 들어갑니다.',
'1F_04':'기존 매장 벽이 유리 안에 보이지 않게 진열 범위를 바꿨습니다.',
'1F_05':'칸막이 옆에 가방 4개가 함께 놓이도록 폭과 간격을 맞췄습니다.',
'1F_06':'쇼윈도 테와 차양 사이를 약 10cm 띄웠습니다.',
'1F_07':'유리 칸막이 끝과 차양을 모두 피해 진열 범위를 줄였습니다.',
'1F_08':'정산기를 서쪽 보도를 따라 남쪽으로 5.65m 옮겼습니다.',
'SW1':'벽 끝이 진열대 안으로 드러나던 자리입니다.','SW2':'계단은 제자리에 두고 진열 구역을 조정했습니다.',
'WEST':'진열 깊이를 1.07m로 조정했습니다.','WEST2':'좌우 두 칸에서 계단과 뒤 마감의 간격을 확인했습니다.',
'1F_09':'벽이 없는 통로의 문설주를 없앴습니다.','1F_10':'계단 끝 양쪽의 단독 문틀을 없앴습니다.',
'2F_01':'2~6층 외벽의 문틀과 손잡이를 정리했습니다.','6F_02':'반대편 외벽에서도 문짝처럼 보이던 부품을 걷어냈습니다.',
'2F_02':'정문 목재 상부와 2층 바닥의 같은 높이에서 생긴 겹침을 없앴습니다.',
'2F_03':'낮은 벽 위로 솟던 독립 문틀을 없앴습니다.','6F_01':'탁자와 소파를 바깥벽에서 58cm 이상 띄웠습니다.',
'4F_01':'하차선에서 안내판까지 4.20m를 확보했습니다.','5F_01':'책장 뒤와 계단 사이의 실제 수평 여유는 1.86m입니다.',
'ES4':'4층 계단 반대편에서 본 통로입니다.','ES5':'5층 안내판에서 하차선까지 2.94m입니다.','4F_01b':'서쪽 계단실 벽 앞으로 옮긴 안내판입니다.',
'7_1':'북쪽 두 곳의 끝 기둥을 바닥이 받치는 범위로 당겼습니다.','7_4':'승강기 옆에 단독으로 서 있던 부품을 없앴습니다.',
'8_1':'외벽을 뚫던 침대를 같은 매장 안으로 옮겼습니다.','BED':'외벽에서 12.3cm, 문에서 95.5cm 떨어져 있습니다.',
'10_1':'책장 17개의 옆판이 7.5cm 떠 있던 틈을 없앴습니다.',
'11_1':'두 세면대의 돌 상판과 거울 끝을 외벽 안쪽 면에 맞췄습니다.',
'11_3':'화장실 벽과 계단 가장자리의 간섭을 정리했습니다.',
'13F_1':'13~16층 중정 벽 115개 구간의 끝점을 맞췄습니다.','13F_2':'겹친 직선 구간을 하나로 합치고 양쪽 모서리를 맞췄습니다.',
'16F_1':'중정 쪽 벽과 바의 간격을 3cm 확보했습니다.','16F_2':'엇갈리던 벽 끝을 같은 모서리에서 마감했습니다.','BAR':'안쪽에서 본 카운터와 뒷선반입니다.',
'17F_1':'남쪽 슬래브 끝에서 서쪽 유리 10개 삼각형을 잘랐습니다.','17F_2':'동쪽도 같은 기준으로 자르고 외부 전경은 유지했습니다.',
'B1_1':'천장을 걷으면 검은 마감 띠도 따라 사라집니다. 매단 등과 표지는 유지했습니다.',
'영화관_1':'낮은 벽과 겹치던 원형 벤치 위치를 조정했습니다.','END':'1관에서 나오는 동선을 위해 반경을 5cm 줄였습니다.',
'영화관_2':'화단과 경사로 마감 사이에 30cm 이상 여유를 뒀습니다.','영화관_3':'벤치 세 개를 데크 안으로 1.32m 옮겼습니다.','7D':'세 벤치 모두 데크 위에서 좌판까지 45cm입니다.',
'Y1':'같은 야간 조명으로 본 257번 시점입니다.','Y2':'나무 13그루와 빈백을 유지했습니다.',
'EV1':'1층의 두 승강기와 중앙 통로입니다.','EV2':'지하 1층에서도 같은 중심선을 씁니다.',
'UP':'서쪽 카가 1층에 도착해 문이 열렸습니다.','DOOR':'동쪽 카가 1층에 도착해 문이 열렸습니다.',
'SHAFT':'카가 내려가면 바닥 아래로 열린 승강로가 보입니다.','MID':'카 바닥과 난간, 천장 조명이 함께 움직입니다.','DOWN':'서쪽 카가 지하 1층에 정차했습니다.',
'V0':'기존 E-14~24 중 점유된 8개 칸을 사용했습니다.','VA':'한 층 전체를 보는 거리에서는 간소화된 차량을 그립니다.',
'HALL':'기존 대기 좌석과 테이블을 유지했습니다.','POT':'식재 폭을 줄여 팔걸이가 화분을 침범하지 않습니다.','LAMP':'조명 받침을 화분과 떨어뜨렸습니다.',
'OFFICE':'여섯 의자의 십자 받침을 바닥까지 내렸습니다.','HYD1':'벽 양면의 함이 서로 포개지지 않습니다.','HYD2':'소화전함과 승강기 문틀의 간격을 조정했습니다.'}
for i in (7,8,9,10):notes[str(i)+'_'+('1' if i==9 else '2')]='가운데 벽도 높이 1.8m에서 잘라 윗면을 마감했습니다.'
for k in ['7_3','8_3','9_2','10_3','11_2','12_1']:notes[k]='기둥 받침과 유리 아래틀에 여유를 뒀습니다.'
for k in ['7_5','8_4','9_3','10_4']:notes[k]='에스컬레이터 측벽이 유리 아래틀을 침범하지 않습니다.'
for i in [3,4,5]:notes['K'+str(i)]='동쪽 등록기 하부 받침의 폭을 50cm에서 40cm로 줄였습니다.'
for i,v in enumerate(fleet,1):
 k='V'+str(i);q[k]['title']=v['name'];notes[k]=v['bay']+'  ·  '+v['paint']
notes['STAND']='안내판과 등록기의 원래 자리를 유지했습니다.'
notes['FOOT']='받침의 양옆을 10mm씩 띄워 걸레받이를 끊었습니다.'
keys=[k for *_,s in sheets for k in s.split()]
assert sorted(keys)==sorted(q),(set(q)-set(keys),len(keys),len(q))
assert not set(q)-set(notes),set(q)-set(notes)

def url(k):
 a=q[k];params={'debug':'','level':a['level'],'pose':','.join(map(str,a['p']))}
 if a.get('low'):params['deck']='low'
 if a.get('match'):params['ref']=a['match']
 if a.get('sky'):params['sky']=a['sky']
 if not a.get('cut'):params['mode']='inside'
 if 'lift' in a:params['lift']=a['lift']
 return 'index.html?'+html.escape(urllib.parse.urlencode(params,safe=','))
def label(k):
 n=q[k]['no']
 if k[0]=='V' or k in ('HALL','BED','DOOR','UP','DOWN','SHAFT','MID','EV1','EV2','BAR','END','Y1','Y2','ES4','ES5','4F_01b','7D','SW1','SW2') or n=='보조':
  return {'Y1':'257','Y2':'261','4F_01b':'15 · 이동 후','ES5':'16 · 측면','ES4':'15 · 측면','SW1':'광수 1','SW2':'광수 2','7D':'영화관_3','BED':'8-1','END':'영화관_1','BAR':'16F_1'}.get(k,('289' if n=='289' else q[k]['level']))
 if k.startswith(('1F','2F','4F','5F','6F')):return n+' · '+k
 if k[0].isdigit() and 'F' not in k:return n+' · '+('8_4 공통' if k in ('7_5','9_3','10_4','11_3') else k)
 return k
def img(k,tag,title,mini=False):
 f=q[k];src='comparisons/'+tag+'/'+k+'.jpg'
 return f'<figure><div class="capt"><b>{title}</b><span>{f["title"] if mini else f["level"]}</span></div><a href="{src}" target="_blank"><img alt="{title} {f["title"]}" width="1440" height="900" loading="lazy" src="{src}"></a></figure>'
def header(h,s,id,t):return f'<section id="{id}"><header><small>AN’S  /  R14 &nbsp; + &nbsp; {t}</small><h1>{h}</h1><p>{s}</p></header>'
def close():return '<footer><a href="#top">목록으로 ↑</a><span>AN’S DEPARTMENT STORE  ·  14</span></footer></section>'
def make(s):
 id,n,h,b,ks=s
 text=header(h,b,id,'고칠것 '+n)
 for k in ks.split():
  f=q[k]
  ref=('8_4' if k in ('7_5','9_3','10_4','11_3') else k)
  if k in ('SW1','SW2'):ref='광수_1F_쇼윈도_겹침_'+k[-1]
  if f['no']=='289':ref='289_유리EV_14차_이해'
  refurl='comparisons/references/'+ref+'.jpg'
  lnk=f'<a href="{refurl}" target="_blank">원본 그림 ↗</a>' if (D/refurl).exists() else ''
  text+=f'<article id="loc-{k}"><div class="cap"><h3><strong>{label(k)}</strong>{f["title"]}</h3><p>{notes[k]}</p></div><div class="pair">{img(k,"a13","수정 전  ·  13차")}{img(k,"a14","수정 후  ·  14차")}</div><div class="launch">{lnk}<a href="{url(k)}" target="_blank">같은 위치에서 보기 ↗</a></div></article>'
 return text+close()
def focus(id,h,s,ks):
 t=header(h,s,id,'가까이 보기')
 for a,b in zip(ks[::2],ks[1::2]):
  t+='<article class="pair">'+''.join('<div class="zoom">'+img(k,'a14',fleet[int(k[1])-1]['bay'] if k.startswith('V') else q[k]['level'],True)+'<p>'+(fleet[int(k[1])-1]['paint'] if k.startswith('V') else notes[k])+'</p></div>' for k in (a,b))+'</article>'
 return t+close()
style="""
:root{font-family:'Malgun Gothic','Apple SD Gothic Neo',system-ui,sans-serif;color:#183330;background:#e7edeb;word-break:keep-all}*{box-sizing:border-box}
html{scroll-behavior:smooth}body{max-width:1400px;margin:auto;padding:24px}
section,nav{background:#fff;margin:32px 0;box-shadow:0 2px 10px #294a4415}
header,nav{border-top:6px solid #b6925f;padding:25px 30px;background:#143632;color:white}
small{font-weight:600;font-size:14px;letter-spacing:.13em;color:#eccb93}
h1{font-size:34px;line-height:1.18;letter-spacing:-.045em;margin:9px 0 12px}p{font-size:16px;line-height:1.54;margin:0}
header p,nav p{color:#dfeae7}nav .toc{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:11px;margin:18px 0 0}
nav a{text-decoration:none;padding:12px 14px;background:#214945;color:#fff;border:1px solid #39605a;border-radius:3px}nav a:hover{background:#326659}
article{padding:21px 25px;border-bottom:1px solid #cfdbd8}
.cap,.capt,footer,.launch{display:flex;align-items:center;gap:10px}.cap{flex-wrap:wrap;margin-bottom:15px;gap:16px}.cap p{color:#455c57}
h3{margin:0;font-size:20px;letter-spacing:-.02em}strong{padding:0 15px 0 12px;border-left:5px solid #b68b50;font-size:16px;color:#466b62}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}
figure{margin:0;min-width:0}.capt{font-weight:600;font-size:15px;color:#5b6966;margin-bottom:7px;letter-spacing:-.01em}
.capt b{background:#566360;color:white;font-weight:600;font-size:14px;padding:3px 12px;border-radius:3px}
figure+figure b,.zoom b{background:#17665a}
img{display:block;width:100%;height:auto;background:#ebeeee}
.launch,footer{justify-content:space-between;font-size:14px;padding-top:14px}a{color:#186459;text-underline-offset:4px}
.launch a:last-child{margin-left:auto}footer{background:#f0f5f3;padding:15px 28px;color:#627775;letter-spacing:.05em}
.zoom p{font-weight:600;color:#455b56;margin-top:10px;font-size:clamp(16px,1.18vw,26px)}.zoom .capt span{font-size:clamp(16px,1.42vw,30px);font-weight:700;color:#203f3b}
@media(max-width:730px){body{padding:5px}nav,section{margin:12px 0}nav,header,article{padding:15px}.pair{grid-template-columns:1fr}.cap{gap:8px}h3{font-size:18px}h1{font-size:26px}p{font-size:14px}.capt{font-size:13px}footer{font-size:11px;padding:12px}}
"""
pre='<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AN’S 14차 · 같은 위치 비교</title><style>'+style+'</style><body id="top">'
pre+='<nav><small>AN’S  /  FIELD NOTES &nbsp; 14</small><h1>같은 자리에서 본 13차와 14차</h1><p>눈검사 46항목  ·  같은 카메라 88쌍  ·  그림을 누르면 원본 크기로 열립니다.</p><div class="toc"><a href="index.html">게임 실행 ↗</a><a href="#Elevators">유리 승강기 근접</a><a href="#Cars">발렛 차량 8대</a>'
for id,n,h,_,ks in sheets:pre+=f'<a href="#{id}">{n} &nbsp; {h}</a>'
pre+='</div></nav>'
pre+=focus('Elevators','정문 유리 승강기','지름 2.20m  ·  행정 5m  ·  왕복 18초  ·  정차한 층의 문만 열립니다.',['UP','SHAFT','MID','DOWN'])
pre+=focus('Cars','발렛 차량 여덟 대','지하 2층 동쪽 주차열  ·  차종별 실제 제원과 순정 색상 자료를 바탕으로 직접 만든 모형입니다.',['V'+str(j) for j in (1,2,8,4,3,7,5,6)])
(D/'01_Compare.html').write_text(pre+''.join(map(make,sheets))+'</body></html>',encoding='utf8')
print('sheets',len(sheets),'views',len(keys))
