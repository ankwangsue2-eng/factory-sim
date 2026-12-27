"""Reduce subpixel geometry only on the outdoor phone overview.

This is a build-time adaptation of the original shared R4 functions. Keep the
near character, driving motion, step solver, and the B5 source untouched.
"""


def once(src, before, after):
    if src.count(before) != 1:
        raise ValueError('Check shared actor source before deriving LOD: ' + before)
    return src.replace(before, after)


def optimize(core, people):
    core = once(core, 'function car(x,z,r,i,distance=0){',
                'function car(x,z,r,i,distance=0,overview=false){')
    # Retain each complete underbody contact patch, wheel and body shell.
    core = once(core, 'for(let s of [-1,1])for(let k of [-1,1])place(flat,s*.89',
                'if(!overview)for(let s of [-1,1])for(let k of [-1,1])place(flat,s*.89')
    core = once(core, "layer='carFine'", "if(overview)continue\n  layer='carFine'")

    # R6 has only 24 animated walkers. The original non-visitor capacity
    # already fits all 24 at maximum tessellation, with 16-bit indices.
    people = people.replace('Float32Array(375000)', 'Float32Array(150000)')
    people = people.replace('Uint32Array(750000)', 'Uint16Array(300000)')
    people = once(people, 'function person(x,z,r,id,phase,probe=0){',
                  'function person(x,z,r,id,phase,probe=0,overview=false){')
    # All branches retain the two shoulder openings, central crotch seam,
    # knee position, toe and heel support and arm swing. Skip only redundant
    # section rings, using the existing sew routine to keep the skin closed.
    for section in (
        'trunk(Y+.036,', 'trunk(Y+.10,', 'trunk(Y+.20,',
        'trunk(head-.277,', 'trunk(head-.264,', 'trunk(head-.248,',
        'trunk(head-.244,', 'trunk(head-.173,',
        'boot(.019,', 'boot(.021,', 'boot(.085,',
        'trouser(ay+.048,', 'trouser(ay*.46+', 'trouser(ky-.052,',
        'trouser(ky+.047,', 'trouser(ky*.51+',
        'sleeve(.223,wy-.059,', 'sleeve(.221,wy-.008,',
        'sleeve(.219,(wy+el)', 'sleeve(.205,Y+', 'sleeve(.196,Y+'
    ):
        people = once(people, '\n ' + section, '\n if(!overview)' + section)
    people = once(people, 'for(let a of [.18,.21,.47,.78,.93])',
                  'for(let a of overview?[.21,.78]:[.18,.21,.47,.78,.93])')
    return core, people
