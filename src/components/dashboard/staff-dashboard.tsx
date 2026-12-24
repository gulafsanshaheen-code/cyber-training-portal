import { AlertCircle, IndianRupee, Target, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { type BranchId, type LeadSource, type LeadStatus } from "@/data/mock";
import { courseName, feeSummary, initials, leadsIn, persona, studentsIn } from "@/data/selectors";
import { formatINR, formatINRShort } from "@/lib/format";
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

const sources: { key: string; label: LeadSource }[] = [
  { key: "website", label: "Website" },
  { key: "facebook", label: "Facebook" },
  { key: "google", label: "Google" },
];
const sourceConfig = {
  leads: { label: "Leads" },
  website: { label: "Website", color: "var(--chart-1)" },
  facebook: { label: "Facebook", color: "var(--chart-3)" },
  google: { label: "Google", color: "var(--chart-2)" },
} satisfies ChartConfig;

const statuses: LeadStatus[] = ["New", "Contacted", "Demo Booked", "Enrolled", "Lost"];
const pipelineConfig = { leads: { label: "Leads", color: "var(--chart-1)" } } satisfies ChartConfig;

export function StaffDashboard({ branch }: { branch: BranchId }) {
  const me = persona("staff", branch);
  const leads = leadsIn(branch);
  const students = studentsIn(branch);
  const enrolled = leads.filter((lead) => lead.status === "Enrolled").length;
  const fees = students.map((student) => ({ student, ...feeSummary(student) }));
  const collected = fees.reduce((sum, f) => sum + f.paid, 0);
  const pending = fees.reduce((sum, f) => sum + f.outstanding, 0);
  const overdue = fees.filter((f) => f.student.overdue && f.next);
  const followUps = leads.filter((lead) =>
    ["New", "Contacted", "Demo Booked"].includes(lead.status),
  );

  const bySource = sources.map((source) => ({
    source: source.key,
    leads: leads.filter((lead) => lead.source === source.label).length,
  }));
  const pipeline = statuses.map((status) => ({
    status,
    leads: leads.filter((lead) => lead.status === status).length,
  }));

  return (
    <>
      <DashboardHeader
        eyebrow="Staff · Admissions desk"
        title={`Hello, ${me.name.split(" ")[0] ?? me.name}`}
        subtitle={`${followUps.length} leads to follow up and ${overdue.length} overdue instalments today`}
      />

      <StatGrid>
        <StatCard
          label="Leads this month"
          value={String(leads.length)}
          hint={`${leads.filter((lead) => lead.status === "New").length} new, not yet called`}
          icon={Target}
        />
        <StatCard
          label="Conversion"
          value={`${Math.round((enrolled / Math.max(1, leads.length)) * 100)}%`}
          hint={`${enrolled} of ${leads.length} leads enrolled`}
          icon={TrendingUp}
          highlight
        />
        <StatCard
          label="Fees collected"
          value={formatINRShort(collected)}
          hint={`From ${students.length} students`}
          icon={IndianRupee}
        />
        <StatCard
          label="Pending dues"
          value={formatINRShort(pending)}
          hint={`${overdue.length} instalments overdue`}
          icon={AlertCircle}
        />
      </StatGrid>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Panel title="Leads by source" description="Where enquiries came from" className="lg:col-span-2">
          <ChartContainer config={sourceConfig} className={chartClass}>
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="source" hideLabel />} />
              <Pie
                isAnimationActive={false}
                data={bySource}
                dataKey="leads"
                nameKey="source"
                innerRadius={52}
                outerRadius={82}
                paddingAngle={3}
                strokeWidth={0}
              >
                {bySource.map((entry) => (
                  <Cell key={entry.source} fill={`var(--color-${entry.source})`} />
                ))}
              </Pie>
              <ChartLegend content={<ChartLegendContent nameKey="source" />} />
            </PieChart>
          </ChartContainer>
        </Panel>

        <Panel title="Lead pipeline" description="Leads at each stage" className="lg:col-span-3">
          <ChartContainer config={pipelineConfig} className={chartClass}>
            <BarChart data={pipeline} margin={{ left: -24, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="status"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval={0}
                tickFormatter={(value: string) => value.replace("Demo Booked", "Demo")}
              />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar isAnimationActive={false} dataKey="leads" fill="var(--color-leads)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Follow-ups" description="Open leads, newest first">
          <RowList>
            {followUps.slice(0, 6).map((lead) => (
              <Row
                key={lead.id}
                title={lead.name}
                subtitle={`${courseName(lead.courseId)} · ${lead.source} · ${lead.date}`}
                leading={<Initials>{initials(lead.name)}</Initials>}
              >
                <Pill tone={lead.status === "Demo Booked" ? "primary" : "muted"}>{lead.status}</Pill>
              </Row>
            ))}
          </RowList>
        </Panel>

        <Panel title="Overdue instalments" description="Students to remind about fees">
          {overdue.length === 0 ? (
            <p className="text-sm text-muted-foreground">No overdue instalments.</p>
          ) : (
            <RowList>
              {overdue.slice(0, 6).map((f) => (
                <Row
                  key={f.student.id}
                  title={f.student.name}
                  subtitle={`${f.next?.label ?? ""} · due ${f.student.nextDueDate}`}
                  leading={<Initials>{initials(f.student.name)}</Initials>}
                >
                  <p className="text-sm font-medium">{formatINR(f.next?.amount ?? 0)}</p>
                  <Pill tone="danger">Overdue</Pill>
                </Row>
              ))}
            </RowList>
          )}
        </Panel>
      </div>
    </>
  );
}
