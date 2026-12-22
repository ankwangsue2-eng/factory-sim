# 1층 v1.1 = v1 + 광수 결정(12/22 21:00) "영화관 비상문 나": 평소 닫힌 비상 전용 문 3개. v1 파일은 건드리지 않음(1F_v1_안.py를 불러 그 뒤만 다시 함)
import os, sys, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from 아래층_공통_틀 import *
v1 = importlib.import_module('1F_v1_안'); P = v1.P; HERE = v1.HERE; IN, OUT = 2.0, 1.5      # 문 안쪽·바깥쪽에 비워 두는 깊이
P.name = P.name.replace('v1', 'v1.1'); DOOR = ((20.11, 24.7, -1, '서쪽 남(1관 나가는 문 바로 앞)', '영화관 서쪽 나가는 길', '서쪽 손님 길'), (20.11, 50.6, -1, '서쪽 북(2관 나가는 문 바로 앞)', '영화관 서쪽 나가는 길', '서쪽 손님 길'), (59.93, 47.0, 1, '동쪽(2관 앞 홀)', '2관 앞 홀', '동쪽 손님 길'))
for x, y, s, l, a, b in DOOR:
    P.door(x, y, v1.V, 2., 'fire', f'영화관 비상 전용 문 2.0 — {l}', (s, 0), exit=True, new=1, frm=a, to=b, 비상전용=True, 여는법='평소 닫힘, 안에서 손잡이를 밀면 열림(경보 울림), 바깥에서는 안 열림')
    for n, d, k in (('안쪽', IN, -s), ('바깥', OUT, s)): x0, x1 = sorted((x + k * .13, x + k * d)); P.keep(f'비상문 {n} 앞 {d} m — {l}', (x0, y - 1, x1, y + 1), d - .15)
    for e in (-1, 1): x0, x1 = sorted((x - s * .12, x - s * .2)); P.put(a, '밀고 나가는 손잡이(문짝마다, 바닥에서 1.0)', 'panic', [(x0, y + e * .5 - .4), (x1, y + e * .5 - .4), (x1, y + e * .5 + .4), (x0, y + e * .5 + .4)], (-s, 0), '#C62828', .12, wall=True, mark=True, new=1, 높이=1.0)
    x0, x1 = sorted((x + s * .12, x + s * .16)); P.put(b, '비상문 표지 "비상문 · 앞에 물건을 두지 마세요"(문 위 바깥)', 'sign', [(x0, y - .5), (x1, y - .5), (x1, y + .5), (x0, y + .5)], (s, 0), '#1E9E55', .3, wall=True, mark=True, new=1, 높이=2.2)
if __name__ == '__main__':
    B = v1.PLATE.bounds; G = Grid((B[0], B[1] - 2, B[2], B[3]))
    P.fire(G, must=v1.SHOPS + [n for n, r in P.R.items() if r['kind'] in ('staff', 'store', 'show', 'kitchen', 'lobby')], notroom=[n for n in P.all() if P.all()[n]['kind'] in ('wc', 'wcf')], fixed=v1.fx, wlk=.35); P.alarms(); P.signs()
    for o in P.O:      # 비상문 유도등은 문 위 안쪽 면에
        for x, y, s, l, a, b in DOOR:
            if o['kind'] == 'exitsign' and abs(o['box'][0] - x) < .1 and abs((o['box'][1] + o['box'][3]) / 2 - y) < .1: x0, x1 = sorted((x - s * .12, x - s * .2)); o.update(poly=[[round(p, 3), round(q, 3)] for p, q in ((x0, y - .2), (x1, y - .2), (x1, y + .2), (x0, y + .2))], box=[round(x0, 3), y - .2, round(x1, 3), y + .2], fv=[-s, 0], room=a, label='피난구 유도등(비상문 위 안쪽)', new=1)
    old = open(HERE + '1F_v1_재질표.md').read(); importlib.import_module('1F_v1_글').fill(P, v1.J, v1.A); new = open(HERE + '1F_v1_재질표.md').read(); open(HERE + '1F_v1_재질표.md', 'w').write(old)
    open(HERE + '1F_v1.1_재질표.md', 'w').write(new.replace('1층 v1 재질표', '1층 v1.1 재질표')); P.MAT['영화관 비상 전용 문'] = [dict(부위='문', 재료='방화문 철판(벽과 같은 짙은 색)', hex='#3A3436', 마감='무광', 질감='민무늬', roughness=.7, metalness=.3, 폰='색만'), dict(부위='손잡이', 재료='빨강 밀대', hex='#C62828', 마감='반무광', 질감='-', roughness=.5, metalness=.2, 폰='색만')]
    open(HERE + '1F_v1.1_재질표.md', 'a').write('\n- 영화관 비상 전용 문: 방화문 철판 #3A3436 무광(벽과 같은 색), 빨강 밀대 #C62828, 안쪽 문 위 유도등·바깥 문 위 "비상문" 표지 #1E9E55\n')
    P.chg(22.0, 21.6, '영화관에 평소 닫힌 비상 전용 문 3개(폭 2.0, 광수 결정 "나"). 안쪽: 유도등 + 밀고 나가는 손잡이, 바깥: "비상문" 표지. 문 앞 안쪽 2 m·바깥 1.5 m는 비움')
    D = P.data(설명='1층 v1.1 정식 도면 — v1 + 영화관 비상 전용 문 3(광수 12/22 21:00). 평면(m), 게임 X = 260 + x, Z = 18 − y. 사람 0명', 판=[rnd(v1.PLATE)], 나가는곳=v1.EXITS, 안전한계단=v1.SAFE, 옵션={}); json.dump(D, open(HERE + '1F_v1.1_안.json', 'w'), ensure_ascii=False, indent=0)
    print({k: sum(o['kind'] == k for o in P.O) for k in ('fire', 'ext', 'exitsign', 'guide', 'panic', 'sign')})
