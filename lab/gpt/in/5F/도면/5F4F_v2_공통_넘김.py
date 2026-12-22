# 5·4층 ChatGPT_넘김.md 초안 + 제미나이 그림 필요목록 — 안.json·검사결과에서 자동으로 뽑음. 쓰는 법: python3 5F4F_v2_공통_넘김.py 5F|4F
import json, sys, math, collections, os
F = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)) + f'/../../{F}/'; D = json.load(open(H + f'도면/{F}_v2_안.json')); R = json.load(open(H + f'도면/{F}_v2_검사결과.json')); T = json.load(open(H + f'도면/{F}_v2_상품표.json')); V = R['값']; O = D['objs']; N5 = F == '5F'; P = f'lab/gpt/in/{F}/'
SK = {'exitsign', 'guide', 'queue', 'turn', 'space', 'wheel'}; made = [o for o in O if o['kind'] not in SK and o.get('src') != 'wc13']; kinds = collections.Counter(o['kind'] for o in made); SH = [n for n, r in D['칸'].items() if r['kind'] == 'shop']
L = [f"# {F[0]}층 {D['이름']} — ChatGPT 넘김 꾸러미 (초안: 도안팀 v2 검토 전이라 아직 보내지 않음)", f'> `lab/gpt/in/5F/도면/5F4F_v2_공통_넘김.py {F}`가 도면 v2 json에서 자동으로 뽑음. {R["한줄"]}.', '',
 '## 0. 무엇을 만드나', f'지금 게임 **a26 {F[0]}층의 매장·뒷방 가구를 도면 v2 그대로 바꾸고 가볍게 만든다.** 건물 껍데기·코어·화장실 기구·중정 유리·매장 간판은 그대로. **사람 0명. 다른 층 변화 0.**', '',
 '## 1. 읽을 파일(이 순서)', '| 파일 | 무엇 |', '|---|---|', f'| `{P}도면/{F}_v2_안.json` | 원본 도면. objs {len(O)}줄(만들 것 {len(made)}) · 문 {len(D["문"])} · 칸 {len(D["칸"])} · 코어 {len(D["코어"])} · 소방 |', f'| `{P}도면/{F}_v2_전체.png`, `{F}_v2_확대_*.png` 6장 | 도면 그림 |', f'| `{P}도면/{F}_v2_상품표.json`, `{F}_v2_종류표.md` | 진열대마다 놓을 상품 {len(T)}가지(이름·모양·색·개수) |', f'| `{P}도면/{F}_v2_재질표.md` | 재질(매장마다 다름) + 특별한 가구 |', '| `lab/gpt/in/상품진열/00_합의한방식.md`, `틀.md` | 상품 만드는 방식(이것이 우선) |', f'| `{P}재질글씨그림/필요목록.md` | 새 그림 목록 |', f'| `{P}00_최종결정.md` | 결정 원본 |', '',
 '**좌표**: 도면 (x, y) m, 위 = 북. 게임 X = 260 + x, Z = 18 − y. `poly` = 네 귀(휜 의자는 여러 점, 그대로 밀어 올림). 앞 = (sin a, −cos a).', '',
 '## 2. 고칠 수 있는 파일', f'새 파일 하나(`lab/gpt/a26/src/unit{F[0]}.js`), `packs/floor-{F}.js`, `src/layout20/floor-{F}.json`. **고치지 않음**: engine·commons·runtime·viewer·index·building·section12·wc13·다른 층. 10·9층에서 만든 "층마다 그리는 틀"이 있으면 거기에 이 층만 더함. 공용 파일을 고쳐야 하면 하지 말고 적어서 보고.', '',
 '## 3. 방', '| 칸 | 이름 | 넓이㎡ | 쓰임 | 바닥·벽·진열·천장 |', '|---|---|---:|---|---|']
mt = {}
for l in open(H + f'도면/{F}_v2_재질표.md'):
    q = [x.strip() for x in l.split('|')]
    if len(q) > 6 and q[1].startswith(F + '-'): mt.setdefault(q[1], []).append(f'{q[4]} {q[5]}' if q[5].startswith('#') else q[4])
