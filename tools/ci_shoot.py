"""깃허브 시험 컴퓨터에서 한 층을 열어 사진과 오류를 남김.
  python3 tools/ci_shoot.py <층|밖> <나올 폴더> [주소 뒤 ?people=1]
서버(python3 -m http.server 8977, lab/gpt 에서)가 떠 있어야 함. 층마다 전체 1장 + 가까이 15장(서→동 5칸 × 북→남 3줄, 북쪽이 위), 오류·메모리·층 여는 시간은 <층>.json"""
import sys,json,time,os
from playwright.sync_api import sync_playwright
fl,out=sys.argv[1:3];Q=sys.argv[3] if len(sys.argv)>3 else '?people=1';os.makedirs(out,exist_ok=True)
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
R={'층':fl,'오류':[],'경고':[],'사진':[]};P=lambda *a:print(*a,flush=True)
exe=os.environ.get('CHROME_EXE')
with sync_playwright() as w:
  b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog','--js-flags=--expose-gc','--enable-precise-memory-info'])
  p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
  p.on('pageerror',lambda e:R['오류'].append(str(e)[:300]))
  p.on('console',lambda m:R['오류' if m.type=='error' else '경고'].append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
  p.on('response',lambda r:R['오류'].append(f'{r.status} {r.url[-90:]}') if r.status>=400 else None)
  t=time.time()
  try:
    p.goto(f'http://127.0.0.1:8977/a26/index.html{Q}',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');R['처음 여는 초']=round(time.time()-t)
    p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    snap=lambda n:(p.evaluate('async()=>{await window.GPU46?.calm?.()}'),p.screenshot(path=f'{out}/{fl}_{n}.jpg',type='jpeg',quality=78),R['사진'].append(n))
    go=lambda x,y,z,a,e,h,ms=2500:(p.evaluate('a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true}',[x,y,z,a,e,h]),p.wait_for_timeout(ms),p.evaluate('()=>{dirty=true}'),p.wait_for_timeout(500))
    if fl=='밖':
      p.wait_for_timeout(9000);snap('처음')
      for i in range(8):
        a=i*3.14159/4;go(290,30,0,a,.35,190,5000);snap(f'둘레{i+1}')
      go(300,35,27,.24,.50,55,1200);snap('지붕홈')
      go(300,1,39,.43,.74,40,900);snap('광장근접')
      go(313.78,1.4,-73.04,.28,.68,26,1900);snap('택시')
      for n,(x,z,h) in {'정문':(300,31,39),'길':(290,100,45),'정류장':(273.52,-73.04,28),'옥상':(290,0,90)}.items():go(x,1 if n!='옥상' else 85,z,.3,.8,h,6000);snap(n)
    else:
      t=time.time();p.evaluate('async k=>{await enterFloor(k)}',fl)
      p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');R['층 여는 초']=round(time.time()-t)
      p.wait_for_timeout(2500);y=p.evaluate('()=>readPose()[1]')
      if fl=='B2':
        snap('발렛첫화면')
        for i in range(8):go(306.9,1,-45.9,(-.42,1.15,-1.24,2.86)[i%4],.99,52,14000);snap(f'발렛{i+1}')
        for n,q in {'맡김':(305,1,-56,-.5,.7,18),'돌려줌':(306.5,1,-49,-.5,.7,18),'정산대':(309,1,-35.5,-.42,.8,18)}.items():
          for i,angle in enumerate((2.58,-1.32,.9)):
            go(*q[:3],angle,1.02 if i==0 else .64,25 if n=='돌려줌' else 18,9000);snap(f'발렛_{n}{i+1}')
      p.evaluate('()=>{try{for(let i=0;i<300;i++)Life20.advance(.1)}catch(e){}dirty=true}');p.wait_for_timeout(600)
      # setPose의 6번째 수는 세로 폭. 폭 146 m가 폰 가로 안에 들어가게 환산.
      ratio=p.evaluate("()=>innerWidth/innerHeight")
      go(307,y,-8,0,1.2,max(188,146/ratio));snap('전체')
      # 30판 단면의 의심 좌표. 인물 번호는 위쪽 실내명단과 동작기록으로 대조한다.
      inspect38={'B3':[(336.4,7.5,'횡단보도'),(335.4,2.5,'교차로')],'1F':[(325.4,8.7,'통로')],
                 '2F':[(328,-19.3,'통로')],'3F':[(271,9,'탈의실')],'7F':[(284.5,-13,'중정')],
                 '15F':[(311,-43,'난간의자')],'12F':[(301.8,-51,'북쪽틈')]}
      for x38,z38,tag in inspect38.get(fl,[]):
        for suffix,angle in [('왼쪽',-1.17),('오른쪽',1.17)]:
          go(x38,y+.81,z38,angle,.60,19,800);snap(tag+'_'+suffix)
      if fl=='B5':
        # 26판 11번 원래 칸04와 실측 E-25(동쪽을 향한 칸)를 모두 남긴다.
        for tag,angle in [('왼쪽',.92),('오른쪽',2.22)]:
          go(331.15,.8,11.445,angle,.51,17,900);snap('E25_'+tag)
          go(327,.8,-40,angle,.75,48,900);snap('주차04_'+tag)
      if fl in ['11F','12F']:
        for tag,x in [('서',277),('동',323)]:
          go(x,y,-20.5,.82,.72,33,850);snap('에스컬_'+tag)
      if fl=='12F':
        for tag,x in [('서',272.5),('동',327.5)]:
          go(x,y-1,-36.75,.68 if tag=='서' else -.68,.8,29,850);snap('전시실_'+tag)
        for tag,angle in [('서',-.86),('동',.86)]:
          go(302,y,-60,angle,.52,45,900);snap('북쪽_'+tag)
      if fl=='14F':
        for tag,angle in [('좌',-1.2),('우',1.2)]:
          go(302,y+1,-56,angle,.68,16,900);snap('배식_'+tag)
      if fl=='8F':go(300,34.9,12.1,.15,.55,56,900);snap('남쪽처마')
      if fl=='17F':go(329.3,73.25,-51,.55,.97,20,900);snap('동쪽화장실')
      audit=p.evaluate('''()=>{const u=window.People6?.live,s=u?.sim;if(!s)return null
        return {seconds:s.clock,actors:s.active.filter(a=>a.f===s.frames[u.key])
          .map(a=>[a.id,a.role,s.sexOf(a),a.rx,a.ry,a.state,a.wc33?.j?.r?.id,!!a.wc33?.hide,!!a.wc33?.j?.clean])}}''')
      if audit:R['실내명단']=audit
      n=0
      inspectTile38={'B2':[2,12,14],'B3':[4,9,14],'B4':[3,4,9,11,13],'B5':[4,12],
        '1F':[2,14],'2F':[9],'3F':[6],'7F':[7],'12F':[3],'13F':[3],'15F':[3],'16F':[3],'17F':[3,4]}
      for z in (-40,-8,24):
        for x in (266,287,307,327,348):
          n+=1;go(x,y,z,0,1.0,46,1600)
          if n in inspectTile38.get(fl,[]):
            R.setdefault('칸기록',{})[str(n)]=p.evaluate('''([x,z])=>{
              const w=window.B5?.traffic,u=window.People6?.live,s=u?.sim
              const near=(a,b)=>Math.abs(a-x)<13&&Math.abs(b-z)<31
              return {t:s?.clock,실내:s?.active?.filter(b=>b.f===s.frames[u.key]&&near(b.rx,b.ry))
               .map(b=>[b.id,b.rx,b.ry,b.ra,b.state,b.chair,b.lift6,!!b.wc33?.hide]),
               보행:Array.from(w?.crowd?.list?.values?.()||[]).filter(b=>near(b.rx,b.ry)).map(b=>[b.id,b.rx,b.ry,b.ra,b.mode26]),
               차:Array.from(w?.stage?.cars?.values?.()||[]).filter(c=>near(c.x,c.z)).map(c=>[c.id,c.type,c.x,c.z,c.yaw,c.v,c.doors])}
            }''',[x,z])
          snap(f'칸{n:02d}')
      # 한 인물의 같은 시각을 세 방향에서 확인한다. 멈춤은 촬영 중 실내 명단에만 적용.
      if p.evaluate("()=>!!window.People6?.live?.sim?.roster?.length"):
        from PIL import Image
        import io,math
        cases={'계산':['pay','xSale'],'포장':['bag','xSale'],'앉기':['sit'],'먹기':['eat'],'승강기':['liftWait','rideIn','rideOut'],'주문':['order','xMach'],'문':['xPass','xDoor','door']}
        # 이전 01·02·03·05·09와 결제 가림 08, 추가로 겹침·관통이 있었던 동작
        sides={'1F':['앉기'],'2F':['앉기'],'3F':['앉기','승강기','통로'],'4F':['계산','앉기'],'5F':['계산','포장'],
               '7F':['먹기'],'8F':['포장'],'14F':['계산','먹기'],'15F':['앉기'],'17F':['앉기']}
        if fl=='3F':cases['통로']=['gate','partyWalk','stroll']
        find38="""([name,states])=>{
          const u=People6.live,s=u.sim,f=s.frames[u.key]
          for(let i=0;i<250;i++){
            const a=s.roster.filter(a=>(a.f===f||a.ride6?.key===u.key)&&states.includes(a.state)&&
              !a.wc33?.hide&&Number.isFinite(a.rx)&&Number.isFinite(a.ry)&&
              (name!=='승강기'||(a.ride6?.port||a.slot)?.type==='elevator'))
            if(a.length){
              const q=a.find(v=>v.ride6)||a[Math.floor(a.length/2)],port=q.ride6?.port||q.slot
              return {id:q.id,gate:name==='승강기'?port.path:null,state:q.state,door:name==='승강기'?port.id:null}
            }
            Life20.advance(.1)
          } return null
        }"""
        frame38="""([id,path,dt])=>{
          const u=People6.live,s=u.sim,a=s.roster.find(b=>b.id===id)
          if(dt)window._stepEye38.call(Life20,dt)
          if(!a||(!a.f&&!a.ride6)||a.wc33?.hide)return null
          const x=a.rx,z=a.ry,gate=path?.[Math.floor(path.length/2)],b=a.sale7?.s?.cash||a.s?.cash
          let tx=x,tz=z
          if(gate){tx=(x+gate[0])*.5;tz=(z+gate[1])*.5}
          else if(b&&Math.hypot(b.rx-x,b.ry-z)<2.4){tx=(x+b.rx)/2;tz=(z+b.ry)/2}
          const here=window.PEOPLE_FLOOR?.[u.key],h=here?.ground
          return {t:s.clock,id,state:a.state,x,z,tx,tz,yaw:a.ra||0,h:Number.isFinite(h)?h:null,dy:a.lift6||0,
            near:s.active.filter(b=>b.f===s.frames[u.key]&&Math.hypot(b.rx-tx,b.ry-tz)<3.2)
             .map(b=>[b.id,b.rx,b.ry,b.state,s.sexOf(b),b.slot?.id,b.wc33?.j?.r?.id,!!b.wc33?.hide,b.body6,b.work6,b.tier6,b.wear6?.slice(0,6),b.person34,b.chair,b.tray,b.draw?.prop])}
        }"""
        def save38(n,images):
          if not images:return
          S=Image.new('RGB',(1170,1100),(36,40,45))
          for i,m in enumerate(images):S.paste(m,(i%3*390,i//3*550))
          S.save(f'{out}/{fl}_{n}.jpg',quality=90);R['사진'].append(n)
        for name,states in cases.items():
          who=p.evaluate(find38,[name,states])
          if not who:
            R.setdefault('미관측',[]).append(name)
            # 해당 동작이 없었다면 자리를 기록한다. 관찰한 동작으로 세지 않는다.
            if name in sides.get(fl,[]):
              site=p.evaluate('''name=>{
                const u=People6.live,s=u.sim,f=s.frames[u.key],p=f.p
                const q=name==='승강기'?f.moves?.find(o=>o.type==='elevator')?.path?.[0]:
                  name==='앉기'||name==='먹기'?p.seats?.[0]:name==='통로'?[307,-8]:p.counters?.[0]?.queue?.[0]
                return q&&Number.isFinite(q[0])&&Number.isFinite(q[1])?[q[0],q[1]]:[307,-8]
              }''',name)
              for tag,ang in [('왼쪽',-1.34),('오른쪽',1.34)]:
                go(site[0],y+.9,site[1],ang,.50,13,600);snap('미관측_'+name+'_'+tag)
            continue
          side=name in sides.get(fl,[]) or name in ['계산','포장','주문'] or fl in ['11F','12F','13F'] and name in ['앉기','먹기']
          views={'':[],'_왼쪽':[],'_오른쪽':[]} if side else {'':[]}
          track=R.setdefault('동작기록',{})[name]={'선택':who,'컷':[]}
          p.evaluate('''()=>{
            window._stepEye38=Life20.advance;Life20.advance=()=>{}
            if(typeof window.Day33?.advance==='function'){
              window._timeEye38=Day33.advance;Day33.advance=()=>{}
            }
          }''')
          try:
            for i in range(6):
              v=p.evaluate(frame38,[who['id'],who['gate'],.4 if i else 0])
              if not v:break
              track['컷'].append(v)
              if not i:
                base=v['yaw']
                if who['gate'] and len(who['gate'])>1:
                  a,b_=who['gate'][0],who['gate'][-1]
                  base=math.atan2(a[0]-b_[0],a[1]-b_[1])
                angles={'':base+(.93 if name in ['계산','포장','주문'] else .46),'_왼쪽':base-1.34,'_오른쪽':base+1.34}
              for label,images in views.items():
                h=(v['h'] if v['h'] is not None else y)+.92+v['dy']
                pose=[v['tx'],h,v['tz'],angles[label],.42 if label else 1.07,8.2 if who['gate'] else 6.55]
                p.evaluate("a=>{finishInertia();armed=false;view=-2;setPose(a);dirty=true;return new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))}",pose)
                p.evaluate('async()=>{await window.GPU46?.calm?.()}');im=Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=90))).convert('RGB')
                images.append(im.resize((390,844)).crop((0,147,390,697)))
          finally:
            p.evaluate('''()=>{
              Life20.advance=window._stepEye38;delete window._stepEye38
              if(window._timeEye38){Day33.advance=window._timeEye38;delete window._timeEye38}
            }''')
          if len(track['컷'])<6:R.setdefault('중도 이탈',[]).append(name)
          for label,images in views.items():save38('동작_'+name+label,images)
      # 찍을 자리 표(회의 1 결정, 12/26): tools/shots/*.json = [{"층":"8F","x":301.2,"z":-12.4,"폭":3,"행동":"침대 누워 보기","시각":42.0,"각도":0.35}] → 0.4초 간격 6장을 한 장으로
      import glob
      want=[(os.path.basename(f)[:-5],q) for f in sorted(glob.glob('tools/shots/*.json')) for q in json.load(open(f)) if q.get('층')==fl]
      if want:
        from PIL import Image;import io
        # 시각 = 층에 들어간 순간부터 잰 게임 초. 앞 사진 때문에 시계가 지나가므로 쪽을 새로 열고, 겹쳐서 놓친 줄은 다시 열어 찍음(세 번까지)
        left=[(k,src,q) for k,(src,q) in enumerate(sorted(want[:160],key=lambda v:v[1].get('시각') or 0))]
        for 번 in range(3):
          if not left:break
          p.goto(f'http://127.0.0.1:8977/a26/index.html{Q}',wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
          p.evaluate('async k=>{await enterFloor(k)}',fl);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}')
          late=[]
          for k,src,q in left:
            t0=float(q.get('시각') or 0);now=p.evaluate("()=>Life20.stats().time||0")
            if t0 and now>t0+.6 and 번<2:late.append((k,src,q));continue
            if t0:p.evaluate("t=>{for(let i=0;i<9000&&Life20.stats().time<t;i++)Life20.advance(.1)}",t0)
            ims=[]
            for i in range(6):
              p.evaluate("a=>{finishInertia();armed=false;view=-2;setPose(a);Life20.advance(.4);dirty=true}",[q['x'],y+.6,q['z'],q.get('각도',.35),.85,max(2,q.get('폭',3))*2.16]);p.wait_for_timeout(240)
              ims.append(Image.open(io.BytesIO(p.screenshot(type='jpeg',quality=85))).convert('RGB').resize((390,844)).crop((0,150,390,700)))
            S=Image.new('RGB',(1170,1100))
            for i,m in enumerate(ims):S.paste(m,(i%3*390,i//3*550))
            S.save(f"{out}/{fl}_표_{src}_{k:03d}.jpg",quality=84);R.setdefault('찍은 표',[]).append([k,src,q.get('행동')])
          left=late
      R['수']=p.evaluate("()=>{try{const s=Life20.stats();return {보임:s.visible,세모:s.triangles,그리기:s.calls}}catch(e){return null}}")
    R['메모리']=p.evaluate("()=>{gc?.();const i=R.info;return {MB:Math.round(performance.memory.usedJSHeapSize/1e6),geo:i.memory.geometries,tex:i.memory.textures,세모:i.render.triangles,속:(window.B5?.quality?.errors||[]).length}}")
  except Exception as e:R['오류'].append('멈춤: '+str(e)[:300])
  b.close()
json.dump(R,open(f'{out}/{fl}.json','w'),ensure_ascii=False,indent=1);P(json.dumps(R,ensure_ascii=False))
sys.exit(1 if R['오류'] or not R['사진'] else 0) # 전에는 화면 오류가 나도 끝값이 늘 0 이라 초록불이었음(12/30)
