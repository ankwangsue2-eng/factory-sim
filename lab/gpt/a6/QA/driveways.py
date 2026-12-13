"""Slow right-turn feasibility. This is an offline swept-body test, not a
simulation of gate service, a traffic merge, or an added vehicle in the scene.
Run with Python 3, no third-party packages.
"""
from pathlib import Path
from hashlib import sha256
import math, re, json

qa=Path(__file__).resolve().parent
src=qa.parent/'src'
sources={}
def read(name):
    b=(src/name).read_bytes()
    sources[name]=sha256(b).hexdigest()
    return b.decode('utf-8-sig')

yard=json.loads(read('source/외부_yard.json'))
code=read('source/dept_yard.js')
road=read('road.js')
traffic=read('traffic.js')
guide=read('../B5/src/guidance.js')
def nums(pattern,s):
    return tuple(map(float,re.search(pattern,s).groups()))
half,width=nums(r'const half=([.\d]+),halfWidth=([.\d]+)',traffic)
axle,basementRadius=nums(r'axle=([.\d]+),radius=([.\d]+)',guide)
edge,laneWidth=nums(r'north=([.\d]+),.*?\n(?:.*\n)*?  const dir=lane<4\?-1:1,z=north\+([.\d]+)\*',traffic)
assert 'flat(asphalt,X0,75.5,X1,88.5' in road and edge==75.5 and laneWidth==3.25
assert 'if(side<0&&drives.some(([l,r])=>a>=l&&b<=r))continue' in road
assert 'rbox(SOL,g.x,g.z,ux,uz,L2,.5' in code and 'at(L2-1.1,.25)' in code
assert 'at(L2-1.1,3.2)' in code and 'rx=-Hz,rz=Hx' in code
assert 'cyl(SOL,x,z,.104,' in code and 'cyl(SOL,x,z,.28,' in code
assert len(yard['ENTR'])==2 and len(yard['BOLLS'])==184 and len(yard['LAMPS'])==40
signs=[tuple(map(float,v)) for v in re.findall(r"\[([.\d]+),([.\d]+),'[서동]',(?:80|40)\]",code)]
fees=[tuple(map(float,v)) for v in re.findall(r"sign\(([.\d]+),([.\d]+),0,1,.9,1.25,Y0\+1.0,'요금'",code)]
assert len(signs)==len(fees)==2

