#!/usr/bin/env python3
"""logo-map.json + 임시 투명 로고 PNG + 검사 그림을 만든다 (부계정 12/18).
실행: python3 docs/doan/부장에게_1218/로고/_재료/make_logomap.py [검사그림 폴더]
포스터 로고 영역(POSTER_AREA)은 사람이 포스터를 직접 보고 정한 값이다(0~1, 좌상단 기준 x,y,w,h).
"""
import json, math, os, re, sys, glob
from PIL import Image, ImageDraw, ImageFont, ImageStat
from shapely.geometry import Polygon, Point, LineString, MultiPolygon
from shapely.ops import nearest_points

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../../..'))
B = os.path.join(ROOT, 'docs/doan/부장에게_1218')
OUT = os.path.join(B, '로고')
PLAN = os.path.join(ROOT, 'lab/gpt/duet3/2F14F')
IMG = os.path.join(B, '그림_새것')
REALP = '그림_새것/실제브랜드_분위기포스터'
CHECK = sys.argv[1] if len(sys.argv) > 1 else os.path.join(OUT, '_재료/검사')

FLOORS = {f['name']: f for f in json.load(open(os.path.join(ROOT, 'docs/dept/floors.json')))['floors']}
OX, OZ = 260.0, 18.0
SIGN_Z = 3.0      # 간판 가운데 높이(층 바닥에서, m) — 문 위
SIGN_HMAX = 0.6   # 간판 글자판 최대 높이
SIGN_WMAX = 3.0
WALL_Z = 1.9      # 매장 안 벽 로고 가운데 높이

# ---- 실제 브랜드 14곳 (참고 브랜드명 = 실제 이름) ----
REAL = [  # 파일이름(브랜드 json), id 꼬리, 영문 표기(임시 로고 작은 줄)
    ('뉴발란스', 'newbalance'), ('나이키', 'nike'), ('아디다스', 'adidas'), ('노스페이스', 'northface'),
    ('무신사스탠다드', 'musinsastandard'), ('유니클로', 'uniqlo'), ('리바이스', 'levis'), ('올리브영', 'oliveyoung'),
    ('레고', 'lego'), ('뉴발란스키즈', 'newbalancekids'), ('자주', 'jaju'), ('삼성스토어', 'samsungstore'),
    ('LG베스트샵', 'lgbestshop'), ('아트박스', 'artbox')]
REAL_POSTER_NAME = {'무신사스탠다드': '무신사_스탠다드'}

# ---- 가상 브랜드(그림_새것 2~10층) ----
VIRT = [  # 층, 브랜드표 이름, id 꼬리, 그림 폴더 안 포스터 파일들
    ('2F', 'AUVRENN', 'auvrenn'), ('2F', 'VELRIQUE', 'velrique'),
    ('3F', 'NÉOLISSE', 'neolisse'), ('3F', 'LETHOIR', 'lethoir'),
    ('4F', 'WENFOLD', 'wenfold'), ('4F', 'SELVORN', 'selvorn'),
    ('5F', 'TREKKORN', 'trekkorn'), ('5F', 'HEDMERE', 'hedmere'),
    ('6F', '몽글자두', 'monggeuljadu'), ('6F', '솜비숲', 'sombisup'),
    ('7F', '하루멘 라멘', 'harumen'), ('7F', '한소반 솥밥', 'hansoban'),
    ('8F', 'TAVIRUM', 'tavirum'), ('8F', 'HERVINOX', 'hervinox'), ('8F', 'SOMNÉREL', 'somnerel'),
    ('8F', 'BRYNKELD', 'brynkeld'), ('8F', 'OAKSTEDT', 'oakstedt'),
    ('9F', 'LUMITREN', 'lumitren'), ('9F', 'ORBYNEX', 'orbynex'), ('9F', 'NESTRIVA', 'nestriva'),
    ('9F', 'VOTRIXEN', 'votrixen'), ('9F', 'KELVARA', 'kelvara'), ('9F', 'HUMMIO', 'hummio'),
    ('10F', '보리꼬순', 'borikkosun'), ('10F', '포옹정원', 'poongjeongwon'), ('10F', '율솔마루', 'yulsolmaru'),
    ('10F', '페이지뜰', 'pageteul'), ('10F', '꼬리구름 펫라운지', 'kkorigureum')]

