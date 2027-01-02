import json,glob,os
S=["small_11","small_222","small_3333","big_101","big_303","big_404"]
def L(k,w):
    r=[]
    for s in S:
        f=f'/home/user/work/han/w/{s}_{k}_{w}.json'
        if w==0 and k in('0','stop'):f=f'/home/user/work/han/r/24_{k}_{s}.json'
        if os.path.exists(f) and os.path.getsize(f):r.append(json.load(open(f)))
    return r
for k in('0','stop','stop1'):
    for w in(0,5,9999):
        l=L(k,w)
        if not l:continue
        o=[x for z in l for x in z['open']];d={}
        for z in l:
            for x in z['open']:
                v=z['others'].get(str(x['no']))
                if v is not None:d.setdefault(x['no'],[]).append(x['y']-v)
        al=[z for z in l if z['ownDead'] is None]
        print(k,w,len(l),'판 연',len(o),'세월속',sum(x['gap'] for x in o),'저절로',sum(1 for x in o if x['auto']),'망',sum(z['ownDead'] is not None for z in l),'분',round(sum(z['sec'] for z in al)/60/max(1,len(al))),'이웃보다',{i:round(sum(v)/len(v)) for i,v in sorted(d.items())},'멈춤',sum(z['stops'] for z in l))
a={s:None for s in S}
for s in S:
    f=f'/home/user/work/han/w/{s}_stop1_0.json'
    if os.path.exists(f) and os.path.getsize(f):
        x=json.load(open(f));y=json.load(open(f'/home/user/work/han/r/24_stop_{s}.json'));print(s,'같은가',x['open']==y['open'],x['end']==y['end'],x['sec']==y['sec'])
