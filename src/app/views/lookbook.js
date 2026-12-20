import { getCategories, getServices, getCases } from "../../content/repository.js";
import { createGallery } from "../ui/gallery.js";
import { esc, icon3d, morph } from "../ui/dom.js";
import { href, replace } from "../router.js";
export function lookbook(root, r) {
  const cats = getCategories().filter((c) => getCases({ category: c.id }).length);
  let cat = cats.some((c) => c.id === r.q.category) ? r.q.category : "", svc = r.q.service || "";
  root.innerHTML = `<section class="wrap lb-head"><h1 tabindex="-1">룩북</h1><p>부위를 고르면 시술별로 모아 볼 수 있어요.</p></section><div class="wrap"><div class="lb-cats" role="group" aria-label="부위">${[{ id: "", name: "전체" }, ...cats].map((c) => `<button type="button" data-c="${c.id}">${c.id ? `<img src="${icon3d(c.id)}" alt="" width="64" height="64">` : ""}${esc(c.name)} <span>${getCases({ category: c.id }).length}</span></button>`).join("")}</div><div class="chips lb-svc" role="group" aria-label="시술"></div><div id="gal"></div><p class="note">시술 결과는 개인에 따라 다릅니다.</p></div>`;
  const row = root.querySelector(".lb-svc"), keep = (q = {}) => replace(href("lookbook", { category: cat, service: svc, type: q.type, color: q.color }));
  const gal = createGallery(root.querySelector("#gal"), { onChange: keep });
  function draw(q = {}) {
    const ss = cat ? getServices(cat).filter((s) => getCases({ service: s.id }).length) : []; if (!ss.some((s) => s.id === svc)) svc = "";
    root.querySelectorAll("[data-c]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === cat));
    row.hidden = ss.length < 2; row.innerHTML = [{ id: "", name: "모든 시술" }, ...ss].map((s) => `<button type="button" class="chip" data-v="${s.id}" aria-pressed="${s.id === svc}">${esc(s.name)}</button>`).join("");
    gal.set({ category: cat, service: svc, ...q }, ss.find((s) => s.id === svc));
  }
  const click = (e) => {
    const c = e.target.closest("[data-c]"), s = e.target.closest(".lb-svc [data-v]"); if (!c && !s) return;
    if (c) { cat = c.dataset.c; svc = ""; } else svc = s.dataset.v;
    morph(() => { draw(); if (s) [...row.children].find((b) => b.dataset.v === svc)?.focus({ preventScroll: true }); }); keep();
  };
  root.addEventListener("click", click); draw({ type: r.q.type, color: r.q.color });
  return () => { root.removeEventListener("click", click); gal.destroy(); };
}
