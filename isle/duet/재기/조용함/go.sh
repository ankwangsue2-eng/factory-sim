# sh go.sh <일감 파일> : 줄마다 "지도 나라수 씨앗 now|old [idle]"
cd "$(dirname "$0")"; mkdir -p r; xargs -P ${P:-4} -L1 sh -c 'f="r/$0_$1_$2_$3${4:+_$4}.json"; [ -s "$f" ] || { node one.js $0 $1 $2 $3 $4 > "$f.t" 2> "$f.e" && mv "$f.t" "$f" && rm -f "$f.e"; }' < $1
