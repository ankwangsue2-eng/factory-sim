"""R19.11 standalone menu art. Existing atlas bytes are left intact."""
from pathlib import Path
import json, base64, subprocess, hashlib
root=Path(__file__).resolve().parent
out=root/'먹거리_그림'
out.mkdir(exist_ok=True)
def read(name): return json.loads((root/name).read_text('utf-8-sig'))
def store(name,d): (root/name).write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')),encoding='utf8')
p=read('plates.json')
a=read('art.json')
N=p['anchors'].get('따끈붕어빵_간판',[len(p['plates'])])[0]
y=6
signs=[('P12','따끈붕어빵','#793320','#ffe4a7','#aa5030','팥 붕어빵  3개','3,000원','슈크림  3개','3,500원'),('P13','꿀호떡방','#195344','#ffe3a3','#914219','씨앗호떡','2,500원','꿀호떡','2,000원')]
def lettering(x,y,s,size,c,a='middle',font='Sans',weight='bold'):
 return f'<text x="{x}" y="{y}" text-anchor="{a}" font-size="{size}" font-family="Noto {font} CJK KR" font-weight="{weight}" fill="{c}">{s}</text>'
def icon(fish,x,y,sc):
 b=f'<g transform="translate({x},{y}) scale({sc})" stroke-linejoin="round" stroke-linecap="round">'
 if fish:
  b+='<path fill="#efac46" stroke="#733114" stroke-width="6" d="M-85,-40 L-46,-22 Q-30,-40 10,-37 L42,-46 L39,-29 Q79,-25 82,0 Q61,44 0,35 Q-31,33 -47,20 L-85,40 L-76,0 Z"/><circle cx="50" cy="-8" r="6" fill="#522309"/><path d="M29,-24 Q14,-3 30,24 M-32,-9 L-20,3 -8,-9 4,3 16,-9 M-32,8 L-20,20 -8,8 4,20 16,8 M-75,-22 L-58,-9 M-75,22 L-58,9" fill="none" stroke="#b06427" stroke-width="4"/>'
 else:
  b+='<ellipse rx="76" ry="35" cy="10" fill="#ab5522" stroke="#723215" stroke-width="5"/><ellipse rx="76" ry="35" cy="-3" fill="#eda642" stroke="#713512" stroke-width="5"/><ellipse rx="57" ry="26" cy="-3" fill="#d2842a"/>'
  for x0,y0 in [(-41,-3),(-19,9),(13,1),(27,-11),(-5,-14),(37,9),(-30,-16)]: b+=f'<ellipse cx="{x0}" cy="{y0}" rx="8" ry="4" fill="#ffe3a6"/>'
 b+='<path d="M-15,-53 C-30,-65 -2,-67 -20,-81 M14,-53 C-1,-65 27,-67 9,-81" fill="none" stroke="#fff1cc" stroke-width="5"/></g>'
 return b
texture=''
for code,name,bg,gold,ink,first,p1,second,p2 in signs:
 for menu in [False,True]:
  h=309 if menu else 162
  imageType='메뉴' if menu else '간판'
  target=out/(f'{code}_{name}_{imageType}.png')
  art=f'<rect width="1000" height="{h}" fill="{bg}"/>'
  art+=f'<rect x="9" y="9" rx="10" width="982" height="{h-18}" fill="none" stroke="{gold}" stroke-width="3"/>'
  if not menu:
   art+=icon(code=='P12',142,93,1)+icon(code=='P12',858,93,1)
   art+=lettering(500,119,name,102,'#fff3d1',font='Serif')
  else:
   art+=f'<rect x="21" y="20" width="958" height="{h-40}" rx="9" fill="#fff6de"/>'
   art+=f'<circle cx="150" cy="154" r="115" fill="{bg}"/>'+icon(code=='P12',150,176,1.19)
   art+=f'<path stroke="#ceb890" stroke-width="4" stroke-dasharray="6,6" d="M299,154 H940"/>'
   art+=lettering(296,119,first,58,bg,'start')+lettering(940,119,p1,53,ink,'end')
   art+=lettering(296,235,second,58,bg,'start')+lettering(940,235,p2,53,ink,'end')
  path=target.with_suffix('.svg')
  path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="{h}">{art}</svg>',encoding='utf8')
  subprocess.run(['inkscape',str(path),'--export-filename='+str(target)],check=True,stderr=subprocess.DEVNULL)
  texture+=f'<g transform="translate(12,{y})">{art}</g>'
  ref=name+'_'+imageType
  p['anchors'][ref]=[N,13/1024,1-(y+h-1)/1024,998/1024,(h-2)/1024]
  a[ref]=['먹거리_그림/'+target.name,hashlib.sha256(target.read_bytes()).hexdigest(),1000,h]
  y+=h+12
assert y<1024
atlas=out/'winter.svg'
atlas.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#291d19"/>{texture}</svg>',encoding='utf8')
bitmap=subprocess.check_output(['inkscape',str(atlas),'--export-type=png','--export-filename=-'],stderr=subprocess.DEVNULL)
b=base64.b64encode(subprocess.check_output(["convert","png:-","-alpha","off","-sampling-factor","4:4:4","-quality","96","jpg:-"],input=bitmap)).decode()
if N==len(p['plates']):p['plates'].append(b)
else:p['plates'][N]=b
store('plates.json',p);store('art.json',a)
