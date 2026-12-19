import collegeLogo from "@/assets/college-transparent.png.asset.json";
import { SupervisorNavigation } from "@/components/supervisor-navigation";
import { ProjectContent } from "@/components/project-catalog";
import { catalogOptions, publicDocumentsOptions } from "@/lib/project-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import capturedCSS from "../styles/pages/projects.443ce1f7-f249-4fec-83e1-3a55a8a8a46b.css?raw";

export const Route = createFileRoute("/projects_/443ce1f7-f249-4fec-83e1-3a55a8a8a46b")({
  head: () => ({ meta: [{ title: 'تفاصيل المشروع | كلية التربية' }, { name: 'description', content: 'مشاريع التخرج المنشورة بكلية التربية جامعة بني وليد.' }, { property: 'og:title', content: 'تفاصيل المشروع | كلية التربية' }, { property: 'og:description', content: 'مشاريع التخرج المنشورة بكلية التربية جامعة بني وليد.' }, { property: 'og:type', content: 'article' }, { name: 'twitter:card', content: 'summary' }] }),
  staticData: { importedDocument: { html: { "dir": "rtl", "lang": "ar" }, body: {  } } },
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(catalogOptions), context.queryClient.ensureQueryData(publicDocumentsOptions)]); },
  errorComponent: ({ error }) => <p role="alert" className="p-8">{error instanceof Error ? error.message : 'تعذر تحميل الصفحة.'}</p>,
  notFoundComponent: () => <p className="p-8">الصفحة غير موجودة.</p>,
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(catalogOptions);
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
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/stats">إحصائيات الكلية</Link>
            <SupervisorNavigation />
          </nav>
        </div>
      </header>
      <main className="min-h-screen"><ProjectContent project={data.find(p => p.id === "443ce1f7-f249-4fec-83e1-3a55a8a8a46b")} /></main>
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
