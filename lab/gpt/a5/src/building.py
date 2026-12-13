"""Bind the game's high-detail exterior to R5 without changing either source file."""
from pathlib import Path


BASE = Path(__file__).resolve().parent


def generate() -> str:
    lines = (BASE / "source" / "jyp.js").read_text(encoding="utf-8").splitlines()

    def game(start, end):
        return "\n".join(lines[start - 1:end]) + "\n"

    def part(name):
        code = (BASE / ("facade_" + name + ".js")).read_text(encoding="utf-8") + "\n"
        if name == "media":
            # Same wordless artwork cached by QA/poster.cjs, decoded after first paint.
            a, b = code.index("const posterTex="), code.index("posterTex.wrapS=")
            code = code[:a] + "const posterTex=new T.Texture(pearlImage);posterTex.encoding=T.sRGBEncoding;posterTex.needsUpdate=true;\n" + code[b:]
        return code

    assert "function wall(" in game(134, 134) and "function facadeShop(" in game(437, 437)
    # The game defines two different vcPush functions in the same scope.
    # Split their names so roofParts actually emits its meshes, including H.
    roof = game(242, 281).replace("vcPush", "roofPush")
    # The terrain adapter cuts the existing walk at the garage mouth. Keep
    # original elevations, including portions below the zero datum.
    prisms = (game(230, 241)
              .replace("Math.max(p.z0,-.05)", "p.z0")
              .replace("shapeOf(p)", "shapeOf(garageRelief(p))")
              .replace("let g=prismGeo(p,full);", "let g=prismGeo(p,full);finishPrism(g,p);")
              .replace("A={tb:Acc()", "A={lawn:Acc(),tb:Acc()")
              .replace("addGeo(A.plaza,g,null,true)", "addGeo(A.plaza,g,p.m==='walk'?LC('#F2EFEF'):LC('#ffffff'),true)")
              .replace("if(full){mesh(toGeo(A.tb)", "if(full){passagePaving(A.plaza);mesh(toGeo(A.tb)")
              .replace("if(full&&(p.m", "if(full&&p.m==='grass2')addR(A.lawn,g,null,true,gt);else if(full&&(p.m")
              .replace("mesh(toGeo(A.tb)", "mesh(toGeo(A.lawn),MAT.grass,par);mesh(toGeo(A.tb)"))
    # No second garden from jyp.js: its destructive replacement would remove
    # the two original lawns and prune the fixed set of 692 trees.
    props = (game(284, 284) + game(299, 299)
             + " const tset=outdoorSet(box),bench=outdoorBench(box);\n" + game(302, 316)).replace(
        "cy=(y0+y1)/2", "cy=y0+1.28"
    ).replace("sets.length%3)*.5", "sets.length%3)*.065").replace(
        "sets.push([x0+(x1-x0)*f,cy,z,", "sets.push([seatX(x0,x1,z,f),cy,z,"
    ).replace("inst(bench,", "trace.benches=bs.length;mountBenches(bs);inst(bench,").replace(
        "inst(tset,", "trace.tables=sets.length;trace.deckSets=sets;inst(tset,"
    )
    shops = ((game(391, 395) + part("display") + game(402, 447)
             + " casework(B,Lp,s0,s1,ACC[i%3]);\n" + game(449, 463))
             .replace("doorSetIn(B,Gl,.2,m,w,s0+.02,s1-.02,FY,top);",
                      "doorSetIn(B,Gl,.2,m,w,s0+.02,s1-.02,FY,top);pulls(B,m,FY);")
             .replace("'#c7cbd0'", "'#B89B6A'")
             .replace("jw=.45", "jw=Math.min(.45,margin(s0,s1))")
             .replace("const fw=.25", "const fw=Math.min(.25,margin(s0,s1))")
             .replace("s0-.08,s1+.08", "s0,s1")
             .replace("s0-.08,-.1", "s0,-.1").replace("s1+.08,s1+fw", "s1,s1+fw")
             .replace("ringStrip(Gl,s0,s1,y0,y1,.03);", "trace.windows++;displayTrim(B,s0,s1,y0,y1);ringStrip(Gl,s0,s1,y0,y1,.03);")
             .replace("function doorGlass(B,Lp,Gl,Dr,D){", "function doorGlass(B,Lp,Gl,Dr,D){trace.glassDoors++;")
             .replace("function doorSteel(B,D,Gl){", "function doorSteel(B,D,Gl){trace.steelDoors++;"))
    signs = (game(464, 475)
             .replace("hh=w*.125;", "hh=w*.125;trace.logos.push({X,Z,y,w,s});")
             .replace("JYP.stat.media={", "JYP.stat.media={angles:[angOf(a0),angOf(a1)],elevations:[Y0,Y1],"))
    return "".join([
        "async function buildBuilding(){\nconst D=window.JYP_DATA, JYP={stat:{}},ST=JYP.stat;\n",
        "const compact=window.boot?.mobile??(typeof phone!=='undefined'&&phone);\n",
        game(14, 14), game(20, 30), game(73, 73), game(83, 83), game(93, 93),
        game(112, 135), part("wall"), game(159, 219).replace(
            "lining(G.l);", "lining(G.l);sealArch(G.l);rimBehind(G.g);"
        ), part("joints"),
        game(344, 364), part("finish"), part("media"), prisms, roof, part("details"), props, shops,
        signs, game(480, 480).replace("prisms(g,full", "finishRoof(vc);prisms(g,full"),
        game(486, 487), part("check"), part("assemble"), "}\n"
    ])
