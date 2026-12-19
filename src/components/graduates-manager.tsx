import { GraduateExcelImport } from './graduate-excel-import';
import { useState } from 'react';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { FileDown, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button } from './ui/button';
import { graduatesOptions } from '@/lib/admin-query';
import { saveGraduate, deleteGraduate } from '@/lib/admin.functions';
import { excelHeaders, type GraduateInput } from '@/lib/graduates';
import { deliverFile } from '@/lib/file-download';

type Editing = GraduateInput & { id?: string };
const blank: Editing = { full_name: '', department: '', graduation_year: String(new Date().getFullYear()), project_title: '' };

async function toXlsx(rows: GraduateInput[], name: string) {
  const XLSX = await import('xlsx');
  const sheet = XLSX.utils.json_to_sheet(rows.map(r => ({ [excelHeaders.full_name]: r.full_name, [excelHeaders.department]: r.department, [excelHeaders.graduation_year]: r.graduation_year, [excelHeaders.project_title]: r.project_title })), { header: Object.values(excelHeaders) });
  const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, 'الخريجون');
  const out = XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  deliverFile(new File([out], name, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
}

export function GraduatesManager() {
  const { data: graduates } = useSuspenseQuery(graduatesOptions);
  const client = useQueryClient();
  const save = useServerFn(saveGraduate), remove = useServerFn(deleteGraduate);
  const [editing, setEditing] = useState<Editing | null>(null);

  const [busy, setBusy] = useState(false), [notice, setNotice] = useState(''), [query, setQuery] = useState('');
  const run = async (action: () => Promise<string>) => {
    if (busy) return; setBusy(true); setNotice('');
    try { setNotice(await action()); await Promise.all([client.invalidateQueries({ queryKey: graduatesOptions.queryKey }), client.invalidateQueries({ queryKey: ['catalog-statistics'] })]); }
    catch (e) { setNotice(e instanceof Error ? e.message : 'تعذر تنفيذ العملية.'); }
    finally { setBusy(false); }
  };
  const shown = graduates.filter(g => `${g.full_name} ${g.department} ${g.project_title} ${g.graduation_year}`.includes(query.trim()));
  return <section aria-label="إدارة الخريجين">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-2xl font-bold">الخريجون ({graduates.length})</h2>
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={busy} onClick={() => setEditing({ ...blank })}><Plus />إضافة خريج</Button>

        <Button type="button" variant="outline" disabled={!graduates.length} onClick={() => void toXlsx(graduates, 'الخريجون.xlsx')}><FileDown />تصدير Excel</Button>
        <Button type="button" variant="ghost" onClick={() => void toXlsx([], 'قالب-الخريجين.xlsx')}>تنزيل قالب فارغ</Button>
      </div>
    </div>
    {notice && <p role="status" className="mt-3 text-sm">{notice}</p>}
    <GraduateExcelImport />
    {editing && <form className="my-5 grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); void run(async () => { await save({ data: editing }); setEditing(null); return 'تم حفظ الخريج.'; }); }}>
      {(Object.keys(excelHeaders) as (keyof GraduateInput)[]).map(k => <label key={k} className="min-w-0 text-sm">{excelHeaders[k]}<input required={k === 'full_name'} maxLength={k === 'project_title' ? 300 : 160} className="mt-1 w-full rounded-md border bg-background px-3 py-2" value={editing[k]} onChange={e => setEditing({ ...editing, [k]: e.target.value })} /></label>)}
      <div className="flex gap-2 sm:col-span-2"><Button disabled={busy}>حفظ</Button><Button type="button" variant="outline" onClick={() => setEditing(null)}><X />إلغاء</Button></div>
    </form>}
    <input type="search" aria-label="البحث في الخريجين" placeholder="ابحث بالاسم أو القسم أو المشروع" className="mt-5 w-full rounded-md border bg-card px-3 py-2" value={query} onChange={e => setQuery(e.target.value)} />
    <div className="mt-4 grid gap-3 md:hidden">{shown.map(g => <article key={g.id} className="rounded-xl border bg-card p-4"><p className="font-bold">{g.full_name}</p><p className="text-sm text-muted-foreground">{g.department} · {g.graduation_year}</p><p className="mt-1 text-sm">{g.project_title}</p><Row g={g} busy={busy} onEdit={() => setEditing(g)} onDelete={() => { if (window.confirm(`حذف ${g.full_name}؟`)) void run(async () => { await remove({ data: { id: g.id } }); return 'تم الحذف.'; }); }} /></article>)}</div>
    <div className="mt-4 overflow-x-auto rounded-xl border max-md:hidden"><table className="w-full text-sm"><thead className="bg-secondary text-right"><tr>{Object.values(excelHeaders).map(h => <th key={h} className="p-3">{h}</th>)}<th className="p-3">إجراءات</th></tr></thead>
      <tbody>{shown.map(g => <tr key={g.id} className="border-t"><td className="p-3 font-medium">{g.full_name}</td><td className="p-3">{g.department}</td><td className="p-3">{g.graduation_year}</td><td className="p-3">{g.project_title}</td><td className="p-3"><Row g={g} busy={busy} onEdit={() => setEditing(g)} onDelete={() => { if (window.confirm(`حذف ${g.full_name}؟`)) void run(async () => { await remove({ data: { id: g.id } }); return 'تم الحذف.'; }); }} /></td></tr>)}</tbody></table></div>
    {!shown.length && <p className="mt-6 text-muted-foreground">لا يوجد خريجون.</p>}
  </section>;
}
function Row({ busy, onEdit, onDelete }: { g: unknown; busy: boolean; onEdit: () => void; onDelete: () => void }) {
  return <div className="mt-2 flex gap-2"><Button type="button" size="sm" variant="outline" disabled={busy} onClick={onEdit}><Pencil />تعديل</Button><Button type="button" size="sm" variant="destructive" disabled={busy} onClick={onDelete}><Trash2 />حذف</Button></div>;
}
