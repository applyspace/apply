import { InterviewsHub } from '@/components/interviews/InterviewsHub';
import { readApplications } from '@/lib/applications';
import { readInterviews, toInterviewItems } from '@/lib/interviews';
import { parseCalendarView, parseInterviewLayout } from '@/lib/interviewsHub';

export default async function InterviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ layout?: string | string[]; view?: string | string[]; new?: string | string[] }>;
}) {
  const { layout, view, new: openNew } = await searchParams;
  const [interviews, applications] = await Promise.all([readInterviews(), readApplications()]);

  return (
    <InterviewsHub
      interviews={toInterviewItems(interviews)}
      nowIso={new Date().toISOString()}
      initialLayout={parseInterviewLayout(layout)}
      initialCalendarView={parseCalendarView(view)}
      applications={applications.map((a) => ({ id: a.id, label: `${a.company.name}, ${a.jobTitle}` }))}
      initialNew={openNew === '1'}
    />
  );
}
