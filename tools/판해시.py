#!/usr/bin/env python3
"""ChatGPT 판(lab/gpt/aN) 파일 해시 다시 잡기·확인 — Duet D14 (2026-12-20)

왜: lab/gpt/a24/tools/check19.py 는 a19 납품 때 해시를 손으로 박아 둔 검사(index.html·parking.js·report/ 시험 기록).
   a20~a24에서 파일을 많이 고쳤고 report/ 폴더도 안 따라와서 a24에선 늘 실패함 → 해시를 손으로 박지 않고 명령으로 다시 뽑음.

쓰는 법(저장소 맨 위)
  python3 tools/판해시.py a24 --잡기   # 지금 파일들로 기준을 다시 뽑아 lab/gpt/a24/checks/해시.json 에 씀(광수·부장이 '이 판 OK' 한 뒤에)
  python3 tools/판해시.py a24          # 확인: 기준과 다른 파일·없어진 파일·새 파일 표 + check19에서 a24에도 맞는 검사(상품 그림판 catalogue)
대상: index.html, packs/*.js, src/layout20/*.json, retail/catalogue.json, retail/plates/*.webp
끝 코드: 확인 때 다른 것·없는 것이 있으면 1(새 파일은 경고만)
"""
import sys, os, json, hashlib, glob

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
PAN = args[0] if args else 'a24'
A = os.path.join(ROOT, 'lab/gpt', PAN)
OUT = os.path.join(A, 'checks/해시.json')
PATS = ['index.html', 'packs/*.js', 'src/layout20/*.json', 'retail/catalogue.json', 'retail/plates/*.webp']


def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()


def now():
    out = {}
    for pat in PATS:
        for p in sorted(glob.glob(os.path.join(A, pat))):
            out[os.path.relpath(p, A)] = sha(p)
    return out


def catalogue():
    """check19 첫 부분 중 a24에도 뜻 있는 것: 그림판 해시 = catalogue 값, 그림 열쇠 겹침 0. 그림판·팩이 없는 묶음은 경고(5층 위는 화면에서 안 씀)."""
    c = json.load(open(os.path.join(A, 'retail/catalogue.json'), encoding='utf-8-sig'))
    bad, warn, ids = [], [], set()
    for k, q in c['index'].items():
        p = os.path.join(A, 'retail/plates', k + '.webp')
        if not os.path.exists(p): warn.append(f'그림판 없음 {k}(팩 {"있음" if os.path.exists(os.path.join(A, "packs", k + ".js")) else "없음"})')
        elif sha(p) != q['sha256']: bad.append(f'그림판 해시가 catalogue와 다름 {k}')
        for i in q['keys']:
            if i in ids: bad.append(f'그림 열쇠 겹침 {i}')
            ids.add(i)
    return bad, warn, len(c['index']), len(ids)


if '--잡기' in sys.argv:
    cur = now()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump({'판': PAN, '설명': '기준 해시 — python3 tools/판해시.py ' + PAN + ' --잡기 로 다시 뽑음(손으로 고치지 말 것)', 'files': cur},
              open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(f'기준 다시 잡음: 파일 {len(cur)}개 → {os.path.relpath(OUT, ROOT)}')
    sys.exit(0)

bad, warn, nplate, nkey = catalogue()
print(f'== {PAN} 상품 그림판(catalogue): 그림판 {nplate} · 그림 열쇠 {nkey}')
for b in bad: print('  X', b)
for w in warn: print('  경고', w)
if not os.path.exists(OUT):
    print(f'기준 없음 — 먼저 python3 tools/판해시.py {PAN} --잡기')
    sys.exit(1 if bad else 0)
base = json.load(open(OUT, encoding='utf-8'))['files']
cur = now()
chg = [k for k in base if k in cur and cur[k] != base[k]]
gone = [k for k in base if k not in cur]
new = [k for k in cur if k not in base]
print(f'== {PAN} 기준({os.path.relpath(OUT, ROOT)}) 대조: 파일 {len(base)} · 바뀜 {len(chg)} · 없어짐 {len(gone)} · 새로 생김 {len(new)}')
for k in chg: print('  X 바뀜', k)
for k in gone: print('  X 없어짐', k)
for k in new: print('  경고 새 파일', k)
sys.exit(1 if (bad or chg or gone) else 0)
