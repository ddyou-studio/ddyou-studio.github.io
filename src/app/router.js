// 주소 규칙은 여기 한 곳에서만 읽고 쓴다.
//  #/   #/treatments/:category?service&type&color   #/lookbook?category&service   #/consultation/:category   #/treatments/lash[/curl]
export function parse(hash = location.hash) {
  const [p, q = ""] = hash.replace(/^#\/?/, "").split("?"), s = p.split("/").filter(Boolean);
  return { name: s[0] || "home", id: s[1] || "", sub: s[2] || "", q: Object.fromEntries(new URLSearchParams(q)) };
}
export function href(path, q = {}) {
  const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
  return `#/${path}${s ? "?" + s : ""}`;
}
export const go = (h) => { location.hash = h.slice(1); };
export const replace = (h) => history.replaceState(null, "", h);   // 필터 변경은 뒤로 가기에 쌓지 않는다
