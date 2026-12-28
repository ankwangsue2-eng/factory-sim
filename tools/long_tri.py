"""중정 허공을 비스듬히 가로지르는 긴 세모(망가진 모양)가 그려지나: python3 tools/long_tri.py <나올 폴더> <층…>
 멀리·가까이 두 배율에서 '실제로 그린 세모 차례'(줄인 벌 포함)를 읽어, 가장 긴 변이 8 m 넘고 옆·앞뒤·위아래로 모두 기운 세모 가운데 무게중심이 중정 안(도면 x 22~58·y −4~58)·8층 바닥 위 1 m 이상인 것을 이름별로 셈.
 지붕·차양처럼 원래 비스듬한 것은 이름으로 뺌(OK). 끝값 1 = 있음"""
import sys,os,json
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');bad=[]
JS=r'''()=>{const T=THREE,D=new Map,own=R.renderBufferDirect,cut=[];R.renderBufferDirect=function(c,s,g,m,o,r){const A=g?.attributes?.position;if(o.isMesh&&A?.getX&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!g.isInstancedBufferGeometry&&A.count>8&&m.colorWrite!==false){const a=g.drawRange,G=r||{start:0,count:1e9};const st=Math.max(a.start,G.start),en=Math.min(a.start+a.count,G.start+G.count);if(!D.has(o))D.set(o,[]);D.get(o).push([g,g.index,st,en])}return own.call(this,c,s,g,m,o,r)};
 B5.pose(readPose());B5.resize();dirty=true;B5.render(b5Time);R.renderBufferDirect=own;const out={},v=[0,1,2].map(()=>new T.Vector3);
 for(const [o,L] of D){const e=o.matrixWorld;for(const [g,ix,st,en] of L){const A=g.attributes.position,n=Math.min(en,ix?ix.count:A.count);for(let t=st;t+2<n;t+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(A,ix?ix.getX(t+k):t+k).applyMatrix4(e);let l=0,a,b;for(const [i,j] of [[0,1],[1,2],[2,0]]){const d=v[i].distanceTo(v[j]);if(d>l){l=d;a=v[i];b=v[j]}}if(l<8||l>400)continue;
  const X=(v[0].x+v[1].x+v[2].x)/3-260,Y=18-(v[0].z+v[1].z+v[2].z)/3,H=(v[0].y+v[1].y+v[2].y)/3;if(X<22||X>58||Y<-4||Y>58||H<35.7)continue;if(Math.abs(a.y-b.y)<.4||Math.abs(a.x-b.x)<.5)continue;
  const area=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).length()/2;if(area<.05)continue;let q=o,N='';while(q&&!N){N=q.name;q=q.parent}(out[N||'이름 없음']??=[]).push([+l.toFixed(1),a.toArray().map(x=>+x.toFixed(1)),b.toArray().map(x=>+x.toFixed(1))])}}}
 return out}'''
OK=('테라조 선반', 'R19.8 · sloping','cw','rim','out','inn','lin','vc','box','wood')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[2:]:
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(12000);y=p.evaluate('()=>readPose()[1]')
    for n,h in (('멀리',92),('가까이',30)):
      p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[300,y,-22,0,1.0,h]);p.wait_for_timeout(6000);r=p.evaluate(JS);p.screenshot(path=f'{out}/세모_{f}_{n}.jpg',type='jpeg',quality=78)
      for k,v in r.items():
        no=not k.startswith(OK) or any(q[0]>45 for q in v);print(f,n,k,len(v),'개',json.dumps(v[:2]),'불합격' if no else '(원래 비스듬)',flush=True);bad+=[f'{f} {n} {k}'] if no else []
    p.close();print(f,'끝',flush=True)
  b.close()
print('불합격',bad);sys.exit(bool(bad))
