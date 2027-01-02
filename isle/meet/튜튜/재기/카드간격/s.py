import json,glob,collections
g=collections.defaultdict(dict)
for f in glob.glob('r/*.json'):
    r=json.load(open(f));g[(r['END'],r['act'],r['nm'])][r['seed']]=r
for k,l in sorted(g.items()):
    o=g.get((k[0],k[1],'more' if k[2]=='0' else '0'),{});c=[s for s in l if s in o];n=len(l);R=l.values()
    print(k,n,'망',sum(r['dead'] is not None for r in R),'| 짝 있는',len(c),'망',sum(l[s]['dead'] is not None for s in c),'카드 %.0f 10분에 %.1f 30초넘게 빔 %.1f%% 가장 긴 %d초 마을 %.1f 군사 %.0f 분 %.0f'%(sum(r['cards'] for r in R)/n,sum(r['cards'] for r in R)/sum(r['tot'] for r in R)*600,100*sum(r['long'] for r in R)/sum(r['tot'] for r in R),max(r['mx'] for r in R),sum(r['towns'] for r in R)/n,sum(r['army'] for r in R)/n,sum(r['tot'] for r in R)/n/60),'오류',sum(r['er'] for r in R),sorted(r['dead'] for r in R if r['dead'] is not None))
