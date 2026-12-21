// 상위 페이지 상태(01 펌 메뉴 / 02 컬 디자인)와 화면 전환.
// - 컬 선택 상태(curlController)와는 완전히 독립. 페이지를 오가도 마지막으로 본 컬은 유지된다.
// - 전환 중 다시 누르면 진행 중 타임라인을 끊고 "마지막 입력"만 반영(이전 전환의 콜백이 뒤늦게 화면을 되돌리지 않음).
// - 브라우저 뒤로 가기: 컬 화면 진입 시 히스토리 1개만 쌓고, 메뉴로 돌아오면 그 항목을 되감는다(컬 탭 변경은 히스토리에 남기지 않음).
import { gsap } from "gsap";

export function createPageController({ views, navButtons, indicator, reducedMotion, onBeforeLeave, onEnter }) {
  let page = "perm";
  let seq = 0;
  let tl = null;
  let failsafe = 0;
  let pushed = false;          // 현재 히스토리 항목이 우리가 쌓은 '컬 화면' 항목인지

  const parts = (v) => [...v.querySelectorAll("[data-fade]")];
  const btnOf = (id) => navButtons.find((b) => b.dataset.go === id);

  // 새로고침·신규 진입은 항상 메뉴 화면
  if (history.state?.ddyouPage) history.replaceState(null, "");

  function moveIndicator(animate = true) {
    const b = btnOf(page);
    const box = indicator.parentElement.getBoundingClientRect();
    const r = b.getBoundingClientRect();
    if (!r.width) return;
    const x = r.left - box.left + 6, width = r.width - 12;
    if (!animate || reducedMotion) { gsap.set(indicator, { x, width }); return; }
    gsap.to(indicator, { x, width, duration: 0.42, ease: "power3.inOut", overwrite: true });
  }

  // 글꼴이 늦게 뜨거나 언어·화면 크기가 바뀌면 버튼 폭이 달라지므로 다시 맞춘다(이동 중일 때는 건드리지 않음)
  const fit = new ResizeObserver(() => { if (!gsap.isTweening(indicator)) moveIndicator(false); });
  for (const e of [indicator.parentElement, ...navButtons]) fit.observe(e);

  function updateNav(animate) {
    for (const b of navButtons) {
      if (b.dataset.go === page) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    }
    moveIndicator(animate);
  }

  function syncHistory(next) {
    if (next === "curl") {
      if (history.state?.ddyouPage !== "curl") { history.pushState({ ddyouPage: "curl" }, ""); pushed = true; }
    } else if (history.state?.ddyouPage === "curl") {
      if (pushed) { pushed = false; history.back(); }
      else history.replaceState(null, "");
    }
  }
  window.addEventListener("popstate", (e) => {
    const p = e.state?.ddyouPage === "curl" ? "curl" : "perm";
    pushed = p === "curl";
    show(p, { history: false });
  });

  function show(next, { history: hist = true, instant = false } = {}) {
    if (!views[next]) return;
    if (next === page && !tl?.isActive() && !views[next].hidden) return;
    const prev = page;
    const token = ++seq;
    tl?.kill(); tl = null;
    clearTimeout(failsafe);
    if (prev !== next) onBeforeLeave?.(prev, next);
    page = next;
    updateNav(!instant);
    if (hist) syncHistory(next);

    const target = views[next];
    const wasHidden = target.hidden;
    const outgoing = Object.values(views).filter((v) => v !== target && !v.hidden).flatMap(parts);
    const incoming = parts(target);

    const swap = () => {
      for (const [id, v] of Object.entries(views)) { const on = id === next; v.hidden = !on; v.inert = !on; }
      if (wasHidden) target.scrollTop = 0;
      onEnter?.(next, prev);
    };
    const done = () => {
      if (token !== seq) return;
      gsap.set(outgoing, { opacity: 1, y: 0 });   // 숨겨진 화면은 다음 진입 때 다시 연출
      target.querySelector("h1")?.focus({ preventScroll: true });
    };

    if (instant || reducedMotion) {
      if (wasHidden) gsap.set(outgoing, { opacity: 1, y: 0 });
      swap();
      gsap.set(incoming, { opacity: 1, y: 0 });
      done();
      return;
    }
    tl = gsap.timeline({ onComplete: done });
    if (outgoing.length) tl.to(outgoing, { opacity: 0, y: -4, duration: 0.16, ease: "power1.in" });
    tl.add(() => { swap(); if (wasHidden) gsap.set(incoming, { opacity: 0, y: 6 }); });
    tl.to(incoming, { opacity: 1, y: 0, duration: 0.26, ease: "power2.out", stagger: 0.03, clearProps: "transform" });
    // 애니메이션 프레임이 멈춘 환경에서도 전환은 반드시 끝나게
    failsafe = setTimeout(() => { if (token === seq && tl?.isActive()) tl.progress(1); }, 1000);
  }

  return {
    show, moveIndicator,
    init: () => updateNav(false),
    get page() { return page; },
    get busy() { return !!tl?.isActive(); },
  };
}
