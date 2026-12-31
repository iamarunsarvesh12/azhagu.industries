import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import apiClient from '@/services/apiClient';
import { toast } from 'sonner';

export function ReportsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    apiClient.get('/admin/reports')
      .then(res => setData(res.data))
      .catch(err => {
         if (err.response?.status === 403) toast.error("Access denied");
      });
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Administrative reports." />
      <div className="bg-white p-6 rounded-[var(--radius-md)] border border-[#E2E8F0]">
        {data ? <pre>{JSON.stringify(data, null, 2)}</pre> : <p>Loading or restricted...</p>}
      </div>
    </div>
  );
}