# ---- 포스터 로고 영역 (사진을 직접 보고 정함) ----
# 값 = (x, y, w, h, 상태, 메모). 상태: ok / 주의 / 자리부족 / 로고박힘
POSTER_AREA = {
 'LG베스트샵_분위기포스터_1.jpg': (0.48, 0.21, 0.42, 0.08, 'ok', 'TV 위 맨 벽'),
 'LG베스트샵_분위기포스터_2.jpg': (0.35, 0.88, 0.55, 0.07, 'ok', '아래 테라조 바닥'),
 '나이키_분위기포스터_1.jpg': (0.15, 0.03, 0.70, 0.09, 'ok', '위 하늘'),
 '나이키_분위기포스터_2.jpg': (0.12, 0.06, 0.55, 0.10, 'ok', '위 회색 바탕(신발 코 피함)'),
 '노스페이스_분위기포스터_1.jpg': (0.15, 0.02, 0.70, 0.08, 'ok', '위 하늘(산봉우리 위)'),
 '노스페이스_분위기포스터_2.jpg': (0.60, 0.86, 0.36, 0.08, '주의', '돌 무늬 위라 대비가 약함 — 흰 로고면 됨'),
 '뉴발란스_분위기포스터_1.jpg': (0.15, 0.08, 0.70, 0.10, 'ok', '위 맨 벽'),
 '뉴발란스_분위기포스터_2.jpg': (0.03, 0.88, 0.30, 0.07, '자리부족', '나뭇잎·길 모두 복잡, 길 왼쪽 아래만 좁게 남음'),
 '뉴발란스키즈_분위기포스터_1.jpg': (0.20, 0.05, 0.60, 0.10, 'ok', '위 맨 벽'),
 '뉴발란스키즈_분위기포스터_2.jpg': (0.15, 0.03, 0.70, 0.09, 'ok', '위 맨 벽(손 위)'),
 '레고_분위기포스터_1.jpg': (0.12, 0.03, 0.76, 0.08, 'ok', '위 흰 바탕(탑 끝 위)'),
 '레고_분위기포스터_2.jpg': (0.02, 0.90, 0.24, 0.06, '자리부족', '블록이 화면 전체 — 왼쪽 아래 노란 바탕만 좁게'),
 '리바이스_분위기포스터_1.jpg': (0.15, 0.03, 0.70, 0.10, 'ok', '위 흙벽'),
 '리바이스_분위기포스터_2.jpg': (0.55, 0.90, 0.40, 0.07, '주의', '돌바닥 무늬 위'),
 '무신사_스탠다드_분위기포스터_1.jpg': (0.15, 0.03, 0.70, 0.07, 'ok', '위 콘크리트 벽'),
 '무신사_스탠다드_분위기포스터_2.jpg': (0.15, 0.08, 0.70, 0.10, 'ok', '위 맨 벽'),
 '삼성스토어_분위기포스터_1.jpg': (0.55, 0.22, 0.38, 0.08, 'ok', 'TV 위 맨 벽'),
 '삼성스토어_분위기포스터_2.jpg': (0.25, 0.19, 0.48, 0.08, 'ok', '냉장고 장 위 맨 벽'),
 '아디다스_분위기포스터_1.jpg': (0.45, 0.89, 0.50, 0.07, '주의', '바닥 그림자 위'),
 '아디다스_분위기포스터_2.jpg': (0.15, 0.06, 0.70, 0.10, 'ok', '위 회색 바탕'),
 '아트박스_분위기포스터_1.jpg': (0.05, 0.01, 0.45, 0.06, '주의', '문구가 화면 전체 — 맨 위 띠(좁지만 들어감)'),
 '아트박스_분위기포스터_2.jpg': (0.10, 0.02, 0.55, 0.07, 'ok', '위 맨 벽(컵 위)'),
 '올리브영_분위기포스터_1.jpg': (0.10, 0.03, 0.55, 0.09, 'ok', '위 밝은 벽'),
 '올리브영_분위기포스터_2.jpg': (0.04, 0.03, 0.45, 0.09, 'ok', '왼쪽 위 흰 타일(팔레트 위)'),
 '유니클로_분위기포스터_1.jpg': (0.15, 0.02, 0.70, 0.08, 'ok', '위 흰 바탕'),
 '유니클로_분위기포스터_2.jpg': (0.18, 0.05, 0.64, 0.10, 'ok', '위 흰 벽(머리 위)'),
 '자주_분위기포스터_1.jpg': (0.04, 0.10, 0.36, 0.08, 'ok', '왼쪽 위 맨 벽'),
 '자주_분위기포스터_2.jpg': (0.35, 0.05, 0.55, 0.09, '주의', '나무 장 위(나뭇결)'),
 # 가상 브랜드 — 제미나이가 로고를 이미 넣어 뽑음(브랜드 로고 규칙). 영역 = 박힌 로고 자리.
 '2F/AUVRENN_캠페인포스터_모델.jpg': (0.20, 0.03, 0.62, 0.20, '로고박힘', '위 큰 로고'),
 '2F/VELRIQUE_캠페인포스터_모델.jpg': (0.22, 0.05, 0.56, 0.17, '로고박힘', '위 큰 로고'),
 '3F/LETHOIR_캠페인포스터_모델.jpg': (0.22, 0.05, 0.56, 0.19, '로고박힘', '위 큰 로고'),
 '3F/NÉOLISSE_캠페인포스터_모델.jpg': (0.18, 0.05, 0.64, 0.16, '로고박힘', '위 큰 로고'),
 '4F/SELVORN_캠페인포스터_모델.jpg': (0.22, 0.06, 0.56, 0.17, '로고박힘', '위 큰 로고'),
 '4F/WENFOLD_캠페인포스터_모델.jpg': (0.24, 0.06, 0.52, 0.17, '로고박힘', '위 큰 로고'),
 '5F/HEDMERE_캠페인포스터_모델.jpg': (0.10, 0.04, 0.80, 0.15, '로고박힘', '위 큰 로고'),
 '5F/TREKKORN_캠페인포스터_모델.jpg': (0.10, 0.06, 0.80, 0.15, '로고박힘', '위 큰 로고'),
 '6F/몽글자두_캠페인포스터_모델.jpg': (0.30, 0.05, 0.40, 0.20, '로고박힘', '위 큰 로고'),
 '6F/솜비숲_캠페인포스터_모델.jpg': (0.36, 0.04, 0.28, 0.20, '로고박힘', '위 큰 로고'),
 '7F/하루멘_라멘_음식사진.jpg': (0.20, 0.06, 0.62, 0.17, '로고박힘', '위 띠 로고'),
 '7F/한소반_솥밥_음식사진.jpg': (0.24, 0.05, 0.52, 0.16, '로고박힘', '위 띠 로고'),
 '8F/BRYNKELD_제품사진.jpg': (0.55, 0.62, 0.15, 0.07, '로고박힘', '팔걸이 금속 명판'),
 '8F/HERVINOX_제품사진.jpg': (0.38, 0.40, 0.14, 0.04, '로고박힘', '기계 앞 명판'),
 '8F/OAKSTEDT_제품사진.jpg': (0.38, 0.39, 0.18, 0.05, '로고박힘', '식탁 모서리 명판'),
 '8F/SOMNÉREL_제품사진.jpg': (0.38, 0.44, 0.30, 0.12, '로고박힘', '베개 자수'),
 '8F/TAVIRUM_제품사진.jpg': (0.38, 0.36, 0.24, 0.12, '로고박힘', '접시 뒷면 각인'),
 '9F/HUMMIO_제품사진.jpg': (0.52, 0.30, 0.14, 0.06, '로고박힘', '기계 앞 명판'),
 '9F/KELVARA_제품사진.jpg': (0.47, 0.19, 0.22, 0.12, '로고박힘', '냉장고 문'),
 '9F/LUMITREN_캠페인포스터_모델.jpg': (0.24, 0.04, 0.52, 0.17, '로고박힘', '위 큰 로고'),
 '9F/NESTRIVA_제품사진.jpg': (0.36, 0.35, 0.28, 0.12, '로고박힘', '공기청정기 몸통'),
 '9F/ORBYNEX_캠페인포스터_모델.jpg': (0.26, 0.04, 0.48, 0.19, '로고박힘', '위 큰 로고'),
 '9F/VOTRIXEN_제품사진.jpg': (0.46, 0.40, 0.18, 0.08, '로고박힘', '세탁기 가운데 명판'),
 '10F/꼬리구름_펫라운지_캠페인포스터_모델.jpg': (0.20, 0.04, 0.60, 0.17, '로고박힘', '위 큰 로고'),
 '10F/보리꼬순_캠페인포스터_모델.jpg': (0.28, 0.05, 0.48, 0.19, '로고박힘', '위 큰 로고'),
 '10F/율솔마루_캠페인포스터_모델.jpg': (0.30, 0.05, 0.42, 0.17, '로고박힘', '위 큰 로고'),
 '10F/페이지뜰_제품사진.jpg': (0.44, 0.47, 0.16, 0.10, '로고박힘', '가죽 공책 표지'),
 '10F/포옹정원_음식사진.jpg': (0.28, 0.03, 0.45, 0.15, '로고박힘', '위 띠 로고'),
}

FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'


def plan(fl):
    return json.load(open(os.path.join(PLAN, fl, f'plan_{fl}.json')))['plan']


def zpoly(z):
    ps = []
    for poly in z['poly']:
        rings = poly
        ps.append(Polygon(rings[0], rings[1:]))
    g = ps[0] if len(ps) == 1 else MultiPolygon(ps)
    return g.buffer(0)


def edge_frame(poly, pt):
    """pt 에서 가장 가까운 매장 벽 선분 → (벽 위 점, 벽 방향 단위, 바깥 법선 단위)."""
    best = None
    geoms = poly.geoms if hasattr(poly, 'geoms') else [poly]
    for g in geoms:
        cs = list(g.exterior.coords)
        for a, b in zip(cs, cs[1:]):
            seg = LineString([a, b])
            if seg.length < 0.3:
                continue
            d = seg.distance(pt)
            if best is None or d < best[0] - 1e-6 or (abs(d - best[0]) < 1e-6 and seg.length > best[1].length):
                best = (d, seg)
    seg = best[1]
    (ax, ay), (bx, by) = seg.coords
    L = seg.length
    ux, uy = (bx - ax) / L, (by - ay) / L
    q = seg.interpolate(seg.project(pt))
    nx, ny = -uy, ux
    if poly.contains(Point(q.x + nx * 0.3, q.y + ny * 0.3)):
        nx, ny = -nx, -ny
    return (q.x, q.y), (ux, uy), (nx, ny)


