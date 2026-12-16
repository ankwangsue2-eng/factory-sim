"""Read exactly one front/profile pair per person. JPEG masks based on OneStudy.segment in R19.3."""
import os,sys,hashlib,json
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
os.chdir(Path(__file__).resolve().parent)
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(r'originals')
for folder in ('src','input','models','qa','scratch'):Path(folder).mkdir(exist_ok=True)
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
data=[]
for k in range(8):
 f=root/f'full{k+1}.jpeg'
 a=np.array(Image.open(f).convert('RGB'))
 bg=np.percentile(np.r_[a[0],a[-1]],50,axis=0)
 m=(np.max(np.abs(a-bg),axis=2)>31)
 comps,n=nd.label(m)
 boxes=sorted((x.start,x.stop,y.start,y.stop,no+1) for no,(y,x) in enumerate(nd.find_objects(comps)) if y.stop-y.start>=400)
 assert len(boxes)==8
 for j in range(4):
  num=k*4+j+1;key='%02d'%num;base=2*j
  info={};boxlist=[];stats=[]
  for d,(l,r,t,b,idx) in zip(('F','S'),boxes[base:base+2]):
   mask=comps[t:b,l:r]==idx
   pix=a[t:b,l:r]
   h,w=mask.shape
   x0=np.argmax(mask,axis=1);x1=w-1-np.argmax(mask[:,::-1],axis=1)
   spans=x1-x0;span=nd.gaussian_filter1d(spans.astype(float),3.)
   crop_hi=round(h*.585)
   e=np.argmin(np.diff(span)[round(h*.48):crop_hi])+round(h*.48)
   mid=int(w/2)
   inner=nd.binary_opening((np.min(pix[:,mid-14:mid+14],axis=2)>241),iterations=1)
   void=np.max(inner,axis=1)
   gap=np.flatnonzero((np.arange(h)>.482*h)&(nd.uniform_filter1d(void.astype(float),size=22)>.82))
   neck=.11+np.argmin(span[int(h*.11):int(h*.19)])/h
   if d=='F':
    stats=[round(h),round(neck,3),round(e/h,3),round(-np.diff(span)[e],2),round(gap[0]/h,3) if len(gap)>0 else 1.,[int(span[round(h*q)]//2) for q in [.23,.3,.40,.46,.50,.53,.55,.575,.60,.67,.73,.865,.94]]]
   info[d]=pix;info[d+'M']=mask;boxlist.append([l,t,r,b])
  src=a[min(s[1] for s in boxlist)-17:max(s[3] for s in boxlist)+17,boxlist[0][0]-7:boxlist[1][2]+7]
  Image.fromarray(src).save(f'input/{key}.jpg',quality=96,subsampling=0)
  np.savez_compressed(f'scratch/{key}.npz',**info)
  print(num,*stats)
  data.append(dict(id=num,input=f.name,sha256=sha(f),boxes=boxlist,output=key+'.jpg'))
Path('qa/sources.json').write_text(json.dumps(data,indent=1),encoding='utf8')

