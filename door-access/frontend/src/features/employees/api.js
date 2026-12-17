/** REST calls for employees (EmployeeController.java). */
import { http } from '@/utils/http'

export const employeesApi = {
  list: q => http.get('/employees', { ...q }),
  counts: q => http.get('/employees/counts', { ...q }),
  departments: () => http.get('/employees/departments'),
  availability: (employeeId, rfid, excludeId) => http.get('/employees/availability', { employeeId, rfid, excludeId }),
  get: id => http.get(`/employees/${id}`),
  create: body => http.post('/employees', body),
  update: (id, body) => http.put(`/employees/${id}`, body),
  setAccess: (id, status) => http.patch(`/employees/${id}/access`, { status }),
  setAccessBulk: (ids, status) => http.patch('/employees/access', { ids, status }),
}
