#!/usr/bin/env python3
"""벽 이음새 검사(광수 12/24 "벽마다 이음새가 다 튀어나와 있고"). 층마다 셈:
  단   = 윗면(위에서 본 벽 띠) 윤곽에서 나란한 두 면 사이에 1.5~26 cm 어긋난 턱
  틈   = 벽 덩이 사이 3 cm보다 좁은 벌어짐
  점선 = 윗면 무늬가 1 m마다 되돌아가며 흰 점선이 생기는 줄 수(1층·지하 1층, 무늬를 이어 읽게 고치면 0)
  새 검사(12/25 · 마감판·모서리 띠·유리·칸막이까지 화면에 그려진 면으로) = --seam
  python3 tools/wall_joint_check.py --seam [--faces 폴더] [층 ...]   틈(3 mm~40 cm)·삐져나온 끝·윗선 높이. 의도된 곳은 tools/wall_seam_ok.json 에 이유와 함께
  python3 tools/wall_joint_check.py [--root lab/gpt/a26] [--json 결과.json] [-v] [층 ...]     층 = 1F B1 2F … 17F B2 …
1층·지하 1층은 자료(D.walls)를, 나머지는 게임을 띄워 묶기 직전의 벽 조각을 읽는다(브라우저 하나, 층마다 새로 엶).
"""
import sys,os,json,math,argparse,functools,http.server,threading,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from wall_smooth import steps
from shapely.geometry import Polygon
from shapely.ops import unary_union
HERE=os.path.dirname(os.path.abspath(__file__))
UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
HOOK='''()=>{window.__D26=null;window.__P26=null
 const low=globalThis.surveyLower195;globalThis.surveyLower195=(k,raw,S)=>{const r=low(k,raw,S),o=[],R=raw.filter(q=>!q.partition18),wall=(x,z)=>R.some(q=>{const u=x-q.x,v=z-q.z;return Math.abs(u*q.dx+v*q.dz)<q.L/2+.3&&Math.abs(v*q.dx-u*q.dz)<q.t/2+.02})
  // 지하 2~5층: 다 맞춘 뒤 벽 윗면(위를 보는 세모)만 모음
  S.traverse(m=>{const g=m.geometry,w=g?.attributes?.fvw,P=g?.attributes?.position;if(!w||!P||m.userData.entries)return
   const ix=g.index?.array,n=ix?ix.length:P.count,at=i=>ix?ix[i]:i
   for(let i=0;i<n;i+=3){const a=at(i),b=at(i+1),c=at(i+2);if(!(w.getX(a)>0&&w.getX(b)>0&&w.getX(c)>0))continue
    const y=P.getY(a);if(y<2.05||Math.abs(P.getY(b)-y)+Math.abs(P.getY(c)-y)>.001)continue
    const X=(P.getX(a)+P.getX(b)+P.getX(c))/3,Z=(P.getZ(a)+P.getZ(b)+P.getZ(c))/3;if(!wall(X,Z))continue
    o.push([y,P.getX(a),P.getZ(a),P.getX(b),P.getZ(b),P.getX(c),P.getZ(c)].map(v=>+v.toFixed(4)))}})
  __P26=o;return r};window.__dump26=C=>{const o=[];for(const m of C.groups.slice?.children||[]){
 const d=m.userData;if(!m.isMesh||!d.wall18||!d.block||m.material.transparent)continue
 const P=m.geometry.attributes.position;if(P.count!==24)continue
 m.updateMatrix();const v=m.position.clone(),q={};for(let i=0;i<24;i++){v.fromBufferAttribute(P,i);if(v.y<0)continue;const k=(v.x>0?1:0)+(v.z>0?2:0);v.applyMatrix4(m.matrix);q[k]=[+v.x.toFixed(4),+(-v.z).toFixed(4)]}
 if(q[0]&&q[1]&&q[2]&&q[3])o.push({q:[q[0],q[1],q[3],q[2]],lo:+(m.position.y-m.scale.y/2).toFixed(3),hi:+(m.position.y+m.scale.y/2).toFixed(3)})}
 __D26=o}}'''
def outline(polys,eps=.0006):
    U=unary_union([p.buffer(eps,join_style=2) for p in polys]);S=[];gap=0
    G=list(getattr(U,'geoms',[U]))
    for P in G:
        for r in [P.exterior,*P.interiors]:
            R=list(r.coords)[:-1];R=[p for i,p in enumerate(R) if math.dist(p,R[i-1])>.0025]
            S+=[(round(260+R[i][0],2),round(18-R[i][1],2),round(e*100,1)) for i,e in steps(R) if e>.015]
    for i in range(len(G)):
        for j in range(i+1,len(G)):
            if .0015<G[i].distance(G[j])<.03:gap+=1
    return S,gap
def deck(root,key):
    s=open(os.path.join(root,'packs',{'1F':'floor-1F.js','B1':'market.js'}[key]),encoding='utf8').read()
    at=s.index('const deck={"key":"%s"'%key)+11;D,_=json.JSONDecoder().raw_decode(s[at:])
    P=[Polygon(p[0],p[1:]).buffer(0) for p in D['walls']];S,g=outline(P)
    dots=0
    if 'q26=1.-abs(mod(st,2.)-1.)' not in s:
        for p in P:
            x,y,X,Y=p.bounds;dots+=sum(1 for v in range(math.ceil(x),math.floor(X)+1))+sum(1 for v in range(math.ceil(y),math.floor(Y)+1))
    return S,g,dots,len(P)
