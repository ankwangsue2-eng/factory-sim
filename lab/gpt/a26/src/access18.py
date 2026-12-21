"""Approved R18 landing and counter access changes. Input rows stay immutable.
Projection of each new jamb onto all overlapping glazed and masonry elements."""
import math,json
def adjust18(f,r):
 E,D=r['edges'],r['doors']
 log=[]
 def refit(i,q):
  log.append([i,D[i],q]);D[i]=q
 def seal(i):
  x,z,a,w,k=D[i];E.append([x,z,a,w+.013,-.1 if k=='open' else .20])
 def open18(i,d,fill=True):
  if fill:seal(i)
  x,z,a,w,k=d
  log.append([i,D[i],d]);D[i]=d
  # Split every strip through the opening, including the old doubled inner return.
  new=[]
  for e in E:
   X,Z,A,L,W=e[:5]; c,s=math.cos(A),math.sin(A)
   u=(x-X)*c-(z-Z)*s;v=(x-X)*s+(z-Z)*c
   if abs(math.cos(A-a))<.88 or abs(v)>.19 or abs(u)>(L+w)/2:
    new.append(e);continue
   for b,t in [(-.5*L,u-.5*w),(u+.5*w,.5*L)]:
    if t-b>.023:new.append([round(X+c*(t+b)*.5,4),round(Z-s*(t+b)*.5,4),A,round(t-b,4),*e[4:]])
  E[:]=new
 if f==1:
  # Keep both S doors on a single landing. Slide the two adjacent wall
  # ends in place so a mounted device keeps its original wall identity.
  i=next(i for i,d in enumerate(D) if d[:2]==[290.7,26.4])
  refit(i,[292.7,26.4,math.pi,1.8,'fire'])
  for e in E:
   if e[:2]==[293.145,26.3]:e[0],e[2],e[3]=294.145,math.pi,1.09
   if e[:2]==[288.3,26.3]:e[0],e[2],e[3]=289.3,math.pi,5.0
 if f==2:
  # Diagonal opening was a gold stripe across the well. No wall to seal.
  open18(9,[322.92,14.50,-.737,1.8,'open'],False)
  open18(10,[304.43,19.10,-2.97,1.8,'open'])
  open18(11,[325.12,16.49,-.737,1.8,'open'])
  open18(28,[321.22,20.768,-2.473,1.20,'card'])
 if 2<=f<=10:
  # Either side of the lobby the free jambs are at the ends of two
  # oblique returns. Fitting the leaf to a cardinal axis blocks one end.
  for i,(x,z,a,w,k) in enumerate(D):
   if k=='card' and z==-42.5 and abs(abs(x-300)-25.24)<.01:
    east=x>300
    x1,z1=(324.693,-42.537) if east else (275.308,-42.540)
    x2,z2=(325.60 if east else 274.40),-43.40
    q=[(x1+x2)/2,(z1+z2)/2,math.atan2(z1-z2,x2-x1),math.hypot(x1-x2,z1-z2),k]
    log.append([i,D[i],q]);D[i]=q
 if f==12:
  for i in (3,2,1,0):
   d=D.pop(i)
   E.append([*d[:3],d[3]+.012,-.10,'voidrail18'])
   log.append([i,d,None])
 if f in (8,9,10):
  # West leaf fits between the inner faces of the WC and EV returns.
  i=next(i for i,q in enumerate(D) if q[:2]==[267.98,-47.6])
  refit(i,[268.13,-47.6,math.pi,1.66,'card'])
  # Align the two diagonally staggered leaves to one vestibule centre.
  i=next(i for i,q in enumerate(D) if q[0]==332.02 and q[1]==-47.6)
  open18(i,[332.10,-47.60,math.pi,1.12,'card'])
  j=next(i for i,q in enumerate(D) if q[-1]=='card' and q[0]>332.8 and -49.3<q[1]<-48)
  open18(j,[332.10,-48.475,-2.897,1.16,'open'])
 if f in (14,15):
  # Keep the loading lobby separate from staff rooms; staggered pair must line up.
  # Open near the wide end of each wedge. Beyond the old opening the
  # second wall crossed the walk line before the 90 cm station.
  for index,x in [(4,266.10),(10,333.90)]:
   d=D[index];a=d[2];z=d[1]-math.tan(a)*(x-d[0])
   open18(index,[x,round(z,3),a,1.34,'card'])
  if f==14:
   # R19 #1, #6: align the two necks on the staff line to the A lobby.
   # Keep their wall centre lines and the single card reader. Clear width
   # is 1.516 m once the 42 mm jamb on either side is installed.
   for i,x in [(3,275.60),(6,275.60),(12,324.48),(14,324.48)]:
    d=D[i];open18(i,[x,d[1],d[2],1.60 if i in (3,6) else 1.35,'open' if i in (6,14) else 'card'])
   # Changing room to W2: use the two existing jamb returns. No new wall
   # indices, so the fire fixture references keep their identities.
   d=D[8]
   assert d[:2]==[272.32,-39] and d[-1]=='card'
   refit(8,[*d[:3],2.10,'card'])
   for e in E:
    if e[:2]==[269.672,-38.9]:e[0]-=.075;e[3]-=.15
    if e[:2]==[274.93,-38.9]:e[0]+=.075;e[3]-=.15
   r['hardware']=[v for v in r.get('hardware',[]) if not
     (v[0]=='카드리더' and v[1] in (275.61,324.32) and v[2]==-41.6)]
  for v in r.get('hardware',[]):
   if v[0]=='문옆판' and f==14 and v[1]==275.73:
    v[1:3]=[274.15,-41.58]
   if v[0]!='카드리더':continue
   # Nearest jamb on the same wall, never a jamb on the next parallel wall.
   for i,old,q in log:
    dx,dz=v[1]-old[0],v[2]-old[1];a=old[2]
    if abs(dx*math.sin(a)+dz*math.cos(a))<.035 and math.hypot(dx,dz)<1.36:
     side=1 if dx*math.cos(a)-dz*math.sin(a)>0 else -1
     v[1:3]=[q[0]+side*math.cos(a)*(q[3]/2+.13),q[1]-side*math.sin(a)*(q[3]/2+.13)]
     break
  if f==14:
   for v in r.get('labels',[]):
    if v[1]==275.73:v[1:3]=[274.15,-41.56]
 if f in (13,14):
  # On a curved wall the door is the chord between both jambs, not a
  # tangent to the final segment. Use the facing ends of the actual walls.
  for i,(x,z,a,w,k) in enumerate(D):
   if k!='auto' or abs(z+40.3)>.06 or (f==13 and x>300):continue
   ends=[]
   for X,Z,A,L,W,*_ in E:
    if abs(W)>.11:continue
    for side in (-1,1):
     ends.append((X+side*.5*L*math.cos(A),Z-side*.5*L*math.sin(A)))
   p,q=[min(ends,key=lambda u:math.hypot(u[0]-x-s*w*.5*math.cos(a),u[1]-z+s*w*.5*math.sin(a))) for s in (-1,1)]
   assert 1.7<math.dist(p,q)<1.9
   refit(i,[(p[0]+q[0])*.5,(p[1]+q[1])*.5,math.atan2(p[1]-q[1],q[0]-p[0]),math.dist(p,q),k])
 # Thin plate-edge markers were inherited as openings. The 11F/12F
 # shell is solid here. The actual bridges at z=-45.7 remain open.
 # Inactive exterior shaft faces and facade-only stair references have
 # no visible or navigable counterpart in this section.
 for i in reversed(range(len(D))):
  x,z,a,w,k=D[i]
  # The 1F cinema's own entry, counters and staff gates have independent
  # geometry. These old retail markers referred to its interior, not doors.
  if ((f==1 and k=='open' and i in (5,6,7,8) and z in (3.5,9.5,-17.13,11.83))
      or (f in (11,12) and k=='open' and x in (280,320) and z in (-40.3,-38.16))
      or (f in (13,15) and k=='ev' and (x<265 or x>335))
      or (2<=f<=10 and k=='fire' and z==-16.31 and (x<265 or x>335))):
   log.append([i+4 if f==12 else i,D.pop(i),None])
 r['access18']=log
 return r

