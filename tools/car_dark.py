"""줄인 차 벌에 까만 점이 뭉치나: python3 tools/car_dark.py <car_fine·car_level 결과 폴더(벌_00.png …)>
 차마다 여덟 자리(200점 칸)에서 '켜니 25 넘게 어두워져 60 아래가 된 자리'가 이어진 가장 큰 덩어리를 칸 넓이 % 로. 흰 차와 은색 차 둘 다 0.28 % 넘으면 불합격"""
import sys,glob,numpy as np
from PIL import Image
from scipy import ndimage as N
bad=[]
for f in sorted(glob.glob(sys.argv[1]+'/벌_*.png')):
  a=np.asarray(Image.open(f).convert('L')).astype(int);r=[]
  for c in range(a.shape[1]//200):
    v=[]
    for k in (0,2):
      off=a[k*200:k*200+200,c*200:c*200+200];on=a[k*200+200:k*200+400,c*200:c*200+200]
      L,n=N.label((on<60)&(off-on>25));v.append(100*max(N.sum(L>0,L,range(1,n+1)),default=0)/40000)
    r.append(float(round(min(v),2)))
  no=f[-6:-4];x=max(r);print(no,'까만 덩어리 %',r,'불합격' if x>.28 else '');bad+=[no] if x>.28 else []
if not glob.glob(sys.argv[1]+'/벌_*.png'):bad.append('사진 없음')
print('불합격',bad);sys.exit(bool(bad))
