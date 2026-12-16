import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Ellipse
from PIL import Image
plt.rcParams['font.family']='Noto Sans CJK JP'
def crop(p):
  im=Image.open(p); w,h=im.size
  return im.crop((0,int(h*.06),int(w*.69),h))
G=Image.open('/home/claude/review/지시서_19_9/광수지적/B3_광수지적.png')
A=crop('/tmp/old/B3_mid.png'); B=crop('/tmp/draw/B3_after.png')
fig,ax=plt.subplots(1,3,figsize=(27,12),gridspec_kw={'width_ratios':[1.05,1,1]})
def P(x,z,im):
  w,h=im.size
  return ((x-262)/19*w*0.985+w*0.012, (z+49)/22*h*0.93+h*0.035)
ax[0].imshow(G); ax[0].axis('off'); ax[0].set_title('광수 사진 (지적)',fontsize=22,weight='bold')
for a,im,t in ((ax[1],A,'고치기 전 (창고 다시 들어감)'),(ax[2],B,'고친 뒤')):
  a.imshow(im); a.axis('off'); a.set_title(t,fontsize=22,weight='bold')
  for (x,z,rw,rh,col,lab) in ((266,-42.5,5.5,4.6,'red','①'),(272,-36,10,10,'blue','②')):
    cx,cy=P(x,z,im); sx=rw/19*im.size[0]; sy=rh/22*im.size[1]
    a.add_patch(Ellipse((cx,cy),sx,sy,fill=False,ec=col,lw=4))
    a.text(cx-sx*.36,cy-sy*.36,lab,color=col,fontsize=24,weight='bold',ha='center',va='center',bbox=dict(fc='white',ec=col,pad=.15))
fig.text(.5,.04,'① 회색 \'매장 창고\' 방 없앰 → 벽 터서 매장 바닥으로 합침 (옛 화물 EV 자리 + 막다른 칸). 계산대를 그 안쪽 구석(북서)으로 옮김. B4 ORLAVIN도 거울로 똑같이. 다른 1층 매장엔 새 창고 방 없음\n② 진열: 벽 진열장 14 · 진열 테이블 9 · 낮은 받침 3 · 마네킹 무대 2(6체) · 옆면 낮은 진열 4 · 계산대 1 → 34개, 바닥 점유율 0.31 (a19 9F IT 2와 같음)',ha='center',fontsize=14)
plt.subplots_adjust(bottom=.13,top=.93,wspace=.03)
plt.savefig('/home/claude/review/지시서_19_9/B3_전후.png',dpi=100)
