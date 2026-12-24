import { SendHorizontal, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import {
  askData,
  askQuestions,
  matchQuestion,
  type BranchScope,
  type Insight,
} from "@/data/admin";
import { formatINRShort } from "@/lib/format";

interface Exchange {
  id: number;
  question: string;
  /** Null when the preview has no answer for what was typed. */
  insight: Insight | null;
}

const chartConfig = { value: { label: "Value", color: "var(--chart-1)" } } satisfies ChartConfig;
const NO_ANSWER =
  "In this preview I can answer the three suggested questions. Pick one of them below.";

function MiniChart({ insight }: { insight: Insight }) {
  const tick = (value: number) => (insight.unit === "inr" ? formatINRShort(value) : `${value}%`);
  const axis = { tickLine: false, axisLine: false, fontSize: 11 } as const;
  return (
    <figure className="mt-3 rounded-xl border bg-background/60 p-3" data-testid="answer-chart">
      <figcaption className="mb-2 text-xs font-medium text-muted-foreground">{insight.chartTitle}</figcaption>
      <ChartContainer config={chartConfig} className="aspect-auto h-36 w-full">
        {insight.chartKind === "line" ? (
          <LineChart data={insight.points} margin={{ left: -16, right: 12, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" {...axis} tickMargin={6} />
            <YAxis {...axis} domain={[50, 100]} tickFormatter={tick} />
            <Line
              isAnimationActive={false}
              dataKey="value"
              type="monotone"
              stroke="var(--color-value)"
              strokeWidth={2}
              dot={{ r: 3, fill: "var(--color-value)" }}
            />
          </LineChart>
        ) : (
          <BarChart data={insight.points} margin={{ left: -8, right: 12, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" {...axis} tickMargin={6} />
            <YAxis {...axis} tickFormatter={tick} />
            <Bar isAnimationActive={false} dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {insight.points.map((point) => (
                <Cell
                  key={point.label}
                  fill={point.label === insight.highlight ? "var(--chart-1)" : "var(--chart-4)"}
                />
              ))}
            </Bar>
          </BarChart>
        )}
      </ChartContainer>
    </figure>
  );
}

/** Types the answer out, then shows its chart. People who prefer reduced motion get it at once. */
function Answer({ text, insight }: { text: string; insight: Insight | null }) {
  const [shown, setShown] = useState(0);
  const done = shown >= text.length;

  useEffect(() => {
    if (done) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setInterval(() => {
      setShown((count) => (still ? text.length : Math.min(text.length, count + 3)));
    }, 18);
    return () => window.clearInterval(timer);
  }, [done, text]);

  return (
    <div className="rounded-2xl rounded-tl-sm border bg-secondary/40 p-3 md:p-4">
      {/* Screen readers get the whole answer once, not letter by letter. */}
      <p className="sr-only" data-testid="answer-text">
        {done ? text : ""}
      </p>
      <p aria-hidden="true" className="text-sm leading-relaxed">
        {text.slice(0, shown)}
        {done ? null : <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 bg-primary" />}
      </p>
      {done && insight ? <MiniChart insight={insight} /> : null}
    </div>
  );
}

export function AskData({ scope }: { scope: BranchScope }) {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [typed, setTyped] = useState("");

  const ask = (question: string) => {
    const text = question.trim();
    if (!text) return;
    const match = matchQuestion(text);
    setExchanges((prev) => [
      ...prev,
      { id: prev.length + 1, question: text, insight: match ? askData(match, scope) : null },
    ]);
    setTyped("");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(typed);
  };

  return (
    <section
      aria-labelledby="ask-data-title"
      className="mb-4 rounded-2xl border border-primary/30 bg-card p-4 shadow-glow md:p-5"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h2 id="ask-data-title" className="flex items-center gap-2 font-display text-base font-semibold">
            <Sparkles className="size-4 shrink-0 text-primary" /> Ask your data
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Ask a question about the institute in plain words.
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-medium text-primary">
          AI assistant (preview)
        </span>
      </div>

      {exchanges.length > 0 ? (
        <ol className="mt-4 space-y-3" aria-live="polite">
          {exchanges.map((exchange) => (
            <li key={exchange.id} className="space-y-2">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
                {exchange.question}
              </p>
              <div className="max-w-2xl">
                <Answer text={exchange.insight?.answer ?? NO_ANSWER} insight={exchange.insight} />
              </div>
            </li>
          ))}
        </ol>
      ) : null}

      <form onSubmit={submit} className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <Input
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          aria-label="Ask a question"
          placeholder="Ask about fees, attendance or leads"
          className="h-10 rounded-lg"
        />
        <Button type="submit" className="h-10" disabled={typed.trim() === ""}>
          <SendHorizontal className="size-4" /> <span className="hidden sm:inline">Ask</span>
          <span className="sr-only sm:hidden">Ask</span>
        </Button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {askQuestions.map((question) => (
          <button
            key={question.id}
            type="button"
            onClick={() => ask(question.text)}
            className="rounded-full border bg-secondary/50 px-3 py-1.5 text-left text-xs font-medium transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {question.text}
          </button>
        ))}
      </div>
    </section>
  );
}
