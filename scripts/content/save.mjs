// 검수 화면의 읽기·저장. DDYOU_REVIEW 안의 cases.csv와 catalog/services.json만 고친다.
import fs from "node:fs"; import path from "node:path";
import { REVIEW, readCsv, writeCsv, catalog, validate, ALLOWED } from "./lib.mjs";
const CSV = path.join(REVIEW, "cases.csv"), SV = path.join(REVIEW, "catalog/services.json");
const FIELDS = ["category", "service", "color", "consent", "retouch", "status", "featured", "note"];
const lash = (s) => !!s.contentRef;                    // 속눈썹 메뉴 원고는 기존 앱 파일이 기준이라 여기서 고치지 않는다
export function load() {
  const cat = catalog(), meta = JSON.parse(fs.readFileSync(path.join(REVIEW, "media.json"), "utf8"));
  return {
    categories: cat.categories.map((c) => ({ id: c.id, name: c.title.ko })),
    services: cat.services.filter((s) => !lash(s)).map((s) => ({ id: s.id, categoryId: s.categoryId, name: s.title.ko, text: s.description?.ko || "", nameConfirmed: s.nameConfirmed, approved: s.status === "approved", hold: s.holdReason || "", color: s.optionGroupIds.includes("eyeliner-color") })),
    cases: readCsv(CSV).map(({ hash, ...r }) => ({ ...r, kind: meta[r.caseId].kind })),
  };
}
function backup(file) {                                // 하루에 한 번, 고치기 전 상태를 남긴다
  const dir = path.join(REVIEW, "backup"), to = path.join(dir, `${new Date().toLocaleDateString("sv")}_${path.basename(file)}`);
  fs.mkdirSync(dir, { recursive: true }); if (!fs.existsSync(to)) fs.copyFileSync(file, to);
}
const locked = (e) => { if (["EBUSY", "EPERM", "EACCES"].includes(e.code)) throw new Error("cases.csv가 엑셀 등에서 열려 있어요. 닫고 다시 시도해 주세요."); throw e; };
export function saveCases({ ids, set }) {
  if (!Array.isArray(ids) || !ids.length || !set) throw new Error("저장할 내용이 없어요.");
  const cat = catalog(), rows = readCsv(CSV), keys = Object.keys(set), skipped = [];
  if (keys.some((k) => !FIELDS.includes(k) || typeof set[k] !== "string")) throw new Error("저장할 수 없는 항목이에요.");
  const next = rows.map((r) => {
    if (!ids.includes(r.caseId)) return r;
    const n = { ...r, ...set };
    if (!cat.services.find((s) => s.id === n.service)?.optionGroupIds.includes("eyeliner-color")) n.color = "";
    const ready = n.consent === "public" && ["none", "crop-only"].includes(n.retouch);
    if (n.status === "approved" && !ready) { if (set.status === "approved") { skipped.push(r.caseId); return r; } n.status = "review"; }   // 조건이 깨지면 승인도 풀린다
    return n;
  });
  const err = validate(cat, next); if (err.length) throw new Error(err[0]);
  try { backup(CSV); writeCsv(CSV, next); } catch (e) { locked(e); }
  return { ...load(), skipped };
}
export function saveService({ id, name, text, nameConfirmed, approved }) {
  const all = JSON.parse(fs.readFileSync(SV, "utf8")), s = all.find((v) => v.id === id && !lash(v));
  if (!s) throw new Error("없는 시술이에요.");
  name = String(name ?? "").trim(); text = String(text ?? "").trim();
  if (!name) throw new Error("시술 이름을 적어 주세요.");
  if (approved && (!nameConfirmed || !text)) throw new Error("공개하려면 이름 확정과 설명이 필요해요.");
  s.title = { ...s.title, ko: name }; s.description = text ? { ...(s.description || {}), ko: text } : null;
  s.nameConfirmed = !!nameConfirmed; s.status = approved ? "approved" : "draft"; s.visibility = approved ? "public" : "internal-preview"; if (nameConfirmed) delete s.holdReason;
  backup(SV); fs.writeFileSync(SV, JSON.stringify(all, null, 2)); return load();
}
export { ALLOWED };
