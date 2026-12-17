/**
 * Filters for the employee list live in the URL (?q=&dept=&status=&page=&sort=).
 * So a filtered view can be bookmarked or shared, and the browser Back button undoes a filter.
 */
import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

export function useEmployeeFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(
    () => ({
      q: params.get('q') ?? '',
      dept: params.get('dept') ?? '',
      status: ['ALLOWED', 'NOT_ALLOWED'].includes(params.get('status') ?? '') ? params.get('status') : 'ALL',
      page: Math.max(0, Number(params.get('page') ?? 0) || 0),
      sort: params.get('sort') ?? 'name,asc',
    }),
    [params],
  )

  /** Changes some filters. Any change other than the page number goes back to page 1. */
  const update = useCallback(
    patch => {
      setParams(
        prev => {
          const next = new URLSearchParams(prev)
          const resetPage = Object.keys(patch).some(k => k !== 'page')
          for (const [k, v] of Object.entries(patch)) {
            if (v === '' || v === 'ALL' || (k === 'page' && v === 0) || (k === 'sort' && v === 'name,asc'))
              next.delete(k)
            else next.set(k, String(v))
          }
          if (resetPage) next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  /** Reads and clears one-off URL actions: ?add=1, ?view=<id>, ?edit=<id>. */
  const action = useMemo(
    () => ({
      add: params.get('add') === '1',
      view: Number(params.get('view')) || null,
      edit: Number(params.get('edit')) || null,
    }),
    [params],
  )
  const setAction = useCallback(
    a => {
      setParams(prev => {
        const next = new URLSearchParams(prev)
        ;['add', 'view', 'edit'].forEach(k => next.delete(k))
        if (a.add) next.set('add', '1')
        if (a.view) next.set('view', String(a.view))
        if (a.edit) next.set('edit', String(a.edit))
        return next
      })
    },
    [setParams],
  )

  return { filters, update, action, setAction }
}
