"""층마다 사람 장면을 처음 나오는 대로 가까이 찍어 표로(깃허브용): python3 tools/scene_sheet.py <층> [벽시계 분=13] [쪽=1/2]
한 줄 = 장면 하나(0.7초 간격 4장) + 이름표. out/장면_<층>_<쪽>.jpg, 나온 장면·안 나온 장면은 out/장면_<층>.json. 쪽 1/2·2/2 로 나누면 안 본 장면을 다른 차례부터 찾음"""
import sys,json,time,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
fl=sys.argv[1];lim=float(sys.argv[2]) if len(sys.argv)>2 else 13;part=sys.argv[3] if len(sys.argv)>3 else '1/1';os.makedirs('out',exist_ok=True)
K,N=map(int,part.split('/'));exe=os.environ.get('CHROME_EXE');err=[];t0=time.time()
def font(z):
  for f in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/nanum/NanumGothic.ttf']:
    if os.path.exists(f):return ImageFont.truetype(f,z)
  return ImageFont.load_default()
ft=font(15)
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':300,'height':420},device_scale_factor=1.5);p.set_default_timeout(400000)
  p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' or '[사람]' in m.text else None)
  p.goto(f"http://127.0.0.1:{os.environ.get('PT','8977')}/a26/index.html?people=1",wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)')
  p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500)
  y=p.evaluate('()=>readPose()[1]')
  p.evaluate('''([k,n])=>{const L=Life20,go=L.advance.bind(L);L.advance=()=>{};window.G6={go(s){const e=People6.live,buf=new Float32Array(400);for(let i=0,m=Math.round(s*30);i<m;i++){go(1/30);for(const a of e.control.latest)try{e.batch.solve(a,e.sim.clock,buf,0,null)}catch(x){}}},fast(s){for(let i=0;i<s*10;i++)go(.1)}}
   window.SC={all:[],seen:{},key(a){const q=a.play6;return q.name+(q.p?.item?'·'+(q.p.item.name||q.p.item):'')}}
   const f=People6.live.sim.frames[0]||Object.values(People6.live.sim.frames)[0],E=f?.p?.upper?.choices||[];SC.all=E.map(c=>({name:c.name,title:c.title||c.say||'',item:c.item?.name||c.item||''}))
   if(E.length&&f){f.customerIndex=Math.floor(E.length*(k-1)/n);f.assistantIndex=Math.floor(E.length*(k-1)/n)}}''',[K,N])
  # 장면(moments17)은 그리는 순간에만 고름 → 화면 없이도 돌게 사람 묶음의 update 를 직접 부름
  p.evaluate("""k=>{const d=(window.MOMENTS17_DATA||{})[k]||{},R=[].concat(d.rows||[],d.slots||[],d.scenes||[]);SC.T={};for(const r of R){const id=r.rank??r.id;if(id!=null&&!SC.T[id])SC.T[id]=r.title||r.name||r.t||String(id)}
   SC.all=Object.entries(SC.T).map(([i,t])=>({id:+i,title:t}));
   SC.step=()=>{const e=People6.live,L=[...e.sim.active].filter(a=>a.f&&a.f.key===e.key&&a.rx!=null);G6.fast(.2);try{e.batch.update(L,L.length,e.sim.clock,0)}catch(x){SC.err=String(x).slice(0,200)}}}""",fl)
  allq=p.evaluate('()=>SC.all');print('장면 목록',len(allq),'열림',round(time.time()-t0),flush=True);p.evaluate('()=>G6.fast(15)')
  rows=[];names=[]
  while time.time()-t0<lim*60 and (len(names)<len(allq)+20):
    q=p.evaluate("""()=>{const s=People6.live.sim,T=performance.now();for(let i=0;i<3000&&performance.now()-T<9000;i++){
     const r=window.Moments17?.current?.report?.()||{},L=[].concat((r.now||[]).map(v=>({id:v.rank,actor:v.actor,peer:v.peer})),(Array.isArray(r.rows)?r.rows:[]).map(v=>({id:v.id,actor:v.actor,peer:(v.party||[])[1]})))
     for(const v of L){const k='장면'+v.id;if(SC.seen[k])continue;const a=[...s.active].find(a=>a.id===v.actor);if(!a||a.rx==null)continue;SC.seen[k]=1;return {id:a.id,k,title:SC.T[v.id]||'',role:a.role,x:a.rx,z:a.ry,with:v.peer||0}}
     for(const a of s.active){const q=a.play6;if(!q||a.f==null||a.rx==null||!q.name||q.p?.flags?.startsWith?.('m17 '))continue;const k=SC.key(a);if(SC.seen[k]||!(s.clock-q.t0>.5)||s.clock-q.t0>q.T*.6)continue;SC.seen[k]=1;return {id:a.id,k,title:'기본 동작 '+(window.PLAY6?.names?.[q.name]||q.name),role:a.role,x:a.rx,z:a.ry,with:q.with?.id||0}}
     SC.step()}return null}""")
    if not q:continue
    ims=[]
    for i in range(4):
      if i:p.evaluate('()=>G6.go(.9)')
      pos=p.evaluate('k=>{const a=[...People6.live.sim.active].find(a=>a.id===k);return a?[a.rx,a.ry]:null}',q['id']) or [q['x'],q['z']]
      p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[pos[0],y+.75,pos[1],.35,.95,3.4]);p.wait_for_timeout(1300 if not i else 450)
      ims.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=88))).convert('RGB').crop((0,90,450,540)).resize((300,300),Image.LANCZOS))
    M=Image.new('RGB',(1200,324),'white');[M.paste(m,(i*300,24)) for i,m in enumerate(ims)]
    ImageDraw.Draw(M).text((6,2),f"{fl} {len(rows)+1}. {q['title'] or q['k']} [{q['k']}] {q['role']} #{q['id']}"+(f" + #{q['with']}" if q['with'] else ''),fill='black',font=ft);rows.append(M);names.append([q['k'],q['title']]);print(round(time.time()-t0),q['k'],q['title'],flush=True)
  print('도구 오류',p.evaluate('()=>SC.err||null'),flush=True)
  b.close()
tag=f"{fl}"+(f"_{K}" if N>1 else '')
for i in range(0,len(rows),6):
  R=rows[i:i+6];M=Image.new('RGB',(1200,324*len(R)));[M.paste(r,(0,324*j)) for j,r in enumerate(R)];M.save(f'out/장면_{tag}_{i//6+1}.jpg',quality=84)
json.dump({'층':fl,'나옴':names,'목록':allq,'오류':list(dict.fromkeys(err))[:20],'걸림':round(time.time()-t0)},open(f'out/장면_{tag}.json','w'),ensure_ascii=False)
print('나온 장면',len(rows),'오류',list(dict.fromkeys(err))[:4],flush=True)
