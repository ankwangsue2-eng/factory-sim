#!/usr/bin/env python3
"""5시 매장 입구를 7시 입구의 거울 자리로 (광수 12/27 "반대랑 똑같이 대칭"). python3 tools/vmd_door.py [2F 3F 4F 5F 6F]
층 자료(packs/floor-XF.js 첫 줄 자료)의 문·유리·간판·유도등·도난 방지 기둥과 tools/shops26_items.json 의 문·집기 자리를 같이 옮김. 몇 번 돌려도 같음. 이 뒤에 shops26_vmd.py → people_floor.cjs"""
import json,math,os,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');J=R+'/tools/shops26_items.json';M=json.load(open(J));n3=lambda v:round(v,4)
for F in [a for a in sys.argv[1:]] or ['2F','3F','4F','5F','6F']:
    P=R+f'/lab/gpt/a26/packs/floor-{F}.js';s=open(P,encoding='utf8').read();i=s.index('={',s.index('window.sectionFloors12['))+1;d,n=json.JSONDecoder().raw_decode(s[i:]);u=d['unit'+F[:-1]]
    near=lambda x,y:min((q for q in d['doors'] if q[4]=='open'),key=lambda q:math.hypot(q[0]-260-x,18-q[1]-y))
    r=near(61.7,9.6);l=near(19.3,8.14);assert 15<l[0]-260<22 and 58<r[0]-260<64;own,to=r[5],l[5];x0,y0,a0=r[0]-260,18-r[1],r[2];x1,y1,a1=80-(l[0]-260),18-l[1],-l[2]
    if math.hypot(x1-x0,y1-y0)<.02:print(F,'이미 옮김');continue
    t=a1-a0;c,z=math.cos(t),math.sin(t);mv=lambda x,y:(n3(x1+(x-x0)*c-(y-y0)*z),n3(y1+(x-x0)*z+(y-y0)*c))
    r[0],r[1],r[2]=round(260+x1,5),l[1],round(a1,8)
    # 유리벽 토막: 두 입구에 걸친 구간만 7시 것의 거울로
    lo,hi=min(x0,x1)-1.1,max(x0,x1)+1.1;shop=lambda e,k:len(e)>6 and e[6]==k
    left=[e for e in d['edges'] if shop(e,to) and lo<340-e[0]<hi and 4<18-e[1]<12];cut=[e for e in d['edges'] if shop(e,own) and lo<e[0]-260<hi and 4<18-e[1]<12]
    new=[[round(600-e[0],5),e[1],-e[2],*e[3:6],own,*e[7:]] for e in left]
    LEN=lambda L:sum(e[3] for e in L);assert abs(LEN(new)-LEN(cut))<.06,(F,LEN(new),LEN(cut),new,cut)
    k=d['edges'].index(cut[0]);d['edges']=[e for e in d['edges'] if e not in cut];d['edges'][k:k]=new
    for q in u.get('openings') or []:
        if q.get('own')==own and q.get('typ')=='open':q['x'],q['y'],q['a']=n3(x1),n3(y1),round(a1,8)
    for q in d.get('retail20') or []:
        if q['id']==own:q['door'][0],q['door'][1]=mv(*q['door'][:2]);q['door'][4]=round(q['door'][4]+t,5)
    def go(q):
        q['x'],q['y']=mv(q['x'],q['y']);q['a']=n3(q['a']+t)
        if q.get('poly'):q['poly']=[[round(v,3) for v in mv(*p)] for p in q['poly']]
        if q.get('게임'):q['게임']=[round(260+q['x'],3),round(18-q['y'],3)]
    ids=[]
    for L_ in ('items','wallFire'):
        for i_,q in u.get(L_) or []:
            if q['kind']=='gate' and q['room']==own or q['kind']=='shopsign' and math.hypot(q['x']-x0,q['y']-y0)<1.5 or q['kind']=='exitsign' and q.get('door')==own and math.hypot(q['x']-x0,q['y']-y0)<1:go(q);ids.append((str(i_),q))
    for i_,q in ids:
        m=M[F]['items'].get(i_)
        if m:m.update(x=q['x'],y=q['y'],a=q['a']);m.get('poly') and m.update(poly=q['poly'])
    for q in M[F]['doors']:
        if 'open' in q['name'] and math.hypot(q['x']-x0,q['y']-y0)<.4:q.update(x=n3(x1),y=n3(y1),tx=n3(math.cos(a1)),ty=n3(math.sin(a1)))
    open(P,'w',encoding='utf8').write(s[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+s[i+n:]);print(F,own,'입구',(round(x0,2),round(y0,2)),'→',(round(x1,2),round(y1,2)),'유리',len(cut),'→',len(new),'같이 옮긴 것',[(k,q['kind']) for k,q in ids])
json.dump(M,open(J,'w'),ensure_ascii=False,separators=(',',':'))
