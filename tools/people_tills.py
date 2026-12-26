"""계산대 위 물건 높이 재기(깃허브용): python3 tools/people_tills.py <나올 폴더> <층>
화면이 실제로 그린 깊이를 계산대 바로 위에서 읽어 4 cm 칸마다 가장 높은 곳(바닥에서 cm)을 적음 → out/<층>_계산대.json, 위에서 본 사진 <층>_계산대.jpg.
사람을 끈 화면에서 잼. 서버(8977, lab/gpt)가 떠 있어야 함. 쓰는 곳: tools/people_tills.cjs(건네는 자리 고르기)"""
import sys,json,time,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out,fl=sys.argv[1:3];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');t=time.time();err=[]
F=json.load(open(f'lab/people/floors/{fl}.json'));C=F['F']['counters'];G=F['ground']
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
READ='''([c,ground])=>{const T=THREE,H=TILL;if(!H.rt)return null;const {rt,cam}=H,W=rt.width,h=rt.height
 if(!H.q){H.q=new T.Scene();H.m=new T.ShaderMaterial({uniforms:{z:{value:null}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;uniform highp sampler2D z;void main(){float d=texelFetch(z,ivec2(gl_FragCoord.xy),0).x;vec3 e=fract(d*vec3(1.,255.,65025.));e.xy-=e.yz/255.;gl_FragColor=vec4(e,1.);}',depthTest:false,depthWrite:false,toneMapped:false});const o=new T.Mesh(new T.PlaneGeometry(2,2),H.m);o.frustumCulled=false;H.q.add(o)}
 const to=new T.WebGLRenderTarget(W,h),px=new Uint8Array(W*h*4);H.m.uniforms.z.value=rt.depthTexture;H.off=true;const was=R.getRenderTarget();R.setRenderTarget(to);R.clear();R.render(H.q,new T.OrthographicCamera(-1,1,1,-1,0,1));R.readRenderTargetPixels(to,0,0,W,h,px);R.setRenderTarget(was);H.off=false;to.dispose()
 const inv=new T.Matrix4().multiplyMatrices(H.pv.clone().invert(),new T.Matrix4()),v=new T.Vector3(),[x,z,w,d,a]=c,nu=Math.ceil((w+.4)/.04),nv=Math.ceil((d+.4)/.04),g=new Array(nu*nv).fill(-1),co=Math.cos(a),si=Math.sin(a)
 for(let j=0;j<h;j++)for(let i=0;i<W;i++){const k=(j*W+i)*4,q=px[k]/255+px[k+1]/65025+px[k+2]/16581375;if(q<=0||q>=.9999)continue;v.set((i+.5)/W*2-1,(j+.5)/h*2-1,q*2-1).applyMatrix4(inv);const p=v.x-x,r=v.z-z,U=Math.floor((co*p-si*r+w/2+.2)/.04),V=Math.floor((si*p+co*r+d/2+.2)/.04);if(U<0||V<0||U>=nu||V>=nv)continue;const y=Math.round((v.y-ground)*100);if(y>0&&y<230&&y>g[V*nu+U])g[V*nu+U]=y}
 return {nu,nv,g}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':700,'height':844},device_scale_factor=1,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:300]))
  p.goto('http://127.0.0.1:8977/a26/index.html',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async k=>{await enterFloor(k)}',fl);p.wait_for_timeout(1500);y=p.evaluate('()=>readPose()[1]')
  p.evaluate('''()=>{const H=window.TILL={},r=R.render.bind(R);R.render=(s,c)=>{r(s,c);const t=R.getRenderTarget();if(!H.off&&t?.depthTexture&&c.isOrthographicCamera&&t.width>300&&s.children.length>3){H.rt=t;H.cam=c;H.pv=c.projectionMatrix.clone().multiply(c.matrixWorldInverse)}}}''')
  res={};ims=[]
  for c in C:
    x,z,cw,d,a=c['counter'];p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[x,y+.9,z,a if fl!='x' else 0,1.5,max(3.2,(cw+.8)*1.25)]);p.wait_for_timeout(1700);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500)
    for _ in range(4):
      if p.evaluate('()=>!!TILL.rt'):break
      p.evaluate('()=>{dirty=true}');p.wait_for_timeout(1200)
    q=p.evaluate(READ,[c['counter'],G]);res[c['id']]={'title':c['title'],'counter':c['counter'],'top':c.get('top'),'y':y,**(q or {'g':None})}
    im=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=80))).convert('RGB').resize((350,422));ImageDraw.Draw(im).text((6,6),c['id'],fill=(255,0,0));ims.append(im)
  if ims:
    M=Image.new('RGB',(350*6,422*((len(ims)+5)//6)));[M.paste(m,(i%6*350,i//6*422)) for i,m in enumerate(ims)];M.save(f'{out}/{fl}_계산대.jpg',quality=80)
  b.close()
json.dump(res,open(f'{out}/{fl}_계산대.json','w'),ensure_ascii=False);print(fl,len(res),'오류',err[:5],'걸림',round(time.time()-t))
