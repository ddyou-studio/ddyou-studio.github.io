export const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const still = matchMedia("(prefers-reduced-motion: reduce)");
export const icon3d = (id) => `${import.meta.env.BASE_URL}assets/icons3d/${id}.webp`;
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const I = { close: svg("M6 6l12 12M18 6 6 18"), prev: svg("m15 5-7 7 7 7"), next: svg("m9 5 7 7-7 7"), plus: svg("M12 5v14M5 12h14"), check: svg("m5 12.5 4.5 4.5L19 7.5") };
// 지원 브라우저에서는 화면이 자연스럽게 이어지고, 아니면 바로 바뀐다
export function morph(fn) {
  if (!document.startViewTransition || still.matches || document.hidden) { fn(); return; }
  const t = document.startViewTransition(fn); t.finished.catch(() => {}); t.ready.catch(() => {});
}
