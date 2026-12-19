import collegeLogo from "@/assets/college-transparent.png.asset.json";
import { SupervisorNavigation } from "@/components/supervisor-navigation";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { ProjectFilters } from "@/lib/captured-projects";
import { filterCatalog } from "@/lib/project-management";
import { catalogOptions, publicDocumentsOptions } from "@/lib/project-query";
import { graduatesOptions } from "@/lib/admin-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProjectCards } from "@/components/project-catalog";
import { GraduateCards } from "@/components/public-directory";
import capturedCSS from "../styles/pages/search.css?raw";

export const Route = createFileRoute("/search")({
  head: () => ({ meta: [{"title": "البحث المتقدم | كلية التربية - جامعة بني وليد"}, {"name": "description", "content": "البحث المتقدم بكلية التربية بجامعة بني وليد."}, {"property": "og:title", "content": "البحث المتقدم | كلية التربية - جامعة بني وليد"}, {"property": "og:description", "content": "البحث المتقدم بكلية التربية بجامعة بني وليد."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  staticData: { importedDocument: { html: { "dir": "rtl", "lang": "ar" }, body: {  } } },
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(catalogOptions), context.queryClient.ensureQueryData(publicDocumentsOptions), context.queryClient.ensureQueryData(graduatesOptions)]); },
  errorComponent: ({ error }) => <p role="alert" className="p-8">{error instanceof Error ? error.message : 'تعذر تحميل الصفحة.'}</p>,
  notFoundComponent: () => <p className="p-8">الصفحة غير موجودة.</p>,
  component: Index,
});

function Index() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [filters, setFilters] = useState<ProjectFilters>({});
  const { data: projects } = useSuspenseQuery(catalogOptions);
  const { data: graduates } = useSuspenseQuery(graduatesOptions);
  const results = filterCatalog(projects, filters);
  const graduateResults = graduates.filter(g => (!filters.dept || g.department === filters.dept) && (!filters.year || g.graduation_year === filters.year) && (!filters.semester || g.managed_projects?.semester === filters.semester) && `${g.full_name} ${g.project_title} ${g.department} ${g.managed_projects?.supervisor ?? ''}`.includes(filters.q ?? '') && g.full_name.includes(filters.student ?? '') && g.project_title.includes(filters.keywords ?? '') && (g.managed_projects?.supervisor ?? '').includes(filters.supervisor ?? ''));

  return (
    <>
      <style>{capturedCSS}</style>
      <header className={"sticky top-0 z-40 \x62order-b \x62g-background/\x390 \x62ackdrop-blur"}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link className="flex items-center gap-3" to="/">
            <img className="h-12 w-12 shrink-0 object-contain" src={collegeLogo.url} width={48} height={48} alt="شعار كلية التربية - جامعة بني وليد" />
            <span className="leading-tight">
              <span className="block font-bold text-lg text-foreground">كلية التربية</span>
              <span className="block text-xs text-muted-foreground">جامعة بني وليد</span>
            </span>
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm">
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/">الرئيسية</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/students">مشاريع التخرج</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/graduates">الخريجين</Link>
            <Link className={"rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground \x62g-secondary !text-primary font-semibold"} aria-current="page" to="/search">البحث المتقدم</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/stats">إحصائيات الكلية</Link>
            <SupervisorNavigation />
          </nav>
        </div>
      </header>
      <main className="min-h-screen" data-ready={ready}>
        <section className={"\x62order-b \x62g-secondary/\x360"}>
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h1 className="font-bold text-4xl text-primary md:text-5xl">البحث المتقدم</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">ابحث في مشاريع التخرج وسجلات الخريجين بشرط واحد أو بعدة شروط مجتمعة.</p>
          </div>
        </section>
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className={"grid gap-3 rounded-xl \x62order \x62g-card p-5 sm:grid-cols-2 lg:grid-cols-3"}>
            <label className="block text-sm sm:col-span-2 lg:col-span-3">
              <span className="mb-1 block font-medium text-foreground">كلمة عامة (عنوان، اسم، رقم دراسي...)</span>
              <input className={"w-full rounded-lg \x62order bg-background px-3 py-2 text-sm text-foreground \x66ocus:\x6futline-none \x66ocus:\x72ing-2 \x66ocus:\x72ing-ring"} placeholder="مثال: د. خالد، التعلم النشط، 2019001" type="search" value={filters.q ?? ""} onChange={event => setFilters(prev => ({ ...prev, q: event.target.value }))} />
            </label>
            <label className="block text-sm" id="bb-customSelect-4HQrp-label">
              <span className="mb-1 block font-medium text-foreground">القسم</span>
              <div>
                <select className={"w-full rounded-lg \x62order bg-background px-3 py-2 text-sm text-foreground \x66ocus:\x6futline-none \x66ocus:\x72ing-2 \x66ocus:\x72ing-ring"} value={filters.dept ?? ""} onChange={event => setFilters(prev => ({ ...prev, dept: event.target.value }))}>
                  <option value="">كل الأقسام</option>{[...new Set(projects.map(p => p.department))].sort().map(d => <option key={d}>{d}</option>)}</select>
              </div>
            </label>
            <label className="block text-sm" id="bb-customSelect-E7JPM-label">
              <span className="mb-1 block font-medium text-foreground">سنة التخرج</span>
              <div>
                <select className={"w-full rounded-lg \x62order bg-background px-3 py-2 text-sm text-foreground \x66ocus:\x6futline-none \x66ocus:\x72ing-2 \x66ocus:\x72ing-ring"} value={filters.year ?? ""} onChange={event => setFilters(prev => ({ ...prev, year: event.target.value }))}>
                  <option value="">كل السنوات</option>{[...new Set([...projects.map(p => p.year), ...graduates.map(g => g.graduation_year)].filter(Boolean))].sort().reverse().map(y => <option key={y}>{y}</option>)}</select>
              </div>
            </label>
            <label className="block text-sm" id="bb-customSelect-hdlse-label">
              <span className="mb-1 block font-medium text-foreground">الفصل الدراسي</span>
              <div>
                <select className={"w-full rounded-lg \x62order bg-background px-3 py-2 text-sm text-foreground \x66ocus:\x6futline-none \x66ocus:\x72ing-2 \x66ocus:\x72ing-ring"} value={filters.semester ?? ""} onChange={event => setFilters(prev => ({ ...prev, semester: event.target.value }))}>
                  <option value="">كل الفصول</option>{[...new Set(projects.map(p => p.semester).filter(Boolean))].sort().map(v => <option key={v}>{v}</option>)}</select>
              </div>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-foreground">المشرف</span>
              <input className={"w-full rounded-lg \x62order bg-background px-3 py-2 text-sm text-foreground \x66ocus:\x6futline-none \x66ocus:\x72ing-2 \x66ocus:\x72ing-ring"} list="supervisors" placeholder="اسم المشرف" value={filters.supervisor ?? ""} onChange={event => setFilters(prev => ({ ...prev, supervisor: event.target.value }))} />
              <datalist id="supervisors">{[...new Set(projects.map(p => p.supervisor).filter(Boolean))].map(v => <option key={v} value={v} />)}</datalist>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-foreground">اسم الطالب أو رقمه الدراسي</span>
              <input className={"w-full rounded-lg \x62order bg-background px-3 py-2 text-sm text-foreground \x66ocus:\x6futline-none \x66ocus:\x72ing-2 \x66ocus:\x72ing-ring"} placeholder="اسم الطالب" value={filters.student ?? ""} onChange={event => setFilters(prev => ({ ...prev, student: event.target.value }))} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-foreground">الكلمات المفتاحية</span>
              <input className={"w-full rounded-lg \x62order bg-background px-3 py-2 text-sm text-foreground \x66ocus:\x6futline-none \x66ocus:\x72ing-2 \x66ocus:\x72ing-ring"} placeholder="مثال: التحصيل الدراسي" value={filters.keywords ?? ""} onChange={event => setFilters(prev => ({ ...prev, keywords: event.target.value }))} />
            </label>
          </div>
          <div className="mt-8"><h2 className="text-2xl font-bold">مشاريع التخرج ({results.length})</h2><ProjectCards projects={results} />{!results.length && <p className="mt-6 text-muted-foreground">لا توجد مشاريع مطابقة.</p>}<h2 className="mt-8 text-2xl font-bold">الخريجون ({graduateResults.length})</h2><GraduateCards graduates={graduateResults} />{!graduateResults.length && <p className="mt-6 text-muted-foreground">لا توجد سجلات خريجين مطابقة.</p>}</div>
        </div>
      </main>
      <footer className={"mt-20 \x62g-primary text-primary-foreground"}>
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm">
          <p className={"mb-6 rounded-xl \x62order \x62order-gold/\x360 \x62g-primary-foreground/\x310 p-5 text-base leading-relaxed"}>تم تصميم وتطوير هذه المنصة بواسطة الطالبة: آية الأمين البوسيفي</p>
          <p className="font-bold text-lg">كلية التربية - جامعة بني وليد</p>
          <p className="mt-1 opacity-90">منصة مشاريع التخرج والخريجين © 2026</p>
          <p className="mt-1 opacity-90">تحت إشراف أ. تجديده الحوسين الهادي</p>
          <p className="mt-2 opacity-80">بني وليد - ليبيا</p>
          <Link className="mt-3 inline-block text-xs underline opacity-70" to="/auth">دخول المشرف</Link>
        </div>
      </footer>
    </>
  );
}
