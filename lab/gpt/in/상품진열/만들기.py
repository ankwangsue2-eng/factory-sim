#!/usr/bin/env python3
"""목록/*.txt → 상품표 json(매장·가구·칸·그림 번호) (그림 번호는 임시 자리표). 쓰는 법: python3 만들기.py"""
import json,os,re,collections
H=os.path.dirname(os.path.abspath(__file__));L=H+'/목록/'
GAP={'fridge','wash','gui'}
def norm(s):return re.sub(r'(?<=[가-힣])2$','',s)
def read(F):
    shop=g=None;out=[];cnt=collections.Counter()
    for l in open(L+F+'_상품.txt'):
        l=l.strip()
        if not l or l[0]=='#':continue
        if l[0]=='&':shop=l[1:];continue
        if l[0]=='@':g=l[1:].split('|');k=0;continue
        a,e=l.split('=',1);n,c,q=a.split(',');per=int(g[3])
        out.append(dict(층=F,매장=shop,무엇=norm(g[0]),가구=g[1],몇번째=k//per+1,칸=k%per+1,놓는법=g[4],이름=n,색=c,개수=int(q),그림지시=e));k+=1
    return out
def books():
    out=[];cnt=collections.Counter()
    for l in open(L+'10F_책등.txt'):
        l=l.strip()
        if not l or l[0]=='#':continue
        w,r=l.split('|');a,e=r.split('=',1);n,c,q=a.split(',');k=cnt[w];cnt[w]+=1
        out.append(dict(층='10F',매장='페이지뜰(서점)',무엇=w,가구='bookw',몇번째=k//5+1,칸=k%5+1,놓는법='책등이 보이게 세움(책 사이 조금씩 비움)',이름=n,색=c,개수=int(q),그림지시=e))
    return out
def sheets(items,pre,cols,rows,start=1):
    n=cols*rows;S=[]
    for i in range(0,len(items),n):
        sid=f'{pre}{start+i//n:02d}'
        for j,o in enumerate(items[i:i+n]):o['그림']=f'{sid}-{j+1:02d}'
        S.append((sid,cols,rows,items[i:i+n]))
    return S
T10=read('10F');T9=read('9F');B=books()
S10=sheets([o for o in T10 if o['가구'] not in GAP],'A',6,4)+sheets([o for o in T10 if o['가구'] in GAP],'U',6,2)+sheets(B,'B',3,6)
S9=sheets([o for o in T9 if o['가구'] not in GAP],'E',6,4)+sheets([o for o in T9 if o['가구'] in GAP],'W',6,2)
allT=T10+B+T9
if __name__=='__main__':
    json.dump(allT,open(H+'/상품표_10F_9F.json','w'),ensure_ascii=False,indent=0)
    print('10층',len(T10)+len(B),'9층',len(T9))
