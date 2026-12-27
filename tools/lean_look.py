"""세모 줄이기 전·후: BASE=<전 커밋> python3 tools/lean_look.py <나올 폴더> <층…>
전 판(a26pre)과 지금 판을 같은 때·같은 사람으로 열어 ① 이름별 세모 ② 층 연 시간(초) ③ 가까이 찍은 짝 사진(세로 0.8 m 를 화면 가득 = 0.7 m 앞에서 본 크기): 세모가 가장 몰린 진열 세 곳 + 든 물건 세 가지. 왼쪽 전, 오른쪽 후, 셋째 칸 = 다른 점(8배 밝게)"""
import sys,os,json,io,time,subprocess,re
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
FINE=os.environ.get('FINE')  # FINE=1: 같은 판에서 &fine45=0 과 1 을 견줌(전 판 안 만듦)
if not FINE:subprocess.run([sys.executable,here+'/same_view.py','x','--pre'],check=True,stdout=subprocess.DEVNULL)
TRI=re.search(r"JS='''(.*?)'''",open(here+'/tri_names.py').read(),re.S).group(1)
SPOT='''async re=>{const own=R.renderBufferDirect,set=new Set(),q=new RegExp(re);R.renderBufferDirect=function(c,s,g,m,o,r){if(o.isMesh&&!g.isInstancedBufferGeometry&&!o.isInstancedMesh&&q.test(o.name))set.add(o);return own.call(this,c,s,g,m,o,r)}
 dirty=true;await boot.frame();await boot.frame();R.renderBufferDirect=own;const n=new Map(),v=new THREE.Vector3()
 for(const o of set){const p=o.geometry.attributes.position,ix=o.geometry.index,d=o.geometry.drawRange,e=Math.min(d.start+d.count,ix?ix.count:p.count);for(let i=d.start;i<e;i+=3){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(o.matrixWorld);const k=[Math.round(v.x/.8),Math.round(v.y/.8),Math.round(v.z/.8)].join();n.set(k,(n.get(k)||0)+1)}}
 const L=[...n].sort((a,b)=>b[1]-a[1]),r=[];for(const [k,c] of L){const p=k.split(',').map(x=>x*.8);if(r.every(q=>Math.hypot(q[0]-p[0],q[2]-p[2])>7)){r.push([...p,c]);if(r.length>2)break}}return {names:[...set].map(o=>o.name),r}}'''
