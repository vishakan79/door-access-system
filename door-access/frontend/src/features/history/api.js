/** Access history (AccessLogController.java). */
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { http } from '@/utils/http'
import { browserZone } from '@/utils/format'

export const useAccessLogs = q =>
  useQuery({
    queryKey: ['access-logs', q],
    queryFn: () => http.get('/access-logs', { ...q }),
    placeholderData: keepPreviousData,
  })

/** Attempts, granted and denied today (the browser sends its time zone so "today" matches the admin's). */
export const useAccessStats = () =>
  useQuery({
    queryKey: ['access-logs', 'stats'],
    queryFn: () => http.get('/access-logs/stats', { zone: browserZone() }),
  })
