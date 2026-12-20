// 화면은 이 파일로만 콘텐츠를 읽는다(저장 방식이 CMS/API로 바뀌어도 화면은 그대로).
import pub from "../data/catalog.public.json";
import { permMenus } from "../data/permMenus.js";

let db = pub, preview = false, media = `${import.meta.env.BASE_URL}assets/cases/`;

export async function loadContent() {
  if (import.meta.env.DEV) {
    // 개발 서버 + 이 PC에서만: 저장소 밖 검수 자료를 읽는다. 배포본에는 이 분기가 없다.
    const r = await fetch("/__review/preview.json").catch(() => null);
    if (r?.ok) { db = await r.json(); preview = true; media = "/__review/media/"; }
  }
}

const by = (a, b) => a.sortOrder - b.sortOrder;
export const isPreview = () => preview;
export const getCategories = () => [...db.categories].sort(by).map((c) => ({ ...c, name: c.title.ko }));
export const getCategory = (id) => getCategories().find((c) => c.id === id);
export function getServices(categoryId) {
  return db.services.filter((s) => s.categoryId === categoryId).sort(by).map((s) => {
    const ref = s.contentRef?.module === "permMenus" && permMenus.find((m) => m.id === s.contentRef.id);
    return { ...s, name: ref ? ref.nameKo : s.title.ko, text: ref ? ref.description : s.description?.ko ? s.description.ko.split(/\n+/) : [] };
  });
}
export const getOptions = (s) => db.options.filter((o) => s?.optionGroupIds.includes(o.id));
// 컬러로 분류된 사진이 하나도 없으면 공개본에서는 눌러도 빈 필터를 만들지 않는다
export const getColorFilters = (s) => (preview || db.cases.some((c) => c.serviceId === s?.id && c.color) ? getOptions(s) : []);

const url = (c, w) => `${media}${c.id}-${w}.webp`;
const shape = (c) => ({ ...c, thumb: c.kind === "video" ? "" : url(c, 480), full: c.kind === "video" ? `${media}${c.id}.mp4` : url(c, 1400) });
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
  const all = getCases({ ...q, type: "" }), tags = [...new Set(all.flatMap((c) => c.tags))];
  return [["", "전체"], ["combined", "전후 한 장"], ["single", "시술 컷"], ...tags.map((t) => [t, t]), ["video", "영상"]]
    .map(([id, name]) => ({ id, name, n: all.filter((c) => matchType(c, id)).length }))
    .filter((t, i) => i === 0 || (t.n && t.n < all.length));
}
export const getCaseById = (id) => { const c = db.cases.find((x) => x.id === id); return c && shape(c); };
export const serviceName = (c) => (c.serviceId ? getServices(c.categoryId).find((s) => s.id === c.serviceId)?.name : c.tags[0]) || getCategory(c.categoryId)?.name;
