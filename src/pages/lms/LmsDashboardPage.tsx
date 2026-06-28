import { PageShell } from '../../components/layout/PageShell';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';

export function LmsDashboardPage() {
  return (
    <PageShell
      eyebrow="LMS"
      title="LMS dashboard"
      description="Students will access programme courses, modules, lessons, quizzes, progress, and certificates after verified tuition payment."
    >
      <div className="grid gap-5 md:grid-cols-3">
        <PlaceholderCard
          title="Courses"
          description="Enrolled programme courses will appear here once LMS access rules are implemented."
        />
        <PlaceholderCard
          title="Progress"
          description="Lesson and quiz progress will be tracked per student."
        />
        <PlaceholderCard
          title="Certificates"
          description="Eligible students will view issued certificates here."
        />
      </div>
    </PageShell>
  );
}
