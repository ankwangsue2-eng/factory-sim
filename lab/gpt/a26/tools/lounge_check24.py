# 창가 라운지 배치 기계 검사(라운지배치 회의 최종/check.py를 저장소로 옮김, L2 12/20).
# 원본 좌표 = src/layout20/lounge24_layout.json(이 판의 원본). 검사: 바닥판 밖·방/코어/고체 겹침·문 앞 1.5 m·비움칸(피난)·가구끼리 겹침·앞 0.9 m 띠·소화기 앞 1 m·의자 규칙.
# L2 추가 종류: CF 마주 보는 라운지의자(앞 = +y, 앞 0.4 m 안 탁자) · DCF 마주 보는 식탁 의자 · BN 벤치.
# 쓰는 법: python3 tools/lounge_check24.py  → 층·쪽마다 오류, 오류 있으면 종료 코드 1
import json,sys,re,os
from shapely.geometry import Polygon,box,LineString,MultiLineString
from shapely.ops import unary_union
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B=A+'/src/layout20/'
D={10:(23.4,6.6),11:(30,6.5),12:(36.5,5.55),13:(42.05,5.5),14:(47.55,5.15),15:(52.7,5.05),16:(57.75,4.85)}
def polys(obj):
    # obj may be list of rings or list of polygons
    out=[]
    def rec(o):
        if isinstance(o,list) and o and isinstance(o[0],(int,float)): return
        if isinstance(o,list) and o and isinstance(o[0],list) and o[0] and isinstance(o[0][0],(int,float)):
            if len(o)>=3:
                p=Polygon(o).buffer(0)
                if p.area>0: out.append(p)
            return
        for e in o: rec(e)
    rec(obj); return out
L=json.load(open(B+'lounge24_layout.json',encoding='utf-8'))
def mir(r): return (r[0],r[1],round(80-r[4],3),r[3],round(80-r[2],3),r[5])
def mirk(k): return (k[0],80-k[3],k[2],80-k[1],k[4])
def side_items(f,v,side):
    F=[tuple(x) for x in v['F']];K=[tuple(k) for k in v['KEEP']];XF=[tuple(x) for x in v.get('XF',[])]
    if side=='E':
        drop=v.get('EAST_DROP',[])
        F=[x for x in F if x[1] not in drop and not any(isinstance(dv,float) and abs((x[2]+x[4])/2-dv)<0.01 for dv in drop)]
        F=[mir(x) for x in F]+[tuple(x) for x in v.get('EAST_ADD',[])]
        K=[mirk(k) for k in K]+[tuple(k) for k in v.get('EAST_KEEP',[])]
        XF=[(80-x[2],x[1],80-x[0],x[3]) for x in XF]
    return F,K,XF
def floor_geo(f,side):
    y0,dd=D[f]
    d=json.load(open(B+f'floor-{f}F.json'))
    plate=unary_union([Polygon(p).buffer(0) for p in d['plate']])
    rest=('전망 레스토랑 2','전망 레스토랑 3 · 전망 바')
    occ_all=unary_union([p for z in d['zones'] for p in polys(z[2])]+[p for c in d['cores'] for p in polys(c[3])]+polys(d['solids']))
    occ=unary_union([p for z in d['zones'] if not (f==16 and z[1] in rest) for p in polys(z[2])]+[p for c in d['cores'] for p in polys(c[3])]+polys(d['solids']))
    restp=unary_union([p for z in d['zones'] if f==16 and z[1] in rest for p in polys(z[2])])
    # 낭떠러지 가장자리 = 바닥판 테두리 중 바깥벽(x≈4/76)이 아닌 곳, 앞 띠~위층 끝 높이까지
    xa,xb=(4.3,30.0) if side=='W' else (50.0,75.7)
    bd=plate.boundary.intersection(box(xa,y0-0.05,xb,y0+dd+0.5))
    edge=bd.difference(occ.buffer(0.02))
    band=edge.buffer(0.9,cap_style=2).intersection(plate)
    # 16층 식당 앞도 낭떠러지(유리 난간)
    doors=[]
    for r in d['doors']:
        x=r[0]-260;y=18-r[1];w=r[3];rot=r[2]
        if not (xa-2<x<xb+2 and y0-0.5<y<y0+dd+1): continue
        vert=abs(abs(rot)-1.5708)<0.1
        if vert: cands=[box(x,y-w/2-0.3,x+1.5,y+w/2+0.3),box(x-1.5,y-w/2-0.3,x,y+w/2+0.3)]; span=box(x-0.5,y-w/2-0.3,x+0.5,y+w/2+0.3)
        else: cands=[box(x-w/2-0.3,y,x+w/2+0.3,y+1.5),box(x-w/2-0.3,y-1.5,x+w/2+0.3,y)]; span=box(x-w/2-0.3,y-0.5,x+w/2+0.3,y+0.5)
        clear=[c for c in cands if c.intersection(occ_all).area<0.5*c.area]
        doors.append((f'{r[4]}문({x:.1f},{y:.1f})',unary_union(clear) if clear else cands[0],span))
    return plate,occ,restp,band,edge,doors
def seats_of(k,l):
    if k in('C','CF','S','DC','DCF'): return 1
    if k=='BN': return int((float(re.search(r'([\d.]+)m',l).group(1)) if re.search(r'([\d.]+)m',l) else 1.2)/0.6)
    if k=='B': return int(re.search(r'(\d+)석',l).group(1))
    return 0
