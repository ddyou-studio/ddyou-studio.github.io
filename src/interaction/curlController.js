// 하나의 상태(selectedId)에서 탭·텍스트·사진·3D가 모두 파생된다.
// 전환 중 다시 선택되면 진행 중 타임라인을 끊고, 콘텐츠 교체 시점에는 항상 "그 순간의 최신 selectedId"를 읽는다.
import { gsap } from "gsap";
import { loc } from "../data/curls.js";
import { getLang, t } from "../i18n.js";

export function createCurlController({ curls, els, scene, reducedMotion, onSelect }) {
  let selectedId = curls[0].id;
  let shownId = null;           // 텍스트·사진이 실제로 보여주는 컬
  let tl = null;

  const byId = (id) => curls.find((c) => c.id === id);

  function renderContent(id) {
    const c = byId(id);
    els.index.textContent = String(c.order).padStart(2, "0");
    els.en.textContent = c.nameEn;
    const L = loc(c, getLang());
    els.ko.textContent = L.name;
    els.ko.hidden = !L.name;                  // 영어는 영문 명칭만 표시
    els.desc.replaceChildren(...L.description.map((line) => { const p = document.createElement("p"); p.textContent = line; return p; }));
    setPhoto(els.front, c.images?.front, `${L.imageAlt} — ${t("front")}`);
    setPhoto(els.side, c.images?.side, `${L.imageAlt} — ${t("side")}`);
    // 두 사진의 높이를 맞추고 폭은 원본 비율대로 나눈다(좁은 공간에서도 겹치지 않음)
    const r = (d) => (d?.src ? d.w / d.h : 4 / 3);
    els.photos.style.setProperty("--rsum", (r(c.images?.front) + r(c.images?.side)).toFixed(4));
    els.panel.setAttribute("aria-labelledby", `tab-${id}`);
    els.panel.dataset.curl = id;
    shownId = id;
  }

  function setPhoto(img, data, alt) {
    const empty = img.parentElement.querySelector(".photo-empty");
    const frame = img.parentElement;
    if (!data?.src) {
      img.removeAttribute("src"); img.hidden = true; empty.hidden = false;
      frame.style.aspectRatio = "4 / 3";
      frame.parentElement.style.setProperty("--r", (4 / 3).toFixed(4));
      return;
    }
    img.hidden = false; empty.hidden = true;
    frame.style.aspectRatio = `${data.w} / ${data.h}`;
    frame.parentElement.style.setProperty("--r", (data.w / data.h).toFixed(4));
    img.alt = alt;
    img.onerror = () => { img.hidden = true; empty.hidden = false; };
    if (img.getAttribute("src") !== data.src) img.src = data.src;
  }

  function updateTabs(id) {
    for (const btn of els.tabs) {
      const on = btn.dataset.id === id;
      btn.setAttribute("aria-selected", String(on));
      btn.tabIndex = on ? 0 : -1;
    }
    onSelect?.(id);
  }

  function select(id, { focus = false } = {}) {
    if (!byId(id)) return;
    const changed = id !== selectedId;
    selectedId = id;
    updateTabs(id);
    if (focus) els.tabs.find((b) => b.dataset.id === id)?.focus();
    if (!changed && shownId === id && !tl?.isActive()) return;

    scene?.morphTo(byId(id).curvePreset);

    tl?.kill();
    const targets = [els.info, els.photos];
    if (reducedMotion) {
      renderContent(selectedId);
      gsap.set([...targets, ...els.info.children, ...els.photos.children], { opacity: 1, y: 0, scale: 1, filter: "none" });
      return;
    }
    // 나가기(살짝 흐려지며 사라짐) → 내용 교체 → 텍스트 줄 단위로 흐림이 걷히며 등장, 사진은 뒤따라 등장
    const figs = [...els.photos.children];
    tl = gsap.timeline();
    tl.to(targets, { opacity: 0, y: 6, duration: 0.18, ease: "power1.in" }, 0);
    tl.add(() => renderContent(selectedId), 0.2);
    tl.set(els.info, { opacity: 1, y: 0 }, 0.2);
    tl.add(() => {
      gsap.fromTo([...els.info.children].filter((n) => !n.hidden),
        { opacity: 0, y: 12, filter: "blur(6px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, stagger: 0.055, ease: "power3.out", clearProps: "filter", overwrite: true });
    }, 0.21);
    tl.set(els.photos, { opacity: 1, y: 0 }, 0.3);
    tl.fromTo(figs, { opacity: 0, y: 14, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.07, ease: "power3.out" }, 0.3);
  }

  // 화면을 떠날 때: 진행 중 전환을 끝 상태로 정리(다시 돌아왔을 때 반쯤 사라진 내용이 남지 않게)
  function settle() {
    if (!tl?.isActive()) return;
    tl.kill(); tl = null;
    renderContent(selectedId);
    const nodes = [els.info, els.photos, ...els.info.children, ...els.photos.children];
    gsap.killTweensOf(nodes);
    gsap.set(nodes, { opacity: 1, y: 0, scale: 1, filter: "none" });
  }

  function step(dir) {
    const i = curls.findIndex((c) => c.id === selectedId);
    const next = curls[Math.min(curls.length - 1, Math.max(0, i + dir))];
    if (next.id !== selectedId) select(next.id);
  }

  return {
    select, step, renderContent, settle,
    get selectedId() { return selectedId; },
    get shownId() { return shownId; },
    get busy() { return !!tl?.isActive(); },
  };
}
