#!/usr/bin/env python3
"""유리 안 실내 자료(packs/inside-<층>.bin) 칸 자리 검사 — 브라우저 없이.
index.html readInside 와 같은 순서로 읽어: 큰 모형 → 방향 표 → 그림 칸 → 안쪽 유리(맨 끝, 끝에서 거꾸로 셈) → 글(JSON).
칸이 어긋나면 유리 난간이 깨져 마당에 반투명 조각으로 뜸(12/25 7·15층). 어긋남·범위 밖 번호·터무니없이 큰 세모를 셈."""
import gzip,struct,json,glob,sys,os
import numpy as np
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','lab/gpt/a26')
bad=0
for f in sorted(glob.glob(A+'/packs/inside-*.bin')):
    b=gzip.decompress(open(f,'rb').read());name=os.path.basename(f);msg=[]
    magic,V,F,k,n=struct.unpack_from('<IIIfI',b,0)
    if magic!=0x36324e49:print('X',name,'형식');bad+=1;continue
    J=json.loads(b[-n:].decode());art=J.get('art');gl=J.get('glass')
    o=32+((V*6+3)&~3);o+=(V*3+3)&~3;ix=np.frombuffer(b,'<u2' if V<65536 else '<u4',F*3,o)
    if len(ix) and ix.max()>=V:msg.append('큰 모형 번호가 범위 밖')
    o+=F*3*(2 if V<65536 else 4);end=len(b)-n
    if J.get('side'):o=(((o+3)&~3)+F+3)&~3 # 방향 표(세모마다 1바이트)
    if art or gl:o=(o+3)&~3
    if art:
        v,ff=art;o=(o+v*6+3)&~3;o+=v*4;o=(o+v+3)&~3;ai=np.frombuffer(b,'<u2' if v<65536 else '<u4',ff*3,o)
        if len(ai) and ai.max()>=v:msg.append('그림 칸 번호가 범위 밖')
        o+=ff*3*(2 if v<65536 else 4)
    g0=end
    if gl:
        v,ff=gl;g0=end-((v*6+3)&~3)-((ff*6+3)&~3)
        q=np.frombuffer(b,'<i2',v*3,g0).reshape(-1,3)*k;gi=np.frombuffer(b,'<u2',ff*3,g0+((v*6+3)&~3)).reshape(-1,3)
        if gi.max()>=v:msg.append('유리 번호가 범위 밖')
        else:
            t=q[gi];e=(t.max(1)-t.min(1)).max(1)
            if (e>15).any():msg.append(f'유리 세모 {int((e>15).sum())}개가 15 m 넘음')
    if not 0<=g0-o<4:msg.append(f'칸 자리 어긋남 {g0-o} 바이트')
    if msg:bad+=1
    print(('X ' if msg else 'O ')+name,' · '.join(msg))
H=open(A+'/index.html').read()
if 'o+=v*6+3&~3 // 칸 길이만큼만' not in H:print('X index.html 유리 번호 칸을 칸 길이만큼만 넘기지 않음');bad+=1
print(f'어긋남 {bad}건');sys.exit(1 if bad else 0)
