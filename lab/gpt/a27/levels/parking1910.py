"""Assemble 19.11 B2..5 geometry from the approved floor schedules and the R19.9.1 parking runtime.
Run python levels/parking1910.py from any directory. Requires Python 3.9+. No network."""
from pathlib import Path
import json,math,hashlib,sys
D=Path(__file__).resolve().parent
R=D/'1910'
P=D.parent/'packs'
def read(f):return f.read_text('utf-8-sig')
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def write(f,s):
 raw=s.encode('utf8')
 if not f.exists() or f.read_bytes()!=raw:f.write_bytes(raw)
def clean(p):
 for pg in p:
  for r in pg:
   if r and r[-1]==r[0]:r.pop()
 return p
def center(ring):
 x,z=zip(*ring)
 return ((min(x)+max(x))/2,(min(z)+max(z))/2,max(x)-min(x),max(z)-min(z))
def finishes(f,plan,i):
 # Lighting values are design targets. The game paints a light field and instances actual LED lenses.
 # schedule fields: floor hex, roughness, metalness, wall hex, roughness, metalness, Kelvin, lux, W, finish.
 p={
  'park':['#58606A',.55,.05,'#B8BCC2',.82,.02,4000,150,40,'논슬립 에폭시·노출 콘크리트'],
  'stall':['#58606A',.55,.05,'#B8BCC2',.82,.02,4000,100,40,'논슬립 에폭시·노출 콘크리트'],
  'stripe':['#F2F4F7',.75,0,'#E8B838',.75,0,4000,150,40,'융착 도료'],
  'guest':['#D8CFC0',.42,.04,'#D8CBB4',.45,.05,3000,300,18,'라임스톤 포세린·브론즈 몰딩'],
  'esc':['#D8CFC0',.42,.04,'#D8CBB4',.45,.05,3500,250,18,'포세린·에스컬레이터 하부등'],
  'toilet':['#C8C2B6',.62,.02,'#EAE4DA',.35,.02,3500,300,18,'논슬립 세라믹·아이보리 타일'],
  'stair':['#8A8E94',.78,.02,'#E6E3DC',.78,.02,4000,150,15,'논슬립 에폭시·방화도장'],
  'lift':['#D8CFC0',.42,.04,'#B8B2A6',.30,.85,3000,300,18,'포세린·스테인리스'],
  'valet':['#CFC6B8',.4,.05,'#6E4F3A',.40,.05,2700,250,18,'테라조·호두나무'],
  'service':['#787E86',.85,.02,'#D4D7DC',.85,.02,4000,150,30,'하드너 콘크리트·시멘트블록'],
  'plant':['#787E86',.85,.02,'#D4D7DC',.85,.02,5000,200,40,'하드너 콘크리트·시멘트블록']
 }
 p['desk']=p['valet'][:6]+[3000,400]+p['valet'][8:]
 p['drop']=p['park'][:6]+[3000,350,40,'논슬립 에폭시·하차 캐노피']
 schedules=f['schedule1910']
 targets={'guest':176 if i==2 else 84,'toilet':40,'stair':40,'valet':64 if i==2 else 0,'esc':24,'plant':112 if i==2 else 0,'service':38}
 lamps=[]
 categories={}
 for n,(id,gameid,kind,fam,bb) in enumerate(schedules):
  if kind=='esc':fam='esc'
  if id.startswith('발렛') or id.startswith('기사'):fam='valet'
  if id in ('발렛정산','발렛데스크'):fam='desk'
  if i==2 and id.startswith('B2-') and id not in ('B2-34','B2-30','B2-35','B2-29'):fam='plant'
  schedules[n][3]=fam
  if fam=='lift':continue # shared elevator cabin fixtures
  cat='valet' if fam=='desk' else fam
  categories.setdefault(cat,[]).append((gameid,bb,fam))
 if i==2:categories['valet'].append(('하차장',[304.6,-44.6,338.5,-39],'drop'))
 for cat,items in categories.items():
  areas=[(c-a)*(d-b) for _,(a,b,c,d),__ in items]
  count=[1]*len(items)
  for _ in range(targets[cat]-len(items)):
   j=max(range(len(items)),key=lambda j:areas[j]/(count[j]+.25))
   count[j]+=1
  for (id,(a,b,c,d),fam),total in zip(items,count):
   nx=max(1,min(total,round(math.sqrt(total*(c-a)/(d-b)))))
   for ix in range(nx):
    nz=total//nx+(ix<total%nx)
    for iz in range(nz):
     lamps.append([id,fam,round(a+(ix+.5)*(c-a)/nx,4),round(b+(iz+.5)*(d-b)/nz,4)])
 # Equally spaced parking field, removing all rooms and distributing rows over the actual slab.
 blocked=[r[4] for r in schedules]+([[304.6,-44.6,338.5,-39]] if i==2 else [])
 def available(x,z):
  if any(a-.36<x<c+.36 and b-.36<z<d+.36 for a,b,c,d in blocked):return False
  return True
 points=[]
 for step in [6,5.8,5.6,5.4,5.2,5,4.8,4.6,4.4]:
  points=[(x,z) for j in range(round(162.9/step)) for k in range(round(132.3/step))
   if available((x:=round(242.5+(k+.5)*step,3)),(z:=round(-91.9+(j+.5)*step,3)))]
  if len(points)>=431:break
 assert len(points)>=431
 for j in range(431):
  x,z=points[int((j+.5)*len(points)/431)]
  lamps.append(['주차장','park',x,z])
 f.update(materials1910=p,lamps1910=lamps)

def street_boundaries(s,slots,i):
 # Project the occupied footprints into maximal exposed axis-aligned segments.
 rects=[q['bb'] for q in s.values()]
 for t in slots:
  x,z=zip(*t['p'][0]);rects.append((min(x),min(z),max(x),max(z)))
 out=[]
 for j in (0,1):
  lines=sorted({v for r in rects for v in [r[j],r[j+2]]})
  for v in lines:
   events={}
   for r in rects:
    a,b,c,d=r[j],r[1-j],r[j+2],r[3-j]
    if not a<=v<=c:continue
    mask=(1 if a<v else 0)+(10000 if v<c else 0)
    events[b]=events.get(b,0)+mask
    events[d]=events.get(d,0)-mask
   count=0;start=None;side=0
   for y,n in sorted(events.items()):
    count+=n
    left=count%10000>0;right=count>=10000
    state=0 if left==right else 1 if left else -1
    if state==side:continue
    if side and y-start>=.8:
     if i!=2 or j!=1 or (abs(v+44.6)>.1 and abs(v+39)>.1) or y<=299:
      out.append([[v,start],[v,y]] if j==0 else [[start,v],[y,v]])
    start,side=y,state
 return out

