"""위층을 볼 때 그려지는 바깥 물건이 화면에 정말 보이나: python3 tools/hidden_look.py <나올 폴더> <층…>
각도마다 그대로·그대로(한 번 더)·세워 둔 차 빼고·거리 마네킹 빼고 네 번 그려 달라진 점 수를 셈(사람·시계 멈춤). 0 이면 그 각도에서는 안 보이는 것. 달라진 점이 있는 각도 둘은 사진(왼쪽 그대로, 오른쪽 달라진 점 흰색)
CUT=1 이면 대신 '가린 것 빼기'(commons.js hide41)를 끄고·끄고·켜고 세 번 그려, 켰을 때 달라진 점(0 이어야 합격)과 줄어든 세모를 적음"""
import sys,os,json,base64
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977');res={}
C=[(x,z) for z in (-40,-8,24) for x in (266,307,348)]
V=[('전체',307,-8,0,1.2,316)]+[(f'칸{i}',x,z,0,1.0,46) for i,(x,z) in enumerate(C)]+[(f'낮게{k}',307,-8,k*1.5708,.5,90) for k in range(4)]+[(f'가까이{k}',x,z,a,.85,14) for k,(x,z,a) in enumerate([(275,-30,0),(338,-30,1.57),(338,12,3.14),(275,12,4.71),(307,20,0)])]
CUT=os.environ.get('CUT')
if CUT:V=[('전체',307,-8,0,1.2,316),('칸7',307,-8,0,1.0,46),('칸2',307,-40,0,1.0,46),('칸12',307,24,0,1.0,46),('가까이',307,18,0,.85,14)]+[(f'돌려{k}_{int(e*10)}',307,-8,k*1.5708+.3*(e<1),e,h) for k in range(4) for e,h in ((.5,90),(1.0,60))]
JS='''async v=>{const [x,z,a,e,h,save]=v,y=readPose()[1],S=B5.C.scene,top=o=>{while(o.parent)o=o.parent;return o}
 window.__find??=(()=>{const q=[];const st=road26?.stage;const cars=st?[st.still.m,st.still.s]:[],dol=[];(st?top(st.still.m):S).traverse(o=>{if(o.name==='옷장 35 · street')dol.push(o)});return {cars,dol}})()
 const cv=document.createElement('canvas'),w=cv.width=R.domElement.width,H=cv.height=R.domElement.height,g=cv.getContext('2d',{willReadFrequently:true})
 finishInertia();armed=false;view=-2;setPose([x,y,z,a,e,h]);paused=true
 const draw=async(hide)=>{for(const o of hide)o.layers.set(31);try{B5.pose(readPose());B5.render(500,true);B5.pose(readPose());B5.render(500,true);g.drawImage(R.domElement,0,0);const im=g.getImageData(0,0,w,H).data;return {im,base:B5.C.staticBatch?.triangles}}finally{for(const o of hide)o.layers.set(0)}}
 const cnt=(p,q,m)=>{let n=0;for(let i=0;i<p.length;i+=4)if(p[i]!==q[i]||p[i+1]!==q[i+1]||p[i+2]!==q[i+2]){n++;if(m)m[i]=m[i+1]=m[i+2]=255}return n}
 if(globalThis.__cut){const sw=async on=>{globalThis.ANS_HIDE41=on;return draw([])},F=await sw(false),F2=await sw(false),N=await sw(true),m=new Uint8ClampedArray(F.im.length);for(let i=3;i<m.length;i+=4)m[i]=255
  const r={noise:cnt(F.im,F2.im),diff:cnt(F.im,N.im,m),before:F.base,after:N.base,cars:road26?.stage?.road36?.stat?.park};if(r.diff>r.noise||save&&F.base-N.base>1e5){const c2=document.createElement('canvas');c2.width=w*3;c2.height=H;const q=c2.getContext('2d');[F.im,N.im,m].forEach((im,k)=>q.putImageData(new ImageData(im,w,H),k*w,0));r.pic=c2.toDataURL('image/jpeg',.8)}return r}
 const A=await draw([]),B=await draw([]),X=await draw(__find.cars),Y=await draw(__find.dol),m=new Uint8ClampedArray(A.im.length);for(let i=3;i<m.length;i+=4)m[i]=255
 const r={noise:cnt(A.im,B.im),car:cnt(A.im,X.im,m),doll:cnt(A.im,Y.im,m),base:A.base,carTri:A.base-X.base,dollTri:A.base-Y.base,n:[__find.cars.length,__find.dol.length],vis:road26?.stage?.still.k}
 if(save&&r.car+r.doll>0){const c2=document.createElement('canvas');c2.width=w*2;c2.height=H;const q=c2.getContext('2d');q.putImageData(new ImageData(A.im,w,H),0,0);q.putImageData(new ImageData(m,w,H),w,0);r.pic=c2.toDataURL('image/jpeg',.8)}
 return r}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':760});p.set_default_timeout(400000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:160]))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1&at=780&seed=7'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.wait_for_timeout(3000)
    p.evaluate('()=>{if(window.Day33)Day33.paused=true}');p.evaluate('async k=>!!(await enterFloor(k))',f);p.wait_for_timeout(6000)
    p.evaluate('c=>{globalThis.__cut=c}',bool(CUT));p.evaluate('()=>{const L=window.People6?.live;if(L?.control)L.control.hide=true;paused=true;if(globalThis.Day33)Day33.paint=()=>{};if(globalThis.Life20)Life20.paint=()=>{}}')
    res[f]={};shot=0
    for v in V:
      try:r=p.evaluate(JS,[*v[1:],shot<4])
      except Exception as x:r={'오류':str(x)[:200]}
      if r.get("pic"):open(f'{out}/{f}_{v[0]}.jpg','wb').write(base64.b64decode(r.pop('pic').split(',')[1]));shot+=1
      res[f][v[0]]=r;print(f,v[0],r,flush=True)
    print(f,'오류',er[:2],flush=True);p.close();json.dump(res[f],open(f'{out}/가림_{f}.json','w'),ensure_ascii=False,indent=0)
  b.close()
