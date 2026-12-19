import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { importGraduates } from '@/lib/admin.functions';
import { parseGraduateRows, type GraduateInput } from '@/lib/graduates';
import { Button } from './ui/button';

export function GraduateExcelImport() {
  const client = useQueryClient();
  const save = useServerFn(importGraduates);
  const [rows, setRows] = useState<GraduateInput[]>([]);
  const [notice, setNotice] = useState('');
  const [reading, setReading] = useState(false);
  const mutation = useMutation({ mutationFn: save, onSuccess: async result => {
    setRows([]); setNotice(`تم استيراد ${result.count} خريج دون تغيير المشاريع.`);
    await Promise.all(['graduates', 'catalog-statistics'].map(key => client.invalidateQueries({ queryKey: [key] })));
  }, onError: e => setNotice(e.message) });
  async function read(file: File) {
    setReading(true); setRows([]); setNotice('');
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('حجم الملف يتجاوز 20 ميجابايت.');
      const XLSX = await import('xlsx');
      const book = XLSX.read(await file.arrayBuffer());
      const valid: GraduateInput[] = []; let rejected = 0;
      for (const name of book.SheetNames) {
        const sheet = book.Sheets[name]; if (!sheet) continue;
        const range = XLSX.utils.decode_range(sheet['!ref'] ?? 'A1');
        if (range.e.r > 2050 || range.e.c > 200) throw new Error('الحد الأقصى 2000 خريج.');
        for (const merge of sheet['!merges'] ?? []) {
          const cell = sheet[XLSX.utils.encode_cell(merge.s)];
          if (!cell) continue;
          for (let r = merge.s.r; r <= merge.e.r; r++) for (let c = merge.s.c; c <= merge.e.c; c++) sheet[XLSX.utils.encode_cell({ r, c })] = { ...cell };
        }
        const parsed = parseGraduateRows(XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' }));
        valid.push(...parsed.valid); rejected += parsed.rejected.length;
      }
      if (valid.length > 2000) throw new Error('الحد الأقصى 2000 خريج.');
      setRows(valid); setNotice(`المعاينة: ${valid.length} اسم فردي، ${rejected} صف مرفوض.`);
    } catch (e) { setNotice(e instanceof Error ? e.message : 'تعذر قراءة الملف.'); }
    finally { setReading(false); }
  }
  const busy = reading || mutation.isPending;
  return <div className="my-4 rounded-lg border p-4"><label className="inline-flex cursor-pointer rounded-md border bg-card px-3 py-2 text-sm">استيراد Excel<input type="file" aria-label="استيراد Excel للخريجين" accept=".xlsx,.xls" className="sr-only" disabled={busy} onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void read(file); }} /></label><p className="mt-2 text-sm text-muted-foreground">استيراد مستقل للخريجين: اسم الطالب، القسم، سنة التخرج، عنوان البحث (اختياري). لا ينشئ أو يعدّل مشاريع.</p>{notice && <p className="mt-3" role="status">{notice}</p>}{rows.length > 0 && <><ul className="my-3 max-h-48 overflow-auto text-sm">{rows.map((r, i) => <li key={i}>{r.full_name} — {r.department} — {r.project_title}</li>)}</ul><div className="flex gap-2"><Button disabled={busy} onClick={() => mutation.mutate({ data: { rows } })}>تأكيد استيراد الخريجين</Button><Button variant="outline" disabled={busy} onClick={() => setRows([])}>إلغاء</Button></div></>}</div>;
}