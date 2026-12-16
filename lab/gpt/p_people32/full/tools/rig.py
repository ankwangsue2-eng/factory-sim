"""2d action joints: hip, back, upper torso, head, upper/lower sleeves, wrists, legs and feet."""
from shape import *
def bind(P,W,d):
 f=d['female'];n=len(P);nodes=[];idx={}
 def add(name,parent,x,t,z):
  ix=len(nodes);idx[name]=ix
  pos=np.array([x,1.-t,z])*d['height'];pid=idx.get(parent,-1)
  nodes.append(dict(name=name,parent=pid,position=pos))
 def med(pr,t):return (float(np.interp(t,d['t'],pr[0])),float(np.interp(t,d['t'],pr[2])))
 def axis(name,par,t):
  x,z=med(d['torso'],t);add(name,par,x,t,z)
 add('Root',None,0,1.,0)
 axis('Pelvis','Root',.493);axis('Spine','Pelvis',.388);axis('Chest','Spine',.261);axis('Neck','Chest',.164);axis('Head','Neck',.124)
 for side in ('L','R'):
  s=1 if side=='L' else -1;arm=d['arms'][s];leg=d['legs'][s]
  ax,az=med(arm,.23)
  add('UpperArm_'+side,'Chest',ax*.92,.209,az)
  ax,az=med(arm,.363);add('Forearm_'+side,'UpperArm_'+side,ax,.363,az)
  ax,az=med(arm,.514);add('Hand_'+side,'Forearm_'+side,ax,.514,az)
  hx,hz=med(leg,max(.59,d['split']));add('Thigh_'+side,'Pelvis',hx*.95,.504,hz)
  hx,hz=med(leg,max(.732,d['split']));add('Shin_'+side,'Thigh_'+side,hx,.732,hz+.006)
  hx,hz=med(leg,.929);add('Foot_'+side,'Shin_'+side,hx,.932,hz)
 weights=np.zeros((n,len(nodes)));x=P[:,0];t=W[:,1];work=W[:,2]
 def assign(k,w):weights[:,idx[k]]+=w
 band=np.zeros(n)
 for side in ('L','R'):
  s=1 if side=='L' else -1
  arm=((work==1) if s==1 else (work==2)).astype(float)
  shoulder=smooth(t,.178,.24)*smooth(x*s,.07,.121)*((work==0)&(t<.255))
  arm=np.maximum(arm*(.67+.33*smooth(t,.252,.28)),shoulder)
  leg=((work==3) if s==1 else (work==4)).astype(float)
  left=smooth(x*s,-.026,.026)
  if d['split']>.58:
   a=(work==0)*smooth(t,.485,.57)*left
  else:a=(work==0)*smooth(t,.49,d['split']+.018)*left
  leg=np.maximum(leg*(.82+.18*smooth(t,d['split'],d['split']+.035)),a)
  band+=arm+leg
  wr=smooth(t,.499,.531);el=smooth(t,.334,.393);kn=smooth(t,.688,.776);foot=smooth(t,.912,.95)
  assign('UpperArm_'+side,arm*(1-el));assign('Forearm_'+side,arm*el*(1-wr));assign('Hand_'+side,arm*wr)
  assign('Thigh_'+side,leg*(1-kn));assign('Shin_'+side,leg*kn*(1-foot));assign('Foot_'+side,leg*foot)
 rem=np.maximum(1-band,0);head=1-smooth(t,.122,.157);nk=1-smooth(t,.148,.197);back=1-smooth(t,.28,.37);hip=1-smooth(t,.407,.50)
 assign('Head',rem*head);assign('Neck',rem*(1-head)*nk);assign('Chest',rem*(1-nk)*back*(1-head));assign('Spine',rem*(1-back)*hip);assign('Pelvis',rem*(1-hip))
 top=np.argsort(-weights,axis=1)[:,:4];w=np.take_along_axis(weights,top,axis=1)
 assert np.all(w.sum(1)>.98)
 w/=w.sum(1)[:,None]
 return nodes,top,w

