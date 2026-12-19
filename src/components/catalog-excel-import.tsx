import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { FileUp } from 'lucide-react';
import { Button } from './ui/button';
import { parseCatalogSheet, combinePreviews, type ImportPreview } from '@/lib/catalog-import';
import { importProjectCatalog } from '@/lib/projects.functions';

export function CatalogExcelImport() {
  const [preview, setPreview] = useState<ImportPreview | null>(null), [notice, setNotice] = useState(''), [reading, setReading] = useState(false);
  const client = useQueryClient();
  const save = useServerFn(importProjectCatalog);
  const mutation = useMutation({ mutationFn: save, onSuccess: async result => {
    setPreview(null); setNotice(`تمت إضافة ${result.projects} مشروع. استيراد الخريجين مستقل في قسم الخريجين. السجلات الموجودة لا تتكرر.`);
    await Promise.all(['project-catalog', 'graduates', 'catalog-statistics', 'public-project-documents'].map(key => client.invalidateQueries({ queryKey: [key] })));
  }, onError: error => setNotice(error.message) });
  const read = async (file: File) => {
    setNotice(''); setPreview(null); setReading(true);
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('اختر ملف Excel لا يتجاوز 20 ميجابايت.');
      const XLSX = await import('xlsx');
      const book = XLSX.read(await file.arrayBuffer());
      const parsed = combinePreviews(book.SheetNames.map(name => {
        const sheet = book.Sheets[name];
        if (!sheet) throw new Error('ورقة غير صالحة.');
        return parseCatalogSheet(sheet, name, XLSX.utils);
      }));
      setPreview(parsed);
    } catch (error) { setNotice(error instanceof Error ? error.message : 'تعذر قراءة ملف Excel.'); }
    finally { setReading(false); }
  };
  const busy = reading || mutation.isPending;
  return <div className="my-4">
    <label className={`inline-flex min-h-9 items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm font-medium ${busy ? 'opacity-50' : 'cursor-pointer'}`}><FileUp className="h-4 w-4" />{reading ? 'جارٍ قراءة Excel…' : 'استيراد Excel'}<input type="file" aria-label="استيراد Excel" accept=".xlsx,.xls" disabled={busy} className="sr-only" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void read(f); }} /></label>
    <p className="mt-2 text-sm text-muted-foreground">استيراد المشاريع فقط: اسم الطالب، عنوان البحث، القسم، الأستاذ المشرف، الفصل الدراسي؛ السنة اختيارية. تُجمع أسماء المشاركين وتُقرأ الخلايا المدمجة تلقائياً. لا يغيّر هذا الاستيراد سجل الخريجين.</p>
    {notice && <p role="status" className="mt-3">{notice}</p>}
    {preview && <div className="mt-4 rounded-xl border bg-card p-4">
      <h3 className="font-bold">معاينة الاستيراد: {preview.groups.length} مشروع، {preview.groups.reduce((n, g) => n + g.students.length, 0)} طالب، {preview.rejected.length} صف مرفوض</h3>
      <div className="mt-3 max-h-64 space-y-3 overflow-auto">{preview.groups.map((g, i) => <article key={i}><p className="font-medium">{g.title}</p><p className="text-sm">{g.students.join('، ')}</p><p className="text-xs text-muted-foreground">{g.department} · {g.supervisor} · {g.semester} {g.year}</p></article>)}</div>
      {preview.rejected.length > 0 && <ul className="mt-3 max-h-32 overflow-auto text-sm text-destructive">{preview.rejected.map((r, i) => <li key={i}>{r.sheet} — الصف {r.row}: {r.reason}</li>)}</ul>}
      <div className="mt-4 flex flex-wrap gap-2"><Button type="button" disabled={busy || !preview.groups.length} onClick={() => mutation.mutate({ data: { groups: preview.groups } })}>{mutation.isPending ? 'جارٍ الاستيراد…' : 'تأكيد الاستيراد'}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => setPreview(null)}>إلغاء</Button></div>
    </div>}
  </div>;
}