HELD='''()=>{const s=People6.live.sim,L=People6.live.control.latest||[],r=[],seen=new Set();for(const a of L){for(const q of a.carry6||[]){if(seen.has(q.kind)||q.off)continue;seen.add(q.kind);r.push([a.id,q.kind,a.rx,a.ry,q.how])}}r.sort((x,y)=>x[1]<y[1]?-1:1);return r}'''
res={}
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  for f in sys.argv[2:]:
    spots=held=None;pic={};r={}
    for d in ('a26pre','a26'):
      p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=float(os.environ.get('DPR','2')));p.set_default_timeout(400000);errs=[];p.on('pageerror',lambda e:errs.append((str(e)+' '+str(getattr(e,'stack','')))[:700]))
      p.goto(f'http://127.0.0.1:{port}/{"a26" if FINE else d}/index.html?people=1&at=780&seed=7'+('&fine45=0' if FINE and d=='a26pre' else '')+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(3000)
      p.evaluate('()=>{if(window.Day33)Day33.paused=true}');t=time.time();ok=p.evaluate('async k=>!!(await enterFloor(k))',f);sec=round(time.time()-t,1);p.wait_for_timeout(9000)
      print('   여는 동안 맞닿은 면 떼기(FLUSH26) [상자, 옮긴 면, ms]',p.evaluate('()=>JSON.stringify(globalThis.FLUSH26?.log??null)'),flush=True)
      T=p.evaluate(TRI);r[d]={'초':sec,'열림':ok,'세모':T['sum'],'상태줄':T['status'],'사람':T['people'],'오류':errs,'이름':T['rows'][:60]};print(f,d,{k:r[d][k] for k in ('초','열림','세모','상태줄','사람','오류')},flush=True)
      for x in T['rows'][:14]:print('   ',x[1],x[2],x[0],flush=True)
      if spots is None:spots=p.evaluate(SPOT,os.environ.get('MESH','individual merchandise|stock|진열')+('|^$' if f=='1F' else ''));print('   진열',spots['names'][:8],spots['r'],flush=True)
      if held is None:held=[q for q in p.evaluate(HELD)][:60]
      p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');y=p.evaluate('()=>readPose()[1]')
      def snap(name,pose,hide):
        p.evaluate('([a,h])=>{const L=People6?.live;if(L?.control)L.control.hide=h;finishInertia();armed=false;view=-2;paused=true;b5Time=9.91;setPose(a);dirty=true}',[pose,hide]);p.wait_for_timeout(1500);p.evaluate('async()=>{b5Time=9.91;dirty=true;await boot.frame();dirty=true;await boot.frame()}');p.wait_for_timeout(700)
        pic.setdefault(name,[]).append(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB'))
      home=p.evaluate('()=>readPose()')
      if FINE and d=='a26pre':sit=p.evaluate('()=>{const L=People6.live.control.latest||[],f=(q,n)=>{const l=L.filter(q);return l.length?[l[Math.floor(l.length*n)].rx,l[Math.floor(l.length*n)].ry]:null};return {앉은:f(a=>(a.sit4||a.draw?.sit||0)>.6,.3),앉은둘:f(a=>(a.sit4||a.draw?.sit||0)>.6,.75),선:f(a=>a.role==="guest"&&!(a.sit4>.1),.5),선둘:f(a=>a.role==="guest"&&!(a.sit4>.1),.2)}}')
      if FINE:
        for nm,k in (('전체',1),('중간',.45),('조금가까이',.2)):snap(f'{f}_{nm}',home[:5]+[home[5]*k],False)
      if FINE:  # 옷·몸 벌(4·7·12·20 mm)이 막 켜지는 배율(1 m = 50·29·17·10 기기 점)에서 앉은 사람·선 사람을 가운데로 → 가운데만 잘라 크게 붙인 '확대_*.png'
        for nm,c in sit.items():
          for px in (50,29,17,10):
            if c and (px==50 or nm in ('앉은','선')):snap(f'확대_{f}_{nm}_{px}',[c[0],y+.8,c[1],home[3],.8,760*float(os.environ.get('DPR','2'))/px],False)
      for i,s in enumerate(spots['r']):snap(f'{f}_진열{i+1}',[s[0],s[1],s[2],.35,.62,.8],True)
      for k in ('A01','A07','A09','A11','A12'):
        h=next((q for q in held if q[1].startswith(k)),None)
        if h:
          c=p.evaluate('k=>{paused=true;const a=People6.live.sim.roster.find(a=>a.id===k);return a&&a.rx!=null?[a.rx,a.ry]:null}',h[0])  # 그 사람이 지금 있는 자리(찍을 때마다 다시 봄)
          if c:snap(f'{f}_든것_{h[1]}',[c[0],y+(.95 if h[4]=='hand' else 1.2),c[1],.35 if h[4]!='back' else 3.4,.5,2.2],False)
          else:print('   못 찾음',h,flush=True)
      p.close()
    for n in [n for n in pic if n.startswith('확대_')]:
      a,c=pic.pop(n);W,H=a.size;px=int(n.split('_')[-1]);k=int(min(W/2,max(110,px*4.5)));t=[i.crop((W//2-k,H//2-k,W//2+k,H//2+k)) for i in (a,c)];z=[i.resize((760,760),Image.NEAREST) for i in t]
      m=Image.new('RGB',(1528,760),'red');m.paste(z[0],(0,0));m.paste(z[1],(768,0));m.save(f'{out}/{n}.png');q=ImageChops.difference(*t).convert('L');print('   확대',n,'다른 점',round(100*sum(1 for v in q.tobytes() if v>24)/(4*k*k),2),'%',flush=True)
    for n,(a,c) in pic.items():
      df=ImageChops.difference(a,c).convert('L');k=sum(1 for v in df.getdata() if v>24);W,H=a.size;m=Image.new('RGB',(W*3,H));m.paste(a,(0,0));m.paste(c,(W,0));m.paste(df.point(lambda v:min(255,v*8)).convert('RGB'),(W*2,0));m.save(f'{out}/{n}.jpg',quality=88);r.setdefault('사진',{})[n]=round(100*k/(W*H),2);print('   사진',n,'눈에 띄게(24/255 넘게) 다른 점',round(100*k/(W*H),2),'%',flush=True)
    res[f]=r;json.dump(res,open(f"{out}/세모전후_{'_'.join(sys.argv[2:])}.json",'w'),ensure_ascii=False,indent=1)
  b.close()