def ang(nx, ny):
    a = math.degrees(math.atan2(ny, nx))
    return round(a, 1)


def rot_y(nx, ny):
    return round(math.atan2(nx, -ny), 4)


def place(fl, x, y, nx, ny, zoff, w, h, extra=None):
    fy = FLOORS[fl]['y']
    d = {'x': round(x, 2), 'y': round(y, 2), 'z': round(fy + zoff, 2), 'w': round(w, 2), 'h': round(h, 2),
         '방향_도': ang(nx, ny), '게임': {'X': round(x + OX, 2), 'Y': round(fy + zoff, 2), 'Z': round(OZ - y, 2),
                                    'rotY': rot_y(nx, ny)}}
    if extra:
        d.update(extra)
    return d


def make_png(path, title, sub, color):
    """임시 로고: 평범한 글씨(Noto Sans 보통 굵기) 이름 + 작은 ID 줄. 투명 바탕."""
    F1 = ImageFont.truetype(FONT, 160, index=1)
    F2 = ImageFont.truetype(FONT, 30, index=1)
    b1 = F1.getbbox(title); b2 = F2.getbbox(sub)
    w1, h1 = b1[2] - b1[0], b1[3] - b1[1]
    w2, h2 = b2[2] - b2[0], b2[3] - b2[1]
    pad = 30; gap = 14
    W = max(w1, w2) + pad * 2
    H = h1 + gap + h2 + pad * 2
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.text(((W - w1) / 2 - b1[0], pad - b1[1]), title, font=F1, fill=color)
    d.text(((W - w2) / 2 - b2[0], pad + h1 + gap - b2[1]), sub, font=F2, fill=color + (170,) if len(color) == 3 else color)
    im.save(path)
    return W, H


def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def sign_size(aspect, wall_len):
    w = min(SIGN_WMAX, wall_len)
    h = w / aspect
    if h > SIGN_HMAX:
        h = SIGN_HMAX; w = h * aspect
    return w, h


