"""Each person's hands fitted to their own front & side original using the CC0 MakeHuman hm08 base, anatomical joint helpers, and 3D interpolation."""
from pathlib import Path
import os
os.environ['OPENBLAS_NUM_THREADS']='1'
os.chdir(Path(__file__).resolve().parent)
from align import B,H,F,L,unit
from PIL import Image,ImageDraw
import numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.spatial.transform import Rotation
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
GEOM={
'01':((31,312,598,93),
 [[[-11,10,-17],[-16,25,-24],[-17,42,-30],[-19,60,-32]],
 [[3,36,-23],[-1,56,-24],[-8,67,-23],[-21,81,-20]],
 [[6,37,-11],[0,57,-12],[-11,68,-12],[-26,78,-9]],
 [[6,37,1],[0,54,0],[-11,65,0],[-25,71,1]],
 [[5,35,11],[0,50,11],[-8,58,11],[-20,65,11]]]),
'02':((42,334,625,100),
 [[[-12,12,-19],[-20,26,-28],[-23,47,-33],[-27,67,-34]],
 [[2,42,-24],[-4,62,-26],[-10,73,-25],[-31,82,-24]],
 [[8,44,-12],[-4,65,-13],[-11,74,-13],[-29,81,-11]],
 [[10,44,2],[1,64,1],[-10,72,1],[-25,77,0]],
 [[9,41,14],[3,56,14],[-8,64,14],[-22,70,14]]]),
'05':((27,307,598,91),
 [[[-10,11,-14],[-14,25,-20],[-15,42,-25],[-17,59,-28]],
 [[4,35,-19],[2,55,-21],[-6,67,-20],[-19,81,-16]],
 [[7,36,-8],[2,56,-9],[-9,68,-8],[-24,79,-6]],
 [[9,36,5],[2,53,4],[-9,65,4],[-23,71,6]],
 [[7,35,16],[2,50,15],[-5,58,15],[-18,64,15]]])}
def extract():
 c=L[F].mean(1)
 q=F[(c[:,1]>-.04)&(c[:,0]>-1)]
 u,q=np.unique(q,return_inverse=True);q=q.reshape(-1,4)
 f=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
 return L[u],f
def rot(s,t):
 a=unit(s);b=unit(t);v=np.cross(a,b)
 return Rotation.from_rotvec(unit(v)*np.arctan2(np.linalg.norm(v),np.dot(a,b))).as_matrix()
def fit(id):
 src,f=extract()
 cuff,ref=GEOM[id]; ref=np.array(ref,dtype=np.float64)
 # Determine longitudinal and transverse fit from each individual ref.
 m=id=='02';offs={'01':-4.5,'02':-1.5,'05':-3}[id]
 zseed={'01':-1.2,'02':1.2,'05':2.2}[id]
 # Enlarged metacarpal near wrist and less depth toward fingers.
 a=[];b=[]
 for xx in [-1,0,1]:
  for zz in [-1,0,1]:
   for t in [-.15,.02]:
    a.append([-.075+.17*xx,t,.015+.224*zz])
    b.append([offs+(19 if m else 16)*xx,(t-.02)*129,zseed+(20 if m else 18)*zz+2*xx+zz*3-36*t])
 for finger in range(5):
  for k in range(4):
   v=B[finger,k];w=ref[finger,k]
   j,l=max(0,k-1),min(3,k+1)
   tr=rot(B[finger,l]-B[finger,j],ref[finger,l]-ref[finger,j])
   a.append(v); b.append(w)
   r=[.065,.06,.052,.04][k] if finger else [.064,.067,.06,.052][k]
   scale=([63,66,66,65] if m else [58,60,61,60])[k]
   if finger==0:scale=([64,61,61,59] if m else [51,49,46,46])[k]
   if finger==4:scale*=1.06
   for k2 in range(3):
    for sign in [-1,1]:
     offset=np.eye(3)[k2]*r*sign
     a.append(v+offset);b.append(w+(tr@offset)*scale)
 fit_func=RBFInterpolator(np.array(a),np.array(b),kernel='thin_plate_spline',smoothing=.0004)
 dst=fit_func(src)
 return src,dst,f
