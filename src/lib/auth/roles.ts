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

// Roles ProtectedRoute must admit onto every /lms/* route. canAccessRoute()
// already expands the literal 'admin' entry to also admit super_admin, so
// super_admin does not need to be listed separately here.
export const LMS_ROUTE_ROLES: UserRole[] = ['student', 'admin'];

// Roles ProtectedRoute admits onto /messages and /messages/:conversationId
// (see router.tsx). Header uses this same list to decide whether to show
// MessagesBell, so nav visibility can never drift from what the route
// guard actually allows. Admissions and finance officers are included
// because the database's approved anyone-to-admin rule lets admins start
// conversations with them; excluding them here would create conversations
// that one participant could not open in the application.
export const MESSAGING_ROUTE_ROLES: UserRole[] = [
  'applicant',
  'student',
  'instructor',
  'admissions_officer',
  'finance_officer',
  'admin',
];

export const REPORTS_ROUTE_ROLES: UserRole[] = [
  'admissions_officer',
  'finance_officer',
  'admin',
];

// The single rule for "does this role get complete LMS access with no
// tuition-payment condition". Kept next to isAdminRole so nothing else in
// the app needs to redefine or hard-code this population.
export function isLmsPaymentExemptRole(role?: UserRole | null) {
  return isAdminRole(role);
}

// The single role-membership predicate used everywhere access needs to be
// decided from a role and an allowed-roles list: ProtectedRoute (actual
// routing) and Header (nav-link visibility) both call this so the two can
// never drift apart. A role passes if it's literally in allowedRoles, or if
// allowedRoles names 'admin' and the caller's role is admin/super_admin.
export function canAccessRoute(role: UserRole | null | undefined, allowedRoles?: UserRole[]) {
  if (!allowedRoles) {
    return Boolean(role);
  }

  if (allowedRoles.includes('admin') && isAdminRole(role)) {
    return true;
  }

  return role ? allowedRoles.includes(role) : false;
}