def poster_ref(rel, logo_file, overlay):
    key = rel.split('그림_새것/')[-1]
    key = key.replace('실제브랜드_분위기포스터/', '')
    x, y, w, h, st, memo = POSTER_AREA[key]
    im = Image.open(os.path.join(B, rel))
    W, H = im.size
    reg = im.convert('L').crop((int(x * W), int(y * H), int((x + w) * W), int((y + h) * H)))
    lum = ImageStat.Stat(reg).mean[0] / 255
    return {'바탕밝기': round(lum, 2), '로고색_권장': '진한 글자(원본 그대로)' if lum >= 0.45 else '밝은 글자(아이보리 #F4F0E8로 바꿔 얹기)',
            '종류': '포스터', '파일': f'docs/doan/부장에게_1218/{rel}', '그림크기': list(im.size),
            '로고영역': {'x': x, 'y': y, 'w': w, 'h': h, '기준': '좌상단 0~1 비율'},
            '상태': st, '메모': memo, '덧씌우기': overlay, 'logo': logo_file,
            '놓는법': '영역 안에 로고 비율 그대로 가운데 맞춤(contain), 늘리지 않음'}


def main():
    os.makedirs(CHECK, exist_ok=True)
    btab = json.load(open(os.path.join(B, '브랜드표_새것/매장_브랜드표.json')))['brands']
    bt = {b['브랜드']: b for b in btab}
    entries = []

    # 실제 브랜드
    for name, slug in REAL:
        j = json.load(open(os.path.join(PLAN, '브랜드', f'{name}.json')))
        md = open(os.path.join(PLAN, '브랜드', f'{name}.md')).read()
        mm = re.search(r'원래 매장 (.+?) · 가상 브랜드였던 이름 ([^·]+?) ·', md)
        rname, old = mm.group(1).strip(), mm.group(2).strip()
        sub = re.match(r'.+ \(구역, (.+) 안\)$', rname)   # 큰 매장 안 구역(레고·뉴발란스키즈)
        zname = sub.group(1) if sub else rname
        fl = j['층']; seat = j['자리']
        P = plan(fl)
        # 방 이름으로 찾음(방 번호는 도면이 바뀌면 달라짐)
        rooms = [z for z in P['zones'] if z['name'] == zname]
        assert len(rooms) == 1, (name, fl, zname, len(rooms))
        room = rooms[0]
        ent = j['주입구']; pt = Point(ent['x'], ent['y'])
        poly = zpoly(room)
        q, u, n = edge_frame(poly, pt)
        sid = f"ans-{fl.lower().zfill(3)}-{slug}"
        title = {'무신사스탠다드': '무신사 스탠다드', 'LG베스트샵': 'LG 베스트샵', '삼성스토어': '삼성 스토어'}.get(name, name)
        W, H = make_png(os.path.join(OUT, f'{sid}.png'), title, f'{sid} · 임시', hexrgb('#2B2A28'))
        aspect = W / H
        wall_len = 3.0
        if 'sign' in room and not sub:
            s = room['sign']; wall_len = max(1.2, math.hypot(s['x1'] - s['x0'], s['y1'] - s['y0']))
        sw, sh = sign_size(aspect, wall_len)
        sign = place(fl, q[0] + n[0] * 0.05, q[1] + n[1] * 0.05, n[0], n[1], SIGN_Z, sw, sh,
                     {'종류': '간판', '자리': '주 입구 위, 복도 쪽 벽 바깥면', 'logo': f'{sid}.png'})
        # 매장 안 벽: 계산대 뒤 벽
        wall = None
        cnt = re.findall(r'^\| (F\d+) \| 계산대 \| [^|]*\| ([\d.\-]+) \| ([\d.\-]+) \|[^|]*\|[^|]*\|[^|]*\| ([\d.\-]+) \|', md, re.M)
        if cnt:
            c = {'번호': cnt[0][0], 'x': float(cnt[0][1]), 'y': float(cnt[0][2]), '앞면각도': float(cnt[0][3])}
            a = math.radians(c['앞면각도'])
            bx, by = c['x'] - math.cos(a) * 1.3, c['y'] - math.sin(a) * 1.3
            wq, wu, wn = edge_frame(poly, Point(bx, by))
            inn = (-wn[0], -wn[1])
            far = math.hypot(wq[0] - c['x'], wq[1] - c['y'])
            ww, wh = sign_size(aspect, 2.4)
            ww, wh = ww * 0.7, wh * 0.7
            wall = place(fl, wq[0] + inn[0] * 0.03, wq[1] + inn[1] * 0.03, inn[0], inn[1], WALL_Z, ww, wh,
                         {'종류': '매장벽', '자리': f"계산대({c['번호']}) 뒤 벽, 매장 안쪽을 봄", 'logo': f'{sid}.png'})
            if far > 2.0:  # 계산대 뒤가 벽이 아님(큰 매장 안 구역 등) — 자리는 GPT가 정함
                wall = {'종류': '매장벽', '자리': f"계산대({c['번호']}) 뒤가 벽이 아님(구역 안) — 계산대 뒤 낮은 판이나 가장 가까운 벽에, GPT가 집기 놓을 때 정함",
                        'logo': f'{sid}.png', 'z_바닥에서': WALL_Z, 'w': round(ww, 2), 'h': round(wh, 2)}
        pname = REAL_POSTER_NAME.get(name, name)
        posters = [poster_ref(f'{REALP}/{pname}_분위기포스터_{i}.jpg', f'{sid}.png', True) for i in (1, 2)]
        refs = [sign] + ([wall] if wall else []) + posters
        entries.append({'id': sid, '구분': '실제', '참고브랜드명': name, '표시이름_임시': title,
                        '예전가상이름': old, '층': fl,
                        '매장번호': room['id'], '매장번호_브랜드묶음': seat, '방이름': room['name'],
                        '구역': rname if sub else None,
                        '주입구': {'x': ent['x'], 'y': ent['y'], '폭': ent['폭']},
                        'logo': f'{sid}.png', 'logo_비율': round(aspect, 3), 'logo_색': '#2B2A28', 'refs': refs})

    # 가상 브랜드
    for fl, bname, slug in VIRT:
        b = bt[bname]; P = plan(fl)
        zs = [z for z in P['zones'] if z['name'] == b['지금이름']]
        assert len(zs) == 1, (fl, bname, b['지금이름'], len(zs))
        z = zs[0]; poly = zpoly(z)
        dr = z['door']; pt = Point(dr['x'], dr['y'])
        q, u, n = edge_frame(poly, pt)
        sid = f"ans-{fl.lower().zfill(3)}-{slug}"
        col = hexrgb(b['색1'])
        W, H = make_png(os.path.join(OUT, f'{sid}.png'), bname, f'{sid} · 임시', col)
        aspect = W / H
        s = z.get('sign'); wall_len = max(1.2, math.hypot(s['x1'] - s['x0'], s['y1'] - s['y0'])) if s else 3.0
        sw, sh = sign_size(aspect, wall_len)
        sign = place(fl, q[0] + n[0] * 0.05, q[1] + n[1] * 0.05, n[0], n[1], SIGN_Z, sw, sh,
                     {'종류': '간판', '자리': '주 입구 위, 복도 쪽 벽 바깥면', 'logo': f'{sid}.png'})
        wall = {'종류': '매장벽', '자리': '계산대 뒤 벽(집기 자리가 아직 없어 GPT가 계산대 놓을 때 정함)', 'logo': f'{sid}.png',
                'z_바닥에서': WALL_Z, 'w': round(sw * 0.7, 2), 'h': round(sh * 0.7, 2)}
        files = sorted(glob.glob(os.path.join(IMG, fl, '*.jpg')))
        pref = bname.replace(' ', '_')
        mine = [f for f in files if os.path.basename(f).startswith(pref + '_') and '_로고' not in f]
        posters = [poster_ref(os.path.relpath(f, B), f'{sid}.png', False) for f in mine]
        gem = [os.path.relpath(f, ROOT) for f in files if os.path.basename(f) == f'{pref}_로고.jpg']
        entries.append({'id': sid, '구분': '가상', '참고브랜드명': bname, '한글': b['한글'], '층': fl,
                        '매장번호': z['id'], '방이름': z['name'], '브랜드표_room_id': b['room_id'],
                        '주입구': {'x': round(dr['x'], 2), 'y': round(dr['y'], 2), '폭': dr['w']},
                        'logo': f'{sid}.png', 'logo_비율': round(aspect, 3), 'logo_색': b['색1'],
                        '제미나이_로고원본': gem[0] if gem else None, 'refs': [sign, wall] + posters})

    out = {
        'version': 1, '만든때': '2026-12-18', '만든이': '부계정(bu/logomap)',
        '설명': '브랜드 로고 한 파일(<id>.png)을 간판·포스터·매장 벽이 같이 참조. 파일을 바꾸면 전부 바뀜. 쓰는 법 = README.md',
        '좌표': {'x,y': '자료 좌표 m (x 동, y 북) — lab/gpt/duet3/2F14F/<층>/plan_<층>.json 과 같음',
               'z': '절대 높이 m = 층 바닥(docs/dept/floors.json floor.y) + 바닥에서 높이',
               '게임': 'X = x + 260, Y = z, Z = 18 − y (jyp.js·floors.json transform)',
               '방향_도': '간판·벽 로고 앞면이 바라보는 쪽(동 0°, 북 90°)', 'rotY': 'three.js 회전 — 판의 로컬 +Z가 앞면',
               'w,h': '간판·벽 글자판 크기 m (로고 비율 그대로, 높이 최대 0.6)'},
        '포스터영역': '로고영역 x,y,w,h = 그림 좌상단 기준 0~1 비율. 덧씌우기=false 는 로고가 이미 그려진 그림(가상 브랜드) — 위에 또 얹지 않음',
        'brands': entries}
    real = [e['참고브랜드명'] for e in entries if e['구분'] == '실제']
    assert len(real) == 14 and len(set(real)) == 14, real
    json.dump(out, open(os.path.join(OUT, 'logo-map.json'), 'w'), ensure_ascii=False, indent=1)
    return out


