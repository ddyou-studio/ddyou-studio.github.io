import { defineConfig } from "vite";
import fs from "node:fs";
import path from "node:path";

// 빌드 결과물 전체 + public 자산을 미리 캐시하는 간단한 서비스워커를 생성한다.
// 경로는 모두 sw.js 위치 기준 상대경로 → 루트(LAN 미리보기)와 GitHub Pages 하위 경로 모두에서 동작.
function precacheSW() {
  return {
    name: "ddyou-precache-sw",
    apply: "build",
    generateBundle(_, bundle) {
      const pub = path.resolve("public");
      const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(pub, path.join(d, e.name)).split(path.sep).join("/")]);
      const files = ["./", ...Object.keys(bundle).filter((f) => !f.endsWith(".map")).map((f) => "./" + f),
        ...walk(pub).filter((f) => f !== "sw.js" && !f.endsWith(".gitkeep")).map((f) => "./" + f)];
      const version = Date.now().toString(36);
      const src = `// 자동 생성 — vite.config.js
const CACHE = "ddyou-curl-${version}";
const FILES = ${JSON.stringify([...new Set(files)], null, 0)};
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const base = new URL("./", self.location).pathname;
  const key = url.pathname === base + "index.html" ? base : url.pathname;
  // 페이지(HTML)는 네트워크 우선 → 배포 직후에도 최신 화면. 오프라인이면 캐시로 동작.
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((res) => { if (res.ok && url.pathname.startsWith(base) && (url.pathname === base || url.pathname === base + "index.html")) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(base, copy)); } return res; }).catch(() => caches.match(base)));
    return;
  }
  // 해시가 붙은 빌드 파일·이미지는 캐시 우선
  e.respondWith(caches.match(key).then((hit) => hit || fetch(e.request)));
});
`;
      this.emitFile({ type: "asset", fileName: "sw.js", source: src });
    },
  };
}

export default defineConfig({
  base: "./",   // 상대 경로 빌드: 어떤 하위 경로(예: GitHub Pages /저장소명/)에 올려도 동작
  plugins: [precacheSW()],
  build: { target: "safari15", assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  server: { host: true, port: 5180 },
  preview: { host: true, port: 4180 },
});
