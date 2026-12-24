import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Check, Flag, Hand, Lightbulb, Play, RotateCcw, Square, Timer } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardHeader, Panel, Pill } from "@/components/dashboard/parts";
import { LabTerminal } from "@/components/student/lab-terminal";
import { BackArrow, BackLink, MissingLab, PageFailed } from "@/components/student/page-bits";
import { useStudent } from "@/components/student-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCountdown, HINT_COST, isCorrectFlag, LAB_MINUTES } from "@/data/rules";
import { labById, labGuide } from "@/data/student";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/labs/$labId")({
  loader: ({ params }) => {
    const lab = labById(params.labId);
    if (!lab) throw notFound();
    return { lab };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(
          loaderData.lab.name,
          `${loaderData.lab.category} lab, ${loaderData.lab.difficulty}, ${loaderData.lab.points} points.`,
        )
      : [...pageMeta("Lab not found", "This lab does not exist."), { name: "robots", content: "noindex" }],
  }),
  component: LabPage,
  notFoundComponent: MissingLab,
  errorComponent: PageFailed,
});

type FlagResult = "none" | "wrong" | "solved" | "solved-before";

function LabPage() {
  const { lab } = Route.useLoaderData();
  const { me, points, isLabDone, hintTaken, takeHint, solveLab } = useStudent();
  const guide = labGuide(lab);
  const user = (me.name.split(" ")[0] ?? "student").toLowerCase();

  // null: the lab is not running. Otherwise the seconds left on the countdown.
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [session, setSession] = useState(0);
  const [handRaised, setHandRaised] = useState(false);
  const [flag, setFlag] = useState("");
  const [result, setResult] = useState<FlagResult>("none");

  const running = secondsLeft !== null && secondsLeft > 0;
  const done = isLabDone(lab.id);
  const hintShown = hintTaken(lab.id);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((left) => (left === null ? null : Math.max(0, left - 1)));
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const start = () => {
    setSecondsLeft(LAB_MINUTES * 60);
    setSession((n) => n + 1);
  };
  const stop = () => {
    setSecondsLeft(null);
    setSession((n) => n + 1);
    setHandRaised(false);
  };

  const submitFlag = (event: FormEvent) => {
    event.preventDefault();
    if (!isCorrectFlag(flag)) {
      setResult("wrong");
      return;
    }
    setResult(solveLab(lab.id) ? "solved" : "solved-before");
  };

  return (
    <>
      <BackLink>
        <Link to="/labs">
          <BackArrow /> Labs
        </Link>
      </BackLink>
      <DashboardHeader
        eyebrow={`${lab.category} · ${lab.difficulty} · ${lab.points} pts`}
        title={lab.name}
        subtitle={guide.brief}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-3">
        {secondsLeft === null ? (
          <Button onClick={start}>
            <Play className="size-4" /> Start Lab
          </Button>
        ) : (
          <>
            <span
              role="timer"
              aria-label="Time left"
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 font-mono text-sm font-medium text-primary",
                secondsLeft === 0 && "border-destructive/40 bg-destructive/10 text-destructive",
              )}
            >
              <Timer className="size-4" />
              {secondsLeft === 0 ? "Time's up" : formatCountdown(secondsLeft)}
            </span>
            <Button variant="outline" onClick={start}>
              <RotateCcw className="size-4" /> Reset
            </Button>
            <Button variant="outline" onClick={stop}>
              <Square className="size-4" /> Stop
            </Button>
          </>
        )}

        <Button
          variant="outline"
          disabled={hintShown}
          onClick={() => {
            takeHint(lab.id);
            toast(`Hint unlocked. ${HINT_COST} points deducted.`);
          }}
        >
          <Lightbulb className="size-4" />
          {hintShown ? "Hint used" : `Hint (-${HINT_COST} pts)`}
        </Button>
        <Button
          variant={handRaised ? "default" : "outline"}
          aria-pressed={handRaised}
          onClick={() => {
            setHandRaised((raised) => !raised);
            toast(handRaised ? "Hand lowered." : "Hand raised. Your trainer has been notified.");
          }}
        >
          <Hand className="size-4" /> {handRaised ? "Hand raised" : "Raise hand"}
        </Button>

        <p className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          My points
          <span data-testid="my-points" className="font-mono text-base font-medium text-primary">
            {points.toLocaleString("en-IN")}
          </span>
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <Panel title="Instructions" description={`Target machine: ${guide.target}`}>
            <ol className="space-y-3">
              {[
                'Press "Start Lab" to boot your lab machine. You have 60 minutes.',
                ...guide.tasks,
                "Find the flag and submit it below.",
              ].map((step, i) => (
                <li key={step} className="flex gap-3 text-sm">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs text-primary">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground">
              Flags look like <span className="font-mono text-foreground">CRYPTUS{"{...}"}</span>.
              Stuck? A hint costs {HINT_COST} points, or raise your hand for the trainer.
            </p>
            {hintShown ? (
              <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm">
                <p className="flex items-center gap-2 font-medium text-primary">
                  <Lightbulb className="size-4" /> Hint
                </p>
                <p className="mt-1 text-muted-foreground">{guide.hint}</p>
              </div>
            ) : null}
          </Panel>

          <Panel
            title="Submit flag"
            description={done ? "You have solved this lab." : `Worth ${lab.points} points`}
          >
            {result === "solved" || result === "solved-before" ? (
              <div role="status" className="flex flex-col items-center py-4 text-center">
                <span className="relative flex size-16 items-center justify-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-primary/40 [animation-iteration-count:3]" />
                  <span className="relative flex size-16 animate-in items-center justify-center rounded-full bg-primary text-primary-foreground duration-500 zoom-in-50">
                    <Check className="size-8" />
                  </span>
                </span>
                <p className="mt-4 animate-in font-display text-xl font-semibold duration-700 fade-in slide-in-from-bottom-2">
                  Flag captured!
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {result === "solved"
                    ? `+${lab.points} points added to your score.`
                    : "Correct. You solved this lab earlier, so no new points were added."}
                </p>
                <Button variant="outline" className="mt-4" asChild>
                  <Link to="/labs">Back to labs</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={submitFlag} className="space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    value={flag}
                    onChange={(event) => {
                      setFlag(event.target.value);
                      setResult("none");
                    }}
                    aria-label="Flag"
                    aria-invalid={result === "wrong"}
                    placeholder="CRYPTUS{...}"
                    autoComplete="off"
                    spellCheck={false}
                    className="rounded-lg font-mono"
                  />
                  <Button type="submit" disabled={!flag.trim()} className="shrink-0">
                    <Flag className="size-4" /> Submit flag
                  </Button>
                </div>
                {result === "wrong" ? (
                  <p role="alert" className="text-sm font-medium text-destructive">
                    Incorrect flag
                  </p>
                ) : null}
              </form>
            )}
          </Panel>
        </div>

        <div className="min-w-0 space-y-3">
          <LabTerminal key={session} lab={lab} user={user} active={running} />
          <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Pill tone={running ? "primary" : "muted"}>{running ? "Machine running" : "Machine off"}</Pill>
            This terminal is simulated: it answers a few commands with sample output.
          </p>
        </div>
      </div>
    </>
  );
}