def live(root,floors):
    from playwright.sync_api import sync_playwright
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(s,*a):pass
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
    exe=next((p for p in ('/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',) if os.path.exists(p)),None)
    with sync_playwright() as w:
        for f in floors:
            b=w.chromium.launch(executable_path=exe,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
            p=b.new_page(viewport={'width':390,'height':844},user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(280000)
            err=[];p.on('pageerror',lambda e:err.append(str(e)[:200]))
            p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.evaluate(HOOK)
            p.evaluate('async k=>{await enterFloor(k)}',f);yield f,p.evaluate('()=>__P26&&__P26.length?{top:__P26}:__D26'),p.evaluate('()=>globalThis.ANS_WALLJOIN26||null'),err;b.close()
def seam(root,floors,out):
    """화면에 그려진 세로면을 뽑아(층마다 브라우저 한 번) tools/wall_seam.js 로 틈을 셈. 이미 뽑아 둔 파일이 있으면 그대로 씀"""
    import subprocess
    os.makedirs(out,exist_ok=True);need=[f for f in floors if not os.path.exists(f'{out}/faces_{f}.json')]
    if need:
        from playwright.sync_api import sync_playwright
        class H(http.server.SimpleHTTPRequestHandler):
            def log_message(s,*a):pass
        srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
        js=open(os.path.join(HERE,'wall_faces.js'),encoding='utf8').read()
        exe=next((p for p in ('/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',) if os.path.exists(p)),None)
        with sync_playwright() as w:
            for f in need:
                b=w.chromium.launch(executable_path=exe,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
                p=b.new_page(viewport={'width':390,'height':844},user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(280000)
                p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)');p.evaluate('async k=>{await enterFloor(k)}',f)
                base=p.evaluate("k=>k[0]==='B'?0:sectionFloors12[parseInt(k)-1].h",f)
                D={'names':[],'out':[]}
                # 가까이 볼 때의 물건(작은 면까지)을 층 전체에서: 화면 밖 자르기를 끔
                if f[0]!='B':p.evaluate("()=>{for(const k of ['intersectsSphere','intersectsBox','intersectsObject'])THREE.Frustum.prototype[k]=()=>true}")
                for az in (.4,.4+math.pi/2,.4+math.pi,.4+math.pi*1.5):
                    p.evaluate('az=>{finishInertia();setPose([300,1,-10,az,.9,'+('130' if f[0]=='B' else '16')+']);for(let i=0;i<3;i++){B5.pose(readPose());B5.render(b5Time)}}',az)
                    d=json.loads(p.evaluate(js,[base,[.3,1.1,2.2],az]));k=len(D['names']);D['names']+=d['names']
                    for o in d['out']:o[6]+=k
                    D['out']+=d['out']
                json.dump(D,open(f'{out}/faces_{f}.json','w'));b.close()
    r=subprocess.run(['node',os.path.join(HERE,'wall_seam.js'),'-v',f'--json={out}/seam.json']+[f'{out}/faces_{f}.json' for f in floors]).returncode
    J=json.load(open(f'{out}/seam.json'));return r or int(any(o[k] for o in J.values() for k in ('틈','턱','높이')))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('floors',nargs='*');a.add_argument('--root',default=os.path.join(HERE,'..','lab/gpt/a26'));a.add_argument('--json');a.add_argument('-v',action='store_true');a.add_argument('--seam',action='store_true');a.add_argument('--faces',default='/tmp/bb');a=a.parse_args()
    F=a.floors or ['B5','B4','B3','B2','B1','1F']+[f'{i}F' for i in range(2,18)];out={}
    if a.seam:sys.exit(seam(a.root,F,a.faces))
    def show(f,S,g,dots,n,more=''):
        out[f]={'단':len(S),'틈':g,'점선':dots,'벽':n,'자리':S};c=collections.Counter('10 cm 넘음' if s[2]>10 else '5~10' if s[2]>5 else '1.5~5' for s in S)
        print(f'{f:>4} 벽 {n:4d}  단 {len(S):3d} {dict(c)}  틈 {g}  점선 {dots} {more}',flush=True)
        if a.v:print('     ',S)
    for f in F:
        if f in('1F','B1'):show(f,*deck(a.root,f))
    for f,d,st,err in live(a.root,[f for f in F if f not in('1F','B1')]):
        if isinstance(d,dict):   # 주차층: 높이가 다른 벽(2.4 m·층고)을 한데 모아 위에서 본 윤곽
            T=[Polygon([(t[1]-260,18-t[2]),(t[3]-260,18-t[4]),(t[5]-260,18-t[6])]) for t in d['top']];T=[t for t in T if t.area>1e-4]
            S,g=outline(T);show(f,S,g,0,len(T),str(err or ''));continue
        if not d:show(f,[],0,0,0,'(벽 상자 없음)' + str(err or ''));continue
        base=min(o['lo'] for o in d if o['hi']-o['lo']>2);caps=[Polygon(o['q']) for o in d if o['hi']-base>3.55 and o['hi']-o['lo']<.1]
        S,g=outline(caps);show(f,S,g,0,len(caps),str((st or {}).get(f,''))+str(err or ''))
    if a.json:json.dump(out,open(a.json,'w'),ensure_ascii=False)
