// 화면이 쓰는 데이터 모양. 미리보기(전체)와 공개본(승인만)이 같은 함수를 쓴다. 파일명·해시·검수 메모는 내보내지 않는다.
export function compose(cat, rows, meta, { publicOnly }) {
  const services = cat.services.filter((s) => !publicOnly || (s.status === "approved" && s.visibility === "public" && s.nameConfirmed))
    .map((s) => ({ id: s.id, categoryId: s.categoryId, sortOrder: s.sortOrder, title: s.title, description: s.description, contentRef: s.contentRef, optionGroupIds: s.optionGroupIds, ...(s.brandName ? { brandName: s.brandName, scope: s.scope, keywords: s.keywords } : {}), ...(publicOnly ? {} : { held: !s.nameConfirmed }) }));
  const ids = new Set(services.map((s) => s.id)), categories = cat.categories.filter((c) => services.some((s) => s.categoryId === c.id)).map(({ id, sortOrder, title, heroTitle, heroCopy, subCopy }) => ({ id, sortOrder, title, ...(heroTitle ? { heroTitle, heroCopy, subCopy } : {}) }));
  const cases = rows.filter((r) => r.status !== "hidden" && categories.some((c) => c.id === r.category) && (!r.service || ids.has(r.service)) && (!publicOnly || (r.status === "approved" && r.consent === "public" && r.retouch !== "edited")))
    .map((r) => ({ id: r.caseId, categoryId: r.category, serviceId: r.service || null, color: r.color || null, tags: r.tags ? r.tags.split(";").map((t) => t.trim()) : [], layout: r.layout, featured: !!r.featured && r.featured !== "last", last: r.featured === "last", kind: meta[r.caseId].kind, w: meta[r.caseId].w, h: meta[r.caseId].h }));
  return { categories, services, options: cat.options.map(({ id, title, values }) => ({ id, title, values: values.map((v) => ({ id: v.id, title: v.title, description: v.description || null })) })), cases };
}
