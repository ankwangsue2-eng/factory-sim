#!/bin/sh
# 영화관·마당 스침 시험 여러 판을 네 개씩 함께: sh tools/people_center_many.sh out 600 4F:77 4F:5 …  (층:시작값) — 한 줄 요약과 처음 스친 때를 out/ 에
O=$1; S=$2; shift 2; printf '%s\n' "$@" | O=$O S=$S xargs -P4 -I{} sh -c 'q={}; f=${q%%:*}; s=${q##*:}; LOG=1 node tools/people_center_check.cjs $f $S $s > "$O/스침_${f}_$s.txt"; r=$?; echo "$f 시작값 $s: $(tail -1 "$O/스침_${f}_$s.txt") $(grep "매장 [0-9]" "$O/스침_${f}_$s.txt" | grep -o "{.*" | cut -c1-260)"; exit $r'
