// 이미지·영상 주소는 모두 여기를 거친다. 단일 HTML 파일에서는 파일 안에 담긴 자료를, 일반 배포에서는 assets 폴더를 쓴다.
const made = new Map(), find = (p) => globalThis.document?.querySelector(`script[data-asset="${p}"]`);
export function asset(path) {
  if (made.has(path)) return made.get(path);
  const one = path.replace(/(assets\/cases\/.+)-(480|1400)\.webp$/, "$1.webp");      // 단일 파일에는 사례 사진이 한 크기로 들어 있다
  if (made.has(one)) return made.get(one);
  const el = find(one); if (!el) return import.meta.env.BASE_URL + path;
  const raw = atob(el.textContent.trim()), b = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
  made.set(one, URL.createObjectURL(new Blob([b], { type: el.dataset.type }))); el.textContent = "";
  return made.get(one);
}
