// 컬 룩북: 3가지 컬(명칭·설명·곡선·정면/측면 사진)을 한 페이지에 정리.
// 문구는 curls.js의 확정 문구(및 번역)만 사용하고, 항목을 누르면 해당 컬로 이동하며 닫힌다.
import { gsap } from "gsap";
import { PRESET_IDS } from "./scene/curvePresets.js";
import { curlSvg } from "./fallback/renderCurlSilhouette.js";
import { loc } from "./data/curls.js";
import { getLang, t } from "./i18n.js";

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// 룩북은 눈을 중심에 둔 정사각 크롭(square/)을 쓴다. 크롭본이 없으면 원본 비율 이미지를 정사각 프레임에 cover로 채운다.
function photo(src, alt, cap, view) {
  const body = src
    ? `<img src="${src}" alt="${esc(alt)} — ${esc(cap)}" width="640" height="640" decoding="async" loading="eager" />`
    : `<p class="photo-empty">${esc(t("empty"))}</p>`;
  return `<figure class="ov-photo" data-view="${view}"><div class="ov-frame">${body}</div><figcaption>${esc(cap)}</figcaption></figure>`;
}

export function createOverview({ curls, root, list, openBtn, closeBtn, app, reducedMotion, onOpen, onClose, onPick, onPhoto }) {
  function render() {
    const lang = getLang();
    list.innerHTML = curls.map((c) => {
      const L = loc(c, lang);
      const front = c.square?.front || c.images?.front?.src, side = c.square?.side || c.images?.side?.src;
      return `
    <li class="ov-item">
      <button type="button" class="ov-card" data-id="${c.id}" aria-label="${esc(c.nameEn)} ${esc(L.name)} — ${esc(t("detail"))}">
        <div class="ov-text">
          <div class="ov-mark">
            <span class="ov-index">${String(c.order).padStart(2, "0")}</span>
            ${curlSvg(c.curvePreset, PRESET_IDS, { cls: "ov-icon" })}
          </div>
          <h3 class="ov-en">${esc(c.nameEn)}</h3>
          ${L.name ? `<p class="ov-ko">${esc(L.name)}</p>` : ""}
          <div class="ov-desc">${L.description.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
        </div>
        <div class="ov-photos">
          ${photo(front, L.imageAlt, t("front"), "front")}
          ${photo(side, L.imageAlt, t("side"), "side")}
        </div>
      </button>
    </li>`;
    }).join("");
    closeBtn.setAttribute("aria-label", t("close"));
  }
  render();

  let isOpen = false, tween = null;
  // 제목 버튼 위치에서 원형으로 퍼지며 열리고, 같은 자리로 모이며 닫힌다
  const circle = (r) => {
    const b = openBtn.getBoundingClientRect();
    return `circle(${r}px at ${Math.round(b.left + b.width / 2)}px ${Math.round(b.top + b.height / 2)}px)`;
  };
  const maxR = () => Math.hypot(window.innerWidth, window.innerHeight);

  function open() {
    if (isOpen) return;
    isOpen = true;
    root.hidden = false;
    app.inert = true; app.setAttribute("aria-hidden", "true");
    openBtn.setAttribute("aria-expanded", "true");
    root.scrollTop = 0;
    onOpen?.();
    tween?.kill();
    if (!reducedMotion) {
      tween = gsap.timeline()
        .fromTo(root, { clipPath: circle(0) }, { clipPath: circle(maxR()), duration: 0.7, ease: "power3.inOut", clearProps: "clipPath" })
        .fromTo(".ov-head", { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.25)
        .fromTo(".ov-item", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }, 0.3)
        .fromTo(".ov-photo", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.6, stagger: 0.04, ease: "power3.out" }, 0.36);
      // 애니메이션 프레임이 멈춘 환경에서도 내용이 보이도록
      setTimeout(() => { if (isOpen && tween && tween.progress() < 1) tween.progress(1); }, 1200);
    }
    closeBtn.focus({ preventScroll: true });
  }

  function close({ returnFocus = true, toButton = returnFocus } = {}) {
    if (!isOpen) return;
    isOpen = false;
    tween?.kill();
    const done = () => {
      root.hidden = true;
      gsap.set([root, ".ov-item", ".ov-head", ".ov-photo"], { clearProps: "opacity,transform,clipPath" });
      app.inert = false; app.removeAttribute("aria-hidden");
      openBtn.setAttribute("aria-expanded", "false");
      onClose?.();
      if (returnFocus) openBtn.focus({ preventScroll: true });
    };
    if (reducedMotion) return done();
    tween = toButton
      ? gsap.fromTo(root, { clipPath: circle(maxR()) }, { clipPath: circle(0), duration: 0.55, ease: "power3.inOut", onComplete: done })
      : gsap.to(root, { opacity: 0, duration: 0.28, ease: "power1.in", onComplete: done });   // 컬을 골랐을 때는 부드럽게 사라짐
    setTimeout(() => { if (!root.hidden && !isOpen) { tween?.kill(); done(); } }, 900);
  }

  openBtn.setAttribute("aria-expanded", "false");
  openBtn.addEventListener("click", open);
  closeBtn.addEventListener("click", () => close());
  list.addEventListener("click", (e) => {
    const card = e.target.closest(".ov-card"); if (!card) return;
    onPick?.(card.dataset.id);
    close({ returnFocus: false });
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    // 포커스를 대화상자 안에 가둔다
    const f = [...root.querySelectorAll("button")];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  return { open, close, render, get isOpen() { return isOpen; } };
}