L += [f"| {n} | {r['이름']} | {r['면적']:.0f} | {r['쓰임']} | {' / '.join(mt.get(n, [])[:4])} |" for n, r in D['칸'].items()]
L += ['', '참고 그림(`재질글씨그림/R01~R03`)은 느낌만. **그림에 보이는 바깥 창문은 만들지 않음** — 이 층 바깥벽은 창 없는 매끈한 베이지 돌.', '', '## 4. 문', '| 칸 | 종류 | 가운데 x, y | 폭 | 여는 쪽 |', '|---|---|---|---:|---|']
nk = {'open': '트인 입구', 'card': '카드 여닫이', 'fire': '방화문', 'wc': '화장실', 'ev': '승강기', 'shaft': '점검문'}
L += [f"| {d['own']} | {nk[d['typ']]} | {d['x']}, {d['y']} | {d['w']} | {d.get('slide') or (('매장 쪽' if d['own'][3:] not in ('17', '22', '28', '11', '81', '83') else '방 안쪽') if d['typ'] == 'card' else '-')} |" for d in D['문'] if d['typ'] in ('open', 'card', 'wc')]
G = collections.OrderedDict()
for o in made: G.setdefault((o['room'], o['label'], round(o['w'], 2), round(o['d'], 2), round(o['h'], 2)), []).append(o)
L += ['', '## 5. 가구 좌표(방마다, 가운데 x, y @ 앞 방향°)', '° = 앞면이 보는 쪽(동 0, 북 90). 다르면 json이 맞음.', '', '| 칸 | 가구 | 폭×깊이×높이 | 개수 | 자리 |', '|---|---|---|---:|---|']
L += [f"| {k[0]} | {k[1]} | {k[2]}×{k[3]}×{k[4]} | {len(v)} | " + ' · '.join(f"{o['x']:.2f}, {o['y']:.2f} @{round(math.degrees(o['a']) - 90) % 360}" for o in v) + ' |' for k, v in G.items()]
L += ['', '## 6. 상품', '- 진열대 번호(`진열번호`)마다 상품표의 상품만 놓음. **같은 상품을 다른 진열대에 또 쓰지 않음**, 색만 바꾸거나 좌우만 뒤집은 것도 안 됨.', '- 매장마다 그림 조각은 대표만(필요목록), 나머지는 모양이 다르게 입체로. 상품마다 `userData.goods = 진열번호-칸`을 남김(되풀이를 기계로 세려고).', '- 큰 면은 단색 금지: 천·가죽·나무·금속 재질을 하나 꼭 붙임. 품질 기준 = 17층.', '- 실제 상표 그림·글자 0(간판은 a26 것 그대로).', '',
 '## 7. 꼭 맞춰야 하는 곳', '- 바깥벽 안쪽 마감선 = 바닥판 끝에서 0.25 m. 그 안에 가구 0.', '- 중정 긴 의자는 json `poly`대로 휘게(네모로 펴지 않음). 앞 3 m 비움.', '- 계산대 한 벌: 벽 → 뒤 수납 0.3 → 직원 0.86 → 계산대 → 줄(바닥 표시만). 낮은 문은 안쪽으로 열림.', '- 에스컬 방화셔터 줄과 옆 방화문 = 9·8층과 같은 자리.', '- 천장 안내판 글 = json `label`(화살표는 판이 걸린 자리에서 본 방향). 화장실 표지 방마다 하나.', '- 북쪽 길 기둥 2개 옆 1.97 m는 구조 기둥 예외.']
L += (['- 골프 시타 칸: 천장 3.3 m까지 비움(덕트는 칸 밖), 물 뿌리개·감지기는 json `보호` 표시대로, 막 뒤는 속 찬 채움(`fill`의 poly), 뒤는 강화 유리 2.2 + 그물.', '- 신발 자리 5곳: 신발벽 사이 낮은 거울, 맞은편 의자(거울까지 1.4 m), 옆에 발 재는 기계.', '- GREENHALO 재고는 서쪽 직원 뒷방 잠금 랙 2칸(BRISTMORE 3칸과 자물쇠 따로).'] if N5 else ['- MOLLÉA 가림벽(ㄷ자, 2.1 m)은 불투명. 문·앞 유리·계산대에서 피팅룸 앞자리까지 안 보여야 함.', '- 유니클로·무신사 셀프계산대 2대는 나란히, 줄 하나.', '- 계단 S 뒤 7.8㎡는 속 찬 콘크리트. RIPPLO 두 칸은 안으로 잇지 않음(지금 그대로).'])
L += ['', '## 8. 지킬 것', '- 방·큰 벽·매장 이름·앞 유리 그대로. 도면과 안 맞으면 옮기지 말고 보고.', '- 폰 한도(세로 390×844): 실내 그리기 40회·삼각형 5만 아래. 시작 전에 지금 값을 먼저 재서 적음(이 층은 아직 안 잼).', '- 같은 모양은 묶어 그림. 큰 그림 한 층 2048 두 장까지.', '- 20분마다 중간본, 글 끝마다 "진행 ○○%(지금 하는 일)". 사용량 시작 → 끝도 적음.', '',
 '## 9. 통과 검사표', '| 검사 | 기준 |', '|---|---|', '| 콘솔 오류·바뀐 파일 | 0 · 2장의 3개뿐 |', '| 가구 개수 | ' + ', '.join(f'{k} {v}' for k, v in sorted(kinds.items())) + f' (합 {len(made)}) |', '| 가구 자리 | json과 5 cm 안, 겹침 0 |', f'| 상품 | {len(T)}가지, 되풀이 0(`tools/상품중복검사.py`) |', '| 소방 | ' + ' · '.join(f'{k} {v}' for k, v in (('스프링클러', len(D['소방']['S'])), ('감지기', len(D['소방']['D'])), ('비상조명', len(D['소방']['비상조명'])), ('시각경보기', len(D['소방']['시각경보기'])), ('소화전', V['개수']['fire']), ('소화기', V['개수']['ext']), ('피난구 유도등', V['개수']['exitsign']), ('통로 유도등', V['개수']['guide']))) + ' |', '| 앉는 자리 | ' + ' · '.join(f"{D['칸'].get(k, {}).get('이름', k)} {v}" for k, v in D['자리'].items()) + ' |', '| 사람·다른 층 변화 | 0 · 0 |', '| 사진 | 매장마다 1장 + 위에서 본 전체 + 폰 세로 3장, 17층과 나란히 |']
