// 화면은 이 파일로만 콘텐츠를 읽는다(저장 방식이 CMS/API로 바뀌어도 화면은 그대로).
import pub from "../data/catalog.public.json";
import { permMenus, locPerm } from "../data/permMenus.js";
import { about } from "../data/services.js";
import { getLang } from "../i18n.js";
import { T } from "../app/text.js";
import { asset } from "../asset.js";

let db = pub, preview = false, media = (f) => asset(`assets/cases/${f}`);

export async function loadContent() {
  if (import.meta.env.DEV) {
    // 개발 서버 + 이 PC에서만: 저장소 밖 검수 자료를 읽는다. 배포본에는 이 분기가 없다.
    const r = await fetch("/__review/preview.json").catch(() => null);
    if (r?.ok) { db = await r.json(); preview = true; media = (f) => `/__review/media/${f}`; }
  }
}

const by = (a, b) => a.sortOrder - b.sortOrder;
export const isPreview = () => preview;
export const getCategories = () => [...db.categories].sort(by).map((c) => ({ ...c, name: T(c.title.ko), hero: c.heroTitle && { title: c.heroTitle, en: c.heroCopy.en, copy: T(c.heroCopy.ko), sub: T(c.subCopy.ko) } }));
export const getCategory = (id) => getCategories().find((c) => c.id === id);
export function getServices(categoryId) {
  return db.services.filter((s) => s.categoryId === categoryId).sort(by).map((s) => {
    const ref = s.contentRef?.module === "permMenus" && permMenus.find((m) => m.id === s.contentRef.id);
    if (ref) { const L = locPerm(ref, getLang()); return { ...s, name: L.name || ref.nameEn, text: L.description }; }
    return { ...s, name: T(s.title.ko), brand: s.brandName && { en: s.brandName.en, ko: getLang() === "ko" ? s.brandName.ko : "" }, scope: s.scope ? T(s.scope.ko) : "", keys: (s.keywords?.ko || []).map((k) => T(k)), text: [...(s.description?.ko ? s.description.ko.split(/\n+/) : []), ...(about[s.id] || [])].map((x) => T(x)) };
  });
}
export const getOptions = (s) => db.options.filter((o) => s?.optionGroupIds.includes(o.id)).map((o) => ({ ...o, name: T(o.title.ko), values: o.values.map((v) => ({ ...v, name: T(v.title.ko), en: v.id.toUpperCase(), text: v.description?.ko ? T(v.description.ko) : "" })) }));
// 컬러를 고를 수 있는 시술에만 컬러 선택이 나온다. 그 컬러의 사진이 없으면 다른 컬러로 대신하지 않고 없다고 알린다
export const getColorFilters = (s) => getOptions(s);

// 영상도 대표 화면(poster)이 있어 목록에서는 사진처럼 보인다. 주소는 쓸 때 만든다(단일 파일에서 한꺼번에 풀지 않도록)
const url = (c, w) => media(`${c.id}-${w}.webp`);
const shape = (c) => ({ ...c, get thumb() { return url(c, 480); }, get poster() { return url(c, 1400); }, get full() { return c.kind === "video" ? media(`${c.id}.mp4`) : url(c, 1400); } });
const matchType = (c, t) => !t || (t === "combined" ? c.layout === "combined" : t === "video" ? c.kind === "video" : t === "single" ? c.layout !== "combined" && c.kind === "photo" : c.tags.includes(t));

// 조건에 정확히 맞는 사례만 돌려준다. 없으면 빈 배열(다른 시술·색상으로 대신하지 않음).
export function getCases({ category, service, color, type } = {}) {
  const hit = db.cases.filter((c) => (!category || c.categoryId === category) && (!service || c.serviceId === service) && (!color || c.color === color) && matchType(c, type));
  // 대표 사례 다음에 전후 사진과 시술 컷을 번갈아 배치해 첫 화면부터 다양하게 보이게 한다
  const out = hit.filter((c) => c.featured), rest = hit.filter((c) => !c.featured && !c.last);
  const a = rest.filter((c) => c.layout === "combined"), b = rest.filter((c) => c.layout !== "combined");
  const step = a.length ? Math.max(1, Math.round(b.length / a.length)) : 1;
  while (a.length) out.push(a.shift(), ...b.splice(0, step));
  return [...out, ...b, ...hit.filter((c) => c.last)].map(shape);
}
// 실제로 사진이 있는 보기 방식만 만든다
export function getTypes(q) {
  const all = getCases({ ...q, type: "" }), tags = [...new Set(all.flatMap((c) => c.tags))].filter((t) => t !== "labelled");   // labelled: 사진에 전후 글자가 있다는 내부 표시라 보기 방식에서 뺀다
  return [["", "전체"], ["combined", "전후 한 장"], ["single", "시술 컷"], ...tags.map((t) => [t, t]), ["video", "영상"]]
    .map(([id, name]) => ({ id, name: T(name), n: all.filter((c) => matchType(c, id)).length }))
    .filter((t, i) => i === 0 || (t.n && t.n < all.length));
}
export const getCaseById = (id) => { const c = db.cases.find((x) => x.id === id); return c && shape(c); };
// 시술명이 제목, 디디유 명칭(영문)은 옆 이름. 이름 중간에서 줄이 갈라지지 않게 붙인다
export const fullName = (s) => s && (s.brand ? `${getLang() === "ko" ? s.name.replaceAll(" ", "\u00a0") : s.name} ${s.brand.en.replaceAll(" ", "\u00a0")}` : s.name);
// 사진 아래에 보이는 이름(nameHtml에 넘긴다). 읽어 주는 이름은 serviceName
export const caseTitle = (c) => { const s = c.serviceId && getServices(c.categoryId).find((x) => x.id === c.serviceId); return s?.brand ? s : { name: serviceName(c) }; };
export const serviceName = (c) => (c.serviceId ? fullName(getServices(c.categoryId).find((s) => s.id === c.serviceId)) : c.tags[0] && T(c.tags[0])) || getCategory(c.categoryId)?.name;
