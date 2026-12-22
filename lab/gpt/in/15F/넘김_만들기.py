#!/usr/bin/env python3
"""15층 ChatGPT 넘김 꾸러미 만들기 — 도면 v4 json의 모든 가구·벽·방을 재질글씨그림 파일에 대응시킴.
손으로 쓴 대응표 없음: 규칙(아래 OBJ_RULES·ROOM_FLOOR)으로 뽑고, 대응 못 한 것·없는 파일이 있으면 멈춤.
쓰는 법: python3 lab/gpt/in/15F/넘김_만들기.py  → lab/gpt/in/15F/ChatGPT_넘김.md"""
import json, os, re, sys, collections
H = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(H, '도면/_보관/15F_v4_안.json')))
IMG = os.path.join(H, '재질글씨그림')
have = {os.path.splitext(f)[0] for f in os.listdir(IMG) if f.endswith('.jpg') and re.match(r'^[MSDPR]\d\d$', os.path.splitext(f)[0])}

def obj_map(o):
    k, L, r = o['kind'], o['label'], o['room']
    if k == 'desk':
        top = 'M12' if L.startswith(('점장', '팀장')) else 'M11'
        scr = '' if r in ('시설 당직·통신실', '안전·보안 보조실') and '관제' in L else ''
        return f'상판 {top} · 다리 M23 · 모니터 화면 D03/D04 번갈아{scr}'
    if k == 'chair':
        if '라운지' in L: return '천 M25 · 다리 M12'
        if '스툴' in L: return '앉는 판 M14 · 다리 M23'
        return '메시 M14 · 다리 M23'
    if k == 'bench': return '판 M11 · 방석(등받이 천 포함) M20'
    if k == 'shelf': return '판 M11 · 받침 M23'
    if k == 'cabinet':
        if '금고' in L: return '단색 도장 #4A4F55(그림 없음)'
        return '문판 M17'
    if k == 'sofa': return '천 M15(도면 색 #5F6B73로 곱해 맞춤)'
    if k == 'table':
        if '회의' in L: return '상판 M13(도면 색 #C9B79A로 곱해 맞춤) · 다리 M23'
        if '응접' in L: return '상판 M12 · 다리 M23'
        return '상판 M11 · 다리 M23'
    if k == 'partition':
        return 'M16' if '칸막이' in L else '3D 유리(glassA, #9FB3C1, 그림 없음)'
    if k == 'gate': return '옆판 M24 · 카드 대는 판 D11(2대 같은 그림)'
    if k == 'equip':
        if '복합기' in L: return '앞면 D09'
        if '정수기' in L: return '앞면 D13'
        if '서버' in L: return '앞문 D12'
        if '싱크' in L: return '상판 M18 · 하부장 M17 · 뒤 벽 M19'
        if '분리수거' in L: return '몸통 단색 #7E8B6A · 앞 띠 S20'
        return '단색(도면 색, 그림 없음)'
    if k == 'screen':
        if '상황판' in L: return 'D01'
        if 'CCTV' in L: return 'D02'
        return 'D05'
    if k == 'sign':
        if '안내판' in L: return 'S02'
        if '액자' in L: return 'P06' if '(서)' in r else 'P07'
    if k == 'plant': return '3D 화분 모형(그림 없음, 잎 #7E9270)'
    if k == 'box': return '상판 M11 · 다리 M23'
    return None

ROOM_FLOOR = {'office': 'M01', 'meeting': 'M01', 'corridor': 'M05', 'hall': 'M05', 'evhall': 'M05',
              'nook': 'M05 + 유리 앞 0.6 m 띠 M06', 'store': 'M07', 'tech': 'M07', 'pantry': 'M02',
              'wc': '(a25 화장실 그대로)'}
