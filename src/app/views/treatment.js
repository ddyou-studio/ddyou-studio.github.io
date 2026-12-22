// 시술 화면: 속눈썹펌과 같은 방식으로 단계마다 한 페이지. 아래 이동줄로 오간다.
//  01 메뉴  #/treatments/:id        시술 이름과 설명만
//  디자인  #/treatments/brow/design  눈썹에만 있다. 종류 3가지를 3D로 비교(views/brow.js)
//  02 전후  #/treatments/:id/after   스크롤하면 시술 전에서 후로 이어진다(모델 연출 → 실제 사례)
//  03 사례  #/treatments/:id/cases   시술별 실제 사례
//  아이라인의 메뉴는 THE ART OF LINE 화면이다. 사진이 없는 부위(두피, 포인트 도트)는 메뉴와 Q&A만 있다
//  04 Q&A  #/treatments/:id/qna
import { getCategory, getCategories, getServices, getCases, getOptions } from "../../content/repository.js";
import { getLang } from "../../i18n.js";
import { T } from "../text.js";
import { camera } from "../film/camera.js";
import { finger, swipe } from "../film/swipe.js";
import { FACE, PARTS, ORDER, NOTE, book, en, ko } from "../film/config.js";
import { qnaHtml, mountQna } from "../ui/qna.js";
import { getChanges, pair, bar, blend } from "../ui/change.js";
import { browDesign } from "./brow.js";
import { createGallery } from "../ui/gallery.js";
import { stagger } from "../ui/feel.js";
import { esc, morph, nameHtml, still } from "../ui/dom.js";
import { href, replace } from "../router.js";

// 넷째 값: 보여 줄 내용이 있을 때만 그 단계가 생긴다
const STEPS = [["", "Menu", "메뉴", menu], ["design", "Brow Design", "디자인", browDesign, (id) => id === "brow"], ["after", "Before &amp; After", "전후", after, (id) => getChanges(id).length], ["cases", "Real Results", "사례", cases, (id) => getCases({ category: id }).length], ["qna", "Q&amp;A", "Q&A", qna]];
export function treatment(root, r) {
  const cat = getCategory(r.id); if (!cat || !PARTS[cat.id]) return null;
  const steps = STEPS.filter((s) => !s[4] || s[4](cat.id)), at = steps.findIndex((s) => s[0] === r.sub); if (at < 0) return null;
  const to = (sub, service) => href(`treatments/${cat.id}${sub ? "/" + sub : ""}`, { service }), page = document.createElement("div");
  root.innerHTML = `<nav class="steps" data-n="${steps.length}" aria-label="${T("안내 페이지")}"><div>${steps.map(([sub, name, short], i) => `<a href="${to(sub, sub ? r.q.service : "")}" ${i === at ? 'aria-current="page"' : ""}><em>0${i + 1}</em><span class="long" lang="en">${name}</span><span class="short">${T(short)}</span></a>`).join("")}</div></nav>`;
  page.className = "step"; root.prepend(page);
  return (cat.hero && !r.sub ? line : steps[at][3])(page, cat, r, to) || (() => {});
}

// 01 메뉴: 속눈썹펌 메뉴와 같은 줄 구성. 줄을 누르면 그 시술의 전후로 간다
// 메뉴 줄의 대표 사진. 지정한 시술은 전후 장면 대신 이 사진을 보여 준다(사례 ID, 사진 안 위치)
const REP = { "brow-combo": ["cef7c2aa86b", "50% 34%"] };
function menu(root, cat, r, to) {
  const sv = getServices(cat.id), ch = getChanges(cat.id);
  const row = (s, i) => {
    const c = ch.find((x) => x.service === s.id), list = getCases({ service: s.id }), o = getOptions(s)[0], first = list.find((x) => x.kind === "photo"), label = getLang() === "en" ? "" : EN[s.id], open = !s.held && list.length;
    const text = [...s.text, o ? T("선택 컬러: {v}", { v: o.values.map((v) => v.name).join(", ") }) : "", !s.text.length ? T("시술 안내를 준비하고 있어요.") : ""].filter(Boolean);
    const rep = REP[s.id] && list.find((x) => x.id === REP[s.id][0]);
    const pic = rep ? `<span class="ba"><img src="${rep.thumb}" alt="" decoding="async" style="object-position:${REP[s.id][1]}"></span>` : c ? pair(c) : first ? `<span class="ba"><img src="${first.thumb}" alt="" decoding="async"></span>` : "";
    const body = `<em>${String(i + 1).padStart(2, "0")}</em><span class="m-head"><b>${esc(s.name)}</b>${label ? `<small lang="en">${label}</small>` : ""}</span><span class="m-desc">${text.map((t) => `<span>${esc(t)}</span>`).join("")}${s.held || !list.length ? `<i>${T(s.held ? "명칭 확인 중" : "사례 준비 중")}</i>` : ""}</span>${open ? `<span class="m-pic">${pic}<u>${T(c ? "전후 보기" : "사례 보기")}</u></span>` : ""}`;
    return `<li>${!open ? `<p>${body}</p>` : `<a href="${to(c ? "after" : "cases", s.id)}" data-cur="VIEW">${body}</a>`}</li>`;
  };
  root.innerHTML = `<section class="m" data-tone="light"><header><h1 tabindex="-1" lang="en">${en(cat)}</h1><p>${T("{s} 시술 메뉴", { s: ko(cat.id) })}</p></header><ol data-n="${sv.length}" aria-label="${T("시술 선택")}">${sv.map(row).join("")}</ol></section>`;
  // 마우스를 올린 자리에서 빛이 번진다(속눈썹펌 메뉴와 같은 반응)
  const move = (e) => { const a = e.target.closest?.("li > a"); if (!a || e.pointerType !== "mouse") return; const b = a.getBoundingClientRect(); a.style.setProperty("--mx", `${Math.round(e.clientX - b.left)}px`); a.style.setProperty("--my", `${Math.round(e.clientY - b.top)}px`); };
  root.addEventListener("pointermove", move);
}
export const EN = { "lip-tone-up": "Tone-Up", "lip-overline": "Over-Lip", "brow-natural": "Natural Brows", "brow-shadow": "Shadow Brows", "brow-combo": "Combo Brows", "scalp-smp": "Scalp Pigmentation", "scalp-hairline": "Hairline", "point-dot": "Point Dot" };