def source(i):
 level=f'B{i}'
 f=json.loads(read(D/(level+'.js')).splitlines()[1].split(']=',1)[1].strip(';'))
 plan=json.loads(read(R/f'plan_{level}.json')); prior=json.loads(read(R/f'base_{level}.json'))
 s={q['id']:q for q in plan['spaces']}; park=f['park']
 f.update(rooms=[],cores=[],vl=[],doors=[],keep=[],corr={'p':f['plate']},t='발렛 전용 · 122대 · VALET 8면' if i==2 else '손님 직접 주차 · %d대'%len(plan['stalls']))
 ids={'C':'corridor'};cores={};kinds={}
 f['schedule1910']=[]
 for id,q in s.items():
  kind=q['k'];x,z,r,b=q['bb'];p=clean(q['p'])
  code,name=(id.split('.',1)+[''])[:2];ids[id]=id
  if kind=='wc':name={'WC남':'남자 화장실','WC여':'여자 화장실','장애인WC':'장애인·가족 화장실'}[name]
  if kind=='ev':
   name=name.replace('화물EV','화물 EV').replace('비상EV','비상용 EV')
   if name.startswith('EV'):name=('화물 EV ' if code=='FRT' else '고객 EV ')+(name[2:] or '1')
  if kind=='esc':name='에스컬레이터'
  if kind in ('ev','wc','esc','stair','lobby') or (kind=='hall' and q['core']):
   k='vest' if kind=='lobby' else kind
   ids[id]=code+'.'+name
   part=dict(n=name,k=k,sv='직원' if code=='FRT' or '화물' in name else '',st=1,p=p)
   cores.setdefault(code,[]).append(part)
   if k in ('ev','esc','stair'):
    fl=['B5','B4','B3','B2','B1']
    if not code.startswith('외곽'):fl+=['1F']
    if id=='E2.화물EV':fl=['B2','B1','1F']
    f['vl'].append(dict(id=ids[id],k=k,sv=part['sv'],ex=False,fl=fl,p=[(x+r)/2,(z+b)/2]))
  else:
   c={'hall':'lobby','corr_s':'staff','pipe':'mech','lounge':'lobby','desk':'staff','plant':'mech'}.get(kind,kind)
   f['rooms'].append(dict(id=id,n=q['n'],c=c,nw=0,od=0,vd=0,q=0,p=p))
  kinds[id]=kind
  family='guest' if kind in ('hall','esc') else 'toilet' if kind=='wc' else 'stair' if kind in ('stair','lobby') else 'lift' if kind=='ev' else 'valet' if kind in ('desk','lounge') else 'service'
  f['schedule1910'].append([id,ids[id],kind,family,q['bb']])
 f['cores']=[dict(id=k,parts=v) for k,v in cores.items()]
 f["panels1910"]=[]
 used=set()
 for a,ch in zip(plan['door_arrows'],plan['door_checks']):
  key,to=a['id'],a['to'];x=a['x'];z=a['z'];k=kinds[key];kt=kinds.get(to,'road')
  if k=='esc' or kt=='esc':continue
  if key in ('A.서측점검실','B.동측청소','B.동측설비','A.DSPS북피트','A.EV홀북청소','B.EV홀북청소','B.DSPS북피트','B.동측PD') and (i==2 or key not in ('B.동측청소','B.동측설비')):
   nx,nz={'A.서측점검실':(1,0),'B.동측청소':(-1,0),'B.동측설비':(1,0)}.get(key,(0,1))
   if key=='A.서측점검실':z=-46.1
   f["panels1910"].append([key,x,z,nx,nz,.4 if key=='B.동측PD' else 1.16])
   continue
  if ((to,key) in used or (key,to) in used) and not (key=='B.로비' and to=='C' and i==2):continue
  if k=='ev' and key=='E2.화물EV' and i>=3:continue
  if key=='뒷통로북' and to=='C':
   if i==2:x,z=264.05,-76.3
   else:x,z=263.075,1.0
  if key=='뒷통로남' and to=='C':x,z=263.075,10
  if key=='외곽SE.계단':x=344.37
  if key=='외곽SW.급기':z=54.52
  if key=='S동.로비' and to=='C':x,z=303.6,15.8
  if key=='환기동남' and to=='C':x,z=344.9,56.35
  if key=='서큰로비남' and to=='C' and i>=3:x,z=279,-6
  if key=='서큰로비북' and to=='C' and i==2:continue
  if key=='서큰로비동' and to=='C' and i==2:z=-26.6
  if key=='발렛라운지' and to=='발렛라운지남동':z=-10.1
  if key=='A.로비' and to=='C':x=280.7
  if key=='B.로비' and to=='C' and i!=2:x=319.3
  if key.endswith('.계단') and key[:1] in ('W','E'):x=266.025 if key[0]=='W' else 333.975
  span=ch['shared_m'] or 3.0
  w=1.8 if k in ('stair','lobby','ev') else 2.4 if k in ('lounge','hall') else 1.5 if k in ('plant','corr_s','desk') else 1.4 if k=='wc' else 1.2
  w=min(w,max(.75,span-.26))
  if key=='B.로비' and to=='C' and i==2:w=1.95
  if key=='S.장애인WC':w=1.2
  if key in ('B2-26','B2-30','B3-창고','B4-창고','B5-설비창고'):w=1.5
  if key=='S동.청소':w=.90;x=304.34
  if key=='외곽SW.급기':w=.90
  if key=='뒷통로남':w=1.28
  f['doors'].append(dict(a=ids[key],b=ids[to],p=[x,z],w=round(w,3)))
  used.add((key,to))
 if i==2:
  for x in (323.4,329.6):f['doors'].append(dict(a='발렛데스크',b='corridor',p=[x,-37.4],w=2.6,window1911=True))
 park['curbs1910']=street_boundaries(s,plan['stalls'],i)
 park.update(sides20=plan['sides20'],links20=plan['links20'],count=len(plan['stalls']),oneway=plan['oneway'],cols=plan['cols'],stalls=plan['stalls'],dropoff1910=plan['dropoff_bays'])
 park.update(floor=plan['perimeter1911']['floor'],perimeter1911=plan['perimeter1911'])
 rows=[]
 for slot in plan['stalls']:
  clean([slot['p']]);x,z,w,l=center(slot['p'][0])
  number=slot['posted'];face=slot['face']
  rows.append(dict(num=number,type=slot['t'],c=[x,z],face=face,depth=round(max(w,l),4),width=round(min(w,l),4)))
 f['rooms'].append(dict(id='주차1910',n='주차장',c='parking',p=[z['p'] for z in park['stalls']]))
 park['islands']=[p for p in park['islands'] if (center(p[0])[0]<254 or center(p[0])[0]>342 or center(p[0])[1]<-65 or center(p[0])[1]>50)]
 # Do not reserve a hatched island over the access strip at a maintenance or fire door.
 park['islands']=[p for p in park['islands'] if not ((269<center(p[0])[0]<272.2 and center(p[0])[1]>53) or (i==2 and center(p[0])[1]>53 and 289<center(p[0])[0]<345) or (i==2 and center(p[0])[1]<-73 and 289<center(p[0])[0]<295))]
 old=[q for q in prior['fire']['points'] if q[0]<254 or q[0]>341 or q[1]<-64 or q[1]>49]
 park['fire18']={'points':old,'test':{'floor':level,'source':'R19.11','perimeter':len(old)}}
 drive=prior['drive']
 if i>=3:drive[0][0]=282.3;drive[1][0]=317.60;drive[3][1]=-41.6
 marks={'floor':level,'stalls':rows,'driveWay18':drive,'zebras':[]}
 spec={'floor':level,'walls':[],'doors':[]}
 prints={'floor':level,'labels':[],'hangs':[]}
 finishes(f,plan,i)
 code='// R19.11 · '+level+' · levels/parking1910.py\n(window.DEPT_FLOORS=window.DEPT_FLOORS||{})["'+level+'"]='+js(f)+'\n;\nfloorSource["'+level+'"]='+js(js([spec,marks,prints]))+'\n;\n'
 return code+(read(R/'valetArt.js') if i==2 else '')+'\n'
