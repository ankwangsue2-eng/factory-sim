import json,subprocess,sys,re
W='/tmp/wt_R'
def g(r,l):return subprocess.run(['git','-C',W,'show',f'{r}:lab/gpt/a26/packs/{l}.js'],capture_output=True,text=True).stdout.split('\n')
def P(L):
    s=L[1];i=s.index(']=')+2;j,e=json.JSONDecoder().raw_decode(s[i:]);return s[:i],j,s[i+e:]
BAD=[]
def m(b,o,t,p=''):
    if o==t or t==b:return o
    if o==b:return t
    if isinstance(o,dict) and isinstance(t,dict) and isinstance(b,dict):
        r={}
        for k in list(o)+[k for k in t if k not in o]:
            N=object();x,y,z=b.get(k,N),o.get(k,N),t.get(k,N)
            if y is N:
                if x is N:r[k]=z
                elif z!=x:BAD.append(p+'/'+k+' 지움/고침');r[k]=z
            elif z is N:
                if x is N:r[k]=y
                elif y!=x:BAD.append(p+'/'+k+' 고침/지움');r[k]=y
            elif x is N:
                r[k]=y if y==z else (BAD.append(p+'/'+k+' 둘 다 새로') or y)
            else:r[k]=m(x,y,z,p+'/'+k)
        return r
    if isinstance(o,list) and isinstance(t,list) and isinstance(b,list) and len(o)==len(t)==len(b):
        return [m(x,y,z,f'{p}[{i}]') for i,(x,y,z) in enumerate(zip(b,o,t))]
    BAD.append(f'{p}: {json.dumps(b,ensure_ascii=False)[:70]} | {json.dumps(o,ensure_ascii=False)[:90]} | {json.dumps(t,ensure_ascii=False)[:90]}');return o
R=['57f1dd2a','8940691b','298190e5','90ec2075']
mb=lambda a:subprocess.run(['git','-C',W,'merge-base','57f1dd2a',a],capture_output=True,text=True).stdout.strip()
for l in('B2','B3','B4','B5'):
    L=g('8940691b',l);h,cur,tail=P(L)
    for r in('298190e5','90ec2075'):
        b=mb(r);n=len(BAD);bb=P(g(b,l))[1];tt=P(g(r,l))[1];nb=g(b,l);nt=g(r,l)
        print(l,r,'밑=',b[:8],'이 가지가 고침:',bb!=tt,'다른 줄',[i for i in range(6) if i!=1 and nb[i]!=nt[i]]);cur=m(bb,cur,tt)
        for x in BAD[n:]:print('   겹침',x)
        for i in range(6):
            if i!=1 and nb[i]!=nt[i]:L[i]=nt[i]
    L[1]=h+json.dumps(cur,ensure_ascii=False,separators=(',',':'))+tail
    if '--write' in sys.argv:open(f'{W}/lab/gpt/a26/packs/{l}.js','w').write('\n'.join(L))
