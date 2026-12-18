"""Assemble the offline review and Korean README from the actual capture logs."""
from pathlib import Path
import json,csv,statistics,re,html
p=Path(__file__).resolve().parent
r=p.parent/'report'
data=lambda k:json.loads((r/'tests'/(k+'.json')).read_text(encoding='utf-8'))
res=data('release');S=data('palette');o=data('orbit');perf=[x['stats']['test'] for x in data('phone_viewport')];R=data('rail')
load=statistics.median(v['completedRead'] for v in data('launch')['runs'])/1000
size=res['sizeBytes']/1e6;calls=res['maxColdCalls'];nt=res['maxColdTriangles'];sat=S['C1']['median']
names=['동네 전경','대표 블록','골목 정면','기와집과 양옥','평상 옆 눈높이','고무줄과 사방치기','감나무 아래 마당','남도극장','봉덕시장','대봉로','양옥 바깥 계단','옥상과 장독대','불란서식 양옥','꺾임참']
text=[
'흰 모형 397채를 채색하고 길가와 마당에 220그루를 배치했습니다. 전경의 실외 채도 중앙값은 5.85%에서 '+str(round(sat,2))+'%로 바뀌었습니다.',
'대표 블록 경계 바깥도 같은 집 틀과 창, 담장으로 이어집니다. 도로와 빈터의 위치는 2차-A를 따랐습니다.',
'골목의 전신주와 전화선, 슬래브 양옥의 파라펫, 안테나가 만나는 높이를 비교할 수 있습니다.',
'벽과 유리 사이를 27.8cm로 깊게 하고, 창턱을 벽 밖으로 10.8cm 내밀었습니다. 마당에는 부엌채와 작은 광을 배치했습니다.',
'평상에 앉은 두 이웃의 흰 쪽머리와 단발, 안경, 아이들 키와 옷의 차이, 개 발밑 그림자를 비교하세요.',
'동일한 두 앞집만 낮춘 시점입니다. 대문 너머의 마당과 아이들 위로 지나가는 전선, 여러 층으로 나눈 은행잎을 볼 수 있습니다.',
'N2의 위참 바깥쪽과 끝에 난간을 이었습니다. 감나무를 그대로 둔 장면입니다. C11에서는 같은 집을 다른 각도로 봅니다.',
'포스터 두 장, 매표소 창구와 돈 받침, 입구의 황동 손잡이, 시간표와 줄 선 관객을 배치했습니다.',
'P208의 세 점포에 생선 상자, 과일과 채소, 고무 대야와 장바구니를 놓았습니다. 간판은 점포별로 교체할 수 있습니다.',
'줄무늬 차양 아래 가게 두 곳과 버스 정류장입니다. 트럭과 버스는 기존 차로 그래프를 따라 움직입니다.',
'N2의 디딤판 양옆과 위참의 외곽을 녹색 쇠 파이프로 둘렀습니다. 위참 왼쪽과 정면의 연결을 확인할 수 있습니다.',
'P300의 파라펫과 쇠 난간, 물탱크 점검발판의 사다리문과 보호틀, 장독과 말리는 고추를 가까이 봅니다.',
'P106은 기와로 판독된 2층 양옥입니다. 경사가 큰 아래 지붕과 도머창, 완만한 윗지붕을 나눠 만들었습니다.',
'P300의 두 계단 사이에서 방향을 돌리는 참과 위참입니다. 외벽 쪽과 두 계단 사이의 높이 차도 검사에 넣었습니다.']
criteria=[
('집 모양과 비례','20 / 25','승인된 주동 외곽과 층수를 지켰습니다. 길쭉한 집과 비슷한 간격의 창이 여전히 많습니다.'),
('지붕과 처마','11 / 15','2층 양옥 25채에 불란서식 지붕을 적용했습니다. 기와의 용마루와 추녀 끝은 집별 차이가 작습니다.'),
('필지 안 생활','9 / 15','한옥 171채의 부속채 또는 벽붙이 광과 열린 대문 177곳이 있습니다. 좁은 마당에서는 일부 소품만 보입니다.'),
('색과 가을 나무','11 / 15','전경의 채도는 목표 범위입니다. 나무 한 그루의 잎 덩어리를 58~79개로 쪼갰지만 같은 수종의 실루엣이 반복됩니다.'),
('빛과 재질','7 / 10','유리와 창턱 깊이, 개의 그림자가 개선됐습니다. 멀리 있는 유리와 금속 반사는 단순합니다.'),
('골목과 장면','8 / 10','전선, 골목 놀이와 평상을 함께 담았습니다. 동네 전체에 비해 오가는 사람이 적습니다.'),
('1991년 고증과 개별성','6 / 10','상점과 시장은 원도에 대응합니다. 당시 개별 가게의 이름과 가구 배치는 추정이며 인물은 같은 얼굴 원형을 공유합니다.')]
assert sum(int(s.split()[0])for _,s,_ in criteria)==72
def tr(q):return '<tr>'+''.join('<td>'+html.escape(str(x))+'</td>'for x in q)+'</tr>'
def img(src,alt):
 return f'<img loading="lazy" width="1920" height="1080" src="{src}" alt="{alt}">'
