import json,collections
R=[json.loads(l) for l in open('/home/user/work/pick/die.txt') if l.startswith('{')]
g=collections.defaultdict(dict)
for r in R:g[r['nm']][r['seed']]=r
full=[s for s in g['0'] if all(s in g[k] for k in g)]
for k in('0','all','first','han','stop','more','cap'):
    if k in g:
        l=g[k];print(k,len(l),'망',sum(r['dead'] is not None for r in l.values()),'| 모두 있는 씨앗',len(full),'망',sum(l[s]['dead'] is not None for s in full),'카드',round(sum(r['cards'] for r in l.values())/len(l)),'오류',sum(r['er'] for r in l.values()),sorted(s for s in l if l[s]['dead'] is not None))
