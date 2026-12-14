"""Keep the source generator's exact door faces and hardware, but batch
moving leaves separately before the static mesh splitter discards ownership."""


def patch(build, park):
    def replace(source, old, new):
        count = source.count(old)
        if count != 1:
            raise ValueError(f"Door generator hook count {count}: {old!r}")
        return source.replace(old, new, 1)

    # Capture the tail of each material accumulator for each moving part. All
    # navigation stamping, labels, fixtures, thresholds and jambs stay intact.
    marker = 'const nav3d=!opt.navOnly;'
    build = replace(build, marker, marker + """
 const leavesB5=[];
 function doorCapture(meta,fn){
   if(!nav3d||!['B5','B4','B3','B2'].includes(F.n)){fn();return}
   const banks=Object.entries(A), start=banks.map(([,a])=>a.p.length/3);
   fn();
   const parts=[];
   banks.forEach(([key,a],i)=>{
     const n=start[i];
     if(a.p.length===n*3)return;
     parts.push({key,p:a.p.splice(3*n),c:a.c.splice(3*n),n:a.n.splice(3*n),
       ti:a.ti.splice(n),u:a.u.splice(2*n)});
   });
   if(parts.length)leavesB5.push({...meta,parts});
 }
""")
    build = replace(build, 'const HX=o=>Object.assign({zebra,', 'const HX=o=>Object.assign({doorCapture,zebra,')
    # nav.wseg rounds directions to three decimals. Keep the unrounded wall
    # basis for debug vertex probes, without altering the published records.
    build = replace(build, 'return{group,nav,labels:LABELS,stat,', 'return{group,nav,wallBasis:opt.full?WSEG:null,leaves:leavesB5,labels:LABELS,stat,')

    def wrap(src, first, last, meta, hook='doorCapture'):
        start=src.index(first)
        stop=src.index(last,start)+len(last)
        return src[:start]+hook+'({'+meta+'},()=>{'+src[start:stop]+'});'+src[stop:]

    q = 'p:d.p,dx,dz,ox,oz,w:d.w,'
    park = wrap(park,'obox(lc[0],lc[1],dx,dz,hw-.03,.05,0,.06', '1.05,q[1],ox,oz,.03,.5,.02,PAL.steel)',
                q+"k:'auto',s,off", 'H.doorCapture')
    build = wrap(build,'obox(d.p[0]+dx*hw/2*s,d.p[1]+dz*hw/2*s,dx,dz,hw-.02,.05,0,HD,',
                 "fin(PAL.steel,'문'),{blk:false});",q+"k:'ev',s")
    build = wrap(build,'obox(d.p[0]+ox*.04,d.p[1]+oz*.04,dx,dz,.02,.02,0,HD,',"{blk:false});",q+"k:'ev',s:1,seam:true")
    leaf = "obox(d.p[0]-ox*.02,d.p[1]-oz*.02,dx,dz,d.w-.04,.05,0,HD-.02,"
    build = wrap(build,leaf,"},'fire')}",q+"k:'fire',off:-.02")
    build = wrap(build,leaf+"fin(COL.wall,'문'),{blk:false,noTop:1","},'staff')",q+"k:'staff',off:-.02")
    build = wrap(build,'obox(c[0],c[2],dx,dz,d.w-.02,.045,.01,HD-.03,WN,',
                 "h:.27,kind:'wall',nx:ox,nz:oz,fg:PAL.charcoal,g:1})",q+"k:'wc',off:wc0")
    # Animate the original 20 cabin doors with the game's hinge positions.
    # Start captures with the leaf closed and restore the original 70 deg
    # pose for the one-in-three doors marked open.
    build = replace(build,'const ang=open?70*Math.PI/180:0,du=Math.cos(ang)', 'const ang=0,du=Math.cos(ang)')
    build = wrap(build,'obox(mid[0],mid[1],(dr1[0]-dr0[0])/dl,', "busy?'#C9574A':'#7FC79A'/* 허용 빛(기준.json 차분한 표시등) */)}",
                 "k:'cabin',p:mid,pivot:dr0,initial:open,sign:ax==='x'?-back:back,w:DW")
    return build, park
