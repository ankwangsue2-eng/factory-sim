"""바깥 사람 몫 재기 + 켜고 끈 화면 견주기(같은 쪽, 멈춘 때): python3 tools/out45.py <나올 폴더> [주소 뒤]
크기별로 ① 사람 세모(켬/끔) ② 짝 사진(왼쪽 끔, 가운데 켬, 오른쪽 다른 점 8배) ③ 다른 점 수. 서버(8977, lab/gpt)가 떠 있어야 함"""
import sys,os,io,json,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
out=sys.argv[1];Q=sys.argv[2] if len(sys.argv)>2 else '&at=780&seed=7';os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');t0=time.time()
COUNT='''async on=>{ANS_WARDROBE.fast42=on;const I=R.info,o=R.renderBufferDirect,S={};let all=0;
 dirty=true;await boot.frame();dirty=true;await boot.frame();
 R.renderBufferDirect=function(c,s,g,m,ob,gr){const a=I.render.triangles;o.apply(this,arguments);const d=I.render.triangles-a;all+=d;let q=ob,N=[];while(q){if(q.name)N.unshift(q.name);q=q.parent}const n=N.join('>');if(/Staff 6|props|hat|안전모|그림자|군중34/.test(n)){const k=N.slice(-2).join(' > ')+' #'+ob.uuid.slice(0,4);(S[k]||=[0,0]);S[k][0]+=d;S[k][1]++}}
 dirty=true;await new Promise(z=>setTimeout(z,1500));R.renderBufferDirect=o;for(const k in S)S[k]=[Math.round(S[k][0]/S[k][1]),S[k][1]];
 const b=Street26?.people?.actors,h=b?.wardrobe34,p=b?.perf34;return {all,S,street:h?.stats&&{people:h.stats.people,tri:h.stats.triangles,reg:h.stats.registeredTriangles},perf:p&&p.stats,day:window.Shared37?.batch?.wardrobe34?.stats,bins:h?.view?.list45?.(),px:R.getPixelRatio()}}'''
with sync_playwright() as w:
 b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
 p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);p.set_default_timeout(400000);err=[];p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' or '옷장' in m.text else None)
 p.goto('http://127.0.0.1:8977/a26/index.html?people=1&debug'+Q,wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(12000);print('열림',round(time.time()-t0),flush=True)
 p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');home=p.evaluate('()=>readPose()');print('첫 자세',home,flush=True)
 near=p.evaluate('()=>{const L=[...(Street26.people?.living||[])].filter(p=>p.z>60&&p.z<76).slice(0,1).map(p=>[p.x,p.y,p.z]);return L[0]||[300,.3,73]}')
 V=[('전체',home)]+[(f'거리{s}',[near[0],near[1]+.9,near[2],home[3],home[4],s]) for s in (300,200,120,80,50)]
 p.evaluate('()=>{paused=true;b5Time=9.91;if(window.Day33)Day33.paused=true}')
 for name,pose in V:
  p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',pose);p.wait_for_timeout(1500);im={};r={}
  for on in (False,True,False):
   r[on]=p.evaluate(COUNT,on);p.wait_for_timeout(600);k=Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')
   if on is False and False in im:im['again']=k
   else:im[on]=k
  def cmp(a,b):
   d=ImageChops.difference(a,b);g=d.convert('L');h=g.histogram();return d,sum(h[1:]),sum(h[25:]),max(i for i,v in enumerate(h) if v)
  d,n,big,mx=cmp(im[False],im[True]);_,n0,b0,m0=cmp(im[False],im['again'])
  P=lambda q:sum(v[0] for v in q['S'].values())
  print(f"[{name}] 사람 세모 끔 {P(r[False]):,} → 켬 {P(r[True]):,} · 화면 전체 {r[False]['all']:,} → {r[True]['all']:,} · 다른 점 {n}(24 넘게 {big}, 가장 큰 차 {mx}) / 가만히 두 번 찍은 차이 {n0}(24 넘게 {b0}, {m0}) · {round(time.time()-t0)}초",flush=True)
  for on in (False,True):print('   ','켬' if on else '끔',json.dumps(r[on],ensure_ascii=False)[:2600],flush=True)
  W,H=d.size;M=Image.new('RGB',(W*3,H));M.paste(im[False],(0,0));M.paste(im[True],(W,0));M.paste(d.point(lambda v:min(255,v*8)),(W*2,0));M.save(f'{out}/바깥_{name}.png')
 print('오류',err[:8],flush=True);b.close()
