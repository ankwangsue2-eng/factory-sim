"""칸 사진에서 '무늬 없는 새까만 큰 면'과 '새하얀 큰 면'을 숫자로: python3 tools/dark_scan.py <사진 폴더> [층…]      (칸 사진 = cells_look·ci_shoot 의 780×1688)
 밝기 62 아래·색기 없음(까만)·228 위(하얀) 가 이어진 덩어리 중 넓이 2500점(약 1.9 ㎡) 이상, 안쪽 밝기 흔들림 6 아래인 것만 셈.
 원래 까만 자리(영화관 의자 밑·쇼룸 바닥·아스팔트처럼 눈으로 보고 둔 것)는 tools/dark_base.json 에 적어 두고 뺌. 다시 적기: --적기 (사진을 눈으로 본 뒤에만). 끝값 1 = 새 까만 면 있음"""
import sys,glob,os,re,json,numpy as np
from PIL import Image
from scipy import ndimage as N
BASE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'dark_base.json')
def blobs(a):
  Y=a@[.299,.587,.114];S=a.max(2)-a.min(2);flat=np.sqrt(np.maximum(0,N.uniform_filter(Y*Y,7)-N.uniform_filter(Y,7)**2))<4;r=[]
  for nm,m in(('까만',(Y<62)&(S<9)&flat),('하얀',(Y>228)&(S<14)&flat)):
    L,n=N.label(m)
    if not n:continue
    z=N.sum(m,L,range(1,n+1))
    for i,s in enumerate(N.find_objects(L)):
      if z[i]<2500:continue
      q=L[s]==i+1
      if Y[s][q].std()>6:continue
      r.append((nm,int(z[i]),(s[1].start,s[1].stop,s[0].start,s[0].stop),[int(v) for v in np.median(a[s][q],0)]))
  return r
def known(f,c,box,col,B=[]):
  if not B:B.append(json.load(open(BASE)) if os.path.exists(BASE) else {})
  x0,x1,y0,y1=box # 적어 둔 자리와 넓이 60 % 넘게 겹치고 색이 14 안이면 원래 것
  for (a0,a1,b0,b1),k in B[0].get(f'{f} {int(c):02d}',[]):
    w=max(0,min(x1,a1+12)-max(x0,a0-12))*max(0,min(y1,b1+12)-max(y0,b0-12))
    if w>.6*(x1-x0)*(y1-y0) and max(abs(u-v) for u,v in zip(k,col))<14:return True
  return False
if __name__=='__main__':
  A=[a for a in sys.argv[1:] if a!='--적기'];put='--적기' in sys.argv;D=A[0];F=A[1:];new=0;old=0;W={}
  for p in sorted(glob.glob(D+'/*_칸*.jpg')):
    g=re.match(r'([B\d]+F?)_칸(\d+)\.jpg$',os.path.basename(p))
    if not g:continue
    f,c=g.groups()
    if F and f not in F or c=='00':continue
    for nm,z,box,col in blobs(np.asarray(Image.open(p).convert('RGB')).astype(float)):
      if nm=='까만':
        if put:W.setdefault(f'{f} {c}',[]).append([box,col]);continue
        if known(f,c,box,col):old+=1;continue
        new+=1
      print(f'{f} 칸{c} {nm} {box} 넓이 {z} 색 {col}')
  if put:
    B=json.load(open(BASE)) if os.path.exists(BASE) else {};[B.setdefault(k,[]).extend(r for r in v if r not in B[k]) for k,v in W.items() if B.setdefault(k,[]) is not None];json.dump(B,open(BASE,'w'),ensure_ascii=False,separators=(',',':'));print('적음',sum(map(len,W.values())))
  print('새 까만 면',new,'· 원래 까만 자리',old);sys.exit(int(new>0))
