#!/usr/bin/env python3
"""백화점 그림(제미나이) 목록 매크로 — 클로드가 까먹지 않게.

쓰는 법:
  python3 tools/dept_images.py            # 목록 다시 만들기 + 남은 개수
  python3 tools/dept_images.py next       # 다음에 뽑을 그림 1개의 프롬프트
  python3 tools/dept_images.py next 층=7F # 그 층에서 다음 것
  python3 tools/dept_images.py check      # 규칙 검사(빠진 그림·규칙 줄 빠진 프롬프트)

규칙(광수 12/14 10:44~10:45, RULES.md 5장):
  1. 상품(가방·옷·병·가전·장난감 등)이 나오면 상품 위에 그 브랜드 로고(이름+도형)가 보이게.
  2. 음식 사진이면 위쪽 띠에 음식점 이름·로고를 넣어 홍보판처럼.
  3. 모든 그림: 브랜드표(docs/dept/브랜드/매장_브랜드표.json)의 이름 철자·도형·색 그대로. 실제 브랜드 없음.
  5. (광수 12/14 14:46) 캠페인 포스터 모델은 브랜드마다 다른 대표 모델(모델표.json, 한 번 정하면 계속 같은 모델). 예전 실루엣 포스터(_캠페인포스터.jpg)는 _캠페인포스터_모델.jpg로 다시 뽑음.
  4. 그림 파일은 docs/dept/브랜드/그림/<층>/<브랜드>_<종류>.jpg 로 저장 → 있으면 '완료'.
"""
import json, os, re, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BT = os.path.join(R, 'docs/dept/브랜드/매장_브랜드표.json')
OUT = os.path.join(R, 'docs/dept/브랜드/그림')
LIST_J = os.path.join(R, 'docs/dept/브랜드/그림목록.json')
LIST_M = os.path.join(R, 'docs/dept/브랜드/그림목록.md')

FOOD = re.compile(r'식당|푸드|카페|베이커리|빵|반점|디저트|떡|분식|라멘|초밥|스시|국수|치킨|버거|피자|커피(?!머신)|찻집|티룸|브런치|정육|수산|청과|반찬|델리|와인|주류|식품|과일|한우|쌈밥|냉면|라면|돈가스|덮밥')
PRODUCT = re.compile(r'화장품|향수|주얼리|시계|가전|완구|장난감|리빙|침구|주방|그루밍|안경|문구|서점|책|전자|오디오|가구|조명|식기')
STAFF = re.compile(r'직원')

ORDER = ['B1', '1F', '2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', '10F', '11F', '12F', '13F', '14F', '15F', '16F', '17F', 'RF']

LOGO_RULE = '로고는 반드시 브랜드 이름(철자 정확히) + 도형'
PRODUCT_RULE = '상품 위에 브랜드 로고(이름·도형)가 각인·금속판·인쇄로 또렷이 보이게'
FOOD_RULE = '사진 위쪽 띠에 음식점 이름과 로고를 넣어 홍보판처럼'
COMMON = '다른 글자·실제 브랜드 없음. 철자 정확히.'
MODEL_RULE = '브랜드마다 대표 모델이 다름 — 모델표(docs/dept/브랜드/모델표.json)의 그 브랜드 모델로만, 다른 브랜드와 같은 얼굴·머리 금지(광수 12/14 14:46)'
MT = os.path.join(R, 'docs/dept/브랜드/모델표.json')
_AGE = ['20대 초반', '20대 후반', '30대 초반', '30대 후반', '40대', '50대']
_LOOK = ['동아시아계', '유럽계', '남아시아계', '아프리카계', '라틴계', '중동계']
_HAIR_F = ['허리까지 오는 검은 생머리', '턱선 단발 보브', '굵은 웨이브 갈색 긴 머리', '낮게 묶은 올림머리', '짧은 은발 픽시컷', '붉은빛 도는 어깨 단발', '풍성한 곱슬 머리', '금발 슬릭 포니테일', '앞머리 있는 중단발']
_HAIR_M = ['짧게 친 검은 머리', '뒤로 넘긴 금발', '짧은 은발과 수염', '어깨까지 오는 웨이브 머리', '짧은 곱슬 머리', '깔끔한 투블록', '삭발에 가까운 짧은 머리', '갈색 가르마 머리']


