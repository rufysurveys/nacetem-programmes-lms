import type { UserRole } from '../../types/auth';

export const ROLE_HOME: Record<UserRole, string> = {
  applicant: '/applicant',
  student: '/lms',
  admin: '/admin',
  super_admin: '/admin',
  admissions_officer: '/admin/admissions',
  finance_officer: '/admin/finance',
  instructor: '/instructor',
};

export function getRoleHome(role?: UserRole | null) {
  return role ? ROLE_HOME[role] : '/applicant';
}

export function isAdminRole(role?: UserRole | null) {
  return role === 'admin' || role === 'super_admin';
}

export function isInstructorRole(role?: UserRole | null) {
  return role === 'instructor';
}

export function isAdmissionsReviewerRole(role?: UserRole | null) {
  return role === 'super_admin' || role === 'admissions_officer';
}

export function isFinanceRole(role?: UserRole | null) {
  return role === 'super_admin' || role === 'finance_officer';
}

export function isAdminSectionRole(role?: UserRole | null) {
  return (
    isAdminRole(role) ||
    isAdmissionsReviewerRole(role) ||
    isFinanceRole(role)
  );
}
