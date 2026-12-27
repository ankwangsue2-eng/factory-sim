"""층마다 사람 장면을 처음 나오는 대로 가까이 찍어 표로(깃허브용): python3 tools/scene_sheet.py <층> [벽시계 분=13] [쪽=1/2] [장면 번호만=3,7,12]
한 줄 = 장면 하나(시작부터 끝까지의 20·40·60·80 % 네 칸) + 이름표. out/장면_<층>_<쪽>.jpg, 나온 장면·안 나온 장면은 out/장면_<층>.json.
화면 고리(requestAnimationFrame)를 멈추고 1/30초씩 진짜 순서(시각 → 움직임 → 사람 자세·장면)대로 돌리며, 찍을 칸만 그림 — 느린 화면에서 발·짐이 몸을 못 따라가던 것이 안 섞임.
글 상자(방송)는 캔버스만 담아 안 나옴. 찍는 쪽은 주인공 앞쪽에서 벽에 안 가리는 쪽을 고름. 이름표의 '끊김 n%' = 장면이 거기서 끊김."""
import sys,json,time,os,io,base64
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
fl=sys.argv[1];lim=float(sys.argv[2]) if len(sys.argv)>2 else 13;part=sys.argv[3] if len(sys.argv)>3 else '1/1';only=[int(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else [];os.makedirs('out',exist_ok=True)
K,N=map(int,part.split('/'));exe=os.environ.get('CHROME_EXE');err=[];t0=time.time()
def font(z):
  for f in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/nanum/NanumGothic.ttf']:
    if os.path.exists(f):return ImageFont.truetype(f,z)
  return ImageFont.load_default()
ft=font(15)
JS=r"""([key,K,N,only])=>{
 const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0
 const e=People6.live,s=e.sim,orig=e.paint,hyp=Math.hypot;let cam=null,extra=[]
 e.paint=function(r,c,...x){cam=c;extra=x;return orig.call(this,r,c,...x)}
 finishInertia();armed=false;view=-2;dirty=true;drawB5(0)
 if(!cam)throw Error('카메라를 못 잡음')
 const G=window.SC={seen:{},T:{},cut:{},err:null},M=()=>window.Moments17?.current,floorY=readPose()[1]
 const d=(window.MOMENTS17_DATA||{})[key]||{},mounted=!!d.mount
 for(const r of d.rows||[]){const id=mounted?r.id:r.rank??r.id;if(id!=null&&!G.T[id])G.T[id]=r.title||r.name||String(id)}
 G.all=Object.entries(G.T).map(([i,t])=>({id:+i,title:t}))
 // 그리지 않고 사람 순서만 그대로 도는 가짜 그림 부품
 const rows=PEOPLE_FLOOR[key].D.items||[],tall=rows.filter(q=>q[6]>1.05)
 const fake=(px)=>new Proxy(R,{get:(o,k)=>k==='render'?()=>{}:k==='domElement'?{clientHeight:px,height:px}:k==='autoClear'?false:k==='info'?{autoReset:true,render:o.info.render,memory:o.info.memory}:typeof o[k]==='function'?o[k].bind(o):o[k],set:()=>true})
 const near=fake(1200),far=fake(300)
 function lens(x,z,h){const c=cam.clone();c.left=-h/2;c.right=h/2;c.top=h/2;c.bottom=-h/2;c.zoom=1;c.near=.1;c.far=900;c.position.set(x,floorY+300,z+1);c.up.set(0,1,0);c.lookAt(x,floorY,z);c.updateProjectionMatrix();c.updateMatrixWorld(true);return c}
 G.step=(dt,x,z,h,big)=>{Day33?.advance?.(dt);Life20.advance(dt);try{orig.call(e,big?near:far,lens(x,z,h),...extra)}catch(q){G.err=String(q.stack||q).slice(0,300)}}
 const live=()=>{const r=M()?.report?.()||{};return mounted?(r.rows||[]).map(v=>({id:v.id,actor:v.actor,peer:(v.party||[])[1]||0,start:v.start,length:5.6})):(r.now||[]).filter(v=>!v.follow).map(v=>({id:v.rank,actor:v.actor,peer:v.peer||0,start:v.start,length:v.length}))}
 // 아직 못 본 장면이 먼저 나오게: 집계표를 비우고(본 것은 크게)
 const index=id=>mounted?(d.rows||[]).findIndex(r=>r.id===id):id-1
 function favour(){const T=M()?.report?.().totals;if(!T)return;const L=G.all,from=Math.floor(L.length*(K-1)/N);L.forEach((v,j)=>{const i=index(v.id);if(i<0||i>=T.length)return;const mine=only.length?only.includes(v.id):N<2||(j>=from&&j<Math.floor(L.length*K/N));T[i]=G.seen['장면'+v.id]?60:mine?0:only.length?60:3})}
 const who=id=>{for(const a of s.active)if(a.id===id)return a;return null}
 G.find=ms=>{const T=performance.now();favour()
  while(performance.now()-T<ms){G.step(1/20,300,-14,150,false)
   for(const v of live()){const k='장면'+v.id;if(G.seen[k]||only.length&&!only.includes(v.id)||s.clock-v.start>.5)continue;const a=who(v.actor);if(!a||a.rx==null)continue;G.seen[k]=1;return {...v,k,title:G.T[v.id]||'',role:a.role,actor:a.id}}
   if(!only.length)for(const a of s.active){const q=a.play6;if(!q||a.f==null||a.rx==null||!q.name||q.p?.flags?.startsWith?.('m17 '))continue;const k=q.name+(q.p?.item?'·'+(q.p.item.name||q.p.item):'');if(G.seen[k]||s.clock-q.t0>.4)continue;G.seen[k]=1;return {id:0,k,title:'기본 동작 '+k,role:a.role,actor:a.id,peer:q.with?.id||0,start:q.t0,length:q.T||5}}}
  return null}
 // 주인공 앞쪽(±) 가운데 벽·장에 가장 안 가리는 쪽
 function side(a,b){let best=null
  for(const o of [.45,-.45,0,.9,-.9,1.4,-1.4,2,-2,2.6,-2.6,3.1]){const w=a.ra+o,si=Math.sin(w),co=Math.cos(w);let bad=Math.abs(o)*.55
   for(const p of b?[a,b]:[a])for(const y0 of [.45,.9,1.35])for(let t=.12;t<1.6;t+=.12){const x=p.rx+si*t,z=p.ry+co*t,y=y0+t*1.4;if(y>2.5)break;let hit=false
     for(const q of tall){if(q[6]<y||Math.abs(q[1]-x)>6&&Math.abs(q[2]-z)>6)continue;const c=Math.cos(q[5]),n=Math.sin(q[5]),u=(x-q[1])*c-(z-q[2])*n,v=(x-q[1])*n+(z-q[2])*c;if(Math.abs(u)<q[3]/2+.02&&Math.abs(v)<q[4]/2+.02){hit=true;break}}
     if(hit){bad+=1.1;break}}
   for(const p of b?[a,b]:[a])for(let t=.3;t<1.5;t+=.15)if(p.f&&!p.f.nav.free(p.rx+si*t,p.ry+co*t,.02)){bad+=1.3*(1.6-t);break}
   for(const p of s.active)if(p!==a&&p!==b&&p.f===a.f&&p.rx!=null){const t=(p.rx-a.rx)*si+(p.ry-a.ry)*co,l=Math.abs((p.rx-a.rx)*co-(p.ry-a.ry)*si);if(t>.2&&t<1&&l<.4)bad+=.9}
   if(!best||bad<best[0]-.01)best=[bad,w]}return best[1]}
 G.shoot=q=>{const a=who(q.actor),b=q.peer?who(q.peer):null,out=[];if(!a)return null;let ang=side(a,b),cut=null,x=a.rx,z=a.ry;const info={from:[a.rx,a.ry],walk:0}
  for(const u of [.2,.4,.6,.8]){let n=0
   while(s.clock<q.start+u*q.length&&n++<900){if(a.rx!=null&&a.f){x=a.rx;z=a.ry}G.step(1/30,x,z,13,true);if(a.goal)info.walk++
    if(cut==null&&q.id&&!live().some(v=>v.id===q.id&&v.actor===q.actor))cut=Math.round(100*(s.clock-q.start)/q.length)}
   let h=3.3,cx=x,cz=z;if(b&&b.rx!=null&&b.f===a.f){const l=hyp(b.rx-a.rx,b.ry-a.ry);info.peer=+l.toFixed(2);if(l<3){cx=(x+b.rx)/2;cz=(z+b.ry)/2;h=3.1+l*.8}}
   if(u===.2)ang=side(a,b)
   e.control.locked=[...e.control.latest];setPose([cx,floorY-0+.8-G.dy,cz,ang,.95,h]);view=-2;for(let i=0;i<(u===.2?8:2);i++)drawB5(u===.2?.12:0)
   const c=R.domElement,k=document.createElement('canvas'),w=Math.min(c.width,c.height);k.width=k.height=300;const t=k.getContext('2d');t.imageSmoothingQuality='high';t.drawImage(c,(c.width-w)/2,(c.height-w)/2,w,w,0,0,300,300);out.push(k.toDataURL('image/jpeg',.9));e.control.locked=null}
  info.to=[a.rx,a.ry];return {out,cut,info}}
 G.dy=0
 return G.all}"""
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':400,'height':400},device_scale_factor=1.5);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' or '[사람]' in m.text else None)
  p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1"+os.environ.get('Q',''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500)
  allq=p.evaluate(JS,[fl,K,N,only]);print('장면 목록',len(allq),'열림',round(time.time()-t0),flush=True)
  p.evaluate('()=>{for(let i=0;i<240;i++)SC.step(1/15,300,-14,150,false)}')
  rows=[];names=[]
  while time.time()-t0<lim*60 and (len(names)<(len(only) or len(allq)+20)):
    q=p.evaluate('()=>SC.find(9000)')
    if not q:continue
    r=p.evaluate('q=>SC.shoot(q)',q)
    if not r:continue
    ims=[Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for u in r['out']]
    M=Image.new('RGB',(1200,324),'white');[M.paste(m,(i*300,24)) for i,m in enumerate(ims)]
    tail=(f" + #{q['peer']} ({r['info'].get('peer','?')}m)" if q['peer'] else '')+(f"  ■끊김 {r['cut']}%" if r['cut'] is not None else '')
    ImageDraw.Draw(M).text((6,2),f"{fl} {len(rows)+1}. {q['title'] or q['k']} [{q['k']}] {q['role']} #{q['actor']}{tail}",fill='black',font=ft);rows.append(M);names.append([q['k'],q['title'],r['cut'],r['info']]);print(round(time.time()-t0),q['k'],q['title'],'끊김' if r['cut'] is not None else '',r['cut'] if r['cut'] is not None else '',r['info'],flush=True)
  print('도구 오류',p.evaluate('()=>SC.err||null'),flush=True)
  b.close()
tag=f"{fl}"+(f"_{K}" if N>1 else '')
for i in range(0,len(rows),6):
  R=rows[i:i+6];M=Image.new('RGB',(1200,324*len(R)));[M.paste(r,(0,324*j)) for j,r in enumerate(R)];M.save(f'out/장면_{tag}_{i//6+1}.jpg',quality=84)
json.dump({'층':fl,'나옴':names,'목록':allq,'오류':list(dict.fromkeys(err))[:20],'걸림':round(time.time()-t0)},open(f'out/장면_{tag}.json','w'),ensure_ascii=False)
print('나온 장면',len(rows),'끊긴 것',sum(n[2] is not None for n in names),'오류',list(dict.fromkeys(err))[:4],flush=True)
