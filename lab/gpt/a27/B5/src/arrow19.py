"""R19 #4, #13. Freeze the lane survey independently of the emitted draw calls."""
def mark_plan19():
    import json
    def pack(obj):return json.dumps(obj,separators=(',',':'),ensure_ascii=False)
    def swap(a,b,n=1):
        ids=[i for i,t in enumerate(parts) if a in t]
        assert len(ids)==1 and parts[ids[0]].count(a)==n,(a,ids)
        i=ids[0];parts[i]=parts[i].replace(a,b)
    def block(a,b,c):
        i,=[i for i,t in enumerate(parts) if a in t]
        f=parts[i].index(a)
        parts[i]=parts[i][:f]+c+parts[i][parts[i].index(b,f):]
    conf=json.loads(read('arrow19.json'))
    for f,(spec,m,pr) in records.items():
        cfg=conf[f]
        # Retain the established vehicle path. Driving must not depend on
        # mutable arrow indices when a long section loses its second arrow.
        m['driveWay18']=[m['arrowLines'][i] for i in ([7,2,10,17] if f=='B2' else [3,8,17,21])]
        assert len(cfg['lines'])==len(cfg['sections'])==(18 if f=='B2' else 23)
        m['arrowLines']=cfg['lines']
        m['sections19']=cfg['sections']
        m['arrows']=[x[:2] for x in cfg['lines']]
        if f=='B2':
            m['zebras'].append(dict(x=315.35,z=-37.1,ux=0,uz=1,L=9,W=3,sx=-1,sz=0,door=None))
            pr['objs']['발렛 꺾임 화살표']=[320.2,.02,-39,0,1]
            # White lane paint ends before the full crosswalk and stop area,
            # and before the no-entry text on the pickup side. Widths exclude
            # the 1.8 m walk strips on both sides of each bank.
            q=dict(divider=[],pickupStop=[],boarding=[],queue=[[318.75,1.25],[306.15,-38.45],[310.25,-35.75]],
                   turn=[320.2,-39,0,1],bollards=[[313.45,-41.2],[317.25,-41.2],[313.45,-33],[317.25,-33]])
            for z in [.1,2.4]:
                for a,b in [(304.75,313),(317.25,320.25),(324.5,332.5)]:
                    q['divider'].append([(a+b)/2,z,b-a,.15])
            for a,b in [(304.75,306.25),(309.85,312.65),(318.05,321.35)]:
                q['divider'].append([(a+b)/2,-37.1,b-a,.15])
            for x,z,w in [(311.95,-1.05,2.3),(311.95,1.25,2.3),(311.95,3.55,2.3),(312.15,-38.45,2.7),(312.15,-35.75,2.7)]:
                q['pickupStop'].append([x,z,.30,w-.42])
            for x,z,w in [(308.5,-1.05,1.88),(308.7,-35.75,2.28)]:
                for sign in [-1,1]:
                    q['boarding'].append([x+sign*3,z,.12,w-.12])
                    if z<-30 and sign<0:
                        for a,b in [(x-3.06,306.25),(309.85,x+3.06)]:
                            q['boarding'].append([(a+b)/2,z-w*.5,b-a,.12])
                    else:q['boarding'].append([x,z+sign*w*.5,6.12,.12])
            m['valetPaint19']=q
        m['counts'].update(arrows=len(m['arrows']),arrowLines=len(m['arrowLines']),zebras=len(m['zebras']))
    swap('const L=MARKS.arrowLines.map','const L=MARKS.driveWay18.map')
    swap("LEVEL==='B2'?[7,2,10,17]:[3,8,17,21]",'[0,1,2,3]')
    # One independent, centred profile per ramp. The spiral arrows use the
    # centreline tangent at each actual vertex, following the slope.
    swap('for(const f_ of [.2,.5,.8]){const s=L*f_,k=1.0;', 'for(const f_ of [.5]){const s=L*f_,k=1.0;')
    swap('for(let s=9;s<L-6;s+=24){const p=at_(s);', 'for(const s of [L*.5]){const p=at_(s);')
    swap('const q=at_(s+a);return V3(p.x+ux*a-uz*b,q.y+.04,p.z+uz*a+ux*b)',
         'const q=at_(s+a);return V3(q.x-q.u[1]*b,q.y+.04,q.z+q.u[0]*b)')
    # Original lane reservations still guide hump and no-entry label placement.
    # The draw takes place only once, after those independent features.
    swap('ARROWL.push([x,z,s.a[0],s.a[1],s.dx,s.dz,o]);arrow(x,z,s.dx,s.dz,.016)','')
    swap('NOENT_OUT=PK.noEntry(HX({XW,inYard,ARROWS,BUMPS:BUMPS_OUT,VNE:VALET2}),AISLE_SEG);',"""NOENT_OUT=PK.noEntry(HX({XW,inYard,ARROWS,BUMPS:BUMPS_OUT,VNE:VALET2}),AISLE_SEG);
  ARROWS.length=0
  for(let i=0;i<MARKS.arrowLines.length;i++){
    const line=MARKS.arrowLines[i], [x,z,ax,az,dx,dz]=line
    const sec=MARKS.sections19[i], b=BLOCKS_OUT[sec[0]]
    if(!b||ax!==b.a[0]||az!==b.a[1]||dx!==b.dx||dz!==b.dz||sec[1]<b.A||sec[1]>b.B) throw Error('R19 lane survey '+F.n+' '+i)
    b.n=1;b.u=[sec[1]]
    ARROWS.push([x,z]);ARROWL.push(line.slice())
    arrow(x,z,dx,dz,.016)
  }
""")
    block('const lane=(z0,z1,n,x0,x1,dir,XS)=>','{const nx_=-1;const hx=lx0+1.0',"""
  const dz0=lz1,dz1=lz1+10.5,dx1=lx0+32.3,pz1=lz0,pz0=lz0-9
  VALETR.push([lx0,dz0,dx1,dz1],Object.assign([lx0,pz0,lx1,pz1],{pick:1}))
  const Q19=MARKS.valetPaint19
  for(const typ of ['divider','pickupStop','boarding'])for(const [xx,zz,w,h] of Q19[typ])
    paintQ(xx,zz,1,0,w,h,typ==='divider'?.016:.017,COL.line)
  for(const [xx,zz] of Q19.queue)arrow(xx,zz,-1,0,.018)
  VALET2={x0:lx0,x1:lx1,z0:pz0,z1:pz1,turn:Q19.turn.slice()}
  arrow(...VALET2.turn,.018); mark('발렛 꺾임 화살표',320.2,.02,-39,0,1)
  for(const [xx,zz] of Q19.bollards){
    cyl(xx,zz,.10,0,.9,'#F2C230',{seg:12})
    for(const level of [.19,.61])cylA(A.solid,[xx,level,zz],[xx,level+.115,zz],.101,12,'#212225')
  }
  """)
    block('for(const [z0,z1,n] of [[dz0,dz1,3],[pz0,pz1-2,2]])','for(const [z0,z1] of [[dz0,dz0+.3],[pz1-.3,pz1]])','')
    swap('box(lx0,z0,lx1,z1,0,.14,COL.curb,{blk:false,top:\'#DCD6CB\'})', """for(const [x0,x1] of z0< -20?[[lx0,313.3],[317.4,lx1]]:[[lx0,xa-1.5],[xa+1.5,lx1]])box(x0,z0,x1,z1,0,.14,COL.curb,{blk:false,top:'#DCD6CB'})""")
    # Sample at the new pedestrian crossing. Restore white pedestrian edge
    # segments only outside the doorway and its complete zebra-stop envelope.
    swap('XW_OUT=XW.map(x=>','''if(VALET2&&!XW.some(q=>Math.abs(q.x-315.35)<.01&&Math.abs(q.z+37.1)<.01)){
    const q={x:315.35,z:-37.1,ux:0,uz:1,L:9,W:3,why:'발렛 라운지 ↔ B 로비',col:'#F2F0EA'}
    XW.push(q);markX(q)
  }
  XW_OUT=XW.map(x=>''')
    swap('const open_=k>=0&&(code[k]===C.BAND||code[k]===C.XWALK);','''const open_=(VALET2&&px>312.53&&px<318.17&&pz>=-42.25&&pz<=-31.85)||k>=0&&(code[k]===C.BAND||code[k]===C.XWALK);''')
    swap("paintQ(x,z,dx,dz,L,Wd,.010,fin(COL.band,'바닥'))","""if(VALET2&&Math.abs(z+46.7)<.01&&Math.abs(x-327.45)<.01){
       paintQ(325,-46.7,1,0,12,1.8,.010,'#5E7F6B')
       paintQ(333.45,-46.7,1,0,4.9,1.8,.010,fin(COL.band,'바닥'))
     }else if(VALET2&&Math.abs(z+43.7)<.01&&Math.abs(x-318.1)<.01){
       paintQ(318.1,-46.7,1,0,1.8,1.8,.010,'#5E7F6B')
       paintQ(318.1,-42.8,0,1,6,1.8,.010,fin(COL.band,'바닥'))
     }else paintQ(x,z,dx,dz,L,Wd,.010,fin(COL.band,'바닥'))""")
    swap("hex===0xf4f1ea ? .85","(hex===0xf4f1ea||hex===0xf2f0ea) ? .85")
    swap('B2:{stalls:139,zebras:40,stripes:213,stops:80,','B2:{stalls:139,zebras:41,stripes:223,stops:82,')
    swap('arrowL:valet?18:25,arrows:valet?18:25','arrowL:valet?18:23,arrows:valet?18:23')
    swap("else if(valet&&eq(y,.016)&&eq(lo,.15)&&hi>15)kind='divider';","else if(valet&&eq(y,.016)&&eq(lo,.15)&&b.w>b.d)kind='divider';")
    swap("else if(valet&&eq(y,.017)&&eq(lo,.3)&&eq(hi,3.01))kind='pickupStop';","else if(valet&&eq(y,.017)&&eq(lo,.3))kind='pickupStop';")
    swap('else if(valet&&eq(y,.016)&&eq(lo,.15)&&b.w>b.d)', 'else if(valet&&eq(y,.016)&&eq(lo,.15)&&b.w>b.d&&!eq(hi,1.75))')
    block('    for(const [z0,right,n,xx] of [[drop,south,3,','  for(const q of nav.stalls){',"""    const q19=MARKS.valetPaint19
    for(const [x,z] of q19.queue)arrow('queue',x,z,-1,0,-1.2,.55,.075,1.2,.55,.30)
    for(const typ of ['divider','pickupStop','boarding'])for(const [i,row] of q19[typ].entries())
       occupied.push(rect(typ,box(typ+' '+i,...row),eps,0x9c988f))
    const qu=[...q19.queue.map(([x,z])=>[x,z,-1,0]),nav.valet2.turn]
    for(const [x,z,u,v] of qu)occupied.push(flat('발렛 유도 '+x+','+z,x,z,u,v,2.4,.6))
    valetLane={drop:3,pickup:2,queueArrows:qu.length-1+2,turn:sets.turn.length/3,stops:sets.pickupStop.length/2,boarding:2}
  }
""")
    swap('sx,sz,W,.45),.00054,0xa9cbe3)',"sx,sz,W,.45),.00054,(valet&&eq(x,315.35)&&eq(z,-37.1))?0xf2f0ea:0xa9cbe3)")
    swap('  for(const [i,line] of MARKS.arrowLines.entries()) {',read('arrowAudit19.js')+"\n  for(const [i,line] of MARKS.arrowLines.entries()) {")
    return 'const floorSource='+pack({n:pack(v) for n,v in records.items()})+';'
tables=mark_plan19()

