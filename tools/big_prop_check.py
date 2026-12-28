"""사람 둘레에서 지나치게 큰 물건 찾기(화면이 실제로 쓰는 표를 읽음): python3 tools/big_prop_check.py <층,…> <게임 초> [시작 분]
층 전체를 한 카메라에 담고 사람·물건을 1/15초씩 돌리며, 손에 든 것(props6 표)·음식 표·장면 소품·움직이는 상자(InstancedMesh)·낱개 모형의
세상 크기를 잼. 세 변이 모두 0.55 m 넘는 것(카트·유모차·휠체어·차 빼고)이 나오면 이름·사람·자리·시각을 적고 불합격."""
import sys,os,json,time
from playwright.sync_api import sync_playwright
fl,sec=sys.argv[1].split(','),float(sys.argv[2]);mn=float(sys.argv[3]) if len(sys.argv)>3 else None
JS=r"""()=>{
const L=People6.live,hit=window.HIT=new Map(),box=new THREE.Box3(),v=new THREE.Vector3(),m4=new THREE.Matrix4();window.SEEN=new Map();
const OK=/^(B0[1245]_|M0[568]_)/,K=new Map();
const who=(x,z)=>{let b=null,d=9;for(const a of L.sim.active){if(!Number.isFinite(a.rx))continue;const q=Math.hypot(a.rx-x,a.ry-z);if(q<d){d=q;b=a}}return b?[+d.toFixed(2),b.id,b.role,b.state,b.kind6||'',b.play6?.name||b.play6?.kind||'',b.cue29?.name||'',(b.carry6||[]).map(q=>q.kind+'/'+q.how).join()]:[]};
const add=(name,s,p)=>{const k=name;let h=hit.get(k);if(!h)hit.set(k,h={n:0,size:s.map(q=>+q.toFixed(2)),at:p.map(q=>+q.toFixed(2)),t:+L.sim.clock.toFixed(1),분:window.Day33?.minute,who:who(p[0],p[2])});h.n++};
const first=new Map();
window.LOOK9=()=>{let rows=0,meshes=0;
 const roots=new Set([L.scene,...(window.SCN?SCN.keys():[])]);
 for(const root of roots)root?.traverseVisible(o=>{
  if(!o.isMesh||!o.geometry)return;meshes++;
  const g=o.geometry,U=[].concat(o.material)[0]?.uniforms;
  if(g.attributes.aI&&U?.slot&&U.stock){// 손에 든 것·음식 표
   const D=U.range&&o.parent?.name?.includes('손에 든 것')?window.PROPS6_DATA:window.FOODS6_DATA;if(!D)return;
   let T=K.get(D);if(!T){T=[];for(const k in D.items)for(const l of D.items[k].l)for(const w of l)for(const r of w.runs)for(let c=0;c<(r[6]||0);c++)T[r[5]+c]=k;K.set(D,T)}
   const A=g.attributes.aI.array,S=U.slot.value.full31||U.slot.value.image.data,n=g.instanceCount;let last=-1;
   for(let i=0;i<n;i++){const row=A[i*2+1],kind=T[A[i*2]];if(row===last)continue;last=row;rows++;const it=D.items[kind];if(!it||OK.test(kind))continue;const w=row*16;
    const e=[0,1,2].map(c=>Math.hypot(S[w+c],S[w+4+c],S[w+8+c])*(it.max[c]-it.min[c]));
    if(Math.min(...e)>.4&&Math.max(...e)>.62)add('표 '+kind,e,[S[w+3],S[w+7],S[w+11]])}
   return}
  if(o.isInstancedMesh){if(o.count>900||o.userData.big9===0)return;if(!g.boundingBox)g.computeBoundingBox();const z=g.boundingBox.getSize(v).toArray(),M=o.instanceMatrix.array;
   for(let i=0;i<o.count;i++){const w=i*16,e=[0,1,2].map(c=>Math.hypot(M[w+c*4],M[w+c*4+1],M[w+c*4+2])*z[c]);if(Math.min(...e)>.55&&Math.max(...e)<2.2){const p=[M[w+12]+o.matrixWorld.elements[12],M[w+13]+o.matrixWorld.elements[13],M[w+14]+o.matrixWorld.elements[14]],k=o.uuid+i,f=first.get(k);if(!f){first.set(k,p.concat(LOOK9.n));if(LOOK9.n<3)continue}else if(LOOK9.n<3||f[3]<3&&Math.hypot(f[0]-p[0],f[2]-p[2])<.05)continue;add('묶음 '+(o.name||o.parent?.name||g.type)+' #'+i,e,p)}}
   return}
  if(g.isInstancedBufferGeometry||o.isSkinnedMesh)return;
  if(root===L.scene&&g.drawRange.count<2e5&&(o.name==='moments17'||g.drawRange.count!==Infinity)){// 장면 소품: 세모 변 길이
   const p=g.attributes.position;if(!p)return;const n=Math.min(g.drawRange.count,p.count),X=p.array,s=p.itemSize||3;if(p.isInterleavedBufferAttribute)return;
   for(let i=0;i+2<n;i+=3){const a=(g.index?g.index.array[i]:i)*s,b=(g.index?g.index.array[i+1]:i+1)*s,d=Math.hypot(X[a]-X[b],X[a+1]-X[b+1],X[a+2]-X[b+2]);if(d>.95&&d<9){add('장면소품 '+o.name+' 긴 변',[d],[X[a]+o.matrixWorld.elements[12],X[a+1],X[a+2]+o.matrixWorld.elements[14]]);break}}
   return}
  if(root!==L.scene||g.attributes.position?.count>60000)return;
  if(!g.boundingBox)g.computeBoundingBox();box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);const e=box.getSize(v).toArray();if(Math.min(...e)>.55&&Math.max(...e)<2.4){const c=box.getCenter(v).toArray();add('낱개 '+(o.name||o.parent?.name||o.uuid.slice(0,5)),e,c)}
 });LOOK9.n=(LOOK9.n||0)+1;return [meshes,rows]};LOOK9.n=0;
}"""
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
bad=0
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE') or None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in fl:
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(900000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1'+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    p.evaluate("()=>{window.SCN=new Map();const o=R.render;R.render=function(s,c){SCN.set(s,c);return o.call(this,s,c)}}")
    p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(2500)
    if mn is not None:p.evaluate('m=>Day33.seek(m)',mn)
    y=p.evaluate('()=>readPose()[1]');p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[307,y,-8,0,1.2,376]);p.wait_for_timeout(3500)
    p.evaluate("()=>{window.CAM9=[...SCN.entries()].find(([s])=>s===People6.live.scene)?.[1]||[...SCN.values()].find(c=>c.isOrthographicCamera&&c.right>2);window.BUSY9=requestAnimationFrame;window.requestAnimationFrame=()=>0;Object.defineProperty(R.domElement,'clientHeight',{configurable:true,get:()=>15000})}")
    p.evaluate(JS);t=time.time();tot=int(sec*15);info=None
    for i in range(0,tot,45):
      info=p.evaluate("n=>{let r;for(let i=0;i<n;i++){Life20.advance(1/15);Life20.paint(People6.live.key,R,CAM9);r=LOOK9()}return [r,People6.live.sim.active.length,People6.off,Day33?.minute]}",45)
      if time.time()-t>float(os.environ.get('WALL','1100')):break
    H=p.evaluate('()=>[...HIT]');bad+=len(H);print('불합격' if H else '합격',f,'돌린 초',round((i+45)/15),'메시·줄',info,'걸린 초',round(time.time()-t),'오류',er[:3],flush=True)
    for h in sorted(H,key=lambda h:-h[1]['n']):print('  ',json.dumps(h,ensure_ascii=False),flush=True)
    p.close()
  b.close()
sys.exit(1 if bad else 0)
