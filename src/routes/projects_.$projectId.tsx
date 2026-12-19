import collegeLogo from "@/assets/college-transparent.png.asset.json";
import { SupervisorNavigation } from "@/components/supervisor-navigation";
import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { catalogOptions, publicDocumentsOptions } from '@/lib/project-query';
import { ProjectContent } from '@/components/project-catalog';
export const Route = createFileRoute('/projects_/$projectId')({
  staticData: { importedDocument: { html: { dir: 'rtl', lang: 'ar' } } },
  loader: async ({ context }) => { const data = await context.queryClient.ensureQueryData(catalogOptions); await context.queryClient.ensureQueryData(publicDocumentsOptions); return data; },
  errorComponent: ({ error }) => <p role="alert" className="p-8">{error instanceof Error ? error.message : 'تعذر تحميل الصفحة.'}</p>,
  notFoundComponent: () => <p className="p-8">الصفحة غير موجودة.</p>,

  head: ({ loaderData, params }) => {
    const project = loaderData?.find(p => p.id === params.projectId);
    const title = `${project?.title ?? 'المشروع غير متاح'} | كلية التربية - جامعة بني وليد`;
    const description = project?.summary || 'تفاصيل مشاريع التخرج بكلية التربية جامعة بني وليد.';
    return { meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'article' }, { name: 'twitter:card', content: 'summary' }] };
  },
  component: Project,
});
function Project() {
  const { data } = useSuspenseQuery(catalogOptions);
  const { projectId } = Route.useParams();
  return <><header className="border-b"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4"><Link to="/" className="flex items-center gap-3"><img src={collegeLogo.url} width={48} height={48} className="h-12 w-12 shrink-0 object-contain" alt="شعار كلية التربية" /><span className="font-bold">كلية التربية · جامعة بني وليد</span></Link><nav className="flex gap-4"><Link to="/students">مشاريع التخرج</Link><SupervisorNavigation /></nav></div></header><main className="min-h-screen"><ProjectContent project={data.find(p => p.id === projectId)} /></main></>;
}