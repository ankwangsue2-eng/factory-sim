"""python3 rr.py <old|new> jobs.json log : 메모리가 비면 6개씩 나눠 shotp 로 찍고, 터진 것은 다시"""
import sys,json,subprocess,time,os,re
w,f,log=sys.argv[1:4];J=json.load(open(f))
A=[j for j in J if not j['name'].startswith('다시') and j['name']!='나감'];D=[j for j in J if j['name'].startswith('다시')];out=[j for j in J if j['name']=='나감']
todo=[A[i:i+6] for i in range(0,len(A),6)]+[A[:1]+out+D[i:i+7] for i in range(0,len(D),7)]
L=open(log,'w',buffering=1)
def free():
    return int(re.search(r'MemAvailable:\s+(\d+)',open('/proc/meminfo').read())[1])/1024
n=0
while todo and n<60:
    n+=1;c=todo.pop(0);k=0
    while k<3:
        k=k+1 if free()>4300 else 0;time.sleep(1.5)
    t=f'/tmp/mg/rr_{os.getpid()}.json';json.dump(c,open(t,'w'))
    r=subprocess.run(['python3','/tmp/mg/shotp.py',w,t],capture_output=True,text=True).stdout
    bad=[j for j in c if not re.search(r'그리기 '+re.escape(j['name'])+r' \[',r)]
    L.write('\n'.join(l for l in r.split('\n') if 'crashed' not in l and '#####' not in l)+'\n')
    if bad:
        L.write(f'다시찍기 {len(bad)} 남은메모리 {free():.0f}\n');todo.append(c if out and out[0] in c else bad)
os.remove(t);L.write('끝\n' if not todo else '덜끝남\n끝\n')
