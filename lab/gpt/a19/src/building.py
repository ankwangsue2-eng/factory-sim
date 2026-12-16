"""Assemble R6 using the unmodified game facade, yard-prepared geometry and embedded artwork."""
from base64 import b64encode
from hashlib import sha256
from pathlib import Path

BASE = Path(__file__).resolve().parent
ART_SHA256 = "18b851de98a5ae9a310839e72ca2d101032df36a43b8ca85ddcc0d96a1114bab"
FACADE_LOGO = "025187ff51bedbb169f248a9b97428dea82b358bc4cbcb792fe84f0253618c36"


def generate() -> str:
    lines = (BASE / "source" / "jyp.js").read_text(encoding="utf-8").splitlines()
    art = (BASE / "source" / "onyvere_billboard.jpg").read_bytes()
    if sha256(art).hexdigest() != ART_SHA256:
        raise ValueError("Unexpected ONYVERE artwork. Use the original JPEG from assets/img.")
    glyphs = (BASE / "facade_logo.png").read_bytes()
    if sha256(glyphs).hexdigest() != FACADE_LOGO:
        raise ValueError("Incorrect day/night exterior logo atlas")
    logo_src = b64encode(glyphs).decode("ascii")
    fnv = 2166136261
    for value in art:
        fnv = ((fnv ^ value) * 16777619) & 0xffffffff

    def game(start, end):
        return "\n".join(lines[start - 1:end]) + "\n"

    def part(name):
        return (BASE / ("facade_" + name + ".js")).read_text(encoding="utf-8") + "\n"

    assert "function wall(" in game(134, 134) and "function facadeShop(" in game(437, 437)
    assert "const posterText=" in game(368, 368) and "D.trees=D.trees.filter" in game(229,229)
    # Split the two original functions named vcPush in the same game scope
    # so that roofParts emits its full mesh, including all 3 strokes of H.
    roof = game(242, 281).replace("vcPush", "roofPush")
    # prepareYard must precede this routine. Keep all post-fixJyp planters
    # and both regenerated lawns. The original game leaves turf below woodceil.
    prisms = (game(230, 241)
              .replace("let g=prismGeo(p,full);", "let g=prismGeo(p,full);finishPrism(g,p);")
              .replace("A={tb:Acc()", "A={lawn:Acc(),tb:Acc()")
              .replace("addGeo(A.plaza,g,null,true)", "addGeo(A.plaza,g,LC('#ffffff'),true)")
              .replace("if(full&&(p.m", "if(full&&p.m==='grass2')addR(A.lawn,g,null,true,gt);else if(full&&(p.m")
              .replace("mesh(toGeo(A.tb)", "mesh(toGeo(A.lawn),MAT.grass,par);mesh(toGeo(A.tb)"))
    props = (game(284, 284) + game(299, 299)
             + " const tset=outdoorSet(box),bench=outdoorBench(box);\n" + game(302, 316).replace(" furniture(par);", " /* Existing courtyard furniture removed in R11. */")).replace(
        "inst(bench,", "trace.benches=bs.length;trace.benchPoints=bs;inst(bench,"
    ).replace("inst(tset,", "trace.tables=sets.length;trace.deckSets=sets;inst(tset,")
    shops = ((game(391, 395) + part("display") + game(402, 463))
             .replace("ringStrip(Gl,s0,s1,y0,y1,.03);", "trace.windows++;ringStrip(Gl,s0,s1,y0,y1,.03);")
             .replace("function doorGlass(B,Lp,Gl,Dr,D){", "function doorGlass(B,Lp,Gl,Dr,D){trace.glassDoors++;")
             .replace("function doorSteel(B,D,Gl){", "function doorSteel(B,D,Gl){trace.steelDoors++;"))
    shops=shops.replace("else if(q===1){", "else if(q===1){window.CINEMA?.display(i+1,at(sm,Dp-.14));")
    # R14. Recut the original case, opening, light, glass and the two stone
    # returns as a single assembly. Never cover a conflicting wall or stair.
    shops=(shops.replace('const n=Math.ceil((s1-s0)/.5);const R=[];', 'const Dp=ANS_BAYS14[i].depth,n=Math.ceil((s1-s0)/.5);const R=[];')
           .replace('DR=DRESS[(i>>1)%3];', 'DR=DRESS[(i>>1)%3],fit=Math.min(1,(s1-s0-.84)/(q===0?3.6:q===1?3.5:3.2));')
           .replace('at(sm+o,','at(sm+o*fit,'))
    # The fitted chord is shared by the lining, cut-out, leaf and retail
    # partition. Keep the original objects, including their podiums, together
    # in one live batch. They must not be welded into the static shell.
    shops=(shops.replace('function facadeShop(par){',
                         'function facadeShop(par){const rack=window.Show18.build(Acc(),toGeo,f4,vcGeo,VC,mannequin,bag,plinth);')
           .replace(game(443,443).strip(),'let m;')
           .replace(game(448,448).strip(),'rack.back(i,B,R,ACC[i%3]);')
           .replace('mannequin(B,','rack.mannequin(i,')
           .replace('plinth(B,','rack.plinth(i,')
           .replace('bag(B,','rack.bag(i,')
           .replace('mesh(toGeo(B),FMAT.box,par);','rack.finish();mesh(toGeo(B),FMAT.box,par);'))
    assert 'rack.back(' in shops and shops.count('rack.finish()')==1 and shops.count('rack.bag(i,')==2
    # start outside199
    # Apply 1F overrides without changing the upstream CAD or its file hash.
    storefront199=game(344,378)
    def splice199(source,a,b,replacement):
        i=source.index(a);j=source.index(b,i)
        return source[:i]+replacement+source[j:]
    storefront199=splice199(storefront199,'const SHOP_WIN=', 'const WIN_Y0=', 'const SHOP_WIN=window.R199Facade.cases.map(([id,b,x,z])=>[x,z]);\n')
    storefront199=splice199(storefront199,'/* 1층 바깥문 = docs/', 'const DOOR_FY=', 'const SHOP_DOOR=window.R199Facade.doors;\n')
    storefront199=storefront199.replace("SHOP_WIN.map(c=>{const m=ringS(...SIM2D(...c));return[m-WIN_W/2,m+WIN_W/2]})","ANS_BAYS14.map(({s0,s1})=>[s0,s1])")
    shops=splice199(shops,'function doorGlass(', 'function doorSteel(', part('side199'))
    shops=shops.replace("if(a1-a0<.05)continue;const bb=","if(f||a1-a0<.05)continue;const bb=")
    shops=shops.replace("trace.steelDoors++;","trace.steelDoors++;sill199(B,D,.2,1.06);")
    shops=shops.replace("s0-.08,s1+.08","s0-.026,s1+.026")
    shops=shops.replace("ringStrip(Gl,s0,s1,y0,y1,.03);","ringStrip(Gl,s0,s1,y0,y1,-.20);")
    shops=shops.replace("i%3,sm=", "(ANS_BAYS14[i].store===6?1:2),sm=")
    shops=shops.replace("jw=.45,cd=1.6", "jw=.18,cd=1.6")
    shops=splice199(shops, 'winS().forEach(([s0,s1])=>{const fw=.25', 'rack.finish();mesh', part('frames199'))
    shops=shops.replace("rack.finish();mesh","slider199.install();rack.finish();mesh")
    # end outside199
    signs = (game(464, 475)
             .replace("hh=w*.125;", "hh=w*.125;trace.logos.push({X,Z,y,w,s});")
             .replace("JYP.stat.media={", "JYP.stat.media={range:[a0,a1],frame:[FW,FD],angles:[angOf(a0),angOf(a1)],elevations:[Y0,Y1],"))
    return finish17("".join([
        part("fit")+";\n",
        "async function buildBuilding(){\nconst D=window.JYP_DATA, JYP={stat:{}},ST=JYP.stat;\n",
        "const compact=window.boot?.mobile??(typeof phone!=='undefined'&&phone);\n",
        f"const artBytes={len(art)},artHash={fnv},artSHA='{ART_SHA256}';\n",
        f"const faceLogo=new Image();faceLogo.src='data:image/png;base64,{logo_src}';\n",
        game(14, 14), game(20, 44), "await checkpoint('stone');\n",game(45,64),
        game(73, 80), game(83, 83), game(93, 93),game(112, 136), part("wall"), game(154, 229).replace(
            "lining(G.l);", "lining(G.l);sealArch(G.l);rimBehind(G.g);"
        ).replace(
            # R14. The original decorative wood quad spans the opening left
            # in foyer.js. Split its UVs at the same returns on both sides,
            # retaining the original passage extents and upper lintel.
            "quad(acc,[x,0,-yo],[x,0,-yi],[x,PS.h,-yi],[x,PS.h,-yo],N,N,yo,yi,0,PS.h)",
            """const edge=window.CINEMA.gate14;
            const face=(a,b,h)=>{if(b>a)quad(acc,[x,h,-a],[x,h,-b],[x,PS.h,-b],[x,PS.h,-a],N,N,a,b,h,PS.h)};
            const lo=edge.center-edge.r,hi=edge.center+edge.r;
            face(yo,lo,0);face(lo,hi,edge.headroom+.35);face(hi,yi,0)"""
        ), part("joints"),
        storefront199, part("finish"), part("media"),
        part("atrium").replace("__ATRIUM_NOTES__", (BASE/"source/확정_배치.json").read_text(encoding="utf-8-sig")),
        prisms, roof, part("details"), props, shops,
        signs, game(480, 480).replace("prisms(g,full", "finishRoof(vc);prisms(g,full"),
        game(486, 487), part("verify"), part("check"), part("assemble"), "}\n"
    ]))

