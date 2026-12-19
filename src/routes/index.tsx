import collegeLogo from "@/assets/college-transparent.png.asset.json";
import { SupervisorNavigation } from "@/components/supervisor-navigation";
import { PublicDownloads } from '@/components/public-directory';
import { Link, createFileRoute } from "@tanstack/react-router";
import heroBackground from "@/assets/hero-background.jpg.asset.json";
import { useRef, useState } from "react";
import { catalogOptions, publicDocumentsOptions, statisticsOptions } from "@/lib/project-query";
import { ProjectCards } from "@/components/project-catalog";
import { CatalogTotals } from "@/components/catalog-statistics";
import capturedCSS from "../styles/site.css?raw";
import { useSuspenseQuery } from '@tanstack/react-query';
import { platformOptions } from '@/lib/platform-query';
import { GuideDownload } from '@/components/guide-download';



export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "منصة مشاريع التخرج والخريجين | كلية التربية - جامعة بني وليد" },
    { name: "description", content: "مشاريع التخرج وبيانات الخريجين وأقسام كلية التربية بجامعة بني وليد." },
    { property: "og:title", content: "منصة مشاريع التخرج والخريجين | جامعة بني وليد" },
    { property: "og:description", content: "مشاريع التخرج وبيانات الخريجين وأقسام كلية التربية بجامعة بني وليد." },
    { property: "og:type", content: "website" },
    { property: "og:image", content: "https://bani-walid-scholarly-atlas.lovable.app/og-image.png" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: "https://bani-walid-scholarly-atlas.lovable.app/og-image.png" },
  ] }),
  staticData: { importedDocument: { html: { "dir": "rtl", "lang": "ar" }, body: {  } } },
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(platformOptions), context.queryClient.ensureQueryData(catalogOptions), context.queryClient.ensureQueryData(publicDocumentsOptions), context.queryClient.ensureQueryData(statisticsOptions)]); },
  errorComponent: ({ error }) => <p role="alert" className="p-8">{error instanceof Error ? error.message : 'تعذر تحميل الصفحة.'}</p>,
  notFoundComponent: () => <p className="p-8">الصفحة غير موجودة.</p>,
  component: Index,
});

function Index() {
  const { data: settings } = useSuspenseQuery(platformOptions);
  const { data: searchableProjects } = useSuspenseQuery(catalogOptions);
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const results = searchableProjects.filter(project =>
    `${project.title} ${project.department} ${project.people} ${project.semester} ${project.year}`.includes(query.trim()),
  );
  return (
    <>
      <style>{capturedCSS}</style>
      <header className={"sticky top-0 z-40 \x62order-b \x62g-background/\x390 \x62ackdrop-blur"}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link className="flex items-center gap-3" aria-current="page" to="/">
            <img className="h-12 w-12 shrink-0 object-contain" src={collegeLogo.url} width={48} height={48} alt="شعار كلية التربية - جامعة بني وليد" />
            <span className="leading-tight">
              <span className="block font-bold text-lg text-foreground">{settings.college_name}</span>
              <span className="block text-xs text-muted-foreground">{settings.university_name}</span>
            </span>
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm">
            <Link className={"rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground \x62g-secondary !text-primary font-semibold"} aria-current="page" to="/">الرئيسية</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/students">مشاريع التخرج</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/graduates">الخريجين</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/search">البحث المتقدم</Link>
            <Link className="rounded-full px-3 py-1.5 text-muted-foreground transition hover:text-foreground" to="/stats">إحصائيات الكلية</Link>
            <SupervisorNavigation />
          </nav>
        </div>
      </header>
      <main className="min-h-screen">
        <section className="relative z-20">
          <div className="absolute inset-0 overflow-hidden">
            <img className="h-full w-full object-cover" src={heroBackground.url} alt="خلفية منصة مشاريع التخرج" width="1600" height="900" />
            <div className="hero-overlay absolute inset-0" />
          </div>
          <div className="relative mx-auto max-w-6xl px-4 py-10 md:py-16">
            <p className="text-sm font-semibold text-gold">{settings.college_name} - {settings.university_name}</p>
            <h1 className={"mt-3 max-w-3xl \x66ont-display text-4xl leading-tight text-primary-foreground md:text-5xl"}>{settings.platform_name}</h1>
            <p className="mt-5 max-w-2xl text-xl font-bold text-primary-foreground">{settings.welcome_text}</p>
            <p className={"mt-2 max-w-2xl text-lg leading-loose \x74ext-primary-foreground/\x385"}>{settings.introduction}</p>
            <div className="relative mt-8 max-w-2xl" onKeyDown={event => {
              if (event.key === "Escape") {
                setQuery("");
                searchInput.current?.focus();
              }
            }}>
              <label className={"\x73r-only"} htmlFor="quick-search">البحث السريع</label>
              <div className={"flex items-center gap-2 rounded-xl \x62g-card p-2 \x73hadow-lift"}>
                <svg className="mr-2 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input className={"w-full bg-transparent px-2 py-2 text-foreground \x70laceholder:\x74ext-muted-foreground \x66ocus:\x6futline-none"} ref={searchInput} id="quick-search" type="search" placeholder="ابحث بعنوان المشروع، اسم الطالب، المشرف، أو القسم..." value={query} onChange={event => setQuery(event.target.value)} aria-expanded={Boolean(query.trim())} aria-controls="quick-search-results" />
              </div>
              {query.trim() && <div id="quick-search-results" className="absolute inset-x-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-xl border bg-popover shadow-lift" aria-live="polite">
                {results.length ? <ul className="divide-y">{results.map(project => <li key={project.id}>
                  <Link className="block p-4 transition hover:bg-secondary" to="/projects/$projectId" params={{ projectId: project.id }}>
                    <span className="text-xs font-semibold text-primary">{project.department}</span>
                    <p className="font-semibold text-popover-foreground">{project.title}</p>
                    <p className="text-sm text-muted-foreground">{project.people}</p>
                  </Link>
                </li>)}</ul> : <p className="p-4 text-sm text-muted-foreground">لا توجد نتائج مطابقة لعبارة «{query}».</p>}
              </div>}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link className={"rounded-lg \x62g-gold px-5 py-3 font-semibold text-gold-foreground"} to="/students">تصفّح جميع المشاريع</Link>
              <GuideDownload url={settings.guide_url} />
            </div>
          </div>
        </section>
        <section className="relative z-30 mx-auto mt-8 max-w-6xl px-4"><CatalogTotals /></section>
        <ImportedSection />
        <ImportedSection2 />
        <ImportedSection3 />
      <PublicDownloads />
      </main>
      <footer className={"mt-20 \x62g-primary text-primary-foreground"}>
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm">
          <p className={"mb-6 rounded-xl \x62order \x62order-gold/\x360 \x62g-primary-foreground/\x310 p-5 text-base leading-relaxed"}>تم تصميم وتطوير هذه المنصة بواسطة الطالبة: {settings.author_name}</p>
          <p className="font-bold text-lg">{settings.college_name} - {settings.university_name}</p>
          <p className="mt-1 opacity-90">منصة مشاريع التخرج والخريجين © 2026</p>
          <p className="mt-1 opacity-90">تحت إشراف {settings.supervisor_name}</p>
          <p className="mt-2 opacity-80">{settings.location}</p>
          <Link className="mt-3 inline-block text-xs underline opacity-70" to="/auth">دخول المشرف</Link>
        </div>
      </footer>
    </>
  );
}