def fig(url,name,short,crop=False):
 return '<figure><figcaption>'+name+'<span>'+short+'</span></figcaption><a '+('class="namsan" 'if crop else '')+'href="'+url+'">'+img(url,name)+'</a></figure>'
def pair(i):
 name=names[i-1];a=f'compare/A_C{i}.png';b=f'C{i}.png'
 side=fig(a,'2차-A　'+name,'수정 전')+fig(b,'2차-B　'+name,'수정 후')
 return f'<article class="pair" id="scene{i}"><h3><i>C{i:02}</i>{name}</h3><div class="spread">{side}</div><div class="wipe">{img(a,name+" 수정 전")}<img class="after" loading="lazy" src="{b}" alt="{name} 수정 후"><b>2차-A</b><b class="r">2차-B</b><em></em><input type="range" min="0" max="100" value="50" aria-label="{name} 전후 경계"></div><p>{text[i-1]}　<a href="../index.html?view={i}">이곳 보기 ↗</a></p></article>'
def extra(i):
 return f'<figure><a href="C{i}.png">{img("C"+str(i)+".png",names[i-1])}</a><figcaption><b>C{i:02}　{names[i-1]}</b>{text[i-1]}　<a style="display:inline;background:none;cursor:pointer" href="../index.html?view={i}">이곳 보기 ↗</a></figcaption></figure>'
namsan=''
for file,index,desc,note in [('alley',6,'후암동 골목','남산은 벽 두께와 창의 그늘이 일정합니다. 봉덕동은 담과 대문, 잎과 소품이 밀집해 먼 시점에서 창살과 전선이 겹쳐 보입니다.'),('yard',4,'주택가 안마당','남산은 마당과 지붕 사이의 여백이 넉넉합니다. 봉덕동은 좁은 필지 안에 부속채와 평상을 담아 한눈에 보이는 마당의 면적이 작습니다.')]:
 namsan+='<article class="pair nref"><div class="spread">'+fig('compare/Namsan_'+file+'.jpg','남산　'+desc,'2차-A 비교판 왼쪽',True)+fig(f'C{index}.png','봉덕동　'+names[index-1],f'2차-B · C{index}')+'</div><p>'+note+'</p></article>'
tests=list(csv.reader((r/'checks.csv').open(encoding='utf-8-sig')))[1:]
m=data('movement')
motion='보행자 16명과 차량 8대의 궤적에서 건물 진입과 차량 간 겹침 0건'
assert not sum(m[k]for k in ('movingCarHitsHouse','walkPointsInHouse','movingCarHitsMovingCar','movingCarHitsParkedCar','fixedCentersInsideBody','walkerCenterInsideParkedCar'))
assert len(data('fallback')['images'])==14 and all(min(q)>0 for q in data('fallback')['images'])
assert not data('input')['errors'] and not data('input')['requests'] and not data('input')['save'][1]
pfrows=[]
for j in perf:
 pfrows.append([f"C{j['view']} "+names[j['view']-1],f"{j['frames']:,}프레임",f"{j['fps']:.1f}",str(j['p95'])+'ms',str(j['worst'])+'ms','~'.join(map(str,j['liveRange']))+'회'])
