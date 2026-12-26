# bump.sh <live commit> <꼬리>
cd /tmp/wt_R; if grep -rqE '^(<<<<<<<|>>>>>>>)' lab/gpt/a26 --include=*.js --include=index.html || [ -n "$(git diff --name-only --diff-filter=U)" ]; then echo '!! 부딪힌 자리 안 풀림'; exit 1; fi
cd /tmp/wt_R
python3 - "$1" "$2" <<'P'
import subprocess,sys
c,t=sys.argv[1:]
f=subprocess.check_output(['git','diff','--name-only',c,'--','lab/gpt/a26/packs/*.js'],text=True).split()
k=[x.split('/packs/')[1][:-3] for x in f]
p='lab/gpt/a26/index.html';s=open(p,encoding='utf8').read();a="const Loader18=(()=>{";assert s.count(a)==1
s=s.replace(a,"for(const k of %s)if(PACK26[k])PACK26[k]+='%s'/* %s 합침 */\n"%(repr(k),t,t)+a);open(p,'w',encoding='utf8').write(s);print(len(k),k)
P
# 번호가 직접 적힌 파일 확인
for f in escalator26 fable26 rest26; do a=$(git show $1:lab/gpt/a26/packs/$f.js|sha1sum); b=$(sha1sum < lab/gpt/a26/packs/$f.js); if [ "$a" != "$b" ]; then va=$(git show $1:lab/gpt/a26/index.html|grep -o "$f.js?v=[^\"']*"|head -1); vb=$(grep -o "$f.js?v=[^\"']*" lab/gpt/a26/index.html|head -1); [ "$va" = "$vb" ] && echo "!! $f.js 바뀌었는데 번호 그대로: $va"; fi; done
