#!/usr/bin/env python3
"""미디어아트관 정면 스크린·의자(retail/upper.js 의 Seat43)을 늘 켜기 — 광수가 고른 뒤 한 번.   python3 tools/seat43_on.py a|b
바꾸는 것: ① retail/upper.js · packs/retail-upper.js 의 ON ② 층 자료 floor-11F(items)·12F(below)의 옛 긴 의자 237·238 → 새 자리(한 사람에 한 줄, basis = 자리, 남쪽 봄)
          (packs/floor-*.js 와 src/layout20/floor-*.json 같이). 그리기는 Seat43.draw 하나가 하고, 게임은 층을 열 때 이 줄들을 그리기에서만 뺌(Seat43.floor)
그다음 손으로: node tools/people_floor.cjs 11F --make · 12F --make → node tools/packs_stamp.cjs → 커밋 →
          (cd lab/gpt/a26; python3 tools/inside26.py 11F · python3 tools/void26_dump.py <폴더> · python3 tools/void26.py <폴더>/11F) → packs_stamp → a26_gate.py --다"""
import sys,json,subprocess
from pathlib import Path
R=Path(__file__).resolve().parent.parent;A=R/'lab/gpt/a26';k=sys.argv[1];assert k in('a','b')
js="""const s=require('fs').readFileSync(process.argv[1],'utf8'),w={};new Function('window',s.slice(s.indexOf('window.Seat43='),s.indexOf('window.Upper20=')))(w);const S=w.Seat43,p=S.PLAN[process.argv[2]];console.log(JSON.stringify([p,S.seats(p)]))"""
p,seats=json.loads(subprocess.run(['node','-e',js,str(A/'packs/retail-upper.js'),k],capture_output=True,text=True,check=True).stdout)
rows=[{"room":"미디어아트관","label":"영상 보는 긴 의자(등받이, 정면 스크린)","kind":"bench","box":[round(x-.29,3),round(y-.29,3),round(x+.29,3),round(y+.29,3)],"basis":[round(x,3),round(y,3),0,-1,.58,.58],"h":.42,"col":"#6F7A90","seat":1,"new":10,"관람":True} for x,y in seats]
def change(u,key):
    L=u[key];old=[i for i,q in enumerate(L) if q[1].get('room')=='미디어아트관' and q[1]['kind']=='bench'];assert old,'미디어아트관 의자가 없음'
    top=max(q[0] for q in L);L[old[0]:old[0]]=[None];L[:]=[q for i,q in enumerate(L) if not(q and q[1].get('room')=='미디어아트관' and q[1]['kind']=='bench')]
    i=L.index(None);L[i:i+1]=[[4300+j,r] for j,r in enumerate(rows)]
for f,key in((11,'items'),(12,'below')):
    q=A/f'packs/floor-{f}F.js';s=q.read_text(encoding='utf8');i=s.index('{');d,j=json.JSONDecoder().raw_decode(s[i:]);change(d[f'unit{f}'],key)
    q.write_text(s[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+s[i+j:],encoding='utf8')
    q=A/f'src/layout20/floor-{f}F.json';d=json.loads(q.read_text(encoding='utf8'));change(d[f'unit{f}'],key);q.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')),encoding='utf8')
for q in(A/'retail/upper.js',A/'packs/retail-upper.js'):
    s=q.read_text(encoding='utf8');import re;s,n=re.subn(r"const ON='[ab]?'",f"const ON='{k}'",s);assert n==1;q.write_text(s,encoding='utf8')
print(k,'자리',len(seats))
