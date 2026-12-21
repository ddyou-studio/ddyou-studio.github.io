// 손으로 쓰는 기기: 한 번 밀면 한 장면. 손가락의 세기와 상관없이 한 번에 하나씩만 넘어간다.
//  · 위아래로 밀면 step(1 | -1), 옆으로 끌면 slide(움직인 거리). 마우스 휠, 스크롤 막대, 키보드는 건드리지 않는다
//  · live(): 지금 이 화면이 손동작을 맡을 때인지   can(dir): 그 방향으로 넘길 장면이 있는지(없으면 원래 스크롤)
//  · rest(): 손을 뗀 뒤 스크롤이 멈췄을 때. 장면 사이 어중간한 곳이면 여기서 가까운 장면으로 맞춘다
const START = 10, ENOUGH = 40;                                                 // 방향을 정하는 거리, 넘어가는 거리(px)
export const finger = matchMedia("(hover: none) and (pointer: coarse)");      // 아이패드, 휴대폰
export function swipe(el, { signal, live, can, step, slide, drop, rest }) {
  const on = (t, ev, fn, passive = true) => t.addEventListener(ev, fn, { signal, passive }), hand = { touch: false, down: false }; let s = null, idle = 0;
  const later = () => { clearTimeout(idle); if (hand.touch && !hand.down) idle = setTimeout(() => { if (!signal.aborted && !hand.down) rest(); }, 140); };
  on(window, "touchstart", (e) => {
    hand.touch = hand.down = true; clearTimeout(idle); s = null;
    if (e.touches.length === 1 && el.contains(e.target) && !e.target.closest("input") && live()) s = { x: e.touches[0].clientX, y: e.touches[0].clientY, axis: "", on: e.target };
  });
  on(el, "touchmove", (e) => {
    if (!s) return; if (e.touches.length !== 1) { s = null; return; }           // 두 손가락 확대는 그대로
    const dx = e.touches[0].clientX - s.x, dy = e.touches[0].clientY - s.y, up = Math.abs(dy) >= Math.abs(dx), dir = dy < 0 ? 1 : -1;
    if (!s.axis && Math.hypot(dx, dy) >= START) { s.axis = up ? "y" : "x"; s.can = up && can(dir); }
    // 첫 움직임부터 막아야 기기가 자기 스크롤을 시작하지 않는다
    if ((s.axis ? s.axis === "y" && s.can : up && can(dir)) && e.cancelable) e.preventDefault();
    if (s.axis === "x") slide?.(dx, s.on);
    if (s.axis === "y" && s.can && !s.done && Math.abs(dy) >= ENOUGH) { s.done = true; step(dir); }
  }, false);
  const up = (e) => { if (e.touches.length) return; hand.down = false; const was = s; s = null; drop?.({ moved: !!was?.axis, done: !!was?.done, side: was?.axis === "x" }); later(); };
  on(window, "touchend", up); on(window, "touchcancel", up); on(window, "scroll", later);
  for (const ev of ["wheel", "keydown"]) on(window, ev, () => { hand.touch = false; });
  return hand;
}
