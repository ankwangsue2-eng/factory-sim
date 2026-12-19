# Retire only the placeholder merchandise. Keep game blockers and every printed fixture.
def cut_popup(src):
 a=src.index("function popup(")
 b=src.index("function strollerBay(",a)
 out=[]
 for line in src[a:b].splitlines():
  if '벽 진열장 2' in line or '평대 위 상품 더' in line or '앞 큰 상품 단' in line or '가운데 평대 + 상품' in line:continue
  if 'W(-.6,.2);obox' in line:line=line[:line.index(';for(let')]+ '}'
  elif 'W(1.3,.35);if' in line:line=line[:line.index(';for(let')].replace('seg:10','seg:32')+'}'
  elif '빵 진열 유리장' in line:line=line[:line.index(';const g=')]+'}}'
  out.append(line)
 result='\n'.join(out)
 assert 'W(-.6,.2)' in result and 'W(1.3,.35)' in result and 'K.goods[' not in result
 return src[:a]+result+'\n'+src[b:]
park=cut_popup(park)
