#!/bin/sh
# 쓰는 법: sh tools/install_hooks.sh <이름: 본계정|부계정|Duet>
# push 할 때마다 tools/worklock.py check 를 자동 실행 → 잠금 없으면 push 막힘
[ -z "$1" ] && echo "이름을 넣으세요: 본계정 / 부계정 / Duet" && exit 1
git config worklock.name "$1"
cat > .git/hooks/pre-push <<'H'
#!/bin/sh
N=$(git config worklock.name)
git fetch -q origin main
python3 tools/worklock.py check "$N" origin/main || exit 1
H
chmod +x .git/hooks/pre-push
echo "설치함: $1 (push 전 잠금 검사)"
