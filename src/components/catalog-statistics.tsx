import { useSuspenseQuery } from '@tanstack/react-query';
import { statisticsOptions } from '@/lib/project-query';
export function CatalogTotals() {
  const { data } = useSuspenseQuery(statisticsOptions);
  return <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{([['مشاريع', data.projects], ['خريج', data.graduates], ['قسم مشارك', data.departments], ['ملف PDF متاح', data.pdfs]] as const).map(([label, value]) => <div key={label} className="rounded-xl border border-t-4 border-t-gold bg-card p-5 text-center shadow-lift"><div className="font-sans text-4xl font-bold text-primary">{value}</div><div className="mt-2 font-semibold">{label}</div></div>)}</div>;
}
export function CatalogStatistics() {
  const { data } = useSuspenseQuery(statisticsOptions);
  const charts = [['مشاريع التخرج حسب القسم', data.by_department], ['مشاريع التخرج حسب السنة', data.by_year], ['مشاريع التخرج حسب الفصل', data.by_semester], ['الخريجون حسب سنة التخرج', data.graduates_by_year], ['الخريجون حسب القسم', data.graduates_by_department]] as const;
  return <><CatalogTotals /><div className="mt-10 grid gap-6 lg:grid-cols-2">{charts.map(([title, rows]) => <section key={title} className="rounded-xl border bg-card p-6"><h2 className="text-xl font-bold">{title}</h2><div className="mt-4 space-y-3">{rows.map(row => <div key={row.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 text-sm"><span>{row.label}</span><strong>{row.count}</strong><progress aria-label={`${title}: ${row.label}`} value={row.count} max={Math.max(1, ...rows.map(r => r.count))} className="col-span-2 h-3 w-full accent-primary" /></div>)}{!rows.length && <p className="text-muted-foreground">لا توجد بيانات بعد.</p>}</div></section>)}</div></>;
}
