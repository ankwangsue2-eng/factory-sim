# mergeall.sh <rN> <기준커밋> <가지커밋...>
R=$1;B=$2;shift 2;cd /tmp/wt_R
for c in "$@";do git merge --no-edit $c 2>&1 | grep -E "CONFLICT|fatal";python3 /tmp/mg/resolve.py | tail -2|cut -c1-400;grep -rl "<<<<<<<" lab/gpt/a26 tools HANDOFF.md RULES.md|head;git add -A lab tools RULES.md HANDOFF.md;git commit -qm "합침 $c" >/dev/null;done
bash /tmp/mg/bump.sh $B $R|tail -1|cut -c1-300;git show $B:lab/gpt/a26/index.html > /tmp/old_index.html;python3 tools/packs_check.py /tmp/old_index.html lab/gpt/a26/index.html|tail -1
for f in $(git diff --name-only $B -- lab|grep 'js$');do node --check $f||echo BAD $f;done;grep -rl "<<<<<<<" lab/gpt/a26 tools|head -3
git add -A lab;git commit -qm "[factory] $R 합침";git log -1 --oneline
if grep -lE "^<<<<<<< " lab/gpt/a26/packs/*.js lab/gpt/a26/index.html;then echo "!! 합치다 만 표시 — 멈춤";exit 1;fi
F=/tmp/fz_$R;mkdir -p $F/lab;cp -al lab/gpt $F/lab/gpt;for f in $(cd lab/gpt/a26;ls index.html packs/*.js);do cp --remove-destination lab/gpt/a26/$f $F/lab/gpt/a26/$f;done