def finish17(source):
    # The static release and a fresh build must use the same JYP eaves and privacy joins.
    changes = [
        ('const O=op.map((p,i)=>W(p,bO[i],R1,p[2])),I=Ia.map((p,i)=>W(p,bI[i],R2,p[2]));', '// RF17. Fold the lift gradually into the rounded shoulder, leaving both\n // tangent lines unbroken. Preserve all 72 original deck triangles.\n const lift196=H=>Math.max(0,Math.min((ROOF_TOP-H)/2,(H-LV[16])*.2));\n const O=op.map((p,i)=>W(p,bO[i],R1,p[2]+lift196(p[2]))),I=Ia.map((p,i)=>W(p,bI[i],R2,p[2]+lift196(p[2])));'),
        ('W(p,b,R*(1-c),p[2]-R+R*s)', 'W(p,b,R*(1-c),p[2]-R+R*s+lift196(p[2])*s*s)'),
        ('ROOF_ZD=ROOF_TOP-1.2;', 'ROOF_ZD=window.ANS17.roof;'),
        ('const ROOF_TOP=Math.max(...D.outer.map(p=>p[2]))', 'const ROOF_TOP=Math.max(...D.outer.map(p=>window.ANS17.up(p[2])))'),
        ('const Ia=ip.slice().reverse();', 'const raised=rows=>rows.map(([x,y,h])=>[x,y,window.ANS17.up(h)]);op=raised(op);ip=raised(ip);const Ia=ip.slice().reverse();'),
        ('else quad(rim,[a[0],a[2]-RIM,-a[1]],[b[0],b[2]-RIM,-b[1]],[b[0],b[2]-topOff,-b[1]],[a[0],a[2]-topOff,-a[1]]', 'else quad(rim,[a[0],a[2]-RIM,-a[1]],[b[0],b[2]-RIM,-b[1]],[b[0],window.ANS17.up(b[2])-topOff,-b[1]],[a[0],window.ANS17.up(a[2])-topOff,-a[1]]'),
        ('if(topOff>=RR){/* 바깥 테', 'if(topOff>=RR&&gl&&Math.max(a[2],b[2])>LV[16])northRim17(gl,rim,a,b,NA,NB,s,Ls,topOff,rv);else if(topOff>=RR){/* 바깥 테'),
        ('sealArch(G.l);rimBehind(G.g);', 'sealArch(G.l);'),
        ('const ms=[mesh(toGeo(G.o),MAT.out,par', 'const court17=courtRim17(G);\n const ms=[mesh(toGeo(G.o),MAT.out,par'),
        ('mesh(toGeo(G.g),MAT.cw,par)];return ms}', "mesh(toGeo(G.g),MAT.cw,par),mesh(court17,MAT.cw17,par)];ms[5].name='cw17';return ms}"),
        ('바닥 +75.5 m', '바닥 +79.7 m'),
    ]
    for before,after in changes:
        if before not in source and not before.startswith("바닥 "):
            raise ValueError("17F shell mismatch "+before[:60])
        source=source.replace(before,after)
    return showroom199(source)

