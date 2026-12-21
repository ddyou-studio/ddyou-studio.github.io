// 첫 장면: 얼굴 하나가 화면에 머문 채 여섯 부위를 모두 보여 준다.
//  · 영상과 얼굴 사진은 같은 구도라서 한 좌표(.world, 사진 1121×1403) 위에 겹쳐 두고 카메라만 움직인다
//  · 01에서는 영상의 빛이 스크롤을 따라 지나가고, 02부터는 부위로 다가가 빛이 지나간 자리부터 시술 후로 바뀐다
//  · 손으로 밀 때는 한 번에 한 장면씩 넘어가고, 도착하면 시술 전에서 후로 한 번 바뀐다(swipe.js)
//  · 번호, 얼굴의 점, 전·후 막대, 얼굴 위 끌기 모두 스크롤 위치 하나를 바꾼다. 그래서 스크롤로 이어 봐도 어긋나지 않는다
import { CONFIG, FACE, PARTS, ORDER, book, ko } from "./config.js";
import { getCategories, getServices, getCases } from "../../content/repository.js";
import { getChanges, pair } from "../ui/change.js";
import { esc, nameHtml, still } from "../ui/dom.js";
import { T } from "../text.js";
import { href } from "../router.js";
import { finger, swipe } from "./swipe.js";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), IDS = ["", ...ORDER], N = ORDER.length;
const LEN = { intro: 0.8, part: 1, out: 1.35 }, VIDEO = { y: 386, h: 630.7 };           // 길이는 화면 높이의 배수
let told = false;     // 밀기 안내는 처음 한 번만
const has = (id) => getCategories().some((c) => c.id === id), list = (id) => (has(id) ? getServices(id).filter((s) => !s.held) : []);
const text = (s) => (s.text.length ? s.text : [T("시술 안내를 준비하고 있어요.")]).map((t) => `<p>${esc(t)}</p>`).join("");
// 처음 보여 줄 시술: 사진이 있는 것 → 설명이 있는 것 → 첫 번째
const lead = (sv) => sv.find((s) => getCases({ service: s.id }).length) || sv.find((s) => s.text.length) || sv[0];
// 고른 시술의 실제 사례 한 장. 전후 사진이 있으면 얼굴과 함께 바뀐다
const real = (id, s) => {
  const c = getChanges(id).find((x) => x.service === s?.id), one = s && !c && getCases({ service: s.id }).find((x) => x.kind === "photo");
  return c || one ? `<figure>${c ? pair(c) : `<span class="ba"><img src="${one.thumb}" alt="" decoding="async"></span>`}<figcaption>${T("실제 사례")}</figcaption></figure>` : "";
};
const go = (h, t) => `<a class="film-go" href="${h}" data-cur="VIEW">${t}</a>`;
const links = (id, s) => {
  if (id === "lash") return go(href("treatments/lash"), T("속눈썹펌 메뉴 보기")) + go(href("treatments/lash/curl"), T("컬 3D 보기"));
  const n = getCases({ category: id, service: s?.id }).length;      // 개수는 화면에 적지 않는다
  return (n ? go(href(`treatments/${id}/cases`, { service: s?.id }), T("사례 보기")) : "") + go(href(`treatments/${id}`), T("자세히 보기")) + (n ? "" : book("Book a Consultation →", "btn film-book").replace("<a", "<a data-magnet"));
};
function part(id) {
  const p = PARTS[id], sv = list(id), one = lead(sv), warm = p.warm ? "warm" : "";
  return `<div class="copy" data-part="${id}"><p class="eyebrow ${warm}">${p.no} · ${p.label || ko(id)}</p><h2 lang="en">${p.en}</h2><div class="hair ${warm}"><i></i></div>${p.sub ? `<p class="sub" lang="en">${p.sub}</p>` : ""}
    <div class="cp"><div class="cp-tabs" role="group" aria-label="${T("시술 선택")}">${(sv.length > 1 ? sv : []).map((s) => `<button type="button" class="chip" data-s="${s.id}" aria-pressed="${s === one}">${nameHtml(s)}</button>`).join("")}</div><div class="cp-body" aria-live="polite">${text(one)}</div><div class="cp-real">${real(id, one)}</div><div class="cp-go">${links(id, one)}</div></div></div>`;
}
export const stageHtml = () => `<section class="hero dark" id="hero" data-tone="dark" aria-label="${T("DDYOU 시술 소개")}" style="height:calc(100svh * ${1 + LEN.intro + LEN.part * N + LEN.out})"><div class="pin">
  <div class="st-view"><div class="world"><img src="${FACE.before}" width="${FACE.w}" height="${FACE.h}" alt=""><img class="st-after" src="${FACE.src}" width="${FACE.w}" height="${FACE.h}" alt="${T(FACE.alt)}"><i class="st-beam"></i>
    <video src="${CONFIG.film}" poster="${CONFIG.poster}" muted playsinline preload="auto" disablepictureinpicture tabindex="-1" aria-label="${T("햇빛이 얼굴을 왼쪽에서 오른쪽으로 스치는 영상")}"></video></div><div class="scrim"></div></div>
  <div class="st-hit"></div>
  <div class="st-dots">${ORDER.map((id, i) => `<button type="button" data-go="${i + 1}" data-cur="ZOOM"><i></i><b></b><span lang="en">${PARTS[id].tag || PARTS[id].en}</span></button>`).join("")}</div>
  <div class="copy on" id="s1"><p class="eyebrow">01 · BRAND INTRODUCTION</p><h1 tabindex="-1" lang="en">Refined Beauty,<br>Effortlessly Yours.</h1><p class="sub" lang="en">DDYOU Semi-Permanent Atelier — Less decoration. More identity.</p></div>
  ${ORDER.map(part).join("")}
  ${told ? "" : `<p class="st-hint"><i aria-hidden="true"></i>${T("위로 밀어 보세요")}</p>`}
  <div class="st-ctl"><span>${T("전")}</span><input type="range" min="0" max="100" value="0" aria-label="${T("시술 전후 비교")}"><span>${T("후")}</span></div>
  <nav class="rail" aria-label="${T("시술 선택")}">${IDS.map((id, i) => `<button type="button" data-go="${i}" aria-label="0${i + 1} ${id ? ko(id) : T("브랜드 소개")}"><em>0${i + 1}</em><span>${id ? ko(id) : T("소개")}</span></button>`).join("")}</nav></div></section>`;