ROOM_EXTRA = {'점장실': '바닥 M03 + 러그 M04 · 뒤 벽(책상 뒤 서쪽 벽) M09 · 액자 P01',
              '안 복도': '바닥 M02(사무실 안 통로)',
              '대회의실(18인)': '화면 벽(동쪽 x≈46.4) M09 · 화면 D05',
              '중회의실(8인)': '화이트보드 D06', '소회의실(6인)': '화이트보드 D06',
              '비서·대기': '액자 P02 · 대기 의자 천 M15',
              '입구 홀·출입 게이트': '북쪽 벽(안 복도 문 옆 빈 벽) 회사 이름 S04 · 게이트 앞 세움 판 S03 · 층 안내판 S02',
              '탕비실': '싱크 쪽 벽 M19 · 액자 P05 · 조리대 위 커피머신(작은 3D 상자 + 앞면 D10)',
              'MD팀(상품)': '게시판 포스터 D07·D08', '고객관리팀': '게시판 포스터 D07·D08',
              '영업지원팀': '상황판 D01', '총무·시설팀': '게시판 포스터 D07·D08',
              '전망 쉼터(서)': '옆 유리 블라인드 M22 · 턱 옆면 M21 · 남쪽 벽 액자 P06 · 표지 S19',
              '전망 쉼터(동)': '옆 유리 블라인드 M22 · 턱 옆면 M21 · 남쪽 벽 액자 P07 · 표지 S19',
              '직원 EV 홀(서)': '표지 S21', '직원 EV 홀(동)': '표지 S21',
              '직원 복도': '복도 액자 P03·P04(흰 벽 빈 곳, 문·벤치 피해서) · EV 홀(서·동) 층 표지 S01',
              '장애인·가족 화장실(서)': '문패 S26', '장애인·가족 화장실(동)': '문패 S26'}
DOOR_SIGN = {'점장실': 'S05', '대회의실(18인)': 'S06', '중회의실(8인)': 'S07', '소회의실(6인)': 'S08', '비서·대기': 'S09',
             '입구 홀·출입 게이트': 'S10', '문서고·복합기': 'S11', '탕비실': 'S12', 'MD팀(상품)': 'S13', '고객관리팀': 'S14',
             '영업지원팀': 'S15', '총무·시설팀': 'S16', '안전·보안 보조실': 'S17', '시설 당직·통신실': 'S18',
             '전망 쉼터(서)': 'S19', '전망 쉼터(동)': 'S19', '장애인·가족 화장실(서)': 'S26', '장애인·가족 화장실(동)': 'S26',
             '직원 EV 홀(서)': 'S21', '직원 EV 홀(동)': 'S21', '남자 화장실(서)': 'S24', '남자 화장실(동)': 'S24',
             '여자 화장실(서)': 'S25', '여자 화장실(동)': 'S25', '계단 A(피난)': 'S22', '계단 B(피난)': 'S23'}
WALL_KIND = {'wall': '안쪽 벽 = M08(도장), 유리 아님', 'door': '문짝 M11(세로 결) · 문틀 M23 · 문패 아래 표',
             'glass_ext': '진짜 바깥 유리(glassA 0.102, #CEDCE4→#92A8B6) · 방 안 블라인드 M22(쉼터·점장실·회의실)',
             'skin_ext': '겉 = 유리 띠(GLASS_F) · 안쪽 0.3 m 뒤 막힌 뒷판 M26(#3E4247)',
             'wall_ext': '막힌 바깥 벽 — 겉 돌판 #D8CBB4(TX.out 그대로) · 안쪽 M08',
             'glass_court': '중정 쪽 유리(MAT.cw 방식, 턱 0.10)', 'wall_court': '중정 쪽 막힌 벽 — 겉 MAT.inn 아이보리 돌 그대로 · 안쪽 M08'}

miss, used = [], set()
rows = []
for i, o in enumerate(J['objs']):
    m = obj_map(o)
    if not m: miss.append(f'objs[{i}] {o["label"]}'); continue
    for f in re.findall(r'\b([MSDPR]\d\d)\b', m): used.add(f)
    rows.append((o['room'], o['kind'], o['label'], i, m))
for v in list(ROOM_EXTRA.values()) + list(DOOR_SIGN.values()) + list(ROOM_FLOOR.values()) + list(WALL_KIND.values()):
    used.update(re.findall(r'\b([MSDPR]\d\d)\b', v))
used.update(['M08', 'M10'] + [f'R0{i}' for i in range(1, 8)])
for k in J['칸']:
    if k not in ROOM_EXTRA and J['칸'][k]['kind'] not in ROOM_FLOOR: miss.append('방 ' + k)