def check_images(out):
    """포스터마다 로고 영역을 표시하고(빨간 틀) 그 부분을 확대한 검사 그림."""
    FK = ImageFont.truetype(FONT, 22, index=1)
    tiles = []
    for e in out['brands']:
        for r in e['refs']:
            if r['종류'] != '포스터':
                continue
            im = Image.open(os.path.join(ROOT, r['파일'])).convert('RGB')
            W, H = im.size; a = r['로고영역']
            box = (a['x'] * W, a['y'] * H, (a['x'] + a['w']) * W, (a['y'] + a['h']) * H)
            full = im.copy()
            if r['덧씌우기']:  # 실제 브랜드: 임시 로고를 영역에 얹어 본다
                lg = Image.open(os.path.join(OUT, r['logo'])).convert('RGBA')
                if r['바탕밝기'] < 0.45:
                    al = lg.split()[3]; lg = Image.new('RGBA', lg.size, (244, 240, 232, 255)); lg.putalpha(al)
                bw, bh = box[2] - box[0], box[3] - box[1]
                s = min(bw / lg.width, bh / lg.height)
                lg2 = lg.resize((max(1, int(lg.width * s)), max(1, int(lg.height * s))))
                full.paste(lg2, (int(box[0] + (bw - lg2.width) / 2), int(box[1] + (bh - lg2.height) / 2)), lg2)
            d = ImageDraw.Draw(full)
            colr = {'ok': (230, 30, 30), '주의': (255, 150, 0), '자리부족': (160, 0, 200), '로고박힘': (0, 120, 255)}[r['상태']]
            d.rectangle(box, outline=colr, width=8)
            th = 560; sc = th / H
            small = full.resize((int(W * sc), th))
            # 확대: 영역 둘레 여유 40%
            mx, my = (box[2] - box[0]) * 0.4, (box[3] - box[1]) * 0.4
            crop = full.crop((max(0, box[0] - mx), max(0, box[1] - my), min(W, box[2] + mx), min(H, box[3] + my)))
            cs = min(560 / crop.width, 280 / crop.height)
            crop = crop.resize((int(crop.width * cs), int(crop.height * cs)))
            T = Image.new('RGB', (small.width + 570, th + 40), 'white')
            T.paste(small, (0, 40)); T.paste(crop, (small.width + 10, 40))
            dd = ImageDraw.Draw(T)
            dd.text((4, 4), f"{e['id']}  {os.path.basename(r['파일'])}  [{r['상태']}] {r['메모']}", font=FK, fill=colr)
            tiles.append((e['구분'], T))
    for kind in ('실제', '가상'):
        ts = [t for k, t in tiles if k == kind]
        for i in range(0, len(ts), 4):
            grp = ts[i:i + 4]
            Wt = max(t.width for t in grp); Ht = sum(t.height + 10 for t in grp)
            S = Image.new('RGB', (Wt, Ht), 'white'); y = 0
            for t in grp:
                S.paste(t, (0, y)); y += t.height + 10
            S.save(os.path.join(CHECK, f'포스터영역_{kind}_{i // 4 + 1}.jpg'), quality=85)


if __name__ == '__main__':
    o = main()
    check_images(o)
    print('브랜드', len(o['brands']), '포스터', sum(1 for e in o['brands'] for r in e['refs'] if r['종류'] == '포스터'))
