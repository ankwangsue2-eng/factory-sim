# ChatGPT에 줄 지시 글 (영어 그대로 붙여 넣기)
같이 줄 것 = 이 폴더 전체(zip) + 시작 판 a26. 부장이 보낼 때 단계(Max)·중간 저장·진행 ○○% 줄은 `tools/gpt_다음단계.py`대로 더함.
```
TEST SHOP: 9F HUMMIO (small appliances). Make the goods feel like floors 14-17, and build two versions A and B so Kwangsu can compare them.

WHAT "GOOD" MEANS
Look at 기준사진/14F, 15F, 16F, 17F jpg first. Those floors work because of: a real material picture on every surface, rounded edges with a visible thickness, soft light/dark change over a curved face, small parts (piping, brass feet, handles, seams) and a soft contact shadow where each thing touches the floor or table. 지금_a26_*.jpg is the shop today: the same small blocks repeated on every shelf. It must not look like that.

INPUT
- 상품60.json: 60 products. Each has its fixture (진열대, 도면번호 = index in objs of lab/gpt/in/9F/도면/9F_v2.1_안.json), shelf (단 0 = table/floor, 1 = low, 2 = middle, 3 = high), count, size in metres (폭 width, 높이 height, 깊이 depth), material and an English part list (shape).
- 상품묶음_1024.webp + 상품묶음.json: 29 cut-out product pictures with alpha, [x, y, w, h] from the top-left. 조각/*.webp are the same cut-outs at full size.
- 재질/X1-X4: cream enamel, matte black plastic, brushed copper, gray felt (tileable enough for small parts; use mirrored repeat). Everything else reuses 14F/M24 (stainless), 14F/M11 (light wood), 15F/M12 (oak), 17F/M22 (walnut), 17F/M14 (white marble).

HARD RULES
1. Every product appears in exactly one place. Never fill an empty spot by repeating a product, recolouring it, reordering it or mirroring it. Leave air instead, or add price-tag holders (blank) and low risers.
2. "개수" is the number inside one group (for example 40 paper filters = one stack), not a number of copies.
3. Only HUMMIO changes. Fixture positions and sizes stay as in the plan.
4. No readable text on products, no real brands. The shop sign stays the a26 one.
5. Kwangsu looks from above at an angle, and also from the front. A flat picture standing on a table looks wrong from above. So:
   - Wall cases K, V, H, R, P: a cut-out may stand as a card 3-5 cm behind the shelf nose, but it needs a dark contact shadow on the shelf, a second soft shadow on the back panel, and a simple body behind it (box or cylinder, 60-80% of the real depth, same main colour), so that the side and top are not empty.
   - Tables T1-T4: no standing cards. Build a real low-poly body with rounded edges and project the cut-out onto its front face only. Top and sides use the material pictures. S1-15 and S1-16 are flat samples: lay the cut-out flat on a 1 cm plate.
6. Shelf boards: 18-22 mm thick, slightly rounded nose, a warm light strip under each board painted into the colour (no new real lights).

VERSION A = solid shapes and materials only. All 60 products are built from the "shape" part list. Do not use 상품묶음.
VERSION B = version A, but the 29 products that have a "그림" value use the cut-out as described in rule 5. The other 31 are the same meshes as in A.
Switch with one URL flag: ?goods=A or ?goods=B (default B). Everything else must be identical.

BUDGET
Goods of this shop: at most 6 draw calls and 12,000 triangles in the near view. Whole floor on a phone (390x844), background included: at most 40 draw calls and 50,000 triangles. One 1024 goods atlas for B. Use instanced boxes, cylinders and rounded boxes in one shared material where possible. When far away keep silhouette and colour; nothing may vanish or change shape.

PICTURES TO SEND BACK (same pose for A, B and today's a26, 900x900, no people, interface hidden)
setPose([260+u, h+z, 18-v, a, e, size]), h = floor height
 1. angle: u 70.5, v 51.2, z 0.85, a -1.15, e 0.50, size 4.2
 2. front: u 71.3, v 50.9, z 1.00, a -1.5708, e 0.28, size 3.2
 3. close: u 71.6, v 50.2, z 1.05, a -1.35, e 0.35, size 1.4
 4. table T1 (its front faces +v): u 69.6, v 52.4, z 0.85, a -2.6, e 0.60, size 1.8. A and B only, because today's a26 tables stand elsewhere
Put 1 and 4 next to 기준사진/17F_라운지소파.jpg and 16F_레스토랑.jpg in one sheet each.

REPORT
Table A vs B: triangles, draw calls, file size, frame time near and far, build time. Score 0-10 against floors 14-17 for: material, edge thickness, shadow, small parts, variety. Say which version you would use for the other shops and why. List every product you could not build as described. If a rule here is wrong, say so before you build.
```
