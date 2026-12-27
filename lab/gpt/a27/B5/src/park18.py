"""R18 plan and viewer deltas. Keep the frozen R17 generator intact."""
import json
from collections import Counter

def parking18():
    def wrap(part,first,next_,replacement):
        a=part.index(first)
        return part[:a]+replacement+part[part.index(next_,a):]
    def edit(old,new):
        inject_west(old,new)
    def segment(first,next_,replacement):
        i,=[i for i,v in enumerate(parts) if first in v]
        assert parts[i].count(first)==1
        parts[i]=wrap(parts[i],first,next_,replacement)
    def plan(f):
        raw=read('../../levels/'+f+'.js')
        header,body=raw.split(']=',1)
        return header+']=',json.loads(body.rstrip(';\r\n '))
    def pack(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'))

    from cabinets18 import safety_records,safety_mesh
    def corners(p,pr):
        f=p['n']
        if f=='B2':return 0
        park=p['park']
        # The fourth original strip stops at the adjacent car bay, x269.30.
        # Share the 100 mm left stripe of the remaining row with the clear
        # path. Its outside edge is at x265.60, 1.50 m from the door face.
        moto=park['moto']
        assert [pg[0][0] for pg in moto[:4]]==[[265.55,1],[266.8,1],[268.05,1],[269.3,1]]
        del moto[0]
        assert all(abs(pg[0][0][0]-pg[0][2][0]-1.25)<1e-6 for pg in moto[:3])
        pr['objs']['이륜차칸']=[266.18,.1,-.15,0,1]
        # Face positions are on the front of each cabinet header.
        signs=[dict(t='주차 비품',x=267.08,y=1.55,z=-3.434,w=.97,kind='wall',nx=0,nz=1,fg='#ffffff')]
        if f in ('B4','B3'):
            signs.extend(dict(t='방재 비품',x=349.654,y=1.56,z=z,w=.99,kind='wall',nx=-1,nz=0,fg='#ffffff')
                          for z in (50.16,51.54))
        park['corner18']=signs
        pr['labels'].extend(signs)
        return len(signs)

    rows=[]
    fire=json.loads(read("fire18.json"))
    extra={}
    for f,(spec,marks,pr) in records.items():
        header,p=plan(f)
        surveyed=json.loads(read('parking18.json'))[f]
        if f=='B5':
            # The traffic-engine report uses zero-based source indices. Keep
            # the painted IDs of all remaining cars, including E-103.
            retired={int(i):s for i,s in surveyed['retired'].items()}
            lots=p['park']['stalls']
            assert len(lots)==len(marks['stalls'])==265
            # #6 / #60. Re-stripe E-11 to leave the corner of the return
            # wall clear. Append this bay so the existing fleet keeps its
            # indices, with E-103 still facing the same approach.
            assert surveyed['redrawn']=={'29':'E-11'} and marks['stalls'][29]['num']=='E-11'
            lots[29]['p']=[[[350.2,53.35],[350.2,50.85],[344.9,50.85],[344.9,53.35]]]
            marks['stalls'][29].update(c=[347.55,52.1],width=2.5)
            for i,s0 in enumerate(lots):
                q=marks['stalls'][i]
                if i in retired:
                    assert retired[i]==q['num'] and not q['type']
                    # Leave the crosswalk end at x284 clear at S-18.
                    island=s0['p']
                    if i==114:island=[[[max(286.20,x),z] for x,z in island[0]]]
                    p['park'].setdefault('islands',[]).append(island)
                else:s0['posted']=q['num']
            for a in [lots,marks['stalls']]:a.append(a.pop(29))
            for i in sorted(retired,reverse=True):
                i-=int(i>29)
                del lots[i],marks['stalls'][i]
            p['park']['count']=marks['counts']['stalls']=len(lots)
            bay,=[l for l in pr['labels'] if l['kind']=='paint' and l['t']=='E-11']
            bay['z']=52.1
            pr['labels']=[l for l in pr['labels'] if not (l['kind']=='paint' and (l['t'] in retired.values() or l is bay))]
        if f!='B2':
            # This card-only room is excluded from the visitor graph. Do
            # not redesign the waiting room (#8) or touch its entrance.
            by_name={o['n']:o for o in p['rooms']}
            by_name['서 큰 로비-2']['staffOnly']=True
            room=by_name['화물EV 홀']
            room.update(n='화물 대차 대기실',p=[[[[264.1,-41.6],[264.1,-47.6],[269,-47.6],[269,-41.6]]]])
            lobby=by_name['서 큰 로비']
            lobby['p']=[[[[269,-44.6],[276.9,-44.6],[276.9,-31],[268,-31],[268,-41.6],[269,-41.6]]]]
            # Remove the shortcut and duplicate 1.5 m service request.
            # Retain just the 1.8 m card door on the west staff corridor.
            p['doors']=[d for d in p['doors'] if not(d['a']==f+'-15' and d['b'] in {room['id'],lobby['id']})]
            assert [(d['p'],d['w']) for d in p['doors'] if room['id'] in (d['a'],d['b'])]==[([264.1,-45.8],1.8)]
        # The packed drawing can carry a reverse duplicate. Exclude a
        # store-to-escalator pair in either direction, preserving end landings.
        stores={r['id'] for r in p['rooms'] if r['c']=='store' or '창고' in r['n']}
        wells={c['id']+'.'+v['n'] for c in p['cores'] for v in c['parts'] if v['k']=='esc'}
        keep=lambda d:not ({d['a'],d['b']}&stores and {d['a'],d['b']}&wells)
        rejected=[d['p'] for d in p['doors'] if not keep(d)]
        assert rejected==([[270.5,-20.3]] if f=='B2' else [])
        p['doors']=list(filter(keep,p['doors']))
        for key,data in [('walls',spec),('wallAttach',pr),('labels',pr)]:
            for start,stop,new in reversed(surveyed[key]):
                data[key][start:stop]=new
        removed=(270.5,-20.3) if f=='B2' else (264.1,-43.15)
        spec['doors']=[d for d in spec['doors'] if (d['x'],d['z'])!=removed]
        if f!='B2':
            door,=[d for d in spec['doors'] if [d['x'],d['z']]==[264.1,-45.8]]
            door.update(dir=[0,1],between=['화물 대차 대기실','뒷통로(직원·물건)'])
            for key in ('의자섬','홀의자'):pr['objs'].pop(key)
        spec['wall_type_count']=dict(Counter(str(w['thick_m'])+'m/h'+str(w['height_m']) for w in spec['walls']))
        spec['door_type_count']=dict(Counter(d['type'] for d in spec['doors']))
        pr['objs'].update(surveyed['objs'])
        if f=='B5':
            j,=[i for i,l in enumerate(pr['labels']) if l['t']=='E-103' and l['kind']=='paint']
            pr['labels'].insert(j+1,bay)
        extra[f]=safety_records(p,pr,spec,fire[f])
        extra[f]+=corners(p,pr)
        rows.append(header+pack(p))
        pr['counts'].update(labels=len(pr['labels']),labelKinds=dict(Counter(x['kind'] for x in pr['labels'])),
                            wallAttach=len(pr['wallAttach']),objs=len(pr['objs']))
    edit('B5:[481,69,10,891,37,308,85,49,18,14]', 'B5:[477,68,9,893,36,303,90,47,17,13]')
    edit('B5:{stalls:259,zebras:57,stripes:296,stops:114,wall:893,sign:36,paint:302',
         'B5:{stalls:260,zebras:57,stripes:296,stops:114,wall:893,sign:36,paint:303')
    edit('classes:{일반:222,전기차:14','classes:{일반:223,전기차:14')
    edit('B4:[490,68, 9,909,35,309,96,48,17,13]', 'B4:[486,67,8,911,34,309,101,46,16,12]')
    edit('B3:[498,67, 8,1085,35,400,80,47,15,12]', 'B3:[494,66,7,1087,34,400,85,45,14,11]')
    edit('B2:[566,102,31,610,43,147,122,100,41,41]', 'B2:[565,101,30,623,43,147,134,103,41,40]')
    edit("bench:6,'소화전함':5","bench:13,'소화전함':5")
    edit("'소화전함':3,CCTV:4","'소화전함':3,bench:8,board:1,pay:3,reg:1,CCTV:4")
    edit("staff:STAFF_CAT.has(r.c),r,ix","staff:!!r.staffOnly||STAFF_CAT.has(r.c),r,ix")
    edit("const num=zn[1]+'-'","const num=s.posted||zn[1]+'-'")
    edit("privW=w=>[w.rA,w.rB]", "cartWall=w=>[w.rA,w.rB].some(r=>REG[r]?.n==='화물 대차 대기실'),privW=w=>cartWall(w)||[w.rA,w.rB]")
    edit("h:out?F.h:Math.min(F.h,2.4)","h:out?F.h:Math.min(F.h,cartWall(w)?2.7:2.4)")
    edit('stops:112,wall:909,sign:35','stops:112,wall:911,sign:34')
    edit('stops:80,wall:610,sign:43','stops:80,wall:623,sign:43')
    # A single white profile on roads, ramps, pickup lanes and the B2 bend.
    segment("arrow:'#1E9E55'", "zebra:'#A9CBE3'", "arrow:'#F4F1EA',")
    segment("function arrow(x,z,dx,dz,y,s)", "function sArrow(", """function arrowProfile18(P){
      face(A.paint,[P(-1.2,-.075),P(.55,-.075),P(.55,.075),P(-1.2,.075)],[0,1,0],COL.arrow)
      face(A.paint,[P(1.2,0),P(.55,.30),P(.55,-.30)],[0,1,0],COL.arrow)
    }
    function arrow(x,z,dx,dz,y){
      arrowProfile18((a,b)=>V3(x+dx*a-dz*b,y,z+dz*a+dx*b))
    }
    """)
    edit("arrow(x,z,s.dx,s.dz,.016,1.2)","arrow(x,z,s.dx,s.dz,.016)")
    edit("arrow(bx,bz,0,1,.018,1.0)","arrow(bx,bz,0,1,.018)")
    segment("const y=.018,P_=(a,b)=>V3(xs+dir*a,y,zc+b)", "}}};", "arrow(xs,zc,dir,0,.018)")
    ramp="face(A.paint,[AP(-1.2,-.25),AP(.3,-.25),AP(.3,.25),AP(-1.2,.25)],[0,1,0],COL.arrow);face(A.paint,[AP(1.0,0),AP(.25,.7),AP(.25,-.7)],[0,1,0],COL.arrow)"
    ip,=[i for i,v in enumerate(parts) if ramp in v]
    assert parts[ip].count(ramp)==2
    parts[ip]=parts[ip].replace(ramp,'arrowProfile18(AP)').replace('층 안 화살표와 같은 초록 모양','동일한 무광 흰색 도색')
    # Preserve the west cutaway, marble floor, four hand-posed seated
    # details and R17 desk island. Move contact shadows with each kiosk.
    segment(' // 큰 로비(서·동 이름 묶음)', ' logoSpots(H,lobs);', ' seat(H,rowLobby18(H));\n')
    edit('function lobby(H){', read('lobbies18.js')+'\nfunction lobby(H){')
    segment(' for(const [bx,bz] of [[284.2,-9.9]])',
            ' // 현금인출기·광고판', ' seats+=rowLobby18(H)\n privacyDesk18(H,X(cx),Z(cz))\n')
    # The western B5 millwork and gold trim follow the relocated equipment.
    edit("const K=draw(kit,'box'),L=draw(kit,'glow')", """const station=(fn)=>(u,y,w,h,x,d,c)=>{
   const z=u<3.1?-32.55+(u-2.70):u<4.1?-33.58+(u-3.45):u<5.3?-39.97+(u-4.65):-41.19+(u-6.35)
   kit[fn](276.85-x+(u>4.1&&u<5.3?.09:0),y,z,d,h,w,c)
 }
 const K=station('box'),L=station('glow')""")
    edit("268.932,.011,-34.43,-PI/2","275.918,.011,-33.60,PI/2")
    edit("271.969,.011,-37.395,1.377","268.333,.011,-36.37,1.377")
    edit("271.95,.011,-37.94,1.56","268.314,.011,-36.915,1.56")
    edit("271.93,.011,-36.868,1.4","268.294,.011,-35.843,1.4")
    edit("tree(271.625,-38.775,.61,false)\n tree(271.625,-35.975,2.47,false)", "")
    edit("flowers(268.44,-31.40,.475)", "flowers(268.44,-31.95,.475)")
    edit("[271.625,-38.775],[271.625,-35.975],[268.45,-40.65],[268.44,-31.40]","[268.45,-40.65],[268.44,-31.95]")
    edit("[[268.32,-33.7,.68],[268.32,-34.45,.68],[268.24,-35.65,.42],[268.18,-37.35,.82]]",
         "[[276.59,-32.55,.68],[276.59,-33.58,.68],[276.64,-39.97,.42],[276.69,-41.19,.82]]")
    # Geometry probes use the clean wall plane, not the previous free-standing offset.
    edit("deck(.03,fitted?.40:.50,.40,s*.30)","deck(.03,fitted?.40:.50,.40,s*.21)")
    edit("else deck(.86,1.8,.04,s*.13)", """else{
            const staff=z> -29&&z< -13
            const detailed=LEVEL==='B5'&&x===268&&z< -31
            deck(.86,1.8,.04,s*(staff?.13:detailed?.12:.04))
          }""")
    edit('faces=valet?13:12','faces=valet?14:12')
    edit("actual.desk++", """actual.desk++
    if(match(x-1.814,1.875,z,[0,0,-1],[0,1,0],1.56,false,'backdrop'))actual.backdrop=1""")
    safety_mesh(read,edit,segment,extra)
    # Preserve every hatch stroke. Permit access on foot to the equipment,
    # retaining the original blocked cells at posts, cabinets and walls.
    edit("if(code[k2]!==C.BLK)code[k2]=C.BLK;blk[k2]=1", """const x=cx(i),z=cz(j)
    const reach=P.corner18&&((x>257.5&&x<259.25&&z>53.7&&z<57.95)||
       (x>344.9&&x<349.50&&z>49.25&&z<52.5)||(x>266&&x<269.25&&z<-1.6&&z>-3.3))
    if(reach&&code[k2]!==C.BLK){islM[k2]=2;code[k2]=C.WALK}
    else {code[k2]=C.BLK;blk[k2]=1}""")
    # At the two ramp turnouts retain the ramp apron classification, but
    # keep every striped equipment approach out of the vehicle drive mask.
    edit("if(reg[k]===0||ramp[k])drive[k]=1","if(islM[k]===2)continue;if(reg[k]===0||ramp[k])drive[k]=1")
    edit("if(fr<0)continue;paintPoly(pg,.008,fin(COL.stall,'바닥'));",
         """if(fr<0)continue;paintPoly(pg,.008,fin(COL.stall,'바닥'));
    const west=P.corner18&&b_[0]>=265.55&&b_[2]<=269.3&&b_[3]===1;
    if(west)stamp((b_[0]+b_[2])*.5,-.91,1,0,.205,.35);""")
    edit("paintQ((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/L,(b[1]-a[1])/L,L,.08,.014,COL.line)",
         """if(west&&a[0]===b[0]&&(a[0]===b_[2]||a[0]===265.55))continue; // shared line is drawn once
    paintQ((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/L,(b[1]-a[1])/L,L,.08,.014,COL.line)""")
    edit(" cabinets18();"," cabinets18();\n"+read('corners18.js')+"\n corners18();")
    # At the B2 southeast T-junction the last 0.60 m of the north-south
    # stripe is already covered by the east-west one. Keep the walk grid,
    # trim the painted rectangle before generating its edge lines.
    edit('if(!opt.xw&&RAMPX.length)for(const x of XW)markX(x);', """if(!opt.xw&&RAMPX.length)for(const x of XW)markX(x);
  if(F.n==='B2'){
   const stem=BANDQ.find(q=>Math.abs(q[0]-342.1)<.001&&Math.abs(q[1]-43)<.001&&q[3]===1)
   const across=BANDQ.find(q=>Math.abs(q[0]-318.85)<.001&&Math.abs(q[1]-52.8)<.001&&q[2]===-1)
   if(stem&&across){
    const cut=stem[1]+stem[4]/2-(across[1]-across[5]/2)
    if(Math.abs(cut-.60)<.001){stem[1]-=cut/2;stem[4]-=cut}
   }
  }""")
    # Reference deltas are frozen independently from display-time geometry.
    return ';\n'.join(rows),'const floorSource='+json.dumps({n:pack(v) for n,v in records.items()},ensure_ascii=False,separators=(',',':'))+';'
plans,tables=parking18()
