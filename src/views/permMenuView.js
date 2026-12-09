// 01. LASH PERM MENU — 4종 펌 메뉴 에디토리얼 인덱스. 내용은 data/permMenus.js에서만 생성.
import { gsap } from "gsap";
import { permMenus, locPerm } from "../data/permMenus.js";
import { getLang, t } from "../i18n.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function createPermMenuView({ root, list, reducedMotion }) {
  function render() {
    lit = null; list.classList.remove("has-lit");
    const lang = getLang();
    list.setAttribute("aria-label", t("permList"));
    list.innerHTML = permMenus.map((m) => {
      const L = locPerm(m, lang);
      const num = String(m.order).padStart(2, "0");
      // 영어: 영문 라벨이 곧 메뉴명. 그 외: 현지어 메뉴명(제목) + 영문 라벨(작은 캡션)
      const title = L.name
        ? L.nameLines.map((l) => `<span class="perm-name-line">${esc(l)}</span>`).join("")
        : `<span class="perm-name-line">${esc(m.nameEn)}</span>`;
      return `
        <li class="perm-row" data-id="${m.id}">
          <span class="perm-rule" aria-hidden="true"></span>
          <span class="perm-num" aria-hidden="true">${num}</span>
          <div class="perm-head">
            <h2 class="perm-name${L.name ? "" : " is-en"}" aria-label="${num}. ${esc(L.name || m.nameEn)}">${title}</h2>
            ${L.name ? `<p class="perm-en" lang="en">${esc(m.nameEn)}</p>` : ""}
          </div>
          <div class="perm-desc">${L.description.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
        </li>`;
    }).join("");
  }

  // 최초 진입: 로고·제목 → 구분선이 차례로 그어지고 각 행이 정착 (총 약 600ms, 조작을 막지 않음)
  function reveal() {
    if (reducedMotion) return;
    const rows = [...list.children];
    const tl = gsap.timeline();
    tl.fromTo(root.querySelectorAll(".brand .logo, .perm-titles"), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out", stagger: 0.04 }, 0);
    tl.fromTo(rows.map((r) => r.querySelector(".perm-rule")), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.inOut", stagger: 0.05 }, 0.06);
    tl.fromTo(rows.flatMap((r) => [...r.children].filter((c) => !c.classList.contains("perm-rule"))),
      { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out", stagger: 0.045, clearProps: "transform" }, 0.12);
    // 애니메이션 프레임이 멈춘 환경(백그라운드 탭 등)에서도 내용은 반드시 보이게
    setTimeout(() => { if (tl.progress() < 1) tl.progress(1); }, 1200);
    return tl;
  }

  // ---- 섹션 하이라이트 ----
  // 마우스: 올린 행에 그라데이션(커서를 따라 빛이 이동). 터치(iPad): 행을 탭하면 강조, 다시 탭하거나 바깥을 탭하면 해제.
  let lit = null;
  function light(row) {
    if (row === lit) return;
    lit?.classList.remove("is-lit");
    lit = row;
    row?.classList.add("is-lit");
    list.classList.toggle("has-lit", !!row);
  }
  function track(row, e) {
    const r = row.getBoundingClientRect();
    row.style.setProperty("--mx", `${Math.round(e.clientX - r.left)}px`);
    row.style.setProperty("--my", `${Math.round(e.clientY - r.top)}px`);
  }
  list.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const row = e.target.closest(".perm-row");
    if (row) { track(row, e); light(row); }
  });
  list.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") light(null); });
  list.addEventListener("click", (e) => {
    if (e.pointerType === "mouse" || window.getSelection()?.toString()) return;   // 마우스는 hover로 처리, 글자 선택 중이면 무시
    const row = e.target.closest(".perm-row");
    if (!row) return;
    track(row, e);
    light(row === lit ? null : row);
  });
  root.addEventListener("click", (e) => { if (lit && e.pointerType !== "mouse" && !e.target.closest(".perm-row")) light(null); });

  return { render, reveal, clearHighlight: () => light(null) };
}
