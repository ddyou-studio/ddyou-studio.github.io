import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
// Pretendard·Noto Serif·토큰은 src/app/main.js에서 한 번만 불러온다
import "../styles/layout.css";
import "../styles/motion.css";
import "../styles/overview.css";
import "../styles/perm-menu.css";
import { gsap } from "gsap";
import { curls, loc } from "../data/curls.js";
import { LANGS, getLang, setLang, onLangChange, t } from "../i18n.js";
import { PRESET_IDS } from "../scene/curvePresets.js";
import { curlSvg } from "../fallback/renderCurlSilhouette.js";
import { createCurlController } from "../interaction/curlController.js";
import { bindSwipe, bindStageDrag } from "../interaction/gestures.js";
import { createOverview } from "../overview.js";
import { createViewer } from "../viewer.js";
import { createPermMenuView } from "../views/permMenuView.js";
import { createPageController } from "../interaction/pageController.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);
const app = $("app");

// ---- 하단 탭 (아이콘은 3D와 같은 곡선 데이터에서 파생) ----
const tablist = $("tablist");
tablist.innerHTML = curls.map((c, i) => `
  <button class="tab" role="tab" id="tab-${c.id}" data-id="${c.id}" aria-controls="curl-panel"
          aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-label="${c.nameEn} ${c.nameKo}">
    <span class="tab-index">${String(c.order).padStart(2, "0")}</span>
    ${curlSvg(c.curvePreset, PRESET_IDS, { cls: "tab-icon" })}
    <span class="tab-label">${c.short}</span>
    <span class="tab-label-ko">${c.nameKo}</span>
  </button>`).join("");
const tabs = [...tablist.querySelectorAll(".tab")];
const indicator = $("tab-indicator");
// 선택 표시 막대: 이동하는 동안 잠깐 늘어났다가 제자리에서 줄어드는 탄성 모션
let indX = null;
function moveIndicator(id, animate = true) {
  if ($("view-curl").hidden) return;      // 숨겨진 화면에서는 위치를 잴 수 없음 → 진입 시 다시 맞춤
  const btn = tabs.find((b) => b.dataset.id === id);
  const nav = indicator.parentElement.getBoundingClientRect();
  const r = btn.getBoundingClientRect();
  const x = r.left - nav.left + r.width / 2 - 14;
  if (indX === null || !animate || reducedMotion) { gsap.set(indicator, { x, scaleX: 1 }); indX = x; return; }
  if (Math.abs(x - indX) < 1) return;
  indX = x;
  gsap.to(indicator, { x, duration: 0.55, ease: "power3.out", overwrite: "auto" });
  gsap.timeline({ overwrite: true }).to(indicator, { scaleX: 2.4, duration: 0.18, ease: "power2.out" }).to(indicator, { scaleX: 1, duration: 0.5, ease: "elastic.out(1, 0.5)" });
}
function popIcon(id) {
  if (reducedMotion) return;
  const icon = tabs.find((b) => b.dataset.id === id)?.querySelector(".tab-icon");
  if (icon) gsap.fromTo(icon, { scale: 0.8 }, { scale: 1, duration: 0.55, ease: "back.out(3)", transformOrigin: "50% 60%" });
}

const els = {
  panel: $("curl-panel"), info: $("info"), photos: $("photos"),
  index: $("info-index"), en: $("info-en"), ko: $("info-ko"), desc: $("info-desc"),
  front: $("photo-front"), side: $("photo-side"), tabs,
};

// ---- 사진 사전 로딩(전환 시 깜빡임 방지) ----
for (const c of curls) for (const v of Object.values(c.images || {})) {
  if (!v?.src) continue;
  const im = new Image(); im.src = v.src; im.decode?.().catch(() => {});
}

// ---- 언어 전환 (기본 한국어, 매 실행 시 한국어로 시작) — 두 화면의 같은 위치에 동일한 전환 버튼 ----
const langEls = [...document.querySelectorAll("[data-lang-switch]")];
for (const langEl of langEls) {
  langEl.innerHTML = LANGS.map((l) => `<button type="button" class="lang-btn" data-lang="${l.id}" lang="${l.html}" aria-label="${l.name}" aria-pressed="${l.id === "ko"}">${l.label}</button>`).join("");
  langEl.addEventListener("click", (e) => { const b = e.target.closest(".lang-btn"); if (b) setLang(b.dataset.lang); });
}
function applyStaticText() {
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  for (const langEl of langEls) {
    langEl.setAttribute("aria-label", t("lang"));
    for (const b of langEl.children) b.setAttribute("aria-pressed", String(b.dataset.lang === getLang()));
  }
  document.querySelectorAll(".photo-frame").forEach((f) => f.setAttribute("aria-label", t("zoom")));
  for (const btn of tabs) {
    const c = curls.find((x) => x.id === btn.dataset.id), L = loc(c, getLang());
    const ko = btn.querySelector(".tab-label-ko");
    ko.textContent = L.name; ko.hidden = !L.name;
    btn.setAttribute("aria-label", `${c.nameEn} ${L.name}`.trim());
  }
}

