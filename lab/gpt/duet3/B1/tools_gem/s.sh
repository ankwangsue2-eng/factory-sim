#!/bin/sh
# usage: s.sh <filename>  -> saves newest js tool result into 먹거리_그림/<filename>
F=$(ls -t /tmp/claude-tool-results/*/mcp-remote-devices-Claude_Browser__javascript_tool-*.txt | head -1)
python3 -I /home/claude/ws/wt-a9/lab/gpt/duet3/B1/tools_gem/save.py "$F" "/home/claude/ws/wt-a9/lab/gpt/duet3/B1/먹거리_그림/$1"
