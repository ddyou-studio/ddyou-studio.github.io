// 영상 → 웹용 MP4(H.264, 소리·촬영 정보 없음) + 대표 화면. 설치된 크롬만 쓰고 네트워크를 쓰지 않는다. 원본은 그대로 둔다.
// 사용: node scripts/content/video.mjs <원본.mp4> <결과.mp4> <대표화면.png>
import fs from "node:fs"; import http from "node:http"; import puppeteer from "puppeteer-core";
const [src, out, poster] = process.argv.slice(2), W = 720, KBPS = 1700;
const exe = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((f) => fs.existsSync(f));
const sv = http.createServer((q, r) => {
  if (q.url !== "/v.mp4") { r.setHeader("Content-Type", "text/html"); return r.end("<body></body>"); }
  const n = fs.statSync(src).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ""), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : n - 1;
  r.writeHead(m ? 206 : 200, { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Length": b - a + 1, ...(m ? { "Content-Range": `bytes ${a}-${b}/${n}` } : {}) }); fs.createReadStream(src, { start: a, end: b }).pipe(r);
}).listen(0, "127.0.0.1");
const br = await puppeteer.launch({ executablePath: exe, headless: true, protocolTimeout: 180000, args: ["--autoplay-policy=no-user-gesture-required"] });
try {
  const pg = await br.newPage(); await pg.goto(`http://127.0.0.1:${sv.address().port}/`);
  const r = await pg.evaluate(async (W, KBPS) => {
    const v = Object.assign(document.createElement("video"), { src: "/v.mp4", muted: true, playsInline: true }); document.body.append(v);
    await new Promise((ok, no) => { v.oncanplaythrough = ok; v.onerror = () => no(new Error("영상을 열 수 없음")); });
    const c = Object.assign(document.createElement("canvas"), { width: W, height: Math.round((W * v.videoHeight) / v.videoWidth / 2) * 2 }), x = c.getContext("2d"), draw = () => x.drawImage(v, 0, 0, c.width, c.height);
    const type = ["video/mp4;codecs=avc1.640028", "video/mp4;codecs=avc1.42E01F", "video/mp4"].find((t) => MediaRecorder.isTypeSupported(t)); if (!type) throw new Error("H.264 녹화를 지원하지 않는 브라우저");
    draw(); const rec = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: KBPS * 1000 }), parts = []; rec.ondataavailable = (e) => parts.push(e.data);
    const loop = () => { draw(); if (!v.ended) v.requestVideoFrameCallback(loop); }; v.requestVideoFrameCallback(loop);
    const done = new Promise((ok) => { rec.onstop = ok; }); rec.start(); await v.play(); await new Promise((ok) => { v.onended = ok; }); rec.stop(); await done;
    const b64 = (b) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(b); });
    v.currentTime = v.duration / 2; await new Promise((ok) => { v.onseeked = ok; }); draw(); const still = await new Promise((ok) => c.toBlob(ok, "image/png"));
    return { type, w: c.width, h: c.height, sec: v.duration, mp4: await b64(new Blob(parts)), png: await b64(still) };
  }, W, KBPS);
  fs.writeFileSync(out, Buffer.from(r.mp4, "base64")); fs.writeFileSync(poster, Buffer.from(r.png, "base64"));
  console.log(r.type, r.w, r.h, r.sec.toFixed(1) + "초", (fs.statSync(out).size / 1e6).toFixed(2) + "MB");
} finally { await br.close(); sv.close(); }
