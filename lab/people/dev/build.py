from make import src,script,read,P
import json
def build(qa=False):
 plan=read('data/places.json')
 layout=read('data/layoutPeople.json')
 base='(function(){\n"use strict";\n'+src('body','attention','rig','shader','render','nav','motion','sim','people')
 if not qa:
  P('people.js').write_text(base+'\nconst engine=createEngine(THREE,'+layout+','+plan+',420);\n'+read('dev/standalone.src'))
 js=base+'\n'+src('room','bench','viewer')
 js+='\nconst opt=new URLSearchParams(location.search),plan='+plan+';plan.schedule=opt.get("hours")==="day"?"day":"continuous";const engine=createEngine(THREE,'+layout+',plan,Math.min(500,Math.max(300,Math.round(Number(opt.get("guests")))||420)));window.PEOPLE=engine.api;\nPEOPLE.ready.then(()=>{'+('window.qa='if qa else '')+'runDemo(THREE,engine,'+str(qa).lower()+')}).catch(e=>{document.getElementById("loading").textContent=String(e);console.error(e)});})();'
 html=read('src/shell.html').replace('<!--PANEL-->',read('src/panel.html')).replace('<!--SCRIPT-->',script(read('vendor/three.js'))+script(js))
 P('dev/qa.html' if qa else 'index.html').write_text(html)
 if not qa:P('measure.html').write_text(html.replace('<body>','<body data-measure="1">',1).replace('AN’S · 사람들 06','AN’S · 폰 성능 측정',1))
if __name__=='__main__':
 build();build(True)
 P('측정.html').write_bytes(P('measure.html').read_bytes())
