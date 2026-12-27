# 빠른 확대를 장마다 찍어 두 설정을 견줌: python3 tools/zoom_film.py <나올 폴더> OUT 7F 1F   (A='&fit46=0' B='&fit46=1', STEPS=24 = 1초를 24장으로, TO=.1 = 폭을 1/10 로)
# 폰에서는 사진 풀기(decode)가 여러 장에 걸침 → LAG=5 장 뒤에 끝나게 흉내. 장마다 다른 점(%)과 흐려진 정도(글자 가장자리 세기의 비, 1 = 같음)를 적고, 가장 나쁜 장을 나란히 붙임
import sys,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
import numpy as np
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');N=int(os.environ.get('STEPS','24'));TO=float(os.environ.get('TO','.1'));LAG=int(os.environ.get('LAG','5'))
AIM={'OUT':[(326,17,16,.84,.6,None,'큰화면')],'7F':[(300,31.45,-15,.14,.91,None,'가운데'),(280,31.45,-30,.14,.91,None,'매장')],'1F':[(294,.95,4,.14,.91,None,'포스터'),(330,.95,-4,.14,.91,None,'매장')]}
shots={};bad=0
def edge(a):g=np.asarray(a.convert('L')).astype(float);return np.abs(np.diff(g,axis=1))[:-1]+np.abs(np.diff(g,axis=0))[:,:-1]
with sync_playwright() as w:
  for side,q in (('A',os.environ.get('A','&fit46=0')),('B',os.environ.get('B','&fit46=1'))):
    b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
    p=b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);p.set_default_timeout(400000);p.on('pageerror',lambda e:print('E',side,str(e)[:300],flush=True))
    p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1&at=780&seed=7"+q,wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.evaluate('()=>{Day33.paused=true;paused=true}');p.add_style_tag(content='.ui,.fv,output,nav,#clock38{display:none!important}');p.wait_for_timeout(4000)
    p.evaluate('n=>{window.__f=0;const o=requestAnimationFrame;(function c(){__f++;o(c)})();const d=HTMLImageElement.prototype.decode;window.__slow=false;HTMLImageElement.prototype.decode=function(){const r=d.call(this);if(!__slow)return r;const at=__f+n;return r.then(()=>new Promise(k=>{(function w(){__f>=at?k():o(w)})()}))}}',LAG)
    for f in sys.argv[2:]:
      p.evaluate('async k=>{if(k==="OUT"){if(lower)leaveB5()}else await enterFloor(k)}',f);p.wait_for_timeout(8000);home=p.evaluate('()=>readPose()')
      for x,y,z,a,e,_,nm in AIM[f]:
        far=[x,y,z,a,e,home[5]]
        p.evaluate('q=>{finishInertia();armed=false;view=-2;paused=true;b5Time=9.91;setPose(q);dirty=true;window.__slow=false}',far);p.wait_for_timeout(1000)
        for i in range(45):
          p.evaluate('async()=>{for(let i=0;i<3;i++){b5Time=9.91;dirty=true;await boot.frame()}}')
          if i>12 and not p.evaluate('()=>!!(GPU46.busy||GPU46.waiting||Mesh45.waiting)'):break
        k0=p.evaluate('()=>GPU46.fit.shrunk||0');p.evaluate('()=>{window.__slow=true}')
        # 장 사이에 쉬는 틈이 없게: 이어진 화면 장마다 자리를 옮기고, 그 장이 그려진 직후에 캔버스를 떠 둠. 사진으로 바꾸는 일은 다 끝난 뒤.
        # (12/27 전에는 장마다 화면 사진을 찍어서 그 사이 수십 장이 지나 그림이 다 돌아왔음 → 늘 0.000 %)
        film=p.evaluate("""async([q,home,TO,N])=>{const keep=[],lack=[],raf=()=>new Promise(r=>requestAnimationFrame(r));let first=__f;for(let i=0;i<N+9;i++){b5Time=9.91;setPose([...q.slice(0,5),home*TO**(Math.min(i,N)/N)]);dirty=true;const c=R.domElement,k=document.createElement('canvas');k.width=c.width;k.height=c.height;if(lower)drawB5(9.91);else draw(0);k.getContext('2d').drawImage(c,0,0);keep.push(k);{const px=Mesh45.px(size),L=[];for(const w of GPU26.tex){const t=w.deref();if(t?.k46&&t.px46<px&&GPU26.t-(t.at26||0)<200)L.push(px/t.px46)}lack.push([L.length,+Math.max(0,...L).toFixed(1)])}await raf()}const n=__f-first,out=[];for(const k of keep)out.push(await new Promise(r=>k.toBlob(b=>{const f=new FileReader;f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)},'image/png')));return [n,out,lack]}""",[far,home[5],TO,N])
        print(f,nm,side,'지난 화면 장',film[0],'/',N+9,'· 장마다 [큰 단이 모자란 채 그린 그림 수, 몇 배 모자란가]',film[2] if side=='B' else '',flush=True);bad+=side=='B' and any(q[0] for q in film[2])
        for i,raw in enumerate(film[1]):
          s=home[5]*TO**(min(i,N)/N);im=Image.open(io.BytesIO(__import__('base64').b64decode(raw))).convert('RGB');key=(f,nm,i)
          if side=='A':shots[key]=im;continue
          A=shots.pop(key);d=np.asarray(ImageChops.difference(A,im).convert('L'));v=100*(d>24).mean();ea,eb=edge(A),edge(im);m=ea>40;r=eb[m].sum()/max(1,ea[m].sum())
          print(f'{f} {nm} {i:2d}장 폭 {s:6.1f} 다른 점 {v:.3f} % 가장자리 {r:.3f}',flush=True);bad+=v>.3 or r<.98
          if v>.05 or i in (N//2,N):
            W,H=A.size;q=Image.new('RGB',(W*2+8,H),'red');q.paste(A,(0,0));q.paste(im,(W+8,0));q.save(f'{out}/{f}_{nm}_{i:02d}.jpg',quality=82)
        if side=='B':print(f,nm,'줄인 그림',k0,'다시 올림',p.evaluate('()=>GPU46.fit.back'),flush=True)
    b.close()
print('끝' if not bad else f'나쁜 장 {bad}')
