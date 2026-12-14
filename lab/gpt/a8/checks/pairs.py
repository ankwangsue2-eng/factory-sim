"""Produce six self-contained SVG sheets, preserving each original IAB JPEG exactly."""
from pathlib import Path
from base64 import b64encode,b64decode
from xml.etree import ElementTree as ET
import json
from drawings import markers,CROPS

p=Path(__file__).resolve().parent.parent
names=['pillar','bake','beauty','lounge','plant','overall']
labels=['서쪽 로비의 광고 기둥','베이커리·커피 팝업','화장품 팝업','발렛 라운지','냉동기·보일러실과 발전기실','지하 2층 전체']
def data(name,ext):
 path=p/'levels'/(name+'.'+ext)
 return 'data:image/'+('jpeg' if ext=='jpg' else 'svg+xml')+';base64,'+b64encode(path.read_bytes()).decode()
def generate():
 result={}
 out=p/'comparisons'
 out.mkdir(exist_ok=True)
 keys=markers(json.loads((p/'levels/B2_signs_objects.json').read_bytes())['objs'])
 for idx,(area,title) in enumerate(zip(names,labels),1):
   name='B2-'+area
   src,svg=data(name,'jpg'),data(name,'svg')
   result[name]=[src,svg]
   base=(p/'levels'/(name+'.svg')).read_text('utf8')
   left,top,w,h=CROPS[area]
   dw=496
   dh=dw*h/w
   total=round(211+dh,4)
   inset=base.replace(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}"',f'<svg xmlns="http://www.w3.org/2000/svg" x="542" y="117" width="{dw}" height="{dh}"',1)
   assert inset!=base
   lab='　　'.join('①②③④'[n]+' '+txt for n,(txt,*_) in enumerate(keys[area]))
   if not lab:lab='발렛 전용 139칸　　벽 566개　　문 102개　　횡단보도 40곳'
   art=f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1068 {total}" width="2136" height="{round(total*2)}">
 <title>지하 2층 · {title} | 원본 평면 사진과 게임 좌표 대조도</title>
 <rect width="1068" height="{total}" fill="#f4f4ef"/>
 <g font-family="Pretendard, Malgun Gothic, system-ui, sans-serif" fill="#163e39">
  <text x="30" y="47" font-size="26" font-weight="700">B2　{title}</text>
  <text x="1038" y="45" text-anchor="end" font-size="15" letter-spacing="2">AN’S　/　08　　0{idx}　—　06</text>
  <path d="M30 67H1038" stroke="#becac2"/>
  <g font-size="16" font-weight="600"><text x="30" y="99">게임 원본 평면 사진</text><text x="542" y="99">8차 대조 도면</text></g>
  <text x="30" y="{total-57}" font-size="17" font-weight="600">{lab}</text>
  <text x="30" y="{total-26}" font-size="14" fill="#53675e">왼쪽은 앱 내 브라우저에서 촬영한 평면이고 오른쪽은 같은 범위의 도면입니다. 3D 화면은 비교판에서 볼 수 있습니다.</text>
 </g>
 <image x="30" y="117" width="{dw}" height="{dh}" xlink:href="{src}"/>
 {inset}</svg>'''
   doc=ET.fromstring(art)
   im=doc.find('{http://www.w3.org/2000/svg}image')
   assert b64decode(im.attrib['{http://www.w3.org/1999/xlink}href'].split(',')[1])==(p/'levels'/(name+'.jpg')).read_bytes()
   (out/(name+'.svg')).write_bytes(art.encode())
 return json.dumps(result,separators=(',',':'))
if __name__=='__main__':generate()
