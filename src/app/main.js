import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "../styles/fonts.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "../styles/tokens.css";
import "../styles/perm-menu.css";
import "../styles/site.css";
import { loadContent, isPreview, getCategory } from "../content/repository.js";
import { parse, href } from "./router.js";
import { home } from "./views/home.js";
import { treatment } from "./views/treatment.js";
import { lookbook } from "./views/lookbook.js";
import { consult } from "./views/consult.js";
import { mountLightbox, closeLightbox } from "./ui/lightbox.js";
import { mountTray, closeTray, emit as redrawTray } from "./ui/tray.js";
import { mountMenu } from "./ui/menu.js";
import { mountLang } from "./ui/lang.js";
import { T, applyText } from "./text.js";
import { LANGS, getLang, onLangChange } from "../i18n.js";
import { pointer, sweep } from "./ui/feel.js";
import { CONFIG } from "./film/config.js";
import { morph } from "./ui/dom.js";

const $ = (id) => document.getElementById(id), site = $("site"), page = $("page"), lashRoot = $("lash-root");
const VIEWS = { home, treatments: treatment, lookbook, consultation: consult };
let closeMenu = () => {}, leave = null, lash = null, seq = 0, first = true, back = true, here = "";
const spots = new Map();                          // 뒤로 가기 때 보던 위치로 복귀. 링크로 들어가면 처음부터 본다
history.scrollRestoration = "manual";

async function render() {
  const me = ++seq, r = parse(), was = here, isLash = r.name === "treatments" && r.id === "lash";
  closeLightbox(); closeTray(); closeMenu();
  if (isLash) {
    leave?.(); leave = null; site.dataset.view = r.name; here = "lash";
    // 기존 속눈썹 앱: 처음 들어올 때만 내려받아 시작하고, 나가면 3D를 멈춘다
    top.dataset.tone = "light"; barColor(false); top.classList.remove("is-solid"); page.innerHTML = ""; lashRoot.hidden = false; document.body.classList.add("is-lash"); document.title = `DDYOU ${T("속눈썹펌")}`; scrollTo(0, 0);
    lash ||= (await import("../lash/main.js")).lash;
    if (me !== seq) return;
    lash.enter(r.sub === "curl" ? "curl" : ""); first = false; back = true; return;
  }
  // 화면 전환: 빛이 한 번 지나가는 동안 다음 화면으로 바뀐다. 목록의 얼굴은 시술 화면의 얼굴로 이어진다
  here = `${r.name}/${r.id}`; const swap = () => { if (me === seq) draw(r); };
  if (first || !lashRoot.hidden) swap(); else { if (was !== here) sweep(); morph(swap); }      // 같은 시술 안의 단계 이동은 조용히
}
function draw(r, keep) {
  const shut = r.name === "consultation" && !CONFIG.consult;                       // 주소를 직접 넣어도 열리지 않는다
  leave?.(); leave = null; site.dataset.view = shut ? "lost" : r.name;
  lash?.leave(); lashRoot.hidden = true; document.body.classList.remove("is-lash");
  page.innerHTML = ""; r.back = back || keep !== undefined;
  const out = shut ? null : VIEWS[r.name]?.(page, r);
  if (out) leave = out; else page.innerHTML = `<section class="wrap lost"><h1 tabindex="-1">${T(shut ? "매장 상담 모드는 개발 중이에요" : "찾는 화면이 없어요")}</h1><a class="btn" href="${href("")}">${T("홈으로 가기")}</a></section>`;
  const h = page.querySelector("h1");
  document.title = r.name === "home" ? "DDYOU" : `DDYOU ${getCategory(r.id)?.name || h?.textContent || ""}`;
  scrollTo(0, keep ?? (back ? spots.get(location.hash) || 0 : 0)); back = true;
  if (!first && keep === undefined) h?.focus({ preventScroll: true });
  first = false; tone();
}
// 머리글은 아래에 깔린 화면의 밝기를 따라 글자색을 바꾼다
const top = document.querySelector(".top"), bar = document.querySelector('meta[name="theme-color"]'); let toneRaf = 0;
const barColor = (dark) => { bar.content = !dark ? "#DAE8F0" : page.querySelector(".hero") ? "#28385A" : "#212E49"; };      // 기기 상태 표시줄도 화면 맨 위와 같은 색으로 이어진다
function tone() {
  toneRaf = 0; let now = null; for (const s of page.querySelectorAll("[data-tone]")) if (s.getBoundingClientRect().top <= 34) now = s;
  top.dataset.tone = now?.dataset.tone || page.querySelector("[data-tone]")?.dataset.tone || "light"; barColor(top.dataset.tone === "dark"); top.classList.toggle("is-solid", !!now && (("solid" in now.dataset && (scrollY > 8 || (now.dataset.tone === "light" && now.dataset.solid !== "scroll"))) || now.getBoundingClientRect().bottom < 150));
}
for (const n of ["scroll", "resize"]) addEventListener(n, () => { toneRaf ||= requestAnimationFrame(tone); }, { passive: true });
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href^='#/']"); if (a) { spots.set(location.hash, scrollY); back = a.hash === location.hash; }
});
async function start() {
  await loadContent(); $("pv").hidden = !isPreview();
  if (import.meta.env.DEV && isPreview()) $("pv").insertAdjacentHTML("beforeend", ' <a href="/__review/">검수하기</a>');
  document.querySelectorAll("[data-book]").forEach((a) => { if (CONFIG.bookUrl) a.href = CONFIG.bookUrl; else a.remove(); });
  pointer(); mountTray(); mountLightbox(); closeMenu = mountMenu(); mountLang();
  if (!CONFIG.consult) document.querySelectorAll('a[href="#/consultation"]').forEach((a) => { const s = Object.assign(document.createElement("span"), { className: "soon" }); s.dataset.t = "매장 상담 모드 (개발 중)"; a.replaceWith(s); });
  applyText(); document.documentElement.lang = LANGS.find((l) => l.id === getLang()).html;
  // 언어를 바꾸면 보던 자리 그대로 다시 그린다
  onLangChange(() => { applyText(); redrawTray(); if (lashRoot.hidden) draw(parse(), scrollY); else document.title = `DDYOU ${T("속눈썹펌")}`; });
  window.addEventListener("hashchange", render); render();
}
start();
if (import.meta.env.PROD && !import.meta.env.VITE_SINGLE && "serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((e) => console.warn("SW 등록 실패", e)));
}
