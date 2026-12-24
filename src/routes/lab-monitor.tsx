import { createFileRoute } from "@tanstack/react-router";
import { Eye, FlaskConical, Hand, History, ShieldAlert, TriangleAlert, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { chartClass, DashboardHeader, Panel, Pill, StatCard, StatGrid } from "@/components/dashboard/parts";
import { SessionViewer, type ViewMode } from "@/components/trainer/session-viewer";
import { useTrainer } from "@/components/trainer-state";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatCountdown, pinRaisedHands } from "@/data/rules";
import { labSessions, labSteps, stuckByStep, type LabSession, type LabStatus } from "@/data/trainer";
import { cn } from "@/lib/utils";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/lab-monitor")({
  head: () => ({
    meta: pageMeta("Lab Monitor", "Students in a lab right now: status, time spent, hints used and raised hands."),
  }),
  component: LabMonitorPage,
});

const stuckConfig = { students: { label: "Students stuck", color: "var(--chart-1)" } } satisfies ChartConfig;
const stuckSeries = labSteps.map((step, i) => ({ step: `${i + 1}. ${step}`, students: stuckByStep[i] ?? 0 }));

const statusTone: Record<LabStatus, "primary" | "muted" | "danger"> = {
  Working: "muted",
  Stuck: "danger",
  Solved: "primary",
};

function SessionCard({
  session,
  seconds,
  onView,
}: {
  session: LabSession;
  /** Seconds since the page was opened; running sessions keep counting. */
  seconds: number;
  onView: (mode: ViewMode) => void;
}) {
  const solved = session.status === "Solved";
  return (
    <li
      data-testid="lab-session"
      className={cn(
        "flex flex-col rounded-2xl border bg-card p-4",
        session.handRaised && "border-primary/50 shadow-glow",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{session.student.name}</p>
          <p className="truncate text-xs text-muted-foreground">{session.lab.name}</p>
        </div>
        <Pill tone={statusTone[session.status]}>{session.status}</Pill>
      </div>

      {session.handRaised ? (
        <p className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
          <Hand className="size-3.5" /> Hand raised
        </p>
      ) : null}

      <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div>
          <dt className="text-muted-foreground">Time spent</dt>
          <dd className="mt-0.5 font-mono text-sm">
            {solved ? `${session.minutes} min` : formatCountdown(session.minutes * 60 + seconds)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Hints used</dt>
          <dd className="mt-0.5 font-mono text-sm">{session.hints}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Step</dt>
          <dd className="mt-0.5 font-mono text-sm">{solved ? "Done" : `${session.step} of ${labSteps.length}`}</dd>
        </div>
      </dl>

      {session.handRaised || solved ? (
        <div className="mt-4 flex flex-1 items-end">
          {session.handRaised ? (
            <Button
              size="sm"
              className="w-full"
              aria-label={`Watch live: ${session.student.name}`}
              onClick={() => onView("live")}
            >
              <Eye className="size-4" /> Watch live
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              aria-label={`Replay session: ${session.student.name}`}
              onClick={() => onView("replay")}
            >
              <History className="size-4" /> Replay session
            </Button>
          )}
        </div>
      ) : null}
    </li>
  );
}

function LabMonitorPage() {
  const { me, batches } = useTrainer();
  const [seconds, setSeconds] = useState(0);
  const [viewing, setViewing] = useState<{ id: string; mode: ViewMode } | null>(null);
  const [alertReviewed, setAlertReviewed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!me) return null;

  const sessions = pinRaisedHands(labSessions(batches));
  const suspect = sessions.find((session) => session.flagFrom !== null);
  const count = (status: LabStatus) => sessions.filter((session) => session.status === status).length;
  const hands = sessions.filter((session) => session.handRaised).length;

  return (
    <>
      <DashboardHeader
        eyebrow={`Trainer · ${me.name}`}
        title="Lab Monitor"
        subtitle="Students from your batches who are in a lab right now."
      />

      {suspect && !alertReviewed ? (
        <div
          role="alert"
          className="mb-4 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-destructive/15 text-destructive">
            <ShieldAlert className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">Flag from another student submitted by {suspect.student.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {suspect.lab.name} · solved in {suspect.minutes} minutes with the flag issued to {suspect.flagFrom}.
            </p>
          </div>
          <div className="col-span-2 flex gap-2 sm:col-span-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setViewing({ id: suspect.id, mode: "replay" })}
            >
              Replay session
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAlertReviewed(true)}>
              Dismiss
            </Button>
          </div>
        </div>
      ) : null}

      <StatGrid>
        <StatCard label="In a lab now" value={String(sessions.length)} hint="Across your batches" icon={FlaskConical} />
        <StatCard label="Hands raised" value={String(hands)} hint="Pinned at the top" icon={Hand} highlight />
        <StatCard label="Stuck" value={String(count("Stuck"))} hint="No progress for 10 minutes" icon={TriangleAlert} />
        <StatCard label="Solved" value={String(count("Solved"))} hint="This session" icon={Trophy} />
      </StatGrid>

      <div className="mt-4 mb-3 flex items-center gap-2">
        <span className="size-2 animate-pulse rounded-full bg-primary" aria-hidden="true" />
        <h2 className="font-display text-base font-semibold">Live grid</h2>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            seconds={seconds}
            onView={(mode) => setViewing({ id: session.id, mode })}
          />
        ))}
      </ul>

      <Panel
        title="Where the class gets stuck"
        description="Students who took a hint or raised a hand at each lab step, this week"
        className="mt-4"
      >
        <ChartContainer config={stuckConfig} className={chartClass}>
          <BarChart data={stuckSeries} margin={{ left: -16, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="step" tickLine={false} axisLine={false} tickMargin={8} interval={0} tick={{ fontSize: 11 }} />
            <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar isAnimationActive={false} dataKey="students" fill="var(--color-students)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </Panel>

      <SessionViewer
        session={sessions.find((session) => session.id === viewing?.id)}
        mode={viewing?.mode ?? "live"}
        onClose={() => setViewing(null)}
      />
    </>
  );
}
