import { getCategory, getServices, getCases, getOptions, isPreview } from "../../content/repository.js";
import { createTurn } from "../ui/turn.js";
import { createGallery } from "../ui/gallery.js";
import { esc, morph, still } from "../ui/dom.js";
import { href, replace } from "../router.js";
export function treatment(root, r) {
  const cat = getCategory(r.id); if (!cat) return null;
  const sv = getServices(cat.id), off = new AbortController(), open = sv.filter((s) => !s.held);
  let sel = open.find((s) => s.id === r.q.service) || (open.length === 1 ? open[0] : null);
  const tab = (id, name, n, held) => `<button type="button" data-s="${id}" ${held ? "disabled" : ""}>${esc(name)} <span>${held ? "명칭 확인 중" : n}</span></button>`;
  root.innerHTML = `<section class="t-head"><div class="wrap"><div class="t-tx"><a class="more" href="${href("")}">홈으로</a><h1 tabindex="-1">${esc(cat.name)}</h1><div class="t-info" aria-live="polite"></div></div><div class="t-obj"></div></div></section>
  ${sv.length > 1 ? `<div class="t-nav"><div class="wrap" role="group" aria-label="시술 선택">${tab("", "전체", getCases({ category: cat.id }).length)}${sv.map((s) => tab(s.id, s.name, getCases({ service: s.id }).length, s.held)).join("")}</div></div>` : ""}
  <section class="wrap t-cases"><h2>실제 사례</h2><div id="gal"></div><p class="note">시술 결과는 개인에 따라 다릅니다.</p></section>`;
  const turn = createTurn(root.querySelector(".t-obj"), { sway: true }), info = root.querySelector(".t-info"); turn.set(cat.id);
  const keep = (q = {}) => replace(href(`treatments/${cat.id}`, { service: sel?.id, type: q.type, color: q.color }));
  const gal = createGallery(root.querySelector("#gal"), { onChange: keep });
  function draw(q = {}) {
    root.querySelectorAll("[data-s]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.s === (sel?.id || "")));
    const op = getOptions(sel)[0];
    info.innerHTML = sel ? `${sel.name === cat.name ? "" : `<h2>${esc(sel.name)}</h2>`}${sel.text.map((t) => `<p>${esc(t)}</p>`).join("")}${!sel.text.length && isPreview() ? '<p class="todo">설명 원고 대기</p>' : ""}${op ? `<p>선택 컬러: ${op.values.map((v) => esc(v.title.ko)).join(", ")}</p>` : ""}`
      : `<p>아래에서 시술을 고르면 설명과 사례가 함께 바뀌어요.</p>`;
    gal.set({ category: cat.id, service: sel?.id, type: q.type, color: q.color }, sel);
  }
  root.querySelector(".t-nav")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-s]"); if (!b) return;
    morph(() => { sel = sv.find((s) => s.id === b.dataset.s) || null; draw(); }); keep();
    const row = b.parentElement; row.scrollTo({ left: b.offsetLeft - 24, behavior: still.matches ? "auto" : "smooth" });
  });
  root.querySelector(".t-head").addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") turn.point(e.clientX / innerWidth); }, { signal: off.signal });
  draw(r.q);
  return () => { off.abort(); turn.destroy(); gal.destroy(); };
}
