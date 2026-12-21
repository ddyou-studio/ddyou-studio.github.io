// 매장 상담: 부위 → 시술 → 큰 사진을 넘기며 설명 → 비교함 → 상담 정리. 고객 정보는 받지도 저장하지도 않는다.
import { getCategories, getCategory, getServices, getCases, getColorFilters, getTypes, serviceName, isPreview } from "../../content/repository.js";
import { colorHtml, colorNote, esc, I, nameHtml, still } from "../ui/dom.js";
import { openLightbox, closeLightbox } from "../ui/lightbox.js";
import { clearTray, closeTray, closeSummary, openSummary, sync, toggleTray, trayIds } from "../ui/tray.js";
import { T } from "../text.js";
import { langHtml } from "../ui/lang.js";
import { ORDER } from "../film/config.js";
import { href, replace } from "../router.js";
const IDLE = 5 * 60e3, WARN = 20;                                              // 손대지 않고 5분이 지나면 20초 알린 뒤 처음 화면으로
export function consult(root, r) {
  const cats = getCategories().sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)), $ = (s) => root.querySelector(s);
  let cat = getCategory(r.id)?.id || cats[0].id, svc = r.q.service || "", color = r.q.color || "", type = "", at = 0, list = [], shown = false;
  root.innerHTML = `<div class="con"><nav class="con-rail" aria-label="${T("부위")}">${cats.map((c, i) => `<button type="button" data-c="${c.id}"><em lang="en">${String(i + 1).padStart(2, "0")}</em><span>${esc(c.name)}</span></button>`).join("")}</nav>
    <div class="con-main"><header><h1 tabindex="-1"></h1>${langHtml()}<button type="button" class="btn btn-line btn-sm" data-sum>${T("상담 정리")}</button><button type="button" class="btn btn-line btn-sm" data-reset>${T("새 상담")}</button><a class="btn btn-line btn-sm" href="${href("")}">${T("나가기")}</a></header><div class="con-svc" role="group" aria-label="${T("시술")}"></div>
    <div class="con-body"><div class="con-stage"></div><div class="con-side"><div class="con-info" aria-live="polite"></div><div class="con-filter"></div><div class="con-strip"></div></div></div></div></div>`;
  const con = $(".con"), stage = $(".con-stage"), strip = $(".con-strip");
  // 큰 사진: 두 손가락·휠·두 번 탭으로 확대, 확대한 뒤에는 끌어서 이동, 확대 전에는 옆으로 밀어 넘긴다
  let z = 1, zx = 0, zy = 0, g = null, tap = 0, tapT = 0, pinched = false; const pts = new Map(), lim = (v) => Math.max(1, Math.min(4, v));
  const media = () => stage.querySelector(".con-pic :is(img, video)");
  const put = (anim) => { const m = media(); if (!m) return; m.style.transition = anim && !still.matches ? "transform .28s cubic-bezier(.22,.61,.24,1)" : "none"; m.style.transform = z === 1 && !zx && !zy ? "" : `translate(${zx}px,${zy}px) scale(${z})`; stage.classList.toggle("zoomed", z > 1); };
  const unzoom = (anim) => { z = 1; zx = zy = 0; put(anim); };
  const showBtn = () => `<button type="button" class="ib con-full" data-show aria-label="${T(shown ? "작게 보기" : "크게 보기")}">${shown ? I.shrink : I.expand}</button>`;
  function photo(dir = 0) {
    const c = list[at], s = c && esc(serviceName(c)); z = 1; zx = zy = 0; stage.classList.remove("zoomed");
    [...strip.children].forEach((b, i) => { if (i === at) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    const b = strip.children[at]; if (b) strip.scrollTo({ left: b.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2, top: b.offsetTop - strip.clientHeight / 2 + b.offsetHeight / 2, behavior: still.matches ? "auto" : "smooth" });
    stage.innerHTML = c ? `<button type="button" class="con-pic ${dir > 0 ? "from-r" : dir < 0 ? "from-l" : ""}" data-zoom aria-label="${T("{s} 사례 크게 보기", { s })}">${c.kind === "video" ? `<video src="${c.full}" muted autoplay loop playsinline></video>` : `<img src="${c.full}" alt="${T("{s} 사례", { s })}" draggable="false">`}</button>
      ${showBtn()}<p class="con-cap">${s}</p><button type="button" class="ib con-add" data-tray="${c.id}" data-text></button>
      <div class="con-pn"><button type="button" class="ib" data-d="-1" aria-label="${T("이전 사례")}" ${at ? "" : "disabled"}>${I.prev}</button><span>${at + 1} / ${list.length}</span><button type="button" class="ib" data-d="1" aria-label="${T("다음 사례")}" ${at < list.length - 1 ? "" : "disabled"}>${I.next}</button></div>`
      : `<div class="con-none"><p>${T(color ? "이 컬러로 분류된 사례가 아직 없어요." : cat === "lash" ? "컬 디자인에서 사진과 3D로 비교해 보세요." : "사례를 준비하고 있어요.")}</p>${cat === "lash" ? `<a class="btn" href="${href("treatments/lash/curl")}">${T("컬 디자인 보기")}</a>` : ""}</div>`;
    const t = stage.querySelector("[data-tray]"); if (t) sync(t);
  }
  function draw() {
    const ss = getServices(cat), s = ss.find((v) => v.id === svc && !v.held); if (!s) svc = "";
    const ops = getColorFilters(s); if (!ops.length) color = "";
    const base = { category: cat, service: svc, color }, types = getTypes(base); if (!types.some((t) => t.id === type)) type = "";
    const name = getCategory(cat).name, chip = (k, v, n, on, en) => `<button type="button" class="chip" data-${k}="${esc(v)}" aria-pressed="${on}">${colorHtml(n, en)}</button>`;
    list = getCases({ ...base, type }); at = 0; $("h1").textContent = name;
    root.querySelectorAll("[data-c]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === cat));
    $(".con-svc").innerHTML = `<button type="button" data-s="" aria-pressed="${!svc}">${T("전체")}</button>` + ss.map((v) => `<button type="button" data-s="${v.id}" aria-pressed="${v.id === svc}" ${v.held ? "disabled" : ""}>${nameHtml(v)}${v.held ? ` (${T("명칭 확인 중")})` : ""}</button>`).join("");
    for (const b of root.querySelectorAll(':is(.con-rail, .con-svc) [aria-pressed="true"]')) { const w = b.parentElement, d = b.getBoundingClientRect().left - w.getBoundingClientRect().left; w.scrollTo({ left: w.scrollLeft + d - (w.clientWidth - b.offsetWidth) / 2 }); }      // 고른 항목이 가려지지 않게
    $(".con-info").innerHTML = s ? `<h2>${esc(s.name)}</h2>${s.brand ? `<p class="con-real"><b lang="en">${s.brand.en}</b>${s.brand.ko ? `<span>${esc(s.brand.ko)}</span>` : ""}${s.scope ? `<span>${esc(s.scope)}</span>` : ""}</p>` : ""}${s.text.map((t) => `<p>${esc(t)}</p>`).join("")}${!s.text.length && isPreview() ? '<p class="todo">' + T("설명 원고 대기") + '</p>' : ""}` : `<h2>${T("{s} 전체", { s: esc(name) })}</h2><p>${T("위에서 시술을 고르면 해당 사례만 남아요.")}</p>`;
    $(".con-filter").innerHTML = ops.map((o) => `<div role="group" aria-label="${esc(o.name)}">${chip("col", "", T("{s} 전체", { s: o.name }), !color)}${o.values.map((v) => chip("col", v.id, v.name, color === v.id, v.en)).join("")}</div>${colorNote(o, color)}`).join("") + (types.length > 1 ? `<div role="group" aria-label="${T("보기 방식")}">${types.map((t) => chip("t", t.id, t.name, t.id === type)).join("")}</div>` : "");
    strip.innerHTML = list.map((c, i) => `<button type="button" data-i="${i}" aria-label="${T("{n}번째 사례", { n: i + 1 })}">${c.thumb ? `<img src="${c.thumb}" alt="" loading="lazy">` : `<span>${T("영상")}</span>`}</button>`).join("");
    photo(); replace(href(`consultation/${cat}`, { service: svc, color }));
  }
  // 크게 보기: 메뉴와 목록을 숨기고 사진만 화면 가득. 고객 쪽으로 화면을 돌려 보여줄 때
  function show(v) {
    if (shown === v) return; shown = v; con.classList.toggle("show", v); const b = stage.querySelector("[data-show]"); if (b) b.outerHTML = showBtn();
    stage.querySelector("[data-show]")?.focus({ preventScroll: true });
  }
  function restart() { closeLightbox(); closeTray(); closeSummary(); show(false); clearTray(); cat = cats[0].id; svc = color = type = ""; draw(); }
  const step = (d) => { if (list[at + d]) { at += d; photo(d); } }, off = new AbortController(), on = (el, ev, fn, o = {}) => el.addEventListener(ev, fn, { signal: off.signal, ...o });
  on(root, "click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.c) { cat = d.c; svc = color = type = ""; draw(); } else if ("s" in d) { svc = d.s; type = ""; draw(); }
    else if ("col" in d) { color = d.col; type = ""; draw(); } else if ("t" in d) { type = d.t; draw(); }
    else if (d.i) { const k = +d.i - at; at = +d.i; photo(k); } else if (d.d) step(+d.d); else if (d.tray) toggleTray(d.tray);
    else if ("zoom" in d) { if (e.detail === 0) openLightbox(list, list[at].id, b); }      // 손가락·마우스는 아래에서 처리하고, 키보드로 누를 때만 여기서 연다
    else if ("show" in d) show(!shown); else if ("sum" in d) openSummary(); else if ("reset" in d) restart();
  });
  const begin = () => { g = { p: [...pts.values()].map((v) => [...v]), z, x: zx, y: zy, t: performance.now() }; };
  on(stage, "pointerdown", (e) => {
    if (!e.target.closest(".con-pic") || (e.pointerType === "mouse" && e.button)) return;
    if (!pts.size) pinched = false; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size > 1) pinched = true; stage.setPointerCapture?.(e.pointerId); begin(); g.mouse = e.pointerType === "mouse";
  });
  on(stage, "pointermove", (e) => {
    if (!pts.has(e.pointerId) || !g) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]); const p = [...pts.values()];
    if (p.length >= 2 && g.p.length >= 2) { const d = (a) => Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); z = lim((g.z * d(p)) / d(g.p)); if (z === 1) zx = zy = 0; }
    else { const dx = p[0][0] - g.p[0][0], dy = p[0][1] - g.p[0][1]; if (z > 1) { zx = g.x + dx; zy = g.y + dy; } else if (Math.abs(dx) > Math.abs(dy)) { zx = dx; zy = 0; } }
    put();
  });
  const end = (e) => {
    if (!pts.delete(e.pointerId) || !g) return;
    if (pts.size) { begin(); return; }
    const dx = zx - g.x, quick = performance.now() - g.t < 260, moved = Math.hypot(zx - g.x, zy - g.y), mouse = g.mouse; g = null;
    if (quick && moved < 8 && !pinched && e.type === "pointerup") {
      if (mouse) { if (z === 1) openLightbox(list, list[at].id, stage.querySelector(".con-pic")); return; }
      const now = performance.now();
      if (now - tap < 320) { clearTimeout(tapT); tap = 0; if (z > 1) unzoom(true); else { z = 2.4; zx = zy = 0; put(true); } }
      else { tap = now; tapT = setTimeout(() => { tap = 0; if (z === 1 && list[at]) openLightbox(list, list[at].id, stage.querySelector(".con-pic")); }, 320); }
      return;
    }
    if (z > 1) return;
    const d = dx < 0 ? 1 : -1; if ((Math.abs(dx) > 70 || (quick && Math.abs(dx) > 30)) && list[at + d]) step(d); else unzoom(true);
  };
  on(stage, "pointerup", end); on(stage, "pointercancel", end);
  on(stage, "wheel", (e) => { if (!e.target.closest(".con-pic")) return; e.preventDefault(); z = lim(z * (e.deltaY < 0 ? 1.12 : 0.89)); if (z === 1) zx = zy = 0; put(); }, { passive: false });
  on(root, "keydown", (e) => {
    if (e.key === "Escape" && shown) { e.preventDefault(); show(false); return; }
    if (!e.target.closest(".con-stage,.con-strip")) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1);
  });
  // 손대지 않으면 처음 화면으로: 다음 고객에게 앞 고객이 본 사진과 비교함이 남지 않게
  const idle = Object.assign(document.createElement("div"), { className: "con-idle dark", hidden: true }); idle.setAttribute("role", "status");
  idle.innerHTML = `<p></p><button type="button" class="btn btn-sm">${T("계속 보기")}</button>`; document.body.append(idle);
  let idleT = 0, tick = 0;
  const fresh = () => cat === cats[0].id && !svc && !color && !type && !at && !shown && !trayIds().length && !document.querySelector(":is(.lbx, .cmp):not([hidden])");
  function arm() { clearTimeout(idleT); clearInterval(tick); idle.hidden = true; idleT = setTimeout(warn, IDLE - WARN * 1e3); }
  function warn() {
    if (fresh()) return arm(); let n = WARN; const p = idle.querySelector("p"), say = () => (p.textContent = T("{n}초 뒤 처음 화면으로 돌아가요", { n }));
    say(); idle.hidden = false; tick = setInterval(() => { if (--n > 0) return say(); restart(); arm(); }, 1000);
  }
  for (const ev of ["pointerdown", "keydown", "wheel"]) on(document, ev, arm, { passive: true, capture: true });
  arm(); draw();
  return () => { off.abort(); clearTimeout(idleT); clearInterval(tick); clearTimeout(tapT); idle.remove(); };
}
