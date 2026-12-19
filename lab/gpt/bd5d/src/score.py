names=['전경·구도','건축 비례','지붕·처마','가을나무','빛·재질','마당·생활','사람·자세','극장','시장·상가','자동차·버스']
tre=tests('trees')
old=[74,82,77,72,62,80,72,86,60,65]if prior=='bd4'else get(base.parent/prior/'src'/'edition.json')['scores']
points=data['scores']
score=sum(points)/10
explain='남산의 후암동 골목·주택가 안마당·퇴계로 상점가 장면을 기준으로 열 항목을 같은 비중으로 평가한 주관 점수입니다. 측정값인 검사 통과 수와 구분했습니다.'
comp=''.join(f'<tr><td>{a}</td><td>{x}</td><td>{y}</td><td>{y-x:+d}</td></tr>' for a,x,y in zip(names,old,points))
rubric=f'''<section><small>자체 평가　/　남산 100</small><h2>{score:.1f}점　·　{prev} {sum(old)/10:.1f}점</h2><div class="duo"><div><p>{data['review']}</p><p>{explain}</p><p>4차부터 같은 필지와 집 외곽을 유지했습니다. 줄기 밑동의 반지름에 여유를 두고 도로·포장 골목과 보도, 폭 90cm의 보행로, 정류장과 횡단보도, 놀이와 출입 공간을 검사했습니다.</p><p>4차의 금지 구역 침범 {tre['before']['total']}그루 중 차도에 걸린 것은 {tre['before']['byZone']['차도']}그루입니다. 구역 간 중복을 제외한 현재 침범은 {tre['after']['total']}그루입니다. 시험용 나무 {len(tre['probes'])}곳을 모두 찾아냈습니다.</p><nav><a href="tests/trees.json">나무 위치와 검사 내역</a></nav></div><div class="scroll"><table><tr><th>항목</th><th>{prev}</th><th>{label}</th><th>변화</th></tr>{comp}</table></div></div></section>'''
textscore=f"""**자체 평가 {score:.1f}/100**　·　남산 100 기준　·　{prev} {sum(old)/10:.1f}점

{data['review']}

| 항목 | {prev} | {label} |
| --- | ---: | ---: |
"""+'\n'.join(f'| {a} | {x} | {y} |' for a,x,y in zip(names,old,points))+'\n\n'+explain
