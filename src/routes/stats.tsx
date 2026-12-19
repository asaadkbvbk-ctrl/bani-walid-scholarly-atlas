import collegeLogo from "@/assets/college-transparent.png.asset.json";
import { SupervisorNavigation } from "@/components/supervisor-navigation";
import { CatalogStatistics } from "@/components/catalog-statistics";
import { statisticsOptions } from "@/lib/project-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import capturedCSS from "../styles/pages/stats.css?raw";

export const Route = createFileRoute("/stats")({
  head: () => ({ meta: [{"title": "إحصائيات الكلية | كلية التربية - جامعة بني وليد"}, {"name": "description", "content": "إحصائيات الكلية بكلية التربية بجامعة بني وليد."}, {"property": "og:title", "content": "إحصائيات الكلية | كلية التربية - جامعة بني وليد"}, {"property": "og:description", "content": "إحصائيات الكلية بكلية التربية بجامعة بني وليد."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  staticData: { importedDocument: { html: { "dir": "rtl", "lang": "ar" }, body: {  } } },
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(statisticsOptions); },
  errorComponent: ({ error }) => <p role="alert" className="p-8">{error instanceof Error ? error.message : 'تعذر تحميل الصفحة.'}</p>,
  notFoundComponent: () => <p className="p-8">الصفحة غير موجودة.</p>,
  component: Index,
});

function Index() {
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
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/search">البحث المتقدم</Link>
            <Link className={"rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground \x62g-secondary !text-primary font-semibold"} aria-current="page" to="/stats">إحصائيات الكلية</Link>
            <SupervisorNavigation />
          </nav>
        </div>
      </header>
      <main className="min-h-screen">
        <section className={"\x62order-b \x62g-secondary/\x360"}>
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h1 className="font-bold text-4xl text-primary md:text-5xl">إحصائيات الكلية</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">مؤشرات محدثة تلقائياً من قاعدة البيانات مع كل إضافة أو تعديل من لوحة التحكم.</p>
          </div>
        </section>
        <div className="mx-auto max-w-6xl px-4 py-10"><CatalogStatistics /></div>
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
