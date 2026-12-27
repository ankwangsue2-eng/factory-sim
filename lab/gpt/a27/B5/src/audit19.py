# Minimal survey deltas against the unchanged R18 source data. No runtime resampling.
def apply19():
    import json
    from collections import Counter
    changes=json.loads(read('survey19.json'))
    numbers={
        'B2':([565,101,30,623,43,147,134,103,41,40],[563,100,30,624,43,147,134,102,41,40]),
        'B3':([494,66,7,1087,34,400,85,45,14,11],[496,67,8,1088,33,400,85,45,15,12]),
        'B4':([486,67,8,911,34,309,101,46,16,12],[488,68,9,912,33,309,101,46,17,13]),
        'B5':([477,68,9,893,36,303,90,47,17,13],[479,69,10,894,35,303,90,47,18,14])}
    for key,(old,new) in numbers.items():
        spec,marks,pr=records[key]
        diff=changes[key]
        for field in ('walls','doors','labels','wallAttach','hangs','protect'):
            q=(spec if field in ('walls','doors') else pr)[field]
            for a,b,seq in diff[field]:q[a:b]=seq
        for k in diff['minus']:del pr['objs'][k]
        pr['objs'].update(diff['plus'])
        assert (len(spec['walls']),len(spec['doors']))==tuple(new[:2])
        spec['door_type_count']=dict(Counter(d['type']for d in spec['doors']))
        spec['wall_type_count']=dict(Counter(f"{w['thick_m']}m/h{w['height_m']}"for w in spec['walls']))
        counts=dict(Counter(row['kind'] for row in pr['labels']))
        pr['counts'].update(labelKinds=counts,labels=len(pr['labels']),wallAttach=len(pr['wallAttach']),objs=len(pr['objs']))
        view=lambda a:key+':'+str(a).replace(' ','')
        edit(view(old),view(new))
        fmt=lambda a:f'wall:{a[3]},sign:{a[4]},paint:{a[5]}'
        edit(fmt(old),fmt(new))
    edit("bench:13,'소화전함':5","bench:11,'소화전함':5")
    edit("valet?{auto:12,open:6,staff","valet?{auto:12,open:5,staff")
    edit("faces=valet?14:12","faces=valet?8:12")
    edit("const entrances=SPEC.doors.filter(q=>q.type==='auto')", "const entrances=SPEC.doors.filter(q=>q.type==='auto'&&(!valet||!['발렛 라운지','B 로비'].includes(q.between[0])))")
    edit("[[-1,0,2.4],[-1,0,0],[-1,0,0],[-1,0,0],[1,0,0],[1,0,2.4],[0,-1,0],[0,1,0],[0,-1,0],[-1,0,0],[0,-1,0],[-1,0,0]]:","[[-1,0,2.4],[-1,0,0],[-1,0,0],[-1,0,0],[1,0,0],[-1,0,0]]:")
    edit("const count={B5:68,B4:67,B3:66,B2:101}","const count={B5:69,B4:68,B3:67,B2:100}")
    edit("doubleAuto!==(LEVEL==='B2'?2:3)||sensors!==(LEVEL==='B2'?14:11)||leaves!==count+32","doubleAuto!==(LEVEL==='B2'?1:3)||sensors!==(LEVEL==='B2'?13:11)||leaves!==count+(LEVEL==='B2'?31:32)")
    edit("B2:[[31,48],[33,91],[48,83]]","B2:[[28,45],[30,88],[45,80]]")
    edit("SPEC.door_type_count.open+(LEVEL==='B2'?2:3)+20+1","SPEC.door_type_count.open+(LEVEL==='B2'?1:3)+20+1")

apply19()
