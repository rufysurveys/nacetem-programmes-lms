import type { UserRole } from '../../types/auth';

export const ROLE_HOME: Record<UserRole, string> = {
  applicant: '/applicant',
  student: '/lms',
  admin: '/admin',
  super_admin: '/admin',
};

export function getRoleHome(role?: UserRole | null) {
  return role ? ROLE_HOME[role] : '/applicant';
}

export function isAdminRole(role?: UserRole | null) {
  return role === 'admin' || role === 'super_admin';
}
