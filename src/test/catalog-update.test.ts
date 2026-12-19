import { describe, expect, it } from 'vitest';
import { utils } from 'xlsx';
import { canonicalDepartment, individualNames } from '@/lib/departments';
import { parseCatalogSheet } from '@/lib/catalog-import';
import { parseGraduateRows } from '@/lib/graduates';
import { mergeCatalog, filterCatalog } from '@/lib/project-management';

describe('department consolidation', () => {
  it.each([
    ['قسم الدراسات الاسلامية', 'الدراسات الإسلامية'], ['الدراسات الإسلامية', 'الدراسات الإسلامية'],
    ['معلمة صف', 'معلم الفصل'], ['معلم الفصل', 'معلم الفصل'], ['اطفال', 'رياض الأطفال'],
    ['قسم رياض الأطفال', 'رياض الأطفال'], ['الاحياء', 'الأحياء'], ['الجغرافيا والدراسات البيئية', 'الجغرافيا'],
    ['الإدارة التعليمية والتخطيط التربوي', 'الإدارة التعليمية'], ['اللغة الانجليزية', 'اللغة الإنجليزية'],
  ])('consolidates %s', (input, output) => expect(canonicalDepartment(input)).toBe(output));
});
describe('separate research and student counts', () => {
  it('imports one merged research with three individual names and its semester', () => {
    const sheet = utils.aoa_to_sheet([
      ['الفصل  الدراسي', 'اسم الطالب', 'الاستاذ المشرف', 'القسم', 'عنوان البحث'],
      ['خريف 2025', 'أحمد', 'أ. محمد', 'الاسلامية', 'بحث مشترك'],
      ['', 'فاطمة', '', '', ''], ['', 'سارة', '', '', ''],
    ]);
    sheet['!merges'] = [0, 2, 3, 4].map(c => ({ s: { r: 1, c }, e: { r: 3, c } }));
    const parsed = parseCatalogSheet(sheet, 'المشاريع', utils);
    expect(parsed.rejected).toEqual([]);
    expect(parsed.groups).toHaveLength(1);
    expect(parsed.groups[0]).toMatchObject({ semester: 'خريف 2025', department: 'الدراسات الإسلامية', students: ['أحمد', 'فاطمة', 'سارة'] });
  });
  it('counts individual names rather than a combined name cell', () => {
    expect(individualNames('أحمد، فاطمة\nسارة')).toEqual(['أحمد', 'فاطمة', 'سارة']);
    expect(parseGraduateRows([{ 'اسم  الطالب': 'أحمد، فاطمة، سارة', 'القسم': 'معلمة صف' }]).valid).toHaveLength(3);
  });
  it('imports graduates independently without requiring research fields', () => {
    expect(parseGraduateRows([{ 'اسم الطالب': 'سارة', 'القسم': 'الاحياء' }]).valid).toEqual([{ full_name: 'سارة', department: 'الأحياء', graduation_year: '', project_title: '' }]);
  });
  it('deduplicates research records and searches their semester without attachments', () => {
    const base = { id: 'one', title: 'بحث مشترك', department: 'الاسلامية', people: 'أحمد، سارة', year: '2025', semester: 'خريف 2025', summary: '', deleted: false };
    const catalog = mergeCatalog([base, { ...base, id: 'two', department: 'الدراسات الإسلامية' }]);
    expect(catalog).toHaveLength(1);
    expect(filterCatalog(catalog, { q: 'خريف 2025', dept: 'قسم الدراسات الاسلامية' })).toHaveLength(1);
    expect(filterCatalog(catalog, { q: 'ربيع' })).toHaveLength(0);
  });
});