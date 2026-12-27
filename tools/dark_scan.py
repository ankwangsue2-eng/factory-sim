"""칸 사진에서 '무늬 없는 새까만 큰 면'과 '새하얀 큰 면'을 숫자로: python3 tools/dark_scan.py <사진 폴더> [층…]
 밝기 62 아래·색기 없음(까만)·228 위(하얀) 가 이어진 덩어리 중 넓이 2500점(약 1.4 ㎡) 이상, 안쪽 밝기 흔들림 6 아래인 것만 셈. 길·화면 글자판은 이름을 못 가리니 자리를 보고 판단. 끝값 1 = 까만 면 있음"""
import sys,glob,os,re,numpy as np
from PIL import Image
from scipy import ndimage as N
D=sys.argv[1];F=sys.argv[2:];bad=0;tot={}
for p in sorted(glob.glob(D+'/*_칸*.jpg')):
  f,c=re.match(r'(.+)_칸(\d+)',os.path.basename(p)).groups()
  if F and f not in F or c=='00':continue
  a=np.asarray(Image.open(p).convert('RGB')).astype(float);Y=a@[.299,.587,.114];S=a.max(2)-a.min(2)
  flat=np.sqrt(np.maximum(0,N.uniform_filter(Y*Y,7)-N.uniform_filter(Y,7)**2))<4
  for nm,m in(('까만',(Y<62)&(S<9)&flat),('하얀',(Y>228)&(S<14)&flat)):
    L,n=N.label(m)
    if not n:continue
    z=N.sum(m,L,range(1,n+1))
    for i,s in enumerate(N.find_objects(L)):
      if z[i]<2500:continue
      q=L[s]==i+1;t=Y[s][q].std()
      if t>6:continue
      y,x=s;r=[int(v) for v in np.median(a[s][q],0)];tot[nm]=tot.get(nm,0)+1;tot[f+' '+nm]=tot.get(f+' '+nm,0)+1;bad|=nm=='까만'
      print(f'{f} 칸{c} {nm} ({x.start}~{x.stop},{y.start}~{y.stop}) 넓이 {int(z[i])} 색 {r}')
print('합계',tot);sys.exit(int(bad))
