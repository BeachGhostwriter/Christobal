import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import ChristobalDashboard from '@/components/dashboard/ChristobalDashboard';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect('/');

  return (
    <ChristobalDashboard
      userName={session.name}
      userRole={session.role}
    />
  );
}
