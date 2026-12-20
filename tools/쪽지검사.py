#!/usr/bin/env python3
# 도안팀 쪽지(PC auto/messages/inbox) 보내기 전 검사 — 광수 12/19 (쪽지 3개 반려 + 1개 보류)
# 러너 규칙: ① "할 일:" 줄 필수(쪽지검문) ② 맨 위 줄부터 빈 줄 없이 "칸: 값" 줄들(종류·건드릴폴더·프로젝트…)이 먼저 와야 관문이 읽음
#   (포켓몬관문.read_header: 모르는 칸·"할 일"처럼 띄어쓴 칸을 만나면 거기서 멈춤) ③ 건드릴폴더 = 이름만(auto\ 로 시작 금지), 그 폴더가 PC에 있어야 함
# 쓰는 법: python3 tools/쪽지검사.py <쪽지.md> → 통과해야 보냄. 보낸 뒤 1분 안에 PC auto\log.txt 에서 쪽지 이름 줄(반려·관문 막힘) 확인.
import sys,re
KEYS={'프로젝트','칸','급함','작업등급','우선순위','담당','실행기','보낸사람','종류','알림','포켓몬','포켓몬폴더','좌우','움직임','발','이동','크기','대화ID','선행','시작시각','옛것찾기','건드릴폴더'}
t=open(sys.argv[1],encoding='utf-8').read(); lines=t.split('\n')
meta={}
for ln in lines[:24]:
    s=ln.strip()
    if not s: break
    ok=True
    for seg in [x.strip() for x in s.split('|') if x.strip()]:
        m=re.match(r'^\*{0,2}([가-힣A-Za-z0-9_]+)\*{0,2}\s*[:：]\s*(.*)$',seg)
        if not m or m.group(1) not in KEYS: ok=False; break
        meta.setdefault(m.group(1),m.group(2).strip())
    if not ok: break
bad=[]
if not any(l.startswith('할 일:') for l in lines[:12]): bad.append("'할 일:' 줄 없음")
for k in ('종류','건드릴폴더','프로젝트'):
    if not meta.get(k): bad.append(f"맨 위 칸 블록에 '{k}:' 없음(할 일 줄보다 먼저 써야 함)")
if '담당' in meta: bad.append("'담당:' 줄 금지(러너 관문: 배정기에 맡김, 12/20 19:51 보류됨)")
v=meta.get('건드릴폴더','')
if v.replace('/','\\').split('\\')[0].lower()=='auto': bad.append('건드릴폴더가 auto로 시작')
if bad: print('막힐 쪽지 —', '; '.join(bad)); sys.exit(1)
print('통과 — 건드릴폴더 PC에 있는지 확인, 보낸 뒤 1분 안에 auto\\log.txt 확인')
