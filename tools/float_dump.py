#!/usr/bin/env python3
"""뜬 물건 검사 ①: 층을 진짜로 열어 화면에 그려지는 세모를 모두 세계 좌표로 뽑음 (판정은 tools/float_check.cjs)
  python3 tools/float_dump.py <나올 폴더> <층…>      서버 = lab/gpt 를 여는 FLOAT_URL(기본 http://127.0.0.1:8985)
  화면이 작아(320×240) 반 점 규칙(Fine45)이 받침까지 빼면 헛것이 늘므로 끄고 뽑음(켜고 뽑기 FINE45=1)
  층 이름 = B5 … B1, 1F … 17F, 바깥(옥상·중정·하늘 마당·건물 둘레). 사람은 끔.
  벽은 보는 쪽에 따라 뒷면을 안 그리므로 네 방향에서 모음(한 방향만 보면 벽걸이가 11 cm 뜬 것처럼 나옴, 12/27)
  결과 <층>.P 세모(9칸씩), .M 물건 번호, .I 겹쳐 그리기 벌 번호, .json: 물건 이름·재질·층 바닥 높이
  셰이더가 자리를 정하는 묶음(4층 '진열 …' 등, json 의 shader:true)은 여기서 못 봄 → tools/float_lots.py 가 자리 자료로 봄"""
import sys,json,os,time,threading,http.server
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);URL=os.environ.get('FLOAT_URL','http://127.0.0.1:8985');box={}
class H(http.server.BaseHTTPRequestHandler):
 def log_message(s,*a):pass
 def do_POST(s):
  n=int(s.headers['Content-Length']);b=bytearray()
  while len(b)<n:b+=s.rfile.read(min(1<<20,n-len(b)))
  box[s.path[1:]]=bytes(b);s.send_response(200);s.send_header('Access-Control-Allow-Origin','*');s.send_header('Content-Length','0');s.end_headers()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();PORT=f'http://127.0.0.1:{srv.server_port}'
JS=r'''async([key,PORT])=>{const T=THREE,q=window.B5,out=key==='바깥',num=/F$/.test(key),lv=num?JYP_DATA.levels[parseInt(key)-1]:out?null:0
 for(const n of ['intersectsSphere','intersectsBox','intersectsObject','intersectsSprite','containsPoint'])T.Frustum.prototype[n]=()=>true
 const wait=t=>new Promise(r=>setTimeout(r,t)),vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 let cap=1<<18,n=0,P=new Float32Array(cap*9),M=new Uint16Array(cap),I=new Uint32Array(cap);const grow=()=>{cap*=2;const g=(A,c)=>{const x=new A.constructor(cap*c);x.set(A);return x};P=g(P,9);M=g(M,1);I=g(I,1)}
 const mesh=[],id=new Map(),have=new Set(),A=new T.Matrix4(),B=new T.Matrix4(),v=new T.Vector3(),w=new Float32Array(9),bb=new T.Box3()
 const X0=255,X1=345,Z0=-66,Z1=40,Y0=out?-1:lv-.4,Y1=out?1e3:lv+(key==='17F'?6:4.6)
 const take=R0=>R0.traverse(o=>{if(!o.isMesh||!vis(o))return;const g=o.geometry,a=g.attributes.position;if(!a)return
  const mats=[].concat(o.material);if(mats.every(m=>!m||m.visible===false||m.colorWrite===false||m.blending===T.AdditiveBlending))return
  const nm=o.name||mats[0]?.name||'';if(/하늘|sky|rain|snow|비 |눈 /i.test(nm))return
  let path='';for(let p=o;p;p=p.parent)path+=(p.name||p.type)+'<';if(num&&/exterior/.test(path))return
  o.updateMatrixWorld();const ix=g.index,L=ix?ix.count:a.count,s=Math.max(0,g.drawRange.start),e=Math.min(L,s+g.drawRange.count),K=o.isInstancedMesh?o.count:1
  if(!id.has(o)){id.set(o,mesh.length);mesh.push({shader:!!g.isInstancedBufferGeometry,name:nm.slice(0,80),path:path.slice(0,160),inst:!!o.isInstancedMesh,clear:mats.every(m=>m.transparent),tri:0})}
  const m=id.get(o);if(!g.boundingBox)g.computeBoundingBox()
  for(let k=0;k<K;k++){A.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,B);A.multiply(B)}
   if(o.isInstancedMesh&&g.boundingBox){bb.copy(g.boundingBox).applyMatrix4(A);if(bb.max.x<X0||bb.min.x>X1||bb.max.z<Z0||bb.min.z>Z1||bb.max.y<Y0||bb.min.y>Y1)continue}
   for(let t=s;t+2<e;t+=3){let lo=1e9,hi=-1e9,ok=true
    for(let d=0;d<3;d++){v.fromBufferAttribute(a,ix?ix.getX(t+d):t+d).applyMatrix4(A);w[d*3]=v.x;w[d*3+1]=v.y;w[d*3+2]=v.z;lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);if(!(v.x>X0&&v.x<X1&&v.z>Z0&&v.z<Z1))ok=false}
    if(!ok||hi<Y0||lo>Y1||w[0]===w[3]&&w[1]===w[4]&&w[2]===w[5])continue
    let h1=m*7+k*31|0,h2=17;for(let d=0;d<9;d++){const c=Math.round(w[d]*2000);h1=Math.imul(h1^c,16777619);h2=Math.imul(h2+c,2654435761)^h2>>>13}const hh=(h1>>>0)*2097152+((h2>>>0)&2097151);if(have.has(hh))continue;have.add(hh)
    if(n>=cap)grow();P.set(w,n*9);M[n]=m;I[n]=o.isInstancedMesh?k:0;mesh[m].tri++;n++}}})
 if(num){for(const a of [0,Math.PI,Math.PI/2,-Math.PI/2])for(const y of [2,33,64]){q.pose([300,lv+1,18-y,a,1.2,33]);for(let i=0;i<2;i++){q.render(9.91,true);await wait(250)}q.C.scene.updateMatrixWorld(true);take(q.C.scene)}}
 else{const got=new Set(),own=R.render;R.render=function(s,c){got.add(s);return own.call(this,s,c)};for(let i=0;i<4;i++){window.B5?.resize?.();dirty=true;await wait(900)}delete R.render;if(R.render!==own)R.render=own;for(const s of got.size?got:[S])take(s)}
 const post=(n,b)=>fetch(PORT+'/'+n,{method:'POST',mode:'no-cors',body:b});await post('P',P.subarray(0,n*9));await post('M',M.subarray(0,n));await post('I',I.subarray(0,n))
 return {n,mesh,lv,key}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for fl in sys.argv[2:]:
    t=time.time();err=[];p=b.new_page(viewport={'width':320,'height':240});p.set_default_timeout(500000);p.on('pageerror',lambda e:err.append(str(e)[:200]))
    try:
      p.goto(URL+'/a26/index.html?fine45='+os.environ.get('FINE45','0'),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
      if fl!='바깥':p.evaluate('async k=>{await enterFloor(k)}',fl)
      p.wait_for_timeout(2500);r=p.evaluate(JS,[fl,PORT]);[open(f'{out}/{fl}.{k}','wb').write(box[k]) for k in 'PMI'];json.dump(r,open(f'{out}/{fl}.json','w'),ensure_ascii=False);print(fl,'세모',r['n'],'물건',len(r['mesh']),'바닥',r['lv'],'오류',err[:3],round(time.time()-t),'초',flush=True)
    except Exception as e:print(fl,'실패',str(e)[:500],err[:3],flush=True)
    p.close();box.clear()
  b.close()
