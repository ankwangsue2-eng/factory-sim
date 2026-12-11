# 둘레 나선 램프(광수 2026-12-11 17:27 "2번하고 진행해" · 17:42 "오케이 고.") — 자료 좌표 x 동, y 북(m).
# 내려감(안쪽 줄, 시계방향): 땅(서쪽 도로, 북서) → 북 띠 → B2(북동) → 동 안 띠 → B3(남동) → 남 띠 → B4(남서) → 서 띠(새) → B5(북서)
# 올라감(바깥 줄, 반시계): B5(서 띠 남쪽) → 남 띠 → B4(남동) → 동 바깥 띠 → B3(북동) → 북 띠 → B2(북쪽 서) → 서 띠 → 땅(남서, 서쪽 도로)
# 층 사이 램프 = 곧은 면 + 둥근 모서리(가운데 반지름 12 m, 안쪽 6.55 m). 층마다 '마당'(문 앞 평평한 곳)에서 층으로 드나듦.
# 그림 확인본: /home/claude/ws/ramp/나선_위.png·나선_옆.png(광수 OK 17:42), 설계 스크립트 원본도 같은 폴더.
# 둘레 나선 램프 설계(자료 좌표 x 동, y 북, m). 평면 그림·옆 그림·겹침 검사.
import math, json
W = 10.9; R = 12.0            # 램프 판 폭(3줄), 모서리 가운데 반지름(안쪽 6.55 m)
NY, SY, EI, EO, WX = 103.9, -47.0, 96.8, 108.8, -12.05   # 북·남·동 안·동 바깥·서(새 띠) 가운데 줄
LEV = {'G': 0.0, 'B1': -5.0, 'B2': -11.0, 'B3': -15.5, 'B4': -19.4, 'B5': -23.9}

def build(segs, start):
    """segs: ('L',(x,y)) 곧게 / ('A',(cx,cy),a1) 원호(각도 도) → 촘촘한 점 [(x,y,s,kind)]"""
    pts = [(start[0], start[1], 0.0, 'L')]; s = 0.0; x, y = start
    for sg in segs:
        if sg[0] == 'L':
            tx, ty = sg[1]; L = math.hypot(tx - x, ty - y); n = max(1, int(L / .5))
            for i in range(1, n + 1):
                pts.append((x + (tx - x) * i / n, y + (ty - y) * i / n, s + L * i / n, 'L'))
            s += L; x, y = tx, ty
        else:
            cx, cy = sg[1]; a0 = math.atan2(y - cy, x - cx); a1 = math.radians(sg[2])
            while a1 - a0 > math.pi: a1 -= 2 * math.pi
            while a0 - a1 > math.pi: a1 += 2 * math.pi
            L = abs(a1 - a0) * R; n = max(2, int(L / .5))
            for i in range(1, n + 1):
                a = a0 + (a1 - a0) * i / n
                pts.append((cx + R * math.cos(a), cy + R * math.sin(a), s + L * i / n, 'A'))
            s += L; x, y = cx + R * math.cos(a1), cy + R * math.sin(a1)
    return pts

def s_at(pts, x, y):
    return min(pts, key=lambda p: (p[0] - x) ** 2 + (p[1] - y) ** 2)[2]

EASE = 5.0
def profile(pts, knots):
    """knots [(s,h)] 꺾은선 → 5 m 이동평균(양 끝 완화: 경사가 0→g로 5 m에 걸쳐 바뀜)"""
    knots = sorted(knots)
    def lin(s):
        if s <= knots[0][0]: return knots[0][1]
        for (s0, h0), (s1, h1) in zip(knots, knots[1:]):
            if s <= s1: return h0 + (h1 - h0) * (s - s0) / (s1 - s0) if s1 > s0 else h1
        return knots[-1][1]
    out = []
    for (x, y, s, k) in pts:
        m = [lin(s + EASE * (i / 10 - .5)) for i in range(11)]
        out.append((x, y, s, k, sum(m) / len(m)))
    return out

# 내려가는 줄(안쪽, 시계방향): 땅 → 북 → 북동 → 동(안) → 남동 → 남 → 남서 → 서(새 띠) → 북서 → 지하5 마당
DS = [('L', (84.8, NY)), ('A', (84.8, 91.9), 0), ('L', (EI, -35.0)), ('A', (84.8, -35.0), -90), ('L', (-0.05, SY)),
      ('A', (-0.05, -35.0), -180), ('L', (WX, 91.9)), ('A', (-0.05, 91.9), 90), ('L', (12.0, NY))]
DP = build(DS, (-19.5, NY))
sd = lambda x, y: s_at(DP, x, y)
DK = [(0, 0), (sd(-17.5, NY), 0), (sd(EI, 61), LEV['B2']), (sd(EI, 49), LEV['B2']),
      (sd(84.8, SY), LEV['B3']), (sd(73, SY), LEV['B3']), (sd(WX, -25), LEV['B4']), (sd(WX, -13), LEV['B4']),
      (sd(-0.05, NY), LEV['B5']), (DP[-1][2], LEV['B5'])]
