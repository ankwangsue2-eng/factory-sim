from mh import *
def raster(xy,f,w,h,z=None):
 # project raster with sorted tile lists
 pts=xy[f]
 x0,y0=np.maximum(0,np.ceil(pts.min(1)).astype(int)).T
 x1,y1=np.minimum((w-1,h-1),np.floor(pts.max(1)).astype(int)).T
 ww=(x1-x0+1).clip(min=0);hh=(y1-y0+1).clip(min=0)
 n=ww*hh;cum=n.cumsum(); ids=np.repeat(np.arange(len(n)),n)
 ofs=np.arange(len(ids))-(cum-n)[ids]
 xx=x0[ids]+ofs%ww[ids];yy=y0[ids]+ofs//ww[ids]
 a,b,c=pts.transpose(1,0,2);e,g=(b-a).T;(u,v)=(c-a).T
 det=e*v-u*g;det[np.abs(det)<1e-9]=1e-9
 xx1=xx-a[ids,0];yy1=yy-a[ids,1]
 r=(xx1*v[ids]-yy1*u[ids])/det[ids];s=(-xx1*g[ids]+yy1*e[ids])/det[ids]
 ok=(r>=-1e-8)&(s>=-1e-8)&(r+s<=1.00000001)
 xx=xx[ok];yy=yy[ok];r=r[ok];s=s[ok];ids=ids[ok];a=np.stack([1-r-s,r,s],1)
 if z is not None:
  d=np.sum(z[f[ids]]*a,axis=1);test=np.full((h,w),np.inf);np.minimum.at(test,(yy,xx),d)
  ok=d<=test[yy,xx]+1e-6;ids=ids[ok];xx=xx[ok];yy=yy[ok];a=a[ok]
 return yy,xx,ids,a
def render(parts,ang,dist=275,y=125,x=0,w=520,h=520,cx=170,cz=110,yrot=0,shade=True,wire=False):
 canvas=np.full((h,w,3),235.);zbuf=np.full((h,w),np.inf)
 rad=np.deg2rad(ang);co,si=np.cos(rad),np.sin(rad)
 for part in parts:
  p,f,uv,im,n=part;p=p-[cx,0,cz];n=normals(p,f) if n is None else n
  A=p[:,0]*co+p[:,2]*si;B=p[:,1];C=-p[:,0]*si+p[:,2]*co
  xy=np.stack([A-x,B-y],1)*h/dist+[w/2,h/2]
  yy,xx,ids,a=raster(xy,f,w,h,C)
  z=(C[f[ids]]*a).sum(1);ok=z<=zbuf[yy,xx];yy=yy[ok];xx=xx[ok];ids=ids[ok];a=a[ok];zbuf[yy,xx]=z[ok]
  def attrs(q):return np.einsum('ijk,ij->ik',q[f[ids]],a)
  if uv is None:color=np.full((len(ids),3),[215,182,157],float)
  else:
   tx,ty=attrs(uv).T; color=sample(im,tx*im.shape[1]-.5,ty*im.shape[0]-.5).astype(float)
  norm=attrs(n);norm/=np.maximum(np.linalg.norm(norm,axis=1)[:,None],1.e-6)
  light=np.array([.32*co+.60*si,-.71,.32*si-.60*co])
  if shade:color*=np.clip(.90+.135*(norm@light)[:,None],.77,1.1) if uv is not None else np.clip(.64+.44*(norm@light)[:,None],.25,1.12)
  if wire:color*=np.where(a.min(1)[:,None]<.015,.8,1.)
  canvas[yy,xx]=color
 return Image.fromarray(np.clip(canvas,0,255).astype('uint8'))
def loadpart(path,key):
 d=np.load(root/path/(key+'.npz'))
 return d['P'],d['F'],d['UV'],im(root/path/(key+'.png')),d.get('N')
def preview(parts,num,angles,path,width=420,height=420,**kw):
 img=Image.new('RGB',(width*len(angles),height))
 for j,ang in enumerate(angles):img.paste(render(parts,ang,cx={1:171,2:188,5:167}[num],cz=118 if num==2 else 110,w=width,h=height,**kw),(j*width,0))
 img.save(path)
if __name__=='__main__':
 P,Q,T,A=parse()
 s=np.all(P[Q,1]>5.2,1);q=Q[s];a=A[s]; f=tri(q)
 p=np.stack([P[:,0]*80+171, (8.55-P[:,1])*80, 145-P[:,2]*80],1)
 preview([(p,f,None,None,None)],1,[0,45,90],'neutral.jpg',width=480,height=520,y=115,dist=240,wire=True)
 img=np.full((640,640,3),239,np.uint8)
 yy,xx,ids,b=raster(T*639,tri(a),640,640)
 img[639-yy,xx]=np.clip(p[tri(q)[ids,0]],0,255)
 Image.fromarray(img).save('UV.png')
