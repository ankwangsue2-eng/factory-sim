#!/usr/bin/env python3
# 팀 쉼 검사 — 도안팀·Duet이 일 없이 놀고 있는지 기계가 잡는다 (광수 12/20 21:14 "쉬는 걸 매크로로 만들어서 쉬지 않게")
# 부장 확인 예약(5분마다)은 맨 먼저 이걸 돌린다. 종료 코드 0 = 둘 다 일하는 중, 1 = 누가 쉼(할 일이 출력됨).
# 쓰는 법:
#   1) PC 기록 받기: device_stage_files C:\Users\rhkdt\Desktop\포켓몬\auto\log.txt
#   2) python3 tools/팀쉼검사.py [--log /mnt/user-data/uploads/포켓몬/auto/log.txt] [--now "12-20 21:15"]
# 판정:
#   도안팀: 마지막 '일 시작(착수):' 뒤에 '일 끝:'이 있으면 = 쉼(유휴). 쉼이면 docs/doan/대기쪽지/ 의 맨 앞 쪽지를 보내라고 출력.
#           대기쪽지가 0개면 '새 쪽지 만들기'(tools/brief.py)를 출력. 일 중이어도 대기쪽지가 1개 미만이면 미리 하나 만들어 두라고 출력.
#   Duet:   docs/duet/할일목록.md 표에서 '대기' 줄이 2개 미만이면 = 새 줄 넣기. '하는 중' 줄이 없고 대기도 0이면 = 쉼.
#           '하는 중(Duet, 12/20 HH:MM)'이 90분 넘으면 = 막혔는지 확인.
import os, re, sys, glob, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
def opt(name, default=None):
    if name in args:
        i = args.index(name); return args[i+1]
    return default
LOG = opt('--log', '/mnt/user-data/uploads/포켓몬/auto/log.txt')
now_s = opt('--now')
now = datetime.datetime.strptime('2026-'+now_s, '%Y-%m-%d %H:%M') if now_s else datetime.datetime.utcnow()+datetime.timedelta(hours=9)
problems = []; notes = []

def t_of(line):
    m = re.match(r'\[(\d\d-\d\d \d\d:\d\d):\d\d\]', line)
    return datetime.datetime.strptime(str(now.year)+'-'+m.group(1), '%Y-%m-%d %H:%M') if m else None

# ---------- 도안팀 ----------
queue = sorted(glob.glob(os.path.join(ROOT, 'docs/doan/대기쪽지/*.md')))
if not os.path.exists(LOG):
    problems.append(f'도안팀: PC 기록 {LOG} 없음 → device_stage_files 로 auto\\log.txt 먼저 받기')
else:
    last_start = last_end = None; last_start_name = ''
    with open(LOG, encoding='utf-8', errors='replace') as f:
        for ln in f:
            if '일 시작(착수):' in ln:
                last_start = t_of(ln); last_start_name = ln.split('일 시작(착수):')[1].split('(')[0].strip()
            elif '] 일 끝:' in ln:
                last_end = t_of(ln)
    if last_start and (not last_end or last_end < last_start):
        notes.append(f'도안팀: 일하는 중 — {last_start_name} ({last_start:%H:%M} 시작)')
        if len(queue) < 1:
            notes.append('도안팀: 다음 쪽지가 미리 없음 → 지금 하나 만들어 docs/doan/대기쪽지/ 에 넣어 둘 것(끝나자마자 보냄)')
    else:
        since = f'{last_end:%m-%d %H:%M}부터' if last_end else ''
        if queue:
            problems.append(f'도안팀: 쉼({since}) → 대기쪽지 {os.path.basename(queue[0])} 를 PC auto\\messages\\inbox\\ 로 보내고(device_commit_files) docs/doan/보낸쪽지/ 로 옮기기')
        else:
            problems.append(f'도안팀: 쉼({since}) + 대기쪽지 0개 → tools/brief.py 도안팀 ... 로 쪽지 만들어 바로 보내기(쪽지검사.py 통과 후)')

# ---------- Duet ----------
p = os.path.join(ROOT, 'docs/duet/할일목록.md')
rows = [l for l in open(p, encoding='utf-8') if re.match(r'^\| D\d+ \|', l)]
head = ''.join(open(p, encoding='utf-8').readlines()[:8])
mstop = re.search(r'크레딧 멈춤\((\d\d)-(\d\d) (\d\d):(\d\d)[^)]*\)[^\n]*?다시 = (\d\d)-(\d\d) (\d\d):(\d\d)', head)
duet_paused = False
if mstop:
    back = datetime.datetime(now.year, int(mstop.group(5)), int(mstop.group(6)), int(mstop.group(7)), int(mstop.group(8)))
    if now < back:
        duet_paused = True
        notes.append(f'Duet: 크레딧 멈춤 — {back:%m-%d %H:%M}까지 쉼(정상, 일 넣지 말 것)')
wait = [r for r in rows if r.split('|')[2].strip().startswith('대기')]
doing = [r for r in rows if r.split('|')[2].strip().startswith('하는 중')]
if duet_paused:
    pass
elif doing:
    st = doing[0].split('|')[2].strip()
    notes.append(f'Duet: {doing[0].split("|")[1].strip()} {st}')
    m = re.search(r'(\d\d)/(\d\d) (\d\d):(\d\d)', st)
    if m and now:
        t = datetime.datetime(now.year, int(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4)))
        if (now - t).total_seconds() > 90*60:
            problems.append(f'Duet: {doing[0].split("|")[1].strip()} 90분 넘음 → 곁가지 커밋 확인, 막혔으면 줄에 막힘 적혀 있는지')
if duet_paused:
    pass
elif not doing and not wait:
    problems.append('Duet: 쉼(하는 중·대기 0) → 할일목록에 새 줄 2개 넣고 push')
elif len(wait) < 2:
    problems.append(f'Duet: 대기 {len(wait)}줄뿐 → 새 줄 넣어 대기 2줄 이상으로(Duet은 10분마다 가져감)')
else:
    notes.append(f'Duet: 대기 {len(wait)}줄')

for n in notes: print('  ', n)
if problems:
    print('★ 쉬는 팀 있음 — 지금 바로:')
    for q in problems: print('  -', q)
    sys.exit(1)
print('OK — 도안팀·Duet 둘 다 일 있음')
