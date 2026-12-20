"""Apply the R18 neighbour filter to a supplied checkout's docs/dept/tools/build.py.

Run once to preview, then with --apply to write. No dependency on the CAD runtime.
Only a unique category membership test with the two known exclusions is eligible.
"""
import argparse
import ast
import difflib
from pathlib import Path

def include_escalator(source):
    tree = ast.parse(source)
    candidates = []
    for node in ast.walk(tree):
        if not isinstance(node, ast.Compare) or len(node.ops) != 1:
            continue
        if not isinstance(node.ops[0], (ast.In, ast.NotIn)):
            continue
        key = node.left
        category = (isinstance(key, ast.Name) and key.id == "cat"
                    or isinstance(key, ast.Attribute) and key.attr == "cat"
                    or isinstance(key, ast.Subscript) and getattr(key.slice, "value", None) == "cat"
                    or isinstance(key, ast.Call) and isinstance(key.func, ast.Attribute)
                    and key.func.attr == "get" and key.args and getattr(key.args[0], "value", None) == "cat")
        items = node.comparators[0]
        if not category or not isinstance(items, (ast.Tuple, ast.List, ast.Set)):
            continue
        values = [getattr(element, "value", None) for element in items.elts]
        if sorted(str(v) for v in values) in (["ev", "shaft"], ["esc", "ev", "shaft"]):
            candidates.append((items, "esc" in values))
    if len(candidates) != 1:
        raise ValueError("Expected exactly one shaft/ev category test. Found %s." % len(candidates))
    items, done = candidates[0]
    if done:
        return source
    # Python AST column offsets are UTF-8 byte offsets. Keep Korean comments,
    # CRLF, trailing commas, and the original quote style intact.
    last = items.elts[-1]
    raw = source.encode("utf-8")
    j = sum(map(len, raw.splitlines(keepends=True)[:last.end_lineno - 1])) + last.end_col_offset
    q = raw[j - 1:j]
    revised = (raw[:j] + b", " + q + b"esc" + q + raw[j:]).decode("utf-8")
    ast.parse(revised)
    return revised

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("build_py", type=Path)
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    target = args.build_py
    if target.name != "build.py":
        ap.error("Pass the target docs/dept/tools/build.py")
    raw = target.read_bytes()
    code = raw.decode("utf-8-sig")
    revised = include_escalator(code)
    if code == revised:
        print("Already excludes esc.")
        return
    print("".join(difflib.unified_diff(code.splitlines(True), revised.splitlines(True),
                                       str(target), str(target))))
    if args.apply:
        target.write_bytes(revised.encode("utf-8-sig" if raw.startswith(b"\xef\xbb\xbf") else "utf-8"))

if __name__ == "__main__":
    main()
