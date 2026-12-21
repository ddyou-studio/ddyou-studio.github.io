// 룩북: 왼쪽 목록에서 부위와 시술을 고르고, 오른쪽에서 사진만 본다. 고른 조건은 주소에 남아 그대로 공유된다.
import { getCategories, getServices, getCases } from "../../content/repository.js";
import { createGallery } from "../ui/gallery.js";
import { T } from "../text.js";
import { ko, ORDER, NOTE, en } from "../film/config.js";
import { esc, morph, nameHtml } from "../ui/dom.js";
import { href, replace } from "../router.js";
export function lookbook(root, r) {
  const cats = getCategories().filter((c) => getCases({ category: c.id }).length).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  let cat = cats.some((c) => c.id === r.q.category) ? r.q.category : "", svc = r.q.service || "", color = r.q.color || "";
  const row = (id, name, sub) => `<button type="button" data-c="${id}" data-cur="VIEW"><b lang="en">${name}</b><small>${esc(sub)}</small></button>`;
  root.innerHTML = `<section class="lb" data-tone="light" data-solid><aside><h1 tabindex="-1" lang="en">Lookbook</h1><div class="lb-cats" role="group" aria-label="${T("부위")}">${row("", "All", T("전체"))}${cats.map((c) => row(c.id, en(c), ko(c.id))).join("")}</div><div class="chips lb-svc" role="group" aria-label="${T("시술")}"></div><p class="note">${NOTE.real}</p></aside><div id="gal"></div></section>`;
  const chips = root.querySelector(".lb-svc"), keep = (q = {}) => { color = q.color || ""; replace(href("lookbook", { category: cat, service: svc, type: q.type, color: q.color })); };
  const gal = createGallery(root.querySelector("#gal"), { onChange: keep });
  function draw(q = {}) {
    const ss = cat ? getServices(cat).filter((s) => s.brand || getCases({ service: s.id }).length) : []; if (!ss.some((s) => s.id === svc)) svc = "";
    root.querySelectorAll("[data-c]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === cat));
    chips.hidden = ss.length < 2; chips.innerHTML = [{ id: "", name: T("모든 시술") }, ...ss].map((s) => `<button type="button" class="chip" data-v="${s.id}" aria-pressed="${s.id === svc}">${nameHtml(s)}</button>`).join("");
    gal.set({ category: cat, service: svc, ...q }, ss.find((s) => s.id === svc));
  }
  const click = (e) => {
    const c = e.target.closest("[data-c]"), s = e.target.closest(".lb-svc [data-v]"); if (!c && !s) return;
    if (c) { cat = c.dataset.c; svc = ""; } else svc = s.dataset.v;
    morph(() => { draw({ color: s ? color : "" }); if (s) [...chips.children].find((b) => b.dataset.v === svc)?.focus({ preventScroll: true }); scrollTo(0, 0); keep(gal.query()); });
  };
  root.addEventListener("click", click); draw({ type: r.q.type, color: r.q.color });
  return () => { root.removeEventListener("click", click); gal.destroy(); };
}
