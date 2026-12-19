"""Build the report and readme from the recorded renders and measurement logs."""
from pathlib import Path
import json,csv,collections
P=Path(__file__).resolve().parent;R=P.parent/'report';T=R/'tests'
read=lambda path:json.loads(path.read_text(encoding='utf8'))
test=lambda key:read(T/(key+'.json'))
out=(P/'plate.html').read_text(encoding='utf8')
size=(P.parent/'index.html').stat().st_size
data={k:test(k+'_test') for k in ['B','C','Mesa','Extra']}
b,c,m,x=data.values()
src={i['id']:i for i in read(P/'source_art.json')}
new={'B03':'보건약국','B04':'청자다방','B06':'신흥이용원','B09':'대흥반점','B13':'대성사진관'}
title=lambda k:src[k]['source'].split('_')[-1][:-4]
gallery=test('gallery')
places=collections.defaultdict(list)
with (R/'art.csv').open('w',encoding='utf-8-sig',newline='')as f:
 w=csv.writer(f);w.writerow(['그림 번호','필지','원본 이름','교체 예정','실행 그림','동 m','북 m','중심 높이 m','가로 m','세로 m','회전 rad','원본 경로','원본 Git blob'])
 for k,h,a,center,W,H in sorted(test('edges')['art']):
  places[k].append(h)
  w.writerow([k,h,title(k),new.get(k,''),'art/'+k+('.jpg' if k in new else '.webp'),*map(lambda x:round(x,4),center),round(W,4),round(H,4),round(a,5),src[k]['git_path'],src[k]['git_blob']])
def fig(path,name,url='',memo=''):
 cap=f'<a href="{url}">{name} ↗</a>' if url else name
 return f'<figure><a href="{path}"><img loading="lazy" src="{path}" alt="{name}"></a><figcaption>{cap}<span>{memo}</span></figcaption></figure>'
def table(cols,rows):
 return '<table><thead><tr>'+''.join('<th>'+a+'</th>' for a in cols)+'</tr></thead><tbody>'+''.join('<tr><th>'+r[0]+'</th>'+''.join('<td>'+str(t)+'</td>' for t in r[1:])+'</tr>'for r in rows)+'</tbody></table>'
def pairs(tag,num):
 s='<div class="film">'
 for e in data[tag]['pairs']:
  if e['scene']!=num:continue
  n=e['mode'];name=dict(hold='길게 누르기',rotate='한 손가락 회전',pinch='두 손가락 확대')[n]
  d=e['release']['pixels'];f=e['forced']['pixels'];prefix=f'pairs/{tag}{num}_{n}_'
  delta=f'{d:,}픽셀 차이 · {100*d/e["release"]["of"]:.2f}%' if d else f'차이 0픽셀 · 다시 그려도 {f}픽셀'
  s+=f'<div class="trip"><h3>{name}</h3><p>{delta}</p><div class="pair">'+fig(prefix+'touch.png','누른 상태')+fig(prefix+'still.png','손을 뗀 뒤')+'</div></div>'
 return s+'</div>'
summary='<h3>2차-C　놀이 골목</h3>'+pairs('C',6)
for tag,n,l in [('B',6,'수정 전 2차-B · 같은 골목의 회전과 확대'),('Extra',8,'2차-C · 남도극장'),('Extra',10,'2차-C · 대봉로')]:
 summary+=f'<details><summary>{l}</summary>{pairs(tag,n)}</details>'