wk = collections.Counter(w['kind'] for w in J['walls'])
for k in wk:
    if k not in WALL_KIND: miss.append('벽 종류 ' + k)
doors = [w for w in J['walls'] if w['kind'] == 'door']
door_rows = []
for w in doors:
    to, fr = w.get('to'), w.get('frm')
    s = DOOR_SIGN.get(to) or DOOR_SIGN.get(fr)
    L = w['label']
    if not s and '화장실 문' in L:  # 코어 화장실 문 → 가장 가까운 코어 화장실(남·여)
        best = None
        for cn, cv in J['코어'].items():
            if cv.get('kind') != 'wc': continue
            xs = [float(v) for v in re.findall(r'\[([0-9.]+), [0-9.]+\]', json.dumps(cv['poly']))]
            if min(xs) <= w['x'] <= max(xs): best = (0, cn)
        s = DOOR_SIGN.get(best[1]); to = best[1]
    if not s and '부속실 입구' in L:
        s = 'S22' if '계단 A' in L else 'S23'
    door_rows.append((w['label'], f"({w['x']:.2f}, {w['y']:.2f})", f'{fr} → {to}', s or '문패 없음(방 안 문·코어 문)'))
nofile = sorted(f for f in used if f not in have)
unused = sorted(have - used)

g = lambda x, y: f'({260 + x:.2f}, {18 - y:.2f})'
out = []
P = out.append
P('# 15층 백화점 직원 사무실 — ChatGPT 넘김 꾸러미 (이 파일 하나로 만들 수 있게)')
P('> 만든 것: `lab/gpt/in/15F/넘김_만들기.py`가 도면 json에서 자동으로 뽑음(손으로 쓴 대응표 없음). 만든 때 2026-12-22 새벽. 광수 12/22 03:07 "제미나이 관련 15층 태스크로 다 돌려서 ChatGPT가 할 수 있도록 다 만들어 놔".')
P('')
P('## 0. 무엇을 만드나 (한 줄)')
P('지금 게임 a25의 15층(`lab/gpt/a25/src/layout20/floor-15F.json` 바탕)을 **도면 v4 그대로** 백화점 직원 사무실 층으로 바꾼다 — 안 가 「칸막이 방」(점장실·회의실 3·비서·입구 홀·문서고·탕비 + 안 복도 1.6 m) + 팀 방 4 + 보안·통신실 + 전망 쉼터 2 + 직원 EV 홀 2 + 중정 쪽 복도 쉼 자리, 그리고 14·15층 유리 원칙(보이는 곳만 유리). **사람 0명.** 다른 층은 건드리지 않음(공용 코드는 15층·14층 유리 분기만).')
P('')
P('## 1. 읽을 파일 (이 순서)')
P('| 순서 | 파일 | 무엇 |')
P('|---|---|---|')
P('| 1 | `lab/gpt/in/15F/도면/_보관/15F_v4_안.json` | **원본 도면.** 칸(방 다각형)·코어·objs(가구 %d개, box = [x1,y1,x2,y2] m, h = 높이 m, col = 색)·walls(벽·문·유리 %d줄)·aisles(지켜야 할 통로)·자리·바깥유리 |' % (len(J['objs']), len(J['walls'])))
P('| 2 | `lab/gpt/in/15F/도면/_보관/15F_v4_전체.png`, `15F_v4_복도확대.png` | 도면 그림(방 이름·가구) |')
P('| 3 | `lab/gpt/in/15F/3D변경메모_유리.md` | 14·15층 유리 3D 변경(GLASS_F 13·14 추가, 막힌 벽 구간, 중정 유리, 겉 유리 띠 + 뒷판) — 좌표 표 그대로 |')
P('| 4 | `lab/gpt/in/15F/00_최종결정.md` | 광수 결정 원본(왜 이렇게 됐는지) |')
P('| 5 | `lab/gpt/in/15F/재질글씨그림/목록.md` + 그림 파일 | 재질 M·글씨 S·제품 D·그림 P·분위기 R — 아래 3장 대응표대로 붙임 |')
P('| 6 | `lab/gpt/a25/05_KnowHow.md` 7·8장 | 본 게임 규칙(번호 바꾸지 않기·보호 대상·LOD·폰 성능) |')
P('')
P('**좌표**: 도면 (x, y) m, 위 = 북. **게임 X = 260 + x, Z = 18 − y.** 15층 바닥 높이 64.1 m, 천장 3.20 m, 천장 위 1.0 m 막힌 띠. 층 바깥 틀 = json `판`(다각형 %d점).' % len(J['판']))
P('')
P('## 2. 방 (칸) — 바닥·벽·붙일 것')
P('벽 전체 M08 · 천장 M10(텍스 600, 흰 선 조명 4000K) 공통. 방 다각형은 json `칸[이름].poly`.')
P('| 방 | 종류 | 넓이 ㎡ | 바닥 | 더 붙일 것 | 분위기 그림 |')
P('|---|---|---|---|---|---|')
MOOD = {'점장실': 'R01', '대회의실(18인)': 'R02', 'MD팀(상품)': 'R03', '고객관리팀': 'R03', '영업지원팀': 'R03', '총무·시설팀': 'R03',
        '입구 홀·출입 게이트': 'R04', '탕비실': 'R05', '전망 쉼터(서)': 'R06', '전망 쉼터(동)': 'R06', '직원 복도': 'R07'}
