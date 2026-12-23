# 식당·푸드홀 실물 표 만들기 + 검사 (Duet 12-23)
# 쓰는 법: python3 만들기.py <7층 floor-7F.json> <지하1층 layout.json>
import json, re, sys, math, collections
from shapely.geometry import Polygon
sys.path.insert(0, __file__.rsplit('/',1)[0])
from 자료_7층 import F7
from 자료_지하1층 import B1, P, 공용
f7, b1 = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
err, note = [], []
def wd(s):
    s = s.split('+')[0]
    if s.strip().startswith('Ø'):
        n = [float(x) for x in re.findall(r'[\d.]+', s)]; return n[0], n[0]
    n = [float(x) for x in re.findall(r'[\d.]+', s)]
    return (n[0], n[1]) if len(n) >= 2 else (n[0], n[0])

# 7층 주방 넓이: 띠 폭 w = 2A/둘레, 길이 l = 둘레/2 - w
kit = {}
for z in f7['zones']:
    if z[0] == 'kitchen':
        P_ = Polygon(z[2][0] if isinstance(z[2][0][0], list) else z[2])
        w = 2*P_.area/P_.length; kit[z[1]] = dict(넓이=round(P_.area,1), 폭=round(w*100), 길이=round((P_.length/2-w)*100))
for s in F7:
    ks = [k for k in kit if k in s['주방']]
    s['주방_재기'] = [dict(이름=k, **kit[k]) for k in ks]
    if not s['기구']: continue
    if not ks: err.append(f"{s['가게']}: 도면 주방 못 찾음"); continue
    L = sum(kit[k]['길이'] for k in ks); W = max(kit[k]['폭'] for k in ks)
    two = W >= 240
    line = collections.defaultdict(list)
    for n, sz, at in s['기구']: line[at].append((n, *wd(sz)))
    if '주문대' in line:
        tw = sum(x[1] for x in line['주문대']); dp = max(x[2] for x in line['주문대'])
        if tw > 240 or dp > 70: err.append(f"{s['가게']}: 주문대 위 {tw:.0f}×{dp:.0f} > 240×70")
    kl = line['뒷줄'] + line['앞줄']
    if two:
        for nm in ('뒷줄','앞줄'):
            tw = sum(x[1] for x in line[nm])
            if tw > L: err.append(f"{s['가게']}: {nm} 가로 {tw:.0f} > 주방 길이 {L}")
        db = max([x[2] for x in line['뒷줄']] or [0]); df = max([x[2] for x in line['앞줄']] or [0])
        if db + df + 90 > W*len(ks): err.append(f"{s['가게']}: 깊이 {db:.0f}+{df:.0f}+통로90 > 주방 폭 {W}")
    else:
        tw = sum(x[1] for x in kl); dp = max([x[2] for x in kl] or [0])
        if tw > L or dp + 90 > W: err.append(f"{s['가게']}: 한 줄 {tw:.0f}×{dp:.0f} > 주방 {L}×{W-90}")
    s['자리_합'] = {k: round(sum(x[1] for x in v)) for k, v in line.items()}
    s['주방_줄'] = '두 줄' if two else '한 줄'

# 지하1층 자리(도면 food1911)
slots = collections.defaultdict(list)
for f in b1['fixtures']:
    if f[1] == 'food1911': slots[f[0]].append((f[2], round(f[5]*100), round(f[6]*100)))
BASE = {'sink','washer','cold','freezer','prep','dry','gate','service','handwash','shopPOS','cups','deli','weigh','trays','bread','rack','cake','wrap','gelato','cookie'}
for s in B1:
    rooms = re.findall(r'\d\d', s['id']); rid = ['B1-'+r for r in rooms]
    named = {}
    for r in rid:
        cnt = collections.Counter(k for k,_,_ in slots[r]); seen = collections.Counter()
        for k, a, b in slots[r]:
            seen[k] += 1; nm = k + (str(seen[k]) if cnt[k] > 1 else '')
            named[nm] = (a, b, r)
    used = set()
    for n, sz, at in s['기구']:
        if at not in named: err.append(f"{s['가게']}: 자리 {at} 도면에 없음"); continue
        if at in used: err.append(f"{s['가게']}: 자리 {at} 두 번 씀")
        used.add(at); a, b, _ = named[at]; x, y = wd(sz)
        if not ((x <= a and y <= b) or (x <= b and y <= a)): err.append(f"{s['가게']}: {n} {x:.0f}×{y:.0f} > 자리 {at} {a}×{b}")
    s['자리_도면'] = {k: f"{v[0]}×{v[1]}" for k, v in named.items()}
    s['기본설비'] = sorted({re.sub(r'\d$','',k) for k in named if k not in used and re.sub(r'\d$','',k) in BASE})
    s['빈자리'] = sorted(k for k in named if k not in used and re.sub(r'\d$','',k) not in BASE)
