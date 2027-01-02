#!/bin/sh
# 공개할 묶음 만들기: 그림은 종류별 큰 그림(atlas) 몇 장으로 묶음
set -e; cd /home/claude/isle
node test/overlap_test.js 문 # 문지기: 지도에서 겹친 곳이 하나라도 있으면 여기서 멈춤(meet/큰지도/겹침_재발방지.md)
python3 test/face_gate.py # 문지기: 머리에 쓴 것과 얼굴 사이에 바탕이 보이거나 통째 얼굴이 빠지면 여기서 멈춤(광수 2027-01-01 투구)
O=${1:-/home/claude/isle_pub}; export O; mkdir -p $O; rm -rf $O/js $O/assets $O/index.html $O/style.css; mkdir -p $O/js $O/assets
cp index.html *.css $O/; cp -r assets/font assets/look $O/assets/ # look = css 배경용 그림(첫 화면, 시대가 바뀌는 날, 창 배경)
python3 - <<'P'
import os,json,re
from PIL import Image
A='/home/claude/isle/assets/cut';O=os.environ['O']+'/assets/';G={}; NEW=bool(re.search(r'NEWSOL == null\) I\.NEWSOL = 1',open('/home/claude/isle/js/folk.js',encoding='utf-8').read()))
for f in sorted(os.listdir(A)):
    if re.match(r'wks_(smith|\w+_night)',f): continue # 마을 시장·배움집은 낮 그림만(js/townsee.js)
    if re.match(r'dig_\w+_[02]\.',f): continue # 캐는 곳 세 단계 가운데 갓 지은 모습(_1)만 씀(js/mines.js pic)
    if re.match(r'folk_[gkpq]\d',f): continue # 얼굴 위에 얹던 투구·관·두건·머리띠: 이제 안 씀(2027-01-01)
    if re.match(r'(unitw?|folkm_h\d+)_|folkm_h' if NEW else r'(bsolw?|gun|tnk)_',f): continue # 병사 그림 두 벌 가운데 안 쓰는 벌(js/folk.js 의 NEWSOL)
    if f.endswith('.png'): G.setdefault(f[:-4].split('_')[0],[]).append(f)
# 받는 차례: 첫 화면(FIRST) → 놀이에 들어가기 전(나머지 모두) → 쉬는 틈(SOON) → 카드는 시대별로 18장씩 나눠 쓸 때. 지도가 처음에 굽는 그림을 새로 더하면 FIRST 에 넣을 것
FIRST='nature tiny mark cap capn top edge edgem sky skym ship shipf shipm shipx bwall bwallm site smith ico btn gnd gndt feat'.split(); SOON='backdrop town rise void page drm title'.split()
# 아직 코드가 안 부르는 그림은 안 묶음(파일은 assets/cut 에 그대로. 카드는 읽을 때만 받으니 모두 묶음). 코드에 그 이름 앞머리(예: 'node_')가 적히면 저절로 다시 묶임. 모두 묶으려면 ALLIMG=1
import re
L=G.pop('card',[]); C={}
js=''.join(open('/home/claude/isle/js/'+f,encoding='utf-8').read() for f in os.listdir('/home/claude/isle/js') if f.endswith('.js'))+open('/home/claude/isle/index.html',encoding='utf-8').read()
part=set(re.findall(r"['\"`]([a-z]{2,})(?:['\"`] *\+|\$\{)",js)) # 'bwall' + … 처럼 이어 만드는 앞머리
ONLY='bdr clm emo icb icr ics ict icz veh ssn ngt sky2 wth ftr ftx hlp mdl lnk wrk rvl rel rdo drm anf slim trn trp med ppl ctr pnl bfo2 gat sol gun shp ocn wkr wlw wks bsg wld trv hil rvr wsg ltr hdr inh crt vdc bsi hfx fst capt captw fall fallw ldr fal rst gin arw smf cld sct unk efx ric szn sgn omn vat hvn wav plt mts flg clb how exp lux lot wpn twc rsh fnd tie cvn tal twn'.split() # 'ic'+… 같은 다른 코드와 앞 글자만 같은 것: 코드에 'ics_' 처럼 그대로 적힐 때만 묶음
off=[] if os.environ.get('ALLIMG') else [k for k in G if k not in FIRST+SOON and not re.search(r"['\"`/.]"+k+'_',js) and (k in ONLY or not any(k.startswith(q) for q in part))]
print('안 묶음(코드가 아직 안 부름):',sum(len(G.pop(k)) for k in off),'장',' '.join(off))
for k in ('bsol','bsolw','gun','tnk'): # 병사는 시대마다 한 장: 그 시대가 될 때 받음(pack_loader.js armyArt)
    for f in G.pop(k,[]): G.setdefault('army-'+f.split('_')[1],[]).append(f)