// ---- 3D (지연 로딩: 텍스트·사진·탭이 먼저 동작) ----
let scene = null;
const sceneProxy = { morphTo: (p) => scene?.morphTo(p) };
const controller = createCurlController({
  curls, els, scene: sceneProxy, reducedMotion,
  onSelect: (id) => { moveIndicator(id); popIcon(id); fallbackShow(id); },
});
controller.renderContent(curls[0].id);
moveIndicator(curls[0].id, false);

tablist.addEventListener("click", (e) => {
  const b = e.target.closest(".tab"); if (b) controller.select(b.dataset.id);
});
tablist.addEventListener("keydown", (e) => {
  const i = tabs.indexOf(document.activeElement);
  const go = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
  if (go === undefined || i < 0) return;
  e.preventDefault();
  const j = Math.min(tabs.length - 1, Math.max(0, go));
  controller.select(tabs[j].dataset.id, { focus: true });
});
// 정보·사진 영역: 손가락을 따라 움직이는 스와이프(양 끝에서는 고무줄처럼 저항), 사진 탭은 크게 보기
bindSwipe(els.panel, {
  onPrev: () => controller.step(-1),
  onNext: () => controller.step(1),
  onDrag: (dx) => {
    if (reducedMotion) return;
    const i = curls.findIndex((c) => c.id === controller.selectedId);
    const edge = (i === 0 && dx > 0) || (i === curls.length - 1 && dx < 0);
    gsap.set(els.panel, { x: edge ? Math.sign(dx) * Math.pow(Math.abs(dx), 0.7) : dx * 0.5 });
  },
  onRelease: (moved) => gsap.to(els.panel, { x: 0, duration: moved ? 0.5 : 0.8, ease: moved ? "power3.out" : "elastic.out(1, 0.6)" }),
  onTap: (e) => {
    const fig = e.target.closest(".photo");
    const im = fig?.querySelector("img");
    if (fig && im && !im.hidden && im.getAttribute("src")) viewer.open(controller.selectedId, fig.dataset.view, im);
  },
});
// 키보드로도 사진 크게 보기
document.querySelectorAll(".photo-frame").forEach((f) => {
  f.tabIndex = 0; f.setAttribute("role", "button"); f.setAttribute("aria-label", t("zoom"));
  f.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    const im = f.querySelector("img");
    if (im && !im.hidden && im.getAttribute("src")) viewer.open(controller.selectedId, f.closest(".photo").dataset.view, im);
  });
});
window.addEventListener("resize", () => { moveIndicator(controller.selectedId, false); pages.moveIndicator(false); });
document.fonts?.ready.then(() => { moveIndicator(controller.selectedId, false); pages.moveIndicator(false); });

// ---- WebGL 대체 화면 (같은 곡선 데이터의 SVG 실루엣 — 3D 렌더링 아님) ----
const fallback = $("stage-fallback");
function fallbackShow(id) {
  if (fallback.hidden) return;
  const c = curls.find((x) => x.id === id);
  fallback.innerHTML = curlSvg(c.curvePreset, PRESET_IDS, { title: `${c.nameEn} 곡선 도식` });
}
function useFallback(reason) {
  console.warn("[DDYOU] 3D 대신 SVG 도식 사용:", reason);
  scene?.dispose(); scene = null;
  $("stage-canvas").replaceChildren();
  fallback.hidden = false;
  fallbackShow(controller.selectedId);
}

async function initScene() {
  const params = new URLSearchParams(location.search);
  const { createScene, webglAvailable } = await import("../scene/createScene.js");
  if (params.has("fallback") || !webglAvailable()) return useFallback("WebGL 미지원 또는 ?fallback");
  try {
    scene = createScene($("stage-canvas"), { initialPreset: curls.find((c) => c.id === controller.selectedId).curvePreset, reducedMotion });
  } catch (err) { return useFallback(err); }
  const canvas = scene.renderer.domElement;
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); useFallback("WebGL 컨텍스트 손실"); });
  // 3D 준비 전에 사용자가 다른 컬을 골랐다면 그 형태로 맞춘다
  if (controller.selectedId !== curls[0].id) scene.morphTo(curls.find((c) => c.id === controller.selectedId).curvePreset, { duration: 0 });
  // 컬 화면 첫 진입: 핀셋 등장 모션. (로딩 중 메뉴로 돌아갔다면 다음 진입 때 실행)
  if (pages.page === "curl") scene.intro(); else introPending = true;
  syncRunning();
  bindStageDrag($("stage"), { onDrag: (x, y) => scene?.setDrag(x, y), onRelease: () => scene?.releaseDrag() });
  document.addEventListener("visibilitychange", syncRunning);
}

