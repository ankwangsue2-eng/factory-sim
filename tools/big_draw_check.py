"""한 번의 그리기 명령이 너무 크지 않나, 끊어 그려도 그림이 점 하나까지 같나 (12/29 2·3층 끊김)
  python3 tools/big_draw_check.py <나올 폴더> [층…]      기본 2F 3F 6F 1F
한 창에서 시간을 멈추고 끔(가라앉을 때까지)→켬→끔 여덟 번을 찍어 전체·확대(0.35·0.12배)를 견줌.
합격: 켬에서 가장 큰 한 번이 MAXV(기본 500000) 점 이하 · 켬/끔 그림이 다른 점 0 (끔끼리도 다른 점 = 저절로 바뀌는 전광판·회전문과 그 둘레는 안 셈)
환경: PT 포트(기본 8977) · Q 주소 덧붙임 · CUT (기본 &cut46=1) · PEOPLE(1) · CHROME_EXE"""
import sys,os,io,json,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
E=os.environ.get;MAXV=int(E('MAXV','500000'));out=sys.argv[1];os.makedirs(out,exist_ok=True);F=sys.argv[2:] or '2F 3F 6F 1F'.split();bad=[]
JS='''(()=>{const P=WebGL2RenderingContext.prototype;window.BD=null;for(const [n,f] of [['drawElements',a=>a[1]],['drawArrays',a=>a[2]],['drawElementsInstanced',a=>a[1]*a[4]],['drawArraysInstanced',a=>a[2]*a[3]]]){const o=P[n];P[n]=function(...a){if(window.BD){const v=f(a);BD.n++;BD.v+=v;if(v>BD.most){BD.most=v;BD.who=window.__who||''}}return o.apply(this,a)}}})()'''
WHO="()=>{const d=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,q){const w=window.__who;window.__who=(o.name||o.parent?.name||'?')+' / '+(m.name||m.type);try{return d.call(this,c,s,g,m,o,q)}finally{window.__who=w}}}"
with sync_playwright() as w:
  b=w.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'],**({'executable_path':E('CHROME_EXE')} if E('CHROME_EXE') else {}))
  p=b.new_page(viewport={'width':390,'height':760});p.set_default_timeout(400000);p.on('pageerror',lambda e:bad.append('오류 '+str(e)[:150]));p.add_init_script(JS)
  p.goto(f"http://127.0.0.1:{E('PT','8977')}/a26/index.html?people={E('PEOPLE','1')}&at=780&seed=7"+E('CUT','&cut46=1')+E('Q',''),wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav,#clock38,button{display:none!important}');p.evaluate(WHO)
  ONE="async on=>{Cut46.on=on;for(let i=0;i<4;i++){const k=GPU46.shots;b5Time=9.91;if(i===3)window.BD={n:0,v:0,most:0,who:''};B5.resize();dirty=true;while(GPU46.shots===k)await new Promise(requestAnimationFrame)}const r=BD;window.BD=null;await new Promise(requestAnimationFrame);return r}"
  shot=lambda:np.asarray(Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')).astype(int)
  for f in F:
    p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(5000);p.evaluate('()=>GPU46.calm(90000)');p.evaluate('()=>{paused=true;b5Time=9.91;if(window.Day33)Day33.paused=true}')
    for z in (1,.35,.12):
      p.evaluate('k=>{finishInertia();armed=false;window.__p??=readPose();const q=__p.slice();q[5]*=k;setPose(q);dirty=true}',z);p.evaluate('()=>GPU46.calm(90000)')
      off=p.evaluate(ONE,False);A=shot()
      for _ in range(12):# 확대 뒤 화면이 가라앉을 때까지
        p.wait_for_timeout(700);off=p.evaluate(ONE,False);C=shot();same=(A!=C).any(2).mean()<.01;A=C
        if same:break
      else:bad.append(f'{f} {z} 화면이 안 가라앉음')
      K=[A];on=p.evaluate(ONE,True);B=shot()
      for _ in range(8):p.wait_for_timeout(330);p.evaluate(ONE,False);K.append(shot())
      p.evaluate('()=>{Cut46.on=true}');lo,hi=np.min(K,0),np.max(K,0);own=(lo!=hi).any(2)
      for ax in (0,1):# 도는 회전문처럼 저절로 움직이는 것의 둘레 6점까지 뺌
        own=np.any([np.roll(own,k,ax) for k in range(-6,7)],0)
      d=((B<lo)|(B>hi)).any(2)&~own;n=int(d.sum());T=lambda r:f"그리기 {r['n']} 점 {r['v']/1e6:.2f}M 가장 큰 한 번 {r['most']/1e6:.2f}M"
      print(f,'%-4s'%z,'끔',T(off),off['who'][:34],'→ 켬',T(on),on['who'][:34],'| 다른 점',n,'(저절로 바뀌는 점 %d)'%int(own.sum()),flush=True)
      if on['most']>MAXV:bad.append(f"{f} {z} 한 번에 {on['most']} 점({on['who'][:40]})")
      if n:bad.append(f'{f} {z} 그림 다름 {n}점');Image.fromarray(np.hstack([A,B,np.repeat((d*255)[:,:,None],3,2)]).astype('uint8')).save(f'{out}/{f}_{z}.png')
    p.evaluate('()=>{setPose(__p);__p=null;paused=false;if(window.Day33)Day33.paused=false;dirty=true}')
  print(json.dumps(p.evaluate('()=>Cut46.stats'),ensure_ascii=False),'그래픽 오류',p.evaluate('()=>R.getContext().getError()'),flush=True);b.close()
print('불합격 '+' / '.join(dict.fromkeys(bad)) if bad else '합격');sys.exit(bool(bad))
