import { defineConfig } from "vite";
import fs from "node:fs";
import path from "node:path";

// 앱 파일과 기본 자산은 미리 캐시하고, 사례 사진과 한글 서체 조각은 본 것만 캐시하는 서비스워커를 생성한다.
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
      const lazy = (f) => /assets\/(cases|film)\/|icons3d\/.+-turn|Pretendard/.test(f);      // 수량이 많아 첫 방문에 모두 받지 않는다
      const version = Date.now().toString(36);
      const src = `// 자동 생성 — vite.config.js
const CACHE = "ddyou-curl-${version}";
const FILES = ${JSON.stringify([...new Set(files)].filter((f) => !lazy(f)), null, 0)};
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || e.request.headers.has("range")) return;   // 영상은 구간 요청이라 그대로 통과시킨다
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
  e.respondWith(caches.match(key).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.status === 200 && url.pathname.startsWith(base)) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
    return res;
  })));
});
`;
      this.emitFile({ type: "asset", fileName: "sw.js", source: src });
    },
  };
}

// 내부 미리보기: 개발 서버에서, 이 PC(루프백)로 접속했을 때만 저장소 밖 검수 폴더를 읽어 준다.
// apply: "serve"라서 빌드에는 포함되지 않고, 파일이 저장소로 복사되지도 않는다.
function reviewPreview() {
  return {
    name: "ddyou-review-preview", apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__review/", async (req, res) => {
        const local = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress) && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host || "");
        const deny = (c) => { res.statusCode = c; res.end(); };
        if (!local) return deny(403);
        const { REVIEW, readCsv, catalog } = await import("./scripts/content/lib.mjs"), { compose } = await import("./scripts/content/compose.mjs");
        const name = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "");
        res.setHeader("Cache-Control", "no-store");
        if (name === "") { res.setHeader("Content-Type", "text/html; charset=utf-8"); return res.end(fs.readFileSync("scripts/content/review.html")); }
        if (name === "review.json" || name.startsWith("save/")) {
          const { load, saveCases, saveService } = await import("./scripts/content/save.mjs"); res.setHeader("Content-Type", "application/json");
          try {
            if (name === "review.json") return res.end(JSON.stringify(load()));
            // 다른 사이트가 이 주소로 저장 요청을 보내지 못하게 한다
            if (req.method !== "POST" || req.headers["content-type"] !== "application/json" || req.headers.origin !== `http://${req.headers.host}`) return deny(403);
            let body = ""; for await (const c of req) { body += c; if (body.length > 2e5) return deny(413); }
            const run = { "save/cases": saveCases, "save/service": saveService }[name]; if (!run) return deny(404);
            return res.end(JSON.stringify(run(JSON.parse(body))));
          } catch (e) { res.statusCode = 422; return res.end(JSON.stringify({ error: e.message })); }
        }
        if (name === "preview.json") {
          try {
            const data = compose(catalog(), readCsv(path.join(REVIEW, "cases.csv")), JSON.parse(fs.readFileSync(path.join(REVIEW, "media.json"), "utf8")), { publicOnly: false });
            res.setHeader("Content-Type", "application/json"); return res.end(JSON.stringify(data));
          } catch (e) { server.config.logger.warn("검수 자료를 읽지 못해 공개 데이터로 표시: " + e.message); return deny(404); }
        }
        const m = /^media\/(c[0-9a-f]{10}(?:-(?:480|1400)\.webp|\.mp4))$/.exec(name), file = m && path.join(REVIEW, "media", m[1]);
        if (!file || !fs.existsSync(file)) return deny(404);
        const size = fs.statSync(file).size, range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
        res.setHeader("Content-Type", file.endsWith("mp4") ? "video/mp4" : "image/webp"); res.setHeader("Accept-Ranges", "bytes");
        if (!range) { res.setHeader("Content-Length", size); return fs.createReadStream(file).pipe(res); }
        const a = +range[1], b = Math.min(range[2] ? +range[2] : size - 1, size - 1); if (a > b) return deny(416);
        res.statusCode = 206; res.setHeader("Content-Range", `bytes ${a}-${b}/${size}`); res.setHeader("Content-Length", b - a + 1); fs.createReadStream(file, { start: a, end: b }).pipe(res);
      });
    },
  };
}

export default defineConfig({
  base: "./",   // 상대 경로 빌드: 어떤 하위 경로(예: GitHub Pages /저장소명/)에 올려도 동작
  plugins: [precacheSW(), reviewPreview()],
  build: { target: "safari15", assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  server: { host: true, port: 5180 },
  preview: { host: true, port: 4180 },
});
