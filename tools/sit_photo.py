"""앉은 사람을 의자 종류마다 가까이 찍기: python3 tools/sit_photo.py <나올 폴더> <층,층…> [층마다 장 수=6] [미리 보낼 초=60] [--at=x,z 그 둘레부터]
의자 종류(붙박이·빼는 의자·높은 의자·바퀴 의자)와 앉는 면 높이가 다른 것부터 고르고, 장면 동작 중인 사람을 앞세움. 한 사람을 앞옆·뒤옆 두 쪽에서 찍어 나란히. 사진 밑 글 = 층·의자·높이·장면"""
import sys,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
A=[a for a in sys.argv[1:] if not a.startswith('--')];out=A[0];fl=A[1].split(',');n=int(A[2]) if len(A)>2 else 6;sec=float(A[3]) if len(A)>3 else 60
near=next((list(map(float,a[5:].split(','))) for a in sys.argv if a.startswith('--at=')),None);os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
PICK=r'''([n,near])=>{const e=People6.live,s=e.sim,f=s.frames[e.key],C=f.src.chairs,live=window.Moments17?.current?.stage?.live,L=[...s.active].filter(a=>a.f===f&&a.sit4>.97&&a.chair>=0&&!a.wheel36&&!a.seat9).map(a=>{const c=C[a.chair],m=live?.get(a);return {id:a.id,x:a.rx,z:a.ry,a:a.ra,chair:a.chair,kind:c[6],h:+(a.seatH||0).toFixed(2),role:a.role,scene:m?m.c.rank+' '+m.c.clips.join():'' ,d:near?Math.hypot(a.rx-near[0],a.ry-near[1]):0}})
 L.sort((p,q)=>p.d-q.d||(q.scene?1:0)-(p.scene?1:0));const seen={},o=[];for(let r=0;r<9&&o.length<n;r++)for(const v of L){const k=near?'':v.kind+'/'+v.h;if(o.includes(v)||(seen[k]||0)>r&&!near||o.length>=n)continue;seen[k]=(seen[k]||0)+1;o.push(v)}return [L.length,o]}'''
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import same_page;same_page.check(port);VER=same_page.ver();print('판',VER,flush=True)
with sync_playwright() as w:
  for F in fl:
    b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
    p=b.new_page(viewport={'width':400,'height':400},device_scale_factor=1.25);p.set_default_timeout(900000)
    p.add_init_script('{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=8000?ms*12:ms,...a)}')
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',F);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2000)
    y=p.evaluate('''()=>{const L=Life20,D=window.Day33,go=L.advance.bind(L),day=D?.advance?.bind(D);L.advance=()=>{};if(D)D.advance=()=>{};window.S9={go:d=>{day?.(d);go(d)},paint:()=>new Promise(r=>{dirty=true;requestAnimationFrame(()=>requestAnimationFrame(r))})};return readPose()[1]}''')
    p.evaluate("q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true}",[near[0] if near else 300,y,near[1] if near else -14,.4,.95,20 if near else 130])
    p.evaluate('async s=>{for(let t=0;t<s;t+=.25){S9.go(.25);if(t%1<.2)await S9.paint()}}',sec);N,L=p.evaluate(PICK,[n,near]);print(F,'앉은 사람',N,L,flush=True);sheet=[]
    for v in L:
      two=[]
      for turn in (.9,-2.2):
        p.evaluate("q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true}",[v['x'],y+.5,v['z'],v['a']+turn,.85,3]);p.wait_for_timeout(350);p.evaluate('()=>S9.paint()');two.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB'))
      M=Image.new('RGB',(two[0].width*2,two[0].height+18),'white');M.paste(two[0],(0,0));M.paste(two[1],(two[0].width,0));ImageDraw.Draw(M).text((4,two[0].height+3),f"{VER} {F} chair{v['chair']} kind{v['kind']} h{v['h']} scene[{v['scene']}] x{v['x']:.1f} z{v['z']:.1f}",fill='black');sheet.append(M)
    if sheet:
      c=2;W=Image.new('RGB',(sheet[0].width*c,sheet[0].height*((len(sheet)+c-1)//c)),'white')
      for i,m in enumerate(sheet):W.paste(m,(m.width*(i%c),m.height*(i//c)))
      W.save(f'{out}/앉음_{F}.jpg',quality=86)
    b.close()
