from mh import *
def locks(i,V,F,U,N,tex):
 # volume splines along the brush strokes. Lateral coordinate, height, profile, radius
 cx={1:171,2:188,5:167}[i];lines=[]
 def add(*row):lines.append(np.array(row,float))
 if i==2:
  add((-9,28,49,2),(-17,39,39,3.1),(-23,47,35,2.1),(-29,54,37,1.4),(-32,61,43,.05))
  add((-6,31,53,3),(-17,42,41,4),(-27,51,39,3),(-32,61,42,2),(-33,76,54,.08))
  add((2,36,45,1.5),(-18,43,39,1.5),(-29,56,41,1.2),(-32,66,50,.1))
  add((2,6,78,3),(28,7,94,3.6),(35,14,102,2.4),(48,19,98,.13))
  add((14,11,90,4),(3,5,85,3.1),(-4,2,82,1.5),(-12,.15,78,.06))
  add((-13,13,65,3),(-25,13,61,3.1),(-44,19,68,2.5),(-54,19,66,.1))
  add((-26,38,58,2),(-46,42,64,2.9),(-59,52,76,2.1),(-67,65,91,.1))
  add((32,26,84,3),(49,35,79,2.7),(61,46,91,1.5),(68,55,102,.11))
  add((34,24,64,3),(43,18,65,2.1),(58,19,79,.13))
  add((-22,41,51,2.2),(-35,44,50,1.5),(-47,55,61,.13))
  for s in [-1,1]:
   add((46*s,76,87,3.9),(53*s,91,91,4.1),(54*s,104,96,3.2),(54*s,118,99,.27))
   add((51*s,86,81,2),(54*s,99,91,2),(53*s,111,94,.1))
   add((38*s,125,149,2.6),(30*s,141,152,3.1),(20*s,152,154,1.6),(15*s,157,150,.14))
 else:
  add((-18,27,40,4),(-27,41,31,5.5),(-32,54,29.2,5),(-37,66,32,3.5),(-42,80,40,1.8),(-43,88,47,.10))
  add((-13,19,46,2),(-24,33,32,2.3),(-30,46,25,1.55),(-34,62,24.5,.95),(-40,77,32,.21))
  for s in [-1,1]:
   wide=(i==5 and s<0)
   # temples curve from the fringe to the front of the helix
   delta=2 if i==5 else 0
   add((s*18,43,41,1),(s*31,56,42,1.65),(s*40,77,53,.92),(s*47,91,69,.75),(s*53,101,94,.12))
   add((s*22,45,43,.95),(s*33,61,46,1.0),(s*43,83,58,.78),(s*51,96,85,.08))
   add((s*41,68,52,1.2),(s*48,88,69,1.35),(s*54,98,88,1.34),(s*57,110,98+delta,1.12),(s*60,119,106+delta,.72),(s*60,132,110+delta,.12))
   add((s*51,83,76,1.6),(s*53,93,85,1.1),(s*54,108,96,.8),(s*56,116,98,.08))
   if not wide:add((s*54,95,85,1.04),(s*56,103,92,1.16),(s*59,118,104,.94),(s*59,130,109,.08))
   if i==1:
    add((s*71,68,130,1.2),(s*77,96,136,1.8),(s*79,136,142,1.6),(s*91,214,166,.17))
    add((s*64,77,146,1.2),(s*74,145,161,1.4),(s*78,174,167,.9),(s*88,215,168,.13))
    add((s*51,209,185,4),(s*57,279,213,3.2),(s*51,322,214,1.7),(s*49,358,194,.11))
    add((s*43,215,195,2),(s*49,280,220,1.3),(s*44,332,217,.22))
    add((s*48,136,122,1.8),(s*49,157,117,1.1),(s*46,177,124,.1))
   else:
    add((s*52,121,116,1.0),(s*50,143,112,.86),(s*44,168,108,.61),(s*34,184,99,.10))
    add((s*59,145,122,2),(s*54,166,115,1.66),(s*45,184,109,1.0),(s*35,190,101,.08))
    add((s*69,138,125,1.4),(s*65,166,119,1.55),(s*55,184,116,.88),(s*41,193,112,.05))
    add((s*77,109,137,2.7),(s*82,143,139,2.2),(s*78,165,136,1.2),(s*72,184,130,.08))
    add((s*62,136,155,1.2),(s*68,156,161,1.05),(s*70,165,166,.68),(s*67,175,171,.11))
    if wide:
     add((-47,81,72,5),(-54,104,84,5.8),(-61,132,90,5.6),(-63,161,93,3),(-55,180,104,.09))
 assert len(lines)<=28,len(lines)
 H,W=tex.shape[:2]
 vs=[V];fs=[F];us=[U];ns=[N]
 swatch=im(root/'ref'/f'{i:02}_front.png')
 col=np.zeros((len(lines),3))
 for j,row in enumerate(lines):
  t=np.linspace(0,1,11);p=pchip(np.linspace(0,1,len(row)),row)(t)
  P=p[:,:3];P[:,0]+=cx
  tan=np.gradient(P,axis=0);tan/=np.maximum(np.linalg.norm(tan,axis=1,keepdims=True),.001)
  long=np.array([0.,0.,1.])
  if np.max(abs(tan[:,2]))>.91:long=np.array([.19,1.,0.])
  a=np.cross(tan,long);a/=np.maximum(np.linalg.norm(a,axis=1,keepdims=True),.001);b=np.cross(tan,a)
  n=6;theta=np.arange(n)/n*2*np.pi
  nor=a[:,None,:]*np.cos(theta)[None,:,None]+b[:,None,:]*np.sin(theta)[None,:,None]
  v=P[:,None,:]+nor*p[:,3,None,None]
  k=np.arange(n*(len(P)-1));k1=np.where(k%n==n-1,k-n+1,k+1)
  faces=tri(np.c_[k,k1,k1+n,k+n])
  ids=len(vs);u0=1000+j%4*29;y0=10+(j//4)*144
  shader=(np.cos(theta-.2)*.08+1.)[None,:]*np.ones_like(t)[:,None]
  # actual same-person hair swatch, no borrowed strands
  xx=np.clip(np.rint(P[:,0]).astype(int),0,swatch.shape[1]-1)
  yy=np.clip(np.rint(P[:,1]).astype(int),0,swatch.shape[0]-1)
  colors=swatch[yy,xx]
  dark=swatch[11:96];soft=dark[(dark.max(2)<75)&(dark.min(2)>9)]
  tone=np.median(soft,axis=0)
  color=mix(colors,tone[None,:],np.where(colors.max(1)[:,None]<94,.67,1.))*.93
  if i!=2 and j<2:
   # Follow the highlight flowing over this side of the part.
   col=swatch[np.maximum(3,yy-7),np.maximum(0,xx-8)]
   alt=mix(tone[None,:],col,np.where(col.max(1)[:,None]<137,.67,0.))
   color=nd.gaussian_filter1d(alt,1.,axis=0)
   shader*=1.+.19*np.sin(t[:,None]*5.8+.6)*np.cos(theta[None,:]*2.0+.16)
  shade=shader[:,:,None]*color[:,None,:]
  for a0 in range(11):
   for b0 in range(n):tex[y0+11*a0:y0+11*(a0+1),u0+4*b0:u0+4*(b0+1)]=shade[a0,b0].astype('uint8')
  uv=np.stack(np.meshgrid(np.arange(n)*4+u0+1.5,np.arange(11)*11+y0+5),-1).reshape(-1,2)
  fs.append(faces+sum(map(len,vs)));vs.append(v.reshape(-1,3));ns.append(nor.reshape(-1,3));us.append(uv)
 return np.vstack(vs),np.vstack(fs),np.vstack(us),np.vstack(ns),tex
