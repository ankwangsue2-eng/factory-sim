"""Approved underground layouts, rooms and finishes. R18 survey kept immutable."""
def parking19():
    import json
    from collections import Counter
    pack=lambda a:json.dumps(a,ensure_ascii=False,separators=(',',':'))
    edit=inject_west
    def replace(start,stop,value):
        i,=[i for i,k in enumerate(parts) if start in k]
        a=parts[i].index(start)
        assert parts[i].count(start)==1
        b=parts[i].index(stop,a)
        parts[i]=parts[i][:a]+value+parts[i][b:]
    rows=[]
    for row in plans.split(';\n'):
        h,t=row.split(']=',1)
        p=json.loads(t)
        f=p['n']
        rooms={r['n']:r for r in p['rooms']}
        rect=lambda x0,z0,x1,z1:[[[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]]]
        if f!='B2':
            # Survey 02_안1. 56.125 m² break space plus 10 m² internal store.
            r=rooms['서 큰 로비-2']
            r.update(n='주차·발렛 직원 휴게실',c='staff',staffOnly=True,p=[[[[270.5,-19.59],[270.5,-14.3],[268,-14.3],[268,-17],[264.1,-17],[264.1,-28],[268,-28],[268,-19.59]]]])
            store=dict(r,id=f+'-19-store',n='비품 창고',p=rect(268,-23.59,270.5,-19.59))
            p['rooms'].append(store)
            p['doors'].append(dict(a=r['id'],b=store['id'],p=[268,-22.5],w=1.2))
            assert [d['p'] for d in p['doors'] if r['id'] in (d['a'],d['b'])]==[[264.1,-22.5],[268,-22.5]]
        else:
            rooms['발렛 라운지']['p']=rect(303.6,-32.6,323.2,-4)
            rooms['발렛 기사 대기실-2'].update(n='홀 연결 통로')
            for c in p['cores']:
                if c['id'] in ['E1','E2']:
                    for q in c['parts']:
                        if q['k']=='hall':
                            for v in q['p'][0][0]:
                                if v[0]==320:v[0]=323.2
            # Drop both directions of the superseded requests before cutting any wall.
            p['doors']=[d for d in p['doors'] if d['p'] not in [[320,-9.5],[320,-29.5],[323.2,-20.5],[309.78,-41.6],[317.2,-45.82],[317.2,-46.6]]]
            p['doors'] += [dict(a='B2-13',b='B2-10',p=[323.2,-20.5],w=3),dict(a='B2-14',b='corridor',p=[317.2,-46.6],w=1.8)]
            assert sum('B2-13' in (d['a'],d['b']) for d in p['doors'])==4
        rows.append(h+']='+pack(p))
    # Lobby tile is assigned on room polygons, sharing a single grid with hall polygons.
    edit("const ROOMC={mech:", "const ROOMC={lobby:COL.hall,mech:")
    edit("paintPoly(pg,.006,fin(ROOMC[o.c],park?'바닥':'바닥(후방)'))","paintPoly(pg,.006,fin(ROOMC[o.c],park?'바닥':'바닥(후방)'),A.paint,o.id==='B2-13'?6:undefined)")
    replace("for(const o of lobs){for(const pg of o.r.p){paintPoly(pg,.007","if(!OBJS['로비바닥'])","for(const o of lobs){")
    edit("stoneZone(H,X(cx),Z(cz),9.4,9.4);infoDesk","infoDesk")
    edit("const finish=westStone(B,B.build());totals.stone=finish.geometry.index.count/3","totals.stone=0 // one continuous grid, no independent limestone patch")
    replace("}else if(kind>1.5&&kind<4.5){","float fleck=hash21",read("tile19.glsl"))
    edit("vec3 stone=lobby?vec3(.815,.694,.49):wc*1.54;","vec3 stone=wc*1.54;")
    edit("float wash=.97+(lobby?.094:.035)*cos","float wash=.97+.035*cos")
    replace("if(lobby){\n          // 3300 K warm fill","vec3 wash12=","")
    # R19 #2. Preserve exterior access, fit a separate internal store and eliminate the two public benches.
    replace("  // #8 is deferred.","  freightBay18(H)", "  staffRoom19(H)\n")
    edit("function rowLobby18(H){",read("staff19.js")+"\nfunction rowLobby18(H){")
    # R19 #10, #11, #13.
    edit("const PAL={ivory:", "const PAL={bronze19:'#6E5A45',rug19:'#6E6358',rugEdge191:'#B9AE9C',runner19:'#3A3835',warm19:'#FFD9A8',tile19:'#C9B497',seam19:'#B49F82',ivory:")
    edit("const escHallLobby=(rA,rB)=>{if(rA<0||rB<0)return false;", "const escHallLobby=(rA,rB)=>{if(rA<0||rB<0||[rA,rB].some(k=>REG[k].id==='B2-13'))return false;")
    edit("const WSEG=[],WALLQ=[];", "const WSEG=[],WALLQ=[];\n"+read("walls19.js")+"\n")
    edit('w.segs=segs;w.cuts=cuts}', 'w.segs=segs;w.cuts=cuts;trim19(a,dx,dz,w)}')
    edit('if(u1-u0<.03)continue;const um=(u0+u1)/2,mx=a[0]+dx*um+nx*w.side*w.t/2,mz=a[1]+dz*um+nz*w.side*w.t/2;', 'if(u1-u0<.03)continue;const um=(u0+u1)/2;let mx=a[0]+dx*um+nx*w.side*w.t/2,mz=a[1]+dz*um+nz*w.side*w.t/2;if(Math.abs(mz+20.5)<.001&&Math.abs(u1-u0-15)<.001&&Math.abs(Math.abs(mx-300)-25.6)<.001)mx=mx<300?274.5:325.5;')
    edit('h:out?F.h:Math.min(F.h,cartWall(w)?2.7:2.4)', 'h:out||fireWall19(mx,mz)?F.h:Math.min(F.h,cartWall(w)?2.7:2.4)')
    edit('Math.abs(r.h-(cart?2.7:r.v<16?plan.h:Math.min(plan.h,2.4)))', 'Math.abs(r.h-(cart?2.7:r.v<16||(LEVEL!==\'B2\'&&Math.abs(r.x-270.6)<.01&&r.z<-14.3&&r.z>-23.59)?plan.h:Math.min(plan.h,2.4)))')
    before='if(/창고|보관/.test(nm)){const R1='
    for i,k in enumerate(parts):parts[i]=k.replace(before, 'if(nm==="비품 창고"||nm==="주차·발렛 직원 휴게실")continue;if(/창고|보관/.test(nm)){const R1=')
    edit("fv0=A.solid.p.length/3;if(park){/* 주차층", "fv0=A.solid.p.length/3;if(wall19(mx,mz,dx,dz,u1-u0,w.t,WHL,gm,(g[2]||g[3])?0:CS/2,w,fvg)){}else if(park){/* 주차층")
    edit("const two=D>=2.4+1.9", "const two=!['B2-13','B2-14'].includes(lob.id)&&D>=2.4+1.9")
    edit("if(!lob||!cor)return false;","if(!lob||(!cor&&!(d.a==='B2-13'&&d.b==='B2-10')))return false;if(d.a==='B2-13'&&d.b==='B2-10'){ox=1;oz=0}")
    edit("doorMat(H,d,lob,dx,dz,ix,iz,two?DV:0);","if(lob.id==='B2-13'||lob.id==='B2-14')threshold19(H,d,lob,dx,dz,ix,iz);else doorMat(H,d,lob,dx,dz,ix,iz,two?DV:0);")
    edit("function doorMat(H,",read("threshold19.js")+"\nfunction doorMat(H,")
    edit("const q=[lc[0]-dx*s*(hw/2-.18)+ox*.03,lc[1]-dz*s*(hw/2-.18)+oz*.03];", """if(d.a==='B2-14')for(const h of [1,1.5])obox(lc[0],lc[1],dx,dz,hw-.07,.012,h-.026,.052,'#F2C200',{acc:aS,blk:false});
   const q=[lc[0]-dx*s*(hw/2-.18)+ox*.03,lc[1]-dz*s*(hw/2-.18)+oz*.03];""")
    edit("RUG='#6E6358',RUGB='#B9AE9C'", "RUG=PAL.rug19,RUGB=PAL.rugEdge191")
    replace("  // ⓪ 라운지 바닥", "   cyl(ix,iz,1.35",read('runner19.js'))
    edit("mark('라운지마루',","mark('라운지석재',")
    edit("yb-.002,'#FFF6EA'", "yb-.002,'#FFE2B8'")
    edit("2.329,'#FFF6EA'", "2.329,'#FFE2B8'")
    edit("box(cx0+.4,z0,cx0+.75,z1,0,.1,PAL.dstone", "box(cx0+.75,z0,cx0+.764,z1,.075,.022,PAL.warm19,{blk:false,acc:A.glow});box(cx0+.4,z0,cx0+.75,z1,0,.1,PAL.dstone")
    # R19 B2. Trim back faces to the 50 mm half-width plinth and a 2 mm
    # reveal. Customer-facing surfaces, product positions and floor marks stay put.
    for a,b in [
        ("fx+.04,z0,wx-.02,z1,0,.1,DK","fx+.04,z0,wx-.052,z1,0,.1,DK"),
        ("fx,z0,wx-.02,z1,.1,.82,PAL.walnut","fx,z0,wx-.052,z1,.1,.82,PAL.walnut"),
        ("fx-.04,z0-.03,wx-.02,z1+.03,.92","fx-.04,z0-.03,wx-.052,z1+.03,.92"),
        ("wx-.08,z0+.3,wx-.01,z1-.3","wx-.08,z0+.3,wx-.052,z1-.3"),
        ("wx-.3,z0+.4,wx-.01,z1-.4","wx-.3,z0+.4,wx-.052,z1-.4"),
        ("box(mx-.34,mz-.7,mx,mz+.7","box(mx-.34,mz-.7,mx-.032,mz+.7"),
        ("box(bx,z0,bx+.5,z1,0,.06,DK","box(bx+.032,z0,bx+.5,z1,0,.06,DK"),
        ("box(bx,z,bx+.5,z+.05,.06,1.9","box(bx+.032,z,bx+.5,z+.05,.06,1.9"),
        ("box(bx,z0,bx+.03,z1,.06,1.9","box(bx+.032,z0,bx+.062,z1,.06,1.9"),
        ("box(bx,z0+.05,bx+.5,z1-.05,y,.04","box(bx+.032,z0+.05,bx+.5,z1-.05,y,.04"),
        ("box(bx,z0,bx+.5,z1,1.96,.04","box(bx+.032,z0,bx+.5,z1,1.96,.04")
    ]: edit(a,b)
    # Use the floor vertex-color pipeline for the weave; avoid treating fabric as dark wood.
    edit("const rug=(x0,z0,x1,z1)=>{flat(A.solid,x0,z0,x1,z1,.008,RUGB);flat(A.solid,x0+.12,z0+.12,x1-.12,z1-.12,.012,RUG)};",
    """const weave19=(x0,z0,x1,z1,y,c)=>face(A.paint,[V3(x0,y,z0),V3(x1,y,z0),V3(x1,y,z1),V3(x0,y,z1)],[0,1,0],c,7);
  const rug=(x0,z0,x1,z1)=>{weave19(x0,z0,x1,z1,.0095,RUGB);weave19(x0+.12,z0+.12,x1-.12,z1-.12,.011,RUG)};""")
    # 1.2 m clear opening against a .25 m grid: retain the two cells 0.025 m past
    # its edges when > 40% of their width lies inside the opening. No geometry change.
    edit('  {const hl=d.w/2,hw=.3;const r=Math.abs(dx)*hl+', '  {const hl=d.w/2+(d.b.endsWith("-19-store")?.1001*CS:0),hw=.3;const r=Math.abs(dx)*hl+')
    edit('if(code[k]!==C.NONE)code[k]=C.LINK}}}', 'if(code[k]!==C.NONE){if(d.b.endsWith("-19-store"))blk[k]=0;code[k]=C.LINK;}}}}')
    # Survey deltas are captured independently from the data used to draw.
    if (s/'survey19.json').exists():
        exec(read('audit19.py'),dict(s=s,read=read,edit=edit,records=records,parts=parts))
    return ';\n'.join(rows),'const floorSource='+json.dumps({n:pack(v) for n,v in records.items()},ensure_ascii=False,separators=(',',':'))+';'
plans,tables=parking19()

