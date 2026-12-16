"""Side by side validation of each final glTF. The score is silhouette overlap only."""
from probe import *
from PIL import Image,ImageDraw,ImageFont
import csv,concurrent.futures
def one(num):
 height=720
 im=scan(num,height,[0,50,90,180])
 im.save(f'scratch/probe{num}.jpg',quality=93)
 src=np.load('scratch/%02d.npz'%num)
 seen=np.array(im);bw=im.width//4
 out=[num]
 for j,k in [(0,'F'),(2,'S')]:
  source=src[k+'M'];h,w=source.shape
  mid=(np.argmax(source,1)+w-1-np.argmax(source[:,::-1],1))*.5
  low,high=(.33,.485) if k=='F' else (.3,.44)
  c=np.median(mid[round(h*low):round(h*high)])
  iy=np.rint((np.arange(height)[:,None]-4)*(h-1)/(height-8)).astype(int)
  ix=np.rint((np.arange(bw)[None,:]-bw/2)*h/(height-8)+c).astype(int)
  valid=(iy>=0)&(iy<h)&(ix>=0)&(ix<w)
  a=valid&source[np.clip(iy,0,h-1),np.clip(ix,0,w-1)]
  b=np.any(seen[:,j*bw:(j+1)*bw]!=238,axis=2)
  out.append(round(100*(a&b).sum()/(a|b).sum(),2))
 return out
def report():
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  rows=list(pool.map(one,range(1,33)))
 with open('qa/silhouette.csv','w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f);w.writerow(('ID','front_IoU_pct','side_IoU_pct'));w.writerows(rows)
 print(rows)
 for k in range(2):
  p=Image.new('RGB',(4*320,4*220),'white');pen=ImageDraw.Draw(p)
  for i in range(k*16,k*16+16):
   im=Image.open(f'scratch/probe{i+1}.jpg')
   im.thumbnail((314,211))
   p.paste(im,((i%4)*320+3,(i//4%4)*220+4))
   pen.text(((i%4)*320+4,(i//4%4)*220+5),str(i+1),'#333')
  p.save('scratch/part%d.jpg'%k,quality=93)
if __name__=='__main__':report()
