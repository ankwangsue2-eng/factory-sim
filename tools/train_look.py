"""지하 1층 카트 겹쳐 밀기(23): python3 tools/train_look.py <나올 폴더> [장 수] → 돌려놓은 카트를 채운 뒤 단계마다 따라가며 찍음"""
import sys,os,io,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 16;os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');err=[];ims=[]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':360,'height':420},device_scale_factor=2);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:400]))
  p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1&at=13:00",wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async k=>{await enterFloor(k)}','B1');p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500);y=p.evaluate('()=>readPose()[1]')
  # 사람 계산만 빨리 돌림(그림은 찍을 때만)
  p.evaluate("""()=>{const L=Life20,go=L.advance.bind(L);L.advance=()=>{};window.G6={run(s,f){const e=People6.live;for(let i=0;i<s*10;i++){go(.1);MomBLD.crew('B1',Day33.minute,[],Day33);if(f&&f())return i}return -1}}}""")
  # 시험에서만: 보관대 카트 다섯을 돌려놓는 곳에 옮겨 둠(손님이 돌려놓은 것과 같은 자리·장부)
  print(p.evaluate("""()=>{const st=People6.live.store,C=st.cart,ins=C.yards.flatMap(y=>y.rows.filter(r=>r.in)),y=C.yards.find(y=>!y.rows[0].in);let n=0;for(const r of y.rows)while(r.list.length<2&&n<5){const k=ins[0].list.pop();n++;const i=r.list.length,x=r.root[0]+r.u[0]*.3*i,z=r.root[1]+r.u[1]*.3*i;st.things.move(k.q,ins[0].yard.where,r.yard.where);k.x=k.px=x;k.z=k.pz=z;k.yaw=k.pyaw=r.yaw;Object.assign(k.obj,{x,z,yaw:r.yaw});r.list.push(k)}return JSON.stringify(C.yards.map(y=>[y.label,y.rows.map(r=>[r.in,r.list.length,r.cap,+r.edge[0].toFixed(1),+r.edge[1].toFixed(1)])]))}"""),flush=True)
  print('시작',p.evaluate("()=>G6.run(40,()=>MomBLD.run23?.w)"),flush=True)
  V=[.8,.75,7]
  for i in range(N):
    st=p.evaluate("(q)=>{const R0=MomBLD.run23;if(!R0)return null;const key=()=>MomBLD.run23.phase+MomBLD.run23.i;const a=key();let t=0;G6.run(q,()=>{t++;return false});const R=MomBLD.run23;return [R.phase,R.i,R.w,+R.t.toFixed(1),+R.d.toFixed(2),+R.W.l.at(-1).toFixed(1),R.dst.list.length,MomBLD.done23||0,+R.wait.toFixed(1)]}",[24,1,2.4,1.8,1.6][i] if i<5 else 5 if i<14 else 7);print(i,st,flush=True)
    if not st or not st[2]:continue
    p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[st[2][0],y+.8,st[2][1],*V]);p.wait_for_timeout(1500 if i else 3000);m=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB').resize((360,420),Image.LANCZOS);ImageDraw.Draw(m).text((5,5),f'{i} {st[0]}{st[1]}',fill='red');ims.append(m)
  print('장부',p.evaluate("()=>JSON.stringify(People6.live.store.things.audit())")[:300]);b.close()
M=Image.new('RGB',(1440,420*((len(ims)+3)//4)));[M.paste(m,(i%4*360,i//4*420)) for i,m in enumerate(ims)];M.save(out+'/23카트.jpg',quality=86);print('오류',err[:6])
