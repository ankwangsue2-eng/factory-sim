#!/usr/bin/env python3
"""멀리·가까이 물건이 같은지 검사 (광수 12/25 "의자가 멀리서 볼 때랑 가까이서 볼 때랑 다르고").
쓰기: python3 tools/lod_match_check.py              코드 검사: 멀리용 대역(다른 모형·그림판)을 골라 쓰는 길이 남았는지. 0건이어야 통과(크롬 없이 바로 됨)
      python3 tools/lod_match_check.py --scene 2F 3F > 장면.json   그림 검사 장면: 사진 매크로(shotq/cue)로 돌리면 층마다 가까이 12 m 와 멀리 60 m 그림을
                                                          0.3 m 칸마다 견줘 [다름 건수, 자리…]를 돌려줌
      python3 tools/lod_match_check.py --plants 4F B2 밖 > 장면.json   식물 장면: 크기 6~100 m 스물두 가지(11 m 앞뒤 포함)로 그려 보며 화분·나무·꽃의 잎 세모가 같은 자리에
                                                          그대로 있는지 견줌. 빠지거나 바뀌면 그림으로 한 번 더 보고(색 차 12 넘음) "bad" 로 셈. 가려서 안 보이는 것만 준 것은 "hidden". bad 0 이어야 통과
12/25에 놓친 까닭: 층 파일(floor-NF)만 읽어 commons.js 의 테라스 카페를 안 봤고, 그림은 12 m·60 m 둘만 견줬는데 카페는 11 m 에서 바뀌어 둘 다 멀리용이었음 → packs 전부를 읽고 크기를 촘촘히.
새 층·새 물건을 넣을 때: 배율로 물건을 바꾸지 말 것. 둥근 면의 각 수처럼 눈에 안 보이는 것만 줄임(3·4·5·6층 slim, 1층 steps26)."""
import re,sys,json,os
ROOT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'lab/gpt/a26/packs')
H={'1F':0,'2F':6,'3F':12,'4F':17,'5F':21.5,'6F':26,'7F':30.5,'8F':34.7,'9F':38.9,'10F':43.1,'11F':47.3,'12F':51.5,'13F':55.7,'14F':59.9,'15F':64.1,'16F':68.3,'17F':72.5}
BAD=[(r'r\.band!==\(wide\?','가구를 배율에 따라 세 모형 가운데 하나로 바꿔 그림'),
 (r'for\(let lv of stock2\[i\]\?\[1\]:\[1,2,3\]\)','가구마다 멀리용 상자 모형을 따로 만듦'),
 (r'cuts\[i\]=(?!240)[^;]*\(55\+','선반을 멀리서 그림판으로 바꿈'),
 (r'Detail26\.tiny\(v26,2\*node\.radius\)','선반을 멀리서 그림판으로 바꿈'),
 (r"band=2;orient\(q\);overviewFaces",'멀리용 다섯 면 그림 상자'),
 (r'const a=62\+12\*rnd','가구를 62~74 m 에서 그림 상자로 바꿈'),
 (r'fixtureRange=(?!0[;,])[^;]*footprint','의자·화분을 넓게 볼 때 다른 색 상자로 바꿈'),
 (r'const mode=(?!2\b)[^;\n]*(?:fine|focused|precise|span|size)[^;\n]*\?','카페 가구·화분을 배율에 따라 다른 모형으로 바꿈'),
 (r'\bfar=cut&&span\s*>','멀리서 화분·의자를 단순한 모형(원경)으로 바꿈'),
 (r'Math\.abs\(area\)<pixel\*pixel','작은 면을 크기로 뺌(병·나무살이 이 빠짐)'),
 (r'\bcut=span>','멀리서 조각(잎·꽃)을 뺌'),
 (r'if\((?:distant199&&)?a\.small&&(?!!a\.flora)[^\n]*a\.(?:len|thin)<','작은 조각을 뺄 때 잎까지 뺌(!a.flora 없음)'),
 (r'(?:\.geometry|\b(?:mode|lod|detail|leaf|plant|tree|fine|near)\w*)\s*=\s*(?:span|size|zoom)\w*\s*[<>]=?\s*[\d.]+\s*\?(?!\(reductions)','배율로 모형을 골라 씀(사람·차의 reductions 밖)')]
