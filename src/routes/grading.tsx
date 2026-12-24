import { createFileRoute } from "@tanstack/react-router";
import { Paperclip } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardHeader, Panel, Pill } from "@/components/dashboard/parts";
import { useTrainer } from "@/components/trainer-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { isValidMarks } from "@/data/rules";
import { submissionsFor, type Submission } from "@/data/trainer";
import { cn } from "@/lib/utils";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/grading")({
  head: () => ({
    meta: pageMeta("Grading", "Submissions from your batches, with marks entry and feedback."),
  }),
  component: GradingPage,
});

function GradeForm({ submission }: { submission: Submission }) {
  const { saveGrade } = useTrainer();
  const [marks, setMarks] = useState(submission.marks === null ? "" : String(submission.marks));
  const [feedback, setFeedback] = useState(submission.feedback);
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = Number(marks);
    if (marks.trim() === "" || !isValidMarks(value, submission.maxMarks)) {
      setError(`Marks must be a whole number from 0 to ${submission.maxMarks}.`);
      return;
    }
    setError("");
    saveGrade(submission.id, value, feedback.trim());
    toast.success(`Marks saved for ${submission.studentName}`, {
      description: `${value} / ${submission.maxMarks} · ${submission.title}`,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="rounded-xl bg-muted/50 p-3 text-sm">
        <p className="font-medium">{submission.title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {submission.type} · {submission.batchName} · Submitted {submission.submitted}
        </p>
        <p className="mt-2 flex items-center gap-1.5 font-mono text-xs text-primary">
          <Paperclip className="size-3.5 shrink-0" /> <span className="min-w-0 break-all">{submission.attachment}</span>
        </p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="grade-marks">Marks (out of {submission.maxMarks})</Label>
        <Input
          id="grade-marks"
          inputMode="numeric"
          value={marks}
          onChange={(event) => setMarks(event.target.value)}
          aria-invalid={error !== ""}
          className="w-28 rounded-lg font-mono"
        />
        {error ? (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="grade-feedback">Feedback for the student</Label>
        <Textarea
          id="grade-feedback"
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          rows={4}
          placeholder="What went well, and what to improve"
          className="rounded-lg"
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit">Save marks</Button>
      </div>
    </form>
  );
}

function GradingPage() {
  const { me, batches, grades } = useTrainer();
  const [selectedId, setSelectedId] = useState("");
  if (!me) return null;

  const submissions = submissionsFor(batches).map((submission) => {
    const saved = grades[submission.id];
    return saved ? { ...submission, marks: saved.marks, feedback: saved.feedback } : submission;
  });
  const waiting = submissions.filter((submission) => submission.marks === null);
  const selected =
    submissions.find((submission) => submission.id === selectedId) ?? waiting[0] ?? submissions[0];

  return (
    <>
      <DashboardHeader
        eyebrow={`Trainer · ${me.name}`}
        title="Grading"
        subtitle={`${waiting.length} of ${submissions.length} submissions are waiting for marks.`}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <Panel title="Submissions" description="Choose one to enter marks and feedback">
          <ul className="space-y-2">
            {submissions.map((submission) => (
              <li key={submission.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(submission.id)}
                  aria-pressed={selected?.id === submission.id}
                  className={cn(
                    "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3 text-left transition-colors hover:border-primary/40",
                    selected?.id === submission.id && "border-primary/50 bg-primary/5",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{submission.studentName}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {submission.title} · {submission.submitted}
                    </span>
                  </span>
                  {submission.marks === null ? (
                    <Pill tone="danger">To grade</Pill>
                  ) : (
                    <Pill tone="primary">
                      {submission.marks} / {submission.maxMarks}
                    </Pill>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        {selected ? (
          <Panel title={selected.studentName} description={selected.studentId} className="self-start">
            <GradeForm key={`${selected.id}-${selected.marks ?? "new"}`} submission={selected} />
          </Panel>
        ) : null}
      </div>
    </>
  );
}