def runtime():
 lines=read(R/'parking1991.tpl').splitlines()
 def setl(a,b,text):
  lines[a-1:b]=[text]+['']*(b-a)
 def sub(n,a,b):
  assert a in lines[n-1],(n,a)
  lines[n-1]=lines[n-1].replace(a,b)
 # Rebuild the operating scene on the current geometry. Retain non-plan logic and the car kit.
 setl(3177,3177,lines[3176].split('if(d.wc)paintQ')[0])
 setl(3303,3313,"""  if(o.k==='stair'){
   const ds=doorsOf(o.id),pt=ds[0]?.p||[(x0+x1)/2,(z0+z1)/2]
   SPOTS.push({n:o.id+' 계단참',p:pt});LINKS.push({k:'stair',id:o.id,core:o.core,p:pt,vl:vl?.fl})
  }""")
 setl(3314,3327,"""  else if(o.k==='ev'){const dd=doorsOf(o.id)[0];if(dd)LINKS.push({k:'ev',id:o.id,core:o.core,p:[(x0+x1)/2,(z0+z1)/2],door:dd.p,vl:vl?.fl})}""")
 setl(3489,3491,' const family18={entry:[286.125,18.2,1.2],normal:[0,-1],width:3.25,depth:3.2,turn:[286.125,19.8,1.5],alarm:true,rails:2};')
 setl(3519,3519,"")
 setl(4044,4044,';yield;')
 setl(4629,4629,'')
 sub(4135,'for(let k=0;k<r.length;k++){if(k===fr)',"fr=r.findIndex((a,j)=>{let t=r[(j+1)%r.length];return ((a[0]+t[0])*.5-(Math.min(...r.map(v=>v[0]))+Math.max(...r.map(v=>v[0])))*.5)*s.face[0]+((a[1]+t[1])*.5-(Math.min(...r.map(v=>v[1]))+Math.max(...r.map(v=>v[1])))*.5)*s.face[1]>1});for(let k=0;k<r.length;k++){if(k===fr)")
 setl(4139,4139,'   const f=s.face;')
 setl(4548,4556,"""  ARROWS.length=0
  for(const [lane,station] of ARR_U){
   let [x,z]=segP(lane,station),shift=cenAt(x,z,lane.dx,lane.dz)
   if(F.n==='B2'&&Math.abs(z+41.8)<.2)continue
   x-=lane.dz*shift;z+=lane.dx*shift
   if(onZebra(x,z,1.34)||ARROWS.some(([u,v])=>Math.hypot(x-u,z-v)<3))continue
   ARROWS.push([x,z]);ARROWL.push([x,z,...lane.a,lane.dx,lane.dz,shift]);arrow(x,z,lane.dx,lane.dz,.016)
  }""")
 setl(3371,3430,read(R/'wc1910.js'))
 setl(7349,7349,'')
 setl(7353,7394,'')
 setl(7396,7463,'')
 setl(6929,6934,"""  const id=core.id+'.'+q.n,spec=game.nav.wc[id]
  for(const unit of spec?.fixtures||[])if(unit.kind==='sink'){
   bar('mirrors',unit.x-.27*unit.dx,unit.z,2.055,.79,.055,pi/2,warm)
   wash(unit.x,unit.z,0,.98,.87,warm,.12)
  }""")
 setl(2900,2900,lines[2899].replace("F.kind!=='식품관'||",''))
 sub(3082,'let need=!(', "let need=!( [REG[rA],REG[rB]].every(t=>t?.c==='lobby'||t?.k==='hall')||")
 setl(3100,3100,lines[3099].replace('||islM[k1]','').replace('||islM[k2]',''))
 sub(2998,"o.id==='B2-13'?6:undefined","/발렛|기사휴게/.test(o.id)?6:undefined")
 setl(3519,3519,read(R/'furniture1910.js'))
 setl(7995,7995,""" S.add(game.group)
 const n=game.nav
 SPEC.walls=n.wseg.map(([cx,cz,dx,dz,length_m,thick_m,,,,,height_m])=>({cx,cz,dx,dz,length_m,thick_m,height_m}))
 const names=new Map(n.REG.map(v=>[v.id,v.n]))
 SPEC.doors=n.doors.filter(d=>!d.skip).map(d=>{
  const parts=n.doorhw.find(q=>q.a===d.a&&q.b===d.b&&Math.hypot(q.p[0]-d.p[0],q.p[1]-d.p[1])<.001)
  return {x:d.p[0],z:d.p[1],dir:d.dir,width_m:d.w,between:[d.a,d.b].map(id=>names.get(id)||id),type:parts?.type||'open'}
 })
 SPEC.door_type_count={};for(const d of SPEC.doors)SPEC.door_type_count[d.type]=(SPEC.door_type_count[d.type]||0)+1
 PRINT.labels=game.labels;PRINT.hangs=n.hangs
 stairModel1910=vertical1910()
 MARKS.zebras=n.zebras;MARKS.arrowLines=n.arrowL;MARKS.noEntry=n.noEntry
 """)
 setl(7997,7997," const architecture=review1910(game,SPEC,MARKS,stairModel1910)")
 setl(8001,8001,' const floor=auditMarks(game,MARKS,PRINT,printMesh)')
 setl(6547,6547,read(R/'audit20.js')+'\n'+lines[6546].replace('function auditMarks(', 'function auditMarks1991('))
 setl(8003,8003," const signs=auditSigns20(game,printMesh)")
 setl(8006,8006,""" const doorsCheck={errors:[],actual:SPEC.doors.length,handles:floorDoorHandles.length},gait=full?gaitAudit():skip()
 for(const leaf of game.leaves)if(!['cabin','family18'].includes(leaf.k)&&!SPEC.doors.some(d=>d.type===leaf.k&&Math.hypot(d.x-leaf.p[0],d.z-leaf.p[1])<.001))doorsCheck.errors.push('문짝 '+leaf.p)""")
 setl(7958,7958,read(R/'runtime1910.js')+'\n'+lines[7957])
 setl(11265,11265,'')
 setl(11286,11286,""" for(const m of stairModel1910.high){const visible=pitch<.79&&size<32;if(visible!==m.visible){m.visible=visible;dirty=true}}
 if(dirty)bake()""")
 setl(7947,7947,"   if(manoeuvres.includes(s.num)||!valetFleet14?.spaces.has(s.num)&&(i%7===1||i%5===0||s.depth<4.45||s.width<2.12))continue")
 setl(11257,11260," if(seIslands.some(i=>i.bars<1||i.area<=0)){q11.errors.push('외곽 SE 빗금 형상');q11.pass=false}")
 setl(7503,7506,""" const paths=LEVEL==='B2'?[[291,-34,3,0],[280.4,-35,5,0],[314.5,-28,11,0],[312,-17,7,0],[273.4,-20,6,0]]:[[271.5,-40,7,0],[274.25,-41,8,0],[277.2,-41.5,9,0],[272.1,-24,8,0],[273.4,-14,8,pi],[326.4,-39,7,0],[327.6,-41,8,0],[327,-25,7,0]]""")
 setl(516,518,""" const refs=rows.map(r=>({x:r.x+r.fx*.045,z:r.z+r.fz*.045}))
 const tips=[]""")
 sub(4535,'if(D<20)continue',"if(D<20||(F.n==='B2'&&Math.abs(s.a[1]+41.8)<.1))continue")
 sub(4587,'watt,mark','watt,mark,WSEG,regAt')
 setl(519,519,""" function place({A,plate,face,V3,LABELS,RSIGN,watt,mark,WSEG,regAt}){
  const placed=[]
  for(const [n,r] of rows.entries()){
   let score=Infinity,p
   for(const [mx,mz,dx,dz,len,t] of WSEG){
    if(Math.abs(dx*r.fx+dz*r.fz)>.01||len<r.w+.08)continue
    const h=(len-r.w)*.5-.03,u=Math.max(-h,Math.min(h,(r.x-mx)*dx+(r.z-mz)*dz))
    const x=mx+dx*u+r.fx*(t*.5+.004),z=mz+dz*u+r.fz*(t*.5+.004),dist=Math.hypot(x-r.x,z-r.z)
    if(dist>=score||placed.some(q=>Math.hypot(q.x-x,q.z-z)<r.w+.18))continue
    if([-1.3,0,1.3].some(k=>regAt(x+r.fx*.77+dx*k,z+r.fz*.77+dz*k)!==0))continue
    p={x,z};score=dist
   }
   if(!p)continue
   placed.push(p);Object.assign(r,p)
   refs[n]={x:p.x+r.fx*.045,z:p.z+r.fz*.045}
  }""")
 setl(7503,7512,""" const paths=LEVEL==='B2'?[[291,-34,3,0],[280.4,-35,5,0],[314.5,-28,11,0],[312,-17,7,0],[273.4,-20,6,0]]:[[271.5,-40,7,0],[274.25,-41,8,0],[277.2,-41.5,9,0],[272.1,-24,8,0],[273.4,-14,8,pi],[326.4,-39,7,0],[327.6,-41,8,0],[327,-25,7,0]]
 const add=(x,z,len,r)=>{
  if(routes.length>=12)return false
  for(let s=0;s<Math.ceil(len/.05)+1;s++){
   const d=Math.min(len,s*.05)
   for(const w of [-.32,-.22,0,.22,.32]){
    if(![2,6,7,8].includes(code(x+d*sin(r)+w*cos(r),z+d*cos(r)-w*sin(r))))return false
   }
  }
  routes.push({x,z,len,r,offset:3.74*routes.length+4.68})
  if(walkEnvelope().pass)return true
  routes.pop();return false
 }
 for(const row of paths)add(...row)
 for(const x of [271.5,273.5,272.5,274.25,325.74,326.57,327.52,328.48,272.04,327.12,277.72,322.28,288,312.1,311.1]){
  for(const [z,l] of [[-27,9],[-38,8],[-18,6],[-11.8,3.2]])if(add(x,z,l,0))break
  if(routes.length>=12)break
 }""")
 sub(7831,"if(clearance<0)errors.add(key+' collision')","if(clearance<0){if(!errors.has(key+' collision'))errors.add('trace '+key+' '+[p.x,p.z,q.x,q.z].join(','));errors.add(key+' collision')}")
 sub(7854,"errors.add('vehicle outside drive grid')","{if(!errors.has('vehicle outside drive grid'))errors.add('grid '+[q.x,q.z,x,z,nav.code[k]]);errors.add('vehicle outside drive grid')}")
 setl(2842,2845,"""const COL={slab:'#CFCBC2',slabSide:'#A9A59D',lane:'#58606A',band:'#9AD9F6',bandLine:'#F2F4F7',stall:'#58606A',line:'#F2F4F7',dis:'#3A5F8F',ev:'#5E8F76',arrow:'#F2F4F7',zebra:'#F2F4F7',
 wall:'#D4D7DC',wallTop:'#6A645C',wallO:'#B8BCC2',door:'#2D323A',fire:'#5B5F63',steel:'#B8B2A6',
 mech:'#787E86',store:'#787E86',wc:'#C8C2B6',hall:'#D8CFC0',vest:'#8A8E94',stair:'#8A8E94',stairStep:'#8A8E94',evPit:'#3A3E44',evCar:'#D8CFC0',shaft:'#787E86',
 col:'#B8BCC2',colBand:'#6B5470',colBand2:'#2D323A',ramp:'#A9A7A0',rampWall:'#B8BCC2',curb:'#CFC8BC',vip:'#58606A'};""")
 sub(2998,"fin(ROOMC[o.c],","fin(/발렛|기사휴게/.test(o.id)?'#CFC6B8':ROOMC[o.c],")
 sub(3044,"REG[r]?.id==='B2-13'","REG[r]?.id==='발렛라운지'")
 sub(3045,"eq(mx,323.2)","eq(mx,321)")
 sub(3046,"eq(mz,-32.6)||","")
 sub(3155,"const wc=fin(w.t>TW?COL.wallO:COL.wall,'벽');","const sel=[REG[w.rA],REG[w.rB]],wc=fin(sel.some(t=>t?.k==='wc')?'#EAE4DA':sel.some(t=>t?.k==='stair'||t?.k==='vest')?'#E6E3DC':sel.some(t=>t?.k==='ev')?'#B8B2A6':sel.some(t=>t?.k==='hall'||t?.c==='lobby')?'#D8CBB4':w.t>TW?COL.wallO:COL.wall,'벽');")
 sub(3500,'(park&&!SP?4.8:7.2)','28.8')
 sub(3518,"if(/창고|보관/.test(nm))","if(!/기사장비창고|발렛데스크|기사휴게/.test(o.id)&&/창고|보관|청소도구/.test(nm))")
 sub(3795,'d.w/2+.3','d.w/2+1.5')
 setl(6905,6919,"")
 setl(6935,6935,""" }
 counts.design={};counts.scheduled=plan.lamps1910.length
 const color={2700:'#FFD8A8',3000:'#FFE6C7',3500:'#FFEFDA',4000:'#FFF5EA',5000:'#FAFDFF'}
 for(const [id,family,x,z] of plan.lamps1910){
  const [,,,,,,K,lux]=plan.materials1910[family]
  const luminous=color[K],r=family==='park'?3.6:family==='service'||family==='plant'?2.35:1.66
  counts.design[family]=(counts.design[family]||0)+1
  if(['guest','valet','desk','toilet'].includes(family)){
   points.push({x,z,h:family==='toilet'?2.58:cap,L:.176,w:.176,a:0,c:luminous,tilt:0});counts.downlights++
  }else {
   const L=family==='park'?1.26:family==='drop'?2.1:family==='stair'?.38:.77
   bar('services',x,z,plan.h-.52,L,.154,family==='esc'?pi/2:0,luminous)
  }
  wash(x,z,0,r,r,luminous,lux*.0004)
 }""")
 setl(7139,7139,'        b=wc*vec3(1.94,1.82,1.8)*(vec3(.34)+3.4*light);')
 setl(7141,7141,'        b=wc*vec3(1.94,1.82,1.8)*(vec3(.55)+3.65*light);')
 setl(7157,7157,'        vec3 cream=wc*(valet?1.18:1.85);')
 sub(7161,'19.6,28.6','17.4,28.6')
 sub(7195,'boot.mobile?.32:.62','.85')
 sub(7195,'=.285','=.30')
 setl(4684,4684,""" if(!p)return
 const hydrantGoal=F.n==='B2'?24:22,extGoal=hydrantGoal*4
 const fireSites=LABELS.filter(t=>t.t==='소화전').map(t=>[t.x,t.z,t.nx,t.nz,2,0,1])
 const candidates=[]
 const clear=(x,z,nx,nz)=>{
  if(DOORS.some(d=>!d.skip&&Math.hypot(d.p[0]-x,d.p[1]-z)<1.75))return false
  if(F.panels1910.some(q=>Math.hypot(q[1]-x,q[2]-z)<1))return false
  for(const q of [.3,.85,1.02]){
   const k=at(x+nx*q,z+nz*q)
   if(k<0||blk[k]||sid[k]||ramp[k])return false
   const o=REG[reg[k]]
   if(!o||o.k&&!['vest','hall'].includes(o.k))return false
   if(o.t==='room'&&!['staff','lobby','mech','store'].includes(o.c))return false
  }
  return true
 }
 for(const [index,[a,b,u,v,l,t]] of WSEG.entries()){
  if(l<.88)continue
  const m=Math.max(1,Math.floor(l/2.5))
  for(let j=0;j<m;j++)for(const sg of [-1,1]){
   const nx=-v*sg,nz=u*sg,s=(j+.5)*l/m-l*.5,x=a+s*u+nx*t*.5,z=b+s*v+nz*t*.5
   if(clear(x,z,nx,nz))candidates.push([x,z,nx,nz,0,index,0])
  }
 }
 for(const [index,pg] of F.park.cols.entries()){
  const xs=pg.map(v=>v[0]),zs=pg.map(v=>v[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs)
  for(const [nx,nz] of [[0,-1],[0,1],[-1,0],[1,0]]){
   const x=(a+b+nx*(b-a))*.5,z=(c+d+nz*(d-c))*.5
   if(clear(x,z,nx,nz))candidates.push([x,z,nx,nz,1,index,0])
  }
 }
 const gap=candidates.map(([x,z])=>Math.min(25000,...fireSites.map(q=>(q[0]-x)**2+(q[1]-z)**2)))
 while(fireSites.length<extGoal&&candidates.length){
  let j=0;for(let k=1;k<gap.length;k++)if(gap[k]>gap[j])j=k
  if(gap[j]<1.6**2)break
  const chosen=candidates[j]
  chosen[6]=+(fireSites.length<hydrantGoal)
  fireSites.push(chosen)
  for(let k=0;k<gap.length;k++)gap[k]=Math.min(gap[k],(chosen[0]-candidates[k][0])**2+(chosen[1]-candidates[k][1])**2)
 }
 p.points=fireSites
 p.test={floor:F.n,total:fireSites.length,hydrants:fireSites.filter(q=>q[6]).length,columns:fireSites.filter(q=>q[4]===1).length}
""")
 sub(3239,'<=4)','<=38)')
 setl(4712,4712,""" cabinets18();
 {
  const count=Math.min(16,F.park.cols.length)
  for(let j=0;j<count;j++){
   const pg=F.park.cols[Math.floor(j*F.park.cols.length/count)],xs=pg.map(v=>v[0]),zs=pg.map(v=>v[1]),cx=(Math.min(...xs)+Math.max(...xs))*.5,cz=(Math.min(...zs)+Math.max(...zs))*.5
   const sg=cx<300?1:-1,x=cx+sg*.54,y=Math.min(2.42,F.h-1.07)
   cylA(A.solid,[cx,y,cz],[x,y,cz+.60],.047,7,'#6A7080',true)
   cylA(A.solid,[x,y,cz+.60],[x+sg*.05,y,cz+.60],.327,16,'#CB672C',true)
   cylA(A.metal,[x+sg*.05,y,cz+.60],[x+sg*.071,y,cz+.60],.301,16,'#BAC9D3',true)
   mark('반사경',x,y,cz+.60,sg,0)
  }
 }""")
 sub(2173,"!['B2-13','B2-14'].includes(lob.id)","!['S.로비','S동.로비','발렛라운지','발렛정산'].includes(lob.id)")
 sub(2682,"if(ts!=null)","if(ts!=null&&!(F.n==='B2'&&Math.abs(P.X[1]+41.8)<.02&&ux<0))")
 setl(2457,2459,"""  place('reg',277.6,-41.52,0,1)
  place('board',279.2,-41.52,0,1)""")
 setl(2462,2467,"")
 sub(3506,"if(/대차/.test(nm))","if(/대차/.test(nm)&&!o.id.startsWith('뒷통로'))")
 sub(3506,"if(/창고|보관/.test(nm))","if(!/기사장비창고|발렛데스크|기사휴게/.test(o.id)&&/창고|보관/.test(nm))")
 sub(3795,"RACKLEFT-=u1-u0;","""const mx=ax?(u0+u1)*.5:v0+D*.5,mz=ax?v0+D*.5:(u0+u1)*.5,hx=ax?(u1-u0)*.5:D*.5,hz=ax?D*.5:(u1-u0)*.5
  if(DOORS.some(d=>!d.skip&&Math.abs(d.p[0]-mx)<hx+(d.dir?.[0]?d.w*.5:1.56)&&Math.abs(d.p[1]-mz)<hz+(d.dir?.[0]?1.56:d.w*.5)))return
  RACKLEFT-=u1-u0;""")
 sub(4108,"if(reach&&","if((reach||DOORS.some(d=>!d.skip&&Math.hypot(d.p[0]-x,d.p[1]-z)<2.28))&&")
 sub(2961,"const OBJS={};","const placements=Object.create(null),OBJS={};")
 sub(2961,"if(!OBJS[n])","placements[n]=(placements[n]||0)+1;if(!OBJS[n])")
 sub(4832,"const nav={","const nav={placements,")
 sub(3239,"(CCTVN=(CCTVN||0)+1)<=38","(CCTVN=(CCTVN||0)+1)<=38")
 sub(3835,"[[5.2,'c'],","[[5.2,'c'],[5.2,'c'],")
 sub(3835,'1.2*3','1.2*4')
 sub(3842,'/* 주·예비·충압 */',"hpump(f,11.2,.2,1.1,RED,'#8f2a22');/* 주·예비·충압 */")
 sub(1893,"obox(p0[0],p0[1],sd[0],sd[1],1.5","for(const g of [-.45,.45])obox(p0[0]+sd[0]*g,p0[1]+sd[1]*g,sd[0],sd[1],.61")
 sub(1895,"mark('멈춤턱',p0[0],.05,p0[1]","for(const g of [-.45,.45])mark('멈춤턱',p0[0]+sd[0]*g,.05,p0[1]+sd[1]*g")
 sub(4712,"const count=Math.min(16,F.park.cols.length)","""const n=38-(placements.CCTV||0)
  for(let i=0;i<n;i++){
   const pg=F.park.cols[Math.floor(i*F.park.cols.length/n)],xs=pg.map(v=>v[0]),zs=pg.map(v=>v[1]),cx=(Math.min(...xs)+Math.max(...xs))*.5,cz=(Math.min(...zs)+Math.max(...zs))*.5
   const ax20=i%4,rx20=[1,0,-1,0][ax20],rz20=[0,1,0,-1][ax20],x=cx+rx20*.47,y=3.04,tz=cz+rz20*.47
   cylA(A.solid,[cx,y,cz],[x,y,tz],.03,6,'#D9DBD7',true)
   cylA(A.solid,[x,y-.09,tz],[x,y,tz],.082,8,'#E9E9E6',true)
   cone(A.solid,[x,y-.09,tz],[x,y-.17,tz],.081,.036,8,'#2A2D31',true)
   mark('CCTV',x,y,tz,rx20,rz20)
  }
  const count=Math.min(16,F.park.cols.length)""")
 sub(3925,"lx1-6.3","lx1-5.1")
 sub(3925,"xa+7.0","lx1-.62")
 sub(3953,"xa+7.0","lx1-.62")
 sub(3926,"rug(xa+1.9,lz1-9.4,lx1-3.5,lz1-2.4);","rug(xa+1.48,lz1-9.4,lx1-.64,lz1-2.4);")
 sub(3974,"lz1-1.9","lz1-2.25")
 sub(3932,"for(const gzz of [lz0+2.8,gz])","for(const gzz of [lz0+2.8,gz])")
 sub(3974,"for(const [gx,gzz]","""for(const tx of [306.24,310.66]){
    const z=-10.54
    rug(tx-1.89,z-1.42,tx+1.89,z+1.41)
    sofa(tx,z+.86,0,-1,2.17,3,UPH,UPH2)
    table(tx,z-.33,1.0,.61)
    arm(tx+1.32,z-.38,-1,0,UPHB,'#5A6672')
   }
   for(const [gx,gzz]""")
 setl(7187,7187,"""      // Baked light field is shared between every camera. Apply the surveyed floor finish to the grazed reflection.
      vec2 surface=kind<.5?vec2(.75,0.):kind<1.5?vec2(.55,.05):kind<2.5?vec2(.42,.04):
        kind<3.5?vec2(.85,.02):kind<4.5?vec2(.62,.02):kind<5.5?vec2(.55,.05):
        kind<6.5?vec2(.40,.05):vec2(.96,.00);
      vec3 V=normalize(cameraPosition-pt);
      float rim=pow(clamp(1.-abs(V.y),0.,1.),3.);
      b+=((1.-surface.x)*(.045+.42*rim)+surface.y*.06)*light*contact;
      b*=mix(vec3(.47,.51,.625),vec3(1.),shad);""")
 sub(4345,'for(const pg of F.corr.p)for(const r of pg)for(let k=0;k<r.length;k++)','for(const r of P.curbs1910)for(let k=0;k<1;k++)')
 # R19.11. Use the emitted bay IDs everywhere, including the optional demonstration.
 setl(7497,7497,"""const manoeuvres=LEVEL==='B2'?['E-25','S-07']:[[288.25,-24.1,'장애인'],[311.55,-29.4,'']].map(([x,z,k])=>MARKS.stalls.filter(q=>q.type===k&&Math.abs(q.c[0]-x)<.05).sort((a,b)=>Math.abs(a.c[1]-z)-Math.abs(b.c[1]-z))[0].num)
const demonstration1911=new URLSearchParams(location.search).get('parked')!=='0'""")
 sub(11245,"if(LEVEL==='B2')","if(LEVEL==='B2'&&demonstration1911)")
 sub(8008,'addCars();','if(demonstration1911)addCars();')
 sub(7670,'if(valet)','if(valetFleet14)')
 sub(7895,'if(!valet)','if(!valetFleet14)')
 sub(3506,"if(/쓰레기/.test(nm))", "if(F.schedule1910.some(r=>r[1]===o.id&&r[2]==='store')&&!/쓰레기/.test(nm)||/청소도구|청소 도구/.test(nm))continue;if(/쓰레기/.test(nm))")
 sub(3185,'{const A_=',"{if(d.window1911){DOORHW.push({p:d.p,a:d.a,b:d.b,type:'window'});return}const A_=")
 sub(4052,'const VIP=new Set();','const VIP=new Set();if(F.n===\'B5\')P.stalls.forEach((s,i)=>{if(s.t===\'VIP\')VIP.add(i)});else ')
 # Ramp lettering is shown on signs only. No wrong-floor text on the pavement.
 setl(4303,4303,'')
 for n in (4643,4644):sub(n,'P(.55','P(.60')
 sub(4148,"if(s.t==='장애인')LABELS", """if(s.t==='장애인'){
    // The shared clear strip runs to the paired centreline.
    const U=depth/2-.18,V=wid/2,inner=V-.80,side=s.aisleSide20
    for(let u=-U+.04;u<U-.97;u+=.51){
      const pt=(du,v)=>V3(c[0]+f[0]*(u+du)+sd[0]*v*side,.017,c[1]+f[1]*(u+du)+sd[1]*v*side)
      face(A.paint,[pt(0,inner),pt(.104,inner),pt(.904,V),pt(.80,V)],[0,1,0],'#E8B838')
    }
    paintQ(c[0]+sd[0]*inner*side,c[1]+sd[1]*inner*side,f[0],f[1],2*U,.06,.017,'#E8B838')
   }
   if(s.t==='임산부')LABELS.push({t:'임산부',x:c[0],z:c[1],y:.017,h:.42,kind:'paint',rot:Math.atan2(f[0],f[1]),fg:'#F8D1DB',g:1})
   if(s.t==='장애인')LABELS""")
 # Add pavement along both fronts. The crossing spans the moving lane only.
 setl(4413,4413,lines[4412]+'\n'+read(R/'walk1911.js'))
 sub(4425,'q.z-cz_)<7','q.z-cz_)<3')
 sub(4426,"['hall','vest','ev']","['hall','vest','ev','stair']")
 setl(4426,4426,"  if(!opt.xw)for(const d of DOORS){if(d.skip||!d.dir||d.b!=='corridor'||d.window1911||d.kind==='ev')continue;")
 setl(4421,4421,"  const preCross20=code.slice();\n"+lines[4420])
 sub(4423,"if(st<0||en<0||","if(st<0||en<0||en-st<2||")
 setl(4487,4490,read(R/'cross1911.js'))
 setl(4449,4455,"""  ;yield;for(const q of BANDQ){if(q[8])continue;const [x,z,dx,dz,L,Wd]=q;paintQ(x,z,dx,dz,L,Wd,.010,fin(COL.band,'바닥'))}""")

 sub(4548,"if(F.n==='B2'&&Math.abs(z+41.8)<.2)continue","if(F.n==='B2'&&Math.abs(z+40.75)<.2)continue")
 sub(4548,"x-=lane.dz*shift;z+=lane.dx*shift","if(Math.abs(x-282.3)<.05&&lane.dz||Math.abs(x-317.6)<.05&&lane.dz)shift=0;x-=lane.dz*shift;z+=lane.dx*shift;if(onZebra(x,z,1.55))continue")
 sub(4535,'+41.8','+40.75')
 setl(4557,4557,""" if(F.n==='B2')for(const [x,z] of [[306.3,-40.35],[315.1,-40.35],[323.4,-40.35],[333.8,-41.4]]){
   if(onZebra(x,z,1.35))continue
   ARROWS.push([x,z]);ARROWL.push([x,z,340.4,-40.75,-1,0,0]);arrow(x,z,-1,0,.027)
 }""")
 setl(4237,4237,"")
 sub(11323,"get labels()", "get roadView20(){return boot.debug?{S,D,R,cam,T}:null},get nav1911(){return boot.debug?game.nav:null},get labels()")
 setl(572,572,"if(/^B[2-5]$/.test(LEVEL)){")
 sub(3935,'xa-2.20','xa-1.485')
 sub(3935,'xa-1.85','xa-1.135')
 sub(3936,'xa-2.1','xa-1.31')
 sub(6208,'cubicles.length!==20','cubicles.length!==24')
 setl(4329,4329,read(R/'perimeter1911.js')+'\n'+lines[4328])
 setl(4831,4831,lines[4830]+"""
 if(park){
  const edge=F.park.perimeter1911
  for(let k=0;k<N;k++){
   const x=cx(k%W),z=cz((k/W)|0)
   if(edge.lot.some(([a,b,c,d])=>x>=a&&z>=b&&x<=c&&z<=d))continue
   if((ramp[k]||edge.aprons.some(([a,b,c,d])=>x>=a&&z>=b&&x<=c&&z<=d))&&!blk[k]&&code[k]!==C.BLK){
    code[k]=C.LANE;drive[k]=1
   }else{code[k]=C.BLK;blk[k]=1;drive[k]=0}
  }
 }""")
 sub(4278,'face(A.solid,',"""face(A.paint,[NP(i,-LW+.43,.024),NP(i+1,-LW+.43,.024),NP(i+1,-LW+.56,.024),NP(i,-LW+.56,.024)],nU,'#E8B838')
     face(A.solid,""")
 sub(4302,"[L*.5]","[5,L*.5,L-5]")
 sub(4582,"const b=at2(0);","const dir=(ux*tux+uz*tuz)>0?1:-1;const tip=at2(dir*1.4);sArrow(A.glow,tip[0],y1,tip[1],nx,nz,dir>0?0:180,.83,'#ffffff');const b=at2(-dir*.37);")
 sub(4582,'w:6.0,h:1.5','w:4.75,h:1.1')
 # Empty parking is the default. The driving demo remains available using ?parked=1.
 sub(7961,'!hideCars','!hideCars&&demonstration1911')
 sub(2899,"o.t==='corr'||o.open","o.t==='corr'||o.c==='lobby'||o.open")
 sub(3849,'vc=D/2;', 'vc=D/2;{const p=W3(L/2,vc,0);stamp(p[0],p[2],+ax,+!ax,Lt/2+.12,r+.02)}')
 # Keep soil out of both sides of the before/after furniture connectivity test.
 setl(4657,4657,""" if(park){
  const lots=F.park.perimeter1911.lot
  for(let k=0;k<N;k++){
   if(!walkC(code[k]))continue
   const x=cx(k%W),z=cz((k/W)|0)
   if(!lots.some(([a,b,c,d])=>x>=a&&z>=b&&x<=c&&z<=d))code[k]=C.LANE
  }
 }"""+lines[4656])
 # Place each direction board on a live interior wall. Its arrow is the
 # projection of the closest parallel one-way segment onto screen right.
 setl(309,515,""" const name='출구방향표지'
 const anchors=LEVEL==='B2'?[[294.6,-34.8,1,0],[294.6,-11,1,0],[317.25,-37.45,0,-1],[303.6,19.7,-1,0],[314.2,22.3,1,0]]:
 [[279,-31.55,1,0],[321,-31.55,-1,0],[335.95,-20.3,1,0],[314.2,22.3,1,0],[284.5,15.8,-1,0],[303.6,19.7,-1,0],[266.68,10,0,-1],[335.95,-45.75,1,0]]
 const rows=anchors.map(([x,z,fx,fz])=>({x,z,fx,fz,w:2.7,h:.9,y:2.2,why:'일방통행 출구 유도'}))""")
 sub(519,'   if(!p)continue',"""   if(!p)continue
   const {x,z}=p;let best=Infinity
   for(const [[a,b],[c,d]] of plan.park.oneway){
    const projected=(c-a)*r.fz-(d-b)*r.fx
    if(!projected||r.fx*(a-x)+r.fz*(b-z)<0)continue
    const X=Math.min(Math.max(x,Math.min(a,c)),Math.max(a,c)),Z=Math.min(Math.max(z,Math.min(b,d)),Math.max(b,d)),gap=Math.hypot(x-X,z-Z)
    if(gap>=best)continue
    r.arrow=projected>0?'right':'left';r.lane=[a,b,c,d];best=gap
   }""")
 sub(546,"({B2:5,B3:0,B4:13,B5:0})[LEVEL]","(LEVEL==='B2'?5:8)")

 setl(4558,4558,read(R/'restore20.js')+'\n'+lines[4557])
 setl(308,571,read(R/'dir20.js').replace('__WALL_SIGNS20__',js(json.loads(read(D/'exit_rows.json')))))
 setl(4492,4494,"")
 setl(4499,4508,"for(const q of XW){q.stop=[0,0];q.stopCov=[0,0]}")
 setl(4175,4175,lines[4174].split('box(b[0]-.012')[0])
 sub(4176,"{LABELS.push","{if(!P.sides20[Math.round(o.c[0]*10)+'/'+Math.round(o.c[1]*10)]?.some(([u,v])=>nx===u&&nz===v)||regAt(px+.72*nx,pz+.72*nz)!==0||regAt(px+1.58*nx,pz+1.58*nz)!==0)continue;plate(A.solid,px+.01*nx,2.39,pz+.01*nz,nx,nz,Math.abs(nx)>.5?b[3]-b[1]:b[2]-b[0],.96,.016,fin(zn[2],'기둥'));LABELS.push")
 sub(4176,"y:2.76","y:2.69")
 setl(4571,4571," }}")
 setl(4572,4585,"")
 sub(4591,'x=e[0]+ux*2,z=e[1]+uz*2','x=e[0]+ux*5.4,z=e[1]+uz*5.4')
 sub(4591,'const W=1.6','const W=1.6')
 # R20 fleet and shared traffic clock. The outdoor boot does not load the car kits.
 setl(7947,7947,"  if(!slots20[LEVEL].includes(s.num))continue")
 setl(7652,7657,"""
  if(fleet20&&LEVEL!=='B2'){
   const id=LEVEL==='B4'?'E-83':'S-55'
   const bay=spots.find(s=>s.num===id)
   if(bay){
    const occ=vis&&moving.some(t=>near(t,bay.c))
    if(fleet20.occupied!==occ){fleet20.occupied=occ;pg.park(bay.c,occ);globalThis.DEPT_AI?.LOT.park(LEVEL,bay.c,occ)}
   }
  }
  refresh()""")
 setl(7675,7675,"")
 setl(7678,7696,""" function draw(t,show=true){
  lastTime=t;moving.length=0
  if(show&&fleet20)for(const q of fleet20.vehicles)if(q.zone===LEVEL)moving.push([q.x,q.z,q.yaw])
  sync(show,false)
 }""")
 setl(7701,7701,"  const cars=moving")
 setl(7703,7703,"  if(!hidden&&(vehicles.length!==base.length+moving.length||base.length!==slots20[LEVEL].length&&demonstration1911))errors.push('차량 본체 수')")
 setl(7789,7885,""" function pathAudit(){
  const errors=new Set(),sim=trips20(roads20)
  let samples=0,closest=999,steps=0,visits=0
  const overlap=(x,z,a,p)=>{
   for(const r of [a,p[2]]){
    const A=Math.abs(Math.cos(a-p[2])),B=Math.abs(Math.sin(a-p[2]))
    if(Math.abs((x-p[0])*Math.sin(r)+(z-p[1])*Math.cos(r))>=2.59*(1+A)+1.099*B)return false
    if(Math.abs((x-p[0])*Math.cos(r)-(z-p[1])*Math.sin(r))>=1.099*(1+A)+2.59*B)return false
   }
   return true
  }
  for(const route of sim.paths){
   for(let s=.04;s<route.length;s+=.24){
    let a=route.point(s)
    if(a.zone!==LEVEL)continue
    let b=route.point(s+.05)
    const r=Math.atan2(b.x-a.x,b.z-a.z)
    samples++
    for(let p of base)if(Math.abs(a.x-p[0])<5.7&&Math.abs(a.z-p[1])<5.7&&overlap(a.x,a.z,r,p))errors.add('주차차량 접근 '+route.k+' '+p[0].toFixed(2)+','+p[1].toFixed(2))
   }
  }
  for(let t=0;t<sim.cycle;t+=.25){
   let list=sim.active(t).filter(q=>sim.here(q,LEVEL))
   steps++;visits+=list.length
   for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
    let a=list[i],b=list[j]
    if(Math.abs(a.y-b.y)<2.25)closest=Math.min(closest,Math.hypot(a.x-b.x,a.z-b.z))
   }
  }
  if(closest<5.64||!visits)errors.add('차량 간격 또는 경로')
  return {errors:[...errors],samples,closest,visits,steps,period:sim.cycle,parked:base.length}
 }""")
 setl(7961,7961," if(fleet20)fleet20.step(t,!hideCars);B5Guide.draw(t,!hideCars&&demonstration1911)")

 setl(11252,11252,lines[11251]+"\n if(demonstration1911)fleet20=await launch20()")
 setl(11296,11296,"fleet20?.release();"+lines[11295])
 sub(11322,"get valet()","get traffic(){return fleet20},get valet()")
 setl(7985,7985,lines[7984]+";globalThis.Life20?.garage(LEVEL,game.nav,plan,demonstration1911?slots20[LEVEL]:[])")
 setl(7965,7965," if(!globalThis.Life20){"+lines[7964]+"}")
 sub(11288,"R.render(D,cam)","R.render(D,cam);globalThis.Life20?.paint(LEVEL,R,cam)")
 sub(5879,"between:d.between","key20:d.x.toFixed(2)+','+d.z.toFixed(2),between:d.between")
 sub(6043,"vestibule(d,people,smooth(d.progress));continue","const u20=globalThis.Life20?.door(LEVEL,d.key20);if(u20&&!testDoors&&!d.manual&&d.actuators[0].command==null&&d.actuators[1].command==null){for(let j=0;j<2;j++)pose(d.actuators[j],u20[j]);d.open=Math.max(u20[0],u20[1])}else vestibule(d,people,smooth(d.progress));continue")
 # Shared access strip. Stop, icon and parked car shift together, booth polygons remain fixed.
 sub(7949,'z=s.c[1]+fz*shift','z=s.c[1]+fz*shift;const side=plan.park.stalls[i].aisleSide20||0;x+=fz*.4*side;z-=fx*.4*side')
 sub(4148,"t:'@wheel',x:c[0]-f[0]*.9,z:c[1]-f[1]*.9","t:'@wheel',x:c[0]-f[0]*.9-sd[0]*.4*side20,z:c[1]-f[1]*.9-sd[1]*.4*side20")
 setl(4148,4148,'   const side20=s.aisleSide20||0;'+lines[4147])
 sub(4151,'back[0]+f[0]*.55,back[1]+f[1]*.55','back[0]+f[0]*.55-sd[0]*.4*side20,back[1]+f[1]*.55-sd[1]*.4*side20')
 sub(2988,'Math.floor(x.L/.9)','Math.round((x.L-.45)/.9)+1')
 sub(2988,'-x.L/2+(s+.5)*x.L/n','-(x.L-.45)/2+s*(x.L-.45)/(n-1)')
 # The base survey already includes shortened approach edges. Do not shorten a second time.
 sub(4437,'if(!r.done','if(bends20||!r.done')
 # Preserve the original B2 approach disc. The crossing generator used
 # to move it into the north apron where the next pass discarded it.
 sub(2669,'if(!isL(sx,sz)||inYard(sx,sz))continue;', '''const keepDisc20=F.n==='B2'&&l.k===10&&Math.abs(P.X[0]-305.11)<.01&&Math.abs(P.X[1]+69.5)<.01;
  if(keepDisc20){sx=302.49;sz=-73.45}
  if(!keepDisc20&&(!isL(sx,sz)||inYard(sx,sz)))continue;''')
 sub(4621,'const px_=q_[0],pz_=q_[1];', '''let px_=q_[0],pz_=q_[1]
      const board20=EXIT20[F.n][0],du=(px_-board20.x)*board20.fx+(pz_-board20.z)*board20.fz,dv=(px_-board20.x)*board20.fz-(pz_-board20.z)*board20.fx
      if(du>0&&du<39&&Math.abs(dv)<1.99){
       let offset=(dv>0?2.22:-2.22)-dv
       if(!okL(px_+board20.fz*offset,pz_-board20.fx*offset))offset=-offset-2*dv
       px_+=board20.fz*offset;pz_-=board20.fx*offset
      }''')
 # Keep overhead services beside, and parallel to, the signed approach.
 sub(1903,'const c=ax?', 'let c=ax?')
 sub(1903,'const lo=Math.min(a[ax]', '''const sg20=EXIT20[H.F.n][0]
  const shift20=ax?sg20.x:sg20.z,face20=ax?sg20.fz:sg20.fx,along20=ax?sg20.z:sg20.x
  if(face20&&Math.abs(c-shift20)<1.64&&Math.min(Math.abs(a[ax]-along20),Math.abs(b[ax]-along20))<30)c=shift20+2.15
  const lo=Math.min(a[ax]''')
 setl(3,3,lines[2]+'\nconst EXIT20='+read(D/'exit_rows.json')+';')
 bundle20='let fleet20=null;const slots20='+read(R/'occupied20.json')+',roads20='+read(R/'roads20.json')+';\n'
 bundle20+=read(R/'cars20.inc')+read(R/'trips20.js')+'\n'+read(R/'motor20.js')
 lines.insert(3,bundle20)
 return post21('\n'.join(lines)+'\n')
