// 사진 크게 보기: 썸네일에서 확대되어 열리는 전체 화면 뷰어.
// - 정면/측면 전환(세그먼트 버튼, 좌우 스와이프)
// - 두 손가락 핀치 확대(최대 4배), 더블탭 확대/복귀, 확대 상태에서 드래그로 이동
// - 아래로 끌어 닫기, ✕, Esc
// 사진은 원본 비율 작업본(크롭 없음)을 보여준다.
import { gsap } from "gsap";
import { loc } from "./data/curls.js";
import { getLang, t } from "./i18n.js";

const VIEWS = ["front", "side"];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createViewer({ curls, reducedMotion, onOpen, onClose }) {
  const root = document.createElement("div");
  root.className = "viewer";
  root.hidden = true;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.innerHTML = `
    <div class="vw-backdrop"></div>
    <header class="vw-head">
      <div class="vw-title"><span class="vw-en"></span><span class="vw-ko"></span></div>
      <button type="button" class="vw-close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </header>
    <div class="vw-stage"><div class="vw-zoom"><img class="vw-img" alt="" decoding="async" draggable="false" /></div></div>
    <footer class="vw-foot">
      <div class="vw-seg" role="group">
        <span class="vw-seg-thumb" aria-hidden="true"></span>
        <button type="button" class="vw-seg-btn" data-view="front"></button>
        <button type="button" class="vw-seg-btn" data-view="side"></button>
      </div>
      <p class="vw-hint" aria-hidden="true"></p>
    </footer>`;
  document.body.appendChild(root);

  const q = (s) => root.querySelector(s);
  const backdrop = q(".vw-backdrop"), stage = q(".vw-stage"), zoomEl = q(".vw-zoom"), img = q(".vw-img");
  const closeBtn = q(".vw-close"), seg = q(".vw-seg"), thumb = q(".vw-seg-thumb");
  const segBtns = [...root.querySelectorAll(".vw-seg-btn")];

  let isOpen = false, curl = null, view = "front", originEl = null, lastFocus = null;
  const z = { s: 1, x: 0, y: 0 };            // 확대 상태

  // ---------- 표시 ----------
  function labels() {
    const L = loc(curl, getLang());
    q(".vw-en").textContent = curl.nameEn;
    q(".vw-ko").textContent = L.name;
    q(".vw-ko").hidden = !L.name;
    segBtns.forEach((b) => (b.textContent = t(b.dataset.view)));
    seg.setAttribute("aria-label", `${t("front")} / ${t("side")}`);
    closeBtn.setAttribute("aria-label", t("viewerClose"));
    q(".vw-hint").textContent = t("viewerHint");
    root.setAttribute("aria-label", `${curl.nameEn} ${L.name}`.trim());
  }
  function setImage(v) {
    view = v;
    const data = curl.images?.[v];
    const L = loc(curl, getLang());
    fitImage(data);
    if (data?.src) { img.src = data.src; img.alt = `${L.imageAlt} — ${t(v)}`; } else { img.removeAttribute("src"); img.alt = t("empty"); }
    segBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    moveThumb(true);
  }
  // 무대 크기에 맞춰 이미지 크기를 직접 계산(로딩 전에도 레이아웃이 확정되어 확대 애니메이션이 정확함)
  function fitImage(data = curl?.images?.[view]) {
    const ratio = data ? data.w / data.h : 4 / 3;
    const sw = stage.clientWidth, sh = stage.clientHeight;
    const w = Math.min(sw, sh * ratio);
    img.style.width = `${Math.round(w)}px`;
    img.style.height = `${Math.round(w / ratio)}px`;
  }
  function moveThumb(animate) {
    const b = segBtns.find((x) => x.dataset.view === view);
    const r = b.getBoundingClientRect(), p = seg.getBoundingClientRect();
    if (!r.width) return;
    gsap.to(thumb, { x: r.left - p.left - 4, width: r.width, duration: animate && !reducedMotion ? 0.42 : 0, ease: "power3.out" });
  }
  function applyZoom(animate = false) {
    gsap.to(zoomEl, { scale: z.s, x: z.x, y: z.y, duration: animate && !reducedMotion ? 0.32 : 0, ease: "power2.out", overwrite: true });
    stage.classList.toggle("is-zoomed", z.s > 1.01);
  }
  function resetZoom(animate) { z.s = 1; z.x = 0; z.y = 0; applyZoom(animate); }
  function clampPan() {
    const r = img.getBoundingClientRect();
    const w = r.width / (gsap.getProperty(zoomEl, "scale") || 1), h = r.height / (gsap.getProperty(zoomEl, "scale") || 1);
    const mx = Math.max(0, (w * z.s - stage.clientWidth) / 2), my = Math.max(0, (h * z.s - stage.clientHeight) / 2);
    z.x = clamp(z.x, -mx, mx); z.y = clamp(z.y, -my, my);
  }

  // ---------- 열기 / 닫기 ----------
  function open(curlId, v = "front", fromEl = null) {
    curl = curls.find((c) => c.id === curlId);
    if (!curl) return;
    originEl = fromEl;
    lastFocus = document.activeElement;
    isOpen = true;
    root.hidden = false;
    resetZoom(false);
    labels();
    setImage(v);
    onOpen?.();
    requestAnimationFrame(() => moveThumb(false));
    if (reducedMotion) { gsap.set([backdrop, ".vw-head", ".vw-foot"], { opacity: 1 }); closeBtn.focus(); return; }
    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: "power2.out" });
    gsap.fromTo([".vw-head", ".vw-foot"], { opacity: 0, y: (i) => (i ? 12 : -8) }, { opacity: 1, y: 0, duration: 0.4, delay: 0.12, ease: "power2.out" });
    flipFrom(fromEl);
    closeBtn.focus({ preventScroll: true });
  }
  // 썸네일 위치·크기에서 현재 위치로 확대 (FLIP)
  function flipFrom(el) {
    const o = el?.getBoundingClientRect?.();
    const tR = img.getBoundingClientRect();
    if (!o || !o.width || !tR.width) { gsap.fromTo(img, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.36, ease: "power2.out" }); return; }
    const s = Math.max(o.width / tR.width, o.height / tR.height);
    gsap.fromTo(img,
      { x: o.left + o.width / 2 - (tR.left + tR.width / 2), y: o.top + o.height / 2 - (tR.top + tR.height / 2), scale: s, opacity: 0.6 },
      { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.52, ease: "expo.out", overwrite: true });
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    const done = () => {
      root.hidden = true;
      gsap.set([img, zoomEl, backdrop, ".vw-head", ".vw-foot"], { clearProps: "all" });
      onClose?.();
      lastFocus?.focus?.({ preventScroll: true });
    };
    if (reducedMotion) return done();
    let finished = false;
    const finish = done; const doneOnce = () => { if (!finished) { finished = true; finish(); } };
    setTimeout(doneOnce, 700);   // 애니메이션 프레임이 멈춘 환경에서도 반드시 닫힘
    const o = originEl?.isConnected && view === (originEl.dataset.view || originEl.closest("[data-view]")?.dataset.view) ? originEl.getBoundingClientRect() : null;
    gsap.to([".vw-head", ".vw-foot"], { opacity: 0, duration: 0.18 });
    gsap.to(backdrop, { opacity: 0, duration: 0.34, ease: "power2.in" });
    gsap.to(zoomEl, { scale: 1, x: 0, y: 0, duration: 0.3 });
    if (o && o.width) {
      const tR = img.getBoundingClientRect();
      const cur = { x: gsap.getProperty(img, "x"), y: gsap.getProperty(img, "y") };
      const base = { l: tR.left - cur.x, t: tR.top - cur.y, w: tR.width / (gsap.getProperty(img, "scale") || 1), h: tR.height / (gsap.getProperty(img, "scale") || 1) };
      gsap.to(img, {
        x: o.left + o.width / 2 - (base.l + base.w / 2), y: o.top + o.height / 2 - (base.t + base.h / 2),
        scale: Math.max(o.width / base.w, o.height / base.h), opacity: 0, duration: 0.4, ease: "power3.inOut", onComplete: doneOnce, overwrite: true,
      });
    } else {
      gsap.to(img, { opacity: 0, scale: 0.94, duration: 0.26, ease: "power2.in", onComplete: doneOnce, overwrite: true });
    }
  }

  // ---------- 정면/측면 전환 ----------
  function switchView(v, dir = v === "side" ? 1 : -1) {
    if (v === view || !curl.images?.[v]) return;
    resetZoom(true);
    if (reducedMotion) return setImage(v);
    gsap.to(img, {
      x: -dir * 60, opacity: 0, duration: 0.16, ease: "power1.in", overwrite: true,
      onComplete: () => { setImage(v); gsap.fromTo(img, { x: dir * 60, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "power3.out" }); },
    });
  }
  seg.addEventListener("click", (e) => { const b = e.target.closest(".vw-seg-btn"); if (b) switchView(b.dataset.view); });

  // ---------- 제스처: 핀치·더블탭·이동·스와이프·끌어내려 닫기 ----------
  const pts = new Map();
  let g = null, lastTap = 0;
  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture?.(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      g = { mode: "pinch", d0: Math.hypot(a.x - b.x, a.y - b.y), s0: z.s, x0: z.x, y0: z.y };
    } else if (pts.size === 1) {
      g = { mode: "pending", sx: e.clientX, sy: e.clientY, x0: z.x, y0: z.y, t: performance.now() };
    }
  });
  stage.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId) || !g) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.mode === "pinch" && pts.size === 2) {
      const [a, b] = [...pts.values()];
      z.s = clamp(g.s0 * Math.hypot(a.x - b.x, a.y - b.y) / g.d0, 1, 4);
      clampPan(); applyZoom();
      return;
    }
    const dx = e.clientX - g.sx, dy = e.clientY - g.sy;
    if (g.mode === "pending" && Math.hypot(dx, dy) > 8) {
      g.mode = z.s > 1.01 ? "pan" : Math.abs(dx) > Math.abs(dy) ? "swipe" : dy > 0 ? "dismiss" : "none";
    }
    if (g.mode === "pan") { z.x = g.x0 + dx; z.y = g.y0 + dy; clampPan(); applyZoom(); }
    else if (g.mode === "swipe") {
      const edge = (view === "front" && dx > 0) || (view === "side" && dx < 0);
      gsap.set(img, { x: edge ? dx * 0.25 : dx });
    } else if (g.mode === "dismiss") {
      gsap.set(img, { y: dy, scale: 1 - Math.min(dy, 400) / 1600 });
      gsap.set(backdrop, { opacity: 1 - Math.min(dy, 300) / 400 });
    }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (!g) return;
    const dx = e.clientX - (g.sx ?? 0), dy = e.clientY - (g.sy ?? 0);
    if (g.mode === "pinch") {
      if (pts.size === 0) { if (z.s < 1.05) resetZoom(true); g = null; }
      else { const p = [...pts.values()][0]; g = { mode: "pan", sx: p.x, sy: p.y, x0: z.x, y0: z.y }; }
      return;
    }
    if (g.mode === "swipe") {
      if (Math.abs(dx) > 70) switchView(dx < 0 ? "side" : "front", dx < 0 ? 1 : -1);
      if (Math.abs(dx) <= 70 || (view === "front" && dx > 0) || (view === "side" && dx < 0)) gsap.to(img, { x: 0, duration: 0.4, ease: "power3.out" });
    } else if (g.mode === "dismiss") {
      if (dy > 120) close();
      else { gsap.to(img, { y: 0, scale: 1, duration: 0.4, ease: "power3.out" }); gsap.to(backdrop, { opacity: 1, duration: 0.3 }); }
    } else if (g.mode === "pending") {
      // 탭: 더블탭이면 확대/복귀
      const now = performance.now();
      if (now - lastTap < 300) {
        if (z.s > 1.01) resetZoom(true);
        else {
          const r = stage.getBoundingClientRect();
          z.s = 2.4; z.x = -(e.clientX - (r.left + r.width / 2)) * 1.4; z.y = -(e.clientY - (r.top + r.height / 2)) * 1.4;
          clampPan(); applyZoom(true);
        }
        lastTap = 0;
      } else {
        lastTap = now;
        // 사진 바깥 빈 곳을 한 번 탭하면 닫기
        if (e.target === stage && z.s <= 1.01) setTimeout(() => { if (lastTap === now) close(); }, 300);
      }
    }
    g = null;
  };
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);

  closeBtn.addEventListener("click", close);
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowRight") switchView("side", 1);
    else if (e.key === "ArrowLeft") switchView("front", -1);
    else if (e.key === "Tab") {
      const f = [...root.querySelectorAll("button")];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.addEventListener("resize", () => { if (isOpen) { resetZoom(false); fitImage(); moveThumb(false); } });

  return {
    open, close,
    relabel: () => { if (isOpen) { labels(); setImage(view); } },
    get isOpen() { return isOpen; },
  };
}
