import json,sys
G=[('big',101),('big',303),('big',404),('small',101),('small',303),('small',829309)]
ERA=['원시','고대','중세','화약','산업','대전','현대']
def L(p,f='0',G=G):
    r=[]
    for z,s in G:
        try:r.append(json.load(open(f'/home/user/work/gold/g2/{z}_{s}_{p}_{f}.json')))
        except Exception:pass
    return r
def S(l,k,e):return sum(o['E'][e][k] for o in l)
def p(a,b):return '·' if not b else f'{a/b*100:.0f}%'
def full(l):return [p(S(l,'full',e),S(l,'sec',e)) for e in range(7)]+[p(sum(S(l,'full',e) for e in range(7)),sum(S(l,'sec',e) for e in range(7)))]
def cnt(l,i):return [sum(o['E'][e]['cnt'][i] for o in l) for e in range(7)]
if __name__=='__main__':
    for pl,f in (('안삼','0'),('셋삼','0'),('공사','0'),('새것','0'),('셋삼','G1'),('셋삼','G2'),('공사','G12')):
        l=L(pl,f)
        if not l:continue
        print('==',pl,f,len(l),'망함',[o['ownDead'] for o in l],'끝',[o['end'] for o in l],'오류',sum(o['errs'] for o in l),'손보기',[o['mend'] for o in l],'마을',[o['towns'] for o in l])
        print(' 가득',full(l));print(' 빚',[p(S(l,'debt',e),S(l,'sec',e)) for e in range(7)])
        print(' 본해',[S(l,'n',e) for e in range(7)],'살것0',[p(c,S(l,'n',e)) for e,c in enumerate(cnt(l,0))],'3+',[p(c,S(l,'n',e)) for e,c in enumerate(cnt(l,3))],'산뒤가득',[p(S(l,'after',e),S(l,'n',e)) for e in range(7)])
        print(' 산해',[round(S(l,'y',e)/len(l)) for e in range(7)],'사라짐(해벌이)',[round(S(l,'lost',e)/len(l),1) for e in range(7)],'산것',[round(S(l,'spent',e)/len(l),1) for e in range(7)],'공사',[round(S(l,'work',e)/len(l),1) for e in range(7)],'지은',[round(S(l,'made',e)/len(l),1) for e in range(7)],[round(S(l,'made35',e)/len(l),1) for e in range(7)],'지을것없는해',[round(S(l,'none',e)/len(l)) for e in range(7)])
