# 그래픽 끊김(webglcontextlost) 시험: python3 tools/lost_look.py <나올 폴더> OUT 7F 1F 1F:zoom 7F:open 7F:none 1F:twice
#  층=전체에서 끊고 4초 뒤 되살림 · :zoom 크게 확대해서 · :open 여는 도중 · :none 안 되살아남(새로고침으로 이어져야 함) · :twice 되살린 뒤 곧 또 끊김
#  :storm 끊김→곧 또 끊김→또 끊김: 새로고침 없이(크롬이 끊긴 주소의 3D 를 막으므로) 세 번 다 제자리에서 되살아나 다음 층(7F, 7F 면 5F)까지 열려야 함 · :stuck 되살릴 때마다 끊김: 되풀이를 멈추고 안내가 보여야 하고, 층을 누르면 그 층으로 새로 열려야 함(도안팀 12/28 끊김표)
#  같은 창에서 차례로 돌고, 멈춘 채 끊기 전·뒤를 찍어 다른 점(%)을 잼. 끝에 '끊김 뒤 다음 층이 열리나' 도 봄
import sys,os,io,json,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');url=f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1&at=780&seed=7"+os.environ.get('Q','')
STATE='''()=>({lost:R6Health.lost,stopped:R6Health.stopped,stage:R6Health.stage,floor:lower?activeKey:'OUT',minute:Math.round(window.Day33?.minute*10)/10,pose:readPose().map(v=>+v.toFixed(2)),restored:boot.stats.restored45||0,box:document.getElementById('recover').hidden?'':document.getElementById('recoveryTitle').textContent+' / '+document.getElementById('recoveryDetail').textContent,fail:boot.stats.failure||null})'''
bad=0
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=float(os.environ.get('DPR','2')));p.set_default_timeout(400000);err=[];nav=[0]
  p.on('pageerror',lambda e:err.append(str(e)[:200]));p.on('console',lambda m:err.append(m.text[:200]) if m.type=='error' else None);p.on('load',lambda *_:nav.__setitem__(0,nav[0]+1))
  def ready():p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(5000)
  def shot():
    p.evaluate('()=>{paused=true;b5Time=9.91;if(window.Day33)Day33.paused=true;dirty=true}');p.wait_for_timeout(1500)
    p.evaluate('async()=>{for(let i=0;i<3;i++){b5Time=9.91;dirty=true;await boot.frame()}}');p.wait_for_timeout(600)
    return Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')
  LOSE='()=>{const x=window.__x=R6Health.gl.getExtension("WEBGL_lose_context");x.loseContext()}'
  p.goto(url,wait_until='domcontentloaded');ready();p.add_style_tag(content='.ui,.fv,output,nav,#clock38{display:none!important}')
  for a in sys.argv[2:]:
    f,_,how=a.partition(':');n0=nav[0];err.clear();t=time.time()
    try:
      if how in ('storm','stuck'):
        def go(k):return p.evaluate('async k=>!!(await enterFloor(k))',k)
        def fall(ms):p.evaluate(LOSE);p.wait_for_timeout(1200);p.evaluate('()=>__x.restoreContext()');p.wait_for_timeout(ms)
        def until(js,arg=None,sec=150):
          for i in range(sec*2):
            try:
              if p.evaluate(js,arg):return True
            except Exception:pass
            p.wait_for_timeout(500)
          return False
        go(f);p.wait_for_timeout(6000);n1=nav[0]
        if how=='storm':
          fall(5000);fall(1500);assert until('k=>typeof R6Health==="object"&&!R6Health.again&&lower&&activeKey===k&&!loadingFloor&&!R6Health.lost',f),'새로고침 뒤 층이 안 열림'
          one=nav[0]-n1;p.wait_for_timeout(5000);fall(100);back=until('k=>!R6Health.lost&&!R6Health.stopped&&document.getElementById("recover").hidden&&activeKey===k',f,90);n2=nav[0]
          nxt='5F' if f=='7F' else '7F';ok=back and go(nxt);p.wait_for_timeout(4000);s=p.evaluate(STATE);shot().save(f"{out}/{f}_storm.jpg",quality=88)
          good=ok and one==0 and n2==n1 and s['floor']==nxt and not s['stopped'] and not s['lost'] and not s['box']
          print(a,'되살아나고 다음 층도 열림' if good else '잘못됨','새로고침',nav[0]-n1,'번',json.dumps(s,ensure_ascii=False),err[:5],flush=True)
        else:
          for i in range(9):
            until('()=>window.R6Health&&(R6Health.stopped&&!R6Health.reloading||!R6Health.lost&&!R6Health.opening&&!R6Health.again&&boot.stats.fullMs)');s=p.evaluate(STATE)
            if s['stopped']:break
            fall(1500)
          n2=nav[0];p.wait_for_timeout(8000);s=p.evaluate(STATE);calm=s['stopped'] and bool(s['box']) and nav[0]==n2;p.screenshot(path=f"{out}/{f}_stuck.jpg",type='jpeg',quality=85)
          print(a,'끊긴 수',i,'새로고침',n2-n1,'안내',json.dumps(s,ensure_ascii=False),flush=True)
          p.evaluate('()=>{enterFloor("5F")}');good=calm and until('()=>typeof R6Health==="object"&&!R6Health.stopped&&!R6Health.again&&lower&&activeKey==="5F"&&!loadingFloor')
          print(a,'멈춘 뒤 누른 층이 열림' if good else '잘못됨',json.dumps(p.evaluate(STATE),ensure_ascii=False),flush=True)
        bad+=not good
        p.evaluate('()=>{for(const k of Object.keys(sessionStorage))if(/^ans4[56]:/.test(k))sessionStorage.removeItem(k)}');p.reload(wait_until='domcontentloaded');ready();continue
      if how=='open':
        p.evaluate('k=>{paused=false;Day33.paused=false;if(lower)leaveB5();window.__go=enterFloor(k).catch(e=>String(e))}',f);p.wait_for_timeout(int(os.environ.get('MS','2500')));p.evaluate(LOSE);p.wait_for_timeout(3000)
        try:p.evaluate('()=>__x.restoreContext()')
        except Exception:pass
      else:
        ok=p.evaluate('async k=>{if(k==="OUT"){if(lower)leaveB5();return true}return !!(await enterFloor(k))}',f)
        if not ok:print(a,'층이 안 열림',p.evaluate(STATE),flush=True);bad+=1;continue
        p.wait_for_timeout(9000)
        if how=='zoom':p.evaluate('()=>{finishInertia();armed=false;const q=readPose();q[5]*=.12;setPose(q)}');p.wait_for_timeout(3000)
        shot();A=shot();before=p.evaluate(STATE)
        p.evaluate(LOSE)
        if how!='none':p.wait_for_timeout(4000);p.evaluate('()=>__x.restoreContext()')
        if how=='twice':p.wait_for_timeout(5000);p.evaluate(LOSE);p.wait_for_timeout(3000);p.evaluate('()=>__x.restoreContext()')
        p.wait_for_timeout(9000)
      if how in ('open','none','twice'):
        for i in range(120):
          if nav[0]>n0:break
          p.wait_for_timeout(500)
        if nav[0]==n0:
          s=p.evaluate(STATE);good=how in('open','twice') and s['floor']==f and not s['stopped'] and not s['lost'];shot().save(f"{out}/{a.replace(':','_')}.jpg",quality=88)
          print(a,'새로고침 없이 이어서 열림' if good else '새로고침 안 됨',json.dumps(s,ensure_ascii=False),err[:5],flush=True);bad+=not good;continue
        ready();p.add_style_tag(content='.ui,.fv,output,nav,#clock38{display:none!important}')
        for i in range(120):
          if p.evaluate('k=>lower&&activeKey===k&&!loadingFloor',f):break
          p.wait_for_timeout(1000)
        p.wait_for_timeout(6000);s=p.evaluate(STATE);good=s['floor']==f and not s['stopped'];C=shot();C.save(f"{out}/{a.replace(':','_')}.jpg",quality=88)
        print(a,'새로고침 뒤 이어짐' if good else '이어지지 않음',round(time.time()-t,1),'초',json.dumps(s,ensure_ascii=False),err[:5],flush=True);bad+=not good
        if how!='open':print('   끊기기 전',json.dumps(before,ensure_ascii=False),flush=True)
        p.evaluate('()=>{for(const k of Object.keys(sessionStorage))if(/^ans4[56]:/.test(k))sessionStorage.removeItem(k)}')
        continue
      B=shot();s=p.evaluate(STATE);D=ImageChops.difference(A,B).convert('L');W,H=A.size;k=round(100*sum(1 for v in D.tobytes() if v>24)/(W*H),3)
      m=Image.new('RGB',(W*3,H));m.paste(A,(0,0));m.paste(B,(W,0));m.paste(D.point(lambda v:min(255,v*8)).convert('RGB'),(W*2,0));m.save(f"{out}/{a.replace(':','_')}.jpg",quality=85)
      good=not s['lost'] and not s['stopped'] and nav[0]==n0 and k<.3;bad+=not good;print(a,'되살아남' if good else '잘못됨','다른 점',k,'%',json.dumps(s,ensure_ascii=False),err[:5],flush=True)
      p.evaluate('()=>{paused=false;Day33.paused=false;for(const k of Object.keys(sessionStorage))if(/^ans46:/.test(k))sessionStorage.removeItem(k)}')
    except Exception as e:print(a,'시험 오류',str(e)[:300],flush=True);bad+=1
  b.close()
print('끝' if not bad else f'잘못 {bad}');sys.exit(bool(bad))
