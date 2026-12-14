#!/usr/bin/env python3
"""고칠 것 모으기 매크로 (광수 12/15 02:39~02:40 "고칠 것 다 매크로로 넣어 놓고, 규칙으로 까먹지 않게").

광수가 말한(사진 포함) 고칠 것을 바로 lab/gpt/in/R<차>/고칠것.md 맨 아래 '모은 것' 표에 한 줄씩 넣는다.
한 곳 고침이 아니라 건물 전체 공통 규칙으로 적는다. ChatGPT에는 최종판 때 '전 층 공통 규칙'으로 한 번에 보내 모든 층을 균일하게 (광수 12/15 02:41).

쓰는 법
  python3 tools/고칠것.py add "<고칠 것 한 줄>" --종류 규칙|세부 [--회의 <회의 폴더>]
    디자인·공간 모양(재질·가구·마감·색·방 용도)이 들어가면 --회의 폴더(회의결과.md + 그림)가 없으면 넣지 않음 [--차 16] [--사진 파일 ...] [--근거 "회의결과 경로 등"]
    규칙 = 건물 전체에 똑같이 적용할 공통 규칙(층 보기 방식 등) / 세부 = 그 한 곳만 고치는 자잘한 것(광수 12/15 02:44)
  python3 tools/고칠것.py list [--차 16]      # 아직 안 보낸 것
  python3 tools/고칠것.py sent --차 16        # ChatGPT에 보낸 뒤: 전부 '보냄' 표시
차를 안 주면 lab/gpt/in/ 에서 가장 큰 R번호(모으는 중인 차)를 씀.
"""
import sys, os, re, shutil, argparse, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN = os.path.join(ROOT, 'lab', 'gpt', 'in')
HEAD = '\n## 모은 것 (tools/고칠것.py)\n| 번호 | 때 | 종류 | 고칠 것 | 사진 | 근거 | 상태 |\n|---|---|---|---|---|---|---|\n'

def latest():
    ns = [int(m.group(1)) for d in os.listdir(IN) if (m := re.fullmatch(r'R(\d+)', d))]
    return max(ns)

def path(n):
    d = os.path.join(IN, f'R{n}'); os.makedirs(d, exist_ok=True)
    f = os.path.join(d, '고칠것.md')
    if not os.path.exists(f):
        open(f, 'w').write(f'# {n}차 고칠 것\n\n> 모아 두고, 큰 기능이 끝난 뒤 마지막에 한 번에 ChatGPT에 보냄 (광수 12/15 02:39)\n')
    t = open(f).read()
    if '## 모은 것' not in t:
        open(f, 'a').write(HEAD)
    return d, f

def rows(t):
    return [l for l in t.split('## 모은 것', 1)[1].splitlines() if re.match(r'\|\s*\d+\s*\|', l)]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('cmd', choices=['add', 'list', 'sent']); ap.add_argument('text', nargs='?')
    ap.add_argument('--차', dest='n', type=int); ap.add_argument('--사진', dest='photos', nargs='*', default=[]); ap.add_argument('--근거', dest='why', default=''); ap.add_argument('--종류', dest='kind', choices=['규칙','세부']); ap.add_argument('--회의', dest='meet', default='')
    a = ap.parse_args(); n = a.n or latest(); d, f = path(n); t = open(f).read()
    if a.cmd == 'add':
        if not a.text: sys.exit('고칠 것 글이 없음')
        if not a.kind: sys.exit('--종류 규칙|세부 를 꼭 주세요')

        DESIGN=['휴게실','인테리어','재질','재료','가구','마감','디자인','라운지','카페','매장','바닥','벽지','조명','색','소파','꾸미','방으로','공간으로']
        if any(w in a.text for w in DESIGN):
            ok=False
            if a.meet and os.path.isdir(a.meet):
                fs=os.listdir(a.meet); ok=('회의결과.md' in fs) and any(f.lower().endswith(('.jpg','.jpeg','.png','.webp')) for f in fs)
            if not ok:
                sys.exit('디자인·공간 모양이 들어간 고칠 것이에요 → 먼저 tools/meeting.py 전문가 회의 + 안마다 그림(제미나이)을 만들고 광수 OK를 받은 뒤, --회의 <회의 폴더(회의결과.md·그림 있음)>로 넣으세요. (RULES 3장 회의 규칙, 광수 12/15 08:39)')
        k = len(rows(t)) + 1; ph = []
        for p in a.photos:
            if not os.path.exists(p): sys.exit(f'사진 없음: {p}')
            os.makedirs(os.path.join(d, '사진'), exist_ok=True)
            name = f'{k:02d}_' + os.path.basename(p); shutil.copy(p, os.path.join(d, '사진', name)); ph.append(f'사진/{name}')
        now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime('%m/%d %H:%M')
        line = f"| {k} | {now} | {a.kind} | {a.text.replace('|','/')} | {' '.join(ph) or '-'} | {(a.why+(' 회의:'+a.meet if a.meet else '')).replace('|','/') or '-'} | 모음 |\n"
        open(f, 'a').write(line if t.endswith('\n') else '\n' + line)
        print(f'R{n} 고칠것 {k}번 넣음: {a.text}')
    elif a.cmd == 'list':
        r = [l for l in rows(t) if l.rstrip().endswith('모음 |')]
        print(f'R{n} 안 보낸 고칠 것 {len(r)}개'); print('\n'.join(r))
    else:
        open(f, 'w').write(t.split('## 모은 것', 1)[0] + '## 모은 것' + t.split('## 모은 것', 1)[1].replace('| 모음 |', '| 보냄 |'))
        print(f'R{n} 전부 보냄 표시')
main()
