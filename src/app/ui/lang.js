// 언어 선택: 로고 옆의 독립된 단추. 메뉴, 예약과 떨어져 있고 사이트 전체와 속눈썹 앱에 함께 적용된다. 누르면 네 언어가 펼쳐진다.
import { LANGS, getLang, setLang, onLangChange } from "../../i18n.js";
import { T } from "../text.js";
const globe = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5.2 5 11.8 0 17M12 3.5c-5 5.2-5 11.8 0 17"/></svg>';
const now = () => { const l = LANGS.find((x) => x.id === getLang()); return `<b>${l.name}</b><i>${l.label}</i>`; };
const picks = () => LANGS.map((l) => `<button type="button" data-lang="${l.id}" lang="${l.html}" aria-pressed="${l.id === getLang()}">${l.name}</button>`).join("");
export const langHtml = () => `<div class="lang-sw"><button type="button" class="lang-now" data-ta="언어 선택" aria-label="${T("언어 선택")}" aria-expanded="false">${globe}<span>${now()}</span></button><div role="group" data-ta="언어 선택" aria-label="${T("언어 선택")}">${picks()}</div></div>`;
export const langRow = () => `<div class="lang-row" role="group" data-ta="언어 선택" aria-label="${T("언어 선택")}">${globe}${picks()}</div>`;
export function mountLang() {
  document.querySelectorAll("[data-lang-here]").forEach((e) => { e.outerHTML = langHtml(); });
  const shut = (but) => document.querySelectorAll(".lang-sw.open").forEach((w) => { if (w === but) return; w.classList.remove("open"); w.querySelector(".lang-now").setAttribute("aria-expanded", "false"); });
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".lang-now"), pick = e.target.closest("[data-lang]"), box = btn?.parentElement; shut(box);
    if (btn) btn.setAttribute("aria-expanded", String(box.classList.toggle("open")));
    if (pick) setLang(pick.dataset.lang);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
  onLangChange((id) => { document.querySelectorAll(".lang-now span").forEach((w) => { w.innerHTML = now(); }); document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === id))); });
}
