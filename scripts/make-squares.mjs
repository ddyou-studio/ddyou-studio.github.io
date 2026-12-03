// 컬 룩북용 정사각 크롭. 프로젝트 작업본(public/assets/images)에서 잘라 square/에 저장한다.
// 원본 사진과 메인 화면용 작업본은 그대로 둔다. 크롭 박스는 눈(속눈썹 포함)을 중심에 두도록 사진을 보고 지정.
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const root = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(root, "../public/assets/images");
const out = path.join(dir, "square");
const SIZE = 640;
// [파일, 눈 중심 x, 눈 중심 y, 정사각 한 변(px, 작업본 기준), 좌우반전]
// natural-side는 다른 측면 사진들과 시선 방향을 맞추기 위해 룩북에서만 좌우반전.
const CROPS = [
  ["natural-front.webp", 520, 300, 600],
  ["natural-side.webp", 680, 520, 640, true],
  ["round-front.webp", 500, 560, 800],
  ["round-side.webp", 560, 660, 760],
  ["lift-front.webp", 545, 345, 660],
  ["lift-side.webp", 620, 690, 820],
];
fs.mkdirSync(out, { recursive: true });
for (const [f, cx, cy, s, flip] of CROPS) {
  const img = sharp(path.join(dir, f));
  const { width, height } = await img.metadata();
  const size = Math.min(s, width, height);
  const left = Math.round(Math.min(Math.max(cx - size / 2, 0), width - size));
  const top = Math.round(Math.min(Math.max(cy - size / 2, 0), height - size));
  let pipe = img.extract({ left, top, width: size, height: size });
  if (flip) pipe = pipe.flop();
  const info = await pipe
    .resize(SIZE, SIZE, { withoutEnlargement: false })
    .webp({ quality: 86, smartSubsample: true })
    .toFile(path.join(out, f));
  console.log(f, { left, top, size, kb: Math.round(info.size / 1024) });
}