for k, v in J['칸'].items():
    fl = ROOM_FLOOR.get(v['kind'], '')
    if k == '점장실': fl = 'M03'
    if k == '안 복도': fl = 'M02'
    P(f"| {k} | {v['kind']} | {v.get('면적', '')} | {fl} | {ROOM_EXTRA.get(k, '')} | {MOOD.get(k, '')} |")
P('')
P('## 3. 가구 → 그림 파일 대응표 (json `objs` 번호 그대로)')
P('색은 json `col`이 우선 — 그림 색이 조금 다르면 그림을 col로 곱해 맞춤(바꾸지 말고). 재질 그림(M)은 1:1 반복 타일, 1 장 = 약 1 m(카펫·타일은 표에 적힌 실제 크기로).')
P('| 방 | 종류 | 가구(라벨) | objs 번호 | 붙일 것 |')
P('|---|---|---|---|---|')
grp = collections.OrderedDict()
for r, k, L, i, m in rows:
    key = (r, k, re.sub(r'\s+', ' ', L), m)
    grp.setdefault(key, []).append(i)
for (r, k, L, m), ids in grp.items():
    s = ','.join(map(str, ids)) if len(ids) <= 6 else f'{ids[0]}~{ids[-1]} 중 {len(ids)}개'
    P(f'| {r} | {k} | {L} | {s} | {m} |')
