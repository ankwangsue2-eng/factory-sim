"""R18 wall-mounted basement fire equipment. Used by park18.py."""
def safety_records(p,pr,spec,fire):
    f=p['n']
    valet=f=='B2'
    p['park']['fire18']=fire
    # Match the shifted cabinet centre lines to full wall returns.
    def reposition(x,z):
        if x>342 and 37<z<39:z=38.48
        if valet and 320.6<x<321.1 and -48<z<-47:x=321.2
        return x,z
    for r in pr['wallAttach']:
        if r['n']=='소화전함':r['x'],r['z']=reposition(r['x'],r['z'])
    for r in pr['labels']:
        if r['t'] not in ('소화기','소화전') or r['kind']!='wall':continue
        r['x'],r['z']=reposition(r['x'],r['z'])
        if r['y']==.5:r['y']=1.49
        elif r['y']==1.4:r['y']=1.31
    pr['objs']['소화전함'][2]=38.48
    if valet:
        pr['objs']['소화기']=[264.2,.86,41.15,1,0]
        pr['objs']['현금인출기'][0]=294.17
        for label in pr['labels']:
            if label['t']=='주차 위치 확인 · 정산' and label['z']==-5.6:
                label.update(x=323.2-3.6,z=-4.05-.26-.125-.008,nx=0,nz=-1)
        pr['objs']['정산기']=[319.6,1.1,-4.31,0,-1]
    test=fire['test']
    assert test['walkingMaxM']<20 and test['hydrantMaxM']<25 and test['pedestrianMisses']==0
    for x,z,nx,nz,column,index,hydrant in fire['points']:
        if column==2:continue
        if column:
            poly=p['park']['cols'][index]
            u,v=zip(*poly)
            sx=(min(u)+max(u))/2+nx*(max(u)-min(u))/2
            sz=(min(v)+max(v))/2+nz*(max(v)-min(v))/2
            assert abs(x-sx)+abs(z-sz)<.001
        else:
            w=spec['walls'][index]
            u=x-w['cx'];v=z-w['cz']
            assert abs((u*nx+v*nz)-w['thick_m']/2)<.001 and abs(u*nz-v*nx)+.34<=w['length_m']/2+.001
        width=.38 if column or not hydrant else .68
        kinds=[('소화기',1.486,width-.03)]
        if hydrant:kinds.append(('소화전',1.252,width-.064))
        for t,y,ww in kinds:
            pr['labels'].append(dict(t=t,x=round(x+nx*.036,6),z=round(z+nz*.036,6),y=y,w=ww,kind='wall',nx=nx,nz=nz,fg='#ffffff',small=1))
    assert sum(l['t']=='소화기' for l in pr['labels'])==test['total']
    return sum(1+h for *_,k,i,h in fire['points'] if k!=2)

def safety_mesh(read,edit,segment,extra):
    edit("watt('소화전함',c[0],c[1],dx,dz,.4);","""if(c[0]>342&&c[1]>37&&c[1]<39)c[1]=38.48;
    if(F.n==='B2'&&c[0]>320.6&&c[0]<321.1&&c[1]<-47)c[0]=321.2;
    watt('소화전함',c[0],c[1],dx,dz,.4);""")
    edit("z:c[1]+oz*.045,y:.5,w:.5","z:c[1]+oz*.045,y:1.49,w:.5")
    edit("z:c[1]+oz*.045,y:1.4,w:.56","z:c[1]+oz*.045,y:1.31,w:.56")
    edit("neighbor('소화전',1.4,.06)","neighbor('소화전',1.31,.06)")
    edit("const gl=[c[0]+ox*.05,1.68+.32,c[1]+oz*.05]","const gl=[c[0]+ox*.025+dx*.28,2.0,c[1]+oz*.025+dz*.28]")
    segment("/* 소화기 2(제어반 옆·문 쪽 벽 아래"," function cylA0(", """mark('소화기',264.2,.86,41.15,1,0)}
 """)
    segment("{const ex=fr.W3(Math.max(.25,u0-.35),.12,0)", "\n }", "")
    edit("atm(H,X(294.5),Z(-33.6),-1,0)","atm(H,X(294.55),Z(-33.6),-1,0)")
    edit("x:kx+.26,z:kz,dx:0,dz:1,nx:-1,nz:0","x:kx,z:-4.05,dx:1,dz:0,nx:0,nz:-1")
    edit("if(nav3d){group=new T.Group();group.name='dept_'+F.n;",read("fire18.js")+"\n cabinets18();\n if(nav3d){group=new T.Group();group.name='dept_'+F.n;")
    edit("const [walls,doors,staff,wall,sign,paint,attached,objs,sidePlates,cards]={","const [walls,doors,staff,baseWall,sign,paint,attached,objs,sidePlates,cards]={")
    inc=str(extra).replace("'",'"')+"[LEVEL]"
    edit("  check('문 종류 수량',","  const wall=baseWall+"+inc+"\n  check('문 종류 수량',")
    edit("function auditMarks(game,", "floorInkSpec.wall+="+inc+"\nfunction auditMarks(game,")
    edit("window.quality={angleSnaps,level:LEVEL,", "window.quality={angleSnaps,level:LEVEL,fire18:plan.park.fire18.test,")
