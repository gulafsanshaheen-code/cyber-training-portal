import { AlarmClock, FlaskConical, GraduationCap, IndianRupee, Percent, Target } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { AskData } from "@/components/admin/ask-data";
import { useAdmin } from "@/components/admin-state";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  attendanceByBatch,
  branchName,
  dashboardStats,
  monthlyCollections,
  sourceStats,
} from "@/data/admin";
import { months } from "@/data/mock";
import { formatINRShort } from "@/lib/format";
import { chartClass, DashboardHeader, Panel, StatCard } from "./parts";

const collectionsConfig = {
  collections: { label: "Collections", color: "var(--chart-1)" },
} satisfies ChartConfig;
const sourceConfig = {
  leads: { label: "Leads", color: "var(--chart-3)" },
  admitted: { label: "Admitted", color: "var(--chart-1)" },
} satisfies ChartConfig;
const attendanceConfig = {
  attendance: { label: "Attendance %", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function AdminDashboard() {
  const { me, scope } = useAdmin();
  const stats = dashboardStats(scope);
  const monthly = monthlyCollections(scope).map((collections, i) => ({ month: months[i] ?? "", collections }));
  const sources = sourceStats(scope);
  const attendance = attendanceByBatch(scope);

  return (
    <>
      <DashboardHeader
        eyebrow={`Admin · ${branchName(scope)}`}
        title={`Welcome back, ${me.name}`}
        subtitle="Use the branch switcher in the top bar to look at one branch or all of them."
      />

      <AskData scope={scope} />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
        <StatCard
          label="Active students"
          value={String(stats.activeStudents)}
          hint={branchName(scope)}
          icon={GraduationCap}
        />
        <StatCard
          label="New leads this month"
          value={String(stats.newLeads)}
          hint="Website, Facebook and Google"
          icon={Target}
        />
        <StatCard
          label="Conversion rate"
          value={`${stats.conversion}%`}
          hint={`${stats.admitted} of ${stats.newLeads} leads admitted`}
          icon={Percent}
        />
        <StatCard
          label="Fees collected"
          value={formatINRShort(stats.collected)}
          hint="From current batches"
          icon={IndianRupee}
          highlight
        />
        <StatCard
          label="Fees overdue"
          value={formatINRShort(stats.overdue)}
          hint={`${stats.overdueStudents} students past their due date`}
          icon={AlarmClock}
        />
        <StatCard
          label="Labs run today"
          value={String(stats.labsToday)}
          hint="Lab sessions started since midnight"
          icon={FlaskConical}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel
          title="Monthly collections"
          description="Fees received, last 6 months"
          className="lg:col-span-2"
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

        <Panel title="Leads by source" description="This month's enquiries and how many were admitted">
          <ChartContainer config={sourceConfig} className={chartClass}>
            <BarChart data={sources} margin={{ left: -24, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="source" tickLine={false} axisLine={false} tickMargin={8} interval={0} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar isAnimationActive={false} dataKey="leads" fill="var(--color-leads)" radius={[6, 6, 0, 0]} />
              <Bar isAnimationActive={false} dataKey="admitted" fill="var(--color-admitted)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </Panel>

        <Panel title="Attendance by batch" description="This week, in percent">
          <ChartContainer config={attendanceConfig} className={chartClass}>
            <BarChart data={attendance} layout="vertical" margin={{ left: 8, right: 16, top: 8 }}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="batch"
                width={84}
                tickLine={false}
                axisLine={false}
                interval={0}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                isAnimationActive={false}
                dataKey="attendance"
                fill="var(--color-attendance)"
                radius={[0, 6, 6, 0]}
                maxBarSize={22}
              />
            </BarChart>
          </ChartContainer>
        </Panel>
      </div>
    </>
  );
}
