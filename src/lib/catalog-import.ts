import { z } from 'zod';
import type { WorkSheet } from 'xlsx';
import { MAX_IMPORT_ROWS } from './graduates';
import { canonicalDepartment, individualNames, researchKey } from './departments';

export const importGroupSchema = z.object({
  title: z.string().trim().min(1).max(300), department: z.string().trim().min(1).max(120).transform(canonicalDepartment),
  supervisor: z.string().trim().max(160), semester: z.string().trim().max(40),
  year: z.string().trim().regex(/^(\d{4})?$/), students: z.array(z.string().trim().min(1).max(160)).min(1).max(MAX_IMPORT_ROWS),
});
export const catalogImportSchema = z.object({ groups: z.array(importGroupSchema).min(1).max(MAX_IMPORT_ROWS) }).refine(d => d.groups.reduce((n, g) => n + g.students.length, 0) <= MAX_IMPORT_ROWS, 'الحد الأقصى 2000 طالب');
export type ImportGroup = z.infer<typeof importGroupSchema>;
export type ImportPreview = { groups: ImportGroup[]; rejected: { row: number; reason: string; sheet: string }[] };
export const normalizeHeader = (value: unknown) => String(value ?? '').normalize('NFKC').replace(/[\s\u200b-\u200f\u0640\u064b-\u065f_]+/g, '').replace(/[أإآ]/g, 'ا').toLowerCase();
const aliases = {
  student: ['اسم الطالب', 'اسم الخريج', 'الاسم', 'الاسم الكامل', 'full_name', 'name'],
  title: ['عنوان البحث', 'عنوان المشروع', 'المشروع', 'project_title'],
  department: ['القسم', 'department'], supervisor: ['الاستاذ المشرف', 'الأستاذ المشرف', 'المشرف', 'اسم المشرف', 'supervisor'],
  semester: ['الفصل الدراسي', 'الفصل', 'semester'], year: ['السنة', 'سنة التخرج', 'العام الدراسي', 'السنة الدراسية', 'year'],
} as const;

/** Expand only actual merge ranges; never carry a previous project into an unrelated empty row. */
export function parseCatalogSheet(sheet: WorkSheet, sheetName: string, utils: typeof import('xlsx').utils): ImportPreview {
  const bounds = utils.decode_range(sheet['!ref'] ?? 'A1');
  if (bounds.e.r - bounds.s.r > MAX_IMPORT_ROWS + 50 || bounds.e.c > 200) throw new Error('حجم ورقة Excel يتجاوز الحدود المسموحة (2000 طالب).');
  const valueAt = (r: number, c: number) => {
    const merge = sheet['!merges']?.find(m => r >= m.s.r && r <= m.e.r && c >= m.s.c && c <= m.e.c);
    const cell = sheet[utils.encode_cell(merge ? merge.s : { r, c })];
    return String(cell?.v ?? '').trim().replace(/\s+/g, ' ');
  };
  let headerRow = -1;
  let columns: Partial<Record<keyof typeof aliases, number>> = {};
  for (let r = bounds.s.r; r <= Math.min(bounds.e.r, bounds.s.r + 30); r++) {
    const found: typeof columns = {};
    for (let c = bounds.s.c; c <= bounds.e.c; c++) {
      const header = normalizeHeader(valueAt(r, c));
      for (const key of Object.keys(aliases) as (keyof typeof aliases)[]) if (aliases[key].some(a => normalizeHeader(a) === header)) found[key] = c;
    }
    if (found.student !== undefined && found.title !== undefined) { columns = found; headerRow = r; break; }
  }
  if (headerRow < 0) throw new Error(`الورقة «${sheetName}»: لم أجد أعمدة اسم الطالب وعنوان البحث.`);
  for (const key of ['department', 'supervisor', 'semester'] as const) if (columns[key] === undefined) throw new Error(`الورقة «${sheetName}»: العمود ${aliases[key][0]} مطلوب.`);
  const groups = new Map<string, ImportGroup>();
  const rejected: ImportPreview['rejected'] = [];
  for (let r = headerRow + 1; r <= bounds.e.r; r++) {
    const get = (key: keyof typeof aliases) => columns[key] === undefined ? '' : valueAt(r, columns[key]);
    const student = get('student');
    if (!student) { if (get('title')) rejected.push({ row: r + 1, sheet: sheetName, reason: 'اسم الطالب مطلوب' }); continue; }
    const parsed = importGroupSchema.safeParse({ title: get('title'), department: get('department'), supervisor: get('supervisor'), semester: get('semester'), year: get('year'), students: individualNames(student) });
    if (!parsed.success) { rejected.push({ row: r + 1, sheet: sheetName, reason: 'اسم الطالب أو بيانات المشروع غير صالحة؛ لا يمكن ربط صف بدون عنوان بحث وقسم.' }); continue; }
    const { students, ...identity } = parsed.data;
    const key = researchKey(identity);
    const group = groups.get(key);
    if (group) { group.students = [...new Set([...group.students, ...students])]; }
    else groups.set(key, { ...identity, students });
  }
  return { groups: [...groups.values()], rejected };
}
export function combinePreviews(previews: ImportPreview[]): ImportPreview {
  const groups = new Map<string, ImportGroup>();
  for (const preview of previews) for (const { students, ...identity } of preview.groups) {
    const key = researchKey(identity), previous = groups.get(key);
    groups.set(key, { ...identity, students: [...new Set([...(previous?.students ?? []), ...students])] });
  }
  const result = { groups: [...groups.values()], rejected: previews.flatMap(p => p.rejected) };
  if (result.groups.reduce((n, g) => n + g.students.length, 0) > MAX_IMPORT_ROWS) throw new Error('الحد الأقصى 2000 طالب في الملف.');
  return result;
}
