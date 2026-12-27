"""지하 2층(또는 아무 층) 사람이 왜 화면에 안 보이나: python3 tools/b2_who.py <나올 폴더> <이름표> [층=B2]
1) 사람 엔진(People6.live)의 그 층 사람 자리·상태와, 그리기 직전 걸러내는 것마다 몇 명이 빠지는지 적음(<이름표>_who.json)
2) 사람이 모인 자리를 전체(높이 60)·보통(25)·가까이(9) 세 배율로 찍음(<이름표>_<배율>.jpg)
끝값 1 = 그 층 사람이 엔진에는 있는데 어느 배율에서도 한 명도 안 그려짐(12/27 지하 2층 로비가 이랬음). 전 층: for f in B2 B1 1F …; do python3 tools/b2_who.py out chk $f; done
환경: PORT(기본 8977) DIR(기본 a26) Q(주소 뒤에 붙일 것) MIN(시각 분)"""
import sys,os,json,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out=sys.argv[1];tag=sys.argv[2];F=sys.argv[3] if len(sys.argv)>3 else 'B2';os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE')
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
HOOK=r"""()=>{const e=window.People6&&People6.live,W=window.__who={paint:0,life:0,day:0,cams:[]};if(!e)return 'People6.live 없음';
 if(e.paint){const p=e.paint;e.paint=function(r,c,...x){W.paint++;if(W.cams.length<2)W.cams.push({pos:c.position.toArray().map(v=>+v.toFixed(2)),ortho:!!c.isOrthographicCamera,zoom:c.zoom,near:c.near,far:c.far,lrtb:[c.left,c.right,c.top,c.bottom]});const b=r.info.render.calls;const o=p.call(this,r,c,...x);W.calls=r.info.render.calls-b;return o}}
 for(const [k,n] of [['Life20','life'],['Day33','day']]){const o=window[k];if(o&&o.paint){const p=o.paint;o.paint=function(...a){W[n]++;W[n+'Key']=a[0];return p.apply(this,a)}}}
 return 'ok'}"""
