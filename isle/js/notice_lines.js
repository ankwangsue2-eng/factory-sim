/* ISLE.NoticeLines — 알림마다 "왜 걱정인지"와 "무엇을 하면 되는지" 한 줄씩. 자료만 있음. 알림의 첫 줄(w.t)은 world.js warnings() 그대로 씀.
 꺼내기: ISLE.NoticeLines.of(w) → { why, act } | null.  w = 'warn' 사건이나 World.warnings() 의 하나, 또는 Qol.todo() 의 하나({k, lv})
 열쇠: 갈래 + 급함(1 조심, 2 급함). 숫자는 안 적음(남은 해는 w.left). act 는 지금 게임에 있는 단추로만 */
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {};
  const L = {
    war1: ['틈이 보이면 쳐들어올 수 있어요', '선물을 보내거나 성벽을 올려요'], war2: ['곧 쳐들어올 수 있어요', '성벽을 쌓고 지키기를 켜요'],
    split1: ['더 갈라지면 나라가 둘이 돼요', '잔치를 열어 마음을 모아요'], split2: ['마음을 못 모으면 나라가 쪼개져요', '잔치와 곡식 나누기를 먼저 해요'],
    town1: ['그냥 두면 마을이 떠날 수 있어요', '마을을 눌러 달래 줘요'], town2: ['달래지 않으면 정말 떠나요', '지금 마을을 눌러 달래 줘요'],
    food1: ['곳간이 비면 흉년에 많이 굶어요', '농사 마을을 늘려요'], gold1: ['금고가 비면 군인이 떠나요', '장사 마을을 늘리거나 부패를 잡아요'], drill1: ['훈련을 쉬면 솜씨가 조금씩 줄어요', '돈이 모이면 훈련을 다시 켜요'],
    rise1: ['쌓은 것이 다 찼어요', '마을을 눌러 갈 길을 골라요'], culture1: ['늦으면 백성이 알아서 골라요', '내정에서 셋 가운데 하나를 골라요'] };
  ISLE.NoticeLines = { of: w => { const q = w && (L[w.k + (w.lv || 1)] || L[w.k + 1]); return q ? { why: q[0], act: q[1] } : null; }, all: L };
})(typeof window !== 'undefined' ? window : globalThis);
