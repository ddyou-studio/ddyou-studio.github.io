// 2단계: 승인된 시술·사례만 저장소로 내보낸다. 규칙을 어긴 행이 하나라도 있으면 중단.
import fs from "node:fs"; import path from "node:path"; import { ROOT, REVIEW, readCsv, catalog, validate } from "./lib.mjs"; import { compose } from "./compose.mjs";
const cat = catalog(), rows = readCsv(path.join(REVIEW, "cases.csv")), err = validate(cat, rows);
if (err.length) { console.error("공개 빌드 중단:\n - " + err.join("\n - ")); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(path.join(REVIEW, "media.json"), "utf8")), data = compose(cat, rows, meta, { publicOnly: true }), out = path.join(ROOT, "public/assets/cases");
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
for (const c of data.cases) if (c.kind === "video") fs.copyFileSync(path.join(REVIEW, "media", c.id + ".mp4"), path.join(out, c.id + ".mp4"));
for (const c of data.cases) for (const w of [480, 1400]) fs.copyFileSync(path.join(REVIEW, "media", `${c.id}-${w}.webp`), path.join(out, `${c.id}-${w}.webp`));
if (!data.cases.length) fs.writeFileSync(path.join(out, ".gitkeep"), "");
fs.writeFileSync(path.join(ROOT, "src/data/catalog.public.json"), JSON.stringify(data, null, 1));
console.log(`공개 데이터: 부위 ${data.categories.length}, 시술 ${data.services.length}, 사례 ${data.cases.length}`);
// 문구가 아직 초안인 시술: 화면은 만들되, 실제 사이트에 올리기 전에 담당자 확인이 필요하다
const draft = [...cat.categories, ...cat.services].filter((s) => s.copyStatus === "draft").map((s) => s.title.ko); if (draft.length) console.log("담당자 확인 대기(배포 전): " + draft.join(", "));
