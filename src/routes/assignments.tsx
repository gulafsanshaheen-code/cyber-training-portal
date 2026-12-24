import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, FileQuestion, MessageSquareText } from "lucide-react";
import { DashboardHeader, Pill, StatCard, StatGrid } from "@/components/dashboard/parts";
import { useStudent } from "@/components/student-state";
import { coursework } from "@/data/student";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/assignments")({
  head: () => ({
    meta: pageMeta(
      "Assignments & Quizzes",
      "Your assignments and quizzes with due dates, marks and trainer feedback.",
    ),
  }),
  component: Assignments,
});

function Assignments() {
  const { trainer } = useStudent();
  const graded = coursework.filter((item) => item.marks !== null);
  const scored = graded.reduce((sum, item) => sum + (item.marks ?? 0), 0);
  const outOf = graded.reduce((sum, item) => sum + item.maxMarks, 0);
  const pending = coursework.filter((item) => item.status === "Pending");

  return (
    <>
      <DashboardHeader
        eyebrow="Coursework"
        title="Assignments & Quizzes"
        subtitle={`Marked by ${trainer?.name ?? "your trainer"}`}
      />

      <StatGrid>
        <StatCard
          label="Average score"
          value={`${Math.round((scored / Math.max(1, outOf)) * 100)}%`}
          hint={`${scored} of ${outOf} marks so far`}
          icon={ClipboardList}
          highlight
        />
        <StatCard
          label="Graded"
          value={String(graded.length)}
          hint="With trainer feedback"
          icon={MessageSquareText}
        />
        <StatCard
          label="To submit"
          value={String(pending.length)}
          hint={pending[0] ? `Next due ${pending[0].due}` : "Nothing pending"}
          icon={FileQuestion}
        />
        <StatCard
          label="Awaiting marks"
          value={String(coursework.filter((item) => item.status === "Submitted").length)}
          hint="Submitted, not yet graded"
          icon={ClipboardList}
        />
      </StatGrid>

      <ul className="mt-4 space-y-3">
        {coursework.map((item) => (
          <li key={item.id} className="rounded-2xl border bg-card p-4 md:p-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2">
                  <Pill tone={item.type === "Quiz" ? "muted" : "primary"}>{item.type}</Pill>
                  <Pill tone={item.status === "Graded" ? "primary" : "muted"}>{item.status}</Pill>
                </p>
                <h2 className="mt-2 font-display text-base font-semibold">{item.title}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">Due {item.due}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-display text-2xl font-semibold">
                  {item.marks ?? "–"}
                  <span className="text-sm font-normal text-muted-foreground">/{item.maxMarks}</span>
                </p>
                <p className="text-xs text-muted-foreground">Marks</p>
              </div>
            </div>
            <div className="mt-3 rounded-xl bg-muted/50 p-3 text-sm">
              <p className="text-xs font-medium text-muted-foreground">Trainer feedback</p>
              <p className="mt-1">
                {item.feedback ??
                  (item.status === "Submitted"
                    ? "Submitted. Feedback will appear here once it is graded."
                    : "Not submitted yet.")}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
