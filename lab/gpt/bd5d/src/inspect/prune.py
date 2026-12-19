from treeclear import *
exec(open('check3.py').read().split('out=[]')[0])
fixed=[a for a in names if a[1] not in ['trunk','branch','root','leaves','sprites']]
bound=np.array([box3(tri[a])for a in fixed])
ox=index(lambda k,n:k!='tree')
changed=[]
def check(x,y,z,r,k,lot):
 q=sin(x*97.33+y*1.99)*math.pi
 mat=np.array([[r*cos(q),r*sin(q),0],[-r*sin(q),r*cos(q),0],[0,0,z]])
 for part in ['trunk','root','branch']:
  u=tri[('t'+str(k),part,0)]@mat+[x,y,.164 if lot=='road'else .026]
  lo,hi=box3(u)
  for j in np.where(((bound[:,1,:]>=lo)&(bound[:,0,:]<=hi)).all(1))[0]:
   a=fixed[j]
   if touch(u,tri[a]):return False
 return True
T0=D['trees']
for i,t in enumerate(T0):
 if check(*t):continue
 x,y,z,r,k,n=t;best=None
 for l in [0,.16,.28,.52,.835,1.08,1.62,2,2.72,3.3,4.5,5.6,7.1]:
  for j in range(1 if l==0 else 32):
   q=2.399963*j
   xx,yy=round(x+l*cos(q),5),round(y+l*sin(q),5)
   if xx<.32 or yy<.32 or xx>263.68 or yy>234.88:continue
   center=Point(xx,yy)
   if min(dist(v[:2],(xx,yy))for v in T0 if v is not t)<1.65:continue
   for rf in [1,.94,.81,.64]:
    rr=round(max(.926,r*rf),4)
    if lookup(ox,center,.128*rr+.054):continue
    nt=[xx,yy,z,rr,k,n]
    if hits(nt):continue
    loss=l+(r-rr)*1.2
    if best and loss>=best[0]:continue
    if check(*nt):best=loss,nt;break
  if best and best[0]<l+.15:break
 assert best,t
 T0[i]=best[1];changed.append(i+1);print(i+1,round(best[0],2),flush=True)
assert len(detail(T0))==0
(p/'plan.json').write_text(json.dumps(D,separators=(',',':'),ensure_ascii=False))
print(len(changed),'changed')
