# go.sh <일감 파일>: 줄마다 "지도 씨앗 고침"
xargs -P 4 -L1 sh -c 'f="r/$0_$1_$2.json"; [ -s "$f" ] || { node l.js $0 $1 $2 > "$f.t" 2> "$f.e" && mv "$f.t" "$f"; }' < $1
