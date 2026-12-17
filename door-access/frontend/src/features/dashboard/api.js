/** Dashboard data (DashboardController.java). One request returns everything the page shows. */
import { useQuery } from '@tanstack/react-query'
import { http } from '@/utils/http'
import { browserZone } from '@/utils/format'

export const useDashboard = () =>
  useQuery({
    queryKey: ['dashboard'],
    queryFn: () => http.get('/dashboard/summary', { zone: browserZone() }),
    refetchInterval: 30_000, // keeps "recent attempts" fresh while the dashboard is open
  })
