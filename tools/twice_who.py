"""1층 물건이 두 벌 그려지나(장부 21): python3 tools/twice_who.py <보기…: 밖 1F 2F 3F>
 실제로 그린 메시만 모아(renderBufferDirect) 세모를 25 cm 바둑판·높이로 펴고, 정문 유리 뒤 안 모형('실내 1F')과 다른 묶음이 같은 칸·같은 높이(±12 cm)에 있으면 두 벌(1층 바닥 위 0.35~3 m, 벽·물건).
 '보임' = 그 칸 위(3.3 m~그 층 바닥)를 덮는 불투명한 판이 없음. 장부에 적힌 물건 자리 열 곳은 따로 이름까지 적음."""
import sys,os,json
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROME_EXE');P={'변기1':(50.98,57.56),'변기2':(54.52,57.54),'변기3':(59.66,57.47),'안내대1':(39.21,2.8),'안내대2':(40.79,2.8),'칸막이':(59.09,12.82),'소화전함':(23.48,8.12),'전시대1':(37.42,58.2),'전시대2':(42.58,58.2),'전시대3':(40,58.2)}
JS=r'''([key,P,floorY])=>{const T=THREE,ms=new Map,own=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,r){if(o.isMesh&&m.colorWrite!==false&&(m.opacity??1)>.3&&g.attributes.position?.getX&&!o.isSkinnedMesh&&!g.isInstancedBufferGeometry)ms.set(o,g.index?[...[g.drawRange.start,g.drawRange.count]]:[g.drawRange.start,g.drawRange.count]);return own.call(this,c,s,g,m,o,r)};
 if(key==='밖'){for(let i=0;i<2;i++){dirty=true;draw(0)}}else{B5.pose(readPose());B5.resize();dirty=true;B5.render(b5Time)}R.renderBufferDirect=own;
 const S=.25,X0=0,Y0=-14,W=320,H=380,cell=new Map,top=new Uint8Array(W*H),names=[],V=new T.Vector3,M=new T.Matrix4,I=new T.Matrix4,ceil=key==='밖'?0:floorY+.3;let tri=0;
 const put=(x,y,z,k)=>{const i=Math.floor((x-260-X0)/S),j=Math.floor((18-z-Y0)/S);if(i<0||j<0||i>=W||j>=H)return;if(y>3.3){if(y<ceil)top[j*W+i]=1;return}if(y<.35||y>3)return;const c=j*W+i;let a=cell.get(c);if(!a)cell.set(c,a=new Map);const h=Math.round(y/.12);let b=a.get(h);if(!b)a.set(h,b=new Set);b.add(k)};
 for(const [o,[st,ct]] of ms){const g=o.geometry,A=g.attributes.position,ix=g.index,n=Math.min(ix?ix.count:A.count,st+ct);if(A.count<9)continue;let nm=o.name;if(!nm)nm='('+(o.parent?.name||'이름 없음')+')';const k=names.push(nm)-1;o.updateWorldMatrix(true,false);const N=o.isInstancedMesh?Math.min(o.count,4000):1;
  if(N*n>6e7)continue;
  for(let q=0;q<N;q++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(q,I);M.multiply(I)}const e=M.elements,p=[0,0,0,0,0,0,0,0,0];
   for(let t=st;t+2<n;t+=3){let lo=1e9,hi=-1e9;for(let c=0;c<3;c++){const v=ix?ix.getX(t+c):t+c,x=A.getX(v),y=A.getY(v),z=A.getZ(v);p[c*3]=e[0]*x+e[4]*y+e[8]*z+e[12];const Y=p[c*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];p[c*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];if(Y<lo)lo=Y;if(Y>hi)hi=Y}
    if(hi<.35||lo>3&&!(lo<ceil)||!(p[0]>255&&p[0]<345))continue;tri++;const L=Math.max(Math.hypot(p[0]-p[3],p[1]-p[4],p[2]-p[5]),Math.hypot(p[0]-p[6],p[1]-p[7],p[2]-p[8]),Math.hypot(p[3]-p[6],p[4]-p[7],p[5]-p[8]));if(!(L<200))continue;const m=Math.min(400,Math.ceil(L/.12));
    for(let a=0;a<=m;a++)for(let b=0;b<=m-a;b++){const c=m-a-b;put((p[0]*a+p[3]*b+p[6]*c)/m,(p[1]*a+p[4]*b+p[7]*c)/m,(p[2]*a+p[5]*b+p[8]*c)/m,k)}}}}
 const isIn=k=>/^실내 1F/.test(names[k]),R0={},near=(a,h)=>{const r=new Set;for(const d of [-1,0,1])for(const k of a.get(h+d)||[])r.add(k);return r};let inside=0,two=0,see=0,v21=0;const at=[],pair={},at21=[];
 for(const [c,a] of cell){let I1=false,D=null;for(const [h,s] of a){if(![...s].some(isIn))continue;I1=true;const o=[...near(a,h)].filter(k=>!/^실내/.test(names[k]));if(o.length){D=o;break}}if(I1)inside++;if(D){two++;if(!top[c]){see++;for(const k of D)pair[names[k]]=(pair[names[k]]||0)+1;at.push([+((c%W+.5)*S).toFixed(1),+(Math.floor(c/W)*S+Y0).toFixed(1)])}}}
 for(const [c,a] of cell){if(top[c])continue;for(const [h,s] of a){if([...s].some(k=>/^v2.1/.test(names[k]))&&[...near(a,h)].some(k=>/^(R11 solid|B13 · 5)/.test(names[k]))){v21++;at21.push([+((c%W+.5)*S).toFixed(1),+(Math.floor(c/W)*S+Y0).toFixed(1)]);break}}}
 const thing={};for(const [n,[x,y]] of Object.entries(P)){const s={};for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const a=cell.get((Math.floor((y-Y0)/S)+j)*W+Math.floor(x/S)+i);if(a)for(const [h,q] of a)for(const k of q)s[names[k]]=(s[names[k]]||0)+1}thing[n]=s}
 const m2=v=>+(v*S*S).toFixed(1);return {그린메시:ms.size,세모:tri,안모형:names.filter(n=>/^실내 1F/.test(n)),안모형넓이:m2(inside),두벌:m2(two),두벌_보임:m2(see),'1층묶음과 겉벌 겹침_보임':m2(v21),'그 자리':at21.filter((_,i)=>i%Math.ceil(at21.length/30||1)===0),누구와:pair,자리:at.filter((_,i)=>i%Math.ceil(at.length/40||1)===0),물건:thing}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[1:]:
    p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True);p.set_default_timeout(900000)
    p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
    if f!='밖':p.evaluate('k=>enterFloor(k).then(()=>0)',f)
    p.wait_for_timeout(5000);y=p.evaluate('()=>readPose()[1]')
    for n,q in ([('정문앞',[300,1,39,.0,.4,40]),('위',[300,1,-8,0,1.0,140])] if f=='밖' else [('전체',None),('가까이',[300,y,0,0,1.0,46])]):
      if q:p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',q);p.wait_for_timeout(7000)
      r=p.evaluate(JS,[f,P,y]);T=r.pop('물건');print('==',f,n,json.dumps(r,ensure_ascii=False))
      for k,v in T.items():print('   ',k,json.dumps(v,ensure_ascii=False)[:300])
      sys.stdout.flush()
    p.close()
  b.close()
