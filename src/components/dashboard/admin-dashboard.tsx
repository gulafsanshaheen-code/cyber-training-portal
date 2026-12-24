import { GraduationCap, IndianRupee, UsersRound, Wallet } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { branches, courses, months, trends, type BranchId } from "@/data/mock";
import {
  batchesIn,
  feeSummary,
  initials,
  labPoints,
  leadsIn,
  studentsIn,
  trainerById,
  trainersIn,
} from "@/data/selectors";
import { formatINRShort } from "@/lib/format";
import {
  chartClass,
  DashboardHeader,
  Initials,
  Panel,
  Row,
  RowList,
  StatCard,
  StatGrid,
} from "./parts";

const collectionsConfig = {
  collections: { label: "Collections", color: "var(--chart-1)" },
} satisfies ChartConfig;
const courseConfig = { students: { label: "Students", color: "var(--chart-1)" } } satisfies ChartConfig;

const shortCourse: Record<string, string> = {
  eh: "Hacking",
  soc: "SOC",
  wp: "Web",
  ns: "Network",
};

export function AdminDashboard({ branch }: { branch: BranchId }) {
  const branchName = branches.find((b) => b.id === branch)?.name ?? "";
  const students = studentsIn(branch);
  const batches = batchesIn(branch);
  const trainers = trainersIn(branch);
  const leads = leadsIn(branch);
  const fees = students.map((student) => feeSummary(student));
  const collected = fees.reduce((sum, f) => sum + f.paid, 0);
  const outstanding = fees.reduce((sum, f) => sum + f.outstanding, 0);
  const seats = batches.reduce((sum, batch) => sum + batch.capacity, 0);

  const monthly = months.map((month, i) => ({
    month,
    collections: trends[branch].monthlyCollections[i] ?? 0,
  }));
  const byCourse = courses.map((course) => ({
    course: shortCourse[course.id] ?? course.name,
    students: students.filter((s) => s.courseId === course.id).length,
  }));
  const leaderboard = [...students].sort((a, b) => labPoints(b) - labPoints(a)).slice(0, 5);

  return (
    <>
      <DashboardHeader
        eyebrow={`Admin · ${branchName} branch`}
        title="Institute overview"
        subtitle={`${trainers.length} trainers, ${batches.length} batches and ${leads.length} leads this month`}
      />

      <StatGrid>
        <StatCard
          label="Active students"
          value={String(students.length)}
          hint={`${Math.round((students.length / Math.max(1, seats)) * 100)}% of ${seats} seats filled`}
          icon={GraduationCap}
        />
        <StatCard
          label="Fees collected"
          value={formatINRShort(collected)}
          hint="From current batches"
          icon={IndianRupee}
          highlight
        />
        <StatCard
          label="Outstanding"
          value={formatINRShort(outstanding)}
          hint={`${students.filter((s) => s.overdue).length} students overdue`}
          icon={Wallet}
        />
        <StatCard
          label="Active batches"
          value={String(batches.length)}
          hint={`Run by ${trainers.length} trainers`}
          icon={UsersRound}
        />
      </StatGrid>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Panel
          title="Monthly collections"
          description="Fees received, last 6 months"
          className="lg:col-span-3"
        >
          <ChartContainer config={collectionsConfig} className={chartClass}>
            <AreaChart data={monthly} margin={{ left: -4, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="adminCollections" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-collections)" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="var(--color-collections)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(value: number) => formatINRShort(value)}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                isAnimationActive={false}
                dataKey="collections"
                type="monotone"
                stroke="var(--color-collections)"
                strokeWidth={2}
                fill="url(#adminCollections)"
              />
            </AreaChart>
          </ChartContainer>
        </Panel>

        <Panel
          title="Students by course"
          description="Current enrolment"
          className="lg:col-span-2"
        >
          <ChartContainer config={courseConfig} className={chartClass}>
            <BarChart data={byCourse} margin={{ left: -24, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="course" tickLine={false} axisLine={false} tickMargin={8} interval={0} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar isAnimationActive={false} dataKey="students" fill="var(--color-students)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Batch occupancy" description="Seats filled in each batch">
          <ul className="space-y-4">
            {batches.map((batch) => {
              const enrolled = students.filter((s) => s.batchId === batch.id).length;
              return (
                <li key={batch.id}>
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{batch.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {batch.id} · {trainerById(batch.trainerId)?.name ?? "No trainer"}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">
                      {enrolled}/{batch.capacity}
                    </span>
                  </div>
                  <Progress value={(enrolled / batch.capacity) * 100} className="mt-2 h-1.5" />
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Top students" description="Highest lab points in this branch">
          <RowList>
            {leaderboard.map((student, i) => (
              <Row
                key={student.id}
                title={student.name}
                subtitle={`#${i + 1} · ${student.batchId} · ${student.labsCompleted} labs`}
                leading={<Initials>{initials(student.name)}</Initials>}
              >
                <span className="font-mono text-sm text-primary">
                  {labPoints(student).toLocaleString("en-IN")} pts
                </span>
              </Row>
            ))}
          </RowList>
        </Panel>
      </div>
    </>
  );
}