out=out.replace('@@PAIR@@',summary)
def vector(z,k):return [r[k]for r in z['bench']]
labels=['고정','회전','확대'];actual=[('2차-B · SwiftShader',b),('2차-C · SwiftShader',c),('2차-C · llvmpipe',m)]
u=b['info']['initial']['cache']['faces'];v=c['info']['initial']['cache']['faces']
speed='<p>화면 크기와 터치를 모사한 Chromium에서 두 종류의 CPU 소프트웨어 렌더러로 측정했습니다. <strong>회전과 확대는 목표에 못 미쳤고, 같은 SwiftShader에서 2차-B보다 느렸습니다.</strong> 삼성 안드로이드 기기의 실제 GPU 속도는 측정하지 못했습니다.</p>'
for k,t in [('fps','평균 FPS'),('p95','p95 시간 (ms)')]:speed+=table([t,*labels],[[n,*vector(z,k)] for n,z in actual])
speed+=f'<p>처음 보는 C6의 정적 장면은 삼각형 {u:,}개에서 {v:,}개로 {100*(1-v/u):.1f}% 줄였습니다. 조작 중에는 해상도와 모든 재질을 유지하는 비용이 큽니다.</p>'
speed+=table(['2차-C · 최대',*labels],[['그리기 횟수',*vector(c,'maxCalls')],['삼각형 수',*[f'{x:,}'for x in vector(c,'maxTris')]],['추가 그림자 굽기',*vector(c,'shadows')]])
out=out.replace('@@SPEED@@',speed)
def row(keys,cls):
 return '<div class="'+cls+'">'+''.join(fig('boards/'+k+'.jpg',k+'　'+title(k),'../index.html?board='+k,gallery[k]['id'])for k in keys)+'</div>'
art='<div class="pair">'+fig('C10.png','대봉로','../index.html?view=10')+fig('C8.png','남도극장','../index.html?view=8')+'</div>'
art+='<h3>가게 24종</h3>'+row([k for k in src if k[0]=='B'],'album')+'<h3>남도극장 간판과 포스터</h3>'+row(['A01','A02'],'pair')+row(['A03','A04','A05','A06'],'prints')
out=out.replace('@@ART@@',art).replace('@@SWAP@@',table(['현재 상호','새 상호','교체 파일','점포 수'],[[title(k),name,'art/'+k+'.jpg',len(places[k])]for k,name in new.items()]))
scenes='동네 전경/대표 블록/정면/한옥/눈높이/골목 놀이/마당/남도극장/봉덕시장/대봉로/바깥 계단/옥상과 장독대/불란서식 양옥/꺾임참'.split('/')
out=out.replace('@@WALK@@','<div class="album">'+''.join(fig('C%d.png'%i,'C%d　%s'%(i,name),'../index.html?view='+str(i)) for i,name in enumerate(scenes,1))+'</div>')
r=test('rail')
out=out.replace('@@CHECK@@',f'<p>실행 HTML은 {size/1e6:.2f} MB입니다. 승인한 필지 412곳과 극장 한 곳을 유지했습니다. 기존 비례 검사 43개와 추가 검사 9개를 통과했습니다. 보행면 가장자리 {r["edges"]:,}개 중 높이 차가 큰 열린 변 {r["openEdges"]:,}개에서 보호가 빠진 곳은 {r["unprotected"]}개였습니다.</p>')
assert '@@'not in out