SCENE=r'''async()=>{const Y=%s,E=1,NEAR=12,F=60,cv=R.domElement,W=cv.width,Hh=cv.height;paused=true;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})};
const X=[262,338],Z=[-62,17],as=W/Hh,grid=s=>{const w=s*as,h=s/Math.sin(E),nx=Math.ceil((X[1]-X[0])/w),nz=Math.ceil((Z[1]-Z[0])/h),o=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)o.push([X[0]+(X[1]-X[0])*(i+.5)/nx,Z[0]+(Z[1]-Z[0])*(j+.5)/nz]);return o};
const shot=(x,z,s)=>{const q=[x,Y,z,0,E,s];finishInertia();armed=false;view=-2;setPose(q);for(let i=0;i<2;i++){B5.pose(q);B5.render(b5Time)}};
const k=Hh/F,nw=Math.round(W*NEAR/F),nh=Math.round(Hh*NEAR/F),n=Math.max(3,Math.round(.3*k)),far=[];
for(const [x,z]of grid(F)){shot(x,z,F);const g=mk(W,Hh);g.drawImage(cv,0,0);far.push([x,z,g])}
const small=mk(nw,nh);small.imageSmoothingQuality='high';const rows=[];
for(const [x,z]of grid(NEAR)){shot(x,z,NEAR);small.drawImage(cv,0,0,nw,nh);const a=small.getImageData(0,0,nw,nh).data;
 let best=null;for(const [fx,fz,g]of far){const cx=W/2+(x-fx)*k,cy=Hh/2+(z-fz)*Math.sin(E)*k,m=Math.min(cx-nw/2,W-cx-nw/2,cy-nh/2,Hh-cy-nh/2);if(!best||m>best[0])best=[m,cx,cy,g]}
 const l=Math.round(best[1]-nw/2),t=Math.round(best[2]-nh/2),b=best[3].getImageData(l,t,nw,nh).data,gw=nw/n|0,gh=nh/n|0,hot=new Float32Array(gw*gh);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const p=[0,0,0],q=[0,0,0];let ok=1;for(let v=0;v<n;v++)for(let u=0;u<n;u++){const o=4*((j*n+v)*nw+i*n+u);if(!b[o+3])ok=0;for(let c=0;c<3;c++){p[c]+=a[o+c];q[c]+=b[o+c]}}if(ok){const d=Math.max(...p.map((v,c)=>Math.abs(v-q[c])))/n/n;if(d>26)hot[j*gw+i]=d}}
 for(let s=0;s<hot.length;s++)if(hot[s]){const st=[s],cl=[];let sum=0;while(st.length){const c=st.pop();if(!hot[c])continue;sum+=hot[c];hot[c]=0;cl.push(c);const i=c%%gw;if(i)st.push(c-1);if(i<gw-1)st.push(c+1);if(c>=gw)st.push(c-gw);if(c<hot.length-gw)st.push(c+gw)}
  if(cl.length>2){const i=cl.reduce((s,c)=>s+c%%gw,0)/cl.length,j=cl.reduce((s,c)=>s+(c/gw|0),0)/cl.length;rows.push([+(x+((i+.5)*n-nw/2)/k).toFixed(1),+(z+((j+.5)*n-nh/2)/k/Math.sin(E)).toFixed(1),cl.length,Math.round(sum/cl.length)])}}
 if(performance.now()%%7<1)await 0}
rows.sort((a,b)=>b[2]*b[3]-a[2]*a[3]);const u=[];for(const r of rows)if(u.every(v=>Math.hypot(v[0]-r[0],v[1]-r[1])>1.2))u.push(r);return [u.length,u.slice(0,40)]}'''
def scenes(floors):
 return [{'name':'견줌_'+f,'floor':f,'pose':[300,H[f],-20,0,1,60],'wait':500,'noshot':1,'js':SCENE%H[f]} for f in floors]
def plants(floors):
 js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lod_plants.js'),encoding='utf8').read().split('\n',1)[1]
 out=[]
 for f in floors:
  g={'span':90,'per':5,'max':24,'gap':2,'at':[300,-20],'near':[262,338,-62,17],'tile':10,'tol':12,'box':[255,345,-65,35,-50,120]}
  if re.match(r'B[2-5]$',f):g.update(span=200,tile=16,near=[225,395,-115,65],box=[200,420,-140,90,-3,5])
  sz=[6,8,10,11,12,14,16,18,20,22,25,28,31,34,37,40,50,55,60,70,80,100]
  q={'name':'식물_'+f,'pose':[300,H.get(f,0),-20,0,.95,60],'wait':300,'noshot':True,'js':js.replace('__SIZES__',json.dumps(sz)).replace('__H__',str(H.get(f,0))).replace('__GRID__',json.dumps(g))}
  if f!='밖':q['floor']=f
  out.append(q)
 return out
def main():
 if '--plants' in sys.argv:print(json.dumps(plants(sys.argv[sys.argv.index('--plants')+1:]),ensure_ascii=False));return 0
 if '--scene' in sys.argv:print(json.dumps(scenes(sys.argv[sys.argv.index('--scene')+1:]),ensure_ascii=False));return 0
 n=0
 for f in sorted(os.listdir(ROOT)):
  if not f.endswith('.js') or f.startswith(('clip-','model-')):continue
  s=open(os.path.join(ROOT,f),encoding='utf8').read()
  for pat,why in BAD:
   for m in re.finditer(pat,s):n+=1;print(f"{f}:{s.count(chr(10),0,m.start())+1} {why}")
 print('멀리·가까이 다른 물건:',n,'건');return 1 if n else 0
if __name__=='__main__':sys.exit(main())
