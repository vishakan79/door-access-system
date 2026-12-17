/**
 * React Query hooks for employees. Components never call the API directly; they use these.
 * Every change invalidates the lists, counts, dashboard and devices so all screens stay in sync.
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { employeesApi } from './api'

export const employeeKeys = {
  all: ['employees'],
  list: q => ['employees', 'list', q],
  counts: q => ['employees', 'counts', q],
  departments: ['employees', 'departments'],
  one: id => ['employees', 'one', id],
}

/** Refreshes everything that shows employee data. */
export function invalidateEmployeeData(qc) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: employeeKeys.all }),
    qc.invalidateQueries({ queryKey: ['dashboard'] }),
    qc.invalidateQueries({ queryKey: ['devices'] }),
  ])
}

/** One page of employees. Keeps the previous page on screen while the next one loads (no flicker). */
export const useEmployees = q =>
  useQuery({ queryKey: employeeKeys.list(q), queryFn: () => employeesApi.list(q), placeholderData: keepPreviousData })

export const useEmployeeCounts = q =>
  useQuery({
    queryKey: employeeKeys.counts(q),
    queryFn: () => employeesApi.counts(q),
    placeholderData: keepPreviousData,
  })

export const useDepartments = () =>
  useQuery({ queryKey: employeeKeys.departments, queryFn: employeesApi.departments, staleTime: 60_000 })

export const useEmployee = id =>
  useQuery({ queryKey: employeeKeys.one(id ?? 0), queryFn: () => employeesApi.get(id), enabled: !!id })

/** Add (no id) or edit (with id) an employee. */
export function useSaveEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }) => (id ? employeesApi.update(id, body) : employeesApi.create(body)),
    onSuccess: saved => {
      qc.setQueryData(employeeKeys.one(saved.id), saved)
      return invalidateEmployeeData(qc)
    },
  })
}

/**
 * Allow or block one employee. Optimistic: the switch flips instantly in every cached list,
 * and rolls back if the server refuses.
 */
export function useSetAccess() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => employeesApi.setAccess(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: employeeKeys.all })
      const snapshot = qc.getQueriesData({ queryKey: employeeKeys.all })
      qc.setQueriesData({ queryKey: employeeKeys.all }, old => {
        if (!old || typeof old !== 'object') return old
        if ('content' in old)
          return { ...old, content: old.content.map(e => (e.id === id ? { ...e, accessStatus: status } : e)) }
        if ('id' in old && old.id === id) return { ...old, accessStatus: status }
        return old
      })
      return { snapshot }
    },
    onError: (_e, _v, ctx) => ctx?.snapshot.forEach(([key, data]) => qc.setQueryData(key, data)),
    onSettled: () => invalidateEmployeeData(qc),
  })
}

export function useSetAccessBulk() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ ids, status }) => employeesApi.setAccessBulk(ids, status),
    onSuccess: () => invalidateEmployeeData(qc),
  })
}
