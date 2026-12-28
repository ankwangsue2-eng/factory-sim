#!/usr/bin/env python3
"""미디어아트관 의자 시안(retail/upper.js 의 Seat43)을 늘 켜기 — 광수가 고른 뒤 한 번.   python3 tools/seat43_on.py a|b
바꾸는 것: ① retail/upper.js · packs/retail-upper.js 의 ON ② 층 자료 floor-11F(items)·12F(below)의 옛 긴 의자 237·238 → 새 자리(한 사람에 한 줄, basis = 자리·보는 쪽)
          (packs/floor-*.js 와 src/layout20/floor-*.json 같이). 그리기는 Seat43.draw 하나가 하고, 게임은 층을 열 때 이 줄들을 그리기에서만 뺌(Seat43.floor)
그다음 손으로: node tools/people_floor.cjs 11F --make · 12F --make → node tools/packs_stamp.cjs → 커밋 →
          (cd lab/gpt/a26; python3 tools/inside26.py 11F · python3 tools/void26_dump.py <폴더> · python3 tools/void26.py <폴더>/11F) → packs_stamp → a26_gate.py --다"""
import sys,json,subprocess
from pathlib import Path
R=Path(__file__).resolve().parent.parent;A=R/'lab/gpt/a26';k=sys.argv[1];assert k in('a','b')
js="""const s=require('fs').readFileSync(process.argv[1],'utf8'),w={};new Function('window',s.slice(s.indexOf('window.Seat43='),s.indexOf('window.Upper20=')))(w);const S=w.Seat43,p=S.PLAN[process.argv[2]];console.log(JSON.stringify([p,S.seats(p)]))"""
p,seats=json.loads(subprocess.run(['node','-e',js,str(A/'packs/retail-upper.js'),k],capture_output=True,text=True,check=True).stdout)
import math
rows=[];row=lambda x,y,c,s,w,d,kind,label,n:rows.append({"room":"미디어아트관","label":label,"kind":kind,"box":[round(x-w/2,3),round(y-w/2,3),round(x+w/2,3),round(y+w/2,3)],"basis":[round(x,3),round(y,3),round(c,5),round(s,5),w,d],"h":.45,"col":p['top'],"seat":n,"new":10,"관람":True})
for x,y,a in seats:row(x,y,math.cos(math.radians(a)),math.sin(math.radians(a)),.3 if p['stones'] else .58,.3 if p['stones'] else .45,'bench','영상 보는 둥근 의자' if p['stones'] else '영상 보는 부채꼴 의자',1)
for x,y,D,an in p['stones']: # 안 앉는 쪽
    for t in range(0,360,15):
        if all(abs((t-a+540)%360-180)>=62 for a in an):c,s=math.cos(math.radians(t)),math.sin(math.radians(t));row(x+c*(D/2-.1),y+s*(D/2-.1),c,s,.2,.2,'stone43','둥근 의자 몸통',0)
def change(u,key):
    L=u[key];old=[i for i,q in enumerate(L) if q[1].get('room')=='미디어아트관' and q[1]['kind'] in('bench','stone43')];assert old,'미디어아트관 의자가 없음'
    top=max(q[0] for q in L);L[old[0]:old[0]]=[None];L[:]=[q for i,q in enumerate(L) if not(q and q[1].get('room')=='미디어아트관' and q[1]['kind'] in('bench','stone43'))]
    i=L.index(None);L[i:i+1]=[[4300+j,r] for j,r in enumerate(rows)]
for f,key in((11,'items'),(12,'below')):
    q=A/f'packs/floor-{f}F.js';s=q.read_text(encoding='utf8');i=s.index('{');d,j=json.JSONDecoder().raw_decode(s[i:]);change(d[f'unit{f}'],key)
    q.write_text(s[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+s[i+j:],encoding='utf8')
    q=A/f'src/layout20/floor-{f}F.json';d=json.loads(q.read_text(encoding='utf8'));change(d[f'unit{f}'],key);q.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')),encoding='utf8')
for q in(A/'retail/upper.js',A/'packs/retail-upper.js'):
    s=q.read_text(encoding='utf8');import re;s,n=re.subn(r"const ON='[ab]?'",f"const ON='{k}'",s);assert n==1;q.write_text(s,encoding='utf8')
print(k,'자리',len(seats),'줄',len(rows))
