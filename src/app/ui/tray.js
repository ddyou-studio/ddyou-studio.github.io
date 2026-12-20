// 비교함: 최대 3장. 메모리에만 두고 저장하지 않는다(새로고침하면 비워짐).
import { getCaseById, serviceName } from "../../content/repository.js";
import { esc, I } from "./dom.js";
import { trap } from "./dialog.js";
const ids = new Set(), MAX = 3;
let bar, box, dlg;
export function sync(b) {
  const on = ids.has(b.dataset.tray);
  b.setAttribute("aria-pressed", on); b.innerHTML = on ? I.check : I.plus; b.setAttribute("aria-label", on ? "비교함에서 빼기" : "비교함에 담기");
}
const emit = () => { draw(); document.querySelectorAll("[data-tray]").forEach(sync); };
export function toggleTray(id) {
  if (ids.has(id)) ids.delete(id);
  else if (ids.size >= MAX) { bar.querySelector("p").textContent = "3장까지 담을 수 있어요. 하나를 빼 주세요."; bar.classList.remove("shake"); void bar.offsetWidth; bar.classList.add("shake"); return; }
  else ids.add(id);
  emit();
}
export const clearTray = () => { ids.clear(); emit(); };
function draw() {
  bar.hidden = !ids.size;
  const pics = [...ids].map((i) => { const c = getCaseById(i); return `<button type="button" data-drop="${i}" aria-label="${esc(serviceName(c))} 빼기">${c.thumb ? `<img src="${c.thumb}" alt="">` : "<span>영상</span>"}<i>${I.close}</i></button>`; }).join("");
  bar.innerHTML = ids.size ? `<div class="tray-pics">${pics}</div><p aria-live="polite">${ids.size === 1 ? "한 장 더 담으면 비교할 수 있어요" : `${ids.size}장 담음`}</p><button type="button" class="btn btn-sm" data-open ${ids.size < 2 ? "disabled" : ""}>나란히 비교</button>` : "";
}
export function mountTray() {
  bar = Object.assign(document.createElement("aside"), { className: "tray", hidden: true }); bar.setAttribute("aria-label", "비교함"); document.body.append(bar);
  box = Object.assign(document.createElement("div"), { className: "cmp", hidden: true }); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "사례 비교"); document.body.append(box);
  dlg = trap(box, () => { box.hidden = true; box.innerHTML = ""; });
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
  const fig = (i) => { const c = getCaseById(i), s = esc(serviceName(c)); return `<figure><div>${c.kind === "video" ? `<video src="${c.full}" muted loop autoplay playsinline></video>` : `<img src="${c.full}" alt="${s} 사례" draggable="false">`}</div><figcaption>${s}</figcaption></figure>`; };
  box.innerHTML = `<header><h2>나란히 비교</h2><label>확대 <input type="range" min="1" max="3" step="0.05" value="1"></label><button type="button" class="ib" data-close aria-label="비교 닫기">${I.close}</button></header><div class="cmp-pics" data-n="${ids.size}">${[...ids].map(fig).join("")}</div><p class="note">서로 다른 고객의 사례일 수 있으며, 결과는 개인에 따라 다릅니다.</p>`;
}
export const closeTray = () => dlg?.close();
