// 촉감 모음: 자석 버튼, 커서 링, 순차 등장, 화면 전환의 빛. 모두 보조 효과라서 없어도 내용과 조작은 그대로다.
import { still } from "./dom.js";
const mouse = matchMedia("(hover: hover) and (pointer: fine)"), lim = (v, m) => Math.max(-m, Math.min(m, v));

// 커서 링: 포인터를 부드럽게 따라가고, 누를 수 있는 곳에서는 VIEW나 BOOK으로 커진다. 기본 커서는 숨기지 않는다.
export function pointer() {
  if (!mouse.matches || still.matches) return;
  const ring = Object.assign(document.createElement("div"), { className: "ring", innerHTML: "<b></b>" }), label = ring.firstChild; ring.setAttribute("aria-hidden", "true"); document.body.append(ring);
  let mx = 0, my = 0, rx = 0, ry = 0, run = 0, seen = false, pull = null; const free = new Map();
  const look = (el) => {
    const t = el?.closest?.("[data-cur]"); ring.classList.toggle("label", !!t && !t.disabled); if (t) label.textContent = t.dataset.cur;
    ring.style.setProperty("--ry", my < 110 ? "48px" : "-44px"); ring.style.setProperty("--rx", mx > innerWidth - 110 ? "-48px" : "44px");
  };
  const move = () => {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`; let more = Math.hypot(mx - rx, my - ry) > 0.1;
    for (const [el, p] of free) { const tx = el === pull?.el ? pull.x : 0, ty = el === pull?.el ? pull.y : 0; p.x += (tx - p.x) * 0.14; p.y += (ty - p.y) * 0.14; el.style.translate = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`; if (Math.hypot(tx - p.x, ty - p.y) > 0.05) more = true; else if (el !== pull?.el) { el.style.translate = ""; free.delete(el); } }
    run = more ? requestAnimationFrame(move) : 0;
  };
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; if (!seen) { seen = true; rx = mx; ry = my; } ring.classList.add("on"); look(e.target); pull = null;
    for (const el of document.querySelectorAll("#site [data-magnet]")) {
      const r = el.getBoundingClientRect(), p = free.get(el) || { x: 0, y: 0 }, dx = mx - (r.left - p.x + r.width / 2), dy = my - (r.top - p.y + r.height / 2);
      if (r.width && Math.abs(dx) < r.width / 2 + 60 && Math.abs(dy) < r.height / 2 + 50 && getComputedStyle(el).visibility === "visible") { pull = { el, x: lim(dx * 0.16, 14), y: lim(dy * 0.26, 12) }; free.set(el, p); break; }
    }
    if (!run) run = requestAnimationFrame(move);
  }, { passive: true });
  addEventListener("scroll", () => { if (seen) look(document.elementFromPoint(mx, my)); }, { passive: true });
  addEventListener("click", () => setTimeout(() => { if (seen) look(document.elementFromPoint(mx, my)); }, 80));
  document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("on"));
}
// 순차 등장: 한 묶음이 화면에 들어오면 20px 아래에서 차례로 올라온다. 한 번만
export function stagger(root) {
  if (still.matches) return () => {};
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  root.querySelectorAll("[data-stagger]").forEach((g) => { [...g.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 8))); g.classList.add("arm"); io.observe(g); });
  return () => io.disconnect();
}
// 화면 전환: 첫 화면과 같은 빛이 왼쪽에서 오른쪽으로 한 번 지나간다
let light;
export function sweep() {
  if (still.matches) return;
  light ||= document.body.appendChild(Object.assign(document.createElement("div"), { className: "sweep" })); light.setAttribute("aria-hidden", "true");
  light.getAnimations().forEach((a) => a.cancel()); light.animate([{ transform: "translateX(-110%) skewX(-16deg)", opacity: 1 }, { transform: "translateX(110%) skewX(-16deg)", opacity: 1 }], { duration: 900, easing: "cubic-bezier(.45,.05,.35,1)" });
}
