// 사례 모음: 보기 방식·컬러 필터 + 원본 비율 배치 + 더 보기. 시술 상세와 룩북이 함께 쓴다.
import { getCases, getTypes, getColorFilters, serviceName } from "../../content/repository.js";
import { esc, morph } from "./dom.js";
import { openLightbox } from "./lightbox.js";
import { sync, toggleTray } from "./tray.js";
const PAGE = 12;
export function createGallery(root, { onChange } = {}) {
  let q = {}, svc = null, n = PAGE, list = [], k = 0;
  root.classList.add("gal"); root.innerHTML = '<div class="gal-bar"></div><div class="gal-cols"></div><div class="gal-more"></div>';
  const [bar, cols, more] = root.children, count = () => Math.max(2, Math.min(4, Math.floor(root.clientWidth / 270)));
  function tile(c, i) {
    const s = esc(serviceName(c)), badge = c.kind === "video" ? "영상" : c.layout === "combined" ? "전후" : "";
    const media = c.kind === "video" ? `<video src="${c.full}#t=0.5" muted playsinline loop preload="metadata" style="aspect-ratio:${c.w}/${c.h}"></video>`
      : `<img src="${c.thumb}" srcset="${c.thumb} 480w, ${c.full} ${c.w}w" sizes="(max-width:700px) 50vw, 330px" width="${c.w}" height="${c.h}" loading="lazy" decoding="async" alt="${s} 사례">`;
    return `<article class="tile" style="--i:${i % PAGE}"><button type="button" class="tile-open" data-id="${c.id}" aria-label="${s} 사례 크게 보기">${media}${badge ? `<span>${badge}</span>` : ""}</button><button type="button" class="ib tile-add" data-tray="${c.id}"></button><p>${s}</p></article>`;
  }
  function grid() {
    k = count(); const hs = Array(k).fill(0), col = hs.map(() => []);      // 가장 짧은 열에 넣어 순서와 균형을 함께 유지
    list.slice(0, n).forEach((c, i) => { const j = hs.indexOf(Math.min(...hs)); hs[j] += c.h / c.w + 0.12; col[j].push(tile(c, i)); });
    cols.style.setProperty("--k", k);
    cols.innerHTML = list.length ? col.map((v) => `<div>${v.join("")}</div>`).join("")
      : `<div class="gal-empty"><p>${q.color ? "이 컬러로 분류된 사례가 아직 없어요." : "이 시술의 사례를 준비하고 있어요."}</p>${q.color || q.type ? '<button type="button" class="btn btn-line btn-sm" data-clear>필터 지우기</button>' : ""}</div>`;
    cols.querySelectorAll("[data-tray]").forEach(sync);
    const left = list.length - n; more.innerHTML = left > 0 ? `<button type="button" class="btn btn-line" data-more>사례 ${left}개 더 보기</button>` : "";
  }
  function head() {
    const ts = getTypes(q), chip = (g, id, name, c) => `<button type="button" class="chip" data-g="${g}" data-v="${esc(id)}" aria-pressed="${(q[g] || "") === id}">${esc(name)}${c === undefined ? "" : ` <span>${c}</span>`}</button>`;
    bar.innerHTML = getColorFilters(svc).map((o) => `<div role="group" aria-label="${esc(o.title.ko)}">${chip("color", "", `${o.title.ko} 전체`)}${o.values.map((v) => chip("color", v.id, v.title.ko)).join("")}</div>`).join("")
      + (ts.length > 1 ? `<div role="group" aria-label="보기 방식">${ts.map((t) => chip("type", t.id, t.name, t.n)).join("")}</div>` : "");
  }
  const draw = () => { list = getCases(q); head(); grid(); const on = bar.querySelector('[data-g="type"][aria-pressed="true"]'); if (on) on.parentElement.scrollLeft = on.offsetLeft - 40; };
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.g) {
      morph(() => { q = { ...q, [d.g]: d.v }; if (d.g === "color") q.type = ""; n = PAGE; draw(); [...bar.querySelectorAll("button")].find((x) => x.dataset.g === d.g && x.dataset.v === d.v)?.focus({ preventScroll: true }); onChange?.(q); });
    } else if ("clear" in d) { q = { ...q, color: "", type: "" }; draw(); onChange?.(q); }
    else if ("more" in d) { const from = n; n += PAGE; grid(); cols.querySelector(`[data-id="${list[from].id}"]`)?.focus({ preventScroll: true }); }
    else if (d.tray) toggleTray(d.tray);
    else if (d.id) openLightbox(list, d.id, b);
  });
  const vid = (fn) => (e) => { const v = e.target.closest(".tile-open")?.querySelector("video"); if (v) v[fn]()?.catch?.(() => {}); };
  cols.addEventListener("pointerover", vid("play")); cols.addEventListener("pointerout", vid("pause"));
  const ro = new ResizeObserver(() => { if (k && list.length && count() !== k) grid(); }); ro.observe(root);
  return {
    set(next, service = null) { q = { type: "", color: "", ...next }; svc = service; if (q.color && !getColorFilters(svc).length) q.color = ""; n = PAGE; draw(); },
    destroy: () => ro.disconnect(),
  };
}