export function stage(hero, signal) {
  const $ = (s) => hero.querySelector(s), all = (s) => [...hero.querySelectorAll(s)], on = (el, ev, fn, o = {}) => el.addEventListener(ev, fn, { signal, passive: true, ...o });
  const pin = $(".pin"), world = $(".world"), scrim = $(".scrim"), video = $("video"), rail = $(".rail"), nums = [...rail.children], copies = all(".copy"), dots = all(".st-dots button"), range = $("input"), hit = $(".st-hit");
  let k = -1, p = 0, raf = 0, asked = -1, film = 0, auto = 0, timer = 0, drag = null, lit = 1, litAt = 0, cut = false, below = false, hold = 0, holdY = 0;
  // 스크롤 위치 ↔ 장면
  const unit = () => pin.offsetHeight, startOf = (i) => hero.offsetTop + (i ? LEN.intro + (i - 1) * LEN.part : 0) * unit();
  const at = () => {
    const y = (scrollY - hero.offsetTop) / unit(); if (y < LEN.intro) return { i: 0, t: clamp(y / LEN.intro), out: 0 };
    const v = (y - LEN.intro) / LEN.part; return v < N ? { i: 1 + (v | 0), t: v % 1, out: 0 } : { i: N, t: 1, out: clamp(((v - N) * LEN.part) / 0.6) };
  };
  // 카메라: 부위의 중심과 폭을 화면에 맞춘다. 사진 밖은 보이지 않는다
  function place(move) {
    const W = pin.offsetWidth, H = pin.offsetHeight, tall = W < H, id = IDS[k]; if (!W || k < 0) return; let s, x, y; scrim.style.setProperty("--c", `${copies[k].offsetTop}px`);
    if (!id) {
      s = Math.max(W / FACE.w, (H * (tall ? 0.74 : 1)) / VIDEO.h) * 1.01; x = clamp(W / 2 - (tall ? 0.31 : 0.5) * FACE.w * s, W - FACE.w * s, 0); y = tall ? 0.07 * H - VIDEO.y * s : H * 0.6 - (VIDEO.y + VIDEO.h / 2) * s;
    } else {
      const [fx, fy, w] = PARTS[id].cam, room = copies[k].offsetTop - 56;      // 세로 화면은 머리글과 글 사이에 부위를 둔다
      s = Math.max(W / FACE.w, H / FACE.h, Math.min(((tall ? 0.96 : 0.54) * W) / w, tall ? (room * 1.15) / (w * 0.5) : Math.min((W / FACE.w) * 2.1, (H * 0.9) / (w * 0.66))));
      x = clamp((tall ? 0.5 : 0.3) * W - fx * s, W - FACE.w * s, 0); y = clamp((tall ? 56 + room * 0.48 : 0.47 * H) - fy * s, H - FACE.h * s, 0);
    }
    world.style.transition = move ? "" : "none"; world.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`; if (id) return;
    dots.forEach((d, i) => tag(d, PARTS[ORDER[i]].dot, x, y, s, W, H, tall));
  }
  // 얼굴 위의 점과 영문 이름표: 점에서 가는 선을 그어 부위를 가리지 않는 곳에 이름표를 둔다. 화면 밖으로 나가면 반대편으로 넘긴다
  function tag(d, q, x, y, s, W, H, tall) {
    if (!q) return (d.hidden = true);
    const px = x + q[0] * s, py = y + q[1] * s, f = W < 700 ? 0.72 : 1, w = d.lastChild.offsetWidth || 120; let dx = q[2] * f, dy = q[3] * f;
    const R = tall ? W - 12 : Math.min(W - 12, copies[0].offsetLeft - 20), fits = (v) => (v > 0 ? px + v + w <= R : px + v - w >= 12);   // 넓은 화면은 제목 글 앞에서 멈춘다
    if (!fits(dx)) dx = -dx; if (py + dy < 88) dy = Math.max(dy, 88 - py); if (Math.abs(dy) < 22) dy = 22 * (q[3] < 0 ? -1 : 1) * (py + 22 * (q[3] < 0 ? -1 : 1) < 88 ? -1 : 1);
    d.hidden = py < 96 || py > (tall ? copies[0].offsetTop - 24 : H * 0.86) || px < 24 || px > W * (tall ? 0.86 : 0.6) || !fits(dx) || py + dy > (tall ? copies[0].offsetTop - 24 : H - 60);
    d.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
    Object.entries({ dx: `${dx.toFixed(1)}px`, dy: `${dy.toFixed(1)}px`, l: `${Math.hypot(dx, dy).toFixed(1)}px`, a: `${Math.atan2(dy, dx).toFixed(4)}rad`, tx: dx < 0 ? "-100%" : "0%" }).forEach(([k, v]) => d.style.setProperty(`--${k}`, v));
  }
  function seek(v) {
    if (video.readyState < 1 || !video.duration || video.seeking) return;      // 앞선 이동이 끝난 뒤에만 다음 위치를 요청해 밀리지 않게 한다
    const t = Math.min(v * video.duration, video.duration - 0.03); if (Math.abs(t - asked) > 0.004) { asked = t; video.currentTime = t; }
  }
  // 고른 시술이 가려지지 않게 목록을 옮긴다
  const tab = (b) => { const w = b?.parentElement; if (w) w.scrollTo({ left: b.offsetLeft - w.offsetLeft - 24, behavior: still.matches ? "auto" : "smooth" }); };
  function enter(i) {
    if (!i && finger.matches && !still.matches) { lit = film = 0; litAt = performance.now() + 700; }        // 손으로 쓰는 기기는 01의 빛이 스스로 지나간다
    const first = k < 0, id = IDS[i], can = !!id && !!PARTS[id].change; k = i;
    copies.forEach((c, j) => { c.classList.toggle("on", j === k); c.inert = j !== k; }); nums.forEach((d, j) => (j === k ? d.setAttribute("aria-current", "step") : d.removeAttribute("aria-current")));
    pin.classList.toggle("is-intro", !id); pin.classList.toggle("can", can); if (can) hit.dataset.cur = "DRAG"; else delete hit.dataset.cur;
    rail.scrollTo({ left: nums[k].offsetLeft - rail.clientWidth / 2 + nums[k].offsetWidth / 2, behavior: first ? "auto" : "smooth" }); tab(copies[k].querySelector('.cp-tabs [aria-pressed="true"]')); place(!first);
  }
  function paint(a) {
    if (a.i !== k) enter(a.i); const id = IDS[k];
    if (!id) seek(film);
    else {
      const [fx, , w] = PARTS[id].cam, half = Math.max(w * 0.75, 260), pos = fx - half + 2 * half * p;
      world.style.setProperty("--e", PARTS[id].change ? `${pos.toFixed(1)}px` : "1500px"); world.style.setProperty("--b", `${pos.toFixed(1)}px`); world.style.setProperty("--g", Math.sin(Math.PI * clamp(p)).toFixed(3));
      pin.style.setProperty("--p", p.toFixed(4)); if (!range.matches(":active")) range.value = Math.round(p * 100);
      copies[k].querySelector(".hair i").style.transform = `scaleX(${clamp(a.t * 1.15 + 0.12)})`;
    }
    rail.style.setProperty("--rail", clamp((k + (k && k < N ? p * 0.9 : 0)) / N).toFixed(4));
    pin.style.setProperty("--o", a.out.toFixed(4)); pin.classList.toggle("is-out", a.out > 0.12); const tone = a.out > 0.5 ? "light" : "dark"; if (tone !== hero.dataset.tone) { hero.dataset.tone = tone; dispatchEvent(new Event("scroll")); }
  }
  function tick() {
    raf = 0; if (signal.aborted) return; const a = at(); let more = false;
    const ease = (v, to, f) => { if (still.matches || k < 0 || Math.abs(to - v) < 0.0006) return to; more = true; return v + (to - v) * f; };
    p = ease(p, a.i ? clamp((a.t - 0.2) / 0.6) : 0, 0.14); if (!k && lit < 1) { lit = clamp((performance.now() - litAt) / 3200); more = true; }
    film = ease(film, a.i ? 1 : finger.matches ? lit : a.t, CONFIG.lerp); paint(a); if (more) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); }, halt = () => { clearTimeout(timer); cancelAnimationFrame(auto); auto = timer = 0; };
  const jump = (i, v) => scrollTo({ top: Math.ceil(startOf(i) + (i ? (0.2 + 0.6 * v) * LEN.part : 0) * unit()), behavior: "instant" });
  // 빛을 지나가게 한다: 지금 장면의 스크롤 위치를 천천히 옮긴다. 손이나 휠이 닿으면 바로 멈춘다
  function play(from, to, wait = 0) {
    halt(); if (still.matches) return jump(k, to); const me = k; let y = scrollY;   // 다른 곳으로 옮겨 갔으면(스크롤 막대, 메뉴) 되돌리지 않는다
    timer = setTimeout(() => {
      timer = 0; if (Math.abs(scrollY - y) > 4) return;
      const t0 = performance.now(), ms = Math.max(300, 2400 * Math.abs(to - from));
      const run = (now) => { if (Math.abs(scrollY - y) > 4) return halt(); const q = clamp((now - t0) / ms); jump(me, from + (to - from) * q * q * (3 - 2 * q)); y = scrollY; auto = q < 1 ? requestAnimationFrame(run) : 0; }; y = scrollY; auto = requestAnimationFrame(run);
    }, wait);
  }
  function goTo(i) {
    halt(); if (!i) return scrollTo({ top: hero.offsetTop, behavior: "instant" });
    jump(i, 0); p = 0; paint(at()); wake(); if (PARTS[IDS[i]].change) play(0, 1, 1250);
  }
  // 손동작: 한 번 밀면 한 장면
  const tail = () => hero.offsetTop + hero.offsetHeight, leave = () => scrollTo({ top: tail(), behavior: still.matches ? "auto" : "smooth" });
  const land = (i) => { below = false; goTo(i); hold = performance.now() + 600; holdY = scrollY; };
  on(window, "touchstart", () => { cut = !!(auto || timer); hold = 0; halt(); });      // swipe보다 먼저 듣는다: 자동 전환을 멈추고, 멈췄다는 것을 기억한다
  const hand = swipe(pin, {
    signal, live: () => scrollY >= hero.offsetTop - 2 && !at().out, can: (d) => k + d >= 0,
    step(d) { drag = null; told = true; pin.classList.add("told"); if (k + d > N) leave(); else land(k + d); },
    // 살짝 건드려 자동 전환이 멈췄으면 이어서 끝낸다. 옆으로 끌어 둔 자리는 그대로 둔다
    drop(m) { if (cut && !m.done && !m.side && !auto && !timer && PARTS[IDS[k]]?.change) play(p, 1); cut = false; },
    rest() {
      if (auto || timer) return; const y = scrollY - hero.offsetTop, a = at(), left = tail() - scrollY; if (y <= 1 || left <= 1) return;
      if (a.out || left < unit()) return left < unit() * 0.5 ? leave() : left < unit() * 1.3 + 1 && land(N);
      if (!a.i) return land(a.t < 0.5 ? 0 : 1); if (a.t < 0.19 || a.t > 0.81) land(a.i);
    },
  });
  // 아래쪽에서 세게 밀어 올라와도 마지막 장면에서 멈춘다. 남은 관성은 잠깐 붙잡아 둔다
  on(window, "scroll", () => {
    if (!hand.touch || hand.down) { if (scrollY >= tail() - 4) below = true; return; }
    if (scrollY >= tail() - 4) below = true; else if (below && at().out < 0.3) land(N); else if (performance.now() < hold && !auto && Math.abs(scrollY - holdY) > 2) scrollTo({ top: holdY, behavior: "instant" });
  });
  for (const ev of ["wheel", "keydown"]) on(window, ev, () => { hold = 0; halt(); });
  on(hero, "click", (e) => {
    const num = e.target.closest("[data-go]"), s = e.target.closest("[data-s]"); if (num) return goTo(+num.dataset.go); if (!s) return;
    const box = s.closest(".copy"), id = box.dataset.part, sv = list(id).find((x) => x.id === s.dataset.s), q = (c) => box.querySelector(c);
    box.querySelectorAll("[data-s]").forEach((b) => b.setAttribute("aria-pressed", b === s)); tab(s); q(".cp-body").innerHTML = text(sv); q(".cp-real").innerHTML = real(id, sv); q(".cp-go").innerHTML = links(id, sv);
    place(true); if (!still.matches) for (const c of [".cp-body", ".cp-real"]) q(c).animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "cubic-bezier(.2,.8,.2,1)" });
    if (PARTS[id].change) play(0, 1, 250);
  });
  on(range, "input", () => { halt(); jump(k, range.value / 100); });
  // 얼굴 위에서 옆으로 끌면 빛이 손을 따라오고, 짧게 누르면 전후가 뒤집힌다
  on(hit, "pointerdown", (e) => { if (!pin.classList.contains("can") || e.button) return; halt(); drag = { x: e.clientX, y: e.clientY, p, moved: false }; hit.setPointerCapture(e.pointerId); });
  on(hit, "pointermove", (e) => { if (!drag) return; const d = e.clientX - drag.x; if (!drag.moved && (Math.abs(d) < 6 || Math.abs(d) < Math.abs(e.clientY - drag.y))) return; drag.moved = true; jump(k, clamp(drag.p + d / (pin.offsetWidth * 0.42))); });
  on(hit, "pointerup", () => { if (drag && !drag.moved) play(p, p > 0.5 ? 0 : 1); drag = null; }); on(hit, "pointercancel", () => { drag = null; });
  on(window, "scroll", wake); on(video, "seeked", wake); on(video, "loadeddata", () => { asked = -1; wake(); }); const ro = new ResizeObserver(() => { place(false); wake(); }); ro.observe(pin);
  const prime = () => { video.play().then(() => { video.pause(); asked = -1; wake(); }).catch(() => {}); }; if (finger.matches) prime(); on(window, "touchstart", prime, { once: true });      // iPhone은 한 번 재생해야 화면이 그려진다
  wake(); return { goTo, destroy() { halt(); cancelAnimationFrame(raf); ro.disconnect(); video.removeAttribute("src"); video.load(); } };
}
