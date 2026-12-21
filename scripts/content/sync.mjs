// 1단계: 사진 폴더 → cases.csv(검수표) + 미리보기 이미지. 모두 비공개 폴더에만 저장하고 네트워크를 쓰지 않는다.
// 이미 적어 둔 검수 내용은 파일 해시로 찾아 그대로 유지한다.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { execFileSync } from "node:child_process"; import sharp from "sharp"; import heic from "heic-convert";
import { ROOT, REVIEW, readCsv, writeCsv, catalog, validate } from "./lib.mjs";
const map = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/content/folder-map.json"), "utf8")), SRC = path.resolve(REVIEW, "..", map.source), MEDIA = path.join(REVIEW, "media"), CSV = path.join(REVIEW, "cases.csv");
fs.mkdirSync(MEDIA, { recursive: true });
const old = new Map(readCsv(CSV).map((r) => [r.hash, r])), rows = [], meta = fs.existsSync(path.join(REVIEW, "media.json")) ? JSON.parse(fs.readFileSync(path.join(REVIEW, "media.json"), "utf8")) : {};
// HEIC 변환 시 사라지는 색 프로파일(Display P3)을 JPEG에 다시 붙여 시술 색이 바뀌지 않게 한다
function withIcc(jpg, buf) {
  const i = buf.indexOf("colrprof"); if (i < 4) return jpg; const icc = buf.subarray(i + 8, i - 4 + buf.readUInt32BE(i - 4));
  if (!icc.length || icc.length > 65000) return jpg; const h = Buffer.concat([Buffer.from("ICC_PROFILE\0"), Buffer.from([1, 1])]), len = Buffer.alloc(2); len.writeUInt16BE(2 + h.length + icc.length);
  return Buffer.concat([jpg.subarray(0, 2), Buffer.from([0xff, 0xe2]), len, h, icc, jpg.subarray(2)]);
}
async function analyse(file) {
  const g = await sharp(file).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer(); let dh = ""; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) dh += g[y * 9 + x + 1] > g[y * 9 + x] ? 1 : 0;
  const S = 400, a = await sharp(file).removeAlpha().resize(S, S, { fit: "fill" }).raw().toBuffer(), med = (v) => v.sort((p, q) => p - q)[v.length >> 1];
  const seam = (row) => { const e = []; for (let i = 0; i < S - 1; i++) { const d = []; for (let j = 0; j < S; j++) { const p = row ? (i * S + j) * 3 : (j * S + i) * 3, n = p + (row ? S * 3 : 3); d.push((Math.abs(a[p] - a[n]) + Math.abs(a[p + 1] - a[n + 1]) + Math.abs(a[p + 2] - a[n + 2])) / 3); } e.push(med(d)); } let k = 120; for (let i = 120; i < 280; i++) if (e[i] > e[k]) k = i; return [e[k] / (med([...e]) + 1), (k + 1) / S]; };
  const ok = ([r, p], strong) => (r >= 2 && p >= 0.48 && p <= 0.52) || r >= strong; return { dh, combined: ok(seam(true), 8) || ok(seam(false), 5) };
}
let made = 0; const t0 = Date.now();
for (const [folder, rule] of Object.entries(map.folders)) {
  const dir = path.join(SRC, folder); if (!fs.existsSync(dir)) { console.warn("폴더 없음:", folder); continue; }
  for (const f of fs.readdirSync(dir).sort()) {
    const ext = path.extname(f).toLowerCase(); if (![".jpg", ".jpeg", ".png", ".heic", ".mp4"].includes(ext)) continue;
    const buf = fs.readFileSync(path.join(dir, f)), hash = crypto.createHash("sha256").update(buf).digest("hex"), id = "c" + hash.slice(0, 10);
    if (rows.some((r) => r.hash === hash)) continue;
    if (!meta[id]) {
      if (ext === ".mp4") {
        const png = path.join(MEDIA, id + ".png"); execFileSync(process.execPath, [path.join(ROOT, "scripts/content/video.mjs"), path.join(dir, f), path.join(MEDIA, id + ".mp4"), png]);
        const s = await sharp(png).metadata(); meta[id] = { kind: "video", w: s.width, h: s.height };
        for (const w of [480, 1400]) await sharp(png).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(MEDIA, `${id}-${w}.webp`));
        fs.rmSync(png);
      }
      else {
        const head = buf.subarray(4, 12).toString("latin1"), isHeic = /^ftyp(hei|hev|mif|msf)/.test(head), input = isHeic ? withIcc(Buffer.from(await heic({ buffer: buf, format: "JPEG", quality: 0.95 })), buf) : buf;
        for (const w of [480, 1400]) { const o = await sharp(input).rotate().resize({ width: w, height: w === 480 ? undefined : 1800, fit: "inside", withoutEnlargement: true }).toColourspace("srgb").webp({ quality: w === 480 ? 78 : 86 }).toFile(path.join(MEDIA, `${id}-${w}.webp`)); meta[id] = { kind: "photo", w: o.width, h: o.height }; }
        Object.assign(meta[id], await analyse(path.join(MEDIA, `${id}-480.webp`)));
      }
      made++;
    }
    const m = meta[id], prev = old.get(hash);
    const twin = m.dh && rows.find((r) => r.category === rule.category && meta[r.caseId].dh && [...meta[r.caseId].dh].filter((c, i) => c !== m.dh[i]).length <= 3);
    rows.push({ caseId: id, file: `${folder}/${f}`, category: rule.category, service: rule.service, color: "", tags: rule.tags || "", layout: m.combined ? "combined" : "single", consent: "unknown", retouch: "unknown", status: twin ? "hidden" : "review", featured: "", note: twin ? `${twin.file}와 비슷함` : "", hash, ...(prev ? { ...prev, file: `${folder}/${f}` } : {}) });
  }
}
fs.writeFileSync(path.join(REVIEW, "media.json"), JSON.stringify(meta)); writeCsv(CSV, rows);
const cat = catalog(), err = validate(cat, rows); if (err.length) { console.error("확인 필요:\n - " + err.join("\n - ")); process.exit(1); }
const n = {}; for (const r of rows) { const k = r.status === "hidden" ? "숨김(중복)" : `${r.category} / ${r.service || r.tags}`; n[k] = (n[k] || 0) + 1; }
console.log(`사진·영상 ${rows.length}개 (새로 변환 ${made}개, ${((Date.now() - t0) / 1000).toFixed(0)}초)`); console.table(n); console.log("전후 합본 후보:", rows.filter((r) => r.layout === "combined" && r.status !== "hidden").length);
