"""바깥에서 반 점보다 작은 조각 빼기(index.html Mesh45) 켜고 끔: python3 tools/mesh45_look.py <나올 폴더> [끔 비율…]
같은 창·같은 때에 끄고·끄고·켜고 세 번 그려 세모 수(물건 이름별 전→후)와 달라진 점(24/255 넘게)·평균 차이를 적음. 사진 = 왼쪽 끔, 가운데 켬, 오른쪽 다른 점 8배. 폰과 같은 크기(390×844, 3배)"""
import sys,os,json,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageStat
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');res={}
V=[('전체',1,0,None),('경사로',.12,0,[332,0,62]),('쇼윈도',.16,.4,[318,2,20]),('돌려',.8,2.2,None),('중간',.45,0,None),('카페',.12,0,[307,14,0]),('정문',.1,0,[307,2,22]),('서쪽',.2,1.2,[262,4,-10]),('가까이',.035,0,[300,2,20])]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--hide-scrollbars'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=int(os.environ.get('DPR','3')));p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]));p.on('console',lambda m:'mesh45' in m.text and er.append(m.text[:200]))
  p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(9000)
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}');p.evaluate('()=>{if(window.Day33)Day33.paused=true;paused=true}');home=p.evaluate('()=>readPose()')
  def shot(on):
    p.evaluate('async on=>{Mesh45.on=on;for(let i=0;i<2;i++){dirty=true;await boot.frame()}}',on)
    if on:
      for i in range(300):
        if not p.evaluate('()=>Mesh45.waiting'):break
        p.wait_for_timeout(500)
      p.evaluate('async()=>{for(let i=0;i<2;i++){dirty=true;await boot.frame()}}')
    p.wait_for_timeout(500);st=p.evaluate('()=>{const a=state.base?.calls?state.base:state.refresh,m=state.moving;return {tri:a.triangles+m.triangles,base:a.triangles}}')
    return Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB'),st
  for name,k,turn,at in V:
    if sys.argv[2:] and name not in sys.argv[2:]:continue
    q=[*(at or home[:3]),home[3]+turn,home[4],home[5]*k];p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',q);p.wait_for_timeout(3000)
    a,s0=shot(False);a2,_=shot(False);c,s1=shot(True);L=p.evaluate('async()=>{const u=Mesh45.use(S,Mesh45.px(size)),r={...Mesh45.stats,list:{...Mesh45.stats.list}};u();const v=Mesh45.use(D,Mesh45.px(size));Object.assign(r.list,Mesh45.stats.list);r.before+=Mesh45.stats.before;r.after+=Mesh45.stats.after;v();return r}')
    ms={k:p.evaluate('''async on=>{Mesh45.on=on;const g=R.getContext(),b=new Uint8Array(4),L=[],own=draw;for(let i=0;i<4;i++){dirty=true;const t=performance.now();draw(0);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);L.push(performance.now()-t)}return Math.round(L.slice(1).reduce((a,b)=>a+b)/3)}''',k) for k in (False,True)}
    big=lambda x,y:round(100*sum(ImageChops.difference(x,y).convert('L').histogram()[25:])/(x.size[0]*x.size[1]),3)
    d=ImageChops.difference(a,c).convert('L');r={'폭':round(q[5]),'세모 전':s0,'후':s1,'이 묶음 전':round(L['before']),'후 ':round(L['after']),'한 장 ms 전':ms[False],'한 장 ms 후':ms[True],'눈에 띄는 점 %':big(a,c),'흔들림 %':big(a,a2),'평균 차이':round(ImageStat.Stat(d).mean[0],3),'만든 벌':L['builds'],'만든 ms':round(L['ms'])};res[name]={**r,'이름':L['list']};print(name,r,flush=True)
    for n,v in sorted(L['list'].items(),key=lambda x:-x[1][0])[:40]:print('    ',n[:50],round(v[0]),'→',round(v[1]),flush=True)
    W,H=a.size;m=Image.new('RGB',(W*3,H));m.paste(a,(0,0));m.paste(c,(W,0));m.paste(d.point(lambda v:min(255,v*8)).convert('RGB'),(W*2,0));m.save(f'{out}/바깥45_{name}.jpg',quality=88)
  print('오류',er[:4],flush=True);b.close()
json.dump(res,open(f'{out}/바깥45.json','w'),ensure_ascii=False,indent=1)