DUMP=r"""([F])=>{const e=window.People6&&People6.live,W=window.__who||{},o={floor:F,who:W,off:window.People6&&People6.off,B5level:window.B5&&B5.level,pose:(()=>{try{return readPose().map(v=>+(+v).toFixed(2))}catch(x){return String(x)}})()};
 if(!e){o.err='People6.live 없음';return o}
 o.key=e.key;o.on=e.on;o.keys=Object.keys(e);o.ground=window.PEOPLE_FLOOR&&PEOPLE_FLOOR[F]&&PEOPLE_FLOOR[F].ground;o.guestsPlan=window.PEOPLE_FLOOR&&PEOPLE_FLOOR[F]&&PEOPLE_FLOOR[F].guests
 const c=e.control;if(c)o.control={hide:!!c.hide,locked:c.locked?c.locked.length:0,drop:c.drop,budget:String(c.budget),latest:c.latest?c.latest.length:null,latestIds:c.latest?c.latest.slice(0,60).map(a=>a.id):null}
 o.flags={Audit38:!!window.Audit38,Audit38run:window.Audit38&&!!Audit38.run,Audit36on:window.Audit36&&!!Audit36.on,Day33:!!window.Day33,night36:!!(window.Day33&&Day33.night36),dayState:(()=>{try{return Day33.state()}catch(x){return null}})(),HIGH35:!!window.ANS_HIGH35,Identity36:!!(window.Identity36&&Identity36.current)}
 const S=e.sim;if(!S){o.err='sim 없음';return o}
 const here=S.frames&&S.frames[F];o.frames=S.frames?Object.keys(S.frames):null;o.rr33=!!(here&&here.rr33);o.home38=!!S.home38
 const A=[...S.active];o.active=A.length;const L=A.filter(a=>a.f&&a.f.key===F);o.onFloor=L.length
 const cut={hidden:0,otherFloor:0,audit36:0,rr33:0,night:0};let keep=null;try{if(window.Day33&&Day33.night36&&Day33.state().retail)keep=Day33.night36.live(F,S.active)}catch(x){o.nightErr=String(x)}
 o.people=A.map(a=>{const r={id:a.id,role:a.role,state:a.state,f:a.f&&a.f.key,x:+(+a.x).toFixed(1),z:+(+a.y).toFixed(1),rx:a.rx==null?null:+a.rx.toFixed(1),rz:a.ry==null?null:+a.ry.toFixed(1),lift6:a.lift6||0,tier:a.tier,sh:a.screenHeight&&+a.screenHeight.toFixed(1)};
  if(a.o35&&a.o35.hidden){r.hidden=1;cut.hidden++}
  if(a.f!==here&&!(a.ride6&&a.ride6.key===F)&&a.homeBody38!==F){r.other=1;cut.otherFloor++}
  try{if(window.Audit36&&Audit36.on&&!Audit36.visible(a,F)){r.a36=0;cut.audit36++}}catch(x){r.a36=String(x).slice(0,60)}
  try{if(keep&&!keep(a)){r.night=0;cut.night++}}catch(x){}
  return r});o.cut=cut
 o.kinds={};for(const a of L)o.kinds[a.state]=(o.kinds[a.state]||0)+1
 const M=[];if(e.scene)e.scene.traverse(m=>{if(m.isMesh||m.isInstancedMesh||m.isPoints)M.push({name:(m.name||m.type).slice(0,40),vis:m.visible,count:m.count,cull:m.frustumCulled,layers:m.layers.mask,pos:m.position.toArray().map(v=>+v.toFixed(2)),mats:Array.isArray(m.material)?m.material.map(x=>+x.visible):+m.material.visible,tri:m.geometry&&m.geometry.index?m.geometry.index.count/3:null})});o.meshes=M
 o.scenePos=e.scene?e.scene.position.toArray():null
 const xs=L.map(a=>a.rx),zs=L.map(a=>a.ry);if(L.length){o.mid=[xs.reduce((s,v)=>s+v,0)/L.length,zs.reduce((s,v)=>s+v,0)/L.length];const G={};for(const a of L){const k=Math.round(a.rx/4)+','+Math.round(a.ry/4);(G[k]=G[k]||[]).push(a)}const g=Object.values(G).sort((p,q)=>q.length-p.length)[0];o.big=[g.reduce((s,a)=>s+a.rx,0)/g.length,g.reduce((s,a)=>s+a.ry,0)/g.length,g.length]}
 return o}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':480,'height':480},device_scale_factor=1.5,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000);er=[];warn=[];bad=False
  p.on('pageerror',lambda e:er.append(str(e)[:300]));p.on('console',lambda m:warn.append(m.text[:300]) if m.type in('warning','error') and ('사람' in m.text or 'eople' in m.text) else None)
  try:
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/'+os.environ.get('DIR','a26')+'/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('k=>enterFloor(k)',F);p.wait_for_timeout(2500);os.environ.get('MIN') and p.evaluate('m=>Day33.seek(m)',int(os.environ['MIN']))
    p.evaluate('async()=>{for(let i=0;i<900&&window.People6&&People6.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');print(tag,'갈고리',p.evaluate(HOOK),flush=True);p.wait_for_timeout(20000)
    r=p.evaluate(DUMP,[F]);r['errors']=er[:5];r['warn']=warn[:8];y=r['pose'][1] if isinstance(r.get('pose'),list) else 1
    P=[('처음',None)];c=r.get('big') or r.get('mid')
    if c:P+=[('전체',[c[0],y,c[1],.5,.95,60]),('보통',[c[0],y,c[1],.5,.95,25]),('가까이',[c[0],y,c[1],.5,.95,9]),('위에서',[c[0],y,c[1],0,.2,25])]
    shots=[]
    for n,a in P:
      if a:p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',a);p.wait_for_timeout(2500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500)
      im=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=85))).convert('RGB');ImageDraw.Draw(im).text((4,4),f"{tag} {F} {n} {a and [round(v,1) for v in a]}".encode('ascii','replace').decode(),fill='red');shots.append(im)
      r.setdefault('drawn',{})[n]=p.evaluate('()=>{const e=People6.live,c=e&&e.control;return {latest:c&&c.latest?c.latest.length:null,calls:(window.__who||{}).calls,paint:(window.__who||{}).paint,mesh:(()=>{let s=[];e&&e.scene&&e.scene.traverse(m=>{if(m.isMesh)s.push([m.name.slice(0,20),+m.visible,m.count])});return s.slice(0,6)})()}}')
    M=Image.new('RGB',(sum(s.width for s in shots)+6*len(shots),shots[0].height),'white');x=0
    for s in shots:M.paste(s,(x,0));x+=s.width+6
    M.save(f'{out}/{tag}_{F}_배율.jpg',quality=82);json.dump(r,open(f'{out}/{tag}_{F}_who.json','w'),ensure_ascii=False)
    print(tag,F,'엔진 사람',r.get('active'),'이 층',r.get('onFloor'),r.get('kinds'),'빠짐',r.get('cut'),'그린 목록',r.get('control'),'그리기 불림',r.get('who'),'바닥',r.get('ground'),'자세',r.get('pose'),'배율별',r.get('drawn'),'오류',er[:3],warn[:3],flush=True)
    g=sum(1 for q in r.get('people',[]) if q['f']==F);d=max([v.get('latest') or 0 for v in r.get('drawn',{}).values()] or [0]);bad=g>0 and d==0
    print(tag,F,'판정:','불합격 — 엔진에는 %d명인데 어느 배율에서도 0명 그림'%g if bad else '합격 — 엔진 %d명, 가장 많이 그린 배율 %d명'%(g,d),flush=True)
  except Exception as x:print(tag,'실패',str(x)[:400],er[:3],flush=True);bad=True
  b.close()
sys.exit(1 if bad else 0)
