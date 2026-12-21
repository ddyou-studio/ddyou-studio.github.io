// 비교함: 최대 3장. 메모리에만 두고 저장하지 않는다(새로고침하면 비워짐).
import { getCaseById, getCategory, serviceName } from "../../content/repository.js";
import { T } from "../text.js";
import { esc, I } from "./dom.js";
import { trap } from "./dialog.js";
const ids = new Set(), MAX = 3;
let bar, box, dlg, sum, sdlg;
export function sync(b) {
  const on = ids.has(b.dataset.tray);
  b.setAttribute("aria-pressed", on); const t = T(on ? "비교함에서 빼기" : "비교함에 담기"); b.innerHTML = (on ? I.check : I.plus) + ("text" in b.dataset ? `<span>${t}</span>` : ""); b.setAttribute("aria-label", t);
}
export const emit = () => { draw(); document.querySelectorAll("[data-tray]").forEach(sync); };
export function toggleTray(id) {
  if (ids.has(id)) ids.delete(id);
  else if (ids.size >= MAX) { bar.querySelector("p").textContent = T("3장까지 담을 수 있어요. 하나를 빼 주세요."); bar.classList.remove("shake"); void bar.offsetWidth; bar.classList.add("shake"); return; }
  else ids.add(id);
  emit();
}
export const clearTray = () => { ids.clear(); emit(); };
export const trayIds = () => [...ids];
function draw() {
  bar.hidden = !ids.size;
  const pics = [...ids].map((i) => { const c = getCaseById(i); return `<button type="button" data-drop="${i}" aria-label="${T("{s} 빼기", { s: esc(serviceName(c)) })}">${c.thumb ? `<img src="${c.thumb}" alt="">` : `<span>${T("영상")}</span>`}<i>${I.close}</i></button>`; }).join("");
  bar.innerHTML = ids.size ? `<div class="tray-pics">${pics}</div><p aria-live="polite">${ids.size === 1 ? T("한 장 더 담으면 비교할 수 있어요") : T("{n}장 담음", { n: ids.size })}</p><button type="button" class="btn btn-sm" data-open ${ids.size < 2 ? "disabled" : ""}>${T("나란히 비교")}</button>` : "";
}
export function mountTray() {
  bar = Object.assign(document.createElement("aside"), { className: "tray dark", hidden: true }); bar.dataset.ta = "비교함"; document.body.append(bar);
  box = Object.assign(document.createElement("div"), { className: "cmp dark", hidden: true }); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.dataset.ta = "사례 비교"; document.body.append(box);
  dlg = trap(box, () => { box.hidden = true; box.innerHTML = ""; });
  sum = Object.assign(document.createElement("div"), { className: "cmp sum dark", hidden: true }); sum.setAttribute("role", "dialog"); sum.setAttribute("aria-modal", "true"); sum.dataset.ta = "상담 정리"; document.body.append(sum);
  sdlg = trap(sum, () => { sum.hidden = true; sum.innerHTML = ""; });
  sum.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) sdlg.close(); });
  bar.addEventListener("click", (e) => { const d = e.target.closest("[data-drop]"); if (d) toggleTray(d.dataset.drop); if (e.target.closest("[data-open]")) { open(); dlg.open(); } });
  box.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) dlg.close(); });
  // 모든 사진이 같은 비율·같은 위치로 함께 확대·이동한다
  box.addEventListener("input", (e) => { if (e.target.type === "range") box.style.setProperty("--z", e.target.value); });
  let d = null; const num = (k) => +(box.style.getPropertyValue(k) || 0), lim = (v) => Math.max(-40, Math.min(40, v));
  box.addEventListener("pointerdown", (e) => { if (e.target.closest(".cmp-pics")) d = [e.clientX, e.clientY, num("--px"), num("--py")]; });
  window.addEventListener("pointermove", (e) => { if (!d) return; box.style.setProperty("--px", lim(d[2] + (e.clientX - d[0]) / 8)); box.style.setProperty("--py", lim(d[3] + (e.clientY - d[1]) / 8)); });
  for (const n of ["pointerup", "pointercancel"]) window.addEventListener(n, () => { d = null; });
}
function open() {
  box.style.cssText = "--z:1;--px:0;--py:0"; box.hidden = false;
  const fig = (i) => { const c = getCaseById(i), s = esc(serviceName(c)); return `<figure><div>${c.kind === "video" ? `<video src="${c.full}" muted loop autoplay playsinline></video>` : `<img src="${c.full}" alt="${T("{s} 사례", { s })}" draggable="false">`}</div><figcaption>${s}</figcaption></figure>`; };
  box.innerHTML = `<header><h2>${T("나란히 비교")}</h2><label>${T("확대")} <input type="range" min="1" max="3" step="0.05" value="1"></label><button type="button" class="ib" data-close aria-label="${T("비교 닫기")}">${I.close}</button></header><div class="cmp-pics" data-n="${ids.size}">${[...ids].map(fig).join("")}</div><p class="note">${T("서로 다른 고객의 사례일 수 있으며, 결과는 개인에 따라 다릅니다.")}</p>`;
}
export const closeTray = () => dlg?.close();
// 상담 정리: 비교함에 담은 사진을 시술 이름과 함께 한 화면에 모은다. 아무것도 저장하지 않는다.
export function openSummary() {
  const cs = [...ids].map(getCaseById).filter(Boolean), fig = (c) => { const s = esc(serviceName(c)); return `<figure><div>${c.kind === "video" ? `<video src="${c.full}" muted loop autoplay playsinline></video>` : `<img src="${c.full}" alt="${T("{s} 사례", { s })}">`}</div><figcaption><span>${esc(getCategory(c.categoryId)?.name || "")}</span>${s}</figcaption></figure>`; };
  sum.innerHTML = `<header><h2>${T("상담 정리")}</h2><button type="button" class="ib" data-close aria-label="${T("닫기")}">${I.close}</button></header>
    ${cs.length ? `<div class="sum-pics">${cs.map(fig).join("")}</div>` : `<p class="sum-none">${T("사진의 ‘비교함에 담기’를 누르면 여기에 모여요.")}</p>`}
    <p class="note">${T("시술 결과는 개인에 따라 다릅니다.")} ${T("이 화면은 저장되지 않고, 새 상담을 누르면 지워져요.")}</p>`;
  sum.hidden = false; sdlg.open();
}
export const closeSummary = () => sdlg?.close();
