#!/usr/bin/env python3
"""중정(4층 마당·4~7층 테라스 카페·8층 하늘 마당)에서 화분·난간·턱·탁자·의자 위에 '서 있는' 사람 수를 셈. 직원용 컴퓨터(tools/look.sh).
  python3 tools/terrace_stand_look.py <층…>        끝값 = 선 사람이 있으면 1
  ① 그 층을 열어 중정 안(COURT26 선 안쪽)에 그려지는 것 가운데 윗면이 바닥에서 0.2~1.05 m 인 세모(화분 윗면·턱·난간 밑 띠·탁자·의자 좌판)를 모음
  ② 가운데 마당 사람(Garden6.create(층) — 화면과 같은 시간표)을 1시간, 2초마다 놓아 보고, 앉지 않은 사람의 발 자리가 그 윗면 안이면 셈
  ③ 층 사람(People6)은 지금 화면의 사람을 60초 동안 0.5초마다 같은 식으로 셈
  나옴: 층별 [가운데 마당 사람 건수, 층 사람 건수] 와 가장 많은 자리 8곳(누가·무슨 동작·무엇을 들고·어디)"""
import sys,os,json
from playwright.sync_api import sync_playwright
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
JS=r'''async key=>{const T=THREE,q=window.B5,f=parseInt(key),lv=JYP_DATA.levels[f-1],wait=t=>new Promise(r=>setTimeout(r,t))
 for(const n of ['intersectsSphere','intersectsBox','intersectsObject','intersectsSprite','containsPoint'])T.Frustum.prototype[n]=()=>true
 const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true},inner=(x,y)=>COURT26.inner(x,y)
 const tris=[],A=new T.Matrix4(),B=new T.Matrix4(),v=new T.Vector3(),w=new Float32Array(9),have=new Set
 const take=R0=>R0.traverse(o=>{if(!o.isMesh||!vis(o)||o.isSkinnedMesh)return;const g=o.geometry,a=g.attributes.position;if(!a||g.isInstancedBufferGeometry)return
  const nm=o.name||'';if(!/테라스 카페|노을 언덕|쉼터|파라솔|곡선 입구|고정 가구|테라조 선반|안전유리|화단|올리브|티크|라운지|R11 solid/.test(nm))return
  o.updateMatrixWorld();const ix=g.index,L=ix?ix.count:a.count,s=Math.max(0,g.drawRange.start),e=Math.min(L,s+g.drawRange.count),K=o.isInstancedMesh?o.count:1
  for(let k=0;k<K;k++){A.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,B);A.multiply(B)}
   for(let t=s;t+2<e;t+=3){for(let d=0;d<3;d++){v.fromBufferAttribute(a,ix?ix.getX(t+d):t+d).applyMatrix4(A);w[d*3]=v.x-260;w[d*3+1]=18-v.z;w[d*3+2]=v.y}
    const zl=Math.min(w[2],w[5],w[8]),zh=Math.max(w[2],w[5],w[8]);if(zh-zl>.04||zh<16.9||zh>36.5)continue
    const ar=Math.abs((w[3]-w[0])*(w[7]-w[1])-(w[4]-w[1])*(w[6]-w[0]));if(ar<1e-4)continue
    const cx=(w[0]+w[3]+w[6])/3,cy=(w[1]+w[4]+w[7])/3;if(!inner(cx,cy))continue
    const hh=Math.round(w[0]*500)+','+Math.round(w[1]*500)+','+Math.round(w[3]*500)+','+Math.round(w[4]*500)+','+Math.round(zh*100);if(have.has(hh))continue;have.add(hh)
    tris.push([w[0],w[1],w[3],w[4],w[6],w[7],zh,nm.slice(0,24)])}}})
 const got=new Set([q.C.scene]),own=R.render;R.render=function(s,c){if(s?.isScene)got.add(s);return own.call(this,s,c)}
 for(const y of [20,45]){q.pose([300,lv+1,18-y,0,1.2,40]);for(let i=0;i<2;i++){q.render(9.91,true);await wait(300)}}
 delete R.render;if(R.render!==own)R.render=own;for(const s of got){s.updateMatrixWorld(true);take(s)}
 const G=.5,cell=new Map();tris.forEach((t,i)=>{const x0=Math.floor(Math.min(t[0],t[2],t[4])/G),x1=Math.floor(Math.max(t[0],t[2],t[4])/G),y0=Math.floor(Math.min(t[1],t[3],t[5])/G),y1=Math.floor(Math.max(t[1],t[3],t[5])/G);for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){const k=a*4096+b;let l=cell.get(k);if(!l)cell.set(k,l=[]);l.push(i)}})
 const on=(x,y,h)=>{for(const i of cell.get(Math.floor(x/G)*4096+Math.floor(y/G))||[]){const t=tris[i];if(t[6]<h+.2||t[6]>h+1.05)continue;const d=(t[2]-t[0])*(t[5]-t[1])-(t[3]-t[1])*(t[4]-t[0]),u=((x-t[0])*(t[5]-t[1])-(y-t[1])*(t[4]-t[0]))/d,s=((t[2]-t[0])*(y-t[1])-(t[3]-t[1])*(x-t[0]))/d;if(u>=0&&s>=0&&u+s<=1)return [t[7],+(t[6]-h).toFixed(2)]}return null}
 const spots={},note=(who,x,y,hit)=>{const k=who+' @'+x.toFixed(1)+','+y.toFixed(1)+' '+hit[0]+' +'+hit[1];spots[k]=(spots[k]||0)+1}
 let yard=0,floorP=0,yardN=0,floorN=0
 if(window.Garden6&&f>=4&&f<=8){let e=null;try{e=Garden6.create(f)}catch(x){}
  if(e)for(let t=0;t<3600;t+=2)for(const o of e.at(t)){yardN++;if(o.sit>.3||/^(sit|ride)$/.test(o.k)||!inner(o.x,o.y))continue;const hit=on(o.x,o.y,o.h);if(hit){yard++;note('마당 '+o.id+' '+o.k+(o.item?'('+o.item+')':''),o.x,o.y,hit)}}}
 const Lf=window.Life20,P=window.People6?.live
 if(P?.sim?.roster&&Lf?.advance)for(let i=0;i<120;i++){for(let j=0;j<5;j++)Lf.advance(.1);for(const a of P.sim.roster){const x=a.rx-260,y=18-a.ry;if(!(x>20&&x<60&&y>4&&y<62)||!inner(x,y))continue;floorN++;if((a.sit4||a.draw?.sit||0)>.3)continue;const hit=on(x,y,lv);if(hit){floorP++;note('층 '+a.id+' '+(a.role||'')+' '+(a.state||'')+' '+(a.carry6||[]).map(q=>q.kind).join('+'),x,y,hit)}}}
 return {key,tris:tris.length,yard,yardN,floorP,floorN,spots:Object.entries(spots).sort((a,b)=>b[1]-a[1]).slice(0,10)}}'''
bad=0
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  for f in sys.argv[1:]:
    p=b.new_page(viewport={'width':390,'height':600},user_agent=UA);p.set_default_timeout(600000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:200]))
    try:
      p.goto('http://127.0.0.1:'+os.environ.get('PORT','8977')+'/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
      p.evaluate('k=>enterFloor(k).then(()=>0)',f);p.wait_for_timeout(6000);r=p.evaluate(JS,f);bad+=r['yard']+r['floorP']
      print(f,'윗면 세모',r['tris'],'· 가운데 마당 사람이 물건 위에 섬',r['yard'],'/',r['yardN'],'· 층 사람',r['floorP'],'/',r['floorN'],'오류',er[:2],flush=True)
      for k,n in r['spots']:print('    ',n,k,flush=True)
    except Exception as e:print(f,'실패',str(e)[:400],er[:2],flush=True);bad+=1
    p.close()
  b.close()
print('물건 위에 선 사람',bad,'건');sys.exit(1 if bad else 0)
