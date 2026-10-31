export const ROUTES = {
  HOME: '/',
  AUTH: {
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
  },
  ADMIN: '/admin',
  USER: '/user',
  TECHNICIAN: '/technician',
  DASHBOARD: '/dashboard',
  ROOMS: '/rooms',
  STUDENTS: '/students',
  CONTRACTS: '/contracts',
  INVOICES: '/invoices',
  NOT_FOUND: '*',
} as const;