step=.002
# Use the original rectangular car with the same axle offset on both routes.
# Radius is a trajectory parameter, not a vehicle or driveway dimension.
# No minimum turning radius is specified for outdoor vehicles in v2.
def test(name,entrance,radius,approachOffset,gateOffset):
    startZ=edge+laneWidth/2+approachOffset
    bound=step*.5*(1+math.hypot(half+axle,width)/radius)
    x,z=entrance['x'],entrance['z']
    gate=next(g for g in yard['GATES'] if g['x']==x and g['ax']=='z')
    assert gate['tin']==-1 and gate['kind']=='손님'
    strip=next(l for l in yard['LANES'] if l['z1']==z and l['x0']<x<l['x1'])
    a,b,h,c=nums(r"\[([.\d]+),([.\d]+),([.\d]+),([.\d]+),'"+name+r"'\]",road)
    assert (a,b,h,z)==(strip['x0'],strip['x1'],yard['Y0'],73) and b<=c
    # Conservatively restrict even the flared west driveway to its narrowest
    # 7 m rectangle. Kerbs are forbidden regions beyond its two edges.
    boxes=[]
    def rect(tag,x0,x1,z0,z1):
        boxes.append((tag,(x0+x1)*.5,(z0+z1)*.5,(x1-x0)*.5,(z1-z0)*.5))
    def post(tag,X,Z,u,v):
        rect(tag,X-u,X+u,Z-v,Z+v)
    rect('left kerb',a-50,a,strip['z0'],edge)
    rect('right kerb',b,b+50,strip['z0'],edge)
    rect('adjacent lane',a-50,b+50,edge+laneWidth,edge+laneWidth+10)
    gz=gate['z']
    L=gate['L']/2
    post('island',x,gz,.5,L)
    for d in [1,-1]:
        # Both closed arms, including the full width of the coloured bands,
        # outer support, and the island-mounted sensor/payment hardware.
        zz=gz-d*(L-1.1)
        post('barrier',x+d*1.90,zz,1.5,.04)
        post('support',x+d*3.2,zz,.05,.05)
        post('terminal',x+d*.24,gz-d*(L-2.6),.30,.40)
    for key,u in [('BOLLS',.104),('LAMPS',.28)]:
        for X,Z,*_ in yard[key]:post(key,X,Z,u,u)
    for X,Z in signs:post('entrance sign',X,Z,.78,.08)
    for X,Z in fees:post('fee sign',X,Z,.45,.11)
    # Rectangle vs. oriented rectangle SAT. Positive maximum separation
    # lower-bounds distance. Exclude remote boxes with >2 m clearance.
    endX=x+gateOffset
    endZ=gz-(L-1.1)+.04+.50+half
    cx,cz=endX+radius,startZ-radius
    straight=cz-endZ-axle
    assert straight>=0
    boxes=[v for v in boxes if v[1]+v[3]>=endX-7 and v[1]-v[3]<=cx+14
           and v[2]+v[4]>=endZ-7 and v[2]-v[4]<=startZ+7]
    minima={}
    poses=0
    def check(X,Z,u,v):
        nonlocal poses
        poses+=1
        X+=axle*u
        Z+=axle*v
        for tag,ox,oz,w,d in boxes:
            dx,dz=X-ox,Z-oz
            sep=max(abs(dx)-half*abs(u)-width*abs(v)-w,
                    abs(dz)-half*abs(v)-width*abs(u)-d,
                    abs(dx*u+dz*v)-half-w*abs(u)-d*abs(v),
                    abs(dx*v-dz*u)-width-w*abs(v)-d*abs(u))
            minima[tag]=min(minima.get(tag,100),sep)
    n=math.ceil(8/step)
    for i in range(n+1):check(cx+8-8*i/n,startZ,-1,0)
    n=math.ceil(radius*math.pi/2/step)
    for i in range(n+1):
        t=i*math.pi/2/n
        u,v=-math.cos(t),-math.sin(t)
        check(cx+radius*v,cz-radius*u,u,v)
    n=math.ceil(straight/step)
    for i in range(n+1):check(endX,cz-straight*i/n,0,-1)
    clearance=min(minima.values())-bound
    return dict(name=name,entrance=entrance,gate=gate,apron=[a,b,h,c],
        rearAxleArc=[cx,cz,radius],stopCentre=[endX,round(endZ,4)],
        startZ=startZ,maximumUnsampledMotion=round(bound,7),
        idealBicycleSteerDegrees=round(math.degrees(math.atan(2*axle/radius)),2),
        noseToClosedArm=.5,turn='-X to -Z',poses=poses,nearbyBoxes=len(boxes),
        sampledSeparation={k:round(v,5) for k,v in minima.items()},
        continuousLowerBound=round(clearance,5),passed=clearance>0)

west,east=yard['ENTR']
runs=[test('west',west,basementRadius,.22,1.72),test('east',east,2.40,.405,2.325)]
# The west manoeuvre does not clear the different east island. Retain its
# rejection as a negative control to expose the tighter steering requirement.
rejected=test('east',east,basementRadius,.22,1.72)
assert rejected['sampledSeparation']['island']<0
report=dict(passed=all(r['passed'] for r in runs),units='m',sha256=sources,
    scope='Unoccupied westbound outer lane to 0.50 m before each closed customer arm. Geometric feasibility only.',
    car=[half*2,width*2],rearAxleOffset=axle,outerLane=[edge,edge+laneWidth],
    maxRearAxleStep=step,runs=runs,rejectedWestPathAtEast=rejected)
(qa/'driveways.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps(runs,ensure_ascii=False))
if not report['passed']:raise SystemExit(1)
