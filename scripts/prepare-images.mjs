// 원본(../ 폴더)은 건드리지 않고, 프로젝트용 복사본을 WebP로 만든다.
// 리사이즈만 하고 크롭/보정/색 변경은 하지 않는다 (EXIF 회전만 적용).
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(root, "../..");            // 속눈썹 안내판/
const out = path.resolve(root, "../public/assets/images");
const MAP = [
  ["내추럴 컬.jpg", "natural-front.webp"],
  ["내추럴 컬 옆.jpg", "natural-side.webp"],
  ["둥근 컬.jpg", "round-front.webp"],
  ["둥근 컬 옆.jpg", "round-side.webp"],
  ["바짝 컬.jpg", "lift-front.webp"],
  ["바짝컬 옆.jpg", "lift-side.webp"],
];
fs.mkdirSync(out, { recursive: true });
const meta = {};
for (const [from, to] of MAP) {
  const info = await sharp(path.join(src, from)).rotate()
    .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88, smartSubsample: true })
    .toFile(path.join(out, to));
  meta[to] = { source: from, width: info.width, height: info.height, kb: Math.round(info.size / 1024) };
}
console.log(JSON.stringify(meta, null, 1));
