// 영역 분리: 3D Stage = 관찰 드래그, 정보·사진 영역 = 좌우 스와이프로 컬 이동.
// 좌우로 끄는 동안 onDrag(dx)로 손가락을 따라오고, 놓을 때 거리·속도로 이동 여부를 판단한다.
// 거의 움직이지 않은 짧은 터치는 onTap(event)으로 넘긴다(사진 크게 보기 등).
export function bindSwipe(el, { onPrev, onNext, onDrag, onRelease, onTap, threshold = 56 }) {
  let start = null, horiz = false;
  el.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary) return;
    start = { x: e.clientX, y: e.clientY, t: performance.now() }; horiz = false;
  });
  el.addEventListener("pointermove", (e) => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!horiz && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) horiz = true;
    if (horiz) onDrag?.(dx);
  });
  const end = (e) => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    const dt = performance.now() - start.t;
    const wasHoriz = horiz;
    start = null; horiz = false;
    const velocity = Math.abs(dx) / Math.max(dt, 1);           // px/ms
    const go = Math.abs(dx) > Math.abs(dy) * 1.4 && (Math.abs(dx) > threshold * 1.6 || (Math.abs(dx) > threshold * 0.6 && velocity > 0.45));
    if (go) (dx < 0 ? onNext : onPrev)();
    if (wasHoriz) onRelease?.(go);
    else if (Math.hypot(dx, dy) < 8 && dt < 450 && e.type === "pointerup") onTap?.(e);
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", (e) => { if (start && horiz) onRelease?.(false); start = null; horiz = false; });
}

export function bindStageDrag(el, { onDrag, onRelease }) {
  let start = null, id = null;
  el.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary) return;
    start = { x: e.clientX, y: e.clientY }; id = e.pointerId;
    el.setPointerCapture?.(id);
    el.style.cursor = "grabbing";
  });
  el.addEventListener("pointermove", (e) => {
    if (!start || e.pointerId !== id) return;
    const r = el.getBoundingClientRect();
    onDrag((e.clientX - start.x) / (r.width * 0.5), (e.clientY - start.y) / (r.height * 0.5));
  });
  const up = (e) => {
    if (!start || e.pointerId !== id) return;
    start = null; el.style.cursor = "";
    onRelease();
  };
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("lostpointercapture", up);
}
