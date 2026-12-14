"""Keep B5's original pguide mesh, face registration and typography live.
ACC for the rail and sensor is independent of the optional ceiling toggles.
"""
def patch_guidance(build, park, guide):
    def one(src, old, new):
        if src.count(old) != 1:
            raise ValueError(f"Single pguide anchor required: {old!r}")
        return src.replace(old, new)
    # Non-enumerable so the R5 optional ceiling extraction leaves these
    # solids in place, while the original obox/box paths remain responsible.
    build = one(build, 'const FINE=(a,m)=>',
                "Object.defineProperty(A,'guidance',{value:ACC()});const FINE=(a,m)=>")
    build = one(build, 'const ms=mkS(A.solid',
                "{const pg=mk(A.guidance,M.solid);if(pg)pg.name='pguide_sensors'}\n  const ms=mkS(A.solid")
    park = one(park, 'q.wid,.06,HC-.2,.05,\'#9aa0a6\',{blk:false,acc:A.solid,noEnds:1}',
               'q.wid,.06,HC-.2,.05,\'#9aa0a6\',{blk:false,acc:A.guidance,noEnds:1}')
    park = one(park, "HC-.3,.1,'#2b2d30',{blk:false,top:'#3a3c40',acc:A.fine}",
               "HC-.3,.1,'#2b2d30',{blk:false,top:'#3a3c40',acc:A.guidance}")
    # The 24 double-sided zone signs + 1 floor sign would occupy 3,200
    # rows vertically at 1024 wide. Same per-sign resolution on a 2048 page.
    # A valet-only floor has just one 256 x 128 count face. Its native size
    # is retained without uploading seven unused slots each time it changes.
    guide = one(guide, 'const CH=128,AWd=1024;',
                "const CH=128,AWd=st.signs.length===1&&st.signs[0].kind==='floor'?256:2048;")
    # Record what the real canvas call paints, including the colour.
    end = guide.index('st.tex.needsUpdate=true')
    start = guide.index('if(st.cv){')
    part = guide[start:end]
    if part.count('g.fillText(') != 6: raise ValueError('guide text paths changed')
    part = part.replace('g.fillText(', 'printGuide(')
    part = one(part,'const [x,y,w,h]=sg.slot;', '''const [x,y,w,h]=sg.slot;
    sg.ink=[];
    const printGuide=(text,u,v)=>{sg.ink.push({text,color:g.fillStyle,x:u,y:v});g.fillText(text,u,v)};
    ''')
    guide = guide[:start] + part + guide[end:]
    return build, park, guide
