/**
 * App settings.
 * API_BASE_URL: where the Spring Boot API is. Default /api (the dev server forwards it to
 * http://localhost:8080). For a deployed backend on another address, build with e.g.
 * API_BASE_URL=https://api.example.com/api npm run build
 */
export const env = {
  apiBaseUrl: (process.env.API_BASE_URL || '/api').replace(/\/$/, ''),
}

export const APP_NAME = 'Door Access'
export const FULL_NAME = 'Employee Door Locking Access Management System'
export const DEMO_EMAIL = 'admin@company.com'
export const DEMO_PASSWORD = 'admin123'