for s in P:
    for nm, cap in (('조리대',(260,65)),('앞 쇼케이스',(260,50))):
        it = [wd(sz) for n, sz, at in s['기구'] if at == nm]
        if it and (sum(x for x,_ in it) > cap[0] or max(y for _,y in it) > cap[1]):
            err.append(f"{s['가게']}: {nm} {sum(x for x,_ in it):.0f}×{max(y for _,y in it):.0f} > {cap[0]}×{cap[1]}")

# 돌려막기 검사: 이름이 같거나, (모양·재질·크기)가 같은 식기/기구/통/포장이 두 가게에 나오면 실패
ALL = F7 + B1 + P + [dict(공용, id='공용', 음식=[], 기구=[], 통=[], 포장=[])]
seen_n, seen_s = {}, {}
for s in ALL:
    for cat in ('식기','기구','통','포장'):
        for it in s[cat]:
            k = re.sub(r'\s|\(.*?\)', '', it[0])
            if k in seen_n and seen_n[k] != s['가게']: err.append(f"돌려막기(이름): {it[0]} — {seen_n[k]} / {s['가게']}")
            seen_n.setdefault(k, s['가게'])
            if cat == '식기':
                k2 = (it[1], it[2], it[3])
                if k2 in seen_s and seen_s[k2] != s['가게']: err.append(f"돌려막기(모양): {it[0]} — {seen_s[k2]} / {s['가게']}")
                seen_s.setdefault(k2, s['가게'])
n_items = sum(len(s[c]) for s in ALL for c in ('식기','기구','통','포장'))

# md
o = ['# 식당·푸드홀 실물 표 (7층 식당가 + 지하 1층 푸드홀·델리·빵집·먹거리 팝업)', '',
 f'- 만든 때 2026-12-23 Duet · 가게 {len(ALL)-1}곳 + 푸드홀 공용 · 물건 {n_items}개 · 검사 실패 {len(err)}개',
 '- 근거: `docs/dept/브랜드정체성/_요약_식품식당.md`(가게별 전용 그릇), 7층 `lab/gpt/a26/src/layout20/floor-7F.json`(work-lower-v2-1222, 주방 칸·주문대), 지하 1층 `lab/gpt/a26/B1/r1910/layout.json`(주방 자리 food1911), `먹거리_자리표.md`(팝업 16칸).',
 '- 크기는 모두 cm. 실제 업소용 기구의 흔한 크기를 기준으로 잡은 값(실제 매장 사진으로 잰 것 아님).',
 '- 가게 이름·브랜드는 문서에 있는 것만 씀(새로 지은 상표 0).', '',
 '## 읽는 법', '',
 '- **손님 상**: 손님 식탁(팝업은 손에 들고 먹는 것)에 나가는 그릇. 모양·재질·크기.',
 '- **조리 기구**: 가로×깊이×높이, 놓는 자리. 7층은 도면 주방 칸의 `뒷줄`(벽 쪽)·`앞줄`(내주는 창 쪽)과 `주문대`(240×70). 지하 1층은 도면에 이미 있는 주방 자리 이름(예 `broth1`) — 그 자리 크기 안에 들어가는지 기계로 셈.',
 '- **기본 설비**: 개수대·식기세척기·냉장고 같은 것은 도면 자리 그대로 둠(가게마다 크기만 다르고 모양은 같은 업소용이 맞음). 돌려막기 검사에서 뺌.',
 '- 돌려막기 검사: 식기·조리 기구·재료 통·포장 이름이 두 가게에 나오면 실패, 식기는 모양+재질+크기가 같아도 실패.', '']
o += ['## 검사', '', '| 검사 | 결과 |', '|---|---|',
      f'| 7층 주방 칸 안에 들어감(줄 길이·깊이+통로 90) | {"통과" if not [e for e in err if e.split(":")[0] in {s["가게"] for s in F7}] else "실패"} |',
      f'| 지하 1층 도면 자리 안에 들어감 | {"통과" if not [e for e in err if "자리" in e] else "실패"} |',
      f'| 팝업 조리대 260×65·앞 쇼케이스 260×50 안 | {"통과" if not [e for e in err if "조리대" in e or "쇼케이스" in e] else "실패"} |',
      f'| 가게끼리 돌려막기 | {len([e for e in err if "돌려막기" in e])}건 |', '']