// 01 메뉴(아이라인): THE ART OF LINE. 속눈썹펌 메뉴와 같은 구성(번호, 이름, 설명)이고 스타일도 perm-menu.css를 그대로 쓴다.
// 이름의 링크가 줄 전체를 덮어, 줄 어디를 눌러도 그 시술 화면으로 간다
function line(root, cat, r, to) {
  const row = (s, i) => `<li class="perm-row"><span class="perm-rule" aria-hidden="true"></span><span class="perm-num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
    <div class="perm-head"><h2 class="perm-name"><a href="${to("cases", s.id)}" data-cur="VIEW"><span>${esc(s.name)}</span></a></h2><p class="perm-en" lang="en">${s.brand.en}</p></div><div class="perm-desc">${s.text.map((t) => `<p>${esc(t)}</p>`).join("")}</div></li>`;
  root.innerHTML = `<section class="art" data-tone="light"><div class="perm-titles"><h1 class="perm-title" tabindex="-1" lang="en">${cat.hero.title}</h1><p class="perm-sub">${cat.hero.copy}</p></div><ol class="perm-list" aria-label="${T("시술 선택")}">${getServices(cat.id).map(row).join("")}</ol></section>`;
  const list = root.querySelector(".perm-list"), light = (li) => { list.classList.toggle("has-lit", !!li); for (const x of list.children) x.classList.toggle("is-lit", x === li); };
  list.addEventListener("pointermove", (e) => { const li = e.pointerType === "mouse" && e.target.closest(".perm-row"); if (!li) return; const b = li.getBoundingClientRect(); li.style.setProperty("--mx", `${Math.round(e.clientX - b.left)}px`); li.style.setProperty("--my", `${Math.round(e.clientY - b.top)}px`); light(li); });
  list.addEventListener("pointerleave", () => light(null));
  list.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) light(e.target.closest(".perm-row")); }); list.addEventListener("focusout", () => light(null));
}

