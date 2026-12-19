"""Rasterize real footprints into short, medium and long-range ambient occlusion."""
from paths import *
from PIL import Image,ImageDraw,ImageFilter
S=2560
def screen(x,y):return (round(x*S/264),round((235.2-y)*S/235.2))
def shapes(obj):
 for z in s.get_parts(obj):
  if z.geom_type=='Polygon':yield z
def poly(draw,shape,k):
 for z in shapes(shape):
  draw.polygon([screen(x,y)for x,y in z.exterior.coords],fill=k)
base=Image.new('L',(S,S),0);draw=ImageDraw.Draw(base)
order=dict(body=231,wall=192,post=217,lean=217,tree=200,pole=187,bench=157,gas=178,sink=106,plant=133,jar=180,goods=155,park=177,stair=95,bike=143,lobby=162,shop=182,cart=146)
for k,f,z in sorted(occ,key=lambda o:order.get(o[0],0)):
 if k in order:poly(draw,z,order[k])
def blur(m,r):return np.asarray(m.filter(ImageFilter.GaussianBlur(r)),dtype=float)
near=.47*blur(base,1.05)+.315*blur(base,4.35)+.20*blur(base,12)
# Dappled shade from the projected crown accumulates softly underneath.
cover=Image.new('L',(S,S),0);draw=ImageDraw.Draw(cover)
for x,y,h,r,k,key in D['trees']:poly(draw,Point(x,y).buffer(.68*r),91)
field=255-np.minimum(244,near+.58*blur(cover,6))
Image.fromarray(field.astype('uint8')).save(p/'ao.webp',quality=86,method=6)
print('AO', (p/'ao.webp').stat().st_size)
