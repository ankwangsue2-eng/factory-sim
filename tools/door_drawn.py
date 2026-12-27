"""화면에 '그려진' 문짝이 문 엔진을 따라 실제로 비키나(깃허브 look 용): python3 tools/door_drawn.py <층…>  → out/그림문_<층>.json + 줄마다 표
  사람 문 엔진이 '열렸다'고 아는 것과 화면의 문짝 그림이 다르면(문짝 그림을 못 떼었거나 일부만 뗀 문) 사람이 닫힌 문짝을 뚫고 지나감 — door_live/door_frames 는 엔진 값만 재서 못 잡음(12/27 15층 21번).
  재는 법: 장면의 모든 그림(세모·같은 모양 여러 벌)에서 문 구멍 안(문 폭 안쪽, 두께 ±0.14 m, 높이 0.35~1.75 m)에 든 조각이 문 폭을 얼마나 가리나(0~1)를
   ① 그대로(닫힘) ② 움직이는 문을 모두 다 열어 놓고  두 번 잼.  합격 = 닫혔을 때 있던 조각 가운데 열면 자리를 뜬 것이 문 폭의 0.6 넘게(두 짝 카드문은 한 짝만 열려 0.4) — 문틀·난간처럼 늘 있는 조각은 안 셈.
   '열어도 가림' = 문짝이 안 움직임(뚫고 감) · '닫혀도 안 가림' = 문짝 그림이 없거나 늘 열린 채(뚫는 것은 아님, 적기만) . 불합격이 있으면 끝값 1
  못 재는 것: InstancedBufferGeometry 로 그린 조각. 반쯤 열린 각도."""
