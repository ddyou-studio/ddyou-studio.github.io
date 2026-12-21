// 전후 장면의 공통 조각: 겹친 사진 두 장과 전·후 표시줄. 진행은 --p(0~1) 하나로 움직인다.
import { changes } from "../../data/changes.js";
import { asset } from "../../asset.js";
import { fullName, getServices } from "../../content/repository.js";
import { T } from "../text.js";
import { esc } from "./dom.js";
export const getChanges = (category) => changes.filter((c) => c.category === category).map((c) => ({ ...c, name: c.tag ? T(c.tag) : fullName(getServices(category).find((s) => s.id === c.service)), before: asset(`assets/change/${c.id}-a.webp`), after: asset(`assets/change/${c.id}-b.webp`) }));
export const pair = (c, lazy) => `<span class="ba"><img src="${c.before}" alt="${esc(c.name)} ${T("시술 전")}" decoding="async" ${lazy ? 'loading="lazy"' : ""}><img src="${c.after}" alt="${esc(c.name)} ${T("시술 후")}" decoding="async" ${lazy ? 'loading="lazy"' : ""}></span>`;
export const bar = (tag = "span") => `<div class="ab"><${tag} ${tag === "button" ? 'type="button"' : ""} data-ab="0">${T("전")}</${tag}><i></i><${tag} ${tag === "button" ? 'type="button"' : ""} data-ab="1">${T("후")}</${tag}></div>`;
// 장면 안의 위치(0~1) → 전후 진행. 앞뒤로 잠깐 머문다
export const blend = (t) => { const v = Math.max(0, Math.min(1, (t - 0.14) / 0.62)); return v * v * (3 - 2 * v); };
