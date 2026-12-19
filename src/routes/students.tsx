import collegeLogo from "@/assets/college-transparent.png.asset.json";
import { SupervisorNavigation } from "@/components/supervisor-navigation";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { filterCatalog } from "@/lib/project-management";
import { catalogOptions, publicDocumentsOptions } from "@/lib/project-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProjectCards } from "@/components/project-catalog";
import capturedCSS from "../styles/pages/students.css?raw";

export const Route = createFileRoute("/students")({
  head: () => ({ meta: [{"title": "مشاريع الطلاب | كلية التربية - جامعة بني وليد"}, {"name": "description", "content": "مشاريع الطلاب بكلية التربية بجامعة بني وليد."}, {"property": "og:title", "content": "مشاريع الطلاب | كلية التربية - جامعة بني وليد"}, {"property": "og:description", "content": "مشاريع الطلاب بكلية التربية بجامعة بني وليد."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  staticData: { importedDocument: { html: { "dir": "rtl", "lang": "ar" }, body: {  } } },
  validateSearch: (search: Record<string, unknown>): { dept?: string | undefined; q?: string | undefined } => ({ dept: typeof search['dept'] === "string" ? search['dept'] : undefined, q: typeof search['q'] === "string" ? search['q'] : undefined }),
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(catalogOptions), context.queryClient.ensureQueryData(publicDocumentsOptions)]); },
  errorComponent: ({ error }) => <p role="alert" className="p-8">{error instanceof Error ? error.message : 'تعذر تحميل الصفحة.'}</p>,
  notFoundComponent: () => <p className="p-8">الصفحة غير موجودة.</p>,
  component: Index,
});

function Index() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const department = search['dept'] ?? "";
  const [query, setQuery] = useState(search['q'] ?? "");
  const { data: projects } = useSuspenseQuery(catalogOptions);
  const visibleProjects = filterCatalog(projects, { dept: department, q: search['q'] });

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
            <Link className={"rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground \x62g-secondary !text-primary font-semibold"} aria-current="page" to="/students">مشاريع التخرج</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/graduates">الخريجين</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/search">البحث المتقدم</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/stats">إحصائيات الكلية</Link>
            <SupervisorNavigation />
          </nav>
        </div>
      </header>
      <main className="min-h-screen" data-ready={ready}>
        <section className={"\x62order-b \x62g-secondary/\x360"}>
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h1 className="font-bold text-4xl text-primary md:text-5xl">مشاريع الطلاب</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">مشاريع التخرج وأبحاث الطلاب في أقسام الكلية الثمانية عشر. اختر القسم لعرض مشاريعه فقط.</p>
          </div>
        </section>
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب القسم">
            <button className={department === "" ? "inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-9 rounded-full border px-3.5 py-1.5 text-sm transition border-primary bg-primary text-primary-foreground font-semibold" : "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-9 rounded-full border border-input px-3.5 py-1.5 text-sm transition bg-card text-foreground hover:border-primary hover:text-primary"} type="button" aria-pressed={department === ""} onClick={() => navigate({ search: prev => ({ ...prev, dept: undefined }) , resetScroll: false })}>جميع الأقسام<span className="mr-1 opacity-75">({projects.length})</span></button>
            {[...new Set(projects.map(p => p.department).filter(Boolean))].sort().map(d => <button key={d} type="button" className={department === d ? "rounded-full border bg-primary px-3 py-2 text-sm text-primary-foreground" : "rounded-full border bg-card px-3 py-2 text-sm"} aria-pressed={department === d} onClick={() => navigate({ search: prev => ({ ...prev, dept: d }), resetScroll: false })}>{d} ({projects.filter(p => p.department === d).length})</button>)}
          </div>
          <h2 className="mt-8 font-bold text-2xl text-foreground">{department || "جميع الأقسام"} <span className="text-base font-normal text-muted-foreground">({visibleProjects.length} مشروع)</span></h2>
          <form className="mt-5 flex flex-wrap gap-2" onSubmit={event => { event.preventDefault(); navigate({ search: prev => ({ ...prev, q: query || undefined }), resetScroll: false }); }}>
            <label className={"\x73r-only"} htmlFor="department-search">بحث في مشاريع التخرج</label>
            <input className={"min-w-0 flex-1 rounded-md \x62order bg-background px-3 py-2 text-foreground"} id="department-search" type="search" placeholder="عنوان المشروع، الطالب، المشرف، أو الرقم الدراسي" value={query} onChange={event => setQuery(event.target.value)} />
            <button className={"inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors \x66ocus-visible:\x6futline-none \x66ocus-visible:\x72ing-1 \x66ocus-visible:\x72ing-ring \x64isabled:\x70ointer-events-none disabled:opacity-50 \x64isabled:\x63ursor-not-allowed [&\x5fsvg]:\x70ointer-events-none [&\x5fsvg]:\x73ize-4 [&\x5fsvg]:\x73hrink-0 \x62g-primary text-primary-foreground \x73hadow \x68over:\x62g-primary/\x390 h-9 px-4 py-2"} type="submit"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></svg>بحث</button>
          {search['q'] && <button type="button" className="rounded-md border bg-background px-4 py-2 text-sm" onClick={() => { setQuery(""); navigate({ search: prev => ({ ...prev, q: undefined }), resetScroll: false }); }}>مسح البحث</button>}
          </form>
          {!visibleProjects.length && <p className="mt-6 text-muted-foreground">لا توجد مشاريع مطابقة حالياً.</p>}
          <ProjectCards projects={visibleProjects} />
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
