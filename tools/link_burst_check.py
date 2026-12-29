"""한 장에 셰이더를 몰아 내지 않나 (12/29 도안팀 24·25번: 한 장에 70여 개 + 전광판 그림이 겹치면 윈도우 그래픽이 꺼짐)
  python3 tools/link_burst_check.py [층…]      기본 = 7F 1F 5F B1:all OUT 2F 3F 12F. ':all' = 연 뒤 전체 보기로, ':zoom' = 크게 확대
합격: 한 장에 진짜로 낸 셰이더 MAX(기본 4) 이하 · 동시에 만드는 중 FLY(기본 6) 이하 · 만드는 중에 1 MB 넘는 움직이는 그림을 한 장에 둘 넘게 안 올림 · 그래픽 오류 0
환경: PT 포트(lab/gpt 를 여는 서버, 기본 8977) · D 판(a26) · Q 주소 덧붙임 · W,H · LAG 셰이더 하나가 걸리는 ms(기본 250) · CHROME_EXE
이 컴퓨터의 소프트웨어 그래픽은 '다 됐나' 를 물을 길이 없어, 묻는 길과 걸리는 시간을 흉내 냄(진짜 그래픽카드 시험은 도안팀)"""
import sys,os,json,time
from playwright.sync_api import sync_playwright
E=os.environ.get;MAX=int(E('MAX','4'));FLY=int(E('FLY','6'))
JS=r'''(()=>{const P=WebGL2RenderingContext.prototype,LAG=%s,Z=window.LB={at:'시작',by:{}},born=new WeakMap();let ends=[],tail=0,n=0,big=0,sync=0
const row=()=>Z.by[Z.at]??={한장최대:0,모두:0,동시최대:0,큰그림한장:0,큰그림겹침:0,붙잡힘:0,붙잡힌ms:0}
const lp=P.linkProgram;P.linkProgram=function(p){const t=performance.now();ends=ends.filter(e=>e>t);tail=t+LAG*Math.max(1,ends.length/6);ends.push(tail);born.set(p,tail);n++;const r=row();r.모두++;r.동시최대=Math.max(r.동시최대,ends.length);return lp.call(this,p)}
const ge=P.getExtension;P.getExtension=function(k){return k==='KHR_parallel_shader_compile'?{COMPLETION_STATUS_KHR:37297}:ge.call(this,k)}
const g=P.getProgramParameter;P.getProgramParameter=function(p,k){const left=(born.get(p)||0)-performance.now();if(k===37297)return left<=0;if(k===35718&&left>0){const r=row();r.붙잡힘++;r.붙잡힌ms+=Math.round(left);const e=performance.now()+left;while(performance.now()<e);}return g.call(this,p,k)}
const s=P.texSubImage2D;P.texSubImage2D=function(...a){const i=a[6];if(a.length<8&&(i instanceof HTMLCanvasElement||i instanceof HTMLVideoElement||i instanceof ImageBitmap)&&(i.videoWidth||i.width)*(i.videoHeight||i.height)*4>=1e6){big++;const t=performance.now();if(ends.some(e=>e>t))row().큰그림겹침++}return s.apply(this,a)}
const beat=()=>{const r=row();r.한장최대=Math.max(r.한장최대,n);const t=performance.now();if(ends.some(e=>e>t))r.큰그림한장=Math.max(r.큰그림한장,big);n=big=0;requestAnimationFrame(beat)};requestAnimationFrame(beat)})()'''%int(E('LAG','250'))
def main():
  bad=[]
  with sync_playwright() as w:
    b=w.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'],**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}))
    p=b.new_page(viewport={'width':int(E('W','206')),'height':int(E('H','457'))});p.set_default_timeout(300000);p.on('pageerror',lambda e:bad.append('오류 '+str(e)[:200]));p.add_init_script(JS)
    p.goto(f"http://127.0.0.1:{E('PT','8977')}/{E('D','a26')}/index.html?people=1&carfine=1"+E('Q',''),wait_until='domcontentloaded');t=time.time();p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(2500);steps=['시작']+(sys.argv[1:] or '7F 1F 5F B1:all OUT 2F 3F 12F'.split())
    for k in steps:
      f,_,how=k.partition(':')
      if k!='시작':
        p.evaluate('k=>{LB.at=k}',k);t=time.time()
        ok=p.evaluate("async k=>k==='OUT'?(lower&&leaveB5(),true):!!(await enterFloor(k))",f);sec=time.time()-t
        if how:p.evaluate("h=>{finishInertia();armed=false;const q=readPose();q[5]*=h==='zoom'?.12:5;setPose(q);dirty=true}",how)
        p.evaluate('()=>GPU46.calm(60000)');p.wait_for_timeout(3500)
      else:ok,sec=True,time.time()-t
      r,e,l=p.evaluate("k=>[LB.by[k]||{},R.getContext().getError(),window.Link46?{...Link46.stats}:null]",k)
      print(f"{k:7} 열기 {sec:5.1f}초",json.dumps(r,ensure_ascii=False),'줄',json.dumps(l),flush=True)
      if not ok:bad.append(k+' 안 열림')
      if e:bad.append(f'{k} 그래픽 오류 {e}')
      if r.get('한장최대',0)>MAX:bad.append(f"{k} 한 장에 셰이더 {r['한장최대']}개")
      if r.get('동시최대',0)>FLY:bad.append(f"{k} 동시에 {r['동시최대']}개")
      if r.get('큰그림한장',0)>2:bad.append(f"{k} 만드는 중 큰 그림 {r['큰그림한장']}장")
    b.close()
  print('불합격: '+' / '.join(dict.fromkeys(bad)) if bad else '합격');return bool(bad)
sys.exit(main())
