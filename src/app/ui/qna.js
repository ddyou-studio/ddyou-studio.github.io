// 설명과 Q&A 판: 흐린 얼굴 위에 반투명한 판을 얹는다. 주제를 고르면 뒤의 얼굴도 그 부위로 옮겨 간다.
import { qna as list } from "../../data/qna.js";
import { curls, loc } from "../../data/curls.js";
import { getLang } from "../../i18n.js";
import { T } from "../text.js";
import { getCategories, getServices } from "../../content/repository.js";
import { ko, ORDER, FACE } from "../film/config.js";
import { camera } from "../film/camera.js";
import { esc } from "./dom.js";
const own = (id) => list.filter((x) => x.category === id && x.a.length).map((x) => ({ q: T(x.q), a: x.a.map((t) => T(t)) }));
// 받침에 맞춰 은/는
const is = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? "은" : "는"; };
const all = (id) => [...(id ? getServices(id).filter((s) => !s.held && s.text.length).map((s) => ({ q: T("{s}{is} 어떤 시술인가요?", { s: s.brand ? `${s.name}(${s.brand.en})` : s.name, is: is(s.name) }), a: s.text })) : []), ...(id === "lash" ? [{ q: T("컬은 어떤 종류가 있나요?"), a: [curls.map((c) => loc(c, getLang()).name || c.nameEn).join(", ")] }] : []), ...own(id)];
const items = (v) => v.map((x) => `<div><dt><em lang="en" aria-hidden="true">Q.</em>${esc(x.q)}</dt><dd>${x.a.map((t) => `<p>${esc(t)}</p>`).join("")}</dd></div>`).join("");
export const blur = (el, id) => camera(el, id, null, FACE.blur);

// id를 주면 그 시술의 설명·질문에 공통 질문을 더한 한 판, 없으면 주제를 고르는 전체 Q&A. level은 제목 단계
export function qnaHtml(id, level = 2) {
  const body = id ? [...all(id), ...own("")] : all(""); if (!body.length) return "";
  const tabs = id ? [] : ["", ...ORDER.filter((x) => getCategories().some((c) => c.id === x))].filter((x) => all(x).length);
  return `<section class="qna" data-tone="light" data-solid><div class="soft"></div><header><p>${T("자주 묻는 질문")}</p><h${level} tabindex="-1" lang="en">Q&amp;A</h${level}></header>${tabs.length > 1 ? `<div class="qna-tabs" role="group" aria-label="${T("질문 주제")}">${tabs.map((x) => `<button type="button" class="pill" data-q="${x}" aria-pressed="${!x}">${x ? ko(x) : T("공통")}</button>`).join("")}</div>` : ""}<dl class="glass">${items(body)}</dl></section>`;
}
export function mountQna(root, id) {
  const el = root.querySelector(".qna"); if (!el) return () => {};
  const cam = blur(el.querySelector(".soft"), id || "brow"), tabs = [...el.querySelectorAll("[data-q]")];
  tabs.forEach((b) => b.addEventListener("click", () => { cam.to(b.dataset.q || "brow"); tabs.forEach((x) => x.setAttribute("aria-pressed", x === b)); el.querySelector("dl").innerHTML = items(all(b.dataset.q)); }));
  return () => cam.destroy();
}
