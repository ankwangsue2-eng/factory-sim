"""화면에 그려진 물건의 바닥 자국 뽑기(깃허브용): python3 tools/people_drawn.py <나올 폴더> <층> [층…]
층을 진짜로 열어 모든 세모를 보고, 바닥에서 0.1~1.6 m 사이에 걸리는 부분을 5 cm 칸에 찍음 → out/<층>_자국.bin.gz (칸마다 낮은 끝·높은 끝 cm, 없으면 255). 사람은 끈 화면.
이 자국과 걷기 시험의 막힘 자료를 견주는 곳 = tools/people_drawn.cjs. 서버(8977, lab/gpt)가 떠 있어야 함"""
import sys,json,time,os,base64,gzip
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE')
JS='''async([key,ground])=>{const T=THREE,X0=255,Z0=-68,U=.05,W=1800,H=2120,lo=new Uint8Array(W*H).fill(255),hi=new Uint8Array(W*H),who=new Uint8Array(W*H),list=[],q=window.B5,A=.1,B=1.6
 const root=q.C?.scene||q.scene||S;let n=0,meshes=0,skip={};const M=new T.Matrix4(),I=new T.Matrix4(),v=new T.Vector3(),names={}
 const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 // 지하 층은 화면에 그릴 때 쓰는 장면이 따로 있어, 한 번 다시 그리게 하고 그때 그려진 장면을 모두 봄
 const roots=[root];if(/^B/.test(key)){roots.length=0;const own=R.render,got=new Set();R.render=function(s,c){got.add(s);return own.call(this,s,c)};for(let i=0;i<4;i++){window.B5?.resize?.();dirty=true;await new Promise(r=>setTimeout(r,900))}delete R.render;if(R.render!==own)R.render=own;for(const s of got)if(s!==S)roots.push(s)}else if(root!==S)roots.push(S)
 // 층 보기에서 안 그리는 옛 모형(1층 보기의 겉모형 로비 가구 등)은 visible 은 켠 채 layers 만 0 으로 꺼 둠. 꺼진 것이 있으면 가까운 네 자리도 보아, 멀리·가까이 어느 보기에서도 켜진 적이 없는 것만 화면에 없는 것으로 봄
 const off=new Set(),look=on=>{for(const r of roots)r.traverse(o=>{if(!o.isMesh||!vis(o))return;if(on?o.layers.mask:!o.layers.mask)on?off.delete(o):off.add(o)})}
 look(false);if(off.size&&!/^B/.test(key)){const home=[...readPose()];for(const a of [[300,-6],[300,-35],[280,0],[320,0]].map(([x,z])=>[x,ground+.8,z,.7,.85,7]).concat([home])){setPose(a);dirty=true;await new Promise(r=>setTimeout(r,700));look(true)}}
 const seen=new Set(),dark=[],kinds=roots.map(r=>[r.name||r.type,r.children.length])
 // 층 도면 틀(root)이 260,18 만큼 옮겨져 있을 수 있어 세상 좌표로 봄
 const put=(x,y,z)=>{const i=Math.floor((x-X0)/U),j=Math.floor((z-Z0)/U);if(i<0||j<0||i>=W||j>=H)return;const k=j*W+i,c=Math.max(0,Math.min(250,Math.round(y*100)));if(c<lo[k])lo[k]=c;if(c>hi[k])hi[k]=c;who[k]=Math.min(255,list.length)}
 const cut=(P,h,s)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],u=(a[1]-h)*s,w=(b[1]-h)*s;if(u>=0)o.push(a);if(u>=0!==w>=0){const t=u/(u-w);o.push([a[0]+(b[0]-a[0])*t,h,a[2]+(b[2]-a[2])*t])}}return o}
 for(const R0 of roots)R0.traverse(o=>{if(!o.isMesh||seen.has(o)||!vis(o))return;seen.add(o);if(off.has(o)){dark.push(o.name||o.type);return};const g=o.geometry,P=g.attributes.position;if(!P)return
  const mats=[].concat(o.material);if(mats.every(m=>!m||m.visible===false||m.transparent&&m.opacity<.03||m.blending===T.AdditiveBlending))return
  const nm=(o.name||mats[0]?.name||'').slice(0,40);if(/shadow|그림자|ao|하늘|sky/i.test(nm)||g.attributes.bit)return
  // 바깥 겉모형은 층 보기에서 층 바닥 안쪽을 셰이더가 안 그림(자료에는 남아 있음) · B2.print 는 바닥 그림
  for(let p=o;p;p=p.parent)if(/exterior|\\.print$/.test(p.name||''))return
  {let g0='';for(let p=o;p;p=p.parent)g0+=(p.name||p.type)+'<';list.push(nm+'|'+mats.map(m=>m.type+(m.transparent?' 투명'+m.opacity:'')+(m.userData?.glass26?' 유리':'')).join('+')+'|'+(o.isInstancedMesh?'x'+o.count:'')+'|'+g0.slice(0,90))}
  o.updateMatrixWorld();const ix=g.index,c=ix?ix.count:P.count,k=o.isInstancedMesh?o.count:1;meshes++
  g.computeBoundingBox();const bb=new T.Box3()
  for(let e=0;e<k;e++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(e,I);M.multiply(I)}bb.copy(g.boundingBox).applyMatrix4(M);if(bb.max.y<ground+A||bb.min.y>ground+B||bb.max.x<X0||bb.min.x>X0+W*U||bb.max.z<Z0||bb.min.z>Z0+H*U)continue
   for(let t=0;t+2<c;t+=3){const p=[];let a=9e9,b=-9e9;for(let d=0;d<3;d++){v.fromBufferAttribute(P,ix?ix.getX(t+d):t+d).applyMatrix4(M);p.push([v.x,v.y-ground,v.z]);a=Math.min(a,p[d][1]);b=Math.max(b,p[d][1])}
    if(b<A||a>B)continue;let f=p;if(a<A)f=cut(f,A,1);if(b>B)f=cut(f,B,-1);if(f.length<2)continue;n++;names[nm]=(names[nm]||0)+1
    for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],l=Math.hypot(a[0]-b[0],a[2]-b[2]),s=Math.min(4000,Math.ceil(l/.02)||1);for(let j=0;j<=s;j++){const u=j/s;put(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u)}}
    for(let i=1;i<f.length-1;i++){const [a,b,c]=[f[0],f[i],f[i+1]],D=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);if(Math.abs(D)<1e-4)continue
     const x0=Math.floor((Math.min(a[0],b[0],c[0])-X0)/U),x1=Math.floor((Math.max(a[0],b[0],c[0])-X0)/U),z0=Math.floor((Math.min(a[2],b[2],c[2])-Z0)/U),z1=Math.floor((Math.max(a[2],b[2],c[2])-Z0)/U)
     for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const px=X0+(x+.5)*U,pz=Z0+(z+.5)*U,r=((px-a[0])*(c[2]-a[2])-(c[0]-a[0])*(pz-a[2]))/D,s=((b[0]-a[0])*(pz-a[2])-(px-a[0])*(b[2]-a[2]))/D;if(r>=0&&s>=0&&r+s<=1)put(px,a[1]+r*(b[1]-a[1])+s*(c[1]-a[1]),pz)}}
   }}})
 const cat=new Uint8Array(W*H*3);cat.set(lo);cat.set(hi,W*H);cat.set(who,W*H*2);const gz=new Uint8Array(await new Response(new Blob([cat]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let s='';for(let i=0;i<gz.length;i+=8192)s+=String.fromCharCode(...gz.subarray(i,i+8192))
 const stalls=(q.C?.stalls26||[]).map(s=>({id:s.id,sex:s.sex,rect:s.rect,h:s.h}))
 return {b:btoa(s),list,n,meshes,names:Object.entries(names).sort((a,b)=>b[1]-a[1]).slice(0,40),stalls,rootAt:kinds,dark}}'''
fail=[]
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for fl in sys.argv[2:]:
    t=time.time();err=[];p=b.new_page(viewport={'width':360,'height':500});p.set_default_timeout(500000);p.on('pageerror',lambda e:err.append(str(e)[:200]))
    try:
      p.goto('http://127.0.0.1:8977/a26/index.html',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>{await enterFloor(k)}',fl);p.wait_for_timeout(2500)
      g=json.load(open(f'lab/people/floors/{fl}.json'))['ground'];r=p.evaluate(JS,[fl,g]);open(f'{out}/{fl}_자국.bin.gz','wb').write(base64.b64decode(r.pop('b')));json.dump(r,open(f'{out}/{fl}_자국.json','w'),ensure_ascii=False);print(fl,'세모',r['n'],'묶음',r['meshes'],r['rootAt'],'안 그려짐',len(r['dark']),'칸',len(r['stalls']),'오류',err[:3],round(time.time()-t),'초',flush=True)
    except Exception as e:print(fl,'실패',str(e)[:400],err[:3],flush=True);fail.append(fl)
    p.close()
  b.close()
sys.exit(1 if fail else 0)
