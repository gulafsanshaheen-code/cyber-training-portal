import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Lab } from "@/data/mock";
import { labGuide, terminalReply } from "@/data/student";

/**
 * A pretend terminal: it answers a handful of commands with canned output.
 * Remount it (change its key) to clear it for a new or reset lab session.
 */
export function LabTerminal({ lab, user, active }: { lab: Lab; user: string; active: boolean }) {
  const prompt = `${user}@cryptus-lab:~$`;
  const [lines, setLines] = useState<string[]>(() =>
    active
      ? [
          "Connecting to the lab machine...",
          `Connected. Target ${labGuide(lab).target} is up.`,
          'Type "help" to see the commands.',
        ]
      : ['Lab is not running. Press "Start Lab" to boot the machine.'],
  );
  const [command, setCommand] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines]);

  const run = (event: FormEvent) => {
    event.preventDefault();
    const typed = command.trim();
    setCommand("");
    if (typed === "clear") {
      setLines([]);
      return;
    }
    setLines((prev) => [...prev, `${prompt} ${typed}`, ...terminalReply(typed, lab, user)]);
  };

  return (
    <div className="overflow-hidden rounded-2xl border bg-background">
      <div className="flex items-center gap-1.5 border-b bg-card px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-destructive/70" />
        <span className="size-2.5 rounded-full bg-muted-foreground/50" />
        <span className="size-2.5 rounded-full bg-primary/80" />
        <span className="ml-2 truncate font-mono text-xs text-muted-foreground">
          {user}@cryptus-lab · simulated terminal
        </span>
      </div>
      <div
        ref={scroller}
        data-testid="terminal-output"
        className="h-72 overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed md:h-80"
      >
        {lines.map((line, i) => (
          <p
            key={`${i}-${line}`}
            className={line.startsWith(prompt) ? "text-foreground" : "text-primary/90"}
          >
            {line}
          </p>
        ))}
      </div>
      <form onSubmit={run} className="flex items-center gap-2 border-t px-4 py-2.5 font-mono text-xs">
        <span className="shrink-0 text-primary">{prompt}</span>
        <input
          value={command}
          onChange={(event) => setCommand(event.target.value)}
          disabled={!active}
          aria-label="Terminal command"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={active ? "type a command" : "start the lab to type"}
          className="min-w-0 flex-1 bg-transparent text-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </form>
    </div>
  );
}
