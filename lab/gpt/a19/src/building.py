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
    signs = (game(464, 475)
             .replace("hh=w*.125;", "hh=w*.125;trace.logos.push({X,Z,y,w,s});")
             .replace("JYP.stat.media={", "JYP.stat.media={range:[a0,a1],frame:[FW,FD],angles:[angOf(a0),angOf(a1)],elevations:[Y0,Y1],"))
    return "".join([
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
        game(344, 378).replace("SHOP_WIN.map(c=>{const m=ringS(...SIM2D(...c));return[m-WIN_W/2,m+WIN_W/2]})","ANS_BAYS14.map(({s0,s1})=>[s0,s1])"), part("finish"), part("media"),
        part("atrium").replace("__ATRIUM_NOTES__", (BASE/"source/확정_배치.json").read_text(encoding="utf-8-sig")),
        prisms, roof, part("details"), props, shops,
        signs, game(480, 480).replace("prisms(g,full", "finishRoof(vc);prisms(g,full"),
        game(486, 487), part("verify"), part("check"), part("assemble"), "}\n"
    ])
