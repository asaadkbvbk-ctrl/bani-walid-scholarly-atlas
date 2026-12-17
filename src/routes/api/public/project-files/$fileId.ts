import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { attachment } from '@/lib/public-file';
export const Route = createFileRoute('/api/public/project-files/$fileId')({
  server: { handlers: { GET: async ({ params }) => {
    const id = z.string().uuid().safeParse(params.fileId);
    if (!id.success) return new Response('Not found', { status: 404 });
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: file } = await supabaseAdmin.from('project_documents').select('name,path,mime,project_id').eq('id', id.data).maybeSingle();
    if (!file) return new Response('Not found', { status: 404 });
    const { data: project } = await supabaseAdmin.from('managed_projects').select('id').eq('id', file.project_id).eq('deleted', false).maybeSingle();
    if (!project) return new Response('Not found', { status: 404 });
    const { data: blob } = await supabaseAdmin.storage.from('project-documents').download(file.path);
    if (!blob) return new Response('Not found', { status: 404 });
    return attachment(await blob.arrayBuffer(), file.name, file.mime);
  } } },
});
