import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getSupervisorAccount } from '@/lib/supervisor.functions';
import { useSupervisorSession } from './supervisor-session';
export function SupervisorNavigation() {
  const { user, ready } = useSupervisorSession();
  const account = useServerFn(getSupervisorAccount);
  const { data } = useQuery({ queryKey: ['supervisor-account'], queryFn: () => account(), enabled: ready && !!user, retry: false });
  return data?.approved && user ? <Link to="/admin" className="rounded-full border border-primary/40 px-3 py-1.5 text-primary">لوحة التحكم</Link> : <Link to="/auth" className="rounded-full px-3 py-1.5 text-primary">دخول المشرف</Link>;
}
