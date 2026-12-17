/**
 * Employees page.
 * Features: search by name or employee ID, department and access-status filters (also as tabs with
 * live counts), sortable columns, pages of 10, access switch per row (instant, rolls back on error),
 * view details, add and edit with validation and duplicate checks.
 * Filters are kept in the URL, so links and the Back button work.
 */
import { useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { toast } from 'sonner'
import { Building2, SearchX, UserPlus } from 'lucide-react'
import teamImg from '@/assets/team.jpg'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, SkeletonRows } from '@/components/ui/Feedback'
import { FilterSelect, SearchInput } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { TabPanel, Tabs } from '@/components/ui/Tabs'
import { useDebounce } from '@/hooks/useDebounce'
import { EmployeeDetailsDrawer } from './components/EmployeeDetailsDrawer'
import { EmployeeFormDrawer } from './components/EmployeeFormDrawer'
import { EmployeeTable } from './components/EmployeeTable'
import { useDepartments, useEmployee, useEmployeeCounts, useEmployees, useSetAccess } from './hooks'
import { useEmployeeFilters } from './useEmployeeFilters'

const PAGE_SIZE = 10
const TAB_ORDER = ['ALL', 'ALLOWED', 'NOT_ALLOWED']

export default function EmployeesPage() {
  const { filters, update, action, setAction } = useEmployeeFilters()
  const [search, setSearch] = useState(filters.q)
  const q = useDebounce(search.trim(), 300)
  // Push the debounced search into the URL (one history entry per pause in typing, not per key).
  useEffect(() => {
    if (q !== filters.q) update({ q })
  }, [q]) // eslint-disable-line react-hooks/exhaustive-deps

  const query = {
    search: filters.q,
    department: filters.dept,
    status: filters.status === 'ALL' ? undefined : filters.status,
    page: filters.page,
    size: PAGE_SIZE,
    sort: filters.sort,
  }
  const list = useEmployees(query)
  const counts = useEmployeeCounts({ search: filters.q, department: filters.dept })
  const departments = useDepartments()
  const setAccess = useSetAccess()
  const [pending, setPending] = useState(new Set())

  // Drawers are driven by the URL too (?view=, ?edit=, ?add=1), so the dashboard and global search can open them.
  const viewed = useEmployee(action.view)
  const edited = useEmployee(action.edit)

  const toggle = e => {
    const status = e.accessStatus === 'ALLOWED' ? 'NOT_ALLOWED' : 'ALLOWED'
    setPending(p => new Set(p).add(e.id))
    setAccess.mutate(
      { id: e.id, status },
      {
        onSuccess: () => toast.success(`${e.name}: access ${status === 'ALLOWED' ? 'allowed' : 'not allowed'}`),
        onError: err => toast.error(`Could not change access for ${e.name}. ${err.message}`),
        onSettled: () =>
          setPending(p => {
            const n = new Set(p)
            n.delete(e.id)
            return n
          }),
      },
    )
  }

  const filtered = !!(filters.q || filters.dept || filters.status !== 'ALL')
  const data = list.data
  const tabIndex = TAB_ORDER.indexOf(filters.status)

  return (
    <>
      <PageHeader
        title="Employee directory"
        text="View employees, change door access and keep RFID records up to date."
        image={teamImg}
        actions={
          <>
            <Button icon={<UserPlus size={18} />} onClick={() => setAction({ add: true })}>
              Add employee
            </Button>
          </>
        }
      />

      <div className="toolbar">
        <SearchInput
          label="Search by employee name or ID"
          placeholder="Search by employee name or ID"
          value={search}
          onChange={setSearch}
        />
        <FilterSelect
          icon={<Building2 size={16} aria-hidden />}
          label="Filter by department"
          value={filters.dept}
          onChange={dept => update({ dept })}
        >
          <option value="">All departments</option>
          {departments.data?.map(d => (
            <option key={d}>{d}</option>
          ))}
        </FilterSelect>
        <FilterSelect label="Filter by access status" value={filters.status} onChange={v => update({ status: v })}>
          <option value="ALL">All statuses</option>
          <option value="ALLOWED">Allowed</option>
          <option value="NOT_ALLOWED">Not Allowed</option>
        </FilterSelect>
      </div>

      <section className="card">
        <Tabs
          label="Access status"
          value={filters.status}
          onChange={status => update({ status })}
          items={[
            { id: 'ALL', label: 'All employees', count: counts.data?.all },
            { id: 'ALLOWED', label: 'Allowed', count: counts.data?.allowed },
            { id: 'NOT_ALLOWED', label: 'Not allowed', count: counts.data?.notAllowed },
          ]}
        />
        <TabPanel id={filters.status} index={tabIndex}>
          {list.isPending ? (
            <SkeletonRows rows={8} cols={7} />
          ) : list.isError ? (
            <ErrorState error={list.error} onRetry={() => list.refetch()} />
          ) : !data?.content.length ? (
            <EmptyState
              icon={<SearchX size={26} />}
              title={filtered ? 'No employees match these filters' : 'No employees yet'}
              text={
                filters.q
                  ? `Nothing found for “${filters.q}”. Check the spelling or search by employee ID.`
                  : filtered
                    ? 'Try another department or access status.'
                    : 'Add the first employee to get started.'
              }
              action={
                filtered ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearch('')
                      update({ q: '', dept: '', status: 'ALL' })
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Button size="sm" icon={<UserPlus size={16} />} onClick={() => setAction({ add: true })}>
                    Add employee
                  </Button>
                )
              }
            />
          ) : (
            <div className={list.isPlaceholderData ? 'is-refreshing' : ''}>
              <EmployeeTable
                rows={data.content}
                sort={filters.sort}
                onSort={sort => update({ sort })}
                onToggle={toggle}
                pending={pending}
                onView={e => setAction({ view: e.id })}
                onEdit={e => setAction({ edit: e.id })}
                pageKey={`${filters.page}-${filters.sort}-${filters.q}-${filters.dept}`}
              />
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                totalElements={data.totalElements}
                size={data.size}
                noun="employees"
                onChange={page => update({ page })}
              />
            </div>
          )}
        </TabPanel>
      </section>

      <AnimatePresence>
        {viewed.data && action.view && (
          <EmployeeDetailsDrawer
            key="view"
            employee={viewed.data}
            onClose={() => setAction({})}
            onEdit={() => setAction({ edit: viewed.data.id })}
            toggling={pending.has(viewed.data.id)}
            onToggle={() => toggle(viewed.data)}
          />
        )}
        {(action.add || (action.edit && edited.data)) && (
          <EmployeeFormDrawer
            key={`form-${action.edit ?? 'new'}`}
            employee={action.edit ? edited.data : undefined}
            onClose={() => setAction({})}
          />
        )}
      </AnimatePresence>
    </>
  )
}
