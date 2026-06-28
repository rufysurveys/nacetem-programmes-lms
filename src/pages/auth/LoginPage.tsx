import { PageShell } from '../../components/layout/PageShell';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';

export function LoginPage() {
  return (
    <PageShell
      eyebrow="Authentication"
      title="Login"
      description="Supabase Auth UI and role-aware redirects will be implemented in a later phase."
    >
      <PlaceholderCard
        title="Login placeholder"
        description="Email/password and secure session handling will be connected to Supabase Auth."
      />
    </PageShell>
  );
}
