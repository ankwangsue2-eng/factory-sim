"""A10 parking build hook. Never edit the captured game or floor inputs."""
base_west = s.parent.parent / 'lobby'
def inject_west(old, new):
    ix = [i for i, row in enumerate(parts) if old in row]
    if len(ix)!=1 or parts[ix[0]].count(old)!=1:
        raise RuntimeError("West anchor mismatch "+old)
    parts[ix[0]] = parts[ix[0]].replace(old, new)
inject_west('const at=(j,k=0)=>vec().fromBufferAttribute(faces[j]', """if(LEVEL==='B5'&&Math.abs(x-271.625)<.02&&Math.abs(z+37.375)<1.45){
   hide(faces);out.planters++;continue
  }
  const at=(j,k=0)=>vec().fromBufferAttribute(faces[j]""")
inject_west('configureWalls()\n await b5Step',"""configureWalls()
 if(LEVEL==='B5')west=makeWest()
 await b5Step""")
inject_west('get labels(){return boot.debug?', 'get westDebug(){return boot.debug&&west?west.inspect():null},get labels(){return boot.debug?')
inject_west('let [x,z,r,phase]=walker(q,t);walk(x,z,r,i,phase)',"""if(west&&i<8){west.move(i,q,t,walk);return}let [x,z,r,phase]=walker(q,t);walk(x,z,r,i,phase)""")
mods=['workshop','bounce','wall','stone','side','planters','pram','details','clothes','portraits','west']
parts.insert(-1, 'let west=null;\n'+';\n'.join((base_west/(k+'.js')).read_text(encoding='utf8') for k in mods if (base_west/(k+'.js')).exists()))
