"""5·4·3층 매대표 공통: 도면 json → 매대 목록. 매장별 연출 말·그림 장·글은 층마다 줌."""
import json,os,re,sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../1F/매대표'))
from 매대_공통틀 import *
def run(H,fl,ORD,PR,SHEET,TITLE,NOTES,CHANGED,PX,DENSE={},RN={},꽉=False):
    O=json.load(open(f'{H}/../도면/{fl}_v2.1_안.json'))['objs'];PIC=json.load(open(H+'/../재질글씨그림/상품묶음.json'))['상품'];D=read(sorted(glob.glob(H+'/자료_*.txt')))
    FR={n for g,t,l in SHEET.values() for n in l}|{v['이름'] for v in PIC.values()};B=[];plan={p['이름'] for o in O if '상품' in o for p in o['상품']};moved=0;bad=[]
    for s,rooms,pre,_ in ORD:
        a,z=PR[s];pairs=[(x,y) for x in a for y in z];Q=random.Random('연출'+s);Q.shuffle(pairs);po=[p for p in POSE if '앉음' not in p and '난간' not in p];Q.shuffle(po);seen=set();KP={}
        L=sorted([(o['room'],o['진열번호'][-2:],i,o) for i,o in enumerate(O) if '상품' in o and o['room'] in rooms],key=lambda t:t[:3])
        for _r,_n,i,o in sorted(L,key=lambda t:(t[0],t[2])):KP[i]=[p for p in o['상품'] if p['이름'] not in seen];seen|={p['이름'] for p in o['상품']}
        for rm,n,i,o in L:
            key=n if len(rooms)==1 else f'{rm[-2:]}-{n}'
            if (s,key) not in D:bad.append((s,key,'줄 없음'));continue
            ks,ex=D[s,key];ks=[] if ks=='-' else ks.split(',');keep=KP[i];lb=o['label'];k=o['kind'];h=o['h'];big=k in('stage','win');names={p['이름'] for p in keep};ps=[]
            if big and set(ks)=={'한벌'}:
                for p in o['상품']:ps.append((p['이름'] if p['이름'] in names else p['이름']+' 입힌 한 벌','한벌',[p['색'],p['무늬색']],p['모양'],p['이름'] in names))
            else:
                moved+=len(o['상품'])-len(keep)
                if len(ks)!=len(keep):bad.append((s,key,ks,[p['이름'] for p in keep]));continue
                ps=[(RN.get(p['이름'],p['이름']),kk,[p['색'],p['무늬색']],p['모양'],True) for kk,p in zip(ks,keep)]
            rail_='행거' in lb and '사방' not in lb;fr='사방행거' in lb;w,d=o['w'],o['d']
            b=dict(번호=pre+key,도면번호=i,진열번호=o['진열번호'],매장=s,종류='연출' if big else '행거' if '일자' in lb else '벽장' if k=='shelf' else '섬',가구=f"{re.sub(r'[(].*','',lb).strip()} {w}×{d}×{h}",틀='네팔' if fr else '봉' if rail_ else '앞' if k=='shelf' else '위',보기='앞' if rail_ or k=='shelf' else '위',길이=w,깊이=d,높이=h,가운데=[r2(np.mean([p[0] for p in o['poly']])),r2(np.mean([p[1] for p in o['poly']]))],상품=[],연출=[])
            for nm,kk,c,mm in ex:
                if kk=='연출':t=re.search(r'높이 ([\d.]+)',mm);b['연출'].append(dict(이름=nm,색=[C[c]],모양=mm,크기=[.30,.22,float(t.group(1)) if t else .5]))
                else:ps.append((nm,kk,[C[c]],mm,False))
            dn=DENSE.get(s,1)
            if big:b['상판'],b['천장'],b['최소']=h,h+2.2,0
            elif fr or rail_:b['상판'],b['천장'],b['최소']=.1,h,0
            elif k=='shelf':
                b['상판']=.28;b['천장']=h-.10 if h>1.5 else h-.05;b['위쪽']=h<1.5;b['최소']=int(12*w/1.2*dn)
                if 꽉:b['꽉']=꽉;b['최소']=int(b['최소']*1.35)
                if '골프채' in lb:b['상판'],b['최소']=.18,int(8*w/1.2)
            elif '백' in lb and '골프백' in lb:b['상판'],b['천장'],b['최소']=.12,1.6,0
            elif '양면' in lb:b['상판'],b['단차'],b['천장'],b['최소']=r2(h-.45),.25,h+.35,int(14*min(1.6,w*d)*dn)
            elif '이단' in lb and h>.6:b['상판'],b['단차'],b['천장'],b['최소']=r2(h-.20),.20,h+.55,int(12*min(1.6,w*d/1.0)*dn)
            else:b['상판'],b['천장'],b['최소']=h,h+(.9 if any(t[1] in('우산','골프채') for t in ps) else .6),int(12*min(1.6,w*d/1.0)*dn)
            if 꽉==2:b['꽉']=2
            b['상품']=[dict(번호=f"{b['번호']}-{j}",이름=t[0],꼴=t[1],무리=K[t[1]][3],크기=list(K[t[1]][:3]),색=t[2],모양=t[3],도면품목=t[4]) for j,t in enumerate(ps,1)]
            for p in b['상품']:
                q=next((x for x,y in RN.items() if y==p['이름']),None)
                if q:p['도면이름']=q
                if p['무리']=='옷' and p['이름'] in FR:p['정면']=True
            if not big and not rail_ and not fr:x,y=pairs.pop();b['연출'].append(dict(이름=f'{x}·{y}',색=[],모양='곁 연출',크기=[.14,.10,.14]))
            b['연출']=[dict(번호=f"{b['번호']}-연{j}",꼴='연출',무리='연',도면품목=False,**p) for j,p in enumerate(b['연출'],1)]
            nd=sum(p['꼴']=='한벌' for p in b['상품'])
            if nd:b['자세']=[po.pop() for _ in range(nd)]
            B.append(b)
    if bad:print('자료 틀림',*bad,sep='\n ');sys.exit(1)
    layout(B,fl+'매대');colors(B,fl+'색')
    err=finish(B,H,fl,PIC,SHEET,TITLE,NOTES,[f'도면에서 같은 매장 두 자리에 놓였던 {moved}자리는 첫 자리만 그대로 두고 둘째 자리는 어울리는 새 상품으로 바꿈. 도면 {len(plan)}가지는 모두 나옴.','마네킹·쇼윈도에 같은 매장 옷이 다시 나오는 곳은 바꾸지 않고 "○○ 입힌 한 벌"로 적음(걸린 옷을 마네킹이 입은 것).','매대마다 곁 상품을 더하고 개수는 방식마다 다르게 함(도면의 똑같은 개수를 따르지 않음).','벽 진열은 몸통 크기와 자리를 그대로 두고 안쪽 선반·칸막이·봉 높이만 매대마다 다름. 사방행거는 팔마다 다른 옷과 높이.','이단 평대 앞단은 윗단보다 0.20 m 낮다고 보고 적음(어림). 실제가 다르면 바닥·위 값에 같은 차이를 더함.']+CHANGED,plan,{s:t for s,_,_,t in ORD},PX)
    sys.exit(bool(err))
