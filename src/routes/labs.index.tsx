import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, FlaskConical, Trophy } from "lucide-react";
import { DashboardHeader, Pill } from "@/components/dashboard/parts";
import { useStudent } from "@/components/student-state";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { labs } from "@/data/mock";
import { labGuide, pointsBands } from "@/data/student";
import { pageMeta } from "@/lib/meta";

interface LabSearch {
  category?: string;
  difficulty?: string;
  points?: string;
}

const text = (value: unknown) => (typeof value === "string" && value !== "" ? value : undefined);

export const Route = createFileRoute("/labs/")({
  validateSearch: (search: Record<string, unknown>): LabSearch => {
    const category = text(search["category"]);
    const difficulty = text(search["difficulty"]);
    const points = text(search["points"]);
    return {
      ...(category ? { category } : {}),
      ...(difficulty ? { difficulty } : {}),
      ...(points ? { points } : {}),
    };
  },
  head: () => ({
    meta: pageMeta("Labs", "Hands-on cybersecurity labs by category, difficulty and points."),
  }),
  component: LabCatalogue,
});

const categories = [...new Set(labs.map((lab) => lab.category))];
const difficulties = ["Easy", "Medium", "Hard"];

function LabCatalogue() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { points, labsDone, isLabDone } = useStudent();

  const band = pointsBands.find((entry) => entry.id === search.points);
  const shown = labs.filter(
    (lab) =>
      (!search.category || lab.category === search.category) &&
      (!search.difficulty || lab.difficulty === search.difficulty) &&
      (!band || band.matches(lab.points)),
  );
  const filtered = Boolean(search.category ?? search.difficulty ?? search.points);

  const setFilter = (key: keyof LabSearch, value: string) => {
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next: LabSearch = { ...prev };
        if (value === "all") delete next[key];
        else next[key] = value;
        return next;
      },
    });
  };

  return (
    <>
      <DashboardHeader
        eyebrow="Practice range"
        title="Labs"
        subtitle="Pick a lab, start it and capture the flag to earn its points."
      />

      <div className="mb-4 grid grid-cols-2 gap-3 md:max-w-md">
        <div className="rounded-2xl border border-primary/30 bg-card p-4 shadow-glow">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Trophy className="size-4 text-primary" /> My points
          </p>
          <p data-testid="my-points" className="mt-1 font-display text-2xl font-semibold">
            {points.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <FlaskConical className="size-4 text-primary" /> Labs completed
          </p>
          <p className="mt-1 font-display text-2xl font-semibold">
            {labsDone}/{labs.length}
          </p>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-2 rounded-2xl border bg-card p-3 sm:grid-cols-3 lg:flex lg:items-center">
        <Select value={search.category ?? "all"} onValueChange={(value) => setFilter("category", value)}>
          <SelectTrigger aria-label="Category" className="rounded-lg lg:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={search.difficulty ?? "all"}
          onValueChange={(value) => setFilter("difficulty", value)}
        >
          <SelectTrigger aria-label="Difficulty" className="rounded-lg lg:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All difficulties</SelectItem>
            {difficulties.map((difficulty) => (
              <SelectItem key={difficulty} value={difficulty}>
                {difficulty}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={band?.id ?? "all"} onValueChange={(value) => setFilter("points", value)}>
          <SelectTrigger aria-label="Points" className="rounded-lg lg:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any points</SelectItem>
            {pointsBands.map((entry) => (
              <SelectItem key={entry.id} value={entry.id}>
                {entry.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground sm:col-span-2 lg:ml-auto">
          {shown.length} of {labs.length} labs
        </p>
        {filtered ? (
          <Button variant="ghost" size="sm" asChild>
            <Link to="/labs">Clear filters</Link>
          </Button>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No labs match these filters.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((lab) => {
            const done = isLabDone(lab.id);
            return (
              <Link
                key={lab.id}
                to="/labs/$labId"
                params={{ labId: lab.id }}
                className="flex flex-col rounded-2xl border bg-card p-5 transition-colors hover:border-primary/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="flex flex-wrap gap-1.5">
                    <Pill>{lab.category}</Pill>
                    <Pill tone={lab.difficulty === "Hard" ? "danger" : "muted"}>{lab.difficulty}</Pill>
                  </p>
                  <span className="shrink-0 font-mono text-sm text-primary">{lab.points} pts</span>
                </div>
                <h2 className="mt-3 font-display text-lg font-semibold">{lab.name}</h2>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{labGuide(lab).brief}</p>
                <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  {done ? (
                    <>
                      <CheckCircle2 className="size-4" /> Completed
                    </>
                  ) : (
                    "Open lab"
                  )}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
