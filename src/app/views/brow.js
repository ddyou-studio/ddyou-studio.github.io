// 눈썹 디자인: 속눈썹의 The Art of Curl과 짝이 되는 화면. 3D 눈썹 + 이름 + 설명 + 실제 사례 + 아래 탭.
// 순서는 메뉴와 같다(자연 결 → 쉐도우 음영 → 콤보 결+음영). 문구는 data/services.js, 사진은 공개된 사례만 쓴다.
import { gsap } from "gsap";
import { getServices, getCases } from "../../content/repository.js";
import { about } from "../../data/services.js";
import { browSvg } from "../../brow/browShape.js";
import { bindSwipe, bindStageDrag } from "../../interaction/gestures.js";
import { getLang } from "../../i18n.js";
import { NOTE } from "../film/config.js";
import { openLightbox } from "../ui/lightbox.js";
import { esc, still } from "../ui/dom.js";
import { replace } from "../router.js";
import { T } from "../text.js";

const KIND = { "brow-natural": ["natural", "Natural"], "brow-shadow": ["shadow", "Shadow"], "brow-combo": ["combo", "Combo"] };
// 눈썹이 잘 보이는 사례를 먼저 보여 준다. [사례, 보이는 위치, 확대, 확대 기준] — 원본은 그대로 두고 화면에서만 자른다
const SHOW = { "brow-natural": [["c46d866a85f", "50% 34%", 1, "50% 50%"]], "brow-shadow": [["c09e55be665", "50% 30%", 1.5, "50% 46%"], ["c868304ec3b", "50% 26%", 2, "50% 50%"]], "brow-combo": [["c4b4fa1426b", "50% 42%", 1.12, "50% 50%"], ["c6d36cc1764", "50% 100%", 1.12, "50% 80%"]] };
export function browDesign(root, cat, r, to) {
  const list = getServices(cat.id).filter((s) => KIND[s.id] && !s.held), $ = (s) => root.querySelector(s); let at = Math.max(0, list.findIndex((s) => s.id === r.q.service)), scene = null, gone = false, tl = null;
  const shots = (s) => { const c = getCases({ service: s.id }).filter((x) => x.kind === "photo"), pick = (SHOW[s.id] || []).map(([id, pos, z, o]) => [c.find((x) => x.id === id), `object-position:${pos};transform:scale(${z});transform-origin:${o}`]).filter(([x]) => x); return pick.length ? pick : c.slice(0, 2).map((x) => [x, ""]); };
  root.innerHTML = `<section class="bd" data-tone="light" data-solid="scroll"><h1 class="bd-title" tabindex="-1" lang="en">The Art of Brow</h1>
    <div class="bd-stage" role="img" aria-label="${T("눈썹 종류를 보여 주는 3D 도식. 손가락으로 끌면 조금 돌려 볼 수 있습니다.")}"></div>
    <div class="bd-panel" id="bd-panel" role="tabpanel"><div class="bd-info" aria-live="polite" aria-atomic="true"></div><div class="bd-shots"></div><p class="bd-more"><span>${NOTE.real}</span><a data-cur="VIEW">${T("사례 보기")}</a></p></div>
    <div class="bd-tabs" role="tablist" aria-label="${T("시술 선택")}">${list.map((s, i) => `<button type="button" role="tab" id="bd-${i}" aria-controls="bd-panel" data-i="${i}"><em>0${i + 1}</em>${browSvg(KIND[s.id][0], { mini: true })}<b lang="en">${KIND[s.id][1]}</b>${getLang() === "en" ? "" : `<small>${esc(s.name)}</small>`}</button>`).join("")}</div></section>`;
  const stage = $(".bd-stage"), panel = $(".bd-panel"), info = $(".bd-info"), pics = $(".bd-shots"), tabs = [...root.querySelectorAll("[role=tab]")];
  function fill() {
    const s = list[at], c = shots(s); info.innerHTML = `<p class="bd-n">0${at + 1}</p><h2 lang="en">${KIND[s.id][1]} Brows</h2>${getLang() === "en" ? "" : `<p class="bd-ko">${esc(s.name)}</p>`}<div class="bd-tx">${about[s.id].map((x) => `<p>${esc(T(x))}</p>`).join("")}</div>`;
    pics.innerHTML = c.map(([x, css]) => `<button type="button" data-id="${x.id}" aria-label="${T("{s} 사례 크게 보기", { s: esc(s.name) })}"><img src="${x.full}" style="${css}" alt="${T("{s} 사례", { s: esc(s.name) })}" decoding="async"><span>${T("실제 사례")}</span></button>`).join("");
    $(".bd-more a").href = to("cases", s.id); $(".bd-more").hidden = !c.length; panel.setAttribute("aria-labelledby", `bd-${at}`);
  }
  const flat = () => { stage.innerHTML = browSvg(KIND[list[at].id][0]); };
  function pick(i, focus) {
    if (i < 0 || i >= list.length) return; const same = i === at; at = i; tabs.forEach((b, j) => { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; }); if (focus) tabs[i].focus({ preventScroll: true }); if (same) return;
    replace(to("design", list[i].id)); if (scene) scene.to(KIND[list[i].id][0]); else if (stage.firstChild) flat();
    tl?.kill(); if (still.matches) return fill();
    tl = gsap.timeline().to([info, pics], { opacity: 0, y: 6, duration: 0.18, ease: "power1.in" }).add(fill).set([info, pics], { opacity: 1, y: 0 })
      .add(() => { gsap.fromTo([...info.children, ...pics.children], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: "power3.out", clearProps: "all" }); });
  }
  $(".bd-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) pick(+b.dataset.i); });
  $(".bd-tabs").addEventListener("keydown", (e) => { const i = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: list.length - 1 }[e.key]; if (i === undefined) return; e.preventDefault(); pick(Math.max(0, Math.min(list.length - 1, i)), true); });
  pics.addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) openLightbox(getCases({ service: list[at].id }), b.dataset.id, b); });
  bindSwipe(panel, { onPrev: () => pick(at - 1), onNext: () => pick(at + 1), onDrag: (dx) => { if (still.matches) return; const end = (!at && dx > 0) || (at === list.length - 1 && dx < 0); gsap.set(panel, { x: end ? Math.sign(dx) * Math.abs(dx) ** 0.7 : dx * 0.5 }); }, onRelease: () => gsap.to(panel, { x: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" }) });
  pick(at); fill();
  const awake = () => scene?.running(!document.hidden); document.addEventListener("visibilitychange", awake);
  import("../../brow/createBrowScene.js").then(({ createBrowScene }) => {
    if (gone) return; scene = createBrowScene(stage, { reducedMotion: still.matches }); scene.to(KIND[list[at].id][0], { enter: true });
    scene.canvas.addEventListener("webglcontextlost", () => { if (gone) return; scene?.dispose(); scene = null; flat(); }); bindStageDrag(stage, { onDrag: (x, y) => scene?.drag(x, y), onRelease: () => scene?.release() });
  }).catch(() => { if (!gone) { scene = null; flat(); } });      // 3D를 쓸 수 없는 기기에서는 같은 데이터의 그림으로 보인다
  return () => { gone = true; tl?.kill(); document.removeEventListener("visibilitychange", awake); scene?.dispose(); scene = null; };
}
