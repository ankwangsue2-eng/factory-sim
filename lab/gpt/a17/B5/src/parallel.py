"""Defer reflection during r147's opt-in program submission pass only.
Subsequent compile/render calls still run the original uniform setup.
The shared bootstrap explicitly checks link status once KHR reports completion.
"""
def parallel(source):
    link = "a.linkProgram(x),t.debug.checkShaderErrors)"
    reflect = "const p=h.getUniforms(),m=ss.seqWithValue(p.seq,u);"
    assert source.count(link)==source.count(reflect)==1, "Requires supplied Three.js revision 147"
    # A new StandardMaterial environment can trigger a PMREM render *during*
    # compile. Only defer reflection for the three direct compile calls.
    # The nested renderer needs a real uniform sequence on its first draw.
    direct = 'Ut(t,e,i)'
    assert source.count(direct) == 4 and source.count('function '+direct+'{') == 1
    source = source.replace(direct, 'Ut(t,e,i,f.__prelink)').replace(
        'function Ut(t,e,i,f.__prelink){', 'function Ut(t,e,i,deferReflection){')
    return source.replace(link, "a.linkProgram(x),t.debug.checkShaderErrors&&!t.__prelink)").replace(
        reflect, "if(deferReflection)return h;" + reflect)