def normal(p,f):
 ab=p[f[:,1]]-p[f[:,0]];ac=p[f[:,2]]-p[f[:,0]]
 n=np.cross(ab,ac)
 return n,np.linalg.norm(n,axis=1)
def norm(p,f):
 n0,_=normal(p,f)
 n=np.zeros_like(p)
 for k in range(3):np.add.at(n,f[:,k],n0)
 return n/np.maximum(1.e-12,np.linalg.norm(n,axis=1)[:,None])

def close(p,f):
 used=set((i,j) for t in f for i,j in zip(t,np.roll(t,1)))
 edge={i:j for i,j in used if (j,i) not in used}
 ring=[min(edge)]
 while len(ring)<len(edge):ring.append(edge[ring[-1]])
 assert edge[ring[-1]]==ring[0]
 rng=np.array(ring)
 # Only the hidden end of the wrist is shortened. Far less than the source forearm.
 mid=p[rng][:,[0,2]].mean(0)
 p[rng,1]=-17
 p[rng,0]=.88*(p[rng,0]-mid[0])+mid[0]+1
 p[rng,2]=.91*(p[rng,2]-mid[1])+mid[1]+3
 # Collapse a few pairs along the concealed wrist edge, retaining individual fingers.
 pairs=np.arange(0,len(ring)-1,3)
 prev=rng[pairs];nxt=rng[pairs+1]
 shift=np.arange(len(p));shift[nxt]=prev
 p[prev]=(p[prev]+p[nxt])/2
 keep=np.delete(rng,pairs+1)
 faces=np.c_[np.roll(keep,-1),keep,np.full(len(keep),len(p))]
 p=np.vstack([p,p[keep].mean(0)])
 faces=np.vstack([shift[f],faces])
 faces=faces[np.all(faces!=np.roll(faces,1,axis=1),axis=1)]
 ids,idx=np.unique(faces,return_inverse=True)
 return p[ids],idx.reshape(-1,3)
def smooth(t,a,b):
 w=np.clip((t-a)/(b-a),0,1)
 return w*w*(3-2*w)
def fix(p,f,id):
 # Soft surface fairing around metacarpals. Keep the characteristic finger curves.
 e=np.vstack([f[:,[j,(j+1)%3]] for j in range(3)])
 a,b=e.T
 # soften the dorsal wrist into cuff.
 for i in range(4):
  t=p[:,1]
  blend=.59*(1-smooth(t,29,44))*smooth(t,-16,0)
  accum=np.zeros_like(p)
  np.add.at(accum,a,p[b])
  avg=accum/np.maximum(np.bincount(a),1)[:,None]
  p+=(avg-p)*blend[:,None]
 # Blend the knuckle profile very gently, retaining raised joints and nails.
 for scale in [.245,-.135]:
  accum=np.zeros_like(p)
  np.add.at(accum,a,p[b]);avg=accum/np.maximum(np.bincount(a),1)[:,None]
  p+=(avg-p)*scale*smooth(p[:,1],-16,-9)[:,None]
 # Fingers are softly rounded up to the distal interphalangeal joint.
 nn=norm(p,f)
 mass=(.65 if id!='02' else .70)
 p += nn * (mass*smooth(p[:,1],35,46)*(1-.58*smooth(p[:,1],67,80)))[:,None]
 # Recess skin only where covered by cuff, leaving a small gap round the wrist.
 w=1.-smooth(p[:,1],0,16)
 p[:,0]*=1-(.11 if id=='02' else .065)*w
 p[:,2]*=1-(.10 if id=='02' else .075)*w
 p[:,2]+=w*(1.2 if id=='02' else 0)
 if id=='02':p[:,0]+=2.6*smooth(p[:,1],8,54)
 return p
