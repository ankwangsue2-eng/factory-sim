// 손가락을 댄 곳과 누른 것이 같을 때만 눌리게: 손을 대고 있는 사이 창이 떠올라, 대지도 않은 단추가 눌리는 일을 막음(성벽, 누름점검). 모든 창에 한 번에 들음
(function () {
  'use strict'; if (typeof document === 'undefined') return; const B = 'button,a,[role=button],.pc,.cult,input,label,select,textarea', bt = t => t && t.closest ? t.closest(B) : null, root = t => t && t.closest ? t.closest('#dock,#modal,#sheet,#mpick,#under,#hud,#title,.so,.uwin,.cp,.bv,.lt-d,.qs-o') || (t.closest('body>*') || t) : null;
  let dn = null; addEventListener('pointerdown', e => { const t = e.target, r = root(t); dn = e.pointerType === 'touch' && e.isPrimary ? { t, b: bt(t), r, c: r && r.className, x: e.clientX, y: e.clientY } : null; }, true);
  const same = (a, b) => a.id ? a.id === b.id : JSON.stringify(a.dataset) === JSON.stringify(b.dataset) && a.className === b.className;
  addEventListener('click', e => { const d = dn; dn = null; if (!d || !e.isTrusted || !e.detail) return; const b = bt(e.target); // 글쇠와 코드가 누른 것은 그대로
    if (b ? b === d.b || d.b && !d.b.isConnected && same(d.b, b) && root(b) === d.r && d.r.className === d.c || b.matches('input,label') : e.target === d.t || d.t.isConnected && e.target.contains(d.t) || d.t.contains(e.target) || root(e.target) === d.r) return;
    e.stopImmediatePropagation(); e.preventDefault(); }, true);
})();
