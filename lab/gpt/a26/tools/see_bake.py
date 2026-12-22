"""층마다 '안 보이는 세모' 표 굽기 (2026-12-23). 층 모형이나 바깥 건물이 바뀌면 그 층만 다시 돌린다.
쓰기:  python3 tools/see_bake.py 12F 11F …   → packs/see-<층>.bin, index.html 의 PACK26 표에 번호를 넣음(있으면 올림)
하는 일: 그 층을 열어 바깥 모형을 방향 약 260곳에서 세모마다 번호 색으로 그려 한 번이라도 보인 세모를 적음.
        유리와 나무·차 같은 여러 벌은 가리는 것으로 치지 않음(덜 빼는 쪽). 안 구워도 화면은 똑같고 덜 가벼울 뿐.
        packs/wide28.js 의 see()·sheet() 가 읽음. 모형 지문이 다르면 그 표는 저절로 안 씀."""
import base64,functools,gzip,http.server,json,re,struct,sys,threading,time
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent.parent
CHROME='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
JS=r'''
window.__bake={}
window.ANSSeeBake=({list,keys,inside,W,C,T,fingerprint})=>{
 if(inside)return
 const side='site';if(window.__bake[side]||!window.__go)return
 const size=4096,rows=[],undo=[],world=new T.Box3(),b=new T.Box3()
 const v=new T.Vector3(),cutY=sectionFloors12[C.floor12-1].h+.3
 let base=1
 for(const o of list){
  const g=o.geometry,p=g.attributes.position,org=g.index?.array,s=g.drawRange.start,e=s+Math.min(g.drawRange.count,(org?org.length:p.count)-s)
  const n=e-s;if(n<3)continue
  const h=new T.BufferGeometry(),id=new Uint8Array(n*4),live=new Uint8Array(p.count)
  for(const [k,a] of Object.entries(g.attributes)){
   const d=new a.array.constructor(n*a.itemSize)
   for(let i=0;i<n;i++){const q=(org?org[s+i]:s+i)*a.itemSize;for(let j=0;j<a.itemSize;j++)d[i*a.itemSize+j]=a.array[q+j]}
   h.setAttribute(k,new T.BufferAttribute(d,a.itemSize,a.normalized))
  }
  // 가늘고 긴 세모(폭 14 cm 아래, 벽 이음새)는 번호 그림에서 놓칠 수 있으므로 늘 그림
  const thin=new Uint8Array(p.count),P=h.attributes.position.array
  const up=a=>v.set(P[a],P[a+1],P[a+2]).applyMatrix4(o.matrixWorld).y
  const far=(a,b)=>Math.hypot(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2])
  for(let i=0;i<n;i+=3){const a=3*i,b=a+3,c=a+6,L=Math.max(far(a,b),far(b,c),far(c,a)),x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],X=P[c]-P[a],Y=P[c+1]-P[a+1],Z=P[c+2]-P[a+2]
   // 층 바닥 위쪽은 보는 방향마다 벽이 낮아졌다 높아졌다 하므로: 늘 그리고, 가리는 것으로도 안 침
   if(Math.max(up(a),up(b),up(c))>cutY||L>.9&&Math.hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X)/L<.14)thin[org?org[s+i]:s+i]=1}
  for(let i=0;i<n;i+=3){const v=org?org[s+i]:s+i,c=base+v;live[v]=1;for(let j=0;j<3;j++){id[(i+j)*4]=c&255;id[(i+j)*4+1]=c>>8&255;id[(i+j)*4+2]=c>>16&255;id[(i+j)*4+3]=255}}
  h.setAttribute('idTri',new T.BufferAttribute(id,4,true))
  h.computeBoundingBox();world.union(b.copy(h.boundingBox).applyMatrix4(o.matrixWorld))
  rows.push({o,key:keys.get(o),hash:fingerprint(g),count:p.count,base,live,thin,bits:new Uint32Array(p.count*2)});base+=p.count
  o.geometry=h;undo.push(()=>{o.geometry=g;h.dispose()})
 }
 const mine=new Set(rows.map(r=>r.o)),mats=new Set(rows.map(r=>r.o.material))
 W.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.visible&&!mine.has(o)){o.visible=false;undo.push(()=>o.visible=true)}})
 for(const o of mine){const f=o.frustumCulled;o.frustumCulled=false;undo.push(()=>o.frustumCulled=f)}
 for(const m of mats){
  const f=m.onBeforeCompile,k=m.customProgramCacheKey
  m.onBeforeCompile=function(s,r){
   f.call(this,s,r)
   const main=/void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/
   s.vertexShader='attribute vec4 idTri;flat varying vec4 vIdTri;varying float vSeeY;\n'+s.vertexShader.replace(main,m=>m+'vIdTri=idTri;vSeeY=(modelMatrix*vec4(position,1.)).y;')
   s.fragmentShader='flat varying vec4 vIdTri;varying float vSeeY;\n'+s.fragmentShader.replace(main,'void mainBefore(){')+'\nvoid main(){if(vSeeY>'+cutY.toFixed(3)+')discard;mainBefore();gl_FragColor=vec4(vIdTri.rgb,1.);}'
  }
  m.customProgramCacheKey=function(){return k.call(this)+'|see'};m.needsUpdate=true
  undo.push(()=>{m.onBeforeCompile=f;m.customProgramCacheKey=k;m.needsUpdate=true})
 }
 const rt=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false}),px=new Uint8Array(size*size*4),q=new Uint32Array(px.buffer)
 const prev=R.getRenderTarget(),bg=W.background,cc=new T.Color(),ca=R.getClearAlpha();R.getClearColor(cc);W.background=null;R.setClearColor(0,0)
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,2000),mid=world.getCenter(new T.Vector3())
 const seen=new Uint8Array(base)
 const edge=[14,33,52,71,90.01],alts=[14,23.5,33,42.5,52,61.5,71,80.5,89.5];let n=0
 const t0=performance.now()
 for(const alt of alts)for(let az=0;az<32;az++){
  const A=alt*Math.PI/180,B=az*Math.PI/16
  cam.up.set(0,1,0);v.set(Math.cos(A)*Math.sin(B),Math.sin(A),Math.cos(A)*Math.cos(B));cam.position.copy(mid).addScaledVector(v,800);cam.lookAt(mid);cam.updateMatrixWorld(true)
  let l=1e9,r=-1e9,bt=1e9,tp=-1e9
  for(let i=0;i<8;i++){v.set(i&1?world.max.x:world.min.x,i&2?world.max.y:world.min.y,i&4?world.max.z:world.min.z).applyMatrix4(cam.matrixWorldInverse);l=Math.min(l,v.x);r=Math.max(r,v.x);bt=Math.min(bt,v.y);tp=Math.max(tp,v.y)}
  cam.left=l;cam.right=r;cam.bottom=bt;cam.top=tp;cam.updateProjectionMatrix()
  R.setRenderTarget(rt);R.clear();R.render(W,cam);R.readRenderTargetPixels(rt,0,0,size,size,px)
  seen.fill(0);let last=0
  for(let i=0;i<q.length;i++){const c=q[i];if(c!==last){last=c;const id=c&0xffffff;if(id<base)seen[id]=1}}
  const azs=(az&1?[az>>1,(az>>1)+1]:[(az>>1)-1,az>>1,(az>>1)+1]).map(q=>(q+16)%16),hs=[] // 옆 칸까지 겹쳐 적음
  for(let h=0;h<4;h++)if(alt>=edge[h]-.01&&alt<=edge[h+1]+.01)hs.push(h)
  for(const w of rows)for(let i=0;i<w.count;i++)if(seen[w.base+i])for(const h of hs)for(const a of azs)w.bits[2*i+(h>>1)]|=1<<(a+16*(h&1))
  n++
 }
 R.setRenderTarget(prev);R.setClearColor(cc,ca);W.background=bg;rt.dispose()
 for(let i=undo.length-1;i>=0;i--)undo[i]()
 let shown=0,tot=0
 for(const w of rows)for(let i=0;i<w.count;i++)if(w.live[i]){tot++;if(w.thin[i])w.bits[2*i]=w.bits[2*i+1]=0xffffffff;if(w.bits[2*i]|w.bits[2*i+1])shown++}else w.bits[2*i]=w.bits[2*i+1]=0xffffffff
 window.__bake[side]={ms:Math.round(performance.now()-t0),n,tris:tot,shown,world:[world.min.toArray(),world.max.toArray()],rows}
}
'''
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
def main(floors):
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(HERE.parent)));threading.Thread(target=srv.serve_forever,daemon=True).start()
 with sync_playwright() as w:
  for k in floors:
   t0=time.time();b=w.chromium.launch(executable_path=CHROME,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
   try:
    p=b.new_page(viewport={'width':1000,'height':900},user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(1800000);p.on('pageerror',lambda e:print('JS 오류',str(e)[:300]));p.on('console',lambda m:print('콘솔',m.text[:600]) if m.type=='error' else None)
    p.add_init_script(JS)
    p.goto(f'http://127.0.0.1:{srv.server_port}/{HERE.name}/index.html',wait_until='domcontentloaded')
    if not p.evaluate('async()=>!!(await window.ready)'):raise SystemExit('첫 화면 실패')
    p.evaluate('async k=>{await enterFloor(k)}',k);p.wait_for_timeout(3000)
    p.evaluate('()=>{finishInertia();armed=false;const q=readPose();setPose([300,q[1],-20,.14,.9,230]);dirty=true}');p.wait_for_timeout(2500)
    p.evaluate('()=>{window.__go=true;B5.pose(readPose());B5.render(b5Time)}')
    p.evaluate('()=>{const q=readPose();q[3]+=.02;B5.pose(q);B5.render(b5Time)}')
    head,body={},b''
    for side in ('site',):
     r=p.evaluate("s=>{const q=__bake[s];return q&&{ms:q.ms,n:q.n,tris:q.tris,shown:q.shown,world:q.world,rows:q.rows.map(r=>[r.key,r.hash,r.count])}}",side)
     if not r:raise SystemExit(k+' '+side+' 못 구움')
     print(k,side,{x:r[x] for x in('ms','n','tris','shown')},flush=True)
     items=[]
     for i,row in enumerate(r['rows']):
      a=np.frombuffer(base64.b64decode(p.evaluate("([s,i])=>{const u=new Uint8Array(__bake[s].rows[i].bits.buffer);let t='';for(let j=0;j<u.length;j+=32768)t+=String.fromCharCode(...u.subarray(j,j+32768));return btoa(t)}",[side,i])),np.uint8).reshape(-1,8)
      own=row[2]>=2500 and np.unpackbits(a).mean()<.85;items.append(row+[int(own)])
      if not own:continue
      for c in range(8):x=a[:,c];body+=np.bitwise_xor(x,np.concatenate([[0],x[:-1]]).astype(np.uint8)).tobytes()
     head[side]={'need':[x[0] for x in items],'items':items}
    h=json.dumps(head,ensure_ascii=False,separators=(',',':')).encode();out=gzip.compress(struct.pack('<I',len(h))+h+body,9,mtime=0)
    (HERE/'packs'/f'see-{k}.bin').write_bytes(out)
    idx=HERE/'index.html';t=idx.read_bytes().decode();key=f"'see-{k}':'"
    if key in t:t=re.sub(re.escape(key)+r'v(\d+)',lambda m:key+'v'+str(int(m[1])+1),t)
    else:t=t.replace("const PACK26={",f"const PACK26={{{key}v1',",1)
    idx.write_bytes(t.encode());print(k,round(len(out)/1024),'KB',round(time.time()-t0),'초',flush=True)
   finally:b.close()
main(sys.argv[1:])
