"""새하얀 큰 덩어리 찾기: python3 tools/white_look.py <층> <칸번호> <초>
칸(cells_look 과 같은 자리)을 되풀이해 찍다가, 전에 없던 새하얀 덩어리(24점 넘음)가 나오면 멈춰 세우고 물건을 하나씩 숨겨 무엇인지 이름을 적음."""
import sys,os,io,json,time
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from playwright.sync_api import sync_playwright
fl,cell,sec=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);os.makedirs('out',exist_ok=True)
C=[(x,z) for z in (-40,-8,24) for x in (266,287,307,327,348)]
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
  p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('k=>enterFloor(k)',fl);p.wait_for_timeout(2500);os.environ.get('MIN') and p.evaluate('m=>Day33.seek(m)',int(os.environ['MIN']))
  p.evaluate("()=>{window.SCN=new Map();const o=R.render;R.render=function(s,c){SCN.set(s,c);return o.call(this,s,c)}}")
  y=p.evaluate('()=>readPose()[1]');pose=[C[cell-1][0],y,C[cell-1][1],0,1.0,46]
  p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',pose);p.wait_for_timeout(4000)
  def shot():
    p.evaluate('()=>{dirty=true}');p.wait_for_timeout(350);return Image.open(io.BytesIO(p.screenshot(type='png'))).convert('RGB')
  def white(im):return np.asarray(im).min(2)>236
  still=None;hist=[];t0=time.time();found=0;n=0
  while time.time()-t0<sec and found<3:
    im=shot();m=white(im);n+=1;hist.append(m);hist=hist[-6:]
    if len(hist)<3:p.wait_for_timeout(1500);continue
    base=sum(h.astype(int) for h in hist[:-1])>=len(hist)-1
    lab,k=nd.label(m&~nd.binary_dilation(base,iterations=2));hit=None
    for i,s in enumerate(nd.find_objects(lab)):
      h,wd=s[0].stop-s[0].start,s[1].stop-s[1].start;a=int((lab[s]==i+1).sum())
      if 20<=h<=140 and 20<=wd<=140 and a>.4*h*wd and (not hit or a>hit[2]):hit=(s[1].start+wd//2,s[0].start+h//2,a,wd,h)
    if not hit:p.wait_for_timeout(1200);continue
    p.evaluate('()=>{paused=true}');p.wait_for_timeout(500);im=shot();x,yy=hit[:2]
    def lit():
      q=white(shot())[max(0,yy-45):yy+45,max(0,x-45):x+45];l,k=nd.label(q);return max(nd.sum(q,l,range(1,k+1)),default=0)
    a0=lit();minute=p.evaluate('()=>window.Day33?.minute')
    print('덩어리',hit,'멈춘 뒤 넓이',a0,'시각',minute,flush=True);found+=1
    im.crop((x-90,yy-90,x+90,yy+90)).resize((720,720)).save(f'out/흰것_{fl}_{found}.jpg',quality=88)
    print(json.dumps(p.evaluate("""([x,y])=>{const c=[...SCN.values()].find(c=>c.isPerspectiveCamera||c.isOrthographicCamera&&c.right>2),v=new THREE.Vector3(),g=People6.live.ground??0;
      return [...People6.live.sim.active].filter(a=>a.f&&Number.isFinite(a.rx)).map(a=>{v.set(a.rx,readPose()[1]+1,a.ry).project(c);return [Math.hypot((v.x+1)*390-x,(1-v.y)*844-y),a]}).sort((a,b)=>a[0]-b[0]).slice(0,4).map(([d,a])=>[d|0,a.id,a.role,a.state,a.job||'',a.play6?.name||a.play6?.kind||'',(a.carry6||[]).map(q=>q.kind+'/'+q.how).join(),+a.rx.toFixed(2),+a.ry.toFixed(2),Object.keys(a).filter(k=>/cart|freight|pack|box|prop|tray|wheel|obj|held/i.test(k)).join()])}""",[x,yy]),ensure_ascii=False),flush=True)
    if a0>200:
      N=p.evaluate("()=>{window.LST=[];for(const s of SCN.keys())s.traverseVisible(o=>{if((o.isMesh||o.isPoints)&&o.geometry)LST.push(o)});return LST.length}")
      lo,hi=0,N
      while hi-lo>1:
        mid=(lo+hi)//2;p.evaluate("([a,b])=>{window.KEEP=LST.slice(a,b).map(o=>[o,o.layers.mask]);KEEP.forEach(([o])=>o.layers.mask=0)}",[lo,mid]);v=lit();p.evaluate("()=>KEEP.forEach(([o,m])=>o.layers.mask=m)")
        if v<a0*.5:hi=mid
        else:lo=mid
      p.evaluate("a=>{const o=LST[a];window.KEEP=[[o,o.layers.mask]];o.layers.mask=0}",lo);v=lit();shot().crop((x-90,yy-90,x+90,yy+90)).resize((720,720)).save(f'out/흰것_{fl}_{found}_숨김.jpg',quality=88);p.evaluate("()=>KEEP.forEach(([o,m])=>o.layers.mask=m)")
      print('물건',N,'가운데',lo,'숨기면 넓이',v,json.dumps(p.evaluate("""a=>{const o=LST[a],up=[];for(let q=o;q;q=q.parent)up.push(q.name||q.type);const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const R=[];
        if(o.isInstancedMesh){const m=new THREE.Matrix4(),s=new THREE.Vector3(),t=new THREE.Vector3(),q=new THREE.Quaternion(),z=g.boundingBox.getSize(new THREE.Vector3());for(let i=0;i<Math.min(o.count,2000);i++){o.getMatrixAt(i,m);m.decompose(t,q,s);const d=[z.x*s.x,z.y*s.y,z.z*s.z];if(Math.max(...d)>1)R.push([i,d.map(v=>+v.toFixed(2)),t.toArray().map(v=>+v.toFixed(2))])}}
        return {up,count:o.count,attr:Object.keys(g.attributes),verts:g.attributes.position?.count,inst:g.instanceCount,mat:[].concat(o.material).map(m=>m.name+'/'+m.type),ud:Object.keys(o.userData),big:R.slice(0,30)}}""",lo),ensure_ascii=False),flush=True)
    p.evaluate('()=>{paused=false}');hist=[];p.wait_for_timeout(6000)
  shot().save(f'out/흰것_{fl}_끝.jpg',quality=75);print('찍은 수',n,'찾은 수',found,'시각',p.evaluate('()=>window.Day33?.minute'),'오류',er[:3]);b.close()
