// 01. LASH PERM MENU — 4종 펌 메뉴 에디토리얼 인덱스. 내용은 data/permMenus.js에서만 생성.
import { gsap } from "gsap";
import { permMenus, locPerm } from "../data/permMenus.js";
import { getLang, t } from "../i18n.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function createPermMenuView({ root, list, reducedMotion }) {
  function render() {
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
          <span class="perm-num" aria-hidden="true">${num}</span>
          <div class="perm-head">
            <h2 class="perm-name${L.name ? "" : " is-en"}" aria-label="${num}. ${esc(L.name || m.nameEn)}">${title}</h2>
            ${L.name ? `<p class="perm-en" lang="en">${esc(m.nameEn)}</p>` : ""}
          </div>
          <div class="perm-desc">${L.description.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
        </li>`;
    }).join("");
  }

  // 최초 진입: 로고·제목 → 메뉴 행 짧은 stagger → 하단 이동 영역 (총 약 550ms, 조작을 막지 않음)
  function reveal() {
    if (reducedMotion) return;
    const tl = gsap.timeline();
    tl.fromTo(root.querySelectorAll(".brand .logo, .perm-titles"), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out", stagger: 0.04 }, 0);
    tl.fromTo(list.children, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", stagger: 0.045 }, 0.08);
    tl.fromTo(root.querySelectorAll(".perm-cta"), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, 0.3);
    // 애니메이션 프레임이 멈춘 환경(백그라운드 탭 등)에서도 내용은 반드시 보이게
    setTimeout(() => { if (tl.progress() < 1) tl.progress(1); }, 1200);
    return tl;
  }

  return { render, reveal };
}
