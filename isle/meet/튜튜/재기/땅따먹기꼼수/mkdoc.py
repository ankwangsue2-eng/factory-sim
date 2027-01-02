import subprocess,json,re,sys
src='/home/user/isle_26/isle/js/'
js=subprocess.check_output(['node','-e',"const F=require('./fix.js');const o={};for(const k of ['p0','loss','ship','road','gap','left','say'])o[k]=F[k];console.log(JSON.stringify(o))"],text=True);F=json.loads(js)
T=open(src+'land.js').read()
def pair(a,b):
    assert T.count(a)==1,(a[:60],T.count(a));ln=T.split(a)[0].count('\n')+1
    return f"`land.js:{ln}` 있던 글\n```js\n{a}\n```\n바꿀 글\n```js\n{b}\n```"
# 같은 자리에 넣는 두 덩이(배, 도움)는 하나로
ship0,ship1=F['ship'];say0,say1,say2=F['say'];anc=ship1[1];assert say1[1]==anc
both=ship1[2][:-len(anc)]+say1[2]
P={'p0':pair(*F['p0'][0][1:]),'loss':'\n\n'.join(pair(*x[1:]) for x in F['loss']),'road':pair(*F['road'][0][1:]),'gap':pair(*F['gap'][0][1:]),'left':pair(*F['left'][0][1:]),'ship':pair(*ship0[1:]),'both':pair(anc,both),'say':pair(*say0[1:]),'range':pair(*say2[1:])}
t=open('꼼수틀.md').read()
for k,v in P.items():
    assert t.count('{{'+k+'}}')==1,k;t=t.replace('{{'+k+'}}',v)
t=t.replace('__END__',subprocess.check_output('TZ=Asia/Seoul date +%H:%M',shell=True,text=True).strip())
open('땅따먹기꼼수.md','w').write(t)
