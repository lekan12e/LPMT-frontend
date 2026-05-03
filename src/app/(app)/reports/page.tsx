'use client';

import {
  useGetActiveSprintQuery,
  useGetBurndownQuery,
  useGetVelocityQuery,
  useGetIssueDistributionQuery,
  useGetCFDQuery,
} from '@/features/sprints/sprintsApi';
import { BurndownChart } from '@/components/reports/BurndownChart';
import { VelocityChart } from '@/components/reports/VelocityChart';
import { IssueDistribution } from '@/components/reports/IssueDistribution';
import { CumulativeFlowChart } from '@/components/reports/CumulativeFlowChart';

const PROJECT_ID = process.env.NEXT_PUBLIC_DEFAULT_PROJECT_ID ?? '';

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-gray-100 bg-white p-4">
      <h3 className="mb-3 text-[13px] font-semibold text-gray-700">{title}</h3>
      {children}
    </div>
  );
}

export default function ReportsPage() {
  const { data: activeSprint } = useGetActiveSprintQuery(PROJECT_ID, { skip: !PROJECT_ID });
  const sprintId = activeSprint?.id ?? '';

  const { data: burndown = [] } = useGetBurndownQuery(sprintId, { skip: !sprintId });
  const { data: velocity = [] } = useGetVelocityQuery(PROJECT_ID, { skip: !PROJECT_ID });
  const { data: distribution } = useGetIssueDistributionQuery(PROJECT_ID, { skip: !PROJECT_ID });
  const { data: cfd = [] } = useGetCFDQuery(sprintId, { skip: !sprintId });

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="mb-4 flex items-center">
        <h1 className="text-[15px] font-semibold text-gray-800">Reports</h1>
        {activeSprint && (
          <span className="ml-3 text-[12px] text-gray-400">{activeSprint.name}</span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ChartCard title="Burndown">
          <BurndownChart data={burndown} />
        </ChartCard>

        <ChartCard title="Velocity">
          <VelocityChart data={velocity} />
        </ChartCard>

        <ChartCard title="Issue Distribution">
          <IssueDistribution data={distribution} />
        </ChartCard>

        <ChartCard title="Cumulative Flow">
          <CumulativeFlowChart data={cfd} />
        </ChartCard>
      </div>
    </div>
  );
}
