# 원본 소스(읽기만) + 최소 고침 3곳(동작 갈고리) + bake.js → bake.html
from pathlib import Path
S=Path('/home/claude/ws/kw6/lab/gpt/p_body/src');T=Path('/home/claude/k6/r26/T')
R=lambda n:(S/(n+'.js')).read_text('utf-8-sig')
def rep(s,a,b):
    assert s.count(a)==1,(a,s.count(a));return s.replace(a,b)
staff=R('staff')
staff=rep(staff,"const pace=active&&job.walk,","const CL=window.CLIP,pace=CL?!!CL.walk:active&&job.walk,")
staff=rep(staff,"upper.position.copy(hip);","if(CL&&CL.hip)CL.hip(hip);upper.position.copy(hip);")
staff=rep(staff,"joint.x=mix(joint.x,(h.x+b.x)*.5,.35)","joint.x=mix(joint.x,(h.x+b.x)*.5,.35);if(CL&&CL.leg)CL.leg(s,h,shoe,joint)")
staff=rep(staff,"skirt.userData.fit(knees,false,0,shell,hip)","(CL&&CL.skirt?CL.skirt(skirt,hip):skirt.userData.fit(knees,!!pace,0,shell,hip))")
staff=rep(staff," choreo(f)"," if(CL&&CL.over){choreo({...f,active:!!CL.walk&&id==='cleaner',arm(){},nod(){},lean(){}});CL.over(f,hip,id,slots)}else choreo(f)")
staff=rep(staff,"const step=id==='cleaner'?205:266","const step=id==='cleaner'?205:job.skirt?185:266")
staff=rep(staff,"  return {wrists,elbows}","  if(CL&&CL.post)CL.post(root);return {wrists,elbows}")
tl=R('tailoring')
# 앉을 때 바지 윗부분이 허벅지를 따라 굽게
tl=rep(tl,"const loc=V(x,y+inside*inside*22*open,zz).applyQuaternion","const loc=(window.CLIP&&CLIP.bend?CLIP.bend(V(x,y+inside*inside*22*open,zz)):V(x,y+inside*inside*22*open,zz)).applyQuaternion")
sec=rep(R('security'),"sin(f.t*1.22)","sin(f.t*(window.CLIP?TAU448:1.22))")
app=[R('common'),R('crowd'),R('hands'),R('pumps'),tl,staff,R('faces'),R('service'),R('transport'),R('shop'),sec,R('scene')]
html='<!doctype html><meta charset=utf-8><canvas id=stage width=780 height=1000></canvas><script>'+R('three.r147.min')+'</script><script>const TAU448=Math.PI*2/4.48,DATA={};\n'+';\n'.join(app)+'\n</script><script>'+(T/'bake.js').read_text()+'</script>'
(T/'bake.html').write_text(html)
