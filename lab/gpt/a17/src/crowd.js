// jyp.js smallNear() excludes the legacy spectators. Active crosswalk
// pedestrians are attached to traffic, so no fixed plot bodies are spawned.
function buildCrowd(){
  const list=[];
  function audit(){
    const errors=[], legacyMeshes=[];
    S.traverse(o=>{if(o.isMesh&&/^visitors\b/i.test(o.name))legacyMeshes.push(o.name)});
    const remaining=window.JYP_DATA.people.length;
    if(remaining!==6)errors.push('fixJyp people');
    if(list.length||legacyMeshes.length)errors.push('legacy plot spectators');
    return {errors,count:list.length,remainingAfterYard:remaining,legacyMeshes};
  }
  return {list,audit};
}
