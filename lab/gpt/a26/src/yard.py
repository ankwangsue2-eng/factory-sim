"""Wrap the original DEPT_YARD in the staged R6 loader. No external asset fetches."""
from pathlib import Path

BASE = Path(__file__).resolve().parent


def generate() -> str:
    raw = (BASE / 'source' / 'dept_yard.js').read_text(encoding='utf-8')
    assert len(raw.splitlines()) == 606, "Review game adapter after updating dept_yard.js"
    source = raw.splitlines()
    # R19 #4. Use the surveyed drive rectangles themselves. Preserve adapter
    # line numbers and the unmodified upstream dept_yard.js.
    assert source[93]=='const ARROWS=[' and source[100]=='];'
    source[93:101]=["""const flow19=[
      // lane, direction, coordinate along lane, length, optional boundary
      [2,0,-1,-17,3.2],[2,0,1,-23,3.2],
      [4,0,-1,70.2,3,56],[4,0,-1,46,3,56],[4,0,1,64.5,3,56],[4,0,1,46.5,3,56],
      [5,0,-1,53.75,3,48.1],[5,0,-1,42.45,3,48.1],[5,0,1,53.75,3,48.1],[5,0,1,42.45,3,48.1],
      [7,0,-1,-12,3],[7,0,1,-12,3],[8,0,-1,-12,3],[8,0,1,-12,3],
      [9,1,0,362,3],[9,-1,0,362,3],
      [11,0,1,53.5,3],[10,1,0,360,3.4],[12,-1,0,360,3.4],
      [13,-1,0,326,3],[14,0,1,48,3.4],[15,1,0,326,3.4],[16,0,-1,68.75,3]
    ]
    const marks19=flow19.map(([id,u,v,t,len])=>{
      const {x0,x1,z0,z1}=LANES[id],quarter=id<10?.25:0
      return [u?t:(x0+x1)/2-v*(x1-x0)*quarter, v?t:(z0+z1)/2+u*(z1-z0)*quarter,u,v,len]
    })
    const ARROWS=marks19.slice(0,-1);
    """]+['']*7
    def original(start, end):
        return '\n'.join(source[start-1:end]) + '\n'

    def patch(start, end, *pairs):
        part = original(start, end)
        for a, b in pairs:
            assert a in part, (a, start)
            part = part.replace(a, b)
        return part

    # The facade and gardens must see the same in-place changes as jyp.js.
    # Exclude the old polling bootstrap and the optional yardcars query flag.
    result = [
        'function prepareYard(){const W=window;if(W.DEPT_YARD)return W.DEPT_YARD;\n',
        patch(11,234,('KIOSK=[[263.25,-2.5,-1,0]', 'KIOSK=[[272.27,18.49,-0.757,0.652]')), original(236, 269),
        """fixJyp();
API.build=async function(S){
if(API.G)return API;
const records={atlas:[],vacancy:[],ramp:[],guide:[]};
function capture(canvas,key){
 const ctx=canvas.getContext('2d'),write=ctx.fillText.bind(ctx);
 if(canvas.dataset)canvas.dataset.yard=key;
 ctx.fillText=(s,...a)=>{records[key].push(String(s));write(s,...a)};
 return canvas;
}
const traces={stalls:[],bars:[],gates:[],bollards:[],kiosks:[],lights:[],chargers:[],ramps:[]};
const at=acc=>acc.p.length/3;
const T=S.THREE,tints=new Map();
function col(h){if(!tints.has(h))tints.set(h,new T.Color(h).convertSRGBToLinear());return tints.get(h)}
""",
        patch(276,313,("c.height=h;draw(", "c.height=h;if(w===1024)capture(c,'atlas');draw(")),
        "await checkpoint('yard-materials');\n",
        # The replacement avenue starts at Z=73. Keep all four apron cutouts.
        patch(314,328,('if(!inDeck(r))', 'if(r.z0<73&&!inDeck(r))')),
        patch(330,351,
              ('of [...LANES,DECK', 'of [...LANES.filter(r=>r.z0<73),DECK'),
              ('of STALLS){const zx=', 'of STALLS){traces.stalls.push([at(A.paint),at(A.solid)]);const zx=')),
        'traces.dashes=at(A.paint);\n',
        original(354,354),
        'traces.arrows=at(A.paint);\n',
        original(355,355),
        patch(356,371,('of xwBars(W0))flat', 'of xwBars(W0)){traces.bars.push([XWALKS.indexOf(W0),at(A.paint)]);flat'),
              ('YD,COL.walk);', 'YD,COL.walk);}')),
        "await checkpoint('yard-paving');\n",
        # Real holes in the terrain replace the original invisible depth mask.
        patch(372,401, ('arrow(377.1,68.6,0,-1,3,COL.line)','traces.staff=at(A.paint);arrow(...marks19[marks19.length-1],COL.line)')),
        "await checkpoint('yard-ramps');\n",
        patch(403,465,
              ('of BOLLS){const y=', 'of BOLLS){traces.bollards.push(at(SOL));const y='),
              ('function gateKit(g){', 'function gateKit(g){traces.gates.push(at(SOL));'),
              ('of KIOSK){const ux=', 'of KIOSK){traces.kiosks.push(at(SOL));const ux='),
              # Keep each P post behind its signs (the two posts otherwise
              # break through the central 16 cm of both front-facing panels).
              ('Y0+3.6,z-.08,z+.08', 'Y0+3.6,z-.08,z+.058'),
              ('uz,n],i)=>{const y=', 'uz,n],i)=>{traces.lights.push(at(SOL));const y='),
              # The lamp panel is on the underside. Match winding to its -Y normal.
              ('q4(A.lamp,P(-.33,.12),P(.33,.12),P(.33,-.12),P(-.33,-.12)',
               'q4(A.lamp,P(-.33,.12),P(-.33,-.12),P(.33,-.12),P(.33,.12)'),
              ('rbox(SOL,hx,hz,ux,uz,.3,.18,y', 'traces.chargers.push(at(SOL));rbox(SOL,hx,hz,ux,uz,.3,.18,y')),
        "await checkpoint('yard-furniture');\n",
        patch(466,508, ('transparent:true,alphaTest:', 'transparent:false,alphaTest:'),
              ('const atlas=cvT(1024,1024,(g)=>{', '''if(yardAtlas)await yardAtlas.decode();
const atlas=cvT(1024,1024,(g)=>{
 if(yardAtlas&&!debugMode){g.drawImage(yardAtlas,0,0);records.atlas.push(...atlasLabels);return}'''),
              ('const MTX=new T.MeshLambertMaterial','''if(yardAtlas&&debugMode){
 // Exercise the original painter for the text and position audit. Runtime
 // always uses the same approved PNG on both desktop and phone.
 if(JSON.stringify(records.atlas)!==JSON.stringify(atlasLabels))throw Error("Yard sign atlas content");
 const gg=atlas.image.getContext('2d');gg.clearRect(0,0,1024,1024);gg.drawImage(yardAtlas,0,0)
}
await checkpoint('yard-atlas');
const MTX=new T.MeshLambertMaterial'''),
              ("vcv=document.createElement('canvas')", "vcv=capture(document.createElement('canvas'),'vacancy')")),
        patch(515,531,
              ("pcv=document.createElement('canvas')", "pcv=capture(document.createElement('canvas'),'ramp')"),
              # Recess the central beam so it does not obscure letters on either face.
              ('L/2+.45,.12,by,by+.22','L/2+.45,.062,by,by+.22')),
        "await checkpoint('yard-ramp-signs');\n",
        patch(533,535,
              ("bcv=document.createElement('canvas')", "bcv=capture(document.createElement('canvas'),'guide')")),
        "let b5Open=vacancy(0),b4Open=vacancy(0,'B4'),b3Open=vacancy(0,'B3'),b2Open=vacancy(0,'B2'); const freeOf=n=>n==='B5'?b5Open:n==='B4'?b4Open:n==='B3'?b3Open:n==='B2'?b2Open:BCAP[n];\n",
        patch(537,548, ('function boardDraw(t){','function boardDraw(t){records.guide.length=0;')),
        'const G=new T.Group();G.name="dept_yard";G.matrixAutoUpdate=false;S.scene.add(G);\n',
        original(603,604),
        (BASE / 'yard.js').read_text(encoding='utf-8'),
        """\nreturn API;
};
return API;
}
async function buildYard(){return prepareYard().build({scene:S,THREE:T})}
"""
    ]
    return ''.join(result).replace('"Noto Sans KR",', '"Noto Sans KR","Pretendard",')


if __name__ == '__main__':
    print(generate())
