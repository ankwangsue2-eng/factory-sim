from mh import *
from fitbody import D
from glb import write_glb
import io
dest=root/'out';dest.mkdir(exist_ok=True)
def build(i):
 cx,cz,H,Hs,ht=D[i];m=i==2
 pos=[];nor=[];F=[];grp=[];tex=[];layers=[];composition={};key=f'{i:02}'
 # Single sRGB atlas. Keep individual strand pixels and do not alias a different identity.
 atlas=Image.new('RGB',(2048,2048),(102,80,55));config=[('jacket',0,1024),('pants',1024,1024),('fitted',0,0),('hair',648,0),('hands/lite',1810,36),('details',1808,96)]
 for layer,(sub,u0,v0) in enumerate(config):
  if sub=='hair'and not (root/sub/(key+'.npz')).exists():sub='trialhair'
  part=np.load(root/sub/(key+'.npz'))
  pic=Image.open(root/sub/(key+'.png')).convert('RGB')
  if sub=='fitted':
   # suppress only pixel resampling blur on iris and hair detail
   q=np.array(pic,dtype=float);blur=nd.gaussian_filter(q,(1.6,1.6,0))
   pic=Image.fromarray(np.clip(q+.42*(q-blur),0,255).astype('uint8'))
  w,h=pic.size
  assert u0+w<=2048 and v0+h<=2048
  atlas.paste(pic,(u0,v0))
  p,n,f=part['P'].astype(float),part['N'].astype(float),part['F'].astype(int)
  assert np.isfinite(p).all() and np.isfinite(n).all()
  tangent=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
  ar=np.linalg.norm(tangent,axis=1)
  f=f[ar>1e-6]
  composition[sub]=len(f)
  F.append(f+sum(map(len,pos)));pos.append(p);grp.append(part['G'].reshape(-1));layers.append(np.full(len(p),layer))
  nor.append(n);tex.append((part['UV']*[w,h]+[u0,v0])/2048)
 v=np.vstack(pos);n=np.vstack(nor);g=np.concatenate(grp);triangles=np.vstack(F);l=np.concatenate(layers);uv=np.vstack(tex)
 assert np.isfinite(uv).all()
 n=n*[1,-1,-1];n/=np.maximum(1e-8,np.linalg.norm(n,axis=1)[:,None])
 bad=np.linalg.norm(n,axis=1)<.99
 n[bad]=[0.,1.,0.]
 # Keep the fitted human standing on exactly y=0 at the same scale as the corresponding old model.
 ymin=v[:,1].min();ymax=v[:,1].max();scale=ht/(ymax-ymin)
 def world(q):return (q-[cx,ymax,cz])*[scale,-scale,-scale]
 M=world(v);G=np.zeros((len(v),18));x,y,z=v.T
 names={};bones=[]
 def joint(name,parent,xx,yy,zz):
  names[name]=len(bones)
  bones.append(dict(name=name,parent=names.get(parent,-1),position=world(np.array([cx+xx,yy,zz]))))
 joint('Root',None,0,ymax,cz);joint('Pelvis','Root',0,H*.49,cz)
 joint('Spine','Pelvis',0,H*.378,cz+1);joint('Chest','Spine',0,H*.26,cz+3)
 joint('Neck','Chest',0,201 if m else 194,cz+6);joint('Head','Neck',0,149 if m else 143,cz+2)
 def put(name,weight):G[:,names[name]]+=weight
 residual=np.ones(len(v))
 for suf,sg,a,b in [('L',1,1,3),('R',-1,2,4)]:
  dx=(x-cx)*sg
  sx=(132 if m else 119)*sg;wx=({1:140,2:146,5:140}[i])*sg
  joint('UpperArm_'+suf,'Chest',sx,248 if m else 245,143 if m else 134)
  joint('Forearm_'+suf,'UpperArm_'+suf,(151 if m else 136)*sg,433 if m else 415,130 if m else 125)
  joint('Hand_'+suf,'Forearm_'+suf,wx,623 if m else 598,100 if m else 91)
  joint('Thigh_'+suf,'Pelvis',sg*(55 if m else 51),H*.511,cz)
  joint('Shin_'+suf,'Thigh_'+suf,sg*51,H*.726,cz+1)
  joint('Foot_'+suf,'Shin_'+suf,sg*(53 if m else 46),H*.928,cz+16)
  arm=np.where(g==a,smooth(y,206,298)*.73+.27,0.)
  arm=np.maximum(arm,(l==0)*smooth(dx,85 if not m else 92,131 if not m else 146)*smooth(y,192,265)*smooth(y,340,252)*.94)
  arm=np.minimum(arm,residual)
  el=smooth(y,379 if m else 369,485 if m else 460);wr=smooth(y,609 if m else 582,652 if m else 621)
  put('UpperArm_'+suf,arm*(1-el));put('Forearm_'+suf,arm*el*(1-wr));put('Hand_'+suf,arm*el*wr)
  leg=smooth(y,H*.455,H*.58)*smooth(dx,-24,24)*(l==1)
  leg=mix(leg,(g==b)*1.,smooth(y,H*.57,H*.62)*(l==1)*(g!=0))
  leg=np.maximum(leg,(l==0)*smooth(y,H*.467,H*.565)*smooth(dx,-34,34)*.53*(g==0))
  leg=np.minimum(leg,residual-arm)
  knee=smooth(y,H*.68,H*.78);foot=smooth(y,H*.903,H*.943)
  put('Thigh_'+suf,leg*(1-knee));put('Shin_'+suf,leg*knee*(1-foot));put('Foot_'+suf,leg*knee*foot)
  residual-=arm+leg
 head=smooth(y,198 if m else 187,147);neck=smooth(y,243,174)*(l!=0);ch=smooth(y,H*.39,H*.28);sp=smooth(y,H*.492,H*.416)
 put('Head',residual*head);r=residual*(1-head)
 put('Neck',r*neck);r*=1-neck
 put('Chest',r*ch);r*=1-ch
 put('Spine',r*sp);put('Pelvis',r*(1-sp))
 ids=np.argsort(-G,axis=1)[:,:4];weight=np.take_along_axis(G,ids,axis=1);weight/=weight.sum(1,keepdims=True)
 assert np.max(np.abs(weight.sum(1)-1))<1.e-6 and weight.min()>-1.e-6
 weight=weight.clip(0,1)
 mesh=dict(POSITION=M,NORMAL=n,TEXCOORD_0=uv,JOINTS_0=ids,WEIGHTS_0=weight)
 raw=io.BytesIO();atlas.save(raw,'JPEG',quality=94,subsampling=0,optimize=True)
 skin=raw.getvalue()
 info=dict(triangles=len(triangles),vertices=len(M),atlas=[2048,2048],textureBytes=len(skin),layers=composition,calls=1,ground=float(M[:,1].min()),extent=np.ptp(M,axis=0).tolist(),repairedNormals=int(bad.sum()))
 res=write_glb({'num':i,'female':not m,'height':ht},dest/(key+'.glb'),mesh,triangles,bones,info,skin)
 print(i,info['triangles'],info['textureBytes'],res['bytes'],flush=True)
 (dest/(key+'.json')).write_text(json.dumps(res,indent=1),'utf8')
if __name__=='__main__':
 for i in list(map(int,sys.argv[1:]))or [1,2,5]:build(i)

