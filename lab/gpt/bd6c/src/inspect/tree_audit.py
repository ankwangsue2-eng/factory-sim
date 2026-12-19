"""Run after inspect.sh. The original plan and blocked examples exercise the same geometry predicates."""
from treeclear import *
import hashlib
out=p.parent/'report'/'tests'
old=json.load(open(p/'trees1991.json'));cur=D['trees']
def collisions(ts):
 a=detail(ts)
 return dict(total=len(a),byZone=Counter(m for _,_,q in a for m in q),offenders=a)
def hashPlan(data):
 return hashlib.sha256(json.dumps({k:([{j:n for j,n in a.items() if j not in ('walls','access2')} for a in v] if k=='b' else v) for k,v in data.items() if k not in ('trees','revision6','w','paves')},sort_keys=True,separators=(',',':')).encode()).hexdigest()
layout=hashPlan(json.load(open('original5.json')))
probes={}
for key,polys in zones.items():
 pt0=max(polys,key=lambda q:q.area).representative_point()
 probes[key]=key in hits([pt0.x,pt0.y,6.0,1.9,2,'bad'])
rep=dict(before=collisions(old),after=collisions(cur),count=len(cur),moved=sum(a[:2]!=b[:2]for a,b in zip(old,cur)),moves=[[j,a[:2],b[:2]]for j,(a,b)in enumerate(zip(old,cur),1)if a[:2]!=b[:2]],graphEdges=len(es),probes=probes,layout=hashPlan(D),approved=layout,areas={k:len(z) for k,z in zones.items()})
(out/'trees.json').write_text(json.dumps(rep,ensure_ascii=False,indent=1))
print('trees',rep['before']['total'],rep['before']['byZone'],'→',rep['after']['total'],'moved',rep['moved'],probes)
