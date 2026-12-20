# ㄱ자 꺾임 검사(광수 12/20 19:45, RULES 5장): 선반·설비·카운터·사물함이 모서리에서 서로 겹치거나 맞닿으면 안쪽 칸을 못 꺼냄 → 걸러냄
# 쓰는 법
#   python3 tools/모서리검사.py <도면 json>     # 16층 정식 도면 꼴(objs[] — kind·box·room·side). 예전과 같음(끝 코드 늘 0)
#   python3 tools/모서리검사.py a24 [층 …]      # ChatGPT 판 층 자료 lab/gpt/<판>/src/layout20/floor-NF.json 전부(16층 뺌 — a25로 새로 만듦)
#                                             #  창고·주방·준비실·바 뒤·직원방(구역 종류 store·kitchen·staff + 이름에 바·팬트리·준비)의
#                                             #  선반·설비·카운터·사물함(support20·units20)끼리 놓인 방향이 직각이고 0.3 m 안이면 X, 끝 코드 1 (Duet D12)
import json, sys, os, glob, math

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
GAP = 0.30


def plan_mode(path):
    d = json.load(open(path, encoding='utf-8'))
    K = {'shelf', 'equip', 'counter', 'locker', 'ledge'}
    o = [x for x in d['objs'] if x['kind'] in K and x.get('box')]
    def ori(b): w = b[2] - b[0]; h = b[3] - b[1]; return 'H' if w > h * 1.3 else ('V' if h > w * 1.3 else 'S')
    bad = []
    for i in range(len(o)):
        for j in range(i + 1, len(o)):
            a, b = o[i], o[j]
            if a['room'] != b['room'] or a.get('side') != b.get('side'): continue
            A, B = a['box'], b['box']; g = GAP
            if A[0] < B[2] + g and B[0] < A[2] + g and A[1] < B[3] + g and B[1] < A[3] + g:
                if {ori(A), ori(B)} == {'H', 'V'}: bad.append((a['side'], a['room'], a['label'], b['label']))
    for x in bad: print('ㄱ자 겹침:', *x)
    print('합계', len(bad))


# a24 꼴 종류 → 한글(검사 대상 = 선반·설비·카운터·사물함). 의자·탁자·소파·휴게 의자·통은 뺌
EQ = {'stock': '선반', 'rack': '선반', 'books': '책장', 'files': '서류장', 'vault': '수장 선반', 'locker': '사물함',
      'cold': '냉장고', 'sink': '개수대', 'oven': '조리기', 'prep': '작업대', 'wash': '세척기', 'water': '정수기',
      'coffee': '커피 기계', 'print': '프린터', 'copy': '복사기', 'bar': '카운터', 'serve': '배식대', 'return': '반납대', 'pos': '계산대'}


def items_of(F):
    out = []
    for k, s in enumerate(F.get('support20', [])): out.append(('support20', k, s[0], s[1], s[2], s[3], s[4], s[5]))
    for k, u in enumerate(F.get('units20', [])): out.append(('units20', k, u[1], u[2], u[3], u[4], u[5], u[6]))
    return out


def scan_floor(F):
    """걸린 쌍: (구역 이름, 물건1, 물건2, 거리, (목록,번호)1, (목록,번호)2, 자리1, 자리2), 본 물건 수"""
    from shapely.geometry import Polygon, Point, box
    from shapely.affinity import rotate
    Z = [(i, z[0], z[1], Polygon(z[2][0]).buffer(0)) for i, z in zip(F['zoneIDs'], F['zones'])]
    it = []
    for src, k, t, x, y, a, w, d in items_of(F):
        if t not in EQ: continue
        p = Point(x, y); z = [q for q in Z if q[3].buffer(.05).contains(p)]
        if not z: continue
        zi, zk, zn, _ = z[0]
        if not (zk in ('store', 'kitchen', 'staff') or any(s in zn for s in ('바', '팬트리', '준비'))): continue
        g = rotate(box(x - w / 2, y - d / 2, x + w / 2, y + d / 2), a, origin=(x, y), use_radians=True)
        it.append(dict(src=src, k=k, t=t, g=g, dir=(math.cos(a), math.sin(a)), zone=zi, zn=zn, xy=(x, y)))  # 놓인 방향 = 벽 따라가는 축(a)
    bad = []
    for i in range(len(it)):
        for j in range(i + 1, len(it)):
            A, B = it[i], it[j]
            if A['zone'] != B['zone']: continue
            if abs(A['dir'][0] * B['dir'][0] + A['dir'][1] * B['dir'][1]) > .3: continue  # 직각이 아니면 ㄱ자 아님
            dd = A['g'].distance(B['g'])
            if dd < GAP - 1e-6: bad.append((A['zn'], EQ[A['t']], EQ[B['t']], round(dd, 2), (A['src'], A['k']), (B['src'], B['k']), A['xy'], B['xy']))
    return bad, len(it)


def pan_mode(pan, floors):
    fs = sorted(glob.glob(os.path.join(ROOT, 'lab/gpt', pan, 'src/layout20/floor-*.json')), key=lambda f: int(os.path.basename(f)[6:-6]))
    total = 0
    for f in fs:
        n = os.path.basename(f)[6:-5]
        if n == '16F' or (floors and n not in floors): continue
        bad, cnt = scan_floor(json.load(open(f, encoding='utf-8')))
        total += len(bad)
        print(f'{n}: 본 물건 {cnt} · 걸림 {len(bad)}')
        for b in bad: print(f'   X {b[0]} — {b[1]}({b[6][0]:.2f},{b[6][1]:.2f}) ↔ {b[2]}({b[7][0]:.2f},{b[7][1]:.2f}) 사이 {b[3]:.2f} m')
    print('자료에 없어 못 본 층: 1층·지하 1~5층(뒤쪽 설비가 층 그림 코드 안에만 있음 — 브라우저로 장면을 뽑아야 봄)')
    print('합계', total)
    return total


if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit('쓰는 법: 파일 맨 위 주석')
    a = sys.argv[1]
    if a.endswith('.json'): plan_mode(a)
    else: sys.exit(1 if pan_mode(a, sys.argv[2:]) else 0)
