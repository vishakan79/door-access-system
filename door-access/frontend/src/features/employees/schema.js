/**
 * Form validation for add/edit employee. Mirrors EmployeeRequest.java, so most mistakes are caught
 * before the request is sent; the server still checks everything (and is the only place that can
 * check duplicates reliably).
 */
import { z } from 'zod'

const codeField = (label, max) =>
  z
    .string()
    .trim()
    .min(1, { error: `${label} is required`, abort: true })
    .max(max, `${label} can be up to ${max} characters`)
    .regex(/^[A-Za-z0-9-]+$/, 'Use letters, numbers and dashes only')

export const employeeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'Employee name is required', abort: true })
    .min(3, 'Enter the full name (3 to 120 characters)')
    .max(120, 'Enter the full name (3 to 120 characters)'),
  employeeId: codeField('Employee ID', 40),
  department: z
    .string()
    .trim()
    .min(1, { error: 'Department is required', abort: true })
    .max(80, 'Department can be up to 80 characters'),
  rfid: codeField('RFID number', 60),
  deviceId: codeField('Device ID', 40),
  deviceName: z
    .string()
    .trim()
    .min(1, { error: 'Device name is required', abort: true })
    .max(80, 'Device name can be up to 80 characters'),
  accessStatus: z.enum(['ALLOWED', 'NOT_ALLOWED']),
})

export const emptyEmployee = {
  name: '',
  employeeId: '',
  department: '',
  rfid: '',
  deviceId: '',
  deviceName: '',
  accessStatus: 'ALLOWED',
}

/** Same list of departments the attendance system uses; the form also offers any found in the data. */
export const DEFAULT_DEPARTMENTS = ['Design', 'Engineering', 'Finance', 'Human Resources', 'Operations', 'Sales']