// 02 전후: 화면이 고정된 채 스크롤이 전후를 움직인다. 첫 장면은 모델 연출, 다음부터는 실제 사례.
// 손으로 밀 때는 한 번에 한 장면. 도착하면 전에서 후로 한 번 바뀌고, 사진을 옆으로 끌면 직접 비교한다
function after(root, cat, r, to) {
  const p = PARTS[cat.id], real = getChanges(cat.id), N = real.length + 1, sv = getServices(cat.id), off = new AbortController(), $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], on = (el, ev, fn) => el.addEventListener(ev, fn, { signal: off.signal, passive: true });
  const text = (c) => { const s = sv.find((x) => x.id === c.service); return `<div class="ch-tx"><p class="pill">${T("실제 사례")}</p><h2>${s?.brand ? nameHtml(s) : esc(c.name)}</h2>${s?.text.length ? `<p class="sub">${s.text.slice(0, 2).map((t) => `<span>${esc(t)}</span>`).join("")}</p>` : ""}<a class="film-go" href="${href(`treatments/${cat.id}/cases`, { service: c.service, type: c.tag })}" data-cur="VIEW">${T("사례 보기")}</a><p class="note">${NOTE.real}</p></div>`; };
  root.innerHTML = `<section class="ch dark" data-tone="dark" style="--n:${N}"><div class="ch-pin">
    <div class="ch-pics"><div class="ch-model"></div>${real.map((c) => `<figure>${pair(c)}</figure>`).join("")}</div>
    <div class="ch-side"><div class="ch-copy"><div class="ch-tx"><h1 tabindex="-1" lang="en">${p.en}</h1>${p.sub ? `<p class="sub" lang="en">${p.sub}</p>` : ""}</div>${real.map(text).join("")}</div>
      <div class="ch-ctl">${bar("button")}<div class="ch-list" role="group" aria-label="${T("장면 선택")}">${[ko(cat.id), ...real.map((c) => c.name)].map((n, i) => `<button type="button" class="chip" data-k="${i}">${esc(n)}</button>`).join("")}</div></div></div></div></section>`;
  const sec = $(".ch"), cam = camera($(".ch-model"), cat.id, null, FACE.src, FACE.before), pics = [...$(".ch-pics").children], txs = all(".ch-tx"), chips = all("[data-k]"); let x = -1, raf = 0, k = -1;
  const span = () => Math.max(1, sec.offsetHeight - innerHeight), go = (i, t) => scrollTo({ top: sec.offsetTop + ((i + t) / N) * span(), behavior: still.matches ? "auto" : "smooth" });
  function tick() {
    raf = 0; if (off.signal.aborted) return; const aim = Math.max(0, Math.min(1, -sec.getBoundingClientRect().top / span())); x = x < 0 || still.matches || Math.abs(aim - x) < 0.0003 ? aim : x + (aim - x) * 0.13;
    const v = Math.min(x * N, N - 0.0001), i = Math.floor(v), t = v - i, m = blend(t); sec.style.setProperty("--p", m.toFixed(4));
    if (!i) { cam.frame(Math.min(1, 0.25 + t * 1.6)); cam.mix(m); } else pics[i].style.setProperty("--p", m.toFixed(4));
    if (i !== k) { k = i; for (const set of [pics, txs]) set.forEach((e, j) => { e.classList.toggle("on", j === i); e.inert = j !== i; }); chips.forEach((c, j) => c.setAttribute("aria-pressed", j === i)); const c = chips[i], row = c.parentElement; row.scrollTo({ left: c.offsetLeft - row.clientWidth / 2 + c.offsetWidth / 2, behavior: "smooth" }); }
    if (x !== aim) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const A = 0.14, B = 0.76, put = (i, t) => scrollTo({ top: Math.ceil(sec.offsetTop + ((i + t) / N) * span()), behavior: "instant" }), part = () => { const v = ((scrollY - sec.offsetTop) / span()) * N - Math.max(0, k); return Math.max(A, Math.min(B, v)); };
  let run = 0, timer = 0, cut = false, from = null; const halt = () => { clearTimeout(timer); cancelAnimationFrame(run); run = timer = 0; };
  function play(a, wait) {
    halt(); const me = k; if (still.matches) return put(me, B + 0.04);
    timer = setTimeout(() => { timer = 0; const t0 = performance.now(), ms = 2200 * (B - a) / (B - A) + 200, f = (now) => { if (off.signal.aborted) return; const q = Math.min(1, Math.max(0, (now - t0) / ms)); put(me, a + (B + 0.04 - a) * q); run = q < 1 ? requestAnimationFrame(f) : 0; }; run = requestAnimationFrame(f); }, wait);
  }
  const land = (i) => { put(i, 0.04); x = -1; tick(); play(0.04, 900); };
  on(window, "touchstart", () => { cut = !!(run || timer); from = null; halt(); }); for (const ev of ["wheel", "keydown"]) on(window, ev, halt);
  swipe($(".ch-pin"), {
    signal: off.signal, live: () => true, can: () => true, step: (d) => { if (k + d >= 0 && k + d < N) land(k + d); else if (cut) play(part(), 0); },
    slide(dx, el) { if (!el.closest(".ch-pics")) return; from ??= part(); put(k, Math.max(A, Math.min(B, from + (dx / (innerWidth * 0.5)) * (B - A)))); },
    drop(m) { if (cut && !m.done && !m.side && !run && !timer) play(part(), 0); cut = false; },
    rest() { if (run || timer || k < 0) return; const v = ((scrollY - sec.offsetTop) / span()) * N, t = v - Math.floor(v); if (v < N && (t < 0.03 || t > 0.9)) land(Math.min(N - 1, Math.round(v))); },
  });
  on(window, "scroll", wake); on(window, "resize", wake);
  on(root, "click", (e) => { const b = e.target.closest("button"); if (!b) return; halt(); if (b.dataset.k) go(+b.dataset.k, 0.02); else if (b.dataset.ab) go(k, +b.dataset.ab ? 0.86 : 0.02); });
  const want = real.findIndex((c) => c.service === r.q.service); if (r.q.service && want >= 0 && !r.back) setTimeout(() => { scrollTo({ top: sec.offsetTop + ((want + 1.02) / N) * span(), behavior: "instant" }); x = -1; wake(); }, 0);
  if (finger.matches && !r.q.service) setTimeout(() => { if (!off.signal.aborted && k === 0 && part() <= A + 0.02 && !run && !timer) play(0.04, 500); }, 600);   // 처음 들어왔을 때도 한 번 바뀐다
  wake(); return () => { off.abort(); halt(); cancelAnimationFrame(raf); cam.destroy(); };
}

