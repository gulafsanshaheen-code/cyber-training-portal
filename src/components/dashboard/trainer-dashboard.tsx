import { CalendarCheck, ClipboardCheck, GraduationCap, UsersRound } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { courses, students, trends, weeks, type BranchId } from "@/data/mock";
import { average, batchesIn, initials, trainersIn } from "@/data/selectors";
import {
  chartClass,
  DashboardHeader,
  Initials,
  Panel,
  Pill,
  Row,
  RowList,
  StatCard,
  StatGrid,
} from "./parts";

const attendanceConfig = {
  attendance: { label: "Attendance %", color: "var(--chart-1)" },
} satisfies ChartConfig;
const submissionsConfig = {
  submissions: { label: "Submissions", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function TrainerDashboard({ branch }: { branch: BranchId }) {
  const me = trainersIn(branch)[0];
  if (!me) return null;

  const myBatches = batchesIn(branch).filter((batch) => batch.trainerId === me.id);
  const myStudents = students.filter((s) => myBatches.some((batch) => batch.id === s.batchId));
  const toReview = myStudents.reduce((sum, s) => sum + (s.labsCompleted % 3), 0);
  const needAttention = [...myStudents]
    .filter((s) => s.attendance < 75)
    .sort((a, b) => a.attendance - b.attendance);

  const series = weeks.map((week, i) => ({
    week,
    attendance: trends[branch].weeklyAttendance[i] ?? 0,
    submissions: trends[branch].weeklyLabSubmissions[i] ?? 0,
  }));

  return (
    <>
      <DashboardHeader
        eyebrow={`Trainer · ${me.speciality}`}
        title={`Welcome, ${me.name.split(" ")[0] ?? me.name}`}
        subtitle={`${myBatches.length} active ${myBatches.length === 1 ? "batch" : "batches"} at the ${branch === "kolkata" ? "Kolkata" : "Delhi"} branch`}
      />

      <StatGrid>
        <StatCard
          label="My batches"
          value={String(myBatches.length)}
          hint={myBatches.map((batch) => batch.id).join(", ")}
          icon={UsersRound}
        />
        <StatCard
          label="My students"
          value={String(myStudents.length)}
          hint="Across all my batches"
          icon={GraduationCap}
        />
        <StatCard
          label="Avg. attendance"
          value={`${average(myStudents.map((s) => s.attendance))}%`}
          hint={`${needAttention.length} students below 75%`}
          icon={CalendarCheck}
          highlight
        />
        <StatCard
          label="Labs to review"
          value={String(toReview)}
          hint="Submissions waiting for marks"
          icon={ClipboardCheck}
        />
      </StatGrid>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Attendance trend" description="Weekly average, last 6 weeks">
          <ChartContainer config={attendanceConfig} className={chartClass}>
            <LineChart data={series} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis domain={[60, 100]} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                isAnimationActive={false}
                dataKey="attendance"
                type="monotone"
                stroke="var(--color-attendance)"
                strokeWidth={2}
                dot={{ r: 3, fill: "var(--color-attendance)" }}
              />
            </LineChart>
          </ChartContainer>
        </Panel>

        <Panel title="Lab submissions" description="Submitted by students each week">
          <ChartContainer config={submissionsConfig} className={chartClass}>
            <BarChart data={series} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar isAnimationActive={false} dataKey="submissions" fill="var(--color-submissions)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="My batches" description="Timing, room and seats filled">
          <ul className="space-y-4">
            {myBatches.map((batch) => {
              const enrolled = myStudents.filter((s) => s.batchId === batch.id).length;
              const course = courses.find((c) => c.id === batch.courseId);
              return (
                <li key={batch.id}>
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{batch.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {batch.timing} · {batch.room} · Next: {course?.modules[2] ?? "Revision"}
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

        <Panel title="Students needing attention" description="Attendance below 75%">
          {needAttention.length === 0 ? (
            <p className="text-sm text-muted-foreground">Everyone is above 75%.</p>
          ) : (
            <RowList>
              {needAttention.slice(0, 5).map((student) => (
                <Row
                  key={student.id}
                  title={student.name}
                  subtitle={`${student.id} · ${student.batchId}`}
                  leading={<Initials>{initials(student.name)}</Initials>}
                >
                  <Pill tone={student.attendance < 70 ? "danger" : "muted"}>
                    {student.attendance}%
                  </Pill>
                </Row>
              ))}
            </RowList>
          )}
        </Panel>
      </div>
    </>
  );
}
