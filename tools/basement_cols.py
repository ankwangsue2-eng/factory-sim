#!/usr/bin/env python3
"""지하 2~5층 기둥 자리를 원본 표(lab/gpt/a26/levels/1910/cols26.json)대로 packs/B2~B5.js 에 넣는다.
  python3 tools/basement_cols.py          # 표와 packs 가 같은지만 봄(다르면 끝값 1)
  python3 tools/basement_cols.py --적용   # packs/B2~B5.js 의 park.cols · park.sides20 을 표대로 다시 씀
왜: 광수 12/25 18:15 "왜 차들 다니는 길에 기둥이 있어? 싹 다 정리해" — 기둥은 벽·칸 뒤 줄·빗금 섬에만, 층마다 같은 자리.
검사: python3 tools/basement_lane_check.py"""
import json,os,re,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');A=os.path.join(R,'lab/gpt/a26')
LV=('B2','B3','B4','B5')
def table():return json.load(open(os.path.join(A,'levels/1910/cols26.json'),encoding='utf-8'))
def num(v):return json.dumps(round(v,3))
def want(l,T=None):
    T=T or table();h=T['size']/2;cols=[];sides={}
    for m in sorted((m for m in T['master'] if l not in m['omit']),key=lambda m:(m['x'],m['z'])):
        x,z=m['x'],m['z'];cols.append([[round(x-h,3),round(z-h,3)],[round(x+h,3),round(z-h,3)],[round(x+h,3),round(z+h,3)],[round(x-h,3),round(z+h,3)]])
        if m['faces']:sides['%d/%d'%(round(x*10),round(z*10))]=m['faces']
    return cols,sides
def span(s,key):
    i=s.index('"park":');i=s.index('"'+key+'":',i)+len(key)+3;_,e=json.JSONDecoder().raw_decode(s[i:]);return i,i+e
def main():
    T=table();bad=0
    for l in LV:
        p=os.path.join(A,'packs',l+'.js');s=open(p,encoding='utf-8').read();cols,sides=want(l,T)
        for key,val in (('cols',cols),('sides20',sides)):
            a,b=span(s,key);new=json.dumps(val,separators=(',',':'))
            if json.loads(s[a:b])!=json.loads(new):
                bad+=1
                if '--적용' in sys.argv:s=s[:a]+new+s[b:]
                else:print(f'X {l} park.{key} 가 표와 다름')
        if '--적용' in sys.argv:open(p,'w',encoding='utf-8').write(s);print(l,'기둥',len(cols),'개')
    if '--적용' not in sys.argv:print('기둥 표와 packs 같음' if not bad else f'다름 {bad} — python3 tools/basement_cols.py --적용')
    return 0 if ('--적용' in sys.argv or not bad) else 1
if __name__=='__main__':sys.exit(main())