full=test('full')
assert all(len(full[k])==2 for k in ('bd2b','bd2c'))
F=[[row['fps']for row in full[k]]for k in ('bd2b','bd2c')]
control='<h3>두 버전 모두 정상 화질로 그리면</h3><p>별도 시험에서 두 버전 모두 손가락 입력 없이 같은 카메라 좌표를 직접 적용했습니다. 이렇게 하면 2차-B도 정지 상태의 재질과 해상도로 매번 그립니다. SwiftShader에서 회전과 확대를 각각 42프레임씩 한 번 왕복한 결과입니다. 위의 180프레임 터치 시험과는 별개입니다.</p>'+table(['같은 경로 · FPS','회전','확대'],[[v,*a]for v,a in zip(['2차-B 원래 화질','2차-C 고정 화질'],F)])+'<p><a href="tests/full.json">같은 카메라 경로 측정값</a></p>'
out=out.replace('<div class="note"><b>삼성 휴대폰',control+'<div class="note"><b>삼성 휴대폰')
(R/'index.html').write_text(out,encoding='utf8')
md=f"""# 봉덕동 1991 · 2차-C

[동네 열기](index.html)　[터치 전후 사진과 시험표](report/index.html)　[가게와 극장 그림 30장](report/index.html#boards)

**터치에 따른 화질 전환을 제거했습니다.** 놀이 골목·남도극장·대봉로의 길게 누르기, 회전, 확대 9쌍에서 손을 뗀 뒤 달라진 픽셀은 각각 0개였습니다. **삼성폰 45~60 FPS는 미확인입니다.** 아래 두 소프트웨어 렌더러에서 회전과 확대는 목표에 못 미쳤습니다.

## 폰에서 보기

압축을 풀어 lab/gpt/bd2c/index.html을 여세요. 실행 HTML은 {size:,}바이트이며 Three.js r147과 그림을 모두 포함합니다. Pages에 올릴 때는 bd2c 폴더를 통째로 올리면 됩니다. WebGL 2를 쓸 수 없으면 14개 장소 사진으로 열립니다.

- 한 손가락으로 돌리고 두 손가락으로 확대하거나 옮깁니다. 동네 산책 → 간판 산책에서 30장을 순서대로 살펴보세요. 가운데 번호를 누르면 목록이 열립니다.
- 오른쪽 위 ⓘ → 고정·회전·확대 시험을 누르면 약 25초 뒤 평균 FPS와 p95, 실제 렌더링 크기가 표시됩니다. 터치하면 중단됩니다. 직접 돌리며 재려면 현재 시점 30초를 고르세요.
- 놀이 골목 등 일부 근접 시점에서는 앞을 가리던 집과 전선을 치워 둡니다. 움직이는 도중 자동으로 복원하지 않습니다. ⓘ → 앞쪽 복원을 누르면 원래 배치로 봅니다. 간판 산책에서는 간판 앞의 가림 물체를 카메라로 잘라 냅니다. 다른 장소를 선택하면 일반 시점으로 돌아옵니다.

## 원인과 수정

2차-B는 누르기만 하면 변화가 없었습니다. 손가락이 조금이라도 움직이면 app.js에서 만든 가로·세로 68% 버퍼를 쓰고 light.js에서 저화질 미리보기로 갈아탔습니다. 487 × 1,055가 331 × 717까지 줄고, 그림자와 재질 계산도 달라졌습니다. stream.js는 터치 중 상세 건물 예산을 118,000에서 0으로, 중거리 집 수를 22에서 8로 줄였습니다. 손을 떼면 원래 장면으로 돌아갔습니다. 같은 구도에서 회전 직후 {b['pairs'][1]['release']['pixels']:,}픽셀, 확대 직후 {b['pairs'][2]['release']['pixels']:,}픽셀이 달라졌습니다.

2차-C는 손가락 상태와 관계없이 한 경로로 그립니다. DPR은 최대 1.25, 화면은 최대 295만 픽셀입니다. 나무·화분·장독 등은 인스턴싱하고 건물은 구역별로 합쳤습니다. 실제 범위가 화면을 벗어난 묶음과 닫힌 모형의 뒷면은 건너뜁니다. 거리에 따라 같은 재질의 상세도 세 단계를 필지별로 섞습니다. 경계에서 작은 점이나 소품 변화를 볼 수 있습니다. 큰 이동으로 새 구역에 진입하면 묶음을 다시 준비해야 합니다.

고정된 햇빛과 접지 음영을 재사용합니다. 그림자 지도는 앞집을 숨기는 연출이 바뀔 때만 다시 굽습니다. 휴대폰에서는 보이는 픽셀에만 조명을 계산합니다. 카메라가 정지하면 건물 색과 깊이를 저장해 두고 인물과 차량을 다시 그립니다. C6 최초 정적 장면은 삼각형 {u:,}개에서 {v:,}개로 줄었습니다. 조작 시험 중 추가 그림자 굽기는 0회였습니다.

## 속도

Chromium {c['info']['chromium']} · 세로 390 × 844 · DPR 1.25 · 사람 40명 중 이동 16명 · 주행 8대 · 카메라 고정 중에도 시간 진행. 접촉은 Chromium 터치 입력, 이동은 프레임별 포인터 좌표 재생입니다. 구간당 예열 후 180프레임을 쟀습니다. 각 칸은 평균 FPS와 p95 지연 시간(ms)입니다.

|버전 및 렌더러|고정|한 손가락 회전|두 손가락 확대|
|---|---:|---:|---:|
"""
for name,z in actual:md+='|'+name+'|'+ '|'.join(f"{i['fps']} / {i['p95']}" for i in z['bench'])+'|\n'
md+=f"""
2차-B는 조작 중 화질을 낮춰 더 빨랐습니다. 별도로 두 버전 모두 조작 없이 같은 경로를 42프레임씩 정상 화질로 다시 그린 결과, 회전은 {F[0][0]} → {F[1][0]} FPS, 확대는 {F[0][1]} → {F[1][1]} FPS였습니다. 두 측정 환경 모두 CPU로 그립니다. 삼성 안드로이드의 GPU 성능은 이 수치로 환산할 수 없습니다.

## 간판을 갈아 끼우는 법

공급된 그림 30장을 사용했습니다. 가게 그림 24종은 일반 상가와 상가주택 67곳에 반복 사용했습니다. 업종과 층 표기를 반영했고 시장 53칸은 품목별 기존 간판을 유지했습니다. 남도극장에는 두 편의 대형 간판과 포스터 네 장을 설치했습니다. [73개 위치](report/art.csv)와 원본 Git 파일 정보는 함께 넣었습니다. 이 그림은 1991년 분위기를 위해 제공된 창작 자료입니다.

|현재 상호|바꿀 상호|교체 파일|점포 수|
|---|---|---|---:|
"""
for k,name in new.items():md+=f'|{title(k)}|{name}|art/{k}.jpg|{len(places[k])}|\n'
md+="""
웹에서는 위 파일명으로 가로세로 4대 1인 JPG만 교체하고 새로고침하세요. 페이지를 열 때 이 다섯 장만 다시 확인합니다. 파일이 없거나 읽지 못하면 실행 파일에 넣어 둔 그림으로 돌아갑니다. 파일을 직접 여는 오프라인 환경에서는 [간판 교체 도구](art/replace.html)로 실행 파일과 새 그림을 고르고 새 index.html을 저장하세요. 웹용으로 배포할 때는 art 폴더에도 같은 JPG를 두세요. 검수 사진과 비상 사진은 제작 당시 기록입니다.

## 재현

실행만 할 때는 빌드가 필요 없습니다. 재현 도구는 src 안에 있습니다. Python과 requirements.txt의 패키지, Node.js 및 Chromium을 썼습니다. 아래 명령은 src 폴더 기준입니다. 브라우저 경로는 설치 위치로 바꾸세요.

```sh
python -B rebuild.py
python -B recapture.py views --browser /tmp/chromium --out ../report
python -B fallback.py
python -B build.py
python -B artcheck.py --browser /tmp/chromium
python -B gesture_test.py --browser /tmp/chromium --tag C --n 180
python -B gesture_test.py --browser /tmp/chromium --tag Extra --view 8,10 --mode shots
python -B runtime_check.py --browser /tmp/chromium
python -B recapture.py phone --browser /tmp/chromium --out ../report
python -B recapture.py fallback --browser /tmp/chromium --out ../report
python -B recapture.py movement --browser /tmp/chromium --out ../report
python -B verify_motion.py
python -B release_check.py
python -B publish.py
```

JPG만 교체한 뒤 오프라인용 HTML을 다시 묶을 때는 python -B build.py 한 번이면 됩니다. 보고서의 2차-B 값과 llvmpipe 값은 비교용 기록입니다. 별도 bd2b 폴더가 있으면 gesture_test.py --tag B --root ../../bd2b 와 control.py로 두 버전을 비교할 수 있습니다. llvmpipe는 Vulkan용 Mesa 드라이버가 있어야 하며, gesture_test.py의 --flags 인수로 Chromium의 ANGLE Vulkan을 선택했습니다. 일반 실행에는 별도 드라이버 설치나 인터넷이 필요 없습니다.
"""
(P.parent/'README.md').write_text(md,encoding='utf8')