// 03 사례: 시술을 고르면 그 사례만 남는다. 아이라인은 이름, 설명, 컬러 안내가 함께 바뀐다
function cases(root, cat, r, to) {
  const sv = getServices(cat.id).filter((s) => s.brand || getCases({ service: s.id }).length); let sel = sv.find((s) => s.id === r.q.service) || null;
  root.innerHTML = `<section class="m m-cases" data-tone="light" data-solid>${cat.hero ? `<a class="art-back" href="${to("")}">${T("{s} 전체 보기", { s: ko(cat.id) })}</a>` : ""}<header><h1 tabindex="-1" lang="en"></h1><div aria-live="polite" class="cases-now"></div></header><div class="chips" role="group" aria-label="${T("시술 선택")}"></div><div id="gal"></div><p class="note">${NOTE.real}</p><div class="art-more"></div></section>`;
  const $ = (s) => root.querySelector(s), chips = $(".chips"), keep = (q = {}) => replace(href(`treatments/${cat.id}/cases`, { service: sel?.id, type: q.type, color: q.color })), gal = createGallery($("#gal"), { onChange: keep });
  function draw(q = {}) {
    const b = sel?.brand, rest = b ? sv.filter((s) => s !== sel) : [];
    const h = $("h1"); h.textContent = b ? sel.name : "Real Results"; if (b) h.removeAttribute("lang"); else h.lang = "en";
    $(".cases-now").innerHTML = b ? `<p class="art-real"><strong lang="en">${b.en}</strong>${b.ko ? `<small>${esc(b.ko)}</small>` : ""}${sel.scope ? `<small>${esc(sel.scope)}</small>` : ""}</p><p class="art-tx">${sel.text.map(esc).join(" ")}</p>` : `<p>${esc(sel ? sel.name : T("{s} 전체", { s: ko(cat.id) }))}</p>`;
    chips.hidden = sv.length < 2; chips.innerHTML = [null, ...sv].map((s) => `<button type="button" class="chip" data-s="${s?.id || ""}" aria-pressed="${s?.id === sel?.id}">${s ? nameHtml(s) : T("전체")}</button>`).join("");
    gal.set({ category: cat.id, service: sel?.id, type: q.type, color: q.color }, sel);
    $(".art-more").innerHTML = rest.length ? `<h2>${T("다른 {s} 디자인", { s: ko(cat.id) })}</h2>${rest.map((s) => `<button type="button" data-s="${s.id}" data-top data-cur="VIEW"><b>${esc(s.name)}</b><span lang="en">${s.brand.en}</span></button>`).join("")}` : "";
  }
  // 고른 컬러는 새 시술에서도 고를 수 있으면 이어지고, 아니면 풀린다
  const click = (e) => { const b = e.target.closest("[data-s]"); if (!b) return; const up = "top" in b.dataset; sel = sv.find((s) => s.id === b.dataset.s) || null; morph(() => { draw({ color: gal.query().color }); if (up) { scrollTo(0, 0); $("h1").focus({ preventScroll: true }); } else [...chips.children].find((x) => x.dataset.s === (sel?.id || ""))?.focus({ preventScroll: true }); keep(gal.query()); }); };
  root.addEventListener("click", click); draw(r.q); return () => gal.destroy();
}

// 04 Q&A: 이 시술의 설명과 질문. 끝에서 다음 시술로 이어진다
function qna(root, cat) {
  const ids = ORDER.filter((id) => getCategories().some((c) => c.id === id)), next = getCategory(ids[(ids.indexOf(cat.id) + 1) % ids.length]);
  root.innerHTML = `${qnaHtml(cat.id, 1)}<div class="q-end" data-tone="light" data-solid>${book("Reserve")}<a class="next" href="${href(`treatments/${next.id}`)}" data-cur="VIEW"><span>${T("다음 시술")}</span><b lang="en">${en(next)}</b></a></div>`;
  const quiet = mountQna(root, cat.id), stop = stagger(root); return () => { quiet(); stop(); };
}
