#!/usr/bin/env python3
"""버전표(ver.js) 만들기 — 폰이 바뀐 js만 새로 받게(광수 12/12 18:53 '시뮬레이션 창이 뜨는 게 늦어').

전에는 js마다 ?v=5분 번호(window.__V)를 붙여 5분마다 전부(약 0.9 MB) 새로 받았음.
이제 index.html은 ver.js(매번 새로 받는 작은 표)를 먼저 읽고, js마다 ?v=<파일 내용 해시 8자리>를 붙임
→ 파일이 바뀌면 바로 새 것, 안 바뀌면 폰에 있는 것 그대로(캐시). 표에 없는 파일은 옛 방식(5분 번호)으로 동작.
ver.js는 처음 쓸 js를 한꺼번에 미리 받기(preload) — 하나씩 차례로 받던 것을 병렬로.

쓰는 법(저장소 맨 위에서):
  python3 tools/vstamp.py          # ver.js 새로 씀 (js를 고쳤으면 커밋 전에)
  python3 tools/vstamp.py --check  # 커밋된 내용(HEAD)과 ver.js가 맞나 — 틀리면 종료코드 1 (worklock.py check가 push 때 부름)
"""
import hashlib, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = 'ver.js'


def order(get):
    """index.html에서 __js('x.js') 순서 그대로 = 처음에 읽는 js."""
    s = (get('index.html') or b'').decode('utf-8')
    names = re.findall(r"(?:__js|__mod)\('([\w./-]+\.js)'\)", s)
    seen = []
    for n in names:
        if n not in seen:
            seen.append(n)
    return seen


def files(get):
    """표에 넣을 파일: 처음 읽는 js + 층 자료 dept/*.js(고른 층만 그때 읽음)."""
    first = order(get)
    if get is head:
        ls = subprocess.run(['git', 'ls-tree', '--name-only', 'HEAD', 'dept/'], cwd=ROOT, capture_output=True, text=True).stdout.split()
        extra = sorted(f for f in ls if f.endswith('.js'))
    else:
        extra = sorted('dept/' + f for f in os.listdir(os.path.join(ROOT, 'dept')) if f.endswith('.js')) if os.path.isdir(os.path.join(ROOT, 'dept')) else []
    return first, [f for f in extra if f not in first]


def h(data):
    return hashlib.md5(data).hexdigest()[:8]


def render(get):
    first, extra = files(get)
    rows = []
    for n in first + extra:
        d = get(n)
        if d is not None:
            rows.append(f'"{n}":"{h(d)}"')
    pre = ','.join(f'"{n}"' for n in first if get(n) is not None)
    return ('/* 자동 생성 — python3 tools/vstamp.py (손으로 고치지 말 것). js 내용이 바뀔 때만 번호가 바뀜 → 폰은 바뀐 파일만 새로 받음.\n'
            '   index.html이 매번 새로 읽음(?t=지금). 처음 쓸 js는 여기서 한꺼번에 미리 받기(preload, 병렬). */\n'
            'window.__VER={\n' + ',\n'.join(rows) + '\n};\n'
            '(function(){try{const P=[' + pre + '];const hd=document.head;P.forEach(n=>{const l=document.createElement("link");l.rel="preload";l.as="script";l.href=window.__js(n);hd.appendChild(l)})}catch(e){}})();\n')


def disk(n):
    p = os.path.join(ROOT, n)
    return open(p, 'rb').read() if os.path.isfile(p) else None


def head(n):
    r = subprocess.run(['git', 'show', 'HEAD:' + n], cwd=ROOT, capture_output=True)
    return r.stdout if r.returncode == 0 else None


def main(a):
    if a and a[0] == '--check':
        want = render(head)
        have = head(OUT)
        if have is None or have.decode('utf-8') != want:
            print('ver.js가 낡음(js를 고쳤는데 버전표를 안 고침) → python3 tools/vstamp.py 하고 ver.js 커밋한 뒤 다시 push')
            return 1
        print('버전표 확인 통과')
        return 0
    s = render(disk)
    open(os.path.join(ROOT, OUT), 'w', encoding='utf-8').write(s)
    print(f'ver.js 씀: {s.count(chr(10)) - 4}개 파일')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
