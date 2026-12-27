#!/usr/bin/env python3
"""켬/끔 그림(tools/fine_look.py 가 만든 '끔 | 켬 | 다른 곳')에서 덩어리로 바뀐 자리 찾기: python3 tools/fine_blobs.py <나올 그림.png> <그림…>
한 점씩 흩어진 차이는 눈에 안 띄지만 뭉친 차이는 까만 틈·구멍으로 보임(12/27 2층 곡선 매대 앞판). 3×3 평균 빛깔이 18 넘게 다른 이웃 점이 6개 넘게 이어진 곳을 큰 차례로 적고, 큰 것부터 크게 잘라 붙임(왼쪽 끔, 오른쪽 켬)"""
import sys
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import label,uniform_filter
out,*files=sys.argv[1:];hit=[]
for f in files:
  im=Image.open(f).convert('RGB');w=im.width//3;a=np.asarray(im).astype(float);A,B=a[:,:w],a[:,w:2*w]
  d=np.abs(uniform_filter(A,(3,3,0))-uniform_filter(B,(3,3,0))).max(2);l,n=label(d>18,np.ones((3,3)))
  if not n:continue
  c=np.bincount(l.ravel(),d.ravel())[1:];k=np.bincount(l.ravel())[1:];top=[i for i in np.argsort(-c)[:40] if k[i]>=6]
  print(f,'뭉친 곳',int((k>=6).sum()),flush=True)
  for i in top[:12]:
    y,x=[int(v.mean()) for v in np.where(l==i+1)];hit.append((c[i],f,x,y,int(k[i])));print('  ',int(k[i]),'점',x,y)
hit.sort(reverse=True);hit=hit[:40];S=60;Z=4;W=Image.new('RGB',(4*(2*S*Z+8),((len(hit)+3)//4)*(S*Z+8) or 1),'red')
for i,(c,f,x,y,k) in enumerate(hit):
  im=Image.open(f).convert('RGB');w=im.width//3;x0=min(max(0,x-S//2),w-S);y0=min(max(0,y-S//2),im.height-S);X=(i%4)*(2*S*Z+8);Y=(i//4)*(S*Z+8)
  for j in (0,1):W.paste(im.crop((j*w+x0,y0,j*w+x0+S,y0+S)).resize((S*Z,S*Z),0),(X+j*S*Z,Y))
  t=f.split('/')[-1];ImageDraw.Draw(W).text((X+3,Y+2),t.encode('ascii','replace').decode()+f' {x},{y} {k}',fill=(255,0,0))
W.save(out)
