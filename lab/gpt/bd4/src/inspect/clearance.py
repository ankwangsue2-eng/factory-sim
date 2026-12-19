from paths import *
hits=[(int(i),o[j][0],o[j][1],round(float(es[i].distance(o[j][2])),4)) for o in [now[1]]for i,j in zip(*now[0].query(es,predicate='dwithin',distance=.45001))]
pairs=[(a,i,n,d)for i,k,n,d in hits for a in [k]]
print(len(hits),Counter(k for i,k,n,d in hits))
print({k:sorted(set(n for i,t,n,d in hits if t==k))[:18] for k in set(k for i,k,n,d in hits)})
json.dump(hits,open('incidents.json','w'))
