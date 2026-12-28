#!/usr/bin/env python3
"""유리 안 실내 자료(packs/inside-<층>.bin) 칸 자리 검사 — 브라우저 없이.
index.html readInside 와 같은 순서로 읽어: 큰 모형 → 방향 표 → 그림 칸 → 안쪽 유리(맨 끝, 끝에서 거꾸로 셈) → 글(JSON).
'-open' 자료(12/27)는 다른 꼴 — 12층 통 공간 아래로 보이는 11층 속(만드는 곳 lab/gpt/a26/tools/void26.py, 읽는 곳 index.html ceil12). 아래 opened 가 따로 봄.
칸이 어긋나면 유리 난간이 깨져 마당에 반투명 조각으로 뜸(12/25 7·15층). 어긋남·범위 밖 번호·터무니없이 큰 세모를 셈."""
import gzip,struct,json,glob,re,sys,os
import numpy as np
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','lab/gpt/a26')
H=open(A+'/index.html',encoding='utf-8').read()
def opened(b):
    """ON26 꼴: [표식, 점 수, 세모 수] → 자리(정수 3개, 1/300 m) → 색(3바이트) → 세모 번호(4바이트). 끝이 딱 맞아야 함"""
    msg=[];_,V,F=struct.unpack_from('<III',b,0);c=12+((V*6+3)&~3);i=c+((V*3+3)&~3)
    if not V or not F or i+F*12!=len(b):return [f'칸 자리 어긋남 {len(b)-i-F*12} 바이트']
    q=np.frombuffer(b,'<i2',V*3,12).reshape(-1,3)/300;t=np.frombuffer(b,'<u4',F*3,i).reshape(-1,3)
    if t.max()>=V:return ['세모 번호가 범위 밖']
    e=np.ptp(q[t],axis=1).max(1)
    if (e>13).any():msg.append(f'세모 {int((e>13).sum())}개가 13 m 넘음(통 공간보다 큼)')
    if not np.frombuffer(b,'u1',V*3,c).any():msg.append('색이 모두 까만색')
    # 자리: 통 공간 두 곳(index.html OPEN26) 둘레 1.5 m, 11층 바닥~천장 안
    m=re.search(r"OPEN26=(\[\[\[.*?\]\]\])",H);R=[r[0] for r in json.loads(re.sub(r'(?<![\d])\.(\d)',r'0.\1',m[1]))] if m else []
    x,y=q[:,0],-q[:,2];into=np.zeros(V,bool)
    for x0,y0,x1,y1 in R:into|=(x>x0-1.5)&(x<x1+1.5)&(y>y0-1.5)&(y<y1+1.5)
    if not R:msg.append('index.html 에서 OPEN26 을 못 찾음')
    elif not into.all():msg.append(f'통 공간 밖에 나간 점 {int((~into).sum())}개')
    for r in R:
        if not ((x>r[0])&(x<r[2])&(y>r[1])&(y<r[3])).any():msg.append(f'통 공간 {r} 안이 빔')
    if q[:,1].min()<-.5 or q[:,1].max()>4.3:msg.append(f'높이 {q[:,1].min():.2f}~{q[:,1].max():.2f} m 가 한 층(-0.5~4.3)을 벗어남')
    return msg
bad=0
for f in sorted(glob.glob(A+'/packs/inside-*.bin')):
    b=gzip.decompress(open(f,'rb').read());name=os.path.basename(f);msg=[]
    if name.endswith('-open.bin'):
        msg=opened(b) if b[:4]==b'ON26' else ['형식(ON26 아님)']
        if f"packs/{name}?v=" not in H or 'id!==0x36324e4f' not in H:msg.append('index.html 이 이 꼴로 읽지 않음')
        if msg:bad+=1
        print(('X ' if msg else 'O ')+name,' · '.join(msg));continue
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
if 'o+=v*6+3&~3 // 칸 길이만큼만' not in H:print('X index.html 유리 번호 칸을 칸 길이만큼만 넘기지 않음');bad+=1
print(f'어긋남 {bad}건');sys.exit(1 if bad else 0)
