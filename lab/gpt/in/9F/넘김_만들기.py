#!/usr/bin/env python3
"""9층 ChatGPT 넘김 꾸러미 만들기 — 내용은 lab/gpt/in/9F/9F8F_넘김_공통.py 한 벌. 쓰는 법: python3 lab/gpt/in/9F/넘김_만들기.py → ChatGPT_넘김.md"""
import importlib.util, os, sys
s = importlib.util.spec_from_file_location('hand98', os.path.dirname(os.path.abspath(__file__)) + '/../9F/9F8F_넘김_공통.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
sys.exit(m.make('9F'))
