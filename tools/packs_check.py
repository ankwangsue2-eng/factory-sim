# 층마다 부르는 묶음이 전 판보다 줄었는지 비교: packs.py <전 index.html> <새 index.html>
import re,sys,subprocess,json
def run(p):
    s=open(p,encoding='utf8').read()
    a=s.index("const floorPack=cinema?");b=s.index("await Loader18.run(key,['people'",a)
    js="const PEOPLE26=new Set(),location={search:''};const out={};for(const key of 'B5 B4 B3 B2 B1 1F 2F 3F 4F 5F 6F 7F 8F 9F 10F 11F 12F 13F 14F 15F 16F 17F'.split(' ')){const cinema=/F$/.test(key);"+s[a:b]+";out[key]=floorPack}console.log(JSON.stringify(out))"
    return json.loads(subprocess.check_output(['node','-e',js]))
o,n=run(sys.argv[1]),run(sys.argv[2]);bad=0
for k in o:
    m=set(o[k])-set(n[k]);p=set(n[k])-set(o[k])
    if m: bad=1
    if m or p: print(k,'빠짐' if m else '',*m,'더함' if p else '',*p)
print('불합격' if bad else '합격: 빠진 묶음 없음');sys.exit(bad)