open(H + 'ChatGPT_넘김.md', 'w').write('\n'.join(L) + '\n')
# ---- 그림 필요목록 ----
by = collections.OrderedDict()
for t in T: by.setdefault(t['매장'], []).append(t)
W = []; tot = 0
for i, (m, v) in enumerate(by.items(), 1):
    big, seen = [], set()
    for want in ('마네킹', '걸이', '접어', '한 짝', '띄워'):      # 대표 4 = 서로 다른 품목, 놓는 법이 다른 것부터
        for t in v:
            b = t['그림지시'].split(',')[0]
            if want in t['놓는법'] and b not in seen: big.append(t); seen.add(b); break
    big = big[:4]
    for t in v:
        b = t['그림지시'].split(',')[0]
        if len(big) < 4 and b not in seen: big.append(t); seen.add(b)
    mid = []
    for t in v:
        b = t['그림지시'].split(',')[0]
        if b not in seen and len(mid) < 9: mid.append(t); seen.add(b)
    for t in v:
        if len(mid) < 9 and t not in mid and t not in big: mid.append(t)
    f = lambda q: f"{q['이름']}({q['그림지시']}; {q['색']}) [{q['무엇']}-{q['칸']}]"
    W += [f'### {m}', f'- **{F}/D{i:02d}** (2×2, 대표 4): ' + ' / '.join(map(f, big)), f'- **{F}/N{i:02d}** (3×3, 일반 9): ' + ' / '.join(map(f, mid))]; tot += 2
    if m == '올리브영':
        sm = [t for t in v if t not in big and t not in mid][:16]; W.append(f'- **{F}/S{i:02d}** (4×4, 작은 병·갑 16): ' + ' / '.join(map(f, sm))); tot += 1
X = [('X1', '검은 점 고무 바닥', '나이키 바닥'), ('X2', '세로 골 판(색을 곱해 씀)', '노스페이스·BRISTMORE·GREENHALO 벽'), ('X3', '매듭 없는 골프 그물(투명 그림)', 'FAIRLOFT 시타 칸'), ('X4', '기능성 겉옷 천(잔 격자)', '겉옷 큰 면')] if N5 else [('X1', '청바지 천', '리바이스·SELVORN 옷 큰 면'), ('X2', '레이스 망(투명 그림)', 'MOLLÉA 속옷'), ('X3', '흰 칠 벽돌', '리바이스 벽'), ('X4', '곰털 천', 'RIPPLO·무신사 겉옷')]
K = [f'# {F} 새 그림 필요목록 (제미나이, 아직 안 뽑음)', f'> `5F4F_v2_공통_넘김.py`가 상품표에서 자동으로 고름. 합 {tot + 5}장 = 상품 {tot} + 재질 4 + 안내판 1. 9층 시험 매장 결과가 나온 뒤에 뽑음(방식이 바뀔 수 있음).', '> 그림 조각으로 안 뽑는 상품은 입체로 만듦(`상품진열/00_합의한방식.md`). 옷·신발·가방은 16칸 그림 금지. 태스크 모드에 4~6장씩 한 번에 맡김. 나머지 재질은 14~17층 것을 다시 씀.', '', '## 늘 같은 글(영어 그대로, 뒤에 칸마다 상품을 영어로 옮겨 적음)', '```', 'A clean product sheet, 1024x1024, a strict N x N grid of separate items on one flat solid background color that differs from every item (light gray or soft green for white items). Each item is centered in its cell with a 10% margin, seen straight from the front at eye level, soft even light, no cast shadow on the background, no grid lines, no text, no letters, no logos, no people, no hands. Every item has a different shape and construction, not only a different color. Realistic fabric, leather, metal or paper texture with visible seams and edges.', '```', '', '## 재질·글씨', '| 번호 | 무엇 | 쓰는 곳 |', '|---|---|---|'] + [f'| {F}/{a} | {b} 1024, 이어 붙는 무늬 | {c} |' for a, b, c in X] + [f"| {F}/S99 | 층 안내판 2:1 — 글자 \"{F} / {D['이름']}\" | EV 홀 2곳 |", '', '## 상품(대괄호 = 진열번호-칸)'] + W
os.makedirs(H + '재질글씨그림', exist_ok=True); open(H + '재질글씨그림/필요목록.md', 'w').write('\n'.join(K) + '\n'); print(F, '넘김', len(L), '줄, 그림', tot + 5, '장')
