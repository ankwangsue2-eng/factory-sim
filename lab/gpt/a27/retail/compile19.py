# Called in split18.py after emit() is defined. Rebuilding does not need an internet connection.
def bundle19():
 r=R18/'retail'
 def src19(f):return (r/f).read_text('utf-8-sig')
 c=json.loads(src19('catalogue.json'))
 assert len(c['index']['r19-1F-2']['keys'])==9
 assert sum(len(m['keys']) for k,m in c['index'].items() if k!='r19-1F-2')==85
 for name,meta in sorted(c['index'].items()):
  if name.split('-')[1] in ['5F','6F','7F','8F','9F','10F','11F','16F','17F']:continue
  img=(r/'plates'/(name+'.webp')).read_bytes()
  assert hashlib.sha256(img).hexdigest()==meta['sha256']
  emit(name,'R19Art.receive('+compact(name)+','+compact(meta)+',"data:image/webp;base64,'+base64.b64encode(img).decode()+'")')
 emit('retail-kit',src19('prodkit.js'),src19('tables.js'))
 for name,f in [('lower','popup19.js'),('market','b1.js'),('fashion','fashion19.js'),('upper','upper.js')]:
  emit('retail-'+name,src19(f))
 return src19('art19.js').replace('__PLATES19__',compact(c['groups']))+'\n;\n'+'\n;\n'.join(src19(f) for f in ['vending19.js','cafe19.js','case19.js'] if (r/f).is_file())
extra19=bundle19()