import sys,os,time,json
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));out='out';os.makedirs(out,exist_ok=True);P=lambda *a:print(*a,flush=True);bad=0
SCAN=r'''([doors,G])=>{const T=THREE,V=new T.Vector3(),M=new T.Matrix4(),Hh=new Map(),res={};
 for(const q of doors){res[q.i]=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=Math.floor(q.x/3)+a+','+(Math.floor(q.z/3)+b);(Hh.get(k)||Hh.set(k,[]).get(k)).push(q)}}
 const near=(x,z)=>Hh.get(Math.floor(x/3)+','+Math.floor(z/3)),loc=(q,x,z)=>[(x-q.x)*q.u[0]+(z-q.z)*q.u[1],(x-q.x)*q.n[0]+(z-q.z)*q.n[1]]
 let cur=null;const names={};const add=(q,pts)=>{let a=9,b=-9,y0=9,y1=-9;for(const p of pts){const y=p[1]-G,[t,n]=loc(q,p[0],p[2]);if(Math.abs(n)>.14||Math.abs(t)>q.w/2+.06)return;a=Math.min(a,t);b=Math.max(b,t);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(y1<.35||y0>1.75||y1-y0<.25&&b-a<.25)return;{let cx=0,cy=0,cz=0;for(const p of pts){cx+=p[0];cy+=p[1];cz+=p[2]}const n=pts.length;res[q.i].push([+a.toFixed(3),+b.toFixed(3),(cur.name||cur.type)+'|'+Math.round(cx/n*40)+'|'+Math.round(cy/n*40)+'|'+Math.round(cz/n*40)])}const nm=(cur.name||cur.type)+(cur.isInstancedMesh?' ×':'');(names[q.i]??={})[nm]=(names[q.i][nm]||0)+1}
 let skipped=0
 // 지금 층을 그리는 장면만: 층 모형(B5.C.scene·unit 장면)의 맨 위 + 사람 장면('움직이는 문짝'이 든 것). 다른 뿌리(먼 모습·옛 층 사본)는 안 그려지므로 안 봄
 const top=o=>{while(o?.parent)o=o.parent;return o},roots=new Set([top(B5.C?.scene),top(B5.C?.unit21?.scene),top(globalThis.Unit21?.scene),top(B5.C?.['unit'+parseInt(B5.level)]?.root)].filter(Boolean));for(const s of window.S7){let f=false;s.traverse?.(o=>{if(o.name==='움직이는 문짝')f=true});if(f)roots.add(s)}
 for(const s of roots){s.updateMatrixWorld?.(true);const go=o=>{if(!o.visible)return;cur=o;if(o.isMesh&&o.geometry?.attributes?.position&&typeof o.geometry.attributes.position.getX!=='function')skipped++;else if(o.isMesh&&o.geometry?.attributes?.position){const g=o.geometry,Pp=g.attributes.position,I=g.index
    if(o.isInstancedMesh){g.computeBoundingBox();const b=g.boundingBox;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);const L=near(M.elements[12],M.elements[14]);if(!L)continue;const pts=[];for(let k=0;k<8;k++){V.set(k&1?b.max.x:b.min.x,k&2?b.max.y:b.min.y,k&4?b.max.z:b.min.z).applyMatrix4(M);pts.push([V.x,V.y,V.z])}for(const q of L)add(q,pts)}}
    else if(g.isInstancedBufferGeometry)skipped++
    else{const e=o.matrixWorld.elements,n=Math.min(I?I.count:Pp.count,g.drawRange.start+(g.drawRange.count===Infinity?1e12:g.drawRange.count)),W=k=>{V.fromBufferAttribute(Pp,k).applyMatrix4(o.matrixWorld);return [V.x,V.y,V.z]}
     for(let i=g.drawRange.start;i+2<n;i+=3){const a=I?I.getX(i):i;const x=Pp.getX(a),y=Pp.getY(a),z=Pp.getZ(a),wx=e[0]*x+e[4]*y+e[8]*z+e[12],wz=e[2]*x+e[6]*y+e[10]*z+e[14],L=near(wx,wz);if(!L)continue;const b=I?I.getX(i+1):i+1,c=I?I.getX(i+2):i+2;if(a===b||b===c)continue;const pts=[W(a),W(b),W(c)];for(const q of L)add(q,pts)}}}
   for(const c of o.children)go(c)};go(s)}
 const cov={};for(const q of doors){const lo=-q.w/2+.07,hi=q.w/2-.07,L=res[q.i].map(([a,b])=>[Math.max(lo,a),Math.min(hi,b)]).filter(v=>v[1]>v[0]).sort((a,b)=>a[0]-b[0]);let c=0,e=lo;for(const [a,b] of L){if(b<=e)continue;c+=b-Math.max(a,e);e=b}cov[q.i]=[+(c/(hi-lo)).toFixed(2),res[q.i].length]}
 return {cov,res,skipped,names,roots:[...roots].map(r=>(r.name||r.type)+' '+r.children.length)}}'''
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':600});p.set_default_timeout(400000);p.on('pageerror',lambda e:P('!! JS',str(e)[:200]))
  p.goto('http://127.0.0.1:'+os.environ.get('PT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
  p.evaluate('''()=>{window.S7=new Set();const o=THREE.Object3D.prototype.updateMatrixWorld;THREE.Object3D.prototype.updateMatrixWorld=function(...v){if(!this.parent)S7.add(this);return o.apply(this,v)}}''')
  for f in sys.argv[1:]:
    try:
      D=json.load(open(f'{H}/../lab/people/doors/{f}.json'));FJ=json.load(open(f'{H}/../lab/people/floors/{f}.json'));G=FJ.get('ground',0);name={q['i']:q for q in D}
      p.evaluate('()=>S7.clear()');p.evaluate("async f=>{await enterFloor(f)}",f)
      p.evaluate('async()=>{for(let i=0;i<900&&!(People6?.live?.on&&People6.live.sim.ways&&People6.live.sim.ways.view);i++){dirty=true;await new Promise(r=>setTimeout(r,100))}}');p.wait_for_timeout(1500)
      ways=p.evaluate('k=>{const s=People6.live.sim,W=s.ways;if(!W)return [];const V=W.view;return W.all.filter(q=>q.f===s.frames[k]&&q.kind!=="held").map(q=>({i:q.i,x:q.x,z:q.z,u:q.u,n:q.n,w:q.w,kind:q.kind,free:q.free||0,slide:q.slide||0,pair:q.pair,v:q.kind==="card"?Math.max(...q.th)/1.534:q.v,shows:V?V.shows(q):-9}))}',f)
      if not ways:P(f'[{f}] 움직이는 문 없음');continue
      # 그리는 바로 그 순간(장면이 그려지기 직전, 다른 부품들이 그림을 다 고친 뒤)에 잼: 그릴 때만 장면에 들어오는 묶음 그림(15층)·그때 숨는 원본을 화면과 똑같이 보려고(12/27: 따로 재니 15층이 거짓 합격)
      p.evaluate('''src=>{window.scan7=eval('('+src+')');const top=o=>{while(o?.parent)o=o.parent;return o},R=top(B5.C?.scene)||top(globalThis.Unit21?.scene);if(R&&!R.hook7){R.hook7=1;const prev=R.onBeforeRender;R.onBeforeRender=function(...v){prev?.apply(this,v);if(window.REQ7){const a=window.REQ7;window.REQ7=null;try{window.OUT7=scan7(a)}catch(e){window.OUT7={err:String(e)}}}}}}''',SCAN)
      def scan():
        r=p.evaluate('''async a=>{window.OUT7=null;window.REQ7=a;for(let i=0;i<600&&!window.OUT7;i++){dirty=true;await new Promise(r=>setTimeout(r,100))}return window.OUT7||{err:'60초 안에 안 그려짐'}}''',[ways,G])
        if r.get('err'):raise Exception(r['err'])
        return r
      c0=scan()
      p.evaluate('''k=>{const s=People6.live.sim,W=s.ways;window.H7=setInterval(()=>{for(const q of W.all){if(q.f!==s.frames[k]||q.kind==='held')continue;if(q.kind==='card'){const j=q.leaf>0?1:0;q.th[j]=1.534;if(q.slide)q.th=[1.534,1.534];q.goalT=1.534}else{q.v=1;q.goal=1;q.seen=1e12;q.rev7=null}}dirty=true},40)}''',f)
      fr=p.evaluate('''async n=>{let k=0;const t0=performance.now();await new Promise(done=>{const tick=()=>{k++;dirty=true;if(k>=n||performance.now()-t0>90000)done();else requestAnimationFrame(tick)};requestAnimationFrame(tick)});await new Promise(r=>setTimeout(r,300));return [k,Math.round(performance.now()-t0)]}''',int(os.environ.get('FRAMES','14')));c1=scan()
      if os.environ.get('SHOT'):p.screenshot(path=f'{out}/그림문_{f}_다연.jpg',type='jpeg',quality=80)
      p.evaluate('''k=>{clearInterval(H7);const s=People6.live.sim;for(const q of s.ways.all){q.seen=0;q.goalT=0}}''',f)
      parts=p.evaluate('''k=>{const s=People6.live.sim,V=s.ways.view,o={};for(const e of V?.list||[]){const q=e.q||e;if(!q||q.i==null)continue;o[q.i]=e.r?e.r.parts.map(p=>[p.ids?p.ids.length:'통',...p.b.map(v=>+v.toFixed(2)),p.mesh?.name||p.bank?.mesh?.name||'']).slice(0,12):e.d?['게임문',e.d.id]:['다른 방식']}return o}''',f)
      rows=[];nb=0
      for q in ways:
        a,b_=c0['cov'][str(q['i'])][0],c1['cov'][str(q['i'])][0];was=q['v']
        k1=set(v[2] for v in c1['res'][str(q['i'])]);lo,hi=-q['w']/2+.07,q['w']/2-.07;mv=0;e=lo
        for x0,x1,_ in sorted([max(lo,v[0]),min(hi,v[1]),0] for v in c0['res'][str(q['i'])] if v[2] not in k1):
          if x1>e:mv+=x1-max(x0,e);e=x1
        mv=round(mv/(hi-lo),2) # 닫혔을 때 있다가 열면 자리를 뜬 조각이 문 폭을 가리던 정도
        v='합격' if mv>=(.4 if q['kind']=='card' and q['pair']>1 else .6) or b_<.2 and a>=.5 else ('닫혀도 안 가림' if a<.5 else '열어도 가림') if was<.05 else '재는 때 이미 열려 있었음'
        if v=='열어도 가림':nb+=1
        rows.append({**{k:q[k] for k in('i','kind','free','slide','pair','w','shows')},'x':round(q['x']-260,2),'y':round(18-q['z'],2),'was':round(was,2),'closed':a,'open':b_,'moved':mv,'v':v,'name':(name.get(q['i'],{}).get('name','')+' → '+name.get(q['i'],{}).get('to',''))[:40]})
      bad+=nb;json.dump({'floor':f,'rows':rows,'skipped':c1['skipped']},open(f'{out}/그림문_{f}.json','w'),ensure_ascii=False)
      P(f'[{f}] 움직이는 문 {len(rows)} · 열어도 가림 {nb} · 닫혀도 안 가림 {sum(r["v"]=="닫혀도 안 가림" for r in rows)} · 못 잰 그림 {c1["skipped"]} · 본 장면 {c1["roots"]} · 열어 두고 그린 장 {fr}')
      for r in rows:
        if r['v']!='합격':P('   ',r['v'],r['i'],r['kind']+('(미는)' if r['free'] else '')+('(미닫)' if r['slide'] else ''),'짝',r['pair'],'폭',r['w'],'이음',r['shows'],'| 남은 그림',json.dumps(c1['names'].get(str(r['i']),{}),ensure_ascii=False)[:200],'| 뗀 조각',json.dumps(parts.get(str(r['i'])),ensure_ascii=False)[:500],'|',f'가림 닫힘 {r["closed"]} → 열림 {r["open"]} · 비킨 조각 {r["moved"]}',f'({r["x"]},{r["y"]})',r['name'])
    except Exception as e:P(f,'오류',str(e)[:300]);bad+=1
  b.close()
P('불합격' if bad else '합격');sys.exit(1 if bad else 0)