if err: o += ['실패 내용:', ''] + ['- ' + e for e in err] + ['']
def table(s):
    o.append(f"### {s['id']} {s['가게']}")
    o.append('')
    if s.get('주방_재기'): o.append('- 도면 주방: ' + ', '.join(f"{k['이름']} {k['넓이']}㎡(띠 폭 약 {k['폭']}·길이 약 {k['길이']})" for k in s['주방_재기']) + (f" → {s['주방_줄']}" if s.get('주방_줄') else ''))
    elif '주방' in s: o.append(f"- 도면 주방: {s['주방']}")
    if s.get('음식'): o.append('- 대표 음식: ' + ' · '.join(s['음식']))
    o.append('')
    o.append('| 갈래 | 이름 | 모양 / 크기 | 재질 / 놓는 자리 |'); o.append('|---|---|---|---|')
    for it in s['식기']: o.append(f"| 손님 상 | {it[0]} | {it[1]} · {it[3]} | {it[2]} |")
    for it in s['기구']:
        at = it[2] + (f" ({s['자리_도면'][it[2]]})" if s.get('자리_도면', {}).get(it[2]) else '')
        o.append(f"| 조리 기구 | {it[0]} | {it[1]} | {at} |")
    for it in s['통']: o.append(f"| 재료·양념 통 | {it[0]} | {it[2]} | {it[1]} |")
    for it in s['포장']: o.append(f"| 포장 | {it[0]} | {it[2]} | {it[1]} |")
    if s.get('기본설비'): o.append(f"| 기본 설비 | 도면 자리 그대로: {', '.join(s['기본설비'])} | | |")
    if s.get('빈자리'): o.append(f"| 남은 자리 | {', '.join(s['빈자리'])} (조리 기구 안 넣음) | | |")
    o.append('')
o += ['## 7층 식당가', '']
for s in F7: table(s)
o += ['## 지하 1층 푸드홀·델리·빵집', '']
o.append('### 한상마루 푸드홀 공용 (7개 주방이 함께 씀)'); o.append('')
o.append('| 갈래 | 이름 | 모양 / 크기 | 재질 |'); o.append('|---|---|---|---|')
for it in 공용['식기']: o.append(f"| 손님 상 | {it[0]} | {it[1]} · {it[3]} | {it[2]} |")
o.append('')
for s in B1: table(s)
o += ['## 지하 1층 먹거리 팝업 16칸 (매대 1칸 285×220)', '']
for s in P: table(s)
o += ['## 부장이 알아 둘 것', '',
 '- 7층 방 번호가 브랜드 문서와 도면이 다름(도면 기준으로 씀: 하늘결 냉면 7F-29, 한소반 솥밥 7F-32 등).',
 '- 7층 하늘 정원 테라스(아치 데크)는 도면에 주방·주문대가 없음 → 조리 기구 0, 깨지지 않는 야외 쟁반만. 숲창 카페 음료를 들고 나오는 자리로 적음.',
 '- 보드레 과자점·CRÉMOLLE는 도면 매장 안에 오븐 자리가 없음(보충 창고 B1-49·B1-50만) → 굽는 기구는 안 넣고 진열·포장만 적음. 매장에서 굽게 하려면 도면 자리가 먼저 필요.',
 '- 트라토리아 루첼로 돔 화덕: 브랜드 문서는 "매장 가운데 흰 돔 화덕"이지만 도면 주방(식당 7) 띠 폭이 약 2.1 m라 바깥 120×120 작은 화덕으로 줄여 주방 뒷줄에 둠. 매장 가운데에 두려면 도면 좌석 자리를 바꿔야 함.',
 '- 면가락 칼국수 반죽대: 브랜드 문서 1.8 m, 도면 자리 dough 150×75 → 1.5 m로 줄임.',
 '- 사테라 쌀국수 주방은 15.1㎡로 가장 좁아 기구 5개만 넣음.',
 '- 메뉴판·포장 로고 그림은 이 표에 없음(제미나이 몫, 브랜드 문서 `그림_필요`).', '']
open('식당실물.md','w',encoding='utf-8').write('\n'.join(o))
json.dump(dict(만든때='2026-12-23 Duet', 검사_실패=err, 공용=공용, 칠층=F7, 지하1층=B1, 팝업=P), open('식당실물.json','w',encoding='utf-8'), ensure_ascii=False, indent=1)
print('가게', len(ALL)-1, '물건', n_items, '실패', len(err)); [print(' ', e) for e in err]
