import json,sys,math,collections
fr=json.load(open(sys.argv[1]))
# dedupe by time
d={}
for f in fr:d[round(f['t'],4)]=f
ts=sorted(d);F=[d[t] for t in ts]
print('unique frames',len(F),'dt',round((ts[-1]-ts[0])/(len(ts)-1),4))
J={k:i for i,k in enumerate([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,17,21,22,23])}
C=collections.Counter();ex=collections.defaultdict(list)
slide=[];yawr=[];agents=set()
prev={}
for fi,f in enumerate(F):
  cur={a['id']:a for a in f['ag']}
  for a in f['ag']:
    agents.add(a['id'])
    m=a['m']
    for fk in (5,8):
      o=m[J[fk]]
      if o[1]<-0.01:C['바닥뚫음(발<-1cm)']+=1
    p=prev.get(a['id'])
    if not p:continue
    dt=f['t']-F[fi-1]['t']
    if dt<=0:continue
    # foot slide: foot near ground in both frames
    for fk in (5,8):
      o=a['m'][J[fk]];q=p['m'][J[fk]]
      if o[1]<0.012 and q[1]<0.012:
        v=math.hypot(o[0]-q[0],o[2]-q[2])/dt
        slide.append((v,a['walk'],a['state']))
        if v>0.15: C['발미끄럼>15cm/s']+=1; ex['slide'].append((round(f['t'],2),a['id'],a['state'],round(a['walk'],2),round(v,2)))
    dy=abs(math.atan2(math.sin(a['ra']-p['ra']),math.cos(a['ra']-p['ra'])))/dt
    yawr.append(dy)
    if dy>math.radians(360): C['몸돌기>360도/s']+=1; ex['yaw'].append((round(f['t'],2),a['id'],a['state'],round(math.degrees(dy))))
    # local pop: wrist (hand origin) relative to pelvis
    for hk in (11,14,2):
      def rel(x):
        o=x['m'][J[hk]];b=x['m'][J[0]];return (o[0]-b[0],o[1]-b[1],o[2]-b[2])
      r1,r0=rel(a),rel(p)
      v=math.dist(r1,r0)/dt
      lim=(1.0 if a['walk']<0.01 and p['walk']<0.01 else 4.0) if hk!=2 else 0.8
      if v>lim: C[f'부위튐 j{hk} '+('정지' if lim==1.0 else '걷기' if lim==4.0 else '머리')]+=1; ex[f'pop{hk}'].append((round(f['t'],2),a['id'],a['state'],a['pose'],p['pose'],round(a['walk'],2),round(v,2)))
    # pelvis height jump
    vy=abs(a['m'][J[0]][1]-p['m'][J[0]][1])/dt
    if vy>0.6:C['골반높이튐>0.6m/s']+=1;ex['hip'].append((round(f['t'],2),a['id'],a['state'],a['pose'],round(vy,2)))
    if a['tier']!=p['tier']:C['LOD바뀜']+=1;ex['lod'].append((round(f['t'],2),a['id'],p['tier'],a['tier'],round(a['sh'])))
    if a['pose']!=p['pose']:C['자세번호바뀜']+=1;ex['posech'].append((round(f['t'],2),a['id'],a['state'],p['pose'],a['pose'],round(a['blend'],2),round(a['walk'],2)))
    # root jump
    rv=math.hypot(a['rx']-p['rx'],a['ry']-p['ry'])/dt
    if rv>2.5:C['위치순간이동>2.5m/s']+=1;ex['tp'].append((round(f['t'],2),a['id'],a['state'],round(rv,2)))
    # walk flicker
    if (a['walk']-p['walk'])*(p.get('dw',0))<0 : C['걷기값 오르내림 반전']+=1
    a['dw']=a['walk']-p['walk']
  prev=cur
print('agents',len(agents))
for k,v in C.most_common():print(k,v)
if slide:
  s=sorted(x[0] for x in slide);n=len(s)
  print('stance foot speed median %.3f p90 %.3f p99 %.3f max %.3f m/s  n=%d'%(s[n//2],s[int(n*.9)],s[int(n*.99)],s[-1],n))
  for lo,hi in((0,.01),(.01,.999),(.999,1.01)):
    q=sorted(x[0] for x in slide if lo<=x[1]<hi)
    if q:print(' walk[%s,%s) n=%d med %.3f p90 %.3f'%(lo,hi,len(q),q[len(q)//2],q[int(len(q)*.9)]))
for k,v in ex.items():print(k,len(v),v[:8])