D = profile(DP, DK)
# 올라가는 줄(바깥, 반시계): 지하5 남서 마당 → 남 → 남동(바깥) → 동(바깥) → 북동(바깥) → 북 → 북서 → 서 → 땅(남서, 서쪽 도로)
US = [('L', (WX, -35.0)), ('A', (-0.05, -35.0), -90), ('L', (96.8, SY)), ('A', (96.8, -35.0), 0), ('L', (EO, 91.9)), ('A', (96.8, 91.9), 90), ('L', (-0.05, NY)),
      ('A', (-0.05, 91.9), 180), ('L', (WX, SY)), ('L', (-19.5, SY))]
UP = build(US, (WX, -13.0))
su = lambda x, y: s_at(UP, x, y)
UK = [(0, LEV['B5']), (su(WX, -25), LEV['B5']), (su(73, SY), LEV['B4']), (su(96.8, SY), LEV['B4']),
      (su(EO, 80), LEV['B3']), (su(EO, 91.9), LEV['B3']), (su(47, NY), LEV['B2']), (su(-0.05, NY), LEV['B2']),
      (su(WX, -41), 0.0), (UP[-1][2], 0.0)]
U = profile(UP, UK)
# 층 마당(문 앞 평평한 곳)과 문(층 → 램프)
LANDINGS = {  # 층: [(이름, 줄, s0, s1, 문 자리 rect(x0,y0,x1,y1), 들어옴/나감)]
    'B2': [('들어옴', 'D', sd(EI, 61), sd(EI, 49), (84.9, 49.0, 90.8, 61.0)), ('나감', 'U', su(47, NY), su(-0.05, NY), (35.0, 97.3, 47.0, 97.9))],
    'B3': [('들어옴', 'D', sd(84.8, SY), sd(73, SY), (73.0, -41.6, 85.0, -41.0)), ('나감', 'U', su(EO, 80), su(EO, 91.9), (84.9, 80.0, 102.8, 92.0))],
    'B4': [('들어옴', 'D', sd(WX, -25), sd(WX, -13), (-6.6, -25.0, -6.0, -13.0)), ('나감', 'U', su(73, SY), su(96.8, SY), (73.0, -41.6, 85.0, -41.0))],
    'B5': [('들어옴', 'D', sd(-0.05, NY), DP[-1][2], (-6.0, 97.3, 6.0, 97.9)), ('나감', 'U', 0, su(WX, -25), (-6.6, -25.0, -6.0, -13.0))]}
# 층 사이 램프(구간 이름)
def legs():
    L = []
    for nm, P, a, b, hi, lo, way in [('IN', D, 0, sd(EI, 61), 'G', 'B2', 'down'), ('D23', D, sd(EI, 49), sd(84.8, SY), 'B2', 'B3', 'down'),
                                     ('D34', D, sd(73, SY), sd(WX, -25), 'B3', 'B4', 'down'), ('D45', D, sd(WX, -13), sd(-0.05, NY), 'B4', 'B5', 'down'),
                                     ('U54', U, su(WX, -25), su(73, SY), 'B4', 'B5', 'up'), ('U43', U, su(96.8, SY), su(EO, 80), 'B3', 'B4', 'up'),
                                     ('U32', U, su(EO, 91.9), su(47, NY), 'B2', 'B3', 'up'), ('OUT', U, su(-0.05, NY), su(WX, -41), 'G', 'B2', 'up')]:
        a, b = max(0.0, a - EASE / 2), min(P[-1][2], b + EASE / 2)   # 양 끝 2.5 m는 마당(평평) — 끝 높이가 층 바닥과 딱 맞게
        seg = [p for p in P if a - 1e-6 <= p[2] <= b + 1e-6]
        L.append(dict(id=nm, way=way, hi=hi, lo=lo, pts=seg))
    return L

def stats(l):
    p = l['pts']; L = p[-1][2] - p[0][2]; gmax = {'L': 0, 'A': 0}
    for a, b in zip(p, p[1:]):
        ds = b[2] - a[2]
        if ds > 1e-6: g = abs(b[4] - a[4]) / ds; gmax[b[3]] = max(gmax[b[3]], g)
    arcs = sum(b[2] - a[2] for a, b in zip(p, p[1:]) if b[3] == 'A')
    return dict(L=round(L, 1), rise=round(abs(p[-1][4] - p[0][4]), 2), g_line=round(gmax['L'] * 100, 1), g_arc=round(gmax['A'] * 100, 1), arc=round(arcs, 1))

def clear():
    """평면에서 판이 겹치는 곳(가운데 줄 거리 < 판 폭)의 높이 차 최소값 — 3.4 m(머리 2.3 + 판 0.3 + 보 0.8) 이상"""
    worst = (99, None)
    A = [(p, 'D') for p in D[::2]] + [(p, 'U') for p in U[::2]]
    for i in range(len(A)):
        p, ka = A[i]
        for j in range(i + 1, len(A)):
            q, kb = A[j]
            if ka == kb and abs(p[2] - q[2]) < 30: continue   # 같은 줄 이웃 점
            if (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < (W - .5) ** 2:
                dh = abs(p[4] - q[4])
                if dh < worst[0]: worst = (dh, (round(p[0], 1), round(p[1], 1), round(p[4], 2), ka, round(q[4], 2), kb))
    return worst

