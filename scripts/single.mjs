// 사이트 전체를 HTML 파일 하나로 묶는다(사진, 영상, 서체, 3D 포함). 인터넷과 서버 없이 열린다.
// 실행: npm run single   → ../../DDYOU-웹/DDYOU-웹.html   서체 줄이기에 python + fonttools 필요
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { execFileSync } from "node:child_process"; import sharp from "sharp"; import { build } from "vite";
const OUT = path.resolve("../../DDYOU-웹"), NAME = "DDYOU-웹.html", TMP = fs.mkdtempSync(path.join(os.tmpdir(), "ddyou-single-")), PUB = path.resolve("public"), W = 1000;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
// 한글 서체: 화면에 쓰는 글자와 기본 한글만 남긴다
const chars = [...new Set([...walk("src"), "index.html"].filter((f) => /\.(js|json|html)$/.test(f)).map((f) => fs.readFileSync(f, "utf8")).join("") + Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join(""))].join("");
fs.writeFileSync(path.join(TMP, "chars.txt"), chars);
// fonttools가 쓰는 brotli 압축을 Node 내장 기능으로 대신한다
fs.writeFileSync(path.join(TMP, "brotli.py"), `import subprocess
__version__ = "1.1.0"
MODE_GENERIC, MODE_TEXT, MODE_FONT = 0, 1, 2
error = Exception
def _run(fn, data): return subprocess.run(["node", "-e", "const z=require('zlib'),c=[];process.stdin.on('data',d=>c.push(d)).on('end',()=>process.stdout.write(z." + fn + "(Buffer.concat(c))))"], input=bytes(data), stdout=subprocess.PIPE, check=True).stdout
def compress(data, mode=0, quality=11, lgwin=22, lgblock=0): return _run("brotliCompressSync", data)
def decompress(data): return _run("brotliDecompressSync", data)
class Decompressor:
    done = False
    def process(self, data, output_buffer_limit=None): self.done = True; return decompress(data)
    def is_finished(self): return self.done
    def can_accept_more_data(self): return not self.done
`);
execFileSync("python", ["-m", "fontTools.subset", "node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2", `--text-file=${path.join(TMP, "chars.txt")}`, "--flavor=woff2", `--output-file=${path.join(TMP, "ko.woff2")}`], { stdio: "inherit", env: { ...process.env, PYTHONPATH: [TMP, process.env.PYTHONPATH].filter(Boolean).join(path.delimiter) } });
fs.writeFileSync(path.join(TMP, "ko.css"), `@font-face{font-family:"Pretendard Variable";font-weight:45 920;font-display:swap;src:url("./ko.woff2") format("woff2-variations")}`);
process.env.VITE_SINGLE = "1";
await build({ configFile: false, base: "./", publicDir: false, logLevel: "warn", resolve: { alias: { "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css": path.join(TMP, "ko.css") } }, define: { "import.meta.env.VITE_SINGLE": "true" },
  build: { outDir: path.join(TMP, "out"), assetsInlineLimit: 1e9, cssCodeSplit: false, modulePreload: false, chunkSizeWarningLimit: 1e6, rolldownOptions: { output: { codeSplitting: false } } } });
const files = walk(path.join(TMP, "out")), get = (x) => files.filter((f) => f.endsWith(x)).map((f) => fs.readFileSync(f, "utf8"));
const js = get(".js"), css = get(".css"); if (js.length !== 1 || css.length !== 1) throw new Error(`묶음이 하나가 아님: js ${js.length}, css ${css.length}`);
const type = { ".webp": "image/webp", ".mp4": "video/mp4", ".png": "image/png", ".jpg": "image/jpeg" }, parts = []; let bytes = 0;
for (const f of walk(path.join(PUB, "assets"))) {
  let key = path.relative(PUB, f).replaceAll("\\", "/"), buf; const ext = path.extname(f); if (!type[ext] || key.startsWith("assets/brand/")) continue;
  if (/cases\/.+-480\.webp$|icons3d\//.test(key)) continue;      // 화면에서 쓰지 않는 자료
  if (/cases\/.+-1400\.webp$/.test(key)) { buf = await sharp(f).resize({ width: W, height: 1300, fit: "inside", withoutEnlargement: true }).webp({ quality: 76 }).toBuffer(); key = key.replace("-1400", ""); } else buf = fs.readFileSync(f);
  bytes += buf.length; parts.push(`<script type="text/plain" data-asset="${key}" data-type="${type[ext]}">${buf.toString("base64")}</script>`);
}
const icon = `data:image/png;base64,${fs.readFileSync(path.join(PUB, "assets/brand/favicon-64.png")).toString("base64")}`;
let html = fs.readFileSync("index.html", "utf8");
html = html.replace(/\s*<link rel="(manifest|apple-touch-icon)"[^>]*>/g, "").replace(/<link rel="icon"[^>]*>/, () => `<link rel="icon" href="${icon}">`)
  .replace("</head>", () => `<style>${css[0].replaceAll("</style", "<\\/style")}</style>\n</head>`)
  .replace(/<script type="module" src="[^"]*"><\/script>/, () => `<!-- 사진·영상 자료: data-asset 이름의 파일을 base64로 바꿔 넣으면 교체된다 -->\n${parts.join("\n")}\n<script type="module">${js[0].replaceAll("</script", "<\\/script")}</script>`);
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, NAME), html); fs.rmSync(TMP, { recursive: true, force: true });
console.log(`자료 ${parts.length}개 ${(bytes / 1e6).toFixed(1)}MB → ${path.join(OUT, NAME)} ${(html.length / 1e6).toFixed(1)}MB`);