def model_of(b, used):
    t = b.get('종류', '') + ' ' + b.get('지금이름', '')
    if re.search(r'남성|맨즈|그루밍', t): sex = '남자'
    elif re.search(r'여성|이브닝|네일', t): sex = '여자'
    else: sex = None
    h = sum(ord(c) * (i + 1) for i, c in enumerate(b['브랜드']))
    for k in range(400):
        x = h + k * 7919
        sx = sex or ('여자' if x % 2 else '남자')
        hair = (_HAIR_F if sx == '여자' else _HAIR_M)[x // 3 % (9 if sx == '여자' else 8)]
        m = dict(성별=sx, 나이=_AGE[x // 5 % 6], 생김=_LOOK[x // 11 % 6], 머리=hair)
        key = (m['성별'], m['생김'], m['머리'])
        if key not in used:
            used.add(key); return m
    return m


def models():
    bt = json.load(open(BT))['brands']
    mt = json.load(open(MT)) if os.path.exists(MT) else {}
    used = {(v['성별'], v['생김'], v['머리']) for v in mt.values()}
    ch = False
    for b in bt:
        if kind_of(b) == '캠페인포스터' and b['브랜드'] not in mt:
            mt[b['브랜드']] = model_of(b, used); ch = True
    if ch:
        json.dump(mt, open(MT, 'w'), ensure_ascii=False, indent=1)
    return mt


def safe(s):
    return re.sub(r'[^0-9A-Za-z가-힣ÀÈÉÊÎÔÛàèéêîôûç _.-]', '', s).strip().replace(' ', '_')


def kind_of(b):
    t = b.get('종류', '')
    if STAFF.search(t) or STAFF.search(b.get('비고', '')):
        return None
    if FOOD.search(t):
        return '음식사진'
    if PRODUCT.search(t):
        return '제품사진'
    return '캠페인포스터'


def logo_desc(b):
    return (f'"{b["브랜드"]}" (한글 읽기 {b.get("한글", "")}), 글씨체 {b.get("글꼴", "")}, '
            f'로고 도형 "{b.get("도형", "")}", 색 {b.get("색1", "")}·{b.get("색2", "")}')


def prompts(b):
    k = kind_of(b)
    L = logo_desc(b)
    items = [('로고', '1:1', f'백화점 매장 간판용 로고 원본 이미지. 평평한 그래픽(사진 아님), 밝은 단색 바탕, 가운데 정렬. {L}. {LOGO_RULE}. {COMMON}', [LOGO_RULE])]
    if k is None:
        return items[:0]  # 직원용: 그림 없음(실명판은 코드 글씨)
    if k == '음식사진':
        items.append((k, '4:3', f'백화점 {b["층"]} "{b["브랜드"]}" ({b.get("종류", "")}) 대표 메뉴 홍보 사진. 먹음직스러운 대표 음식 한 상을 위에서 45도로, 따뜻한 조명, 메뉴판·매장 홍보판 느낌. {FOOD_RULE}: {L}. {COMMON}', [FOOD_RULE, LOGO_RULE]))
    elif k == '제품사진':
        items.append((k, '3:4', f'백화점 {b["층"]} "{b["브랜드"]}" ({b.get("종류", "")}) 대표 제품 광고 사진. 고급 스튜디오 제품 사진. {PRODUCT_RULE}: {L}. 위쪽이나 아래쪽에 브랜드 로고도 크게. {COMMON}', [PRODUCT_RULE, LOGO_RULE]))
    else:
        m = models().get(b['브랜드'], {})
        md = f"이 브랜드 대표 모델 1명(가상의 인물, 실존 인물 닮지 않게): {m.get('나이','')} {m.get('생김','')} {m.get('성별','')}, {m.get('머리','')}"
        items.append(('캠페인포스터_모델', '2:3', f'백화점 {b["층"]} "{b["브랜드"]}" ({b.get("종류", "")}) 시즌 캠페인 포스터. {md}. 얼굴이 또렷이 보이고, 이 브랜드 분위기에 맞는 옷차림으로 대표 상품을 입거나 듦, 고급 잡지 광고 사진. {PRODUCT_RULE}(가방 금속 로고판, 옷 라벨 등): {L}. 위쪽에 브랜드 로고 크게, 아래 작게 "FW26 · AN\'S 백화점 {b["층"]}". {COMMON}', [PRODUCT_RULE, LOGO_RULE, MODEL_RULE]))
    return items


EXTRA = [  # 브랜드표 밖 그림(광고판 등). 상품 로고 규칙 같이 적용
    dict(층='B2', 브랜드='VALDREN', 종류='광고판1', 파일='docs/dept/브랜드/지하2층_광고/광고판1_VALDREN.jpg', 비율='2:5',
         프롬프트='지하2층 세로 광고판 VALDREN — 코냑 토트백에 금색 마름모 V 로고판 꼭', 규칙=[PRODUCT_RULE]),
    dict(층='B2', 브랜드='ONYVÈRE', 종류='광고판2', 파일='docs/dept/브랜드/지하2층_광고/광고판2_ONYVERE.jpg', 비율='2:5',
         프롬프트='지하2층 세로 광고판 ONYVÈRE — 향수병 앞면에 ONYVÈRE 글자·육각 보석 로고 꼭, 뚜껑 금빛 육각', 규칙=[PRODUCT_RULE]),
    dict(층='B2', 브랜드='(팝업) 베이커리·커피', 종류='음식사진', 파일='docs/dept/브랜드/지하2층_광고/팝업1_베이커리.jpg', 비율='4:3',
         프롬프트='지하2층 팝업 베이커리·커피 벽 그림 — 빵·커피 사진 위쪽 띠에 팝업 매장 이름·로고', 규칙=[FOOD_RULE]),
    dict(층='B2', 브랜드='(팝업) 화장품', 종류='제품사진', 파일='docs/dept/브랜드/지하2층_광고/팝업2_화장품.jpg', 비율='3:4',
         프롬프트='지하2층 팝업 화장품 벽 그림 — 제품 위에 브랜드 로고', 규칙=[PRODUCT_RULE]),
]


def build():
    bt = json.load(open(BT))['brands']
    rows = []
    for e in EXTRA:
        rows.append(dict(e))
    for b in bt:
        for kind, ratio, pr, rule in prompts(b):
            f = f'docs/dept/브랜드/그림/{b["층"]}/{safe(b["브랜드"])}_{kind}.jpg'
            rows.append(dict(층=b['층'], 브랜드=b['브랜드'], 종류=kind, 파일=f, 비율=ratio, 프롬프트=pr, 규칙=rule))
    for r in rows:
        r['완료'] = os.path.exists(os.path.join(R, r['파일']))
    rows.sort(key=lambda r: (ORDER.index(r['층']) if r['층'] in ORDER else -1, r['브랜드'], r['종류']))
    json.dump(rows, open(LIST_J, 'w'), ensure_ascii=False, indent=1)
    done = sum(r['완료'] for r in rows)
    with open(LIST_M, 'w') as m:
        m.write(f'# 백화점 그림 목록 (제미나이) — {done}/{len(rows)} 완료\n\n만드는 법: `python3 tools/dept_images.py next` → 제미나이에 그대로 → 저장 → 다시 실행.\n\n')
        m.write('| 층 | 브랜드 | 종류 | 비율 | 완료 | 지킬 규칙 |\n|---|---|---|---|---|---|\n')
        for r in rows:
            m.write(f"| {r['층']} | {r['브랜드']} | {r['종류']} | {r['비율']} | {'✅' if r['완료'] else '—'} | {' / '.join(r['규칙'])} |\n")
    return rows


def main():
    rows = build()
    a = sys.argv[1:]
    flt = dict(x.split('=', 1) for x in a if '=' in x)
    rows_f = [r for r in rows if all(r.get(k) == v for k, v in flt.items())]
    if a and a[0] == 'next':
        todo = [r for r in rows_f if not r['완료']]
        if not todo:
            print('남은 그림 없음'); return
        r = todo[0]
        print(f"[{r['층']} {r['브랜드']} {r['종류']}] 저장: {r['파일']}\n비율 {r['비율']}\n{r['프롬프트']}")
        return
    if a and a[0] == 'check':
        bad = [r for r in rows if r['종류'] != '로고' and not any(x in r['프롬프트'] for x in ('로고',))]
        print('로고 규칙 빠진 프롬프트:', len(bad))
        print('남은 그림:', sum(not r['완료'] for r in rows))
        sys.exit(1 if bad else 0)
    done = sum(r['완료'] for r in rows)
    print(f'그림 {done}/{len(rows)} 완료 — 목록 {os.path.relpath(LIST_M, R)}')


if __name__ == '__main__':
    main()
