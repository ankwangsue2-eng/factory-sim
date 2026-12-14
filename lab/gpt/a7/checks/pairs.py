"""Lay out the ten actual in-app captures unchanged, paired with vector plans."""
from pathlib import Path
from base64 import b64encode
import json
from xml.etree import ElementTree as ET
p=Path(__file__).resolve().parent.parent
names=['north','west','east','south','ramp']
labels=['북쪽 주차열과 차로','서쪽 로비와 주차 구역','동쪽 로비와 통로','남쪽 출입구 주변','남동쪽 램프와 주차열']
def data(name,ext):
 path=p/'levels'/(name+'.'+ext)
 return 'data:image/'+('jpeg' if ext=='jpg' else 'svg+xml')+';base64,'+b64encode(path.read_bytes()).decode()
def generate():
 result={}
 out=p/'comparisons'
 out.mkdir(exist_ok=True)
 for floor in ('B4','B3'):
  for idx,(area,title) in enumerate(zip(names,labels),1):
   name=floor+'-'+area
   src,svg=data(name,'jpg'),data(name,'svg')
   result[name]=[src,svg]
   base=(p/'levels'/(name+'.svg')).read_text('utf8')
   inset=base.replace('<svg ','<svg x="542" y="114" ',1)
   art=f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1068 528" width="2136" height="1056">
 <title>{floor} · {title} | 원본 평면 사진과 7차 대조 도면</title>
 <rect width="1068" height="528" fill="#f4f4ef"/>
 <g font-family="Pretendard, Malgun Gothic, system-ui, sans-serif" fill="#163e39">
  <text x="30" y="47" font-size="26" font-weight="700">{floor}　{title}</text>
  <text x="1038" y="45" text-anchor="end" font-size="15" letter-spacing="2">AN’S　/　07　　0{idx}　—　05</text>
  <path d="M30 67H1038" stroke="#becac2"/>
  <g font-size="16" font-weight="600"><text x="30" y="97">게임 원본 평면 사진</text><text x="542" y="97">7차 대조 도면</text></g>
  <text x="30" y="500" font-size="14" fill="#53675e">앱 내 브라우저에서 촬영한 평면과 원본 좌표로 그린 대조도입니다. 3D 모형은 비교판에서 볼 수 있습니다.</text>
 </g>
 <image x="30" y="114" width="496" height="352" xlink:href="{src}"/>
 {inset}</svg>'''
   ET.fromstring(art)
   (out/(name+'.svg')).write_bytes(art.encode())
 return json.dumps(result,separators=(',',':'))