def covered(strip,geo): return strip.intersection(geo).area/strip.area if strip.area>0 else 0
if __name__=='__main__':
    res={}
    for fs,v in L.items():
        f=int(fs);y0,dd=D[f]
        for side in ('W','E'):
            F,K,XF=side_items(f,v,side)
            plate,occ,restp,band,edge,doors=floor_geo(f,side)
            errs=[];seats=0;ws=0;nf=0
            K_un=unary_union([box(a,b,c,e) for _,a,b,c,e in K]) if K else None
            cons=unary_union([box(a,b,c,e) for k,l,a,b,c,e in F if k=='K'])
            dts=unary_union([box(a,b,c,e) for k,l,a,b,c,e in F if k=='DT'])
            for k,l,a,b,c,e in F:
                r=box(a,b,c,e);seats+=seats_of(k,l);ws+=(k=='W');nf+=1
                if k=='X':
                    if r.distance(occ)>0.02: errs.append(f'{l} 벽에 안 붙음')
                    if r.intersection(occ).area>1e-4: errs.append(f'{l} 벽 속에 묻힘')
                    if r.distance(edge)<1.0: errs.append(f'{l} 낭떠러지 1m 안')
                    for dn,dc,span in doors:
                        if r.intersection(span).area>1e-5: errs.append(f'{l} ↔ {dn} 열린 폭+0.3m 안')
                    continue
                if not plate.buffer(0.001).contains(r): errs.append(f'{l} 바닥 밖')
                if r.intersection(occ).area>1e-4: errs.append(f'{l} 방·코어와 겹침 {r.intersection(occ).area:.3f}')
                if f==16 and k in('DT','DC','Q') and not restp.buffer(0.001).contains(r): errs.append(f'{l} 식당 밖')
                if f==16 and k in('C','S','K','T') and r.intersection(restp).area>1e-4: errs.append(f'{l} 식당 안으로 들어감')
                if k!='W' and r.intersection(band).area>1e-4: errs.append(f'{l} 앞·중정 0.9m 띠 침범 {r.intersection(band).area:.3f}')
                if k=='W' and r.intersection(band).area>1e-4: errs.append(f'{l} 낭떠러지 띠 침범')
                for kn,ka,kb,kc,ke in K:
                    if r.intersection(box(ka,kb,kc,ke)).area>1e-4: errs.append(f'{l} ↔ 비움칸 {kn}')
                for dn,dc,span in doors:
                    if r.intersection(dc).area>1e-4: errs.append(f'{l} ↔ {dn} 앞 1.5m')
                for k2,l2,a2,b2,c2,e2 in F:
                    if (k2,l2,a2,b2)==(k,l,a,b) or k2=='X' or 'R' in (k,k2): continue
                    if r.intersection(box(a2,b2,c2,e2)).area>1e-4: errs.append(f'{l} ↔ {l2} 겹침')
                # 의자 규칙
                if k=='C' and covered(box(a+0.05,e+0.12,c-0.05,e+0.15),unary_union([cons,occ]))<0.9: errs.append(f'{l}({a}) 등 뒤 0.15m에 콘솔·벽 없음(혼자 뜬 의자)')
                if k=='S' and covered(box(a,b-0.1,c,b-0.06),cons)<0.9: errs.append(f'{l}({a}) 앞에 바 상판 없음')
                if k=='B' and covered(box(a,e+0.12,c,e+0.15),occ)<0.9: errs.append(f'{l} 등 뒤가 진짜 벽 아님')
                if k=='DC' and covered(box(a,b-0.08,c,b-0.06),dts)<0.9: errs.append(f'{l}({a}) 앞에 식탁 없음')
                if k=='DCF' and covered(box(a,e+0.06,c,e+0.08),dts)<0.9: errs.append(f'{l}({a}) 앞(+y)에 식탁 없음')
                tabs=unary_union([box(a2,b2,c2,e2) for k2,l2,a2,b2,c2,e2 in F if k2 in('T','WT')])
                if k=='CF' and box(a+.1,e,c-.1,e+0.4).intersection(tabs).area<=0: errs.append(f'{l}({a}) 앞 0.4 m 안에 탁자 없음(혼자 뜬 의자)')
            for xf in XF:
                xr=box(*xf)
                for k2,l2,a2,b2,c2,e2 in F:
                    if k2 in('X','R'):continue
                    if xr.intersection(box(a2,b2,c2,e2)).area>1e-4: errs.append(f'소화기 앞 1m에 {l2}')
                if xr.intersection(occ).area>1e-3: errs.append('소화기 앞 1m가 벽 속')
            # 콘솔 길이 조건: 앞 의자 묶음보다 양쪽 0.05m 이상
            for k,l,a,b,c,e in F:
                if k!='K':continue
                fr=[x for x in F if x[0]=='C' and abs(x[5]-b)<0.2 and x[2]<c and x[4]>a]
                if fr and (min(x[2] for x in fr)<a+0.05 or max(x[4] for x in fr)>c-0.05): errs.append(f'{l} 의자 묶음보다 짧음')
            res[f'{f}{side}']=dict(seats=seats,wheel=ws,items=nf,errs=errs)
            print(f,side,'좌석',seats,'휠체어',ws,'가구',nf,'오류',len(errs),errs[:12])
    print('합계',sum(v['seats'] for v in res.values()),'휠체어',sum(v['wheel'] for v in res.values()),'오류',sum(len(v['errs']) for v in res.values()))
    sys.exit(1 if sum(len(v['errs']) for v in res.values()) else 0)