pfrows.append(['C6 회전',str(o['frames'])+'프레임',f"{o['fps']:.1f}",f"{o['p95']:.1f}ms",f"{max(o['samplesMs']):.1f}ms",'최대 '+str(o['maxCalls'])+'회'])
orb='카메라 고정 두 장면은 각각 30초를 측정했습니다. 회전은 별도로 손가락을 움직이는 동안의 저해상도 장면을 측정했습니다. 손을 뗀 뒤 정밀 묘사를 복원하는 시간은 회전 표본에 포함하지 않았습니다.'
parts=dict(SAT=f'{sat:.2f}',JUMPS=''.join(f'<a href="#scene{i}">C{i} {names[i-1]}</a>'for i in range(1,8)),PAIRS=''.join(pair(i)for i in range(1,8)),EXTRA=''.join(extra(i)for i in range(8,15)),CHECKS=''.join(tr(row[:6])for row in tests),EDGES=''.join(tr([k,f'{q//4:,}',f'{q:,}',0])for k,q in R['byKind'].items()),NAMSAN=namsan,PERF=''.join(tr(t)for t in pfrows),ORBIT=orb,SIZE=f'{size:.2f}',CALLS=calls,TRIS=f'{nt:,}',LOAD=f'{load:.2f}',MOTION=motion,TOUCH='통과',SCORE=''.join(tr(t)for t in criteria))
page=(p/'plate.html').read_text(encoding='utf8')
for k,v in parts.items():page=page.replace('@'+k+'@',str(v))
page=page.replace('.blend .pair .spread','.blend #pairs .pair .spread')
assert not re.search('@[A-Z]+@',page)
(r/'index.html').write_text(page,encoding='utf8')

