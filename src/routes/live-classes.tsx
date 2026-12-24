import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, Video } from "lucide-react";
import { toast } from "sonner";
import { DashboardHeader, Panel, Pill } from "@/components/dashboard/parts";
import { useStudent } from "@/components/student-state";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { attendanceFor, liveClassesFor } from "@/data/student";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/live-classes")({
  head: () => ({
    meta: pageMeta("Live Classes", "This week's live class schedule and your attendance."),
  }),
  component: LiveClasses,
});

function LiveClasses() {
  const { me, batch, trainer } = useStudent();
  const classes = liveClassesFor(me);
  const attendance = attendanceFor(me);

  return (
    <>
      <DashboardHeader
        eyebrow={batch?.name ?? "Live classes"}
        title="Live Classes"
        subtitle={`${batch?.timing ?? ""} · Trainer ${trainer?.name ?? "to be assigned"}`}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Weekly schedule"
          description="21 Dec to 30 Dec 2026"
          className="lg:col-span-2"
        >
          <ul className="divide-y divide-border">
            {classes.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                    {item.day}
                    {item.time ? <span>· {item.time}</span> : null}
                    {item.status === "today" ? <Pill tone="primary">Today</Pill> : null}
                  </p>
                  <p className="mt-1 truncate text-sm font-medium">{item.topic}</p>
                  <p className="text-xs text-muted-foreground">{item.kind}</p>
                </div>
                <div className="shrink-0">
                  {item.status === "attended" ? <Pill tone="primary">Attended</Pill> : null}
                  {item.status === "holiday" ? <Pill>Holiday</Pill> : null}
                  {item.status === "today" || item.status === "upcoming" ? (
                    <Button
                      size="sm"
                      variant={item.status === "today" ? "default" : "outline"}
                      aria-label={`Join on Zoom: ${item.day}`}
                      onClick={() =>
                        toast("Zoom would open here", {
                          description: `${item.topic} · ${item.day}. Meeting links are not connected in this demo.`,
                        })
                      }
                    >
                      <Video className="size-4" /> Join on Zoom
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-4">
          <section className="rounded-2xl border border-primary/30 bg-card p-5 shadow-glow">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-muted-foreground">Attendance</p>
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CalendarCheck className="size-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-4xl font-semibold tracking-tight">
              {attendance.percent}%
            </p>
            <Progress value={attendance.percent} className="mt-3 h-2" aria-label="Attendance" />
            <p className="mt-3 text-sm text-muted-foreground">
              {attendance.attended} of {attendance.held} classes attended
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {attendance.percent >= 75
                ? "You are above the 75% needed for the certificate."
                : "You need 75% for the certificate. Attend the next classes to catch up."}
            </p>
          </section>

          <Panel title="Before you join">
            <ul className="list-disc space-y-1.5 pl-4 text-sm text-muted-foreground">
              <li>Join 5 minutes early with your camera on.</li>
              <li>Attendance is marked from your Zoom join time.</li>
              <li>Missed a class? The recording is on its lesson page.</li>
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
