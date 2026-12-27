"""문짝이 배경의 어느 그림 조각인지 뽑음: python3 tools/people_leaf_probe.py <나올 폴더> <층> [<층>…]
  층마다 <층>_문짝.json(문 번호마다: 그림 이름·세모/조각 수·문 기준 자리) 과 <층>_문짝_n.jpg(문 앞에서 찍은 것, 한 장에 12칸). 문 목록 = lab/people/doors/<층>.json, 크롬 = CHROME_EXE, 서버 8977"""
import sys,json,os,io,math
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../lab/people/')
JS=r'''async([doors,G])=>{
 const T=THREE,S=window.S7,V=new T.Vector3(),M=new T.Matrix4(),res={},H=new Map();B5.resize?.();dirty=true;await new Promise(r=>setTimeout(r,900))
 for(const q of doors){res[q.i]={};for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=Math.floor(q.x/3)+a+','+(Math.floor(q.z/3)+b);(H.get(k)||H.set(k,[]).get(k)).push(q)}}
 const loc=(q,x,z)=>[(x-q.x)*q.u[0]+(z-q.z)*q.u[1],(x-q.x)*q.n[0]+(z-q.z)*q.n[1]],near=(x,z)=>H.get(Math.floor(x/3)+','+Math.floor(z/3))
 const inside=(q,x,y,z)=>{y-=G;if(y<-.03||y>2.75)return false;const [t,n]=loc(q,x,z);return Math.abs(t)<q.w/2+.09&&Math.abs(n)<.16}
 const put=(q,key,pts,inst)=>{const r=res[q.i][key]??={n:0,t:[9,-9],d:[9,-9],y:[9,-9],i:[]};r.n++;if(r.i.length<8)r.i.push(inst);for(const p of pts){const [t,n]=loc(q,p[0],p[2]),y=p[1]-G;r.t=[Math.min(r.t[0],t),Math.max(r.t[1],t)];r.d=[Math.min(r.d[0],n),Math.max(r.d[1],n)];r.y=[Math.min(r.y[0],y),Math.max(r.y[1],y)]}}
 const parts={},pj=(q,key,L)=>{const id=new Map(),par=[],fd=i=>{while(par[i]!==i)i=par[i];return i},kv=p=>p.map(v=>Math.round(v*2000)).join();for(const t of L){const a=t.map(p=>{const k=kv(p);if(!id.has(k)){id.set(k,par.length);par.push(par.length)}return fd(id.get(k))});for(const b of a.slice(1)){const x=fd(a[0]),y=fd(b);if(x!==y)par[y]=x}}const G={};for(const t of L){const g=G[fd(id.get(kv(t[0])))]??={n:0,b:[9,9,9,-9,-9,-9]};g.n++;for(const p of t){const [a,b]=loc(q,p[0],p[2]);[a,b,p[1]-GR].forEach((v,j)=>{g.b[j]=Math.min(g.b[j],v);g.b[j+3]=Math.max(g.b[j+3],v)})}}((parts[q.i]??={})[key]??=[]).push(...Object.values(G).slice(0,60).map(g=>[g.n,...g.b.map(v=>+v.toFixed(3))]))}
 const GR=G,info=[]
 for(const s of S){if(!s.isScene)continue;s.updateMatrixWorld?.();const go=(o,path)=>{if(!o.visible)return;const nm=path+'/'+(o.name||o.type);if(o.isMesh&&o.geometry?.attributes?.position){const g=o.geometry,P=g.attributes.position,I=g.index,key=nm+'#'+o.id+(o.isInstancedMesh?' inst':'')+' '+(o.material?.type||'multi')+(o.material?.name?':'+o.material.name:'');let hit=0
    if(o.isInstancedMesh||g.isInstancedBufferGeometry){if(o.isInstancedMesh){g.computeBoundingBox();const b=g.boundingBox;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);const L=near(M.elements[12],M.elements[14]);if(!L)continue;const pts=[];for(let k=0;k<8;k++){V.set(k&1?b.max.x:b.min.x,k&2?b.max.y:b.min.y,k&4?b.max.z:b.min.z).applyMatrix4(M);pts.push([V.x,V.y,V.z])}for(const q of L)if(pts.every(p=>inside(q,...p))){put(q,key,pts,i);pj(q,key,[[pts[0],pts[7],pts[0]]]);hit++}}}}
    else{const n=Math.min(I?I.count:P.count,g.drawRange.start+(g.drawRange.count===Infinity?1e12:g.drawRange.count)),W=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){V.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);W[i*3]=V.x;W[i*3+1]=V.y;W[i*3+2]=V.z}
     const TT=new Map();for(let i=g.drawRange.start;i+2<n;i+=3){const a=I?I.getX(i):i,L=near(W[a*3],W[a*3+2]);if(!L)continue;const b=I?I.getX(i+1):i+1,c=I?I.getX(i+2):i+2;for(const q of L){const pts=[a,b,c].map(k=>[W[k*3],W[k*3+1],W[k*3+2]]);if(pts.every(p=>inside(q,...p))){put(q,key,pts,i);(TT.get(q)||TT.set(q,[]).get(q)).push(pts);hit++}}}for(const [q,L] of TT)pj(q,key,L)}
    if(hit)info.push([key,hit,P.count,Object.keys(g.attributes).join()])}
   for(const c of o.children)go(c,nm)};go(s,'')}
 for(const i in res)for(const k in res[i])for(const a of ['t','d','y'])res[i][k][a]=res[i][k][a].map(v=>+v.toFixed(3))
 const C=B5.C,U=C['unit'+B5.level.replace('F','')]||C['unit'+parseInt(B5.level)],h=d=>({id:d.id,x:d.x,y:d.y,h:d.h,w:d.w,kind:d.kind,role:d.role,portal:!!d.portal195,sw:!!d.swing1912})
 return {level:B5.level,scenes:[...S].filter(s=>s.isScene).map(s=>[s.name,s.children.length]),info,parts,doors:res,C:(C.doors||[]).map(h),wc:(C.autoWC193||[]).map(h),unit:U?Object.keys(U):null,keys:Object.keys(C).filter(k=>/unit|door|gate|portal/i.test(k)),glob:Object.keys(globalThis).filter(k=>/unit|floor\d|door|F1\d|gate/i.test(k)).slice(0,60)}}'''
