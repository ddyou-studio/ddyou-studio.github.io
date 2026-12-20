// 대화상자 공통: 포커스 가두기, Esc, 열기 전 위치로 포커스 복귀, 배경 스크롤 잠금
const site = () => document.getElementById("site");
export function trap(box, onClose) {
  let last = null, live = false;
  const close = () => {
    if (!live) return;
    live = false; site().inert = false; document.documentElement.classList.remove("lock"); onClose();
    if (last?.isConnected) last.focus({ preventScroll: true });
  };
  box.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    if (e.key !== "Tab") return;
    const f = [...box.querySelectorAll("button:not(:disabled),a[href],input,video[controls]")].filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });
  return {
    open() { last = document.activeElement; live = true; site().inert = true; document.documentElement.classList.add("lock"); box.querySelector("[data-close]")?.focus({ preventScroll: true }); },
    close,
  };
}
