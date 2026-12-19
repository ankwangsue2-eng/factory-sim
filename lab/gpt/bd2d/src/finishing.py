from fill import *
o,walls0,lean,used=pickle.load(open('/tmp/scene3','rb'));plan.update(o)
A=plan['b'];H={v['id']:v for v in A}
def furniture():
 obstacles=hard+walls0+lean+used+keep[1:]
 for h in A:
  if not h.get('shops'):
   f=sideframe(h,h['entryWing'],h['entry']);obstacles.append(block(f,0,.62,f[3],1.3))
  for k,x,y,a in h['yardItems']:
   p=loc(h['r'],x,y)
   w,d={'bench':(1.94,1.24),'line':(2.27,.16),'coal':(.84,.4),'jars':(1.56,.73),'gas':(.42,.42),'sink':(1,.72),'pots':(1.13,.4)}[k]
   obstacles.append(rect(*p,h['r'][2]+a*pi/2,w,d))
 ix=s.STRtree(obstacles);known=[]
 def pos(x,y,a,w,d):
  for radius in np.arange(.0,19,.19):
   for j in range(1+min(123,int(radius*29))):
    t=j*2.399;a0=a+int(j%5==2)*pi/2;p=[x+cos(t)*radius,y+sin(t)*radius]
    q=rect(*p,a0,w,d)
    if len(ix.query(q,predicate='dwithin',distance=.116))or len(walk.query(q,predicate='dwithin',distance=.509)):continue
    if cars.intersects(q)or any(v.distance(q)<.2 for v in known):continue
    known.append(q);return [xy(p),round(a0,5)]
 plan['seats']=[pos(23.21,119.824,.062,1.8,1.196),pos(32.253,148.547,-.476,2.134,1.196)]
 print('seats',plan['seats'])
 plan['carts']=[pos(x,y,a,1.82,.555)+[0]for x,y,a in [(30.99,120.29,.05),(34.59,140.49,1.535),(17.02,135.88,.147)]]
 for x,y,a in [(36.546,137.95,1.494),(103.8,157,1.5),(111,147,1.38),(103,135,1.33),(120,153,.10)]:
  p,u=pos(x,y,a,3.22,1.192);plan['carts'].append([xy(loc([*p,u],-.69,0)),u,1])
 plan['paves']=[]
 for l in walks:
  if streetland.covers(l)or l.distance(plaza)<.01:continue
  if l.length>.28:plan['paves'].append(list(l.coords))
 # Second pass. The modelled maru (porch) and tiled reveal extend past the footprint.
 move={'W4':['coal'],'P057':['bench','line'],'P324':['sink'],'P404':['line','jars'],'P407':['jars'],'P019':['jars'],'P039':['line']}
 moved=[]
 for k,L in move.items():
  h=H[k]
  for what in L:
   old=next((v for v in h['yardItems'] if v[0]==what),None)
   if not old:continue
   h['yardItems'].remove(old)
   a0,b0={'bench':(1.94,1.24),'line':(2.27,.16),'coal':(.84,.4),'jars':(1.56,.73),'gas':(.42,.42),'sink':(1,.72)}[what]
   for a1 in sorted((a for a in A if not a.get('shops')and a['wings'][0][5]=='flat' and not a.get('access2')),key=lambda a:dist(a['r'][:2],h['r'][:2])):
    u,v=local(area(a1),a1['r']).bounds[:2]
    found=False
    for axis in (0,1):
     x,y=np.meshgrid(np.arange(u+.23,-u,.21),np.arange(v+.23,-v,.21))
     a,b=(b0/2,a0/2)if axis else(a0/2,b0/2)
     xx,yy=x.ravel(),y.ravel();valid=np.where(s.covers(local(area(a1),a1['r']),s.box(xx-a,yy-b,xx+a,yy+b)))[0]
     for m in valid[::2]:
      t=rect(*loc(a1['r'],xx[m],yy[m]),a1['r'][2]+axis*pi/2,a0,b0)
      if len(ix.query(t,predicate='dwithin',distance=.26))or len(walk.query(t,predicate='dwithin',distance=.53))or cars.intersects(t)or any(t.distance(r)<.16 for r in known):continue
      known.append(t);a1['yardItems'].append([what,round(xx[m],5),round(yy[m],5),axis])
      moved.append((k,a1['id'],what));found=True;break
     if found:break
    if found:break
 print('relocated',moved)
 if Path('adjust.json').exists():
  for k,v in json.load(open('adjust.json')).items():
   if k=='trees':
    for i,(p0,r)in v.items():
     t=plan['trees'][int(i)-1];t[:2]=p0;t[3]=r
   else:H[k].update(v)
 for h in A:
  if h.get('access2'):
   s0=h['access2'];w0=frameOf(h,s0[0])[3];s0[4]=min(s0[4],w0-.18);s0[2]=min(max(s0[2],.083-w0/2),w0/2-.083-s0[4])
 dump();mask(H,plan['trees'])
 write('buildings',[['필지','계열','층','대문 x','y','마당 통로','안쪽 노드','소품']]+[[h['id'],h['family'],h['levels'],*h['gate'][:2],h.get('vestibule',''),h.get('node',''),' '.join(n[0]for n in h['yardItems'])]for h in A])
 write('market53',[['점포','원도','배정 필지','칸','전면 폭 m','x','y','간판','출입 노드']]+[['M%02d'%q['serial'],q['uid'],h['id'],i+1,round((frameOf(h,h['front'])[3]-.14)/len(h['shops']),3),*N[plan['w']['goals'][q['uid']]],q['sign'],plan['w']['goals'][q['uid']]]for h in A if h['family']=='M'for i,q in enumerate(h['shops'])])
if __name__=='__main__':furniture()
