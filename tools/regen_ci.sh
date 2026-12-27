#!/bin/sh
# 사람 자리 자동 파일을 깃허브 컴퓨터에서 층마다 나눠 다시 뽑음: sh tools/regen_ci.sh 1F 2F … → 바뀐 파일을 out/바뀐것/ 에 그대로
for f in "$@"; do timeout 900 node tools/people_floor.cjs $f --minutes 1 --seeds 1 --make 2>&1 | grep -E "합격|실패|Error" | tail -2; done
mkdir -p out/바뀐것; git -c core.quotepath=off status --porcelain lab | cut -c4- | while read -r p; do [ -f "$p" ] && mkdir -p "out/바뀐것/$(dirname "$p")" && cp "$p" "out/바뀐것/$p"; done; ls out/바뀐것 | head