// 3D는 화면이 가려진 동안(메뉴 화면, 백그라운드, 룩북, 사진 뷰어) 멈춘다 — 메뉴 화면에서는 WebGL을 그리지 않음
let active = true;                   // 새 사이트의 다른 화면에 있으면 false → 3D 정지
function syncRunning() { scene?.setRunning(active && pages.page === "curl" && !document.hidden && !overview.isOpen && !viewer.isOpen); }

// ---- 컬 룩북 (THE ART OF CURL. 클릭) ----
const overview = createOverview({
  curls, root: $("overview"), list: $("overview-list"), openBtn: $("overview-open"), closeBtn: $("overview-close"),
  app: $("shell"), reducedMotion,
  onOpen: syncRunning,
  onClose: syncRunning,
  onPick: (id) => controller.select(id),
});

// ---- 사진 크게 보기 ----
const viewer = createViewer({ curls, reducedMotion, onOpen: syncRunning, onClose: syncRunning });

onLangChange(() => {
  applyStaticText();
  gsap.fromTo([els.info, els.photos], { opacity: 0.2 }, { opacity: 1, duration: reducedMotion ? 0 : 0.3, ease: "power1.out" });
  controller.renderContent(controller.selectedId);
  overview.render();
  viewer.relabel();
  permView.render();
  pages.moveIndicator(false);
  moveIndicator(controller.selectedId, false);
});

// ---- 01. 펌 메뉴 화면 + 상위 페이지 전환 ----
const permView = createPermMenuView({ root: $("view-perm"), list: $("perm-list"), reducedMotion });
permView.render();

let sceneStarted = false, introPending = false;
const pages = createPageController({
  views: { perm: $("view-perm"), curl: $("view-curl") },
  navButtons: [...document.querySelectorAll(".pagenav-btn")],
  indicator: $("pagenav-indicator"),
  reducedMotion,
  onBeforeLeave: (from) => {
    if (from === "perm") permView.clearHighlight();
    if (from !== "curl") return;
    // 실행 중인 컬 전환·드래그를 정리하고 렌더 루프 중단(선택 컬은 controller에 그대로 유지)
    controller.settle();
    gsap.set(els.panel, { x: 0 });
    scene?.releaseDrag();
    scene?.setRunning(false);
  },
  onEnter: (page) => {
    if (page !== "curl") { syncRunning(); return; }
    moveIndicator(controller.selectedId, false);
    if (!sceneStarted) { sceneStarted = true; initScene(); return; }   // 첫 진입: NATURAL + 핀셋 등장
    syncRunning();
    scene?.requestRender();
    if (introPending && scene) { introPending = false; scene.intro(); }
  },
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]");
  if (b) pages.show(b.dataset.go);
});
pages.init();

// 첫 화면: 메뉴 reveal(약 550ms). 하단 내비게이션은 마지막에 정착
permView.reveal();
if (!reducedMotion) gsap.fromTo(".pagenav", { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25, delay: 0.3, ease: "power2.out", clearProps: "transform" });
setTimeout(() => gsap.set(".pagenav", { opacity: 1 }), 1200);
// 하단 02 화살표가 한 번 살짝 움직여 다음 화면이 있음을 알림
if (!reducedMotion) gsap.to(".pagenav-arrow", { x: 4, duration: 0.32, ease: "sine.inOut", yoyo: true, repeat: 3, delay: 1.1 });

// 메뉴를 읽는 동안 3D 모듈을 여유 시간에 미리 받아 둔다(장면 생성·렌더링은 컬 화면 진입 시)
(window.requestIdleCallback || ((fn) => setTimeout(fn, 600)))(() => import("../scene/createScene.js").catch(() => {}));

// 디버그·QA용
window.__ddyou = { controller, overview, viewer, pages, permView, gsap, get scene() { return scene; } };

// ---- 새 사이트(src/app)와의 연결: 들어올 때 다시 맞추고, 나갈 때 3D와 열린 창을 정리한다 ----
export const lash = {
  enter(page) {
    active = true;
    if (page) pages.show(page);
    pages.moveIndicator(false); moveIndicator(controller.selectedId, false);
    syncRunning(); scene?.requestRender();
    document.documentElement.lang = LANGS.find((l) => l.id === getLang()).html;
  },
  leave() {
    active = false;
    if (viewer.isOpen) viewer.close(); if (overview.isOpen) overview.close();
    syncRunning(); document.documentElement.lang = "ko";
  },
};