def post21(text):
 # 12/20 a24 사후 고침(주차 바닥 표시 walk21 등)을 다시 넣음 — 이걸 빼면 다시 돌릴 때 고침이 지워짐(D11).
 # walk21 = levels/1910/walk21.js 원본 그대로(tools/주차표시_검사.py가 같은지 봄), 나머지 = 1910/post21.json 옛→새 글자.
 Q=json.loads(read(R/'post21.json'))
 w=read(R/'walk21.js').replace("if(typeof module!=='undefined')module.exports={walk21};\n",'')
 if text.count(Q['anchor'])!=1:raise SystemExit('post21: walk21 넣을 자리를 못 찾음')
 k=text.index(Q['anchor'])+len(Q['anchor'])
 text=text[:k]+'/*walk21:start*/'+w+'globalThis.walk21=walk21;/*walk21:end*/\n'+text[k:]
 for o,n in Q['pairs']:
  if text.count(o)!=1:raise SystemExit('post21: 고칠 글자가 한 번이 아님 — '+o[:60])
  text=text.replace(o,n)
 return text
if __name__=='__main__':
 files={f'B{i}':source(i) for i in range(2,6)}
 files['parking']=runtime()
 # 12/25 막이: 지금 packs 는 이 원본을 돌린 뒤 손으로 많이 고친 것(r34~r81: 기둥 cols26·파란 길·경사로·승강기 칸 등)이라
 # 그대로 돌리면 그 고침이 지워짐. 만든 결과가 지금 packs 와 다르면 쓰지 않고 멈춘다.
 # 정말 덮어쓸 때만: PARKING1910_OVERWRITE=1 python3 levels/parking1910.py  (확인 = python3 tools/주차원본_고침모음.py a26)
 import os
 differ=[stem for stem,text in files.items() if (P/(stem+'.js')).exists() and read(P/(stem+'.js'))!=text]
 if differ and os.environ.get('PARKING1910_OVERWRITE')!='1':
  raise SystemExit('멈춤: 다시 만든 결과가 지금 packs 와 다름('+', '.join(differ)+') — 돌리면 손으로 고친 것이 지워짐. 아무것도 안 씀. 정말 덮어쓰려면 PARKING1910_OVERWRITE=1')
 for stem,text in files.items():write(P/(stem+'.js'),text)
 print('R19.11 parking built',' '.join(stem+':'+str(len(t)) for stem,t in files.items()))

