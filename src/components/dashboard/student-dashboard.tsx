import { CalendarCheck, CheckCircle2, Circle, FlaskConical, IndianRupee, Trophy } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { courses, labs, trends, weeks, type BranchId } from "@/data/mock";
import { batchById, feeSummary, labPoints, studentsIn, trainerById } from "@/data/selectors";
import { useStudent } from "@/components/student-state";
import { formatINR } from "@/lib/format";
import { chartClass, DashboardHeader, Panel, Pill, Row, RowList, StatCard, StatGrid } from "./parts";

const pointsConfig = { points: { label: "Points", color: "var(--chart-1)" } } satisfies ChartConfig;
const labsConfig = {
  done: { label: "Completed", color: "var(--chart-1)" },
  left: { label: "Remaining", color: "var(--chart-4)" },
} satisfies ChartConfig;

export function StudentDashboard({ branch }: { branch: BranchId }) {
  const peers = studentsIn(branch);
  // Labs solved and instalments paid during this visit show up here too.
  const student = useStudent();
  const me = {
    ...student.me,
    instalmentsPaid: student.me.instalmentsPaid + student.instalmentsPaidNow,
  };

  const batch = batchById(me.batchId);
  const trainer = batch ? trainerById(batch.trainerId) : undefined;
  const course = courses.find((c) => c.id === me.courseId);
  const fees = feeSummary(me);
  const { points, labsDone } = student;
  const rank =
    1 + peers.filter((peer) => labPoints(peer) > points).length;

  const weekly = weeks.map((week, i) => ({ week, points: trends[branch].weeklyPoints[i] ?? 0 }));
  const categories = [...new Set(labs.map((lab) => lab.category))].map((category) => {
    const inCategory = labs.map((lab, i) => ({ lab, i })).filter((x) => x.lab.category === category);
    const done = inCategory.filter((x) => student.isLabDone(x.lab.id)).length;
    return { category, done, left: inCategory.length - done };
  });
  const days = ["Mon, 28 Dec", "Wed, 30 Dec", "Fri, 1 Jan", "Mon, 4 Jan"];

  return (
    <>
      <DashboardHeader
        eyebrow={`Student · ${me.id}`}
        title={`Welcome back, ${me.name.split(" ")[0] ?? me.name}`}
        subtitle={`${batch?.name ?? course?.name ?? ""} · ${me.batchId} · Trainer ${trainer?.name ?? "to be assigned"}`}
      />

      <StatGrid>
        <StatCard
          label="Attendance"
          value={`${me.attendance}%`}
          hint="Minimum 75% for the certificate"
          icon={CalendarCheck}
          highlight
        />
        <StatCard
          label="Labs completed"
          value={`${labsDone}/${labs.length}`}
          hint={`${labs.length - labsDone} still to go`}
          icon={FlaskConical}
        />
        <StatCard
          label="Lab points"
          value={points.toLocaleString("en-IN")}
          hint={`Rank #${rank} of ${peers.length} in this branch`}
          icon={Trophy}
        />
        <StatCard
          label="Next instalment"
          value={fees.next ? formatINR(fees.next.amount) : "Paid"}
          hint={fees.next ? `Due ${me.nextDueDate}` : "All fees cleared"}
          icon={IndianRupee}
        />
      </StatGrid>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Panel
          title="Points earned"
          description="Lab points per week, last 6 weeks"
          className="lg:col-span-3"
        >
          <ChartContainer config={pointsConfig} className={chartClass}>
            <AreaChart data={weekly} margin={{ left: -16, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="studentPoints" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-points)" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="var(--color-points)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                isAnimationActive={false}
                dataKey="points"
                type="monotone"
                stroke="var(--color-points)"
                strokeWidth={2}
                fill="url(#studentPoints)"
              />
            </AreaChart>
          </ChartContainer>
        </Panel>

        <Panel
          title="Lab progress"
          description="Completed and remaining labs by category"
          className="lg:col-span-2"
        >
          <ChartContainer config={labsConfig} className={chartClass}>
            <BarChart data={categories} layout="vertical" margin={{ left: 24, right: 8 }}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="category"
                tickLine={false}
                axisLine={false}
                width={72}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar isAnimationActive={false} dataKey="done" stackId="labs" fill="var(--color-done)" radius={[4, 0, 0, 4]} />
              <Bar isAnimationActive={false} dataKey="left" stackId="labs" fill="var(--color-left)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartContainer>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Upcoming classes" description={batch ? `${batch.timing} · ${batch.room}` : ""}>
          <RowList>
            {(course?.modules ?? []).map((module, i) => (
              <Row key={module} title={module} subtitle={days[i] ?? ""}>
                <Pill tone={i === 0 ? "primary" : "muted"}>{i === 0 ? "Next" : "Planned"}</Pill>
              </Row>
            ))}
          </RowList>
        </Panel>

        <Panel
          title="Fee plan"
          description={`${formatINR(fees.paid)} paid of ${formatINR(fees.total)}`}
        >
          <RowList>
            {fees.instalments.map((instalment, i) => {
              const paid = i < me.instalmentsPaid;
              const isNext = i === me.instalmentsPaid;
              return (
                <Row
                  key={instalment.label}
                  title={instalment.label}
                  subtitle={paid ? "Received" : isNext ? `Due ${me.nextDueDate}` : "Upcoming"}
                >
                  <p className="text-sm font-medium">{formatINR(instalment.amount)}</p>
                  <Pill tone={paid ? "primary" : isNext && me.overdue ? "danger" : "muted"}>
                    {paid ? "Paid" : isNext && me.overdue ? "Overdue" : "Pending"}
                  </Pill>
                </Row>
              );
            })}
          </RowList>
        </Panel>

        <Panel title="Labs" description="Your practice labs and their points">
          <RowList>
            {labs.slice(Math.max(0, me.labsCompleted - 2), me.labsCompleted + 3).map((lab) => {
              const done = student.isLabDone(lab.id);
              return (
                <Row
                  key={lab.id}
                  title={lab.name}
                  subtitle={`${lab.category} · ${lab.difficulty}`}
                  leading={
                    done ? (
                      <CheckCircle2 className="size-4 shrink-0 text-primary" />
                    ) : (
                      <Circle className="size-4 shrink-0 text-muted-foreground" />
                    )
                  }
                >
                  <span className="font-mono text-xs text-muted-foreground">{lab.points} pts</span>
                </Row>
              );
            })}
          </RowList>
        </Panel>
      </div>
    </>
  );
}
