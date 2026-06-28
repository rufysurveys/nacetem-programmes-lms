import { PageShell } from '../../components/layout/PageShell';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';

export function RegisterPage() {
  return (
    <PageShell
      eyebrow="Authentication"
      title="Register"
      description="Applicant account creation will be connected to Supabase Auth in the auth phase."
    >
      <PlaceholderCard
        title="Registration placeholder"
        description="The registration flow will create a user profile and default applicant role after Supabase is configured."
      />
    </PageShell>
  );
}
