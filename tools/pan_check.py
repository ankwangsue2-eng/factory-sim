#!/usr/bin/env python3
"""밀기·배율·돌리기 때 물건 모양이 바뀌는지 재는 검사 (광수 12/24 "확대든 축소든 방향 전환이든 모두 일정하게").

쓰는 법:  python3 tools/pan_check.py B1                      한 층
          python3 tools/pan_check.py B1,1F,2F --root lab/gpt/a26  여러 층 · 다른 판
          python3 tools/pan_check.py all                      22층 + 바깥(street)
          --spots 313.5,-33,.75;328,0,.75   자리(x,z,돌린 각[,높이]) 직접 주기   --spans 8,14,25   배율 직접 주기
          --quick  배율 셋·자리 둘만     --out 폴더  가장 많이 바뀐 장면을 그림으로 남김

재는 법: 카메라가 평행 투영이라 바닥을 화면 점 정수만큼 밀면 그림도 똑같이 그만큼만 움직여야 한다.
 1 밀기  가운데 그림과, 가로·세로로 10~40 % 민 그림을 같은 바닥끼리 겹쳐 12점 칸마다 평균 색을 견줌.
         한 칸이라도 색이 16 넘게 다르면 그 자리 물건의 모양·색·개수가 바뀐 것.
 2 배율  6~120. 이웃한 두 배율(3 % 차이) 그림을 크기 맞춰 견줌. 사슬 = 처음부터 끝까지 5 %씩 넓히며 갑자기 바뀌는 배율을 찾음.
 3 돌리기 8방향마다 1을 다시.
 4 멈춤  움직일 때 그림과 멈춘 뒤 그림.
 5 되돌아오기 민 뒤 처음 자리로 오면 처음 그림과 같은가.
가만히 있어도 바뀌는 칸(영상 화면 등)은 먼저 빼고 센다. 폰 속도는 여기서 재지 못한다(그래픽 카드 없음)."""
import sys,json,argparse,functools,http.server,threading,os,time,fcntl,base64
from playwright.sync_api import sync_playwright
ALL='B5 B4 B3 B2 B1 1F 2F 3F 4F 5F 6F 7F 8F 9F 10F 11F 12F 13F 14F 15F 16F 17F street'.split()
SPOTS={'B1':[(313.5,-33,.75),(328,0,.75),(289,-33,.75),(300,-4,.75)],'street':[(300,-60,3.3,2),(300,-50,3.3,62),(300,-50,3.3,75),(300,20,.1,30)]}
BASE=[(280,-10,.75),(312,-25,.75),(335,-55,.75),(290,-65,.75)]
SPANS=[6,9,14,19,25,32,40,50,64,85,120]
JS=r'''
(()=>{const g=WebGL2RenderingContext.prototype;for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=g[k];g[k]=function(m,...a){if(m===4)window.PANT=(window.PANT||0)+(k.startsWith('drawE')?a[0]:a[1])/3*(k.endsWith('Instanced')?a[a.length-1]:1);return o.call(this,m,...a)}}})();
window.PAN26={
 at(k){const h=k==='street'?1:/F$/.test(k)&&k!=='1F'?sectionFloors12[parseInt(k)-1].h:0;return h+(k==='street'?0:1)},
 shot(p,settle){
  finishInertia();armed=false;view=-2;setPose(p);window.PANT=0;
  if(window.B5){B5.pose(readPose());B5.render(b5Time,!!settle)}else draw();
  const g=R.getContext(),w=R.domElement.width,h=R.domElement.height,a=new Uint8Array(w*h*4);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,a);this.tri=Math.round(window.PANT);return {a,w,h}},
 // 같은 바닥끼리: B 의 (x+dx,y+dy) = A 의 (x,y). 칸마다 평균 색 차이.
 cells(A,B,dx,dy,mask,N=12){
  const {w,h}=A,cw=Math.floor(w/N),ch=Math.floor(h/N),out=new Float32Array(cw*ch).fill(-1);
  for(let j=2;j<ch-2;j++)for(let i=2;i<cw-2;i++){
   const X=i*N+dx,Y=j*N+dy;if(X<N*2||Y<N*2||X+N>w-N*2||Y+N>h-N*2||mask&&mask[j*cw+i])continue;
   const s=[0,0,0];
   for(let v=0;v<N;v++)for(let u=0;u<N;u++){const p=((j*N+v)*w+i*N+u)*4,q=((Y+v)*w+X+u)*4;for(let c=0;c<3;c++)s[c]+=A.a[p+c]-B.a[q+c]}
   out[j*cw+i]=Math.max(Math.abs(s[0]),Math.abs(s[1]),Math.abs(s[2]))/N/N}
  return out},
 sum(c){let n=0,b=0,m=0;for(const v of c)if(v>=0){n++;if(v>16)b++;if(v>m)m=v}return [b,n,+m.toFixed(1)]},
 move(p,H,px,py){const s=p[5]/H,a=p[3],e=p[4],r=px*s,f=py*s/Math.sin(e);return [p[0]-r*Math.cos(a)+f*Math.sin(a),p[1],p[2]+r*Math.sin(a)+f*Math.cos(a),a,e,p[5]]},
 zoom(A,B,k){ // B 는 A 보다 k 배 넓게 본 것: A 의 점을 B 에서 찾는다
  const {w,h}=A,N=16,cw=Math.floor(w/N),ch=Math.floor(h/N),out=[];
  for(let j=2;j<ch-2;j++)for(let i=2;i<cw-2;i++){const s=[0,0,0];
   for(let v=0;v<N;v++)for(let u=0;u<N;u++){const x=i*N+u,y=j*N+v,X=Math.round((x-w/2)/k+w/2),Y=Math.round((y-h/2)/k+h/2),p=(y*w+x)*4,q=(Y*w+X)*4;for(let c=0;c<3;c++)s[c]+=A.a[p+c]-B.a[q+c]}
   out.push(Math.max(...s.map(Math.abs))/N/N)}
  return out},
 chain(x,y,z,a,lo,hi,k,keep,e=.62){let A=null,H=0;const o=[];for(let h=lo;h<=hi;h*=k){const B=this.shot([x,y,z,a,e,h]);if(A){const r=this.sum(this.zoom(A,B,k));o.push([+H.toFixed(1),+h.toFixed(1),+(100*r[0]/r[1]).toFixed(2)]);if(keep&&r[0]/r[1]>.01)(this.jump??=[]).push([H,h])}A=B;H=h}return o},
 png(A){const c=document.createElement('canvas');c.width=A.w;c.height=A.h;const d=new ImageData(A.w,A.h);for(let y=0;y<A.h;y++)d.data.set(A.a.subarray((A.h-1-y)*A.w*4,(A.h-y)*A.w*4),y*A.w*4);c.getContext('2d').putImageData(d,0,0);return c.toDataURL('image/jpeg',.9)},
 pan(p,keep){
  this.shot(p);const A=this.shot(p),A2=this.shot(p),still=this.cells(A,A2,0,0),mask=still.map(v=>v>3?1:0);
  const out={tri:this.tri,bad:0,n:0,worst:0,at:null};
  for(const [fx,fy] of [[.4,0],[-.4,0],[0,.36],[0,-.36],[.15,.1]]){
   const dx=Math.round(fx*A.w),dy=Math.round(fy*A.h),B=this.shot(this.move(p,A.h,dx,dy)),r=this.sum(this.cells(A,B,dx,dy,mask));
   out.tri=Math.max(out.tri,this.tri);
   if(!out.at||r[0]>out.bad){out.bad=r[0];out.n=r[1];out.at=[fx,fy];if(keep)this.kept=[A,B]}out.worst=Math.max(out.worst,r[2])}
  const C=this.shot(p);out.back=this.sum(this.cells(A,C,0,0,mask))[0];
  this.shot(p,true);const D=this.shot(p,true);out.rest=this.sum(this.cells(A,D,0,0,mask))[0];
  return out},
 zooms(p){const A=this.shot(p),B=this.shot([...p.slice(0,5),p[5]*1.03]);const r=this.sum(this.zoom(A,B,1.03));return r}
}'''
def main():
 ap=argparse.ArgumentParser();ap.add_argument('floors');ap.add_argument('--root',default='lab/gpt/a26');ap.add_argument('--spots');ap.add_argument('--spans');ap.add_argument('--quick',action='store_true');ap.add_argument('--out');ap.add_argument('--limit',type=float,default=.4,help='바뀐 칸 %% 합격선(점점이 무늬·움직이는 물건 몫)');ap.add_argument('--nochain',action='store_true',help='배율 사슬 건너뜀');ap.add_argument('--json');ap.add_argument('--lock',default='/tmp/mg/br.lock')
 o=ap.parse_args();fl=ALL if o.floors=='all' else o.floors.split(',');root=os.path.abspath(o.root)
 if os.path.isdir(os.path.dirname(o.lock)):lk=open(o.lock,'w');fcntl.flock(lk,fcntl.LOCK_EX)
 class H(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.path.dirname(root)));threading.Thread(target=srv.serve_forever,daemon=True).start()
 UA='Mozilla/5.0 (Linux; Android 16; SM-S938N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'
 exe='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';fails=0;rep={}
 with sync_playwright() as w:
  for k in fl:
   b=w.chromium.launch(executable_path=exe if os.path.exists(exe) else None,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
   p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True);p.set_default_timeout(600000)
   p.on('pageerror',lambda e:print('  !! JS',str(e)[:300],flush=True))
   p.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(root)}/index.html',wait_until='domcontentloaded');p.evaluate('async()=>!!(await window.ready)')
   if k!='street':p.evaluate('async k=>{await enterFloor(k)}',k)
   p.wait_for_timeout(2500);p.evaluate(JS);p.evaluate("()=>{for(const n of ['paused']){try{eval(n+'=true')}catch{}}}")
   sp=[tuple(map(float,q.split(','))) for q in o.spots.split(';')] if o.spots else SPOTS.get(k,BASE)
   hs=[float(q) for q in o.spans.split(',')] if o.spans else SPANS
   if k=='street' and not o.spans:hs=[20,40,64,85,120]
   if o.quick:sp=sp[:2];hs=hs if o.spans else [9,14,32]
   y=p.evaluate('k=>PAN26.at(k)',k);e=.4 if k=='street' else .62;rows=[];worst=None
   sp=[q if len(q)>3 else (*q,y) for q in sp]
   for x,z,a,yy in sp: # 늦게 오는 그림·모형을 먼저 불러 둠
    p.evaluate('q=>{PAN26.shot(q)}',[x,yy,z,a,.62 if k!='street' else .4,min(hs[0],20)]);p.wait_for_timeout(6000 if k=='street' else 800)
   def go(kind,js,pose,*a):
    r=p.evaluate(js,[pose,*a]);return r
   print(f'== {k}',flush=True)
   for h in hs:
    tot=dict(bad=0,n=0,back=0,rest=0,tri=0);wh=''
    for i,(x,z,a,yy) in enumerate(sp):
     r=go('pan','([p,k])=>PAN26.pan(p,k)',[x,yy,z,a,e,h],bool(o.out));pc=100*r['bad']/max(1,r['n'])
     for q in ('bad','n','back','rest'):tot[q]+=r[q]
     tot['tri']=max(tot['tri'],r['tri'])
     if r['bad'] and pc>o.limit:wh+=f" ({x:g},{z:g}) {pc:.1f}%"
     if o.out and r['bad'] and (not worst or r['bad']>worst):
      worst=r['bad'];os.makedirs(o.out,exist_ok=True)
      for t,d in enumerate(p.evaluate('()=>PAN26.kept.map(a=>PAN26.png(a))')):open(f'{o.out}/{k}_{"가운데" if t==0 else "민것"}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
    pc=100*tot['bad']/max(1,tot['n']);zz=[go('z','([p])=>PAN26.zooms(p)',[x,yy,z,a,e,h]) for x,z,a,yy in sp];zp=100*sum(q[0] for q in zz)/max(1,sum(q[1] for q in zz))
    ok=pc<=o.limit and tot['back']<=2+tot['n']*o.limit/100 and tot['rest']<=2+tot['n']*o.limit/100
    rows.append(dict(kind='밀기',span=h,bad=tot['bad'],pct=round(pc,2),back=tot['back'],rest=tot['rest'],zoom=round(zp,2),tri=tot['tri'],ok=ok))
    print(f"  배율 {h:>4g}  밀기 바뀐 칸 {tot['bad']:>5} ({pc:5.2f}%)  되돌아옴 {tot['back']:>4}  멈춤 {tot['rest']:>4}  배율 3% {zp:5.2f}%  삼각형 {tot['tri']:>7}  {'합격' if ok else '불합격'+wh}",flush=True)
   x,z,a,yy=sp[0];res=[]
   for d in range(8):
    q=[x,yy,z,a+d*.7854,e,14 if k!='street' else 60];r=go('pan','([p,k])=>PAN26.pan(p,k)',q,False);res.append(100*r['bad']/max(1,r['n']))
   ok=max(res)<=o.limit;rows.append(dict(kind='돌리기',pct=[round(r,2) for r in res],ok=ok))
   print('  돌리기 8방향 밀 때 바뀐 % ',' '.join(f'{r:.2f}' for r in res),'합격' if ok else '불합격',flush=True)
   if not o.nochain:
    ch=sum((p.evaluate('([x,y,z,a,lo,hi,e])=>PAN26.chain(x,y,z,a,lo,hi,1.05,0,e)',[x,yy,z,a,hs[0],hs[-1],e]) for x,z,a,yy in (sp if k=='street' else sp[:1])),[]);j=[c for c in ch if c[2]>o.limit*2.5];rows.append(dict(kind='배율 사슬',jumps=j,ok=not j))
    print('  배율 사슬(5 % 씩) 튀는 곳',' '.join(f'{c[0]:g}→{c[1]:g}:{c[2]:.1f}%' for c in j) or '없음','합격' if not j else '불합격',flush=True)
   good=all(r['ok'] for r in rows);fails+=not good;rep[k]=rows;print(f"  {k} {'합격' if good else '불합격'}",flush=True);b.close()
 if o.json:json.dump(rep,open(o.json,'w'),ensure_ascii=False,indent=1)
 print('전체','불합격 층 %d'%fails if fails else '합격');sys.exit(1 if fails else 0)
if __name__=='__main__':main()
