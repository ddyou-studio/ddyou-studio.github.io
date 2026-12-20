// 미리 구운 16장으로 도는 3D 조형물. WebGL 없이 포인터·드래그에 반응한다.
import { icon3d, still } from "./dom.js";
const N = 16, clamp = (v) => Math.max(0, Math.min(N - 1, v));
export function createTurn(el, { sway = false } = {}) {
  el.classList.add("turn");
  el.innerHTML = '<img class="turn-still" alt="" width="720" height="720"><div class="turn-win"><img class="turn-sheet" alt="" draggable="false"></div>';
  const [poster, sheet] = el.querySelectorAll("img");
  let id = "", cur = 3.6, to = 3.6, raf = 0, on = false, hold = 0, t0 = 0, seen = true, dead = false;
  const paint = () => { const f = Math.round(clamp(cur)); sheet.style.transform = `translate(${-(f % 4) * 25}%, ${-Math.floor(f / 4) * 25}%)`; };
  const swaying = () => sway && !still.matches;
  function tick(t) {
    raf = 0;
    if (dead || !seen || document.hidden) return;
    if (swaying() && t > hold) { t0 ||= t; to = 7.5 + Math.sin((t - t0) / 1900 - 0.55) * 6.2; } else t0 = 0;
    cur += (to - cur) * 0.12; paint();
    if (Math.abs(to - cur) > 0.02 || swaying()) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf && on) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver((es) => { seen = es.at(-1).isIntersecting; wake(); }); io.observe(el);
  document.addEventListener("visibilitychange", wake);
  return {
    async set(next) {
      if (next === id) return;
      id = next; on = false; el.classList.remove("is-live"); poster.src = icon3d(id); sheet.src = icon3d(id + "-turn");
      try { await sheet.decode(); } catch { return; }          // 회전 시트를 못 받으면 정지 이미지 유지
      if (id !== next || dead) return;
      on = true; paint(); el.classList.add("is-live"); wake();
    },
    point(r) { to = clamp((1 - r) * (N - 1)); hold = performance.now() + 1600; wake(); },   // r: 0(왼쪽)~1(오른쪽)
    nudge(d) { to = clamp(to + d); hold = performance.now() + 2400; wake(); },
    destroy() { dead = true; io.disconnect(); cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", wake); },
  };
}
