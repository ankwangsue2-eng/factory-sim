import sys,json,base64,math
from playwright.sync_api import sync_playwright
# a24 I: 진짜 층(층 보기)을 유리 둘레 조각마다 안쪽으로 직교 촬영 → packs/inside-<층>.webp/.json
# 쓰는 법: 저장소 맨 위에서 python3 -m http.server 8765 → python3 lab/gpt/a24/tools/inside_bake24.py 7F (층 하나씩, 브라우저 1개)
import os
_v=open(os.path.join(os.path.dirname(__file__),'..','src','viewer.js'),encoding='utf-8').read()
_i=_v.index('const plans=')+len('const plans=');P=json.loads(_v[_i:_v.index(',world=new T.Group()',_i)])
PX=32;SEG=2.0;HH=3.74;W=2048;OUT='/home/claude/factory-sim/lab/gpt/a24/packs/'
def inside(x,y,ring):
  k=0;n=len(ring);j=n-1
  for i in range(n):
    a,b=ring[i];c,d=ring[j]
    if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a:k^=1
    j=i
  return k
def infloor(x,y,polys):return any(inside(x,y,p[0]) and not any(inside(x,y,h) for h in p[1:]) for p in polys)
def segs(polys):
  out=[]
  for poly in polys:
    for ring in poly:
      for a,b in zip(ring,ring[1:]+ring[:1]):
        L=math.dist(a,b)
        if L<0.05:continue
        n=max(1,math.ceil(L/SEG));ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L
        nx,ny=-uy,ux
        mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
        if not infloor(mx+nx*.3,my+ny*.3,polys):nx,ny=-nx,-ny
        for k in range(n):
          x0,y0=a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n
          x1,y1=a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n
          # orient so that left->right as seen from outside (camera looks inward = -n_out... )
          out.append([x0,y0,x1,y1,nx,ny])
  return out
JS='''async ([k,h,list,W,Hp,PX,HH])=>{
 console.log('enter');const q=await enterFloor(k);if(!q)throw Error('no floor');console.log('entered');
 q.pose([300,h+1,-15,0,.9,140]);q.render(9.91,true);await boot.frame();
 const keep=new Set([q.C.scene]);const was=[];
 for(const o of S.children){let lit=false;o.traverse(c=>{if(c.isLight)lit=true});if(!keep.has(o)&&!lit){was.push([o,o.visible]);o.visible=false}}
 for(const [n,g] of Object.entries(q.C.groups))if(n.endsWith('Lid'))g.visible=false;
 const rt=new T.WebGLRenderTarget(W,Hp);rt.texture.encoding=T.sRGBEncoding;
 const oc=new T.OrthographicCamera(-1,1,1,-1,0,95);
 R.setRenderTarget(rt);R.setClearColor(0xd9cdb9,1);R.clear();
 const sc=R.getScissorTest();R.setScissorTest(true);
 let lay=[],x=0,y=0;
 let ii=0;for(const [x0,y0,x1,y1,nx,ny] of list){if(++ii%10===0){console.log('seg '+ii);R.setRenderTarget(null);await new Promise(r=>setTimeout(r,50));R.setRenderTarget(rt);R.setScissorTest(true)}
  const L=Math.hypot(x1-x0,y1-y0),w=Math.max(1,Math.round(L*PX));
  const hp=Math.round(HH*PX);
  if(x+w>W){x=0;y+=hp}
  const mx=260+(x0+x1)/2,mz=18-(y0+y1)/2,dirx=nx,dirz=-ny; // inward in world
  oc.left=-L/2;oc.right=L/2;oc.top=HH/2;oc.bottom=-HH/2;oc.updateProjectionMatrix();
  oc.position.set(mx+dirx*.45,h+HH/2,mz+dirz*.45);oc.up.set(0,1,0);oc.lookAt(mx+dirx*5,h+HH/2,mz+dirz*5);oc.updateMatrixWorld();
  R.setViewport(x,y,w,hp);R.setScissor(x,y,w,hp);R.render(S,oc);
  lay.push([x,y,w,hp]);x+=w;
 }
 R.setScissorTest(sc);
 const buf=new Uint8Array(W*Hp*4);R.readRenderTargetPixels(rt,0,0,W,Hp,buf);R.setRenderTarget(null);R.setClearColor(0x000000,0);
 for(const [o,v] of was)o.visible=v;
 const cv=document.createElement('canvas');cv.width=W;cv.height=Hp;const cx=cv.getContext('2d');const im=cx.createImageData(W,Hp);
 for(let r=0;r<Hp;r++)im.data.set(buf.subarray((Hp-1-r)*W*4,(Hp-r)*W*4),r*W*4);
 cx.putImageData(im,0,0);
 leaveB5();
 return {lay,img:cv.toDataURL('image/webp',.82).split(',')[1],png:cv.toDataURL('image/png').split(',')[1]}
}'''
errs=[]
with sync_playwright() as w:
  b=w.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':800,'height':600})
  p.on('console',lambda m:print('C',m.text[:120],flush=True));p.on('pageerror',lambda e:errs.append('JSERR '+str(e)[:300]))
  p.goto('http://127.0.0.1:8765/lab/gpt/a24/index.html?debug=1',wait_until='domcontentloaded',timeout=240000)
  p.evaluate('async()=>{await window.ready;paused=true;armed=false;view=-2;follow=null}')
  for k in sys.argv[1:]:
    h,rise,polys=P[k][0],P[k][1],P[k][2]
    L=segs(polys);hp=round(HH*PX)
    # atlas rows
    x=0;rows=1
    for s in L:
      w_=max(1,round(math.dist(s[:2],s[2:4])*PX))
      if x+w_>W:x=0;rows+=1
      x+=w_
    Hp=1<<math.ceil(math.log2(rows*hp))
    r=p.evaluate(JS.replace('y+=Hp/Math.floor(Hp/(HH*PX))|0','0'),[k,h,L,W,Hp,PX,HH])
    open(OUT+'inside-'+k+'.webp','wb').write(base64.b64decode(r['img']))
    os.makedirs('/home/claude/ws/I/bake',exist_ok=True);open('/home/claude/ws/I/bake/'+k+'.png','wb').write(base64.b64decode(r['png']))
    segs_out=[[round(s[0],3),round(s[1],3),round(s[2],3),round(s[3],3),round(s[4],4),round(s[5],4)]+lay for s,lay in zip(L,r['lay'])]
    json.dump({'v':1,'px':PX,'H':HH,'W':W,'Hp':Hp,'segs':segs_out},open(OUT+'inside-'+k+'.json','w'),separators=(',',':'))
    print(k,len(L),'rows',rows,Hp,len(r['img']),flush=True)
  print('ERR',errs[:5])
  b.close()