def showroom199(source: str) -> str:
    # B13 occupies the original north arc at 1F. Keep all 300 roof vertices intact.
    needle = 'const recesses=gl||det?[]:courtSpans(a,b,cutT);'
    assert source.count(needle)==1
    source = source.replace(needle, needle+'\n  if(gl&&my>76){cutX(29.04);cutX(50.86)}')
    needle = 'const zz=[0,...new Set(GLZ),HT];'
    assert source.count(needle)==1
    source=source.replace(needle, '''// Cut the entire JYP chord, including the base under the arch.
      if(my>76&&along(mid)>29.04&&along(mid)<50.86){
        loA=Math.max(loA,4.93);loB=Math.max(loB,4.93);
      }
      '''+needle)
    needle="through('north.closed',x,1.5,-84,0,1,11,[outer],true);"
    assert source.count(needle)==1
    source=source.replace('// At X=300 the former rear entrance must be solid across the full 2.4 m.','// B13 · measure through the 5 m folding-door aperture, and over the lintel.').replace(
        needle,"""{
    through('north.B13.panel',x,1.5,-84,0,1,11,[outer],false);
    through('north.B13.head',x,4.98,-84,0,1,11,[outer],true);
    const front=window.Showroom199?.outside?.glass;
    if(front){front.updateWorldMatrix(true,false);through('north.B13.glass',x,1.5,-84,0,1,11,[front],true)}
  }""")
    # Reuse E-14 shader/decoder only. No duplicate parking UI, driver, or car payload.
    kit = (BASE.parent/'B5/src/kit17.js').read_text('utf8')
    code = 'function revKit199(T){\n '+kit[kit.index('const common='):kit.index('return {fleet,make,prepare,meshes')]+ 'return {make,prepare,meshes,common}\n}'
    showroom=(BASE/'showroom199.js').read_text('utf8').replace('/*@REVUELTO_KIT199@*/',code)
    return source+'\n;\n'+showroom+'\n'

