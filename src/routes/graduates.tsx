import collegeLogo from "@/assets/college-transparent.png.asset.json";
import { SupervisorNavigation } from "@/components/supervisor-navigation";
import { GraduatesDirectory } from '@/components/public-directory';
import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { catalogOptions, publicDocumentsOptions } from "@/lib/project-query";
import { graduatesOptions } from "@/lib/admin-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProjectCards } from "@/components/project-catalog";
import capturedCSS from "../styles/pages/graduates.css?raw";

export const Route = createFileRoute("/graduates")({
  head: () => ({ meta: [{"title": "دليل الخريجين | كلية التربية - جامعة بني وليد"}, {"name": "description", "content": "دليل الخريجين بكلية التربية بجامعة بني وليد."}, {"property": "og:title", "content": "دليل الخريجين | كلية التربية - جامعة بني وليد"}, {"property": "og:description", "content": "دليل الخريجين بكلية التربية بجامعة بني وليد."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  staticData: { importedDocument: { html: { "dir": "rtl", "lang": "ar" }, body: {  } } },
  validateSearch: (search: Record<string, unknown>): { dept?: string | undefined; q?: string | undefined } => ({ dept: typeof search['dept'] === "string" ? search['dept'] : undefined, q: typeof search['q'] === "string" ? search['q'] : undefined }),
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(catalogOptions), context.queryClient.ensureQueryData(publicDocumentsOptions), context.queryClient.ensureQueryData(graduatesOptions)]); },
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
  const { data: projects } = useSuspenseQuery(catalogOptions);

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
            <Link className={"rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground \x62g-secondary !text-primary font-semibold"} aria-current="page" to="/graduates">الخريجين</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/search">البحث المتقدم</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/stats">إحصائيات الكلية</Link>
            <SupervisorNavigation />
          </nav>
        </div>
      </header>
      <main className="min-h-screen" data-ready={ready}>
        <section className={"\x62order-b \x62g-secondary/\x360"}>
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h1 className="font-bold text-4xl text-primary md:text-5xl">دليل الخريجين</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">سجلات خريجي الكلية المرتبطة بمشاريع تخرجهم. ابحث بالاسم أو الرقم الدراسي، أو صفِّ حسب القسم والسنة والفصل.</p>
          </div>
        </section>
        <GraduatesDirectory department={department} query={search['q'] ?? ''} onChange={filters => navigate({ search: filters, resetScroll: false })} />
        <section className="mx-auto max-w-6xl px-4 py-8"><h2 className="text-2xl font-bold">مشاريع الخريجين</h2><ProjectCards projects={projects.filter(p => (!department || p.department === department) && `${p.title} ${p.people}`.includes(search['q'] ?? ''))} />{!projects.length && <p className="mt-4 text-muted-foreground">لا توجد مشاريع حالياً.</p>}</section>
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
