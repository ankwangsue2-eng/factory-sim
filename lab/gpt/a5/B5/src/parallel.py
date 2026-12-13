"""Defer reflection during r147's opt-in program submission pass only.
Subsequent compile/render calls still run the original uniform setup.
The shared bootstrap explicitly checks link status once KHR reports completion.
"""
def parallel(source):
    link = "a.linkProgram(x),t.debug.checkShaderErrors)"
    reflect = "const p=h.getUniforms(),m=ss.seqWithValue(p.seq,u);"
    assert source.count(link)==source.count(reflect)==1, "Requires supplied Three.js revision 147"
    return source.replace(link, "a.linkProgram(x),t.debug.checkShaderErrors&&!t.__prelink)").replace(
        reflect, "if(f.__prelink)return h;" + reflect)
