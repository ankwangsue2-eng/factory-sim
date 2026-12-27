"""문 하나가 '왜 그림이 안 움직이나' 들여다보기(깃허브 look 용): python3 tools/door_probe.py <나올 폴더> <층> <문 번호>[,번호…] [포트]
  문을 엔진 값으로 다 열어 놓고(여닫이는 두 쪽 다) ① 엔진 값 ② 그 문을 그리는 방식(V.list) ③ 문 구멍 둘레 1.2 m 안에 중심이 든 '같은 모양 여러 벌(InstancedMesh)' 조각이 닫힘→열림에서 움직였나
  ④ 게임문(C.doors·autoWC193·unit.doors)의 가까운 것들 ⑤ 사진(닫힘·열림 +·열림 −)을 적음. 고치기 전에 뿌리를 찾는 데만 씀(합격·불합격은 door_drawn.py)"""
import sys,os,json,math,io
from PIL import Image
from playwright.sync_api import sync_playwright
out,fl,ids=sys.argv[1],sys.argv[2],[int(v) for v in sys.argv[3].split(',')];port=sys.argv[4] if len(sys.argv)>4 else os.environ.get('PT','8977');os.makedirs(out,exist_ok=True);P=lambda *a:print(*a,flush=True)
SNAP=r'''([i,G])=>{const s=People6.live.sim,W=s.ways,q=W.all.find(q=>q.i===i),V=W.view,T=THREE,M=new T.Matrix4(),o={};
 const e=V?.list?.find(e=>e.q===q);o.engine={kind:q.kind,v:q.v,dir:q.dir,th:q.th,pair:q.pair,w:q.w,live:q.live||'',shows:V?V.shows(q):-9};
 o.how=!V?'화면 부품 없음':!e?'list 에 없음':e.r?'뗀 조각 '+e.r.parts.length:e.d?'게임문 '+e.d.id+' open '+e.d.open:'층 제 문짝(다른 방식) v '+e.v;
 const top=x=>{while(x?.parent)x=x.parent;return x},roots=new Set([top(B5.C?.scene),top(globalThis.Unit21?.scene)].filter(Boolean));for(const r of window.S7||[])roots.add(r);
 const inst={},tri={};for(const r of roots){r.updateMatrixWorld?.(true);r.traverse(m=>{let vis=true;for(let p=m;p;p=p.parent)if(!p.visible)vis=false;
   if(m.isInstancedMesh){for(let k=0;k<m.count;k++){m.getMatrixAt(k,M);M.premultiply(m.matrixWorld);const x=M.elements[12],y=M.elements[13],z=M.elements[14];if(Math.hypot(x-q.x,z-q.z)<1.2&&y>G-.2&&y<G+3)(inst[m.name+(vis?'':' (안 보임)')]??=[]).push([+x.toFixed(3),+y.toFixed(2),+z.toFixed(3)])}}
   else if(m.isMesh&&m.geometry?.attributes?.position?.getX&&!m.geometry.isInstancedBufferGeometry){const g=m.geometry,Pp=g.attributes.position,I=g.index,E=m.matrixWorld.elements,n=Math.min(I?I.count:Pp.count,g.drawRange.start+(g.drawRange.count===Infinity?1e12:g.drawRange.count));let c=0,sx=0,sz=0;
     for(let j=g.drawRange.start;j<n;j+=3){const a=I?I.getX(j):j,x=Pp.getX(a),y=Pp.getY(a),z=Pp.getZ(a),wx=E[0]*x+E[4]*y+E[8]*z+E[12],wy=E[1]*x+E[5]*y+E[9]*z+E[13],wz=E[2]*x+E[6]*y+E[10]*z+E[14];if(Math.hypot(wx-q.x,wz-q.z)<1.2&&wy>G+.3&&wy<G+2){c++;sx+=wx;sz+=wz}}
     if(c)tri[m.name+(vis?'':' (안 보임)')]=[c,+(sx/c).toFixed(3),+(sz/c).toFixed(3)]
     if(c&&!m.name&&vis&&n<=432){g.computeBoundingBox();const B=g.boundingBox,b=[9,9,9,-9,-9,-9],v=new T.Vector3();for(let k=0;k<8;k++){v.set(k&1?B.max.x:B.min.x,k&2?B.max.y:B.min.y,k&4?B.max.z:B.min.z).applyMatrix4(m.matrixWorld);const t=(v.x-q.x)*q.u[0]+(v.z-q.z)*q.u[1],d=(v.x-q.x)*q.n[0]+(v.z-q.z)*q.n[1],y=v.y-G;b[0]=Math.min(b[0],t);b[1]=Math.min(b[1],d);b[2]=Math.min(b[2],y);b[3]=Math.max(b[3],t);b[4]=Math.max(b[4],d);b[5]=Math.max(b[5],y)}(o.loose??=[]).push(b.map(x=>+x.toFixed(3)).concat([n/3,m.parent?.name||m.parent?.type||'']))}}})}
 o.inst=inst;o.tri=tri;const C=B5.C,U=C?.['unit'+parseInt(B5.level)]||globalThis.Unit21;
 o.game=[...(C?.doors||[]).map(d=>['C.doors',d]),...(C?.autoWC193||[]).map(d=>['autoWC193',d]),...(U?.doors||[]).map((d,k)=>['unit.doors '+k,d])].filter(([,d])=>d&&d.x!=null&&Math.hypot(260+d.x-q.x,18-d.y-q.z)<2.5).map(([n,d])=>[n,d.id??'',d.kind??'',+(260+d.x-q.x).toFixed(2),+(18-d.y-q.z).toFixed(2),d.h??'',d.open??'',typeof d.setOpen]);
 const dk=C?.deck25;if(dk){if(!dk.log7){dk.log7=[];const old=dk.setDoor;dk.setDoor=(id,v,...r)=>{const ok=old(id,v,...r);if(dk.log7.length<4000)dk.log7.push([id,+(+v).toFixed(3),ok]);return ok}}
  const mine=dk.doors.filter(d=>Math.hypot(260+(d.home||d.center)[0]-q.x,18-(d.home||d.center)[1]-q.z)<1.3).map(d=>d.id);o.deck=dk.doors.filter(d=>mine.includes(d.id)).map(d=>[d.id,d.index,+d.open.toFixed(3),d.center.map(v=>+v.toFixed(2)),+d.angle.toFixed(2),d.into]);
  const L=dk.log7.filter(e=>mine.includes(e[0]));o.calls=[L.length,L.slice(0,3),L.slice(-6)];dk.log7.length=0;o.alarm=dk.service?.alarm;o.gameV=!!V?.list}
 return o}'''
