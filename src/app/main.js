import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource/noto-serif-kr/latin-500.css";
import "../styles/tokens.css";
import "../styles/lookbook.css";
import { loadContent, isPreview, getCategory } from "../content/repository.js";
import { parse, href } from "./router.js";
import { home } from "./views/home.js";
import { treatment } from "./views/treatment.js";
import { lookbook } from "./views/lookbook.js";
import { consult } from "./views/consult.js";
import { mountLightbox, closeLightbox } from "./ui/lightbox.js";
import { mountTray, closeTray } from "./ui/tray.js";
import { still } from "./ui/dom.js";

const $ = (id) => document.getElementById(id), site = $("site"), page = $("page"), lashRoot = $("lash-root");
const VIEWS = { home, treatments: treatment, lookbook, consultation: consult };
let leave = null, lash = null, seq = 0, first = true, key = location.hash;
const spots = new Map();                          // 뒤로 가기 때 보던 위치로 복귀
history.scrollRestoration = "manual";

async function render() {
  const me = ++seq, r = parse(), isLash = r.name === "treatments" && r.id === "lash";
  closeLightbox(); closeTray(); leave?.(); leave = null;
  site.dataset.view = r.name;
  if (isLash) {
    // 기존 속눈썹 앱: 처음 들어올 때만 내려받아 시작하고, 나가면 3D를 멈춘다
    site.hidden = true; page.innerHTML = ""; lashRoot.hidden = false; document.body.classList.add("is-lash"); document.title = "DDYOU 속눈썹펌"; scrollTo(0, 0);
    lash ||= (await import("../lash/main.js")).lash;
    if (me !== seq) return;
    lash.enter(r.sub === "curl" ? "curl" : ""); first = false; key = location.hash; return;
  }
  lash?.leave(); lashRoot.hidden = true; site.hidden = false; document.body.classList.remove("is-lash");
  page.innerHTML = "";
  const out = VIEWS[r.name]?.(page, r);
  if (out) leave = out; else page.innerHTML = `<section class="wrap lost"><h1 tabindex="-1">찾는 화면이 없어요</h1><a class="btn" href="${href("")}">홈으로 가기</a></section>`;
  const h = page.querySelector("h1");
  document.title = r.name === "home" ? "DDYOU" : `DDYOU ${getCategory(r.id)?.name || h?.textContent || ""}`;
  document.querySelectorAll(".top nav a").forEach((a) => (a.dataset.n === r.name ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  key = location.hash; scrollTo(0, spots.get(key) || 0); spots.delete(key);
  if (!first) h?.focus({ preventScroll: true });
  first = false;
}
const toIndex = () => page.querySelector(".idx")?.scrollIntoView({ behavior: still.matches ? "auto" : "smooth" });
document.addEventListener("click", (e) => {
  if (e.target.closest("a[href^='#/']")) spots.set(location.hash, scrollY);
  if (!e.target.closest("[data-scroll]")) return;
  e.preventDefault();
  if (parse().name === "home") toIndex(); else { location.hash = "/"; setTimeout(toIndex, 120); }
});
async function start() {
  await loadContent(); $("pv").hidden = !isPreview();
  if (import.meta.env.DEV && isPreview()) $("pv").insertAdjacentHTML("beforeend", ' <a href="/__review/">검수하기</a>');
  mountTray(); mountLightbox(); window.addEventListener("hashchange", render); render();
}
start();
if (import.meta.env.PROD && "serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((e) => console.warn("SW 등록 실패", e)));
}
