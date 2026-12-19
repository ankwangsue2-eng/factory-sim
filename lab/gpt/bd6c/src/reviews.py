import json,csv
from pathlib import Path
R=Path('../report')
def info(k):return json.load(open(R/'tests'/(k+'.json')))
res=info('residents');events=info('movement')['events'][-1][1];e=info('actions');cast=info('cast');pilot=info('pilot')
rows=list(csv.reader(open(R/'checks.csv',encoding='utf-8-sig')))[:78]
def check(label,n,ok):
 rows.append([label,n,n if ok else 0,0 if ok else n,'','',''])
 if not ok:raise ValueError(label)
check('R01 대표 5명 시험',5,pilot['people']==5 and all(i['gl']==0 for i in pilot['rows']))
check('R02 D01~10 등장인물 일대일',38,len(set(r[0] for r in res))==38 and sorted(sum(cast['groups'],[]))==list(range(38)) and len(res)==38)
check('R03 인물 도감과 동네에서 찾기',38,e['album']==38 and len(e['locate'])==6 and e['gl']==0)
for j,(key,word)in enumerate([('rides','승차'),('alights','하차'),('trips','대문 통과'),('stops','버스 정차')]):check(f'R0{4+j} '+word+' 발생',events[key],events[key]>0)
check('R08 서로 다른 두 정류장 승하차',2,all(e.get('bus'+str(j)) for j in (0,1)))
cs=info('cameras')
check('R09 C1~14 주 화면 그리기 60회 이하',14,all(cs['C'+str(i)]['gl']==0 and cs['C'+str(i)]['stats']['calls']<=60 for i in range(1,15)))
check('R10 두 배율 골목·큰길 세 동작 측정',12,len(info('simulation'))==4 and all(len(g['rows'])==3 for g in info('simulation')))
tag=Path.cwd().parent.name
if tag=='bd4' or tag.startswith(('bd5','bd6')):exec(Path('finalchecks.py').read_text())
if tag.startswith(('bd5','bd6')):exec(Path('upgrades.py').read_text())
with open(R/'checks.csv','w',encoding='utf-8-sig',newline='')as f:csv.writer(f).writerows(rows)
print(len(rows)-1,'passed')
