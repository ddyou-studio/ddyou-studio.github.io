// 매장 상담: 부위 → 시술 → 큰 사진을 넘기며 설명 → 비교함. 고객 정보는 받지도 저장하지도 않는다.
import { getCategories, getCategory, getServices, getCases, getColorFilters, getTypes, serviceName, isPreview } from "../../content/repository.js";
import { esc, icon3d, I, still } from "../ui/dom.js";
import { openLightbox } from "../ui/lightbox.js";
import { clearTray, sync, toggleTray } from "../ui/tray.js";
import { href, replace } from "../router.js";
export function consult(root, r) {
  const cats = getCategories(), $ = (s) => root.querySelector(s);
  let cat = getCategory(r.id)?.id || cats[0].id, svc = r.q.service || "", color = r.q.color || "", type = "", at = 0, list = [], sx = null, swiped = false;
  root.innerHTML = `<div class="con"><nav class="con-rail" aria-label="부위">${cats.map((c) => `<button type="button" data-c="${c.id}"><img src="${icon3d(c.id)}" alt="" width="72" height="72"><span>${esc(c.name)}</span></button>`).join("")}</nav>
    <div class="con-main"><header><h1 tabindex="-1"></h1><button type="button" class="btn btn-line btn-sm" data-reset>새 상담</button><a class="btn btn-line btn-sm" href="${href("")}">나가기</a></header><div class="con-svc" role="group" aria-label="시술"></div>
    <div class="con-body"><div class="con-stage"></div><div class="con-side"><div class="con-info" aria-live="polite"></div><div class="con-filter"></div><div class="con-strip"></div></div></div></div></div>`;
  const stage = $(".con-stage"), strip = $(".con-strip");
  function photo(dir = 0) {
    const c = list[at], s = c && esc(serviceName(c));
    [...strip.children].forEach((b, i) => { if (i === at) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    const b = strip.children[at]; if (b) strip.scrollTo({ left: b.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2, top: b.offsetTop - strip.clientHeight / 2 + b.offsetHeight / 2, behavior: still.matches ? "auto" : "smooth" });
    stage.innerHTML = c ? `<button type="button" class="con-pic ${dir > 0 ? "from-r" : dir < 0 ? "from-l" : ""}" data-zoom aria-label="${s} 사례 크게 보기">${c.kind === "video" ? `<video src="${c.full}" muted autoplay loop playsinline></video>` : `<img src="${c.full}" alt="${s} 사례" draggable="false">`}</button><button type="button" class="ib" data-tray="${c.id}"></button>
      <div class="con-pn"><button type="button" class="ib" data-d="-1" aria-label="이전 사례" ${at ? "" : "disabled"}>${I.prev}</button><span>${at + 1} / ${list.length}</span><button type="button" class="ib" data-d="1" aria-label="다음 사례" ${at < list.length - 1 ? "" : "disabled"}>${I.next}</button></div>`
      : `<div class="con-none"><img src="${icon3d(cat)}" alt="" width="360" height="360"><p>${color ? "이 컬러로 분류된 사례가 아직 없어요." : cat === "lash" ? "컬 디자인에서 사진과 3D로 비교해 보세요." : "사례를 준비하고 있어요."}</p>${cat === "lash" ? `<a class="btn" href="${href("treatments/lash/curl")}">컬 디자인 보기</a>` : ""}</div>`;
    const t = stage.querySelector("[data-tray]"); if (t) sync(t);
  }
  function draw() {
    const ss = getServices(cat), s = ss.find((v) => v.id === svc && !v.held); if (!s) svc = "";
    const ops = getColorFilters(s); if (!ops.length) color = "";
    const base = { category: cat, service: svc, color }, types = getTypes(base); if (!types.some((t) => t.id === type)) type = "";
    const name = getCategory(cat).name, chip = (k, v, n, on, c) => `<button type="button" class="chip" data-${k}="${esc(v)}" aria-pressed="${on}">${esc(n)}${c === undefined ? "" : ` <span>${c}</span>`}</button>`;
    list = getCases({ ...base, type }); at = 0; $("h1").textContent = name;
    root.querySelectorAll("[data-c]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === cat));
    $(".con-svc").innerHTML = `<button type="button" data-s="" aria-pressed="${!svc}">전체</button>` + ss.map((v) => `<button type="button" data-s="${v.id}" aria-pressed="${v.id === svc}" ${v.held ? "disabled" : ""}>${esc(v.name)}${v.held ? " (명칭 확인 중)" : ""}</button>`).join("");
    $(".con-info").innerHTML = s ? `<h2>${esc(s.name)}</h2>${s.text.map((t) => `<p>${esc(t)}</p>`).join("")}${!s.text.length && isPreview() ? '<p class="todo">설명 원고 대기</p>' : ""}` : `<h2>${esc(name)} 전체</h2><p>위에서 시술을 고르면 해당 사례만 남아요.</p>`;
    $(".con-filter").innerHTML = ops.map((o) => `<div role="group" aria-label="${esc(o.title.ko)}">${chip("col", "", `${o.title.ko} 전체`, !color)}${o.values.map((v) => chip("col", v.id, v.title.ko, color === v.id)).join("")}</div>`).join("") + (types.length > 1 ? `<div role="group" aria-label="보기 방식">${types.map((t) => chip("t", t.id, t.name, t.id === type, t.n)).join("")}</div>` : "");
    strip.innerHTML = list.map((c, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}번째 사례">${c.thumb ? `<img src="${c.thumb}" alt="" loading="lazy">` : "<span>영상</span>"}</button>`).join("");
    photo(); replace(href(`consultation/${cat}`, { service: svc, color }));
  }
  const step = (d) => { if (list[at + d]) { at += d; photo(d); } }, off = new AbortController(), on = (el, ev, fn) => el.addEventListener(ev, fn, { signal: off.signal });
  on(root, "click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.c) { cat = d.c; svc = color = type = ""; draw(); } else if ("s" in d) { svc = d.s; type = ""; draw(); }
    else if ("col" in d) { color = d.col; type = ""; draw(); } else if ("t" in d) { type = d.t; draw(); }
    else if (d.i) { const k = +d.i - at; at = +d.i; photo(k); } else if (d.d) step(+d.d); else if (d.tray) toggleTray(d.tray);
    else if ("zoom" in d) { if (!swiped) openLightbox(list, list[at].id, b); }
    else if ("reset" in d) { clearTray(); cat = cats[0].id; svc = color = type = ""; draw(); }
  });
  on(stage, "pointerdown", (e) => { sx = e.clientX; swiped = false; });
  on(stage, "pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) { swiped = true; step(e.clientX < sx ? 1 : -1); } sx = null; });
  on(stage, "pointercancel", () => { sx = null; });
  on(root, "keydown", (e) => { if (!e.target.closest(".con-stage,.con-strip")) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  draw(); return () => off.abort();
}