function ImportedSection() {
  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 pt-16 md:grid-cols-2">
      <div className={"rounded-xl \x62order \x62g-card p-6 \x73hadow-soft"}>
        <h2 className="font-bold text-2xl text-primary">تعريف المنصة</h2>
        <p className="mt-3 text-base leading-loose text-foreground">منصة إلكترونية تهدف إلى تنظيم وحفظ بيانات خريجي كلية التربية ومشاريع تخرجهم، وإتاحتها بطريقة سهلة وموثوقة. وتوفّر المنصة قاعدة بيانات موحّدة تساعد على الوصول إلى المعلومات، ومتابعة المشاريع، وإبراز نتاج الطلبة العلمي، بما يدعم التواصل مع الخريجين والاستفادة من خبراتهم ومشاريعهم.</p>
      </div>
      <div className={"rounded-xl \x62order \x62g-card p-6 \x73hadow-soft"}>
        <h2 className="font-bold text-2xl text-primary">أهداف المنصة</h2>
        <ul className={"mt-3 \x73pace-y-2 text-base leading-relaxed text-foreground"}>
          <li className="flex gap-2"><span className={"mt-2 h-2 w-2 shrink-0 rounded-full \x62g-gold"} />إنشاء قاعدة بيانات محدثة ومنظمة للخريجين.</li>
          <li className="flex gap-2"><span className={"mt-2 h-2 w-2 shrink-0 rounded-full \x62g-gold"} />حفظ مشاريع التخرج وتصنيفها حسب التخصص والفصل الدراسي.</li>
          <li className="flex gap-2"><span className={"mt-2 h-2 w-2 shrink-0 rounded-full \x62g-gold"} />تسهيل البحث عن بيانات الخريجين والمشاريع والوصول إليها.</li>
          <li className="flex gap-2"><span className={"mt-2 h-2 w-2 shrink-0 rounded-full \x62g-gold"} />إبراز إنجازات الطلبة وتشجيع تبادل المعرفة والأفكار.</li>
          <li className="flex gap-2"><span className={"mt-2 h-2 w-2 shrink-0 rounded-full \x62g-gold"} />دعم التواصل بين المؤسسة وخريجيها.</li>
          <li className="flex gap-2"><span className={"mt-2 h-2 w-2 shrink-0 rounded-full \x62g-gold"} />توفير معلومات موثوقة تساعد في إعداد التقارير والتخطيط والتطوير.</li>
        </ul>
      </div>
    </section>
  );
}

function ImportedSection2() {
  const { data } = useSuspenseQuery(statisticsOptions);
  return (
    <section className="mx-auto max-w-6xl px-4 pt-16">
      <h2 className="font-bold text-3xl text-foreground">أقسام الكلية</h2>
      <p className="mt-2 text-muted-foreground">اختر القسم لعرض مشاريع طلابه فقط.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{data.by_department.filter(d => d.count > 0).map(d => <article key={d.label} className="flex flex-col justify-between rounded-lg border bg-card p-4 shadow-soft"><span className="font-semibold leading-snug">{d.label}</span><span className="mt-3 text-sm text-primary">{d.count} مشروع</span><Link className="mt-3 rounded-md border px-3 py-2 text-center text-sm" to="/students" search={{ dept: d.label }} aria-label={`بحث في ${d.label}`}>بحث</Link></article>)}</div>
    </section>
  );
}

function ImportedSection3() {
  const { data: projects } = useSuspenseQuery(catalogOptions);
  return <section className="mx-auto max-w-6xl px-4 pt-16"><div className="flex flex-wrap justify-between gap-3"><h2 className="text-3xl font-bold">أرشيف مشاريع التخرج</h2><Link to="/students" className="text-primary underline">عرض جميع المشاريع</Link></div><ProjectCards projects={projects.slice(0, 6)} />{!projects.length && <p className="mt-6 text-muted-foreground">لا توجد مشاريع حالياً.</p>}</section>;
}
