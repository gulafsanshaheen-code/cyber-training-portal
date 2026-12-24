import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardHeader, Initials, Panel, Pill } from "@/components/dashboard/parts";
import { useTrainer } from "@/components/trainer-state";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { initials } from "@/data/selectors";
import { doubtInbox, type Doubt } from "@/data/trainer";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/doubts")({
  head: () => ({
    meta: pageMeta("Doubts", "Unanswered questions from students across your lessons, with a reply box."),
  }),
  component: DoubtsPage,
});

function DoubtHead({ doubt }: { doubt: Doubt }) {
  return (
    <div className="flex items-start gap-3">
      <Initials>{initials(doubt.studentName)}</Initials>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{doubt.studentName}</p>
        <p className="text-xs text-muted-foreground">
          {doubt.batchName} · {doubt.when}
        </p>
        <p className="mt-1 font-mono text-xs text-primary">{doubt.lesson}</p>
        <p className="mt-2 text-sm">{doubt.question}</p>
      </div>
    </div>
  );
}

function DoubtCard({ doubt }: { doubt: Doubt }) {
  const { reply } = useTrainer();
  const [text, setText] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    reply(doubt.id, text.trim());
    toast.success(`Reply sent to ${doubt.studentName}`);
  };

  return (
    <li className="rounded-2xl border bg-card p-4 md:p-5" data-testid="open-doubt">
      <DoubtHead doubt={doubt} />
      <form onSubmit={submit} className="mt-4 space-y-2 sm:pl-11">
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label={`Reply to ${doubt.studentName}`}
          placeholder="Write your reply"
          rows={3}
          className="rounded-lg"
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={!text.trim()}>
            <Send className="size-4" /> Send reply
          </Button>
        </div>
      </form>
    </li>
  );
}

function DoubtsPage() {
  const { me, batches, replies } = useTrainer();
  if (!me) return null;

  const all = doubtInbox(batches);
  const open = all.filter((doubt) => replies[doubt.id] === undefined);
  const answered = all.filter((doubt) => replies[doubt.id] !== undefined);

  return (
    <>
      <DashboardHeader
        eyebrow={`Trainer · ${me.name}`}
        title="Doubts"
        subtitle={
          open.length === 0
            ? "No unanswered questions."
            : `${open.length} unanswered ${open.length === 1 ? "question" : "questions"} across your lessons.`
        }
      />

      {open.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card/60 p-8 text-center">
          <CheckCircle2 className="mx-auto size-8 text-primary" />
          <p className="mt-3 font-display text-lg font-semibold">Inbox clear</p>
          <p className="mt-1 text-sm text-muted-foreground">Every question has a reply.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {open.map((doubt) => (
            <DoubtCard key={doubt.id} doubt={doubt} />
          ))}
        </ul>
      )}

      {answered.length > 0 ? (
        <Panel title="Answered this visit" description="Students see your reply on the lesson page" className="mt-4">
          <ul className="divide-y divide-border">
            {answered.map((doubt) => (
              <li key={doubt.id} className="py-4 first:pt-0 last:pb-0" data-testid="answered-doubt">
                <DoubtHead doubt={doubt} />
                <div className="mt-3 rounded-xl border-l-2 border-primary bg-primary/5 p-3 sm:ml-11">
                  <p className="flex items-center gap-2 text-xs font-medium">
                    {me.name} <Pill tone="primary">Trainer</Pill>
                  </p>
                  <p className="mt-1 text-sm">{replies[doubt.id]}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </>
  );
}
