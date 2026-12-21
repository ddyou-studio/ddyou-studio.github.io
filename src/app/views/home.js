// 메인: 시술을 모두 담은 첫 장면 → 실제 사례 → 컬 디자인 → Q&A → 상담
import { getCategories, getCases, caseTitle, serviceName } from "../../content/repository.js";
import { curls, loc } from "../../data/curls.js";
import { getLang } from "../../i18n.js";
import { T } from "../text.js";
import { stageHtml, stage } from "../film/stage.js";
import { NOTE, book } from "../film/config.js";
import { stagger } from "../ui/feel.js";
import { esc, nameHtml, still } from "../ui/dom.js";
import { qnaHtml, mountQna } from "../ui/qna.js";
import { openLightbox } from "../ui/lightbox.js";
import { href, replace } from "../router.js";
const wide = matchMedia("(hover: hover) and (min-width: 901px) and (min-height: 561px)"), title = (t) => t.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
export function home(root, r) {
  const off = new AbortController(), on = (el, ev, fn, o) => el.addEventListener(ev, fn, { signal: off.signal, ...o }), $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)];
  const cats = new Map(getCategories().map((c) => [c.id, c])), total = getCases().length, link = (id) => href(`treatments/${id}`);
  // 실제 사례 줄: 부위가 고르게 섞인 대표 14장. 전체는 룩북에서 본다
  const pick = [...cats.keys()].flatMap((id) => { const v = getCases({ category: id }).filter((c) => c.kind === "photo").slice(0, 5); return v.map((c, i) => [(i + 0.5) / v.length, c]); }).sort((a, b) => a[0] - b[0]).map((v) => v[1]).slice(0, 14);
  root.innerHTML = `${stageHtml()}
  <section class="reel" id="cases" data-tone="light"><div class="reel-pin"><header><h2 lang="en">Real Results</h2><p>${T("실제 시술 사례 {n}개.", { n: total })} ${NOTE.real}</p></header>
    <div class="reel-win"><div class="reel-track">${pick.map((c) => `<button type="button" data-id="${c.id}" data-cur="VIEW" style="--r:${(c.w / c.h).toFixed(3)}" aria-label="${T("{s} 사례 크게 보기", { s: esc(serviceName(c)) })}"><img src="${c.thumb}" srcset="${c.thumb} 480w, ${c.full} ${c.w}w" sizes="(max-width:900px) 72vw, 440px" width="${c.w}" height="${c.h}" alt="" loading="lazy" decoding="async"><span>${nameHtml(caseTitle(c))}</span></button>`).join("")}<a class="reel-all" href="${href("lookbook")}" data-cur="VIEW"><b lang="en">Lookbook</b><span>${T("전체 사례 {n}개 보기", { n: total })}</span></a></div></div>
    <div class="reel-bar"><i></i></div></div></section>
  <section class="curl" data-tone="light" data-solid><header><h2 lang="en">The Art of Curl</h2><p>${T("세 가지 컬을 3D와 사진으로 비교해 보세요.")}</p></header><div class="curl-row" data-stagger>${curls.map((c) => `<a href="${href("treatments/lash/curl")}" data-cur="VIEW"><img src="${c.square.side}" alt="${loc(c, getLang()).imageAlt || c.imageAlt}" loading="lazy" decoding="async"><b lang="en">${title(c.nameEn)}</b><span>${loc(c, getLang()).name}</span></a>`).join("")}</div><p class="curl-go"><a class="btn btn-line" href="${link("lash")}">${T("속눈썹펌 메뉴 보기")}</a></p></section>
  ${qnaHtml()}
  <section class="end" data-tone="light"><div class="end-light"></div><div data-stagger><h2 lang="en">Less decoration.<br>More identity.</h2><i></i><p>${book("Book a Consultation →").replace("<a", "<a data-magnet")}<a class="btn btn-line" href="${href("lookbook")}" data-cur="VIEW">${T("룩북 보기")}</a></p></div></section>`;

  const hero = stage($("#hero"), off.signal);

  // 사례 줄: 마우스 환경은 세로 스크롤이 가로로 이어지고, 터치 환경은 손가락으로 바로 넘긴다
  const reel = $(".reel"), win = $(".reel-win"), track = $(".reel-track"), tiles = [...track.children], bar = $(".reel-bar i"), end = $(".end"), beam = $(".end-light"); let x = -1, raf = 0, dist = 0;
  const pinned = () => wide.matches && !still.matches;
  const size = () => { dist = Math.max(0, track.scrollWidth - innerWidth); reel.classList.toggle("is-pinned", pinned()); reel.toggleAttribute("data-solid", !pinned()); reel.style.height = pinned() ? `${innerHeight + dist}px` : ""; if (!pinned()) track.style.transform = ""; x = -1; wake(); };
  function tick() {
    raf = 0; if (off.signal.aborted) return; const b = reel.getBoundingClientRect(); let go = false;
    if (b.bottom > -200 && b.top < innerHeight + 200) {
      let p; if (pinned()) { const to = Math.max(0, Math.min(1, -b.top / Math.max(1, dist))); x = x < 0 || Math.abs(to - x) < 0.0003 ? to : x + (to - x) * 0.12; go = x !== to; p = x; track.style.transform = `translate3d(${(-x * dist).toFixed(1)}px,0,0)`; } else p = win.scrollLeft / Math.max(1, win.scrollWidth - win.clientWidth);
      bar.style.transform = `scaleX(${Math.max(0.02, p).toFixed(4)})`;
      // 가운데를 지나는 사진이 가장 밝다
      const mid = innerWidth / 2, edge = p < 0.02 || p > 0.98; for (const t of tiles) { const q = t.getBoundingClientRect(), d = Math.abs(q.left + q.width / 2 - mid) / innerWidth; t.style.setProperty("--l", (still.matches ? 1 : Math.max(edge ? 0.62 : 0.4, 1.25 - d * 1.5)).toFixed(3)); }
    }
    const e = end.getBoundingClientRect(); if (e.top < innerHeight && e.bottom > 0) beam.style.setProperty("--p", (1 - e.bottom / (innerHeight + e.height)).toFixed(4));
    if (go) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  on(window, "scroll", wake, { passive: true }); on(win, "scroll", () => { if (pinned()) win.scrollLeft = 0; wake(); }, { passive: true }); on(window, "resize", size); size();
  on(track, "focusin", (e) => { if (!pinned() || !e.target.matches(":focus-visible")) return; const t = e.target, to = Math.max(0, Math.min(dist, t.offsetLeft + t.offsetWidth / 2 - innerWidth / 2)); win.scrollLeft = 0; scrollTo({ top: reel.offsetTop + to }); });
  on(track, "click", (e) => { const b = e.target.closest("[data-id]"); if (b) openLightbox(pick, b.dataset.id, b); });
  const stop = stagger(root), quiet = mountQna(root);
  if (r.q.stage) { replace(href("")); setTimeout(() => hero.goTo(Math.max(0, r.q.stage - 1)), 60); }
  return () => { off.abort(); stop(); quiet(); hero.destroy(); };
}
