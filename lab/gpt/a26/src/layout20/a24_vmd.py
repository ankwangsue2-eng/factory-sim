# a24 A 2단계: 2·3층 20곳 매장 배치를 VMD 배치안(docs/dept/전시기준/배치안)대로 바꾸고,
# 곡선 매장은 섬 진열을 곡선 벽과 같은 중심의 동심원 호(접선 방향)로 다시 줄 세움(광수 모음 30).
# 벽 따라 붙는 곡선 매장 벽장은 arc24 표시(렌더러가 곡률대로 휘어 붙임 — 곡선 맞춤 장식장).
# 원본 a24 floor json 을 바꾸고 packs/floor-*.js 다시 씀. 배치안 없는 매장은 그대로.
import json,glob,os,re,sys
from math import *
from shapely.geometry import Polygon,MultiPolygon,Point,box as sbox
from shapely.affinity import rotate,translate
from shapely.ops import unary_union
R=os.path.dirname(os.path.abspath(__file__));A=os.path.dirname(os.path.dirname(R))
ROOT=os.path.abspath(os.path.join(A,'../../..'));PLAN=ROOT+'/docs/dept/전시기준/배치안'
def zpoly(z):return unary_union([Polygon(p).buffer(0) for p in z[2] if len(p)>=3])
def rect(x,y,a,W,D):return translate(rotate(sbox(-W/2,-D/2,W/2,D/2),a,origin=(0,0),use_radians=True),x,y)
def norm(a):return atan2(sin(a),cos(a))
# 배치안 종류 → (렌더러 종류, 상품, 개수, 높이 보정)
def kind(t,cat,fx):
  jew='주얼리' in cat or '시계' in cat
  M={'벽행거':('벽행거','걸이',14),'벽장(유리)':('벽장(유리)','시계' if jew and '시계' in fx.get('이름','') else '소품',30),
     '벽선반(가방)':('벽선반(가방)','가방',10),'벽선반':('벽선반','접은옷',24),'신발벽':('신발벽','신발한짝',30),
     '일자행거':('일자행거','걸이',14),'사방행거':('사방행거','걸이',16),'진열장(유리)':('진열장(유리)','소품',18),
     '시계진열장':('시계진열장','시계',24),'평대':('평대','접은옷',16),'신발평대':('신발평대','신발한짝',14),
     '포컬받침':('포컬받침','',1),'테이블(가방)':('평대','가방',5),'탈의실':('탈의실','',0),'보석카운터':('진열장(유리)','소품',20),
     '계산대':('계산대','',0),'포장계산대':('계산대','',0),'작은계산대':('계산대','',0),'신는의자':('신는의자','',0),
     '상담석':('상담석','',0),'포컬테이블':('평대','가방',4),'네스팅테이블':('이단평대','가방',6),'트렁크받침':('트렁크받침','트렁크',3),
     '스카프테이블':('평대','소품',10),'마네킹받침':('마네킹받침','마네킹',1)}
  return M[t]