for f in L: t=f[:-4].split('_')[-1]; C.setdefault(t if t in 'abcdeg' and len(t)==1 else 'x',[]).append(f)
for t,l in C.items():
    for i in range(0,len(l),18): G[f'card-{t}-{i//18}']=l[i:i+18]
M={}
for k,L in G.items():
    im=[Image.open(f'{A}/{f}').convert('RGBA') for f in L]; w=max(i.width for i in im);h=max(i.height for i in im); per=max(1,1536//w)
    T=Image.new('RGBA',(w*min(per,len(L)),h*(-(-len(L)//per))))
    for n,(f,i) in enumerate(zip(L,im)): x,y=n%per*w,n//per*h; T.paste(i,(x,y)); M[f[:-4]]=[k,x,y,i.width,i.height]
    
    import numpy as np
    a=np.array(T); u,inv=np.unique(a.reshape(-1,4),axis=0,return_inverse=True)
    if len(u)<=256:
        P=Image.fromarray(inv.reshape(a.shape[:2]).astype('uint8'),'P'); P.putpalette(u[:,:3].astype('uint8').tobytes()); P.save(O+k+'.png',optimize=True,transparency=bytes(u[:,3].astype('uint8').tolist()))
    else: print(k,len(u)); T.save(O+k+'.png',optimize=True)
j=lambda v:json.dumps(v,separators=(',',':')); F=[k for k in G if k in FIRST]; S=[k for k in SOON if k in G]; P=[k for k in G if k not in F and k not in S and not k.startswith(('card-','army-'))]
t=open('/home/claude/isle/pack_loader.js',encoding='utf-8').read()
for a,v in (('__M__ 그림',' 그림'),('__F__ 첫','첫'),('__P__ 놀이','놀이'),('__S__ 그','그')): t=t.replace(a,v)
for a,v in (('__M__',M),('__F__',F),('__P__',P),('__S__',S)): assert t.count(a)==1,a; t=t.replace(a,j(v))
open(O+'manifest.js','w',encoding='utf-8').write(t); print('첫 화면 그림',sum(os.path.getsize(O+k+'.png') for k in F)//1000,'KB / 들어가기 전',sum(os.path.getsize(O+k+'.png') for k in P)//1000,'KB',' '.join(P))
P
find $O -type f | wc -l; du -sh $O
mv $O/assets/font/Galmuri-OFL.md $O/assets/font/Galmuri-OFL.txt 2>/dev/null || true
mkdir -p $O/assets/cut; cp /home/claude/isle/assets/cut/card_camp.png $O/assets/cut/
# 코드 묶기: index.html에 적힌 순서 그대로 game.js 하나로. 지도를 뒤에서 그리는 일꾼은 draw.js(core+art_world+map)
python3 - <<'P'
import os,re
R='/home/claude/isle/';O=os.environ['O']+'/'
h=open(R+'index.html',encoding='utf-8').read(); L=re.findall(r'<script src="([^"]+)"></script>',h); assert L[0]=='js/core.js' and 'js/ui.js' in L and all(os.path.exists(R+f) for f in L if f.startswith('js/')),L
for f in re.findall(r'href="([^"]+\.css)"',h): assert os.path.exists(O+f),f
miss=[f for f in sorted(os.listdir(R+'js')) if 'js/'+f not in L]; print('안 담긴 파일',miss) if miss else None
get=lambda f:open((O if f=='assets/manifest.js' else R)+f,encoding='utf-8').read()
thin=lambda t:re.sub(r'^[ \t]*//[^\n`]*\n','',t,flags=re.M) # 한 줄짜리 설명만 뺌(원본은 그대로, 묶음만 작아짐)
join=lambda l:''.join('/* '+f+' */\n'+thin(t)+'\n;\n' for f,t in l)
T=[(f,get(f)) for f in L]; a="doc && doc.currentScript && doc.currentScript.src || ''"; i=L.index('js/map.js'); assert T[i][1].count(a)==1,'map.js의 일꾼 주소 줄이 바뀜'
T[i]=('js/map.js',T[i][1].replace(a,"doc && new URL('js/draw.js', doc.baseURI).href || ''"))
D=[x for x in T if re.match(r'js/(events_(data\d+|duet|words)|(why|battle|culture)_lines|wild)\.js$',x[0])]; T=[x for x in T if x not in D]; assert len(D)>15
open(O+'js/more.js','w',encoding='utf-8').write('/* 이야기 글: 첫 화면 뒤에 받음. 카드 차례는 한 파일일 때와 같게 */\nvar ISLE_OLD=(window.ISLE.EV_RAW=window.ISLE.EV_RAW||[]).splice(0);\n'+join(D)+'window.ISLE.EV_RAW.push(...ISLE_OLD);\n')
open(O+'js/game.js','w',encoding='utf-8').write(join(T)); open(O+'js/draw.js','w',encoding='utf-8').write(join([(f,get(f)) for f in ('js/core.js','js/art_world.js','js/map.js')]))
n=0
def one(m):
    global n; n+=1; return '<script src="js/game.js"></script>' if n==1 else ''
h=re.sub(r'<script src="[^"]+"></script>',one,h); open(O+'index.html','w',encoding='utf-8').write(re.sub(r'\n{2,}','\n',h)); print('묶은 코드',len(L),'개')
P
# 빈칸과 설명만 뺌(이름은 안 바꿈 → 고장 글에서 어디인지 그대로 보임). 도구가 없으면 그냥 둠
E=/opt/npm-tools/node_modules/.bin/esbuild; if [ -x $E ]; then for f in game draw more; do $E $O/js/$f.js --minify-whitespace --charset=utf8 --log-level=error --outfile=$O/js/$f.min && node -e "new Function(require('fs').readFileSync('$O/js/$f.min','utf8'))" && mv $O/js/$f.min $O/js/$f.js; done; fi; rm -f $O/js/*.min
# 글꼴: 게임에 나오는 글자만 남김(원본은 assets/font 에 그대로). 도구가 없으면 원본 그대로
python3 - <<'P'
import os,glob,hashlib,subprocess,shutil,gzip
O=os.environ['O']+'/'; t=''.join(open(f,encoding='utf-8').read() for f in glob.glob(O+'js/*.js')+glob.glob(O+'*.css')+[O+'index.html']); c=''.join(sorted({x for x in t if ord(x)>31}|set(map(chr,range(32,127)))))
for f in glob.glob(O+'assets/font/*.woff2'):
    k='/tmp/isle_font_'+hashlib.md5((c+os.path.basename(f)+str(os.path.getsize(f))).encode()).hexdigest()+'.woff2'
    if not os.path.exists(k):
        r=shutil.which('pyftsubset') and subprocess.run(['pyftsubset',f,'--text='+c,'--flavor=woff2','--layout-features=*','--output-file='+k],capture_output=True)
        if not r or r.returncode: print('글꼴 못 줄임(원본 씀)',os.path.basename(f)); continue
    shutil.copy(k,f)
z=lambda f:len(gzip.compress(open(f,'rb').read(),9)); h=open(O+'assets/manifest.js',encoding='utf-8').read() if os.path.exists(O+'assets/manifest.js') else ''
n=z(O+'js/game.js')+z(O+'index.html')+sum(z(f) for f in glob.glob(O+'*.css')); w=z(O+'js/draw.js'); g=sum(os.path.getsize(f) for f in glob.glob(O+'assets/font/Pretendard*.woff2')); print('첫 화면까지(압축): 코드',n//1000,'+ 지도 일꾼',w//1000,'+ 글꼴',g//1000,'KB')
P
for f in game draw more; do node --check $O/js/$f.js; done; ls $O/js
python3 test/pack_img_test.py $O # 문지기: 켜진 스위치가 부르는 병사 그림이 묶음에 다 있는지