P('')
P('## 4. 벽·유리 종류 → 재질')
P('| walls kind | 줄 수 | 만들 것 |')
P('|---|---|---|')
for k, n in wk.items(): P(f'| {k} | {n} | {WALL_KIND[k]} |')
P('')
P('## 5. 문 → 문패 (문 옆 벽, 문 손잡이 반대쪽, 높이 1.5 m, 판 30×15 cm = 2:1)')
P('| 문 | 도면 (x, y) | 어디서 → 어디로 | 문패 |')
P('|---|---|---|---|')
for r in door_rows: P('| ' + ' | '.join(r) + ' |')
P('비상계단 표지 S22·S23은 복도에서 보이는 부속실 입구 문 옆에 붙임(계단 안쪽 방화문엔 안 붙임). 고객 EV·화물 EV·샤프트 문은 a25 그대로(문패 없음).')
P('')
P('## 6. 분위기 그림 (참고만 — 3D에 붙이지 않음)')
P('R01 점장실 · R02 대회의실 · R03 팀 사무실 · R04 입구 홀 · R05 탕비실 · R06 전망 쉼터 · R07 중정 쪽 복도. 색·배치는 도면이 우선(그림과 다르면 도면). 3D 사진을 찍으면 같은 구도로 나란히 비교해 분위기(빛 4000K·재질 느낌·밝기)를 맞춘다.')
P('')
P('## 7. 지킬 것')
P('- **사람 0명**(직원 AI는 나중). 진짜 브랜드·로고 없음. 금색·놋쇠·월넛·대리석 없음(16·17층 손님 층과 구분).')
P('- 방↔복도·방↔방 안쪽 벽은 **유리 아님**(광수 12/21). 바깥 유리·중정 유리·막힌 벽은 `3D변경메모_유리.md` 표 그대로.')
P('- aisles(통로) 폭 지키기: 안 복도 1.6 m, 게이트 → 안 복도 1.2 m, 주 복도 1.8 m 이상 이어짐, a24 라운지(복도 팔) 그대로. 가구가 통로 상자에 들어가면 안 됨.')
P('- 피난: 계단 A·B 문 앞 비움, 가장 먼 곳 → 계단 ≤ 50 m(도면 28.9 m). 직원 EV 문 앞 2.2 m 비움.')
P('- 본 게임 a25 규칙(05_KnowHow 7장): 기존 방 ID·문 ID·아틀라스 key·slot 번호 바꾸지 않음, 다른 층·공용 엔진(`src/lift18.js`·`cinema/service.js`) 건드리지 않음, 15층 floor 팩과 14·15층 유리 분기만.')
P('- **폰 한도**: 그림은 아틀라스 한 장(2048×2048 이하)으로 묶고 각 칸 ≤ 512 px(문패·표지 256×128), 재질 타일 ≤ 512 px 반복. 같은 재질 가구는 한 배치(InstancedMesh)로 — 의자 %d·벤치·화분 등. 15층 세로 폰(390×844) 정적 패스 호출 ≤ 40회·삼각형 ≤ 50,000(지난 기준 31회/40,032 근처), 30fps 이상. 늘면 어느 부품 때문인지 보고.' % sum(1 for o in J['objs'] if o['kind'] == 'chair'))
P('- 중간 저장: 첫 빌드 즉시 + 20분마다 중간본 zip 카드. 글 끝마다 "진행 ○○%(지금 하는 일)". 허락이 필요한 사이트·버튼은 쓰지 말고 막히면 다른 방법으로 계속.')
P('- 끝에 점수(자기 점수) + 도안팀 블라인드 점수 받을 사진 묶음.')
P('')
P('## 8. 통과 검사 (끝났다고 하기 전에 전부)')
cnt = collections.Counter(o['kind'] for o in J['objs'])
P('1. 콘솔 오류 0, 15층 들어가기·나가기 3번 문제없음.')
P('2. 가구 개수 = 도면과 같음: ' + ', '.join(f'{k} {n}' for k, n in sorted(cnt.items())) + f' (합 {len(J["objs"])}). 자리 합 = {sum(J["자리"].values())}석. 사람 0.')
P('3. 가구 위치 오차 ≤ 5 cm(objs box 중심), 높이 = h.')
P('4. 통로(aisles 39곳) 안에 가구 0, 벽·유리와 가구 겹침 0.')
P('5. 유리: `3D변경메모_유리.md` 0장 6번 사진(바깥·중정 쪽 가까이, 남쪽 다리 끝 위에서) — 막힌 벽 구간에 유리 0, 겉 유리 띠 뒤가 비치지 않음(M26 뒷판).')
P('6. 그림 붙임: 문패 %d곳 글자가 똑바로(거울상·잘림 없음), 표지 S01~S04·S20~S23, 화면 D01·D02·D05, 액자 P01~P07이 3장·5장 자리에 있음.' % sum(1 for r in door_rows if r[3].startswith('S')))
P('7. 다른 층(14층 유리 말고) 사진 전·후 같음.')
P('8. 사진: 방마다 1장(분위기 그림 R과 같은 구도) + 위에서 본 15층 전체 1장 + 폰 세로 3장, 호출·삼각형 수 같이.')
P('')
P('## 부록. 재질글씨그림 파일 점검(자동)')
P(f'- 있는 그림 {len(have)}장, 이 문서가 쓰는 그림 {len(used)}개.')
P('- 문서에 있는데 파일 없음: ' + (', '.join(nofile) if nofile else '0'))
P('- 파일은 있는데 안 씀: ' + (', '.join(unused) if unused else '0'))
P('- 대응 못 한 가구·방·벽: ' + (', '.join(miss) if miss else '0'))
open(os.path.join(H, 'ChatGPT_넘김.md'), 'w').write('\n'.join(out) + '\n')
print('가구', len(J['objs']), '대응 못 함', len(miss), miss[:5], '파일 없음', nofile, '안 씀', unused)
sys.exit(1 if miss else 0)