stat=[]
for f in (2,3):
  fn=f'{R}/floor-{f}F.json';d=json.load(open(fn,encoding='utf-8'))
  zones={}
  for z,i in zip(d['zones'],d['zoneIDs']):zones.setdefault(i,[]).append(zpoly(z))
  doors=[(dr[0]-260,18-dr[1],dr[5],dr[3]) for dr in d['doors']]
  for p in sorted(glob.glob(f'{PLAN}/{f}층_*.json')):
    B=json.load(open(p,encoding='utf-8'));sid=B['칸']
    shop=[s for s in d['retail20'] if s['id']==sid]
    if not shop:print('없음',sid);continue
    s=shop[0];P=unary_union(zones[sid]);inner=P.buffer(-.02)
    cat=B['업종틀']+B.get('매장종류','');m=re.search(r'중심 ([\d.]+),([\d.]+)',B['배치방식'])
    dx,dy,_,dw,dr=s['door']
    out=(sin(dr),-cos(dr))
    keepout=[Point(dx-out[0]*.6,dy-out[1]*.6).buffer(.9)]  # 문 안 입구 마당
    for x,y,o,w in doors:
      if o==sid or P.buffer(.3).contains(Point(x,y)):keepout.append(Point(x,y).buffer(max(1.2,w*.5+.6)))
    keep=unary_union(keepout)
    placed=[];fixtures=[];staff={};arc={};n=0;drop=[]
    def add(t,x,y,r,W,D,H,extra=None,curved=False,soft=False):
      global n
      k,sku,cnt=kind(t,cat,extra or {})
      rr=rect(x,y,r,W,D)
      if not inner.contains(rr):drop.append((t,'밖'));return False
      if any(rr.intersection(o).area>.01 for o in placed):drop.append((t,'겹침'));return False
      if k not in('계산대','탈의실','포컬받침') and not t.startswith('포컬') and not t.startswith('벽') and t!='신발벽' and rr.intersects(keep):drop.append((t,'문앞'));return False
      n+=1;fid=f'V{n:02d}'
      if k=='마네킹받침':cnt=max(1,int((extra or {}).get('마네킹수',1)))
      fixtures.append([fid,k,round(x,3),round(y,3),round(norm(r),4),W,D,H,sku,cnt,s['fixtures'][0][10] if s['fixtures'] and s['fixtures'][0][10] else '','']);placed.append(rr if (curved or t.startswith('벽') or t=='신발벽') else rr.buffer(.04))
      if k=='계산대':
        fr=(sin(r),-cos(r));staff[fid]=[round(x-fr[0]*.75,4),round(y-fr[1]*.75,4),1]
      if curved:arc[fid]=curved
      return True
    # 1) 섬 아닌 것(벽·앞면·포컬·계산대·상담·마네킹)
    isl=[]
    for fx in B['집기']:
      g=fx.get('묶음') or ''
      if g.startswith('섬') and m:isl.append(fx);continue
      r=fx['정면각']+pi/2 if fx.get('정면각') is not None else fx['각도']
      if fx['종류']=='마네킹받침':r=dr  # 마네킹 무리는 매장 문 바깥(복도) 한 방향으로 통일
      cv=False
      if m and g=='벽':
        cx,cy=float(m.group(1)),float(m.group(2));rad=hypot(fx['x']-cx,fx['y']-cy)
        # 곡선 벽(중심에서 같은 거리, 접선 방향)이면 곡률 표시: 반지름(+ = 중심이 앞쪽)
        t=atan2(fx['y']-cy,fx['x']-cx)
        if abs(sin(norm(r-(t+pi/2))))<.12 and rad>8:cv=round(rad if cos(norm(r-(t+pi/2)))<0 else -rad,3)
      add(fx['종류'],fx['x'],fx['y'],r,fx['폭'],fx['깊이'],fx['높이'],fx,cv)
    # 2) 곡선 매장 섬: 동심원 호 줄, 접선 방향, 2~3개 묶음
    if m:
      cx,cy=float(m.group(1)),float(m.group(2))
      kinds=[];[kinds.append(fx['종류']) for fx in isl if fx['종류'] not in kinds]
      if not kinds:kinds=['진열장(유리)']
      size={fx['종류']:(fx['폭'],fx['깊이'],fx['높이']) for fx in isl}
      rs=[hypot(x-cx,y-cy) for x,y in P.exterior.coords] if P.geom_type=='Polygon' else [hypot(x-cx,y-cy) for g in P.geoms for x,y in g.exterior.coords]
      r0,r1=min(rs),max(rs);row=0;rad=r0+2.4
      while rad<r1-1.6:
        t=kinds[row%len(kinds)];W,D,H=size.get(t,(1.2,.6,1.0))
        # 이 반지름 줄의 안쪽 각도 구간
        ths=[];N=720
        for i in range(N):
          th=-pi+2*pi*i/N;q=Point(cx+rad*cos(th),cy+rad*sin(th))
          ths.append(inner.buffer(-.6).contains(q))
        segs=[];i=0
        while i<N:
          if ths[i]:
            j=i
            while j+1<N and ths[j+1]:j+=1
            segs.append((-pi+2*pi*i/N,-pi+2*pi*j/N));i=j+1
          else:i+=1
        for a0,a1 in segs:
          L=(a1-a0)*rad;grp=3 if W<=1.3 else 2;unit=grp*W+(grp-1)*.04
          k2=max(0,int((L+1.4)//(unit+1.4)))
          if k2==0:continue
          spare=L-(k2*unit+(k2-1)*1.4);s0=a0+spare/2/rad
          for g in range(k2):
            for j in range(grp):
              arcpos=s0*rad+g*(unit+1.4)+j*(W+.04)+W/2;th=arcpos/rad
              add(t,cx+rad*cos(th),cy+rad*sin(th),th+pi/2,W,D,H,{},False)
        row+=1;rad+=D+1.6
    old=len(s['fixtures'])
    s['fixtures']=fixtures;s['staff']=staff;s['shape21']={};s.pop('joint',None);s['arc24']=arc;s['hatch20']=[]
    s['vmd24']=os.path.basename(p)
    stat.append((f,sid,s['name'],old,len(fixtures),len(arc),len(drop),sorted(set(x for x in drop))[:4]))
  txt=json.dumps(d,ensure_ascii=False,separators=(',',':'))
  open(fn,'w',encoding='utf-8').write(txt)
  pk=f'{A}/packs/floor-{f}F.js';old=open(pk,encoding='utf-8').read();head=old[:old.index('=')+1]
  open(pk,'w',encoding='utf-8').write(head+txt+';\n')
for x in stat:print(x)
