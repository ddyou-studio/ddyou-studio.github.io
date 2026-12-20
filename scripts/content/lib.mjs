import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// 비공개 작업 폴더(저장소 밖). 다른 위치면 DDYOU_REVIEW_DIR로 지정
export const REVIEW = process.env.DDYOU_REVIEW_DIR || path.resolve(ROOT, "../../DDYOU_REVIEW");
export const COLS = ["caseId", "file", "category", "service", "color", "tags", "layout", "consent", "retouch", "status", "featured", "note", "hash"];
export const ALLOWED = {
  color: ["", "brown", "black"], layout: ["single", "combined"], consent: ["unknown", "public", "store-only", "no"],
  retouch: ["unknown", "none", "crop-only", "edited"], status: ["review", "approved", "hidden"],
};
export function readCsv(f) {
  if (!fs.existsSync(f)) return [];
  const t = fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""), rows = [[]]; let v = "", q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { v += c; i++; } else q = false; } else v += c; }
    else if (c === '"') q = true; else if (c === ",") { rows.at(-1).push(v); v = ""; } else if (c === "\n") { rows.at(-1).push(v.replace(/\r$/, "")); v = ""; rows.push([]); } else v += c; }
  if (v || rows.at(-1).length) rows.at(-1).push(v); const h = rows.shift();
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(h.map((k, i) => [k.trim(), (r[i] ?? "").trim()])));
}
export const writeCsv = (f, rows) => fs.writeFileSync(f, "\uFEFF" + [COLS, ...rows.map((r) => COLS.map((c) => r[c] ?? ""))].map((r) => r.map((v) => (/[",\n]/.test(v) ? `"${String(v).replaceAll('"', '""')}"` : v)).join(",")).join("\r\n") + "\r\n");
const json = (n) => JSON.parse(fs.readFileSync(path.join(REVIEW, "catalog", n + ".json"), "utf8"));
export const catalog = () => ({ categories: json("categories"), services: json("services"), options: json("options"), designs: json("designs") });
export function validate(cat, rows) {
  const err = [], cid = new Set(cat.categories.map((c) => c.id)), sv = new Map(cat.services.map((s) => [s.id, s])), op = new Set(cat.options.map((o) => o.id)), ids = new Set(), seen = new Set();
  for (const s of cat.services) { if (seen.has(s.id)) err.push(`시술 ID 중복: ${s.id}`); seen.add(s.id); if (!cid.has(s.categoryId)) err.push(`${s.id}: 없는 부위 ${s.categoryId}`); for (const o of s.optionGroupIds) if (!op.has(o)) err.push(`${s.id}: 없는 옵션 ${o}`); if (s.status === "approved" && !s.nameConfirmed) err.push(`${s.id}: 명칭 미확정 상태로 승인됨`); }
  for (const r of rows) { const at = `cases.csv ${r.caseId}`; if (!/^c[0-9a-f]{10}$/.test(r.caseId)) err.push(`${at}: caseId 형식 오류`); if (ids.has(r.caseId)) err.push(`${at}: 중복`); ids.add(r.caseId);
    if (!cid.has(r.category)) err.push(`${at}: 없는 부위 "${r.category}"`); if (r.service && sv.get(r.service)?.categoryId !== r.category) err.push(`${at}: 시술 "${r.service}"이 부위와 맞지 않음`);
    for (const [k, a] of Object.entries(ALLOWED)) if (!a.includes(r[k])) err.push(`${at}: ${k} 값 "${r[k]}" (가능: ${a.filter(Boolean).join(", ")})`);
    if (r.color && !sv.get(r.service)?.optionGroupIds.includes("eyeliner-color")) err.push(`${at}: 컬러를 고를 수 없는 시술에 컬러가 지정됨`);
    if (r.status === "approved" && r.consent !== "public") err.push(`${at}: 공개 동의 없이 승인됨`);
    if (r.status === "approved" && !["none", "crop-only"].includes(r.retouch)) err.push(`${at}: 보정 여부 확인 없이 승인됨`); }
  return err;
}
