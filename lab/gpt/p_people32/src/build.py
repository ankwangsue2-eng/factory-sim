from pathlib import Path
import base64, json,re
s=Path(__file__).resolve().parent
tags=['c2x0quc2x0quc2x0','9hoykd9hoykd9hoy','q2bug4q2bug4q2bu','b5sa2b5sa2b5sa2b','vj40b5vj40b5vj40','38psdm38psdm38ps','s9853','oamgl5oamgl5oamg']
read=lambda p:p.read_text('utf-8-sig')
def run(s):
 src=[]
 for j,tag in enumerate(tags,1):
  hit=[i for i in (s.parent/'input').glob('*')if (tag in i.stem or i.stem==f'{j:02d}' or i.stem==f'sheet{j}_{4*j-3:02d}-{4*j:02d}') and i.suffix.lower() in ('.jpeg','.jpg','.png')]
  if not hit:break
  i=hit[0];src.append({'name':i.name,'data':'data:image/'+('png' if i.suffix.lower()=='.png' else 'jpeg')+';base64,'+base64.b64encode(i.read_bytes()).decode()})
 if len(src) not in (0,8):print('incomplete input');src=[]
 settings=json.loads(read(s/'settings.json')) if (s/'settings.json').exists()else {}
 app=';\n'.join(read(s/(n+'.js')) for n in ['common','body','auricle','detect','hair','sculpt','score','glb','plates','batch','pack','model32','app'])
 page=read(s/'page.html').replace('%%DATA%%',json.dumps(dict(source=src,settings=settings),ensure_ascii=False).replace('<','\\u003c')).replace('%%JS%%','<script>'+read(s/'three.r147.min.js')+'</script>\n<script>const TAG32='+json.dumps(tags)+';\n'+app+'\n</script>')
 (s.parent/'index.html').write_bytes(page.encode())
 print('bytes',len(page.encode()),'sheets',len(src))
if __name__=='__main__':run(s)