def colours(id,cuff):
 cx,cy,y,z=cuff
 s=np.asarray(Image.open('../ref/'+id+'_side.png').convert('RGB')).astype(float)
 a=np.asarray(Image.open('../ref/'+id+'_front.png').convert('RGB')).astype(float)
 # Measure each person's own skin colours under their sleeve and at finger tips.
 base1=np.median(a[y+11:y+23,cy-9:cy+6],axis=(0,1))
 base2=np.median(s[y+14:y+24,z-17:z+7],axis=(0,1))
 base=.52*base1+.48*base2
 digits=s[y+56:y+70,z-26:z+18].reshape(-1,3)
 digits=digits[(digits[:,0]>135)&(digits[:,0]-digits[:,1]>15)&(digits[:,0]>digits[:,2])&(digits[:,1]-digits[:,2]<44)]
 shadow=np.percentile(digits,30,axis=0)
 light=np.minimum(base*1.06,255)
 dark=shadow*.87
 # Two coordinates in a single tiny palette atlas permit continuous skin colour,
 # knuckle shadow, recessed palm, nail plates at any resolution, independent of view.
 u=np.linspace(0,1,64)[None,:,None]; v=np.linspace(0,1,32)[:,None,None]
 row=dark*(1-u)+light*u
 nail=np.clip(row+[12,6,12],0,255)
 atlas=row*(1-v)+nail*v
 return np.rint(atlas).astype(np.uint8)
def uv(p,f,id):
 normal=norm(p,f)
 x,y,z=p.T
 axes=np.array(GEOM[id][1],float)
 if id=='02':axes[:,:,0]+=2.6*smooth(axes[:,:,1],8,54)
 # Shadow from the full sleeve, mainly on the inside of the wrist.
 tone=.93-.42*(1-smooth(y,-2,8))-.12*smooth(y,18,38)
 # Ambient occlusion between the fingers, measured in the posed hand itself.
 tri=p[f];centres=tri.mean(1)
 tn,tw=globals()['normal'](p,f)
 ib,ia=np.array(cKDTree(centres).sparse_distance_matrix(cKDTree(p),14.,output_type='coo_matrix').nonzero())
 d=centres[ib]-p[ia];d2=(d*d).sum(1)
 c1=np.maximum((d*normal[ia]).sum(1),0)
 c2=np.maximum(-(d*tn[ib]).sum(1),0)
 occ=np.bincount(ia,weights=c1*c2/(d2+1.8)**2*.159*(1-d2/196),minlength=len(p))
 tone-=np.minimum(.59,.88*occ)
 tone-=.19*smooth(y,51,74)
 tone-=.10*np.clip(-normal[:,0],0,1)
 # The underlying mh08 fingernail faces sit just above distal phalanges.
 # Give them a slightly brighter base sampled from this person's hand.
 hue=np.zeros_like(tone)
 for j,chain in enumerate(axes):
  axis=unit(chain[-1]-chain[-2])
  kn=chain[-1]
  rad=unit(np.cross(axis,[0,0,1]))
  if j==0:rad=unit(.24*rad+[0,0,-1.])
  proj=unit(np.cross(rad,axis))
  m=p-kn
  off=(m@axis)+5
  mask=(1-smooth(np.sqrt(((m@proj)/3.1)**2+(off/4.7)**2),.62,1.08))*smooth(m@rad,1,3)
  hue+=mask
  joint=chain[1]
  r=np.linalg.norm(p-joint,axis=1)
  tone-=.132*np.exp(-((r-5.35)**2)/3)
 u=2/64+(1-4/64)*np.clip(tone,0,1);v=2/32+.87*np.clip(hue,0,1)
 return np.c_[u,v]
def build(id):
 src,p,f=fit(id)
 p,f=close(p,f)
 p=fix(p,f,id)
 assert len(f)*2<6500
 cuff,ref=GEOM[id]
 u=uv(p,f,id)
 a,b,y,z=cuff
 # Mirror the same subject's fitted hand, and align to the two measured wrists.
 q=p.copy();q[:,0]*=-1
 q[:,0]-={'01':0.6,'02':0.0,'05':0.7}[id]
 q[:,1]+={'01':.4,'02':.9,'05':.0}[id]
 p=p+[b,y,z];q=q+[a,y,z]
 mesh=np.vstack([p,q])
 f=np.vstack([f,f[:,::-1]+len(p)])
 g=np.repeat([1,2],len(p))
 u=np.vstack([u,u])
 normals=norm(mesh,f)
 np.savez_compressed(id+'.npz',P=mesh,F=f.astype(np.int32),N=normals,UV=u,G=g)
 Image.fromarray(colours(id,cuff)).save(id+'.png')
 print(id,len(mesh),len(f),mesh.min(0).round(1),mesh.max(0).round(1),normal(mesh,f)[1].min())
if __name__=='__main__':
 for id in GEOM:build(id)

