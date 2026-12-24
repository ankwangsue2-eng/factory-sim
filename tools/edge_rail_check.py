#!/usr/bin/env python3
"""난간 빠진 바닥 끝 검사(광수 12/25 "2층 영화관에 유리난간이 없고"). 층마다 셈:
  사람이 걸어 닿는 바닥에서 0.6 m 넘게 떨어지는 끝인데, 둘레 0.3 m 안에 0.35~1.0 m 높이의 벽·난간·문이 하나도 없는 곳.
  python3 tools/edge_rail_check.py [--job] [--read 기록.txt] [--root lab/gpt/a26] [--json 결과.json] [--min 0.4] [층 ...]
층 = 2F … 17F(1층은 땅 위라 뺌, 지하로 뚫린 에스컬레이터 구멍은 사진으로 봄). 게임을 띄워 묶기 직전의 모형 조각을 그대로 읽어 10 cm 칸으로 바꾼 뒤, 층 바닥에서 한 단(0.22 m)씩 걸어 닿는 곳만 봄.
--job : 브라우저를 직접 안 띄우고 shot 도구에 넣을 json만 찍음. --read : 그 기록(q_log.txt)을 읽어 표로.
남는 곳 0 = 0, 1 = 있음."""
import sys,os,json,argparse,functools,http.server,threading
HERE=os.path.dirname(os.path.abspath(__file__))
HOOK=r'''()=>{window.__EDGE={};window.__dump26=C=>{try{
 const fl=C.floor12,h=window.sectionFloors12[fl-1].h,T=C.THREE,cs=.1,N=960,X0=-8,Y0=-14,Z0=h-2.5,BIN=.15
 // X = 도면 동쪽(260+x), Y = 도면 북쪽(18-y). 칸마다 윗면 높이 목록과 높이 0.15 m마다 무엇이 있는지
 const tops=new Map(),M1=new Uint32Array(N*N),M2=new Uint32Array(N*N),M3=new Uint32Array(N*N)
 const want=fl<4?['slice','main','entry',fl===1?'low':'high','sign199']:['slice','roof','court13']
 const roots=[];for(const o of C.scene.children){const nm=Object.entries(C.groups).find(([k,g])=>g===o);if(nm&&!want.includes(nm[0]))continue;roots.push(o)}
 if(C['unit'+fl]?.root&&!roots.includes(C['unit'+fl].root))roots.push(C['unit'+fl].root)
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),IM=new T.Matrix4(),W=new T.Matrix4()
 let tris=0
 const mark=(i,z)=>{const k=Math.floor((z-Z0)/BIN);if(k<0||k>=96)return;if(k<32)M1[i]|=1<<k;else if(k<64)M2[i]|=1<<(k-32);else M3[i]|=1<<(k-64)}
 const put=(m,mat,seen)=>{const g=m.geometry,P=g?.attributes?.position;if(!P)return;const ix=g.index?.array,n=ix?ix.length:P.count
  const ma=[].concat(m.material)[0];if(ma&&(ma.visible===false||ma.colorWrite===false||ma.blending===T.MultiplyBlending||(ma.depthWrite===false&&ma.transparent&&(ma.opacity<.02||ma.map||ma.alphaMap))))return
  for(let i=0;i<n;i+=3){
   a.fromBufferAttribute(P,ix?ix[i]:i).applyMatrix4(mat);b.fromBufferAttribute(P,ix?ix[i+1]:i+1).applyMatrix4(mat);c.fromBufferAttribute(P,ix?ix[i+2]:i+2).applyMatrix4(mat)
   const ax=a.x-X0,ay=-a.z-Y0,bx=b.x-X0,by=-b.z-Y0,cx=c.x-X0,cy=-c.z-Y0,lo=Math.min(a.y,b.y,c.y),hi=Math.max(a.y,b.y,c.y)
   if(hi<Z0||lo>Z0+96*BIN)continue
   tris++
   const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay),wide=Math.max(Math.hypot(bx-ax,by-ay),Math.hypot(cx-ax,cy-ay),Math.hypot(cx-bx,cy-by)),flat=Math.abs(area)>1e-5&&(hi-lo<.03||hi-lo<.13*wide&&Math.abs(area)>.05*wide)/* 1/8보다 눕은 경사로도 바닥 */
   const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx)/cs)),x1=Math.min(N-1,Math.floor(Math.max(ax,bx,cx)/cs)),y0=Math.max(0,Math.floor(Math.min(ay,by,cy)/cs)),y1=Math.min(N-1,Math.floor(Math.max(ay,by,cy)/cs))
   if(flat){ // 윗면: 칸 가운데가 세모 안인 칸
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=(x+.5)*cs,py=(y+.5)*cs
     const u=((bx-ax)*(py-ay)-(px-ax)*(by-ay))/area,v=((px-ax)*(cy-ay)-(cx-ax)*(py-ay))/area
     if(u<-.001||v<-.001||u+v>1.001)continue
     const k=y*N+x;let L=tops.get(k);if(!L)tops.set(k,L=[]);const z=hi-lo<.03?hi:a.y+v*(b.y-a.y)+u*(c.y-a.y);if(!L.some(q=>Math.abs(q-z)<.02))L.push(z)}
    if((x1-x0)*(y1-y0)>16)continue
   }
   const e1=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),e2=Math.hypot(c.x-a.x,c.y-a.y,c.z-a.z),n1=Math.max(1,Math.ceil(e1/.07)),n2=Math.max(1,Math.ceil(e2/.07))
   if(n1*n2>4e6)continue
   for(let p=0;p<=n1;p++)for(let q=0;q<=n2;q++){const s=p/n1,t=q/n2;if(s+t>1.0001)continue
    const x=Math.floor((ax+(bx-ax)*s+(cx-ax)*t)/cs),y=Math.floor((ay+(by-ay)*s+(cy-ay)*t)/cs);if(x<0||y<0||x>=N||y>=N)continue
    mark(y*N+x,a.y+(b.y-a.y)*s+(c.y-a.y)*t)}
  }}
 C.scene.updateMatrixWorld(true)
 // C.scene가 (260,0,18)로 옮겨져 있으면 도면 좌표로 되돌림
 const off=new T.Matrix4().copy(C.scene.matrixWorld).invert()
 const go2=o=>{if(o.isMesh){o.updateWorldMatrix(true,false);if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,IM);W.multiplyMatrices(off,o.matrixWorld).multiply(IM);put(o,W)}else{W.multiplyMatrices(off,o.matrixWorld);put(o,W)}}for(const q of o.children)go2(q)}
 roots.forEach(go2)
 const bit=(i,z0,z1)=>{let r=false;for(let k=Math.floor((z0-Z0)/BIN);k<=Math.floor((z1-Z0)/BIN);k++){if(k<0||k>95)continue;if(k<32?M1[i]>>>k&1:k<64?M2[i]>>>(k-32)&1:M3[i]>>>(k-64)&1)r=true}return r}
 // 걸어 닿는 곳: 층 바닥 높이에서 시작해 0.22 m 넘지 않는 턱으로 번짐. 0.35~1.0 m 높이에 무엇이 있는 칸은 못 지나감
 const seen=new Map(),st=[];const key=(k,z)=>k*4096+Math.round((z-Z0)*100)
 const base=fl<4&&fl>1?[h,7]:[h]
 for(const [k,L] of tops)for(const z of L)if(base.some(q=>Math.abs(z-q)<.03)&&!bit(k,z+.4,z+1.6)){}
 // 시작점: 층 바닥 높이의 가장 큰 덩어리들(5 m² 넘는 것)
 const lev=(k,z)=>{const L=tops.get(k);if(!L)return null;let r=null;for(const q of L)if(q>h-1.7&&q<h+1.7&&Math.abs(q-z)<=.22&&(r===null||q>r))r=q;return r} // 이 층에 속한 높이만(계단을 타고 천장·위층까지 번지지 않게)
 const flood=(k,z)=>{const out=[],s=[[k,z]];seen.set(key(k,z),1);while(s.length){const [i,q]=s.pop();out.push([i,q]);const x=i%N,y=(i/N)|0
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,Y=y+v;if(X<0||Y<0||X>=N||Y>=N)continue;const j=Y*N+X,t=lev(j,q);if(t===null||seen.has(key(j,t))||bit(j,t+.4,t+1.4))continue;seen.set(key(j,t),1);s.push([j,t])}}return out}
 const cells=[];for(const [k,L] of tops)for(const z of L){const px=X0+(k%N)*cs,py=Y0+((k/N)|0)*cs;if(!(Math.abs(z-h)<.06||base[1]===7&&Math.abs(z-7)<.06&&px>22&&px<61&&py>4&&py<62)/* +7 m는 영화관 안만(매장 1 m 진열대 윗면은 바닥이 아님) */||seen.has(key(k,z))||bit(k,z+.4,z+1.4)||lev(k,z)!==z)continue;const o=flood(k,z);if(o.length>300)for(const q of o)cells.push(q)}
 // 같은 높이로 이어진 넓이 4 m²가 안 되는 것(진열 단·계단 한 단)은 뺌. 옆 층계참은 계단 난간 검사가 따로 봄
 const same=new Map(),CS=new Map(cells.map(([i,z])=>[key(i,z),[i,z]]))
 for(const [k0,c] of CS){if(same.has(k0))continue;const q=[c],L=[k0];same.set(k0,0);while(q.length){const [i,z]=q.pop();for(const d of [1,-1,N,-N])for(const dz of [0,.01,-.01,.02,-.02]){const k=key(i+d,z+dz);if(CS.has(k)&&!same.has(k)){same.set(k,0);L.push(k);q.push(CS.get(k))}}}for(const k of L)same.set(k,L.length*cs*cs)}
 const skip4=[[26,4.4,54,10.6]] // 4층 마당 무대(0.6 m)와 스크린 받침·화단: 앞이 트여야 하는 무대라 난간 없음
 const bad=new Map()
 for(const [i,z] of cells){if(same.get(key(i,z))<4)continue;const x=i%N,y=(i/N)|0;if(fl===4&&skip4.some(r=>X0+x*cs>r[0]&&X0+x*cs<r[2]&&Y0+y*cs>r[1]&&Y0+y*cs<r[3]))continue
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){let open=true,low=null
   for(let d=1;d<=4&&open;d++){const X=x+u*d,Y=y+v*d;if(X<0||Y<0||X>=N||Y>=N)break;const L=tops.get(Y*N+X);if(L)for(const q of L){if(Math.abs(q-z)<=.6||q>z&&q<z+2){open=false;break}if(q<z&&(low===null||q>low))low=q}}
   if(!open)continue
   let rail=false;for(let d=-2;d<=4&&!rail;d++)for(let s=-2;s<=2&&!rail;s++){const X=x+u*d+v*s,Y=y+v*d+u*s;if(X<0||Y<0||X>=N||Y>=N)continue;if(bit(Y*N+X,z+.35,z+1))rail=true}
   if(!rail)bad.set(i+':'+Math.round(z*100),[X0+(x+.5)*cs,Y0+(y+.5)*cs,z,low,u,v])}}
 // 이어진 칸끼리 묶음
 const A=[...bad.values()],used=new Uint8Array(A.length),out=[]
 for(let i=0;i<A.length;i++){if(used[i])continue;used[i]=1;const s=[i],g=[];while(s.length){const j=s.pop();g.push(A[j]);for(let k=0;k<A.length;k++)if(!used[k]&&Math.abs(A[k][0]-A[j][0])<.25&&Math.abs(A[k][1]-A[j][1])<.25&&Math.abs(A[k][2]-A[j][2])<.3){used[k]=1;s.push(k)}}
  const f=n=>[Math.min(...g.map(q=>q[n])),Math.max(...g.map(q=>q[n]))],[p,P]=f(0),[q,Q]=f(1),lows=g.map(v=>v[3]).filter(v=>v!==null)
  const v=n=>+n.toFixed(2);out.push({x:[v(p),v(P)],y:[v(q),v(Q)],z:v(g[0][2]),len:v(Math.hypot(P-p,Q-q)+cs),drop:lows.length?v(g[0][2]-Math.max(...lows)):null,n:g.length,at:g.filter((_,i)=>i%Math.max(1,Math.floor(g.length/12))===0).map(q=>[q[0],q[1],q[2],q[4],q[5]])})}
 window.__EDGE[fl]={tris,walk:+(cells.length*cs*cs).toFixed(0),bad:out.sort((a,b)=>b.len-a.len)}
}catch(e){window.__EDGE[C.floor12]={error:String(e.stack||e)}}};return 1}'''
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('floors',nargs='*');a.add_argument('--root',default=os.path.join(HERE,'..','lab/gpt/a26'))
    a.add_argument('--job',action='store_true');a.add_argument('--read');a.add_argument('--json');a.add_argument('--min',type=float,default=.4);a=a.parse_args()
    F=a.floors or [f'{i}F' for i in range(2,18)]
    # 묶기 전 자료에 없는 유리(따로 불러오는 층 유리벽 등): 다 그린 화면에서 바닥 끝 바깥 1.2 m 안, 높이 0.45~1.05 m에 걸치는 세모가 있으면 뺌
    get='''()=>{const r=window.__EDGE[parseInt(B5.level)];if(!r||!r.bad)return r||null
     const Q=[];for(const b of r.bad){b.by={};b.n0=b.at.length;for(const [x,y,z,u,v]of b.at){const X=260+x,Z=18-y;Q.push({b,hit:0,z,px:X+u*.6,pz:Z-v*.6,z0:z+.45,z1:z+1.05,x0:Math.min(X,X+u*1.2)-.2,x1:Math.max(X,X+u*1.2)+.2,y0:Math.min(Z,Z-v*1.2)-.2,y1:Math.max(Z,Z-v*1.2)+.2})}delete b.at}
     if(Q.length){B5.world.updateMatrixWorld(true);B5.world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const P=o.geometry?.attributes?.position;if(!P||!P.array)return;for(let p=o;p;p=p.parent)if(!p.visible)return
      const e=o.matrixWorld.elements,ix=o.geometry.index?.array,n=ix?ix.length:P.count,a=[0,0,0,0,0,0,0,0,0]
      for(let i=0;i+2<n;i+=3){let lx=1e9,hx=-1e9,ly=1e9,hy=-1e9,lz=1e9,hz=-1e9
       for(let k=0;k<3;k++){const j=ix?ix[i+k]:i+k,x=P.getX(j),y=P.getY(j),z=P.getZ(j),X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];if(X<lx)lx=X;if(X>hx)hx=X;if(Y<ly)ly=Y;if(Y>hy)hy=Y;if(Z<lz)lz=Z;if(Z>hz)hz=Z}
       if(hy-ly<.05){for(const q of Q)if(!q.hit&&Math.abs(hy-q.z)<.3&&lx<=q.px&&hx>=q.px&&lz<=q.pz&&hz>=q.pz){ // 바깥으로 이어진 바닥(다리·옥상 데크)
         const t=[0,1,2].map(k=>{const j=ix?ix[i+k]:i+k,x=P.getX(j),y=P.getY(j),z=P.getZ(j);return [e[0]*x+e[4]*y+e[8]*z+e[12],e[2]*x+e[6]*y+e[10]*z+e[14]]}),c=(m,n)=>(t[n][0]-t[m][0])*(q.pz-t[m][1])-(t[n][1]-t[m][1])*(q.px-t[m][0]),w=[c(0,1),c(1,2),c(2,0)]
         if(w.every(v=>v>=-1e-6)||w.every(v=>v<=1e-6)){q.hit=1;q.b.by['이어진 바닥']=(q.b.by['이어진 바닥']||0)+1}}continue}
       for(const q of Q)if(!q.hit&&lx<=q.x1&&hx>=q.x0&&lz<=q.y1&&hz>=q.y0&&ly<=q.z1&&hy>=q.z0){q.hit=1;const k=o.name||o.material?.name||o.parent?.name||o.type;q.b.by[k]=(q.b.by[k]||0)+1}}})}
     r.behind=0;r.bad=r.bad.filter(b=>{const n=Object.values(b.by).reduce((p,c)=>p+c,0);b.hit=n+'/'+b.n0;if(n===b.n0){r.behind++;(r.seen||=[]).push(b.by);return false}return true});return r}'''
    if a.job:
        print(json.dumps([{'name':'hook','noshot':True,'wait':100,'js':HOOK}]+[{'name':'edge_'+f,'floor':f,'noshot':True,'wait':100,'js':get} for f in F]));sys.exit()
    res={}
    if a.read:
        for l in open(a.read,encoding='utf8'):
            if l.startswith('edge_') and ' js→ ' in l:res[l[5:l.index(' ')]]=json.loads(l[l.index('→')+1:])
    else:
        from playwright.sync_api import sync_playwright
        class H(http.server.SimpleHTTPRequestHandler):
            def log_message(s,*a):pass
        srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=a.root));threading.Thread(target=srv.serve_forever,daemon=True).start()
        with sync_playwright() as w:
            b=w.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
            p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);p.set_default_timeout(280000)
            p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.evaluate(HOOK)
            for f in F:p.evaluate('async k=>{await enterFloor(k)}',f);res[f]=p.evaluate(get)
            b.close()
    total=0
    for f,r in res.items():
        if not r or 'error' in r:print(f,'못 읽음',(r or {}).get('error','')[:400]);total+=1;continue
        q=[o for o in r['bad'] if o['len']>=a.min];total+=len(q)
        print(f"{f:>4} 걸을 수 있는 바닥 {r['walk']} m²  난간 없는 끝 {len(q)}곳"+(f" (따로 불러온 벽·유리로 확인 {r['behind']}곳)" if r.get('behind') else ''))
        for o in q:print(f"      x {o['x']} y {o['y']} 높이 {o['z']} 길이 {o['len']} m, 아래로 {o['drop'] if o['drop'] is not None else '바닥 없음'}  (막는 것 찾음 {o.get('hit','-')} {o.get('by','')})")
    if a.json:json.dump(res,open(a.json,'w'),ensure_ascii=False)
    sys.exit(1 if total else 0)
