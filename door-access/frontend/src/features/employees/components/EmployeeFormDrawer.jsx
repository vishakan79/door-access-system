/**
 * Add / edit employee form in a side drawer.
 *  - Required fields and formats are checked as you type (zod schema).
 *  - Employee ID and RFID are checked against the server while typing (debounced), so a duplicate
 *    is shown before you press save, naming the employee who already has it.
 *  - On save, any server error (validation or duplicate) is shown on the matching field.
 *  - "Scan card" stands in for a USB card reader and fills a free RFID number.
 *  - Registered doors can be picked with one click.
 */
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Building2, Check, CircleCheck, CreditCard, LoaderCircle, ScanLine } from 'lucide-react'
import { ApiError } from '@/utils/http'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Drawer } from '@/components/ui/Overlay'
import { StatusBadge } from '@/components/ui/Badges'
import { Toggle } from '@/components/ui/Toggle'
import { useDebounce } from '@/hooks/useDebounce'
import { employeesApi } from '../api'
import { useDepartments, useSaveEmployee } from '../hooks'
import { DEFAULT_DEPARTMENTS, emptyEmployee, employeeSchema } from '../schema'

export function EmployeeFormDrawer({ employee, onClose, onSaved }) {
  const editing = !!employee
  const save = useSaveEmployee()
  const departments = useDepartments()
  const [scanning, setScanning] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(employeeSchema),
    mode: 'onTouched',
    defaultValues: employee
      ? {
          name: employee.name,
          employeeId: employee.employeeId,
          department: employee.department,
          rfid: employee.rfid,
          deviceId: employee.deviceId,
          deviceName: employee.deviceName,
          accessStatus: employee.accessStatus,
        }
      : emptyEmployee,
  })

  // Live duplicate check, one request per pause in typing.
  const [empIdValue, rfidValue] = useWatch({ control, name: ['employeeId', 'rfid'] })
  const empId = useDebounce(empIdValue.trim(), 400)
  const rfid = useDebounce(rfidValue.trim(), 400)
  const availability = useQuery({
    queryKey: ['employees', 'availability', empId, rfid, employee?.id],
    queryFn: () => employeesApi.availability(empId, rfid, employee?.id),
    enabled: !!(empId || rfid),
    staleTime: 0,
  })
  useEffect(() => {
    const a = availability.data
    if (!a) return
    if (!a.employeeIdAvailable && empId)
      setError('employeeId', { type: 'server', message: `This ID already belongs to ${a.employeeIdOwner}` })
    else if (errors.employeeId?.type === 'server') clearErrors('employeeId')
    if (!a.rfidAvailable && rfid)
      setError('rfid', { type: 'server', message: `This card is already registered to ${a.rfidOwner}` })
    else if (errors.rfid?.type === 'server') clearErrors('rfid')
  }, [availability.data]) // eslint-disable-line react-hooks/exhaustive-deps

  const deptOptions = useMemo(
    () =>
      [...new Set([...DEFAULT_DEPARTMENTS, ...(departments.data ?? []), employee?.department].filter(Boolean))].sort(),
    [departments.data, employee],
  )

  /** Generates card numbers until the server says one is free. */
  const scan = async () => {
    setScanning(true)
    try {
      for (let i = 0; i < 5; i++) {
        const n = () => Math.floor(1000 + Math.random() * 9000)
        const code = `RF-${n()}-${n()}`
        const a = await employeesApi.availability('', code, employee?.id)
        if (a.rfidAvailable) {
          setValue('rfid', code, { shouldValidate: true, shouldDirty: true })
          return
        }
      }
      toast.error('Could not read a free card number. Try again.')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Card reader error')
    } finally {
      setScanning(false)
    }
  }

  const onSubmit = async values => {
    if (errors.employeeId?.type === 'server' || errors.rfid?.type === 'server') return
    try {
      const saved = await save.mutateAsync({ id: employee?.id, body: values })
      toast.success(
        editing
          ? `Saved changes to ${saved.name}`
          : `${saved.name} added with access ${saved.accessStatus === 'ALLOWED' ? 'allowed' : 'not allowed'}`,
      )
      onSaved?.(saved)
      onClose()
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.fieldErrors).length) {
        Object.entries(e.fieldErrors).forEach(([k, m]) =>
          setError(k, { type: 'server', message: m }, { shouldFocus: true }),
        )
        toast.error(
          `Not saved. Fix ${Object.keys(e.fieldErrors).length === 1 ? 'the highlighted field' : 'the highlighted fields'}.`,
        )
      } else {
        toast.error(e instanceof Error ? e.message : 'Not saved.')
      }
    }
  }
  const onInvalid = errs =>
    toast.error(
      `Not saved. Fix ${Object.keys(errs).length === 1 ? 'the highlighted field' : `${Object.keys(errs).length} highlighted fields`}.`,
    )

  const okHint = (field, value) =>
    value &&
    availability.data &&
    !availability.isFetching &&
    (field === 'employeeId' ? availability.data.employeeIdAvailable : availability.data.rfidAvailable) ? (
      <span className="ok-hint">
        <CircleCheck size={14} aria-hidden /> Available
      </span>
    ) : undefined

  return (
    <Drawer
      title={editing ? `Edit ${employee.name}` : 'Add employee'}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="employee-form" loading={isSubmitting} icon={<Check size={16} />}>
            {editing ? 'Save changes' : 'Add employee'}
          </Button>
        </>
      }
    >
      <form id="employee-form" onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="form-stack">
        <div className="g2">
          <TextField
            id="f-name"
            label="Employee name"
            placeholder="e.g. Kavya Natarajan"
            error={errors.name?.message}
            {...register('name')}
          />
          <TextField
            id="f-employeeId"
            label="Employee ID"
            placeholder="e.g. EMP-1013"
            error={errors.employeeId?.message}
            hint={okHint('employeeId', empId)}
            {...register('employeeId')}
          />
        </div>
        <SelectField
          id="f-department"
          label="Department"
          icon={<Building2 size={18} aria-hidden />}
          error={errors.department?.message}
          {...register('department')}
        >
          <option value="">Choose a department</option>
          {deptOptions.map(d => (
            <option key={d}>{d}</option>
          ))}
        </SelectField>
        <TextField
          id="f-rfid"
          label="RFID number"
          placeholder="e.g. RF-1234-5678"
          icon={<CreditCard size={18} aria-hidden />}
          error={errors.rfid?.message}
          hint={okHint('rfid', rfid)}
          {...register('rfid')}
          action={
            <button type="button" className="act" onClick={scan} disabled={scanning}>
              {scanning ? (
                <>
                  <LoaderCircle size={16} className="spin" /> Reading…
                </>
              ) : (
                <>
                  <ScanLine size={16} /> Scan card
                </>
              )}
            </button>
          }
        />
        <div className="g2">
          <TextField
            id="f-deviceId"
            label="Device ID"
            placeholder="e.g. DEV-101"
            error={errors.deviceId?.message}
            {...register('deviceId')}
          />
          <TextField
            id="f-deviceName"
            label="Device name"
            placeholder="e.g. Main Entrance"
            error={errors.deviceName?.message}
            {...register('deviceName')}
          />
        </div>
        <Controller
          control={control}
          name="accessStatus"
          render={({ field }) => (
            <div className="accbox">
              <span>
                <b>Access status</b>
                <br />
                <small className="muted">Allowed employees can open their assigned door</small>
              </span>
              <span className="r">
                <StatusBadge value={field.value} />
                <Toggle
                  on={field.value === 'ALLOWED'}
                  label="Allow door access"
                  onChange={() => field.onChange(field.value === 'ALLOWED' ? 'NOT_ALLOWED' : 'ALLOWED')}
                />
              </span>
            </div>
          )}
        />
      </form>
    </Drawer>
  )
}
