// 사례 크게 보기: 어두운 스튜디오에 사진 한 장, 오른쪽에 이름과 다음 행동. 지금 필터에 걸린 사례끼리 넘겨 본다.
// 스와이프, 화살표 키, 두 손가락·휠·더블탭 확대, 아래로 밀어 닫기.
import { caseTitle, serviceName, getCategory } from "../../content/repository.js";
import { T } from "../text.js";
import { esc, I, morph, nameHtml } from "./dom.js";
import { PARTS, book, en } from "../film/config.js";
import { href } from "../router.js";
import { trap } from "./dialog.js";
import { sync, toggleTray } from "./tray.js";
let box, dlg, list = [], at = 0, z = 1, x = 0, y = 0, g = null, tap = 0;
const pts = new Map(), $ = (s) => box.querySelector(s), pic = () => $(".lbx-pic"), lim = (v) => Math.max(1, Math.min(4, v));
const put = (anim) => { const p = pic(); if (!p) return; p.style.transition = anim ? "transform .28s cubic-bezier(.22,.61,.24,1)" : "none"; p.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
const reset = (anim) => { z = 1; x = y = 0; put(anim); };
const move = (d) => { const n = at + d; if (n < 0 || n >= list.length) reset(true); else show(n, d); };
export function mountLightbox() {
  box = Object.assign(document.createElement("div"), { className: "lbx dark", hidden: true });
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.dataset.ta = "사례 크게 보기";
  box.innerHTML = `<header><span class="lbx-n"></span><button type="button" class="ib" data-close data-ta="닫기">${I.close}</button></header>
    <div class="lbx-stage"></div><button type="button" class="ib lbx-prev" data-ta="이전 사례">${I.prev}</button><button type="button" class="ib lbx-next" data-ta="다음 사례">${I.next}</button>
    <aside class="lbx-side"><p class="eyebrow"></p><p class="lbx-name" aria-live="polite"></p><div class="hair"><i></i></div><div class="lbx-act"><button type="button" class="btn btn-line" data-tray="" data-text></button><a class="btn btn-line" data-same data-t="이 시술 사례 모두 보기"></a>${book("Reserve")}</div><p class="note" data-t="시술 결과는 개인에 따라 다릅니다."></p></aside>
    <footer><div class="lbx-strip"></div></footer>`;
  document.body.append(box);
  dlg = trap(box, () => { box.hidden = true; $(".lbx-stage").innerHTML = ""; });
  box.addEventListener("click", (e) => {
    if (e.target.closest("[data-same]")) { dlg.close(); return; }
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
  $(".lbx-stage").innerHTML = c.kind === "video" ? `<video class="lbx-pic" src="${c.full}" poster="${c.poster}" controls autoplay muted loop playsinline></video>`
    : `<img class="lbx-pic" src="${c.full}" width="${c.w}" height="${c.h}" alt="${T("{s} 사례", { s: esc(s) })}" draggable="false">`;
  if (dir) pic().classList.add(dir > 0 ? "from-r" : "from-l");
  $(".lbx-side .eyebrow").textContent = en({ id: c.categoryId, name: cat }); $(".lbx-name").innerHTML = nameHtml(caseTitle(c)); $(".lbx-side .hair").classList.toggle("warm", !!PARTS[c.categoryId]?.warm); $(".lbx-side .hair i").style.transform = `scaleX(${(i + 1) / list.length})`; $("[data-same]").href = href(`treatments/${c.categoryId}/cases`, { service: c.serviceId }); $(".lbx-n").textContent = `${i + 1} / ${list.length}`;
  const b = $("[data-tray]"); b.dataset.tray = c.id; sync(b); $(".lbx-prev").disabled = !i; $(".lbx-next").disabled = i === list.length - 1;
  const from = Math.max(0, Math.min(i - 5, list.length - 11));
  $(".lbx-strip").innerHTML = list.slice(from, from + 11).map((v, k) => `<button type="button" data-i="${from + k}" ${from + k === i ? 'aria-current="true"' : ""} aria-label="${T("{n}번째 사례", { n: from + k + 1 })}">${v.thumb ? `<img src="${v.thumb}" alt="">` : `<span>${T("영상")}</span>`}</button>`).join("");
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
