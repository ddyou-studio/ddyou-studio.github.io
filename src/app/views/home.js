import { getCategories, getServices, getCases } from "../../content/repository.js";
import { createTurn } from "../ui/turn.js";
import { esc, icon3d, I, still } from "../ui/dom.js";
import { openLightbox } from "../ui/lightbox.js";
import { href, go } from "../router.js";
export function home(root) {
  const cats = getCategories(), off = new AbortController(), on = (el, ev, fn) => el.addEventListener(ev, fn, { signal: off.signal });
  const link = (id) => href(`treatments/${id}`), $ = (s) => root.querySelector(s), all = (s) => root.querySelectorAll(s);
  const shown = cats.map((c) => ({ ...c, cases: getCases({ category: c.id }).filter((x) => x.kind === "photo") })).filter((c) => c.cases.length);
  root.innerHTML = `
  <section class="hero"><div class="hero-in">
    <div class="hero-tx"><h1 tabindex="-1" lang="en">Details Define Quality</h1><p>모형을 돌려 보며 관심 있는 부위를 골라 보세요.</p><a class="btn" id="enter" href="#/"></a></div>
    <div class="hero-obj" id="obj"><div class="hero-turn"></div></div>
    <div class="dock" role="group" aria-label="부위 선택">${cats.map((c) => `<button type="button" data-cat="${c.id}"><img src="${icon3d(c.id)}" alt="" width="120" height="120"><span>${esc(c.name)}</span></button>`).join("")}</div>
  </div></section>
  ${shown.length ? `<section class="wrap film-sec"><div class="sec-head"><h2>실제 시술 사례</h2><a class="more" href="${href("lookbook")}">룩북 전체 보기</a></div><div class="chips" role="group" aria-label="부위별 사례">${shown.map((c) => `<button type="button" class="chip" data-r="${c.id}">${esc(c.name)} <span>${getCases({ category: c.id }).length}</span></button>`).join("")}</div></section><div class="film" tabindex="0" role="group" aria-label="사례 사진, 좌우로 넘겨 보기"></div>` : ""}
  <section class="wrap idx"><h2>시술 안내</h2><ul>${cats.map((c) => `<li><a href="${link(c.id)}"><img src="${icon3d(c.id)}" alt="" width="96" height="96" loading="lazy"><b>${esc(c.name)}</b><span>${getServices(c.id).filter((s) => !s.held).map((s) => esc(s.name)).join(", ")}</span>${I.next}</a></li>`).join("")}</ul></section>
  <section class="curl"><div class="wrap"><div><h2>속눈썹은 컬까지 비교해 보세요</h2><p>내추럴, 둥근, 바짝. 세 가지 컬을 3D와 사진으로 볼 수 있어요.</p><a class="btn" href="${href("treatments/lash/curl")}">컬 디자인 보기</a></div><div class="curl-obj"></div></div></section>
  <section class="wrap cons"><h2>매장에서는 상담 모드로</h2><div><p>사례를 크게 넘겨 보고, 마음에 드는 사진을 3장까지 담아 나란히 비교합니다.</p><a class="btn btn-line" href="${href(`consultation/${(shown[0] || cats[0]).id}`)}">상담 모드 열기</a></div></section>`;

  // ---- 메인 오브제: 아래 부위를 고르면 바뀌고, 포인터나 손가락을 따라 돈다 ----
  const obj = $("#obj"), face = $(".hero-turn"), turn = createTurn(face, { sway: true }); let cur = "", drag = null;
  function focus(id) {
    if (id === cur) return;
    const a = cats.findIndex((c) => c.id === cur), b = cats.findIndex((c) => c.id === id), e = $("#enter");
    cur = id; all("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.cat === id));
    e.href = link(id); e.textContent = `${cats[b].name} 시술 보기`;
    if (a >= 0 && !still.matches) face.animate([{ opacity: 0, transform: `translateX(${b > a ? 14 : -14}%) scale(.82)` }, { opacity: 1, transform: "none" }], { duration: 620, easing: "cubic-bezier(.2,.9,.25,1)" });
    turn.set(id);
  }
  focus((cats.find((c) => c.id === "eyeliner") || cats[0]).id);
  all("[data-cat]").forEach((b) => { on(b, "click", () => focus(b.dataset.cat)); on(b, "pointerenter", (e) => { if (e.pointerType === "mouse") focus(b.dataset.cat); }); });
  on($(".hero"), "pointermove", (e) => { if (e.pointerType === "mouse" && !drag) turn.point(e.clientX / innerWidth); });
  on(obj, "pointerdown", (e) => { drag = [e.clientX, e.clientX]; obj.setPointerCapture(e.pointerId); });
  on(obj, "pointermove", (e) => { if (drag) { turn.nudge(-(e.clientX - drag[0]) / 16); drag[0] = e.clientX; } });
  on(obj, "pointerup", (e) => { const tap = drag && Math.abs(e.clientX - drag[1]) < 6; drag = null; if (tap) go(link(cur)); });
  on(obj, "pointercancel", () => { drag = null; });
  const t2 = createTurn($(".curl-obj"), { sway: true }); t2.set("lash");

  // ---- 사례 필름: 마우스로 끌거나 손가락으로 넘긴다 ----
  const film = $(".film");
  if (film) {
    let pics = [], d = null, moved = 0;
    const fill = (id) => {
      const c = shown.find((v) => v.id === id); pics = c.cases.slice(0, 14);
      film.innerHTML = pics.map((p, i) => `<button type="button" data-id="${p.id}" style="aspect-ratio:${Math.max(0.62, Math.min(1.25, p.w / p.h))};--i:${i}" aria-label="${esc(c.name)} 사례 크게 보기"><img src="${p.thumb}" srcset="${p.thumb} 480w, ${p.full} ${p.w}w" sizes="400px" alt="" loading="lazy" decoding="async" draggable="false"></button>`).join("") + `<a class="film-end" href="${link(id)}">${esc(c.name)} 사례 모두 보기</a>`;
      film.scrollLeft = 0; all("[data-r]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.r === id));
    };
    fill(shown[0].id); all("[data-r]").forEach((b) => on(b, "click", () => fill(b.dataset.r)));
    on(film, "pointerdown", (e) => { moved = 0; if (e.pointerType === "mouse") d = [e.clientX, film.scrollLeft]; });
    on(window, "pointermove", (e) => { if (!d) return; moved = Math.max(moved, Math.abs(e.clientX - d[0])); film.scrollLeft = d[1] - (e.clientX - d[0]); film.classList.toggle("drag", moved > 6); });
    on(window, "pointerup", () => { d = null; film.classList.remove("drag"); });
    on(film, "click", (e) => { if (moved > 6) { e.preventDefault(); return; } const b = e.target.closest("[data-id]"); if (b) openLightbox(pics, b.dataset.id, b); });
  }
  return () => { off.abort(); turn.destroy(); t2.destroy(); };
}
