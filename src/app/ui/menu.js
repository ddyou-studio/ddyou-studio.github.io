// 전체 메뉴: 아이보리 위 Bodoni 목록. 번호는 첫 화면과 같다(01 소개 → 02~07 시술 → 08 룩북).
// 영문 제목은 디자인 고정이라 번역하지 않고, 오른쪽 작은 이름만 언어를 따른다. 마우스를 올리면 그 부위의 실제 사례 한 장이 오른쪽에 뜬다.
import { getCategories, getCases } from "../../content/repository.js";
import { PARTS, ORDER, book } from "../film/config.js";
import { href, parse } from "../router.js";
import { trap } from "./dialog.js";
import { langRow } from "./lang.js";
export function mountMenu() {
  const btn = document.getElementById("menu-open"), box = Object.assign(document.createElement("div"), { className: "menu", hidden: true }), has = new Set(getCategories().map((c) => c.id));
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.dataset.ta = "전체 메뉴"; box.translate = false; document.body.append(box);
  const photos = (id) => getCases(id ? { category: id } : {}).filter((c) => c.kind === "photo");
  const rows = [
    { key: "home", h: href("", { stage: 1 }), no: "01", en: "Home", ko: "처음 화면" },
    ...ORDER.filter((id) => has.has(id)).map((id) => ({ key: id, h: href(`treatments/${id}`), no: PARTS[id].no, en: PARTS[id].en, ko: PARTS[id].ko, pic: photos(id)[0] })),
    { key: "lookbook", h: href("lookbook"), no: "08", en: "Lookbook", ko: "전체 사례", pics: ORDER.map((id) => photos(id)[0]).filter(Boolean).slice(0, 4) },
  ];
  const img = (c) => `<img src="${c.thumb}" alt="" loading="lazy" decoding="async">`;
  const row = (r, i) => `<li style="--i:${i}"><a href="${r.h}" data-k="${r.key}" data-cur="VIEW"><small>${r.no}</small><span lang="en">${r.en}</span><i data-t="${r.ko}"></i></a></li>`;
  const peek = (r) => (r.pic ? `<figure data-k="${r.key}">${img(r.pic)}</figure>` : r.pics?.length ? `<figure data-k="${r.key}" class="many">${r.pics.map(img).join("")}</figure>` : "");
  box.innerHTML = `<header><span class="mark">DDYOU</span><button type="button" data-close lang="en" data-ta="메뉴 닫기">Close</button></header>
    <nav class="menu-list" data-ta="전체 메뉴"><ol>${rows.map(row).join("")}</ol><div class="menu-peek" aria-hidden="true">${rows.map(peek).join("")}<p data-t="실제 사례"></p></div></nav>
    <footer>${langRow()}<div class="menu-links"><a href="${href("consultation")}" data-t="매장 상담 모드"></a>${book("Reserve", "")}</div></footer>`;
  const peekBox = box.querySelector(".menu-peek"), see = (k) => { let on = false; peekBox.querySelectorAll("figure").forEach((f) => { const m = f.dataset.k === k; f.classList.toggle("on", m); on ||= m; }); peekBox.classList.toggle("on", on); };
  // 지금 보고 있는 화면을 표시한다
  const mark = () => { const r = parse(), k = r.name === "treatments" ? r.id : r.name === "lookbook" ? "lookbook" : r.name === "home" ? "home" : ""; box.querySelectorAll("li a").forEach((a) => (a.dataset.k === k ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"))); };
  const dlg = trap(box, () => { box.hidden = true; btn.setAttribute("aria-expanded", "false"); see(""); });
  btn.addEventListener("click", () => { mark(); box.hidden = false; btn.setAttribute("aria-expanded", "true"); dlg.open(); });
  box.addEventListener("click", (e) => { if (e.target.closest("[data-close], a")) dlg.close(); });
  box.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") see(e.target.closest("li a")?.dataset.k || ""); });
  box.addEventListener("focusin", (e) => see(e.target.closest("li a")?.dataset.k || ""));
  return () => dlg.close();
}
