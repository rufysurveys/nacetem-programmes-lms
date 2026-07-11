import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { isLmsPaymentExemptRole } from '../lib/auth/roles';
import { getMyActiveLmsEnrollment } from '../services/enrollment.service';

// Single central rule for "does this user have complete LMS access with no
// tuition-payment condition". admin/super_admin are exempt by role; every
// other role (in practice, only student ever reaches an LMS page at all -
// see LMS_ROUTE_ROLES) needs a real, currently-active, access-granted
// enrollment row, not just a cached role string, so this stays correct even
// if a payment is later reversed and lms_access_granted is revoked.
export function useLmsAccess() {
  const { profile } = useAuth();
  const isPaymentExempt = isLmsPaymentExemptRole(profile?.role);

  const [enrollmentChecked, setEnrollmentChecked] = useState(isPaymentExempt);
  const [hasActiveEnrollment, setHasActiveEnrollment] = useState(false);

  useEffect(() => {
    if (!profile) {
      setEnrollmentChecked(false);
      setHasActiveEnrollment(false);
      return;
    }

    if (isLmsPaymentExemptRole(profile.role)) {
      setEnrollmentChecked(true);
      setHasActiveEnrollment(false);
      return;
    }

    let mounted = true;
    setEnrollmentChecked(false);

    getMyActiveLmsEnrollment()
      .then((enrollment) => {
        if (mounted) {
          setHasActiveEnrollment(Boolean(enrollment));
          setEnrollmentChecked(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setHasActiveEnrollment(false);
          setEnrollmentChecked(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, [profile]);

  const hasCompleteLmsAccess = isPaymentExempt || hasActiveEnrollment;

  return {
    loading: !profile || !enrollmentChecked,
    hasCompleteLmsAccess,
    isPaymentExempt,
  };
}
