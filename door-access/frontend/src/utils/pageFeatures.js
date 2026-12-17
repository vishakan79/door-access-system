/**
 * What each page can do. Shown in the app by the "Page guide" button in the top bar.
 * Keep it in step when a page changes.
 */

export const PAGE_FEATURES = {
  dashboard: {
    title: 'Dashboard',
    summary: 'Overview of employees and door access.',
    features: [
      'Summary cards: total employees, access allowed, access not allowed, registered RFID cards',
      'Click a card to open the employee list already filtered',
      'Access status ring chart and employees-by-department bars',
      'Five most recent access attempts, refreshed every 30 seconds',
      'Add employee shortcut',
    ],
  },
  employees: {
    title: 'Employees',
    summary: 'Directory of employees with their RFID card and door.',
    features: [
      'Table: Employee ID, name, department, RFID number, device ID, device name, access status, actions',
      'Search by employee name or employee ID',
      'Filter by department and by access status; tabs with live counts',
      'Sort by clicking a column heading; pages of 10',
      'Allow or block access with the switch in each row',
      'View details, add a new employee, edit an employee',
      'Form checks required fields and duplicate employee IDs and RFID numbers while you type',
    ],
  },
  access: {
    title: 'Access control',
    summary: 'Turn door access on or off for one or many employees.',
    features: [
      'Organisation-wide allowed vs not allowed bar',
      'Card per employee with door, RFID and an access switch',
      'Search, department filter, and All / Allowed / Not allowed tabs',
      'Select several employees and allow or block them together',
      'Blocking asks for confirmation first',
    ],
  },
  history: {
    title: 'Access history',
    summary: 'Every card tap: who, which door, when, and the result.',
    features: [
      'Today: attempts, granted and denied',
      'Search by name or employee ID; filter by result tab',
      'Newest first, with pages',
    ],
  },
  settings: {
    title: 'Settings',
    summary: 'Signed-in administrator.',
    features: [
      'Signed-in administrator and sign out',
      'Note that punch-in/punch-out attendance is not modified',
    ],
  },
}
