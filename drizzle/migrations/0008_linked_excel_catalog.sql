ALTER TABLE public.managed_projects ADD COLUMN IF NOT EXISTS supervisor text NOT NULL DEFAULT '';
ALTER TABLE public.graduates ADD COLUMN IF NOT EXISTS project_id uuid REFERENCES public.managed_projects(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS graduates_project_id_idx ON public.graduates(project_id);
DROP POLICY "Read graduates" ON public.graduates;
DROP POLICY "Supervisors manage graduates" ON public.graduates;
DROP POLICY "Read project catalog" ON public.managed_projects;
DROP POLICY "Supervisors organize projects" ON public.managed_projects;
DROP POLICY "Supervisors manage documents" ON public.project_documents;
CREATE POLICY "Public graduates" ON public.graduates FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public active projects" ON public.managed_projects FOR SELECT TO anon USING (NOT deleted);
CREATE POLICY "Authenticated project reading" ON public.managed_projects FOR SELECT TO authenticated USING (NOT deleted OR (select public.has_role((select auth.uid()),'supervisor')) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Public project document metadata" ON public.project_documents FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.managed_projects p WHERE p.id=project_id AND NOT p.deleted));
GRANT SELECT ON public.project_documents TO anon;
DO $$ DECLARE t text; permission text := '(select public.has_role((select auth.uid()),''supervisor'')) OR (select public.has_role((select auth.uid()),''admin''))'; BEGIN
FOREACH t IN ARRAY ARRAY['graduates','managed_projects','project_documents'] LOOP
EXECUTE format('CREATE POLICY "Supervisors insert" ON public.%I FOR INSERT TO authenticated WITH CHECK (%s)',t,permission);
EXECUTE format('CREATE POLICY "Supervisors update" ON public.%I FOR UPDATE TO authenticated USING (%s) WITH CHECK (%s)',t,permission,permission);
EXECUTE format('CREATE POLICY "Supervisors delete" ON public.%I FOR DELETE TO authenticated USING (%s)',t,permission);
END LOOP; END $$;
CREATE OR REPLACE FUNCTION public.import_project_catalog(_groups jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE item jsonb; student text; pid uuid; pc integer := 0; gc integer := 0;
BEGIN
IF NOT (public.has_role(auth.uid(),'supervisor') OR public.has_role(auth.uid(),'admin')) THEN RAISE EXCEPTION 'Supervisors only'; END IF;
IF jsonb_typeof(_groups) <> 'array' OR jsonb_array_length(_groups) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Invalid import'; END IF;
PERFORM pg_advisory_xact_lock(hashtext('project_catalog_import'));
FOR item IN SELECT value FROM jsonb_array_elements(_groups) LOOP
IF length(trim(item->>'title')) NOT BETWEEN 1 AND 300 OR length(trim(item->>'department')) NOT BETWEEN 1 AND 120 OR jsonb_typeof(item->'students') <> 'array' OR jsonb_array_length(item->'students') NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Invalid project'; END IF;
SELECT id INTO pid FROM public.managed_projects WHERE NOT deleted AND title=item->>'title' AND department=item->>'department' AND year=coalesce(item->>'year','') AND semester=coalesce(item->>'semester','') AND supervisor=coalesce(item->>'supervisor','') ORDER BY id LIMIT 1;
IF pid IS NULL THEN
INSERT INTO public.managed_projects(title,department,year,semester,supervisor,people) VALUES(item->>'title',item->>'department',coalesce(item->>'year',''),coalesce(item->>'semester',''),coalesce(item->>'supervisor',''),array_to_string(ARRAY(SELECT jsonb_array_elements_text(item->'students')),'، ')) RETURNING id INTO pid;
pc := pc+1;
END IF;
FOR student IN SELECT jsonb_array_elements_text(item->'students') LOOP
IF length(trim(student)) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Invalid student'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.graduates WHERE project_id=pid AND full_name=student) THEN
INSERT INTO public.graduates(full_name,department,graduation_year,project_title,project_id) VALUES(student,item->>'department',coalesce(item->>'year',''),item->>'title',pid); gc:=gc+1;
END IF;
END LOOP;
UPDATE public.managed_projects SET people=(SELECT string_agg(full_name,'، ' ORDER BY created_at,id) FROM public.graduates WHERE project_id=pid),updated_at=now() WHERE id=pid;
END LOOP;
RETURN jsonb_build_object('projects',pc,'graduates',gc);
END $$;
REVOKE ALL ON FUNCTION public.import_project_catalog(jsonb) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.import_project_catalog(jsonb) TO authenticated,service_role;