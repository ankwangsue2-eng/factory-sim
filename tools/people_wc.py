"""화장실 표시등 시험(깃허브용): python3 tools/people_wc.py <나올 폴더> <층…>  사람을 켜고 층을 열어 90초 돌린 뒤
칸마다 표시등 = 그 칸을 쓰는 사람 인지 세고, 한 칸에 사람을 넣었다 빼며 초록→빨강→초록 사진을 찍음"""
import sys,os,math
from playwright.sync_api import sync_playwright
out=sys.argv[1];os.makedirs(out,exist_ok=True);err=[];bad=0
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':os.environ['CHROME_EXE']} if os.environ.get('CHROME_EXE') else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
  p=b.new_page(viewport={'width':390,'height':600},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(400000);p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.text[:200]) if '[사람]' in m.text else None)
  p.goto('http://127.0.0.1:8977/a26/index.html?people=1',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
  for f in sys.argv[2:]:
    p.evaluate('async k=>{await enterFloor(k)}',f);p.evaluate('async()=>{for(let i=0;i<1200&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(1500)
    r=p.evaluate("""()=>{const n={칸:0,손님방문:0,빨강:0,사람없는빨강:0,사람있는초록:0,화장실사람:{}},L=People6.live,s=L.sim,fr=s.frames[L.key],R=fr.rr33,seen=new Set(),red=m=>m.color.r>m.color.g;window.G9={red};
     for(let i=0;i<4500;i++){if(R&&i%60===0){for(const a of s.active)if(a.f===fr&&a.role==='guest'&&Math.random()<.4&&R.request(a,{duration:9}))break}
      Life20.advance(1/30);R?.frame(s.clock);if(i%8)continue
      const list=Occupied26.list();n.칸=list.length
      // 표시등 색(그려진 재질)과, 문 안에 있는 사람(방문 자료의 사람 자리)을 따로 읽어 견줌
      if(R)for(const d of R.doors.values()){if(!d.lamp)continue;const on=red(d.lamp.material),who=[...R.jobs].some(j=>j.a.wc33?.hide&&d.v<.02&&(d.main?j.gate===d&&!j.d:j.d===d))||!!d.on26&&!!Occupied26.list().find(q=>q.d33===d&&Occupied26.who(q));if(on)n.빨강++;const miss=on===who?0:(d.miss26||0)+1;d.miss26=miss;if(miss>=2)n[on?'사람없는빨강':'사람있는초록']++}/* 0.27초 넘게 어긋날 때만: 잠그고 푸는 바로 그 순간은 뺌 */
      for(const q of list){if(q.d33||!q.lamps.length)continue;const on=q.on,who=q.native?!!R&&[...R.jobs].some(j=>j.a.wc33?.hide&&j.gate.native===q.native&&j.gate.locked):s.active.some(a=>a.f===fr&&a.rx-260>q.rect[0]+.1&&a.rx-260<q.rect[2]-.1&&18-a.ry>q.rect[1]+.1&&18-a.ry<q.rect[3]-.1);if(on)n.빨강++;if(q.native&&on&&!who)n.사람없는빨강++;if(!on&&who)n.사람있는초록++}
      for(const j of R?.jobs||[]){seen.add(j.a.id);const x=s.sexOf(j.a);if(/^[MF]$/.test(j.r.type)&&x){const k='방문 '+x+'→'+j.r.type;n.화장실사람[k]=(n.화장실사람[k]||0)+1;if(x!==j.r.type&&!j.clean)n.남녀어긋남=(n.남녀어긋남||0)+1}}
      for(const a of s.active)if(a.f===fr&&!a.kid6){const g=fr.nav.privyAt(a.rx,a.ry);if(g){const k=(s.sexOf(a)||a.role)+'→'+g;n.화장실사람[k]=(n.화장실사람[k]||0)+1}}}n.손님방문=seen.size;return n}""");print(f,r,flush=True);bad+=r['사람있는초록']+r['사람없는빨강']+r.get('남녀어긋남',0)
    # 진짜 손님이 들어가 잠그는 칸 하나를 골라 비었을 때 · 잠갔을 때 · 나온 뒤
    q=p.evaluate("""()=>{const L=People6.live,s=L.sim,R=s.frames[L.key].rr33;if(!R)return null;for(let i=0;i<9000;i++){if(i%40===0)for(const a of s.active)if(a.f===s.frames[L.key]&&a.role==='guest'&&s.sexOf(a)==='M'&&R.request(a,{duration:14,long:true,urinal:false}))break;Life20.advance(1/30);R.frame(s.clock);const j=[...R.jobs].find(j=>j.d&&j.a.wc33?.hide&&j.r.type==='M');if(j){window.G9.j=j;window.G9.d=j.d;return {p:j.d.p,id:j.a.id,phase:j.phase}}}return null}""")
    if not q:print(f,'방문한 손님 없음');continue
    y=p.evaluate('()=>readPose()[1]');d=q['p']
    def shot(n):p.evaluate('()=>People6.live.sim.frames[People6.live.key].rr33.frame(People6.live.sim.clock)');p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[d[0],y+1.5,d[1],math.atan2(d[2],d[3])+.25,.5,3.2]);p.wait_for_timeout(2500);p.evaluate('()=>{dirty=true}');p.wait_for_timeout(500);p.screenshot(path=f'{out}/{f}_{n}.png')
    shot('2사람이_잠금')
    print(f,'나옴',p.evaluate("()=>{const s=People6.live.sim,R=s.frames[People6.live.key].rr33;for(let i=0;i<4000;i++){Life20.advance(1/30);R.frame(s.clock);if(!G9.d.locked&&G9.d.v>.9)return i/30}return -1}"));shot('3나온뒤')
  b.close()
print('오류',err[:6]);sys.exit(1 if err or bad else 0)
