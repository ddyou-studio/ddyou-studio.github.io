export const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// 시술 이름. 시술명이 제목이고, 디디유 명칭(영문)이 있으면 옆에 작게 함께 보인다
export const nameHtml = (s) => (s.brand ? `<b class="bt">${esc(s.name)}</b> <small class="bs" lang="en">${esc(s.brand.en)}</small>` : esc(s.name));
// 컬러는 색 견본 대신 글자로만 보인다(실제 색소와 다른 색을 보여 주지 않기 위해). 고르면 그 컬러의 설명이 뜬다
export const colorHtml = (name, en) => (en ? `<em class="bn" lang="en">${en}</em>${en.toLowerCase() === name.toLowerCase() ? "" : esc(name)}` : esc(name));
export const colorNote = (o, id) => { const v = o.values.find((x) => x.id === id); return v?.text ? `<p class="opt-note" aria-live="polite">${esc(v.text)}</p>` : ""; };
export const still = matchMedia("(prefers-reduced-motion: reduce)");
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const I = { close: svg("M6 6l12 12M18 6 6 18"), prev: svg("m15 5-7 7 7 7"), next: svg("m9 5 7 7-7 7"), plus: svg("M12 5v14M5 12h14"), check: svg("m5 12.5 4.5 4.5L19 7.5"), expand: svg("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"), shrink: svg("M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5") };
// 지원 브라우저에서는 화면이 자연스럽게 이어지고, 아니면 바로 바뀐다
export function morph(fn) {
  if (!document.startViewTransition || still.matches || document.hidden) { fn(); return; }
  const t = document.startViewTransition(fn); t.finished.catch(() => {}); t.ready.catch(() => {});
}
