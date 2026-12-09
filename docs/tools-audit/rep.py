import json,sys
s=open(sys.argv[1]).read();i=s.index('{\n');r=json.loads(s[i:s.rindex('}')+1])
print(r['tot']);print({d:{k:round(v,1) for k,v in x.items()} for d,x in r['days'].items()})
for d,x in r.get('dT',{}).items():
  print('day',d,sorted(((k,v) for k,v in x.items()),key=lambda e:-e[1])[:25])
for k in ['vvType','vsType','vbType','pvType','pvBType']:
  print('==',k);[print('  ',x) for x in r[k][:15]]
n=int(sys.argv[2]) if len(sys.argv)>2 else 25
for k in ['vv','vs','vb','pv','pvB']:
  print('==',k);[print('  ',x) for x in r[k][:n] if '지게차' not in x[0] or len(sys.argv)>3]
for l in s.splitlines():
  if l.startswith('ERR'):print(l)
