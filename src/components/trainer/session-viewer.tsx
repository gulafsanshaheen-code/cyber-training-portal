import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Pill } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { labUser, sessionTranscript, type LabSession } from "@/data/trainer";

export type ViewMode = "live" | "replay";

/** A terminal the trainer can only watch: the student's lines appear one by one. */
function Terminal({ session, mode }: { session: LabSession; mode: ViewMode }) {
  const lines = sessionTranscript(session);
  const user = labUser(session.student);
  const prompt = `${user}@cryptus-lab:~$`;
  // Watching live joins a session that is already under way; a replay starts from the top.
  const [shown, setShown] = useState(mode === "live" ? Math.min(5, lines.length) : 1);
  const scroller = useRef<HTMLDivElement>(null);
  const finished = shown >= lines.length;

  useEffect(() => {
    if (finished) return;
    const timer = window.setTimeout(() => setShown((count) => count + 1), 650);
    return () => window.clearTimeout(timer);
  }, [shown, finished]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [shown]);

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border bg-background">
        <div className="flex items-center gap-2 border-b bg-card px-4 py-2.5">
          <span className="truncate font-mono text-xs text-muted-foreground">{user}@cryptus-lab</span>
          <span className="ml-auto flex shrink-0 items-center gap-2">
            {mode === "live" ? (
              <Pill tone="danger">
                <span className="mr-1.5 size-1.5 animate-pulse rounded-full bg-destructive" /> Live
              </Pill>
            ) : (
              <Pill tone="primary">Replay</Pill>
            )}
            <Pill>Read-only</Pill>
          </span>
        </div>
        <div
          ref={scroller}
          data-testid="viewer-output"
          className="h-72 overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed"
        >
          {lines.slice(0, shown).map((line, i) => (
            <p key={`${i}-${line}`} className={line.startsWith(prompt) ? "text-foreground" : "text-primary/90"}>
              {line}
            </p>
          ))}
          {finished && mode === "live" ? (
            <p className="text-muted-foreground">
              <span className="animate-pulse">▍</span> waiting for {session.student.name.split(" ")[0]} to type…
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {mode === "live"
            ? "You are watching only. The student cannot see that you joined, and you cannot type."
            : finished
              ? "End of the recorded session."
              : `Playing line ${shown} of ${lines.length}`}
        </p>
        {mode === "replay" ? (
          <Button size="sm" variant="outline" onClick={() => setShown(1)} disabled={!finished}>
            <RotateCcw className="size-4" /> Replay again
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function SessionViewer({
  session,
  mode,
  onClose,
}: {
  session: LabSession | undefined;
  mode: ViewMode;
  onClose: () => void;
}) {
  return (
    <Dialog open={session !== undefined} onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display">
            {mode === "live" ? "Watching live" : "Session replay"} · {session?.student.name ?? ""}
          </DialogTitle>
          <DialogDescription>
            {session ? `${session.lab.name} · ${session.lab.difficulty} · ${session.lab.points} pts` : ""}
          </DialogDescription>
        </DialogHeader>
        {session ? <Terminal key={`${session.id}-${mode}`} session={session} mode={mode} /> : null}
      </DialogContent>
    </Dialog>
  );
}
