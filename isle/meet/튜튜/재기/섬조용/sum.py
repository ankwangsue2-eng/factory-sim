import json,glob,collections,sys
g=collections.defaultdict(dict)
for f in glob.glob('/home/user/work/calm/r/*.json'):
    r=json.load(open(f)); g[(r['size'],r['fix'])][r['seed']]=r
sel=sys.argv[1:] 
for (m,k),l in sorted(g.items(),key=lambda x:(x[0][0],x[0][1]!='old',x[0][1]!='0',x[0][1])):
    if sel and m not in sel: continue
    R=list(l.values());n=len(R);a=lambda q:sum(r[q] for r in R)/n
    print(f"{m:7}{k:12}{n:3}판 뺏김 {a('take'):6.1f} (바다 {a('sea'):5.1f}) 우리것 {a('mine'):5.1f} 전쟁 {a('wars'):6.1f} 싸움 {a('fight'):6.1f} 망 {sum(r['dead'] is not None for r in R)} 나라 {a('alive'):.1f} 1등 {a('top'):.2f} 내마을 {a('my'):.0f} 오류 {sum(r['er'] for r in R)} {a('t'):.0f}초")
