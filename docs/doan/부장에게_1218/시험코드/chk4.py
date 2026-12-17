exec(open('chk3.py').read().split("print('=== PLAN3')")[0].replace('print(','(lambda *a,**k:None)('))
def hit(name,V):
  out=set()
  for r in R:
    L_,x,X,y,Y,h,H=r[:7]
    if X-x>30 or (X-x)*(Y-y)>400:continue
    for v in V:
      if min(X,v[1])-max(x,v[0])>.01 and min(Y,v[3])-max(y,v[2])>.01 and min(H,v[5])-max(h,v[4])>.01:out.add(tuple(r[:7]))
  print('##',name,len(out));[print('  ',k) for k in sorted(out)]
c=[(40-20*math.cos(i*math.pi/4000),14-10*math.sin(i*math.pi/4000)) for i in range(2001)]
for x0 in (28.3,28.6,29.0):
  for ys in (7.5,7.85,8.05):print('neck',x0,ys,round(min(math.dist((x0,ys),q) for q in c)-.11,2))
f=29.0;xs=f+E;xe=xs+7/t;xt=xe+E;print('B',f,round(xs,2),round(xe,2),round(xt,2));ab=xs+5/t;print('A 1F',f,round(xs,2),'B1',round(ab,2),round(ab+E,2))
y0,y1=9.58,12.65
V=[(f,xs,y0,y1,.02,2.3)]+[(xs+(xe-xs)*i/n,xs+(xe-xs)*(i+1)/n,y0,y1,max(.02,7*i/n-1),7*(i+1)/n+2.3) for i in range(n)]+[(xe,xt,y0,y1,6,9.3)]
hit('B+C',V);hit('A+west 1F',[(25.7,xs,8.05,9.58,.02,2.3),(25.7,f,9.58,12.65,.1,2.3)])
hit('deck4',[(xt,50,7.9,12.95,6.65,9.5)])
for x in (31.04,35,39.7,42.2):
  z=max(-5,min(0,-5+(x-31.04)*t));b=max(0,min(7,(x-xs)*t));print('D head',x,round(b-1-z,2))
def led4(eye,z0):
  N=20000;o=g=0;random.seed(1)
  for _ in range(N):
    X=34+12*random.random();Z=z0+8.4*random.random();bo=bg=0
    for yy in (y0+.05,y0+1.5,y0+1.6,y1-.05):
      k=(yy-eye[1])/(12.7-eye[1]);x=eye[0]+(X-eye[0])*k;z=eye[2]+(Z-eye[2])*k
      if f<=x<=xt:
        q=max(0,min(7,(x-xs)*t))
        if q-1<=z<=q+.2:bo=1
        elif q<z<=q+1.07:bg=1
    for yy in (7.9,10,12.5):
      k=(yy-eye[1])/(12.7-eye[1])
      if k<0:continue
      x=eye[0]+(X-eye[0])*k;z=eye[2]+(Z-eye[2])*k
      if x>=xt and 6.6<=z<=7.1:bo=1
    o+=bo;g+=bg and not bo
  return round(100*o/N),round(100*g/N)
for z0 in(3,7.9):print('LED4',z0,[led4(e,z0) for e in EY])
bx,by=f,10.35
P={'A->B':[(f,8.8),(27.8,8.8),(27.8,by),(f,by)],'door->B':[(40,4),(36,6.2),(30,6.8),(27.8,8.2),(27.8,by),(f,by)],'C exit->door':[(f,11.9),(27.5,11.9),(27.5,8.2),(30,6.8),(36,6.2),(40,4)],'door->D':[(40,4),(43.5,6.9),(43.5,10.35),(42.2,10.35)],'H4':[(xt,by),(48,10.8),(48,33),(50,33)],'H3':[(xt,by),(48,10.8),(48,38.2),(42.1,38.6),(42.1,44.1),(40,44.1)]}
for k,v in P.items():print(k,L(v))
# south aisle beside hole
print('south at x31.4',round(8.05-(14-10*math.sqrt(1-((31.4-40)/20)**2))-.11,2))