OPEN='''([i,sg])=>{const s=People6.live.sim,W=s.ways,q=W.all.find(q=>q.i===i);clearInterval(window.H7);if(sg===0){q.seen=0;q.goalT=0;q.goal=0;q.v=0;if(q.th)q.th=[0,0];return}
 window.H7=setInterval(()=>{if(q.kind==='card'){q.th=[1.534,1.534];q.goalT=1.534}else{q.v=1;q.goal=1;q.seen=1e12;q.rev7=null;if(q.kind==='swing')q.dir=sg}dirty=true},40)}'''
FR='''async n=>{let k=0;await new Promise(done=>{const tick=()=>{k++;dirty=true;if(k>=n)done();else requestAnimationFrame(tick)};requestAnimationFrame(tick)});await new Promise(r=>setTimeout(r,400))}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':480,'height':480},device_scale_factor=1.5);p.set_default_timeout(400000);p.on('pageerror',lambda e:P('!! JS',str(e)[:300]))
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('''()=>{window.S7=new Set();const o=THREE.Object3D.prototype.updateMatrixWorld;THREE.Object3D.prototype.updateMatrixWorld=function(...v){if(!this.parent)S7.add(this);return o.apply(this,v)}}''')
  p.evaluate("async f=>{await enterFloor(f)}",fl)
  p.evaluate('async()=>{for(let i=0;i<900&&!(People6?.live?.on&&People6.live.sim.ways&&People6.live.sim.ways.view);i++){dirty=true;await new Promise(r=>setTimeout(r,100))}}');p.wait_for_timeout(2000)
  H=os.path.dirname(os.path.abspath(__file__));G=json.load(open(f'{H}/../lab/people/floors/{fl}.json')).get('ground',0)
  p.evaluate('''()=>{window.look7=(x,z,a,e,h)=>{const q=readPose();q[0]=x;q[2]=z;q[3]=a;q[4]=e;q[5]=h;finishInertia();armed=false;view=-2;setPose(q);dirty=true}}''')
  for i in ids:
    q=p.evaluate('i=>{const q=People6.live.sim.ways.all.find(q=>q.i===i);return q&&{x:q.x,z:q.z,n:q.n,kind:q.kind}}',i)
    if not q:P(fl,i,'그런 문 없음');continue
    p.evaluate('a=>look7(...a)',[q['x'],q['z'],math.atan2(q['n'][0],q['n'][1])+.5,1.0,5]);S=Image.new('RGB',(1500,500));snaps=[]
    for k,sg in enumerate([0,1,-1]):
      p.evaluate(OPEN,[i,sg]);p.evaluate(FR,30 if sg else 60);snaps.append(p.evaluate(SNAP,[i,G]))
      S.paste(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB').resize((500,500)),(k*500,0))
    p.evaluate(OPEN,[i,0]);S.save(f'{out}/{fl}_들여다봄_{i}.jpg',quality=86);a,b1,c=snaps
    P(f'[{fl}] 문 {i} {q["kind"]} ({round(q["x"]-260,2)},{round(18-q["z"],2)}) 사진: 닫힘 · 열림(+) · 열림(−)');P('   엔진 닫힘',json.dumps(a['engine']),'| 열림+',json.dumps(b1['engine']),'| 열림−',json.dumps(c['engine']));P('   그리는 방식',a['how'],'→',b1['how'],'→',c['how']);P('   가까운 게임문',json.dumps(b1['game'],ensure_ascii=False))
    if a.get('deck') is not None:
      for nm,sn in zip(('닫힘','열림+','열림−'),snaps):P('   16층 제 문짝',nm,json.dumps(sn.get('deck'),ensure_ascii=False),'| 엔진이 부른 것(개수·처음·끝)',json.dumps(sn.get('calls')),'| 경보',sn.get('alarm'))
    P('   이름 없는 낱 그림(문 기준 네모 T0 D0 Y0 T1 D1 Y1·세모·어미): 닫힘',json.dumps(a.get('loose'),ensure_ascii=False),'· 열림',json.dumps(b1.get('loose'),ensure_ascii=False))
    for nm in sorted(set(a['inst'])|set(b1['inst'])|set(c['inst'])):
      A,B,C_=[set(map(tuple,s['inst'].get(nm,[]))) for s in snaps];P(f'   여러 벌 {nm}: 닫힘 {len(A)}개 · 열면(+) 자리 뜬 것 {len(A-B)} 새로 온 것 {len(B-A)} · (−) 뜬 것 {len(A-C_)} 온 것 {len(C_-A)}')
    for nm in sorted(set(a['tri'])|set(b1['tri'])|set(c['tri'])):P(f'   세모 {nm}: 닫힘 {a["tri"].get(nm)} · 열림+ {b1["tri"].get(nm)} · 열림− {c["tri"].get(nm)}')
  b.close()
