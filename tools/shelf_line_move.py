# 4~6층: 장과 상품을 그 자리에서 그리는 층 → 자리·폭·깊이·높이만 바꾸면 상품도 따라감
if '--write' in sys.argv:
    p=A26+f'/packs/floor-{FL}.js';t=open(p,encoding='utf8').read()
    t=re.sub(r"[ \t]*//@한줄1225[^\n]*\n.*?//@끝한줄\n",'',t,flags=re.S);J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    items=[[i,v['x'],v['y'],v['a'],v['w'],v['d'],v['h'],poly_of(v['x'],v['y'],v['a'],v['w'],v['d'])] for i,v in new.items()]+MV
    m=re.search(r"^ const what=new Map\(p\.items\);",t,re.M) or re.search(r"^ const root=new T\.Group\(\);root\.name=",t,re.M);print('자리',m and m.group(0)[:40])
    t=t[:m.start()]+f''' //@한줄1225a  벽 진열장을 벽(휜 벽은 휜 대로)을 따라 틈 없이 한 줄로(광수 12/25). tools/shelf_line.py 가 만듦 — 손으로 고치지 말 것
 if(!p.line1225){{p.line1225=true
  const at=new Map(p.items)
  for(const [i,x,y,a,w,d,h,poly]of {J(items)}){{const q=at.get(i);if(q)Object.assign(q,{{w0:q.w,h0:q.h,x,y,a,w,d,h,poly,'게임':[260+x,18-y]}})}}
 }}
 //@끝한줄
'''+t[m.start():];open(p,'w',encoding='utf8').write(t);print('씀')
