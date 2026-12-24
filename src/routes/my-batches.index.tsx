import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarClock, GraduationCap, Percent } from "lucide-react";
import { DashboardHeader, Pill } from "@/components/dashboard/parts";
import { useTrainer } from "@/components/trainer-state";
import { average, courseName } from "@/data/selectors";
import { classMode, nextClass, rollOf } from "@/data/trainer";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/my-batches/")({
  head: () => ({
    meta: pageMeta("My Batches", "The batches you teach, with student count, next class and attendance."),
  }),
  component: MyBatches,
});

function MyBatches() {
  const { me, batches } = useTrainer();
  if (!me) return null;

  return (
    <>
      <DashboardHeader
        eyebrow={`Trainer · ${me.name}`}
        title="My Batches"
        subtitle={`You teach ${batches.length} ${batches.length === 1 ? "batch" : "batches"}. Other trainers' batches are not shown.`}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {batches.map((batch) => {
          const roll = rollOf(batch.id);
          const next = nextClass(batch);
          return (
            <Link
              key={batch.id}
              to="/my-batches/$batchId"
              params={{ batchId: batch.id }}
              data-testid="batch-card"
              className="group rounded-2xl border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">{batch.id}</p>
                  <h2 className="mt-1 font-display text-lg font-semibold">{batch.name}</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {courseName(batch.courseId)} · {batch.timing}
                  </p>
                </div>
                <Pill tone={classMode(batch) === "Online" ? "primary" : "muted"}>
                  {classMode(batch) === "Online" ? "Online · Zoom" : `Classroom · ${batch.room}`}
                </Pill>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-muted/50 p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <GraduationCap className="size-3.5 text-primary" /> Students
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-semibold">{roll.length}</dd>
                </div>
                <div className="rounded-xl bg-muted/50 p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Percent className="size-3.5 text-primary" /> Average attendance
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-semibold">
                    {average(roll.map((student) => student.attendance))}%
                  </dd>
                </div>
                <div className="col-span-2 rounded-xl bg-muted/50 p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarClock className="size-3.5 text-primary" /> Next class
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {next.day} · {next.time}
                  </dd>
                  <dd className="text-xs text-muted-foreground">{next.topic}</dd>
                </div>
              </dl>

              <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                View students
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
