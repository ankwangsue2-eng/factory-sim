"""Run exact fixed-step trials. Never filters out failed runs.
python summarize6.py --jobs 6 /tmp/bd6runs
python summarize6.py --collect /tmp/bd6runs
The four standard one-hour records are the first hour of the corresponding
three-hour trials. Two additional seeds cover the former rubber band failures.
"""
import csv,json,hashlib,subprocess,sys,argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
HERE=Path(__file__).resolve().parent
R=HERE.parent/'report'
S3=[3311308543,11,22,33,44,55,66,77]
S1=[19911015,20261219]
def sourcehash(keys):
 data=b'\n'.join((HERE/(key+'.js')).read_bytes() for key in keys)+(HERE/'plan.json').read_bytes()
 return hashlib.sha256(data).hexdigest()
def collect(cache, output=R):
 results=[]
 ordered=[(3600,x,'60분')for x in S3[:4]]+[(10800,x,'180분')for x in S3]+[(3600,x,'놀이 옆 추가')for x in S1]
 for seconds,k,group in ordered:
  rec=json.loads((cache/f's{k}-{seconds}.json').read_text(encoding='utf8'))
  assert rec['seed']==k and rec['seconds']==seconds and rec['step']==.05
  assert len(rec['summary'])==38 and len(rec['carSummary'])==9
  assert rec['collisionSamples']==seconds*10+1 and rec['ledgerSamples']==seconds+1
  assert rec['signature']==sourcehash(rec['source']),f'다른 버전의 모의시험 {k}. 현재 소스로 다시 실행하세요.'
  rec['group']=group
  results.append(rec)
 assert len({r['signature']for r in results})==1
 def array(name):
  return [i for r in results for i in r[name]]
 summary=dict(signature=results[0]['signature'],step=.05,standard=4,stress=8,extra=2,
   passCount=sum(r['pass'] for r in results),total=len(results),alleyMin=min(r['alleyHits']for r in results),
   alleyTotal=results[0]['alleyTotal'],rovingMin=min(len(r['roving'])for r in results),
   homeMin=min(r['houses']for r in results),homeMax=max(r['houses']for r in results),
   carMax=max(array('carHold')),personMax=max(array('walkHold')),longCars=len(array('longCars')),
   lostCars=len(array('lostCars')),longWalkers=len(array('longWalkers')),slowWalkers=len(array('slowWalkers')),
   longRiders=len(array('longRiders')),ledgerErrors=sum(r['ledgerErrors']for r in results),jumps=len(array('jumps')),
   collisionCount=sum(sum(r['collisions'].values())for r in results),runs=results)
 (output/'tests').mkdir(exist_ok=True,parents=True)
 (output/'tests'/'long6.json').write_text(json.dumps(summary,ensure_ascii=False,separators=(',',':')),encoding='utf8')
 def sheet(file,head,lines):
  with open(output/file,'w',encoding='utf-8-sig',newline='')as f:
   w=csv.writer(f);w.writerow(head.split('|'));w.writerows(lines)
 main=[];people=[];alleys=[]
 for q in results:
  s=[q['group'],q['seed']]
  stats=q['events'];cars=q['carSummary'];co=q['collisions']
  main.append(s+['통과'if q['pass']else'미통과',q['seconds'],q['ledgerErrors'],q['alleyHits'],q['alleyTotal'],
    max([v[0]for v in q['alleyVisit'].values()],default=None) if q['alleyTotal']and not q['missing']else '',
    q['houses'],len(q['roving']),len(q['longWalkers']),len(q['slowWalkers']),max(q['walkHold']),
    len(q['longCars']),len(q['lostCars']),max(q['carHold']),min(z['completed']for z in cars),
    max(z['completed']for z in cars),min(z['lastMinute']for z in cars),
    stats['stops'],stats['rides'],stats['alights'],q['peopleInBus'],stats['trips'],
    co['pairs'],co['pedCar'],co['carPair'],len(q['jumps']),','.join(q['missing'])])
  for p in q['summary']:
   people.append(s+[p['id'],int(p['id']in q['roving']),p['choices'],p['eastStarts'],p['arrivals'],p['steps'],p['walked'],p['alleyCount'],p['walkingMinutes'],
     p['backHalfActive'],p['backHalfSlow'],p['peak'],p['since'],*(p.get('where')or['','']),p.get('reason',''),p['still'],*p['finalMinute'],p['task'],p['x'],p['y'],p['peakRide'],p['peakBoard']])
  for key in sorted(set(q['missing'])|set(q['alleyVisit'])):
   values=q['alleyVisit'].get(key)
   alleys.append(s+[key,'통행'if values else'미통행',*(values or ['']*4)])
 sheet('long6.csv','구분|초기 난수|결과|모의 초|장부 오류|지나간 골목|실제 골목|전수 통행 완료 초|도달 주택|동네 순회 인원|주민 90초 이상 정체|후반 저속 주민|주민 최장 정체 초|차 180초 이상 정체|종료 시 120초 이상 멈춘 차|차 최장 정지 초|최소 완주|최대 완주|마지막 60초 최소 주행 m|버스 정차|승차|하차|종료 시 탑승자|대문 통과|주민 간 근접|주민 차 접촉|차 간 접촉|보행 급변|미통행 골목', main)
 sheet('long6_people.csv','구분|초기 난수|인물 번호 0부터|동네 순회 여부|도보 출발|동쪽 x150 이상 출발 목적지|목적지 도달|방문 노드 수 중복 포함|도보 이동 m|지나간 골목 수 일부 포함|이동 역할 30초 이상인 분|후반 활동 분|후반 저속 분|최장 정체 초|시작 초|정체 x|정체 y|당시 행동|종료 시 정체 초|마지막 1분 이동 m|마지막 1분 외출 초|마지막 1분 이동 범위 m|마지막 행동|종료 x|종료 y|최장 탑승 초|최장 승하차 초',people)
 sheet('long6_alleys.csv','구분|초기 난수|골목 번호|통행 여부|첫 통과 초|인물 번호 0부터|시작 노드|끝 노드',alleys)
 print({k:v for k,v in summary.items()if k!='runs'},flush=True)
 return summary
def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('directory',type=Path)
 p.add_argument('--jobs',type=int,default=5)
 p.add_argument('--collect',action='store_true')
 p.add_argument('--output',type=Path,default=R)
 p.add_argument('--reuse',action='store_true',help='Reuse complete snapshots from the identical source')
 opts=p.parse_args()
 cache=opts.directory.resolve();cache.mkdir(parents=True,exist_ok=True)
 def one(seed):
  seconds=10800 if seed in S3 else 3600
  files=[cache/f's{seed}-{j}.json'for j in set([3600,seconds])]
  if opts.reuse and all(f.exists()for f in files):
   old=[json.loads(f.read_text(encoding='utf8'))for f in files]
   if all(r['signature']==sourcehash(r['source']) and r['seed']==seed and r['useEngine'] and 'longRiders' in r for r in old):return
  subprocess.run(['node','long6.cjs',str(seconds),str(seed),str(cache/f's{seed}')],cwd=HERE,check=True)
 if not opts.collect:
  # Longest tasks first; exercise the two known traffic incidents in the first wave.
  with ThreadPoolExecutor(max_workers=opts.jobs)as pool:list(pool.map(one,[33,22,3311308543,11,44,55,66,77,*S1]))
 summary=collect(cache,opts.output)
 return int(summary['passCount']!=summary['total'])
if __name__=='__main__':sys.exit(main())