def md(table):return '\n'.join('| '+' | '.join(map(str,r))+' |'for r in table)
intro=f"""# 자기 점수 72/100

**봉덕동 1991 · 2차-B**　[실행](index.html)　[사진과 검수 보고서](report/index.html)　[필지 찾기](report/plan.html)

남산을 100점으로 두었습니다. 2차-A는 61점이었습니다. 집과 대문의 위치를 그대로 둔 채, 대표 16필지에 이어 397곳을 마무리했습니다. **흰 모형 0채, 비례 43항목과 추가 9항목 실패 0건, 무방비 가장자리 0건**입니다. 실기기에서 60 FPS 유지는 미확인입니다.

| 항목 | 점수 | 근거와 감점 |
|---|---|---|
{md(criteria)}

## 실행과 사진

압축을 풀고 `lab/gpt/bd2b/index.html`을 엽니다. 실행 파일 한 개에 Three.js r147, 필지, 보행·차로 그래프, 글꼴, 텍스처와 예비 사진이 들어 있습니다. 설치, 서버, 외부 자료 요청이 필요 없습니다. WebGL 2를 쓸 수 없는 환경은 실제 모형에서 촬영한 14장의 사진을 보여 줍니다.

- 아래쪽 버튼은 2차-A의 C1~C7입니다. [기존 좌표와 대조](report/camera_match.csv)한 7개 시점의 최대 차이는 0입니다. 전후 비교는 [보고서](report/index.html#pairs)의 **겹쳐서 밀기**로 볼 수 있습니다.
- 왼쪽 위 **동네 산책**으로 [남도극장](report/C8.png), [봉덕시장](report/C9.png), [대봉로](report/C10.png), [바깥 계단](report/C11.png), [옥상과 장독대](report/C12.png), [불란서식 양옥](report/C13.png), [꺾임참](report/C14.png)을 엽니다.
- 한 손가락으로 회전하고 두 손가락으로 확대하거나 이동합니다. 마우스는 왼쪽 드래그로 회전, 오른쪽으로 이동, 휠로 확대합니다. 물음표 안에서 해당 기기로 30초 시험을 할 수 있습니다.
- 가까이 볼 때 C6에서는 앞집 두 채를 낮추며 C8·C9에서는 앞 건물을 바닥까지 낮춥니다. C11은 감나무를 가리고 C14는 전봇대와 전선을 가립니다. 전경으로 돌아가면 이 연출이 풀립니다.

## 2차-A에서 달라진 점

- 기존 412필지의 외곽, 주동 날개 평면, 대문 좌표와 층수, T01 외곽, 도로, 두 이동 그래프를 비교했습니다. 차이는 없었습니다. 층고는 승인한 2.7~3.1m 범위에서 2.72~3.10m입니다. 실외 채도는 기존과 같은 방법으로 C1의 불투명 화소에서 측정했습니다. 알파값 250/255 초과 화소의 HSV 채도 중앙값이 5.85%에서 **{sat:.2f}%**가 됐습니다. 기와와 나무가 화면을 채우는 근접 장면은 더 높습니다. [전체 측정](report/tests/palette.json)
- 한옥 H 171, 양옥 Y 143, 점포 S 32, 상가주택 J 35, 시장 M 31, 극장 1곳입니다. 2층 슬래브 양옥 68곳과 기와 판독에 따라 불란서식으로 표현한 2층 양옥 25곳을 포함합니다. 대표 블록 지붕은 유지했습니다. 한옥 57곳은 기존 부속채를 쓰고 나머지 114곳에는 깊이 0.455~1.64m의 벽붙이 광을 넣었습니다. 가장 좁은 곳은 수납칸 크기입니다.
- 시장 원도 53개와 31필지 안의 53칸을 1대1로 배정했습니다. 상호, 차양, 셔터, 유리문, 매대와 품목을 칸마다 따로 정했습니다. 원도와 배정 필지가 겹치지 않는 B314·B316·B317·B337·B393은 인접 칸으로 옮겼습니다. [배정표](report/market53.csv)는 실제 점포 위치이고 [원도 귀속표](report/trace637.csv)는 2차-A의 면적 기준입니다.
- 남도극장은 기존 객석동과 부속동의 외곽을 유지했습니다. 1991년 단층 145석 설정으로 매표대, 시간표, 방범창, 줄과 입구를 표현했습니다. 내부 객석은 구현하지 않았습니다. 간판과 영화는 가상입니다. [교체용 파일](src/poster-art.js)의 filmA와 filmB에 그림 데이터 URL을 넣고 다시 조립하면 7.36×3.945m인 두 그림과 같은 그림을 쓰는 소형 게시판이 바뀝니다.
- 정밀 주택 창 6,739개에 유리 후퇴 27.8cm, 창턱 돌출 10.8cm를 적용했습니다. 연탄과 연탄재, LPG 통, 대야, 빨랫줄, 장독과 평상, 우편함과 우유 주머니, 담 위 화분과 유리 조각을 추가했습니다. 열린 주택 대문은 177곳입니다. 대문에서 주동까지 골목 쪽 시선이 통하는 방향을 찾아 소품 배치에서 비웠습니다. 가장 긴 후보 선의 최소 길이는 1.905m입니다. 이 값은 평면상 시야선으로, 카메라 방향에 따라 문짝이나 처마가 마당 일부를 가릴 수 있습니다.
- 안테나와 전봇대 85개, 변압기 묶음 28곳, 처진 전력선과 전화선을 넣었습니다. 수목 220그루는 은행 55, 감나무 33, 느티 55, 단풍 22, 플라타너스 33, 상록 22그루입니다. 건물에 딸린 나무의 설계 높이와 지붕을 포함한 집 높이의 비율 중앙값은 1.44입니다. 큰 나무 16그루에 14.8m 상한을 적용하고 차양에서 벗어나도록 13그루의 좌표를 조정했습니다. 수종별 근접 수관은 58~79개의 작은 덩어리와 겹친 잎으로 만들었습니다.
- 남자 11, 여자 10, 할머니 6, 할아버지 6, 아이 7명입니다. 같은 키·체형·머리·옷 조합은 0쌍입니다. 얼굴 원형과 걷기 뼈대는 공유합니다. 개 아래에 반투명 접지 그림자를 적용했습니다. 인원 40명 중 16명과 차량 8대가 기존 그래프를 따라 움직이고, 정차 차량은 17대입니다. 3차의 승하차, 신호와 무리 행동은 아직 포함하지 않았습니다.

## 난간 검사

실제로 만드는 상세 모형에서 보행면 1,018개의 네 변과 외벽, 난간의 시작·끝 좌표를 따로 내보냈습니다. 디딤판은 한 단씩 조사했습니다. 외벽과 맞닿은 선, 낙차가 작은 인접 면, 열린 부분을 겹치는 길이만큼 나누고 난간의 높이를 구간 양 끝에서 계산했습니다. 고정점 하나로 변 전체를 통과시키지 않습니다.

- 전체 4,072개 변 중 보호가 필요한 1,971개에 난간 또는 파라펫과 상부 파이프가 있습니다. 낙차 0.6m 초과에 대한 보호 높이는 0.918~1.092m이며 미보호 길이는 0m입니다.
- 직선 계단 34곳, 돌아가는 계단 3곳, 위참 37곳, 발코니 33곳과 2층 복도 8곳, 옥상 212곳과 물탱크 점검발판 99곳을 조사했습니다. 사다리 둘레의 보호틀과 난간 문, 옥상 가장자리 안쪽에 놓인 장독대 212곳을 별도로 확인했습니다.
- N2 위참 난간 하나를 뺀 대조 시험은 해당 0.98m 구간을 검출했습니다. 이 검사는 요청한 모형 제작 규칙에 적용합니다.
- [검사 52개](report/checks.csv) · [가장자리 전수 표](report/rail_edges.csv) · [미설치 재현](report/tests/rail.json) · [필지별 마감표](report/buildings.csv) · [전체 검수 요약](report/tests/release.json)

## 성능과 남은 한계

| 장면 | 표본 | 평균 FPS | p95 | 최장 | 프레임당 호출 |
|---|---|---|---|---|---|
{md(pfrows)}

Chromium 158 · SwiftShader · 390×844 · DPR 1.25의 오프라인 시험입니다. {orb} **중급 안드로이드와 장시간 발열 상태는 확인하지 못했습니다.** 카메라를 고정하면 정적 배경과 깊이를 재사용합니다. 멀리 있는 집은 단순화하고 나무·화분·장독·걷기 자세는 인스턴싱합니다. 터치 회전 중에는 수관과 창, 작은 물건을 단순화하고 내부 가로·세로 렌더 해상도를 68%로 낮춥니다. 손을 떼면 정밀 모형을 다시 그리므로 기기에 따라 짧은 지연이 생깁니다.

실행 HTML {size:.2f} MB, 14개 시점의 그림자 포함 제출 기준 최대 {calls}회·{nt:,}삼각형입니다. 첫 픽셀을 읽은 시간의 3회 중앙값은 {load:.2f}초입니다. {motion}을 확인했습니다. 보행 위치는 중심점이고, 차량은 차체 평면 사각형으로 비교합니다. 짧은 표본 사이의 모든 접촉을 보증하지 않습니다.

[카메라 고정 30초](report/tests/phone_viewport.json) · [회전](report/tests/orbit.json) · [조작 중](report/compare/drag.png) · [정밀 복원](report/compare/settled.png) · [이동 검사](report/tests/movement.json) · [처음 실행](report/tests/launch.json) · [남산 비교](report/index.html#namsan)

## 소스 재현

`src/approved.json`은 승인한 2차-A의 실행 배치입니다. Python 의존성은 `src/requirements.txt`에 있고, 형상 검사는 Node.js에서 실행합니다. `src`에서 아래 순서로 다시 만들 수 있습니다. Chromium 경로는 실행하는 컴퓨터의 경로로 바꿉니다.

```sh
python -B rebuild.py
python -B recapture.py views --browser /tmp/chromium --out ../report
python -B fallback.py
python -B build.py
python -B recapture.py performance --browser /tmp/chromium --out ../report
python -B recapture.py movement --browser /tmp/chromium --out ../report
python -B verify_motion.py
python -B recapture.py phone --browser /tmp/chromium --out ../report
python -B recapture.py fallback --browser /tmp/chromium --out ../report
python -B orbit.py --browser /tmp/chromium
python -B launch.py --browser /tmp/chromium --out ../report
python -B release_check.py
python -B publish.py
```

Three.js와 글꼴 이용 조건은 src의 LICENSE-Three.txt, dohyeon-OFL.txt, nanumbrushscript-OFL.txt에 있습니다. 남산 사진은 2차-A에 함께 보관된 건축 산책의 후암동 골목과 주택가 안마당 비교판을 사용했습니다.
"""
(p.parent/'README.md').write_text(intro,encoding='utf8')

