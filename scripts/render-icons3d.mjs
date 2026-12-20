// 3D 조형물을 투명 WebP로 굽는다: {id}.webp(정지 화면) + {id}-turn.webp(좌우 회전 16장, 4×4)
// 실행: npm run icons3d   (PC에 설치된 크롬 사용, 다른 위치면 CHROME_PATH 지정)
import puppeteer from "puppeteer-core"; import sharp from "sharp"; import { createServer } from "vite"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const OUT = "public/assets/icons3d", F = 520, only = process.argv.slice(2);
const v = await createServer({ configFile: false, cacheDir: path.join(os.tmpdir(), "ddyou-icons3d"), optimizeDeps: { entries: ["scripts/icons3d/index.html"] }, server: { watch: null, port: 5199, host: "127.0.0.1" }, logLevel: "error" }); await v.listen();
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"], protocolTimeout: 600000 });
const p = await b.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message));
await p.goto("http://127.0.0.1:5199/scripts/icons3d/index.html"); await p.waitForFunction("window.ready", { timeout: 120000 });
const png = async (s, y, x) => Buffer.from((await p.evaluate((s, y, x) => window.shot(s, y, x), s, y, x)).split(",")[1], "base64");
for (const id of await p.evaluate(() => window.iconIds)) {
  if (only.length && !only.includes(id)) continue;
  await p.evaluate((i) => window.load(i), id);
  await sharp(await png(1440, -0.3, 0.1)).resize(720).webp({ quality: 86, alphaQuality: 92 }).toFile(`${OUT}/${id}.webp`);
  const comps = [];
  for (let i = 0; i < 16; i++) comps.push({ input: await sharp(await png(F * 2, -0.55 + (i / 15) * 1.1, 0.1)).resize(F).png().toBuffer(), left: (i % 4) * F, top: Math.floor(i / 4) * F });
  await sharp({ create: { width: F * 4, height: F * 4, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(comps).webp({ quality: 80, alphaQuality: 88 }).toFile(`${OUT}/${id}-turn.webp`);
  console.log(id, ["", "-turn"].map((s) => Math.round(fs.statSync(`${OUT}/${id}${s}.webp`).size / 1024) + "KB").join(" / "));
}
await b.close(); await v.close();
