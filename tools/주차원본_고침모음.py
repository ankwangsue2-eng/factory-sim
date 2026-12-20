#!/usr/bin/env python3
"""주차 원본(levels/parking1910.py)이 지금 packs/parking.js·B2~B5.js를 바이트 그대로 다시 만드는지 확인 — Duet D11 (2026-12-20)

왜: parking.js를 손으로 고친 뒤(12/20 walk21 바닥 표시 등) parking1910.py를 다시 돌리면 고침이 지워졌음.
   이제 parking1910.py 끝(post21)이 walk21.js 원본 + levels/1910/post21.json(나머지 고친 글자)을 다시 넣음.

쓰는 법(저장소 맨 위)
  python3 tools/주차원본_고침모음.py [a24]          # 확인: 임시 폴더에서 parking1910.py를 돌려 5개 파일이 바이트 같은지(다르면 끝 코드 1)
  python3 tools/주차원본_고침모음.py [a24] --다시   # parking.js를 또 손으로 고쳤을 때: post21.json을 지금 parking.js 기준으로 다시 만듦
                                                   #  (walk21 부분은 levels/1910/walk21.js에서 고칠 것 — 여기 안 담음)
저장소 파일은 --다시 때 post21.json 하나만 씀. 생성 결과는 임시 폴더에만 씀.
"""
import sys, os, json, shutil, subprocess, tempfile, difflib
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
PAN = args[0] if args else 'a24'
AGAIN = '--다시' in sys.argv
A = os.path.join(ROOT, 'lab/gpt', PAN)
LV, PK = os.path.join(A, 'levels'), os.path.join(A, 'packs')
FILES = ['parking', 'B2', 'B3', 'B4', 'B5']
EXPORT = "if(typeof module!=='undefined')module.exports={walk21};\n"


def build(tmp, post=True):
    """임시 폴더에 levels를 복사해 생성기를 돌리고 결과 폴더를 돌려줌. post=False면 사후 고침 없이(--다시용)."""
    shutil.copytree(LV, os.path.join(tmp, PAN, 'levels'))
    os.makedirs(os.path.join(tmp, PAN, 'packs'))
    if not post:
        with open(os.path.join(tmp, PAN, 'levels/1910/post21.json'), 'w', encoding='utf-8') as f:
            json.dump({'anchor': '', 'pairs': []}, f)
        g = os.path.join(tmp, PAN, 'levels/parking1910.py')
        s = open(g, encoding='utf-8').read().replace("return post21('\\n'.join(lines)+'\\n')", "return '\\n'.join(lines)+'\\n'")
        open(g, 'w', encoding='utf-8').write(s)
    r = subprocess.run([sys.executable, os.path.join(tmp, PAN, 'levels/parking1910.py')], cwd=tmp, capture_output=True, text=True)
    if r.returncode:
        print(r.stdout[-500:], r.stderr[-1500:])
        sys.exit('생성기 실패')
    return os.path.join(tmp, PAN, 'packs')


if not AGAIN:
    with tempfile.TemporaryDirectory() as tmp:
        out = build(tmp)
        bad = 0
        for f in FILES:
            a, b = open(os.path.join(PK, f + '.js'), 'rb').read(), open(os.path.join(out, f + '.js'), 'rb').read()
            same = a == b
            bad += not same
            print(f'{"O" if same else "X"} {f}.js {"바이트 같음" if same else f"다름({len(a)} → 다시 만들면 {len(b)} 바이트)"}')
        print('주차 원본 확인:', '통과 — parking1910.py를 다시 돌려도 고침이 그대로' if not bad else f'실패 {bad} — parking.js를 손으로 고쳤으면 --다시')
        sys.exit(1 if bad else 0)

# --다시: 사후 고침 없이 만든 것 + walk21 넣기 → 지금 parking.js 로 가는 옛/새 글자 쌍
with tempfile.TemporaryDirectory() as tmp:
    gen = open(os.path.join(build(tmp, post=False), 'parking.js'), encoding='utf-8').read()
cur = open(os.path.join(PK, 'parking.js'), encoding='utf-8').read()
w = open(os.path.join(LV, '1910/walk21.js'), encoding='utf-8').read().replace(EXPORT, '')
blk = '/*walk21:start*/' + w + 'globalThis.walk21=walk21;/*walk21:end*/\n'
if blk not in cur:
    sys.exit('parking.js 안 walk21이 levels/1910/walk21.js와 다름 — 원본 walk21.js를 먼저 맞출 것(tools/주차표시_검사.py)')
pre = cur[:cur.index(blk)]
L = 40
while gen.count(pre[-L:]) != 1:
    L += 20
anchor = pre[-L:]
k = gen.index(anchor) + len(anchor)
g2 = gen[:k] + blk + gen[k:]
a, b = g2.split('\n'), cur.split('\n')
pairs = []
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == 'equal':
        continue
    c0 = max(0, i1 - 1)
    old, new = '\n'.join(a[c0:i2 + 1]), '\n'.join(b[j1 - (i1 - c0):j2 + 1])
    p = 0
    while p < min(len(old), len(new)) and old[p] == new[p]:
        p += 1
    s = 0
    while s < min(len(old), len(new)) - p and old[-1 - s] == new[-1 - s]:
        s += 1
    lo, hi = p, len(old) - s
    while not (old[lo:hi] and g2.count(old[lo:hi]) == 1):
        if lo == 0 and hi == len(old):
            sys.exit('고친 곳 하나를 유일하게 못 짚음 — 손으로 확인')
        lo, hi = max(0, lo - 16), min(len(old), hi + 16)
    pairs.append([old[lo:hi], new[lo:len(new) - (len(old) - hi)]])
t = g2
for o, n in pairs:
    assert t.count(o) == 1
    t = t.replace(o, n)
assert t == cur, '다시 만든 고침으로 지금 parking.js가 안 나옴'
P = os.path.join(LV, '1910/post21.json')
old = json.load(open(P, encoding='utf-8')) if os.path.exists(P) else {}
json.dump({'설명': old.get('설명', ''), 'anchor': anchor, 'pairs': pairs}, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'post21.json 다시 만듦: 고친 곳 {len(pairs)}개 → 확인: python3 tools/주차원본_고침모음.py {PAN}')
