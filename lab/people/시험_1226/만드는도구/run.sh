cd /home/claude/k6/r26/T
(python3 build_bake.py && flock -w 280 /tmp/chrome7.lock timeout 200 python3 bake.py | grep "!!\|콘솔" ; python3 simp.py; python3 pack.py | head -1; flock -w 280 /tmp/chrome7.lock timeout 200 python3 shot.py $1) 2>&1 | grep -v "agent-proxy\|google\|^If\|^Allowed\|ReadPixels"