with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_EXE'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':360,'height':360});p.set_default_timeout(400000);p.on('pageerror',lambda e:print('!! JS',str(e)[:200],flush=True))
  p.goto('http://127.0.0.1:8977/a26/index.html',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('''()=>{window.S7=new Set();const o=THREE.Object3D.prototype.updateMatrixWorld;THREE.Object3D.prototype.updateMatrixWorld=function(...v){if(!this.parent)S7.add(this);return o.apply(this,v)}
   window.look7=(x,z,a,e,h)=>{const q=readPose();q[0]=x;q[2]=z;q[3]=a;q[4]=e;q[5]=h;finishInertia();armed=false;view=-2;setPose(q);dirty=true}}''')
  EX={'9F':[dict(i=900+k,x=260+x,z=18-26.4,u=[0,1],n=[s,0],w=8,kind='gate',name='중정 다리 유리문') for k,(x,s) in enumerate([(19.6,1),(20.3,1),(59.7,-1),(60.4,-1)])]}
  for f in [a for a in sys.argv[2:] if a[0]!='-']:
    try:
      D=json.load(open(R+'doors/'+f+'.json'));D=D if isinstance(D,list) else [];G=json.load(open(R+'floors/'+f+'.json')).get('ground',0)
      p.evaluate('()=>S7.clear()');p.evaluate("async f=>{await enterFloor(f)}",f);p.wait_for_timeout(2500)
      L=[q for q in D if q['kind'] not in('ev','fire')]+EX.get(f,[]);SHOT='--찍기' in sys.argv
      r=p.evaluate(JS,[L,G]);json.dump(r,open(f'{out}/{f}_문짝.json','w'),ensure_ascii=False);print(f,'ground',G,'문',len(L),'그림',len(r['info']),r['level'],r['keys'],r['unit'],flush=True)
      for k in range(0,len(L) if SHOT else 0,12):
        S=Image.new('RGB',(1440,1080))
        for j,q in enumerate(L[k:k+12]):
          p.evaluate('a=>look7(...a)',[q['x'],q['z'],math.atan2(q['n'][0],q['n'][1])+.5,1.0,5]);p.wait_for_timeout(500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(350)
          m=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB');ImageDraw.Draw(m).text((6,6),f"{q['i']} {q['kind']} {q['w']}",fill=(220,0,0));S.paste(m,(j%4*360,j//4*360))
        S.save(f'{out}/{f}_문짝_{k//12}.jpg',quality=85)
    except Exception as e:print('!!',f,str(e)[:400],flush=True)
  b.close()
