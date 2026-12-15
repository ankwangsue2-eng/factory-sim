from mh import *
def locks(i,V,F,U,N,tex):
 # volume splines along the brush strokes. Lateral coordinate, height, profile, radius
 cx={1:171,2:188,5:167}[i];lines=[]
 def add(*row):lines.append(np.array(row,float))
 if i==2:
  add((-9,28,49,2),(-17,39,39,3.1),(-23,47,35,2.1),(-29,54,37,1.4),(-32,61,43,.05))
  add((-6,31,53,3),(-17,42,41,4),(-27,51,39,3),(-32,61,42,2),(-33,76,54,.08))
  add((2,36,45,1.5),(-18,43,39,1.5),(-29,56,41,1.2),(-32,66,50,.1))
  add((2,6,78,3),(28,10,94,3.1),(35,15,102,2.2),(48,21,98,.13))
  add((14,12,90,3.7),(3,7,85,2.8),(-4,3,82,1.5),(-12,.9,78,.06))
  add((-13,13,65,3),(-25,13,61,3.1),(-44,19,68,2.5),(-54,19,66,.1))
  add((-26,38,58,2),(-46,42,64,2.9),(-59,52,76,2.1),(-67,65,91,.1))
  add((32,26,84,3),(49,35,79,2.7),(61,46,91,1.5),(68,55,102,.11))
  add((34,24,64,3),(43,18,65,2.1),(58,19,79,.13))
  add((-22,41,51,2.2),(-35,44,50,1.5),(-47,55,61,.13))
  # Raised swept crest and two tapered edges from the original hairstyle.
  add((-13,14,72,3),(-24,9,70,4),(-31,7,66,2.3),(-36,5,65,.1))
  add((-11,28,51,4),(-27,22,50,4.6),(-40,21,49,2.6),(-49,17,49,.08))
  add((-16,31,43,3),(-25,29,40,3),(-31,36,38,2.25),(-35,46,41,1.5),(-40,59,52,.12))
  # Swept individual edges at the crown. Each one begins inside the cap.
  add((24,12,83,3.1),(43,19,77,2.4),(55,31,81,1.5),(65,45,86,.4),(68,52,85,.09))
  add((-30,23,75,3.3),(-49,28,79,3.4),(-62,41,81,2.05),(-68,60,85,.53),(-67,68,87,.08))
  add((19,12,92,2.4),(10,7,89,1.65),(-2,3,86,1.3),(-6,1,84,.09))
  add((10,35,51,4),(25,38,46,4),(34,45,53,2.9),(40,58,61,1.62),(43,70,65,.08))
  add((17,19,60,3.3),(29,18,59,4.2),(40,20,65,3.1),(47,28,72,.2))
  for s in [-1,1]:
   add((46*s,76,87,3.9),(53*s,91,91,4.1),(54*s,104,96,3.2),(54*s,118,99,.27))
   add((51*s,86,81,2),(54*s,99,91,2),(53*s,111,94,.1))
   add((38*s,125,149,2.6),(30*s,141,152,3.1),(20*s,152,154,1.6),(15*s,157,150,.14))
 else:
  # Framing follows the main dome in depth and curves back into the temple.
  # No independent flat polygons, and the hair never crosses an eye.
  add((-15,25,48,2),(-23,39,34,2.4),(-30,51,32,2),(-36,65,39,1.53),(-41,76,52,.83),(-46,87,69,.12))
  add((-18,25,46,1),(-25,38,34,1.25),(-30,48,31.5,.91),(-35,57,32,.78),(-39,68,37,.53),(-43,76,48,.08))
  for s in [-1,1]:
   wide=(i==5 and s<0)
   delta=2 if i==5 else 0
   # Curve one narrow lock along the actual edge, and keep all wider locks
   # anchored inside the hair mass to avoid straight edges at a grazing angle.
   add((s*16,38,44,1.05),(s*28,54,45,1.24),(s*39,76,59,.95),(s*47,89,74,.72),(s*53,99,95,.1))
   add((s*22,45,45,.85),(s*34,62,49,.82),(s*42,81,62,.59),(s*50,94,81,.08))
   # Fine accent at the wave from temple to ear.
   add((s*24,44,40,1.15),(s*31,57,44,.85),(s*39,72,54,.72),(s*44,83,65,.52),(s*48,94,84,.22),(s*51,100,95,.06))
   if not wide:
    add((s*41,71,59,1.1),(s*48,88,73,1.3),(s*54,98,91,1.2),(s*56,109,98+delta,.89),(s*60,120,106+delta,.72),(s*60,133,110+delta,.06))
    add((s*50,86,80,1.0),(s*53,94,86,1.1),(s*54,108,96,.8),(s*56,116,98,.06))
   if i==1:
    add((s*12,33,34,1.8),(s*23,47,33,1.42),(s*31,64.5,38,1.25),(s*39,80.5,50.8,.82),(s*47.5,94,69,.46),(s*52,103,81,.05))

    add((s*70,92,125,1.0),(s*76,115,140,1.7),(s*81,156,146,1.42),(s*84,191,156,.86),(s*81,226,175,.1))
    add((s*68,77,145,.9),(s*73,137,162,1.2),(s*80,176,165,.8),(s*86,214,168,.1))
    add((s*48,217,182,3.7),(s*55,276,208,2.65),(s*52,321,209,1.55),(s*46,340,200,.12))
    add((s*51,222,198,2.35),(s*54,276,213,1.85),(s*54,309,211,1.6),(s*50,344,208,.09))
    add((s*48,136,122,1.8),(s*49,157,117,1.1),(s*47,176,125,.27),(s*49,189,132,.08))
    add((s*56,144,124,2.55),(s*62,172,123,1.89),(s*66,196,136,1.22),(s*68,214,158,.18))
    add((s*68,254,189,1.68),(s*69,294,196,1.39),(s*64,321,204,.99),(s*53,344,205,.55),(s*41,352,203,.08))
   else:
    # Rounded curls taper individually and rejoin at the back of the neck.
    add((s*53,125,126,1.05),(s*54,144,121,1.34),(s*49,167,109,1.2),(s*40,182,104,.74),(s*33,187,97,.06))
    add((s*61,145,121,2.3),(s*58,164,112,2.23),(s*52,183,106,1.37),(s*42,190,99,.42),(s*34,192,94,.06))
    add((s*70,141,128,1.77),(s*66,166,119,1.8),(s*54,182,111,1.26),(s*44,192,105,.1))
    add((s*75,119,141,2.32),(s*81,143,142,2.34),(s*79,166,139,1.53),(s*72,182,127,1.22),(s*65,189,125,.07))
    add((s*71,142,145,1.55),(s*77,162,136,1.18),(s*74,175,127,.92),(s*70,181,122,.48),(s*66,185,119,.07))
    add((s*50,159,171,2.35),(s*56,171,168,2.54),(s*60,183,151,1.06),(s*58,189,143,.07))
    add((s*54,149,171,1.93),(s*61,170,155,1.77),(s*58,181,143,1.65),(s*53,189,134,1.09),(s*43,194,129,.08))
    add((s*61,141,125,1.63),(s*69,157,124,1.9),(s*67,175,119,1.67),(s*56,189,112,.94),(s*46,195,104,.06))
    if wide:
     add((-44,70,65,1.2),(-51,91,73,1.5),(-58,113,86,1.12),(-65,134,95,.72),(-65,150,100,.08))
     add((-46,77,69,1.8),(-51,93,74,1.32),(-56,117,85,1.54),(-61,136,89,1.03),(-58,161,95,.58),(-52,174,100,.07))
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
  ids=len(vs);u0=1000+j%4*29;y0=10+(j//4)*138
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
