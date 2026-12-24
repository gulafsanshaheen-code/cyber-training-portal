import { Download, FileText, Send, Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Initials, Panel, Pill } from "@/components/dashboard/parts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { initials } from "@/data/selectors";
import type { Lesson } from "@/data/student";
import { lessonDoubts, lessonMaterials } from "@/data/student";
import { downloadBlob, useJsPdf } from "@/hooks/use-jspdf";
import { cn } from "@/lib/utils";

export function Materials({ lesson, course }: { lesson: Lesson; course: string }) {
  const JsPdf = useJsPdf();
  const materials = lessonMaterials(lesson);

  const download = (name: string) => {
    if (!JsPdf) return;
    const doc = new JsPdf();
    doc.setFontSize(18);
    doc.text(name, 20, 30);
    doc.setFontSize(11);
    doc.text(`${course} - Lesson ${lesson.number}: ${lesson.title}`, 20, 42);
    doc.text("Sample material from the Cryptus Cyber Portal demo.", 20, 54);
    doc.text("The real handout will replace this page.", 20, 62);
    downloadBlob(doc.output("blob"), `${name.replace(/[^a-z0-9]+/gi, "-")}.pdf`);
    toast.success(`Downloaded "${name}"`);
  };

  return (
    <Panel title="Materials" description="Handouts for this lesson">
      <ul className="divide-y divide-border">
        {materials.map((material) => (
          <li key={material.name} className="flex items-center gap-3 py-2.5">
            <FileText className="size-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{material.name}</p>
              <p className="text-xs text-muted-foreground">PDF · {material.size}</p>
            </div>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0"
              disabled={!JsPdf}
              aria-label={`Download ${material.name}`}
              onClick={() => download(material.name)}
            >
              <Download className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const starLabels = ["Poor", "Fair", "Good", "Very good", "Excellent"];

export function ClassRating({ value, onRate }: { value: number; onRate: (stars: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <Panel title="Rate this class" description="Your rating goes to the trainer and the institute">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex" role="group" aria-label="Class rating">
          {starLabels.map((label, i) => {
            const stars = i + 1;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={value === stars}
                aria-label={`${stars} ${stars === 1 ? "star" : "stars"}`}
                onMouseEnter={() => setHover(stars)}
                onMouseLeave={() => setHover(0)}
                onClick={() => {
                  onRate(stars);
                  toast.success("Thanks for rating this class");
                }}
                className="rounded-md p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={cn(
                    "size-7",
                    stars <= shown ? "fill-primary text-primary" : "text-muted-foreground",
                  )}
                />
              </button>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground">
          {shown ? `${shown}/5 · ${starLabels[shown - 1] ?? ""}` : "Tap a star to rate"}
        </p>
      </div>
    </Panel>
  );
}

export function DoubtsThread({
  lesson,
  trainerName,
  classmates,
  myName,
}: {
  lesson: Lesson;
  trainerName: string;
  classmates: [string, string];
  myName: string;
}) {
  const [mine, setMine] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const doubts = lessonDoubts(lesson, classmates);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMine((prev) => [...prev, text]);
    setDraft("");
    toast.success("Doubt posted. Your trainer will reply here.");
  };

  return (
    <Panel title="Doubts" description="Questions from your batch, answered by the trainer">
      <ul className="space-y-5">
        {doubts.map((doubt) => (
          <li key={doubt.question}>
            <div className="flex gap-3">
              <Initials>{initials(doubt.student)}</Initials>
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-medium">{doubt.student}</span>{" "}
                  <span className="text-xs text-muted-foreground">· {doubt.when}</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{doubt.question}</p>
              </div>
            </div>
            <div className="mt-3 ml-11 rounded-xl border border-primary/20 bg-primary/5 p-3">
              <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                {trainerName} <Pill tone="primary">Trainer</Pill>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{doubt.answer}</p>
            </div>
          </li>
        ))}
        {mine.map((text, i) => (
          <li key={`${i}-${text}`} className="flex gap-3">
            <Initials>{initials(myName)}</Initials>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                {myName} <Pill>Awaiting trainer reply</Pill>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={submit} className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-end">
        <Textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask your doubt about this lesson"
          aria-label="Your doubt"
          rows={2}
          className="min-h-0 flex-1 rounded-xl"
        />
        <Button type="submit" disabled={!draft.trim()} className="shrink-0">
          <Send className="size-4" /> Post doubt
        </Button>
      </form>
    </Panel>
  );
}
