// 사례 크게 보기: 지금 필터에 걸린 사례끼리 넘겨 본다.
// 스와이프, 화살표 키, 두 손가락·휠·더블탭 확대, 아래로 밀어 닫기.
import { serviceName, getCategory } from "../../content/repository.js";
import { esc, I, morph } from "./dom.js";
import { trap } from "./dialog.js";
import { sync, toggleTray } from "./tray.js";
let box, dlg, list = [], at = 0, z = 1, x = 0, y = 0, g = null, tap = 0;
const pts = new Map(), $ = (s) => box.querySelector(s), pic = () => $(".lbx-pic"), lim = (v) => Math.max(1, Math.min(4, v));
const put = (anim) => { const p = pic(); if (!p) return; p.style.transition = anim ? "transform .28s cubic-bezier(.22,.61,.24,1)" : "none"; p.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
const reset = (anim) => { z = 1; x = y = 0; put(anim); };
const move = (d) => { const n = at + d; if (n < 0 || n >= list.length) reset(true); else show(n, d); };
export function mountLightbox() {
  box = Object.assign(document.createElement("div"), { className: "lbx", hidden: true });
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "사례 크게 보기");
  box.innerHTML = `<header><p class="lbx-name" aria-live="polite"></p><span class="lbx-n"></span><button type="button" class="ib" data-tray=""></button><button type="button" class="ib" data-close aria-label="닫기">${I.close}</button></header>
    <div class="lbx-stage"></div><button type="button" class="ib lbx-prev" aria-label="이전 사례">${I.prev}</button><button type="button" class="ib lbx-next" aria-label="다음 사례">${I.next}</button>
    <footer><div class="lbx-strip"></div><p class="note">시술 결과는 개인에 따라 다릅니다.</p></footer>`;
  document.body.append(box);
  dlg = trap(box, () => { box.hidden = true; $(".lbx-stage").innerHTML = ""; });
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if ("close" in b.dataset) dlg.close(); else if ("tray" in b.dataset) toggleTray(b.dataset.tray);
    else if (b.matches(".lbx-prev")) move(-1); else if (b.matches(".lbx-next")) move(1); else if (b.dataset.i) show(+b.dataset.i);
  });
  box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") move(-1); if (e.key === "ArrowRight") move(1); });
  const st = $(".lbx-stage"), start = () => { g = { p: [...pts.values()].map((v) => [...v]), z, x, y, t: performance.now() }; };
  st.addEventListener("pointerdown", (e) => { if (e.target.closest("video")) return; st.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); start(); });
  st.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId) || !g) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]); const p = [...pts.values()];
    if (p.length >= 2 && g.p.length >= 2) { const d = (a) => Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); z = lim((g.z * d(p)) / d(g.p)); }
    else { const dx = p[0][0] - g.p[0][0], dy = p[0][1] - g.p[0][1]; if (z > 1) { x = g.x + dx; y = g.y + dy; } else if (Math.abs(dx) > Math.abs(dy)) { x = dx; y = 0; } else { x = 0; y = Math.max(0, dy); } }
    put();
  });
  const end = (e) => {
    if (!pts.delete(e.pointerId) || !g) return;
    if (pts.size) { start(); return; }
    const dx = x, dy = y, quick = performance.now() - g.t < 260, moved = Math.hypot(x - g.x, y - g.y); g = null;
    const now = performance.now(), dbl = quick && moved < 8 && now - tap < 320; tap = quick && moved < 8 && !dbl ? now : 0;
    if (dbl) { if (z > 1) reset(true); else { z = 2.4; put(true); } return; }
    if (z > 1) return;
    if (Math.abs(dx) > 70 || (quick && Math.abs(dx) > 30)) move(dx < 0 ? 1 : -1); else if (dy > 110) dlg.close(); else reset(true);
  };
  st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
  st.addEventListener("wheel", (e) => { e.preventDefault(); z = lim(z * (e.deltaY < 0 ? 1.12 : 0.89)); if (z === 1) x = y = 0; put(); }, { passive: false });
}
function show(i, dir = 0) {
  at = i; z = 1; x = y = 0; const c = list[i], s = serviceName(c), cat = getCategory(c.categoryId)?.name;
  $(".lbx-stage").innerHTML = c.kind === "video" ? `<video class="lbx-pic" src="${c.full}" controls autoplay muted loop playsinline></video>`
    : `<img class="lbx-pic" src="${c.full}" width="${c.w}" height="${c.h}" alt="${esc(s)} 사례" draggable="false">`;
  if (dir) pic().classList.add(dir > 0 ? "from-r" : "from-l");
  $(".lbx-name").innerHTML = `<b>${esc(s)}</b>${cat !== s ? ` <span>${esc(cat)}</span>` : ""}`; $(".lbx-n").textContent = `${i + 1} / ${list.length}`;
  const b = $("[data-tray]"); b.dataset.tray = c.id; sync(b); $(".lbx-prev").disabled = !i; $(".lbx-next").disabled = i === list.length - 1;
  const from = Math.max(0, Math.min(i - 5, list.length - 11));
  $(".lbx-strip").innerHTML = list.slice(from, from + 11).map((v, k) => `<button type="button" data-i="${from + k}" ${from + k === i ? 'aria-current="true"' : ""} aria-label="${from + k + 1}번째 사례">${v.thumb ? `<img src="${v.thumb}" alt="">` : "<span>영상</span>"}</button>`).join("");
  if (list[i + 1]?.kind === "photo") new Image().src = list[i + 1].full;
}
export function openLightbox(cases, id, el) {
  list = cases; const img = el?.querySelector("img"); if (img) img.style.viewTransitionName = "case";
  morph(() => {
    if (img) img.style.viewTransitionName = "";
    box.hidden = false; show(Math.max(0, cases.findIndex((c) => c.id === id))); dlg.open();
    const p = pic(); p.style.viewTransitionName = "case"; setTimeout(() => { p.style.viewTransitionName = ""; }, 700);
  });
}
export const closeLightbox = () => dlg?.close();
