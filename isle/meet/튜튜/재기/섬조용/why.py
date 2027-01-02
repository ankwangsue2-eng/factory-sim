import json,glob,collections,sys
for m in('earth','crumbs'):
  for k in sys.argv[1:] or ['0']:
    c={'live':collections.Counter(),'gap':collections.Counter()};n=0;tg=[0,0]
    for f in glob.glob(f'r/{m}_*_{k}.json'):
        r=json.load(open(f));n+=1;tg[0]+=r['take'];tg[1]+=r['takeG']
        for a in c:c[a].update(r['why'][a])
    if not n: continue
    print(m,k,n,'뺏김',tg[0],'세월속',tg[1])
    for a in c:
        main={q:v for q,v in c[a].items() if 'p' not in q};print(' ',a,sum(main.values()),{q:v for q,v in sorted(main.items(),key=lambda x:-x[1])});print('    ',{q:v for q,v in sorted(c[a].items()) if 'p' in q})
