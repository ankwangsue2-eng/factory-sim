# v5i = v5h + 끝방 남쪽 유리 → 벽(광수 12/22 20:45) 두 안: 가 = 긴 탁자 그대로 + 벽 꾸밈 / 나 = 붙박이 긴 의자 + 작은 탁자
import json, copy, os
H = os.path.dirname(os.path.abspath(__file__)) + '/'
S0 = json.load(open(H + '16F_v5h_안.json'))
R = lambda v: round(v, 3)
def O(side, kind, box=None, label='', seat=0, face=None, **k):
    o = dict(side=side, room='전망 카페' if side == 'W' else '전망 바', kind=kind, shape='rect', box=[R(v) for v in box], label=label, seat=seat, face=face, win=True, plan='AB', frame=False)
    o.update(k); return o
def W(side, kind, a, b, label, frame=False): return dict(side=side, kind=kind, a=list(a), b=list(b), label=label, sv=None, frame=frame, slide=None)
def make(opt):
    D = copy.deepcopy(S0); ws = []
    for w in D['walls']:
        if w['label'] == '바깥 유리(남)': w.update(kind='wall', label='남쪽 막힌 벽(돌) — 말발굽 비스듬한 지붕 뒤')
        if w['label'] == '바깥 유리(끝)':
            x = w['a'][0]; ws.append(W(w['side'], 'wall', (x, 57.75), (x, 58.98), '끝면 아래쪽 막힌 벽', True)); w['a'] = [x, 58.98]
        ws.append(w)
    ws += [W('W', 'wall', (20.21, 57.75), (20.25, 57.9), '중정 쪽 모서리 막힌 벽'), W('W', 'wall', (20.25, 57.9), (20.67, 58.72), '중정 쪽 모서리 막힌 벽'), W('W', 'wall', (20.67, 58.72), (20.82, 58.90), '중정 쪽 모서리 막힌 벽'),
           W('E', 'wall', (59.79, 57.75), (59.49, 58.46), '중정 쪽 모서리 막힌 벽'), W('E', 'wall', (59.49, 58.46), (59.35, 58.65), '중정 쪽 모서리 막힌 벽')]
    D['walls'] = ws
    keep = []
    for o in D['objs']:
        south = o['side'] in 'EW' and o['room'] in ('전망 카페', '전망 바') and (
            (o['kind'] == 'table' and '낮은 전망' in o['label']) or (o['kind'] == 'chair' and o['box'][1] == 58.45))
        if south: continue
        if opt == '나':
            if o['side'] == 'W' and o['kind'] == 'ledge': continue
            if o['kind'] == 'stool' and o['c'][1] < 58.5: continue
            if o['side'] == 'E' and o['kind'] == 'ledge':
                p = o['pts']; o['pts'] = p[:6] + p[10:]          # 중정 유리 앞(둥근 부분)만 남김
                o['label'] = '창가 선반(중정 유리 앞만, 폭 35 cm)'
        elif o['kind'] == 'ledge':
            o['label'] = '긴 탁자(벽 쪽, 폭 35 cm 그대로)'
            if o['side'] == 'E': o['pts'] = [[74.15 if q[0] == 73.5 else q[0], q[1]] for q in o['pts']]
        keep.append(o)
    D['objs'] = keep; A = D['objs']
    # 낮은 전망석(74 cm, 의자 빼면 휠체어) = 진짜 유리가 있는 끝면 쪽으로 90도 돌림
    A.append(O('W', 'table', (4.05, 58.3, 4.65, 60.2), '낮은 전망 탁자 74 cm(휠체어) — 서쪽 끝 유리 앞'))
    for y in (58.65, 59.25, 59.85): A.append(O('W', 'chair', (4.7, y - .225, 5.15, y + .225), '', 1, 'W'))
    A.append(O('E', 'table', (75.35, 57.95, 75.95, 59.3), '낮은 전망 탁자 74 cm(휠체어) — 동쪽 끝 유리 앞'))
    for y in (58.35, 59.05): A.append(O('E', 'chair', (74.85, y - .225, 75.3, y + .225), '', 1, 'E'))
    if opt == '가':
        A.append(dict(O('E', 'stool', (0, 0, 0, 0), '', 1, 'S'), shape='circ', c=[73.408, 58.15], r=0.2, tuck=1, ang=-1.5708)); del A[-1]['box']
        A.append(dict(O('W', 'plant', (0, 0, 0, 0), '화분'), shape='circ', c=[4.32, 58.03], r=0.2)); del A[-1]['box']
        D['벽꾸밈'] = {'카페': '아래 1.05 m 오크 판 / 위 = 세로 나무 살 + 그림 액자 4점(새로 그린 것) / 탁자 위 작은 화분 5 / 천장 밑 간접등 3000K',
                     '바': '아래 1.05 m 훈연 오크 / 위 = 녹청 벽 + 놋쇠 세로 살 + 그림 액자 4점 / 탁자 위 작은 화분 4 / 간접등 2200K'}
    else:
        n, p, x0 = 10, 1.38, 5.7
        A.append(O('W', 'sofa', (x0, 57.8, x0 + n * p, 58.3), '붙박이 긴 의자(벽, 깊이 50 cm)', 20, 'N'))
        for i in range(n): c = x0 + p * (i + .5); A.append(O('W', 'table', (c - .4, 58.35, c + .4, 58.9), '작은 탁자 80×55 (2인 나란히)'))
        n, p, x0 = 10, 1.3, 60.3
        A.append(O('E', 'sofa', (x0, 57.8, x0 + n * p, 58.25), '붙박이 긴 의자(벽, 깊이 45 cm)', 20, 'N'))
        for i in range(n): c = x0 + p * (i + .5); A.append(O('E', 'table', (c - .4, 58.25, c + .4, 58.65), '작은 탁자 80×40 (2인 나란히)'))
        D['벽꾸밈'] = {'카페': '긴 의자 등받이 0.95 m(세이지 초록 천) / 위 = 오크 세로 살 + 그림 액자 4점(새로 그린 것) / 벽 화분 / 천장 밑 간접등 3000K',
                     '바': '긴 의자 등받이 0.95 m(버건디) / 위 = 녹청 벽 + 놋쇠 살 + 그림 액자 4점 / 벽등·간접등 2200K'}
    T = 58.9 if opt == '나' else 58.65
    al = []
    for a in D['aisles']:
        if a['side'] == 'E' and a['name'].startswith('낮은 전망석'): a['box'] = [73.0, 58.65, 74.4, 60.15]; a['minw'] = 1.4
        if a['side'] == 'W' and a['name'].startswith('창가 스툴 뒤'):
            m = {(19.6, 58.65): (19.6, T), (6.45, 58.65): (5.65, T), (6.45, 59.85): (5.65, T + 1.2), (19.6, 59.85): (19.6, T + 1.2), (20.25, 59.85): (20.25, T + 1.2)}
            a['poly'] = [list(m.get(tuple(q), q)) for q in a['poly']]; a['box'][0] = 5.65
        if a['name'].startswith('창가 스툴 뒤'): a['name'] = ('벽 쪽 긴 탁자' if opt == '가' else '긴 의자·작은 탁자') + ' 앞 손님 통로 1.2 m'
        al.append(a)
    al.append(dict(side='E', name='직원 문으로 가는 길(낮은 전망석 옆) 0.9 m', box=[74.4, 59.3, 75.3, 60.2], minw=0.9, plan='AB'))
    if opt == '나': al.append(dict(side='E', name='긴 의자 끝 휠체어 옆자리(비움)', box=[73.35, 57.8, 74.35, 59.0], minw=0.9, plan='AB'))
    D['aisles'] = al
    s = D['합계']; cnt = lambda r, k=None: sum(o['seat'] for o in A if o['room'] == r and (k is None or o['kind'] == k))
    s['카페'] = cnt('전망 카페'); s['바'] = cnt('전망 바')
    s['카페_창가스툴'] = sum(1 for o in A if o['room'] == '전망 카페' and o['kind'] == 'stool'); s['바_창가스툴'] = cnt('전망 바', 'stool') - 11 
    s['카페_붙박이긴의자'] = s['바_붙박이긴의자'] = 20 if opt == '나' else 0
    s['카페_낮은전망석'] = 3; s['바_낮은전망석'] = 2
    D['설명'] = f'16층 도면 v5i {opt} 안 — 광수 고르기 전 후보 (v5h + 카페·바 남쪽 유리 → 막힌 벽, 광수 12/22 20:45) / ' + D['설명']
    json.dump(D, open(H + f'16F_v5i_{opt}.json', 'w'), ensure_ascii=False, indent=1); print(opt, s)
for q in '가나': make(q)
