"""Offline input + compiled payload checks for A10's B5 west-lobby comparison.

Run python -B checks/spec.py after python -B src/build.py. No writes, downloads
or sibling A10 checkout are required. Frozen SHA-256 values come from A10,
whose standalone index.html SHA-256 was
1b55932ee2618c520999c94f69e1e7d74a83b7990d68a8e7d802a8325403bf61.
"""
import ast
import json
from collections import Counter
from hashlib import sha256
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GROUPS = {
    'B5/src/spec': (5, '42e2423e33074a378ca7f217aa9574485f2bbdbdf85d708efaad6ca43bf349d7'),
    'B5/src/game': (4, '4a52a833900e1910cb50d4678a7fa3f3ad362c14171dc4f4838205b833ddc931'),
    'B5/src': (34, '9599ba35cb45cd7971c4cdeaffe99784ef2a299ab1615d4804f9da5b1d643e3a'),
    'levels': (28, '0a6f25ad9ca498c1d8f8e7450d6ecf4c2ed83b9bd2e4c426a73cd8ff66c7c5c2'),
    'B1': (75, 'cfe668b536b764317b940d01af68133d85bfee60d898d729209c3e0270f2c946'),
    'src': (52, '2d47916e15de3fdc59cb694a62fcb2fda2c3bb0af4789b9e1c7fbb0d205de0d3'),
    'checks/pack10.json': (1, '77ceece2d229766d964e6a61e797b20adc346485c626ae37e5b28b340977d354'),
}
HOOK = b"exec((s/'../../lobby/install.py').read_text(encoding='utf8'))\n"
# The only insertions allowed OUTSIDE the B5 west module. For a future
# extension add an exact (new bytes, old bytes) pair here after reviewing its
# floor guard. The expected digest below stays pinned to A10.
REVERSE_HOOKS = [
    (b"if(LEVEL==='B5'&&Math.abs(x-271.625)<.02&&Math.abs(z+37.375)<1.45){\n"
     b"   hide(faces);out.planters++;continue\n  }\n  ", b""),
    (b"if(LEVEL==='B5')west=makeWest()\n ", b""),
    (b"get westDebug(){return boot.debug&&west?west.inspect():null},", b""),
    (b"if(west&&i<8){west.move(i,q,t,walk);return}", b""),
]


def digest(raw):
    return sha256(raw).hexdigest()


def check(ok, label):
    if not ok:
        raise SystemExit('FAIL ' + label)
    print('PASS', label)


def check_sources(root):
    for rel, expected in GROUPS.items():
        base = root / rel
        paths = [base] if base.is_file() else base.rglob('*')
        if rel == 'B5/src':
            paths = (p for p in base.iterdir() if p.name != 'build.py')
        records = {p.relative_to(root).as_posix(): digest(p.read_bytes())
                   for p in paths if p.is_file() and '__pycache__' not in p.parts}
        actual = len(records), digest(json.dumps(records, sort_keys=True).encode())
        check(actual == expected, f'{rel} ({len(records)} files, SHA-256)')
    raw = (root / 'B5/src/build.py').read_bytes().replace(b'\r\n', b'\n')
    check(raw.count(HOOK) == 1 and HOOK + b'combined=plans+' in raw and
          digest(raw.replace(HOOK, b'')) == 'd9e06c3f65b9d304608f00400b4a7f1e144b0ea21ff10e3e21745991181b18d9',
          'B5 build script differs only by the lobby hook')


def reverse_diff(root, parking):
    # Read only the literal list of local modules. Do not execute the installer.
    folder = root / 'lobby'
    tree = ast.parse((folder / 'install.py').read_text('utf8'))
    mods = next(ast.literal_eval(node.value) for node in tree.body
                if isinstance(node, ast.Assign) and
                any(isinstance(t, ast.Name) and t.id == 'mods' for t in node.targets))
    sources = [(folder / (name + '.js')).read_text('utf8') for name in mods
               if (folder / (name + '.js')).is_file()]
    block = 'let west=null;\n' + ';\n'.join(sources) + ';\n'
    block = block.replace('</script', r'<\/script').encode()
    check(parking.count(block) == 1, 'Embedded B5 west module matches local JS')
    restored = parking.replace(block, b'')
    for new, old in REVERSE_HOOKS:
        if restored.count(new) != 1:
            raise SystemExit('FAIL missing or repeated lobby hook: ' + new.decode())
        restored = restored.replace(new, old)
    check(digest(restored) == 'f029f978e47f15749a0cf6d2d83514519c255e1eeb0c85ece3565b9d04287625',
          'All compiled parking code outside the lobby module and reviewed hooks identical to A10')


def check_payload(root):
    data = (root / 'index.html').read_bytes()
    begin = data.index(b'function createParking(LEVEL){')
    end = data.index(b'</script>', begin)
    game_end = data.index(b'const DEPT_BUILD=window.DEPT_BUILD', begin, end)
    for name, section, target in (
        ('Exterior, floor plans, all embedded records', data[:begin],
         '637c65a4f836a31946515d34b940c20ce6f5b663d386b08ed3212f3601db68c4'),
        ('Parking game and geometry generator', data[begin:game_end],
         '08edb073a8e0271e8a25b467fbef7dad985e682d5709501450f140b4e810795a'),
        ('B1, controls and launch code', data[end:],
         '6bd9d4c2b448201a39b387e343ebc994d318b4bed44dda95b26b3451e15641d2'),
    ):
        check(digest(section) == target, name + ' identical to A10')
    reverse_diff(root, data[begin:end])
    tag = b'const floorSource='
    text = data[data.index(tag) + len(tag):begin].decode('utf8')
    levels, _ = json.JSONDecoder().raw_decode(text)
    for level in ['B5', 'B4', 'B3', 'B2']:
        specs = root / ('B5/src/spec' if level == 'B5' else 'levels')
        expected = [json.loads((specs / f'{level}_{key}.json').read_text('utf-8-sig'))
                    for key in ('walls_doors', 'floor_marks', 'signs_objects')]
        check(json.loads(levels[level]) == expected, level + ' full records including positions and sizes')
    structure, marks, signs = json.loads(levels['B5'])
    counts = [len(x) for x in [structure['walls'], structure['doors'], marks['stalls'],
                               signs['labels'], signs['hangs'], signs['wallAttach'], signs['objs']]]
    check(counts == [481, 69, 265, 1236, 68, 85, 49],
          f'B5 walls, doors, stalls, labels, hangers, mounts, object types = {counts}')
    check(Counter(d['type'] for d in structure['doors']) == structure['door_type_count'],
          'B5 door types')
    check(all(name in data[game_end:end] for name in
              [b'function westGarden(', b'function westStone(', b'function westWall(', b'function westPram(']),
          'West lobby scene components included')
    print('index.html SHA-256', digest(data))


if __name__ == '__main__':
    check_sources(ROOT)
    check_payload(ROOT)
