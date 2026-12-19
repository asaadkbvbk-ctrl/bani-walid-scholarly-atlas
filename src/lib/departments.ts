export const normalizeArabic = (value: string) => value.normalize('NFKC').replace(/[\u064b-\u065f\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
const aliases: Record<string, string[]> = {
  'الدراسات الإسلامية': ['الدراسات الاسلامية', 'الاسلامية', 'دراسات اسلامية'],
  'معلم الفصل': ['معلم الفصل', 'معلمة صف', 'معلم صف', 'معلمة الفصل'],
  'رياض الأطفال': ['رياض الاطفال', 'اطفال', 'الاطفال', 'رياض اطفال'],
  'الأحياء': ['الاحياء', 'احياء'],
  'الجغرافيا': ['الجغرافيا', 'جغرافيا', 'الجغرافيا والدراسات البيئية'],
  'الإدارة التعليمية': ['الادارة التعليمية', 'ادارة تعليمية', 'الادارة التعليمية والتخطيط التربوي'],
  'اللغة الإنجليزية': ['اللغة الانجليزية', 'اللغة الانكليزية', 'انجليزي', 'الانجليزية', 'لغة انجليزية'],
};
export function canonicalDepartment(value: string) {
  const clean = value.replace(/^\s*قسم\s+/u, '').trim();
  const key = normalizeArabic(clean);
  for (const [label, variants] of Object.entries(aliases)) if (variants.some(v => normalizeArabic(v) === key)) return label;
  return clean;
}
export function researchKey(p: { title: string; department: string; year: string; semester: string }) {
  return JSON.stringify([normalizeArabic(p.title), canonicalDepartment(p.department), p.year.trim(), normalizeArabic(p.semester)]);
}
export function individualNames(value: string) {
  return value.split(/[،,;؛\n]+/u).map(s => s.trim()).filter(Boolean);
}