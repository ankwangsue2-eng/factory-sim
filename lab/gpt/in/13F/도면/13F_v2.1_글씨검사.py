# 13층 그림 글씨 검사 — 14층 v3 글씨검사와 같음: 그림.py를 돌리되 저장 대신 글씨 겹침(8%↑)·가구 상자 넘침(1.15배↑)을 셈
import sys, os, json, re
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.figure import Figure
DIR = os.path.dirname(os.path.abspath(__file__)) + '/'; VER = 'v2.1'
HOME = DIR
src = open(HOME + f'13F_{VER}_그림.py', encoding='utf-8').read()
src = src.replace(f"DIR + '13F_{VER}_", f"'{HOME}' + '13F_{VER}_")            # 옛 판은 _보관에서 읽음
objs = json.load(open(HOME + f'13F_{VER}_안.json'))['objs']
RES = {}
def measure(fig, fn, *a, **k):
    name = os.path.basename(str(fn)).replace('.png', '')
    
    fig.canvas.draw(); rn = fig.canvas.get_renderer(); ax = fig.axes[0]; T = []
    vb = ax.get_window_extent(rn)
    for t in ax.texts:
        if not t.get_text().strip(): continue
        x, y = t.get_position(); bb = t.get_window_extent(rn)
        if not (ax.get_xlim()[0] <= x <= ax.get_xlim()[1] and ax.get_ylim()[0] <= y <= ax.get_ylim()[1]): continue
        p = t.get_bbox_patch()
        if p is not None and p.get_facecolor()[:3] != (1.0, 1.0, 1.0): bb = p.get_window_extent(rn)      # 색 글자판(번호·E1) = 판 크기로
        T.append((t.get_text().replace('\n', ' '), bb, x, y, t))
    ov, sp = [], []
    for i, (s1, b1, *_) in enumerate(T):
        for s2, b2, *_ in T[i + 1:]:
            w = min(b1.x1, b2.x1) - max(b1.x0, b2.x0); h = min(b1.y1, b2.y1) - max(b1.y0, b2.y0)
            if w > 0 and h > 0 and w * h > 0.08 * min(b1.width * b1.height, b2.width * b2.height): ov.append([s1[:18], s2[:18], round(w * h / min(b1.width * b1.height, b2.width * b2.height), 2)])
    for s1, b1, x, y, t in T:
        o = next((o for o in objs if abs((o['box'][0] + o['box'][2]) / 2 - x) < 1e-6 and abs((o['box'][1] + o['box'][3]) / 2 - y) < 1e-6 and o['kind'] != 'wheel'), None)
        if not o: continue
        (px0, py0), (px1, py1) = ax.transData.transform([(o['box'][0], o['box'][1]), (o['box'][2], o['box'][3])])
        if b1.width > 1.15 * (px1 - px0) or b1.height > 1.15 * (py1 - py0): sp.append([s1[:18], round(max(b1.width / (px1 - px0), b1.height / (py1 - py0)), 2)])
    # D12: 방 이름·가구 글씨가 휠체어 자리 글자·소화 기호·스프링클러·감지기를 덮는지(소방 그림은 기호가 위에 그려지므로 뺌)
    if '소방' not in name:
        for o in objs:
            if o['kind'] not in ('ext', 'fire', 'exitsign', 'guide'): continue
            (px0, py0), (px1, py1) = ax.transData.transform([(o['box'][0], o['box'][1]), (o['box'][2], o['box'][3])])
            for s1, b1, x, y, t in T:
                if min(b1.x1, px1) - max(b1.x0, px0) > 1 and min(b1.y1, py1) - max(b1.y0, py0) > 1: ov.append([s1[:18], '기호 ' + o['kind'], 1])
    RES[name] = dict(글씨=len(T), 겹침=ov, 넘침=sp)
Figure.savefig = measure
import shutil; shutil.copy = lambda *a, **k: None
exec(compile(src, f'13F_{VER}_그림.py', 'exec'), {'__name__': 'x'})
json.dump(dict(판=VER, 그림=RES), open(HOME + f'13F_{VER}_글씨검사결과.json', 'w'), ensure_ascii=False, indent=1)
for k, v in RES.items():
    print(k, '글씨', v['글씨'], '겹침', len(v['겹침']), '넘침', len(v['넘침']))
    for q in v['겹침'] + v['넘침']: print('   ', q)
