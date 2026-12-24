import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { useTrainer } from "@/components/trainer-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Batch } from "@/data/mock";
import { formatDay, TODAY_ISO } from "@/data/staff";
import { allLessons } from "@/data/student";
import { classMode, moduleNames } from "@/data/trainer";

function Field({ id, label, wide, children }: { id: string; label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function Pick({
  id,
  value,
  options,
  onChange,
}: {
  id: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="rounded-lg">
        <SelectValue>{options.find((option) => option.value === value)?.label ?? "Choose"}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function FormShell({ onSubmit, action, children }: { onSubmit: () => void; action: string; children: ReactNode }) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
      <div className="flex justify-end">
        <Button type="submit">{action}</Button>
      </div>
    </form>
  );
}

/** The batch picker every form shares, and the batch it currently points at. */
function useBatchChoice(batches: Batch[]) {
  const [batchId, setBatchId] = useState(batches[0]?.id ?? "");
  const batch = batches.find((entry) => entry.id === batchId) ?? batches[0];
  const options = batches.map((entry) => ({ value: entry.id, label: entry.name }));
  return { batch, batchId: batch?.id ?? "", setBatchId, options };
}

export function LessonForm({ batches }: { batches: Batch[] }) {
  const { addContent } = useTrainer();
  const choice = useBatchChoice(batches);
  const modules = choice.batch ? moduleNames(choice.batch) : [];
  const [moduleName, setModuleName] = useState("");
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState("45");
  const [summary, setSummary] = useState("");
  const module = modules.includes(moduleName) ? moduleName : (modules[0] ?? "");

  const save = () => {
    if (!choice.batch) return;
    addContent({
      kind: "Lesson",
      title: title.trim(),
      detail: `${choice.batch.name} · ${module} · ${minutes} min`,
    });
    toast.success("Lesson created", { description: title.trim() });
    setTitle("");
    setSummary("");
  };

  return (
    <FormShell onSubmit={save} action="Create lesson">
      <Field id="lesson-batch" label="Batch">
        <Pick id="lesson-batch" value={choice.batchId} options={choice.options} onChange={choice.setBatchId} />
      </Field>
      <Field id="lesson-module" label="Module">
        <Pick
          id="lesson-module"
          value={module}
          options={modules.map((name) => ({ value: name, label: name }))}
          onChange={setModuleName}
        />
      </Field>
      <Field id="lesson-title" label="Lesson title" wide>
        <Input
          id="lesson-title"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Enumerating SMB shares"
          className="rounded-lg"
        />
      </Field>
      <Field id="lesson-minutes" label="Length (minutes)">
        <Input
          id="lesson-minutes"
          type="number"
          min={5}
          max={240}
          required
          value={minutes}
          onChange={(event) => setMinutes(event.target.value)}
          className="rounded-lg"
        />
      </Field>
      <Field id="lesson-summary" label="What students will learn (optional)" wide>
        <Textarea
          id="lesson-summary"
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          rows={3}
          className="rounded-lg"
        />
      </Field>
    </FormShell>
  );
}

export function MaterialForm({ batches }: { batches: Batch[] }) {
  const { addContent } = useTrainer();
  const choice = useBatchChoice(batches);
  const lessons = choice.batch ? allLessons(choice.batch.courseId) : [];
  const [lessonId, setLessonId] = useState("");
  const [title, setTitle] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileKey, setFileKey] = useState(0);
  const lesson = lessons.find((entry) => entry.id === lessonId) ?? lessons[0];

  const save = () => {
    if (!lesson) return;
    addContent({
      kind: "Material",
      title: title.trim(),
      detail: `Lesson ${lesson.number}: ${lesson.title} · ${fileName}`,
    });
    toast.success("Material uploaded", { description: fileName });
    setTitle("");
    setFileName("");
    setFileKey((key) => key + 1);
  };

  return (
    <FormShell onSubmit={save} action="Upload material">
      <Field id="material-batch" label="Batch">
        <Pick id="material-batch" value={choice.batchId} options={choice.options} onChange={choice.setBatchId} />
      </Field>
      <Field id="material-lesson" label="Lesson">
        <Pick
          id="material-lesson"
          value={lesson?.id ?? ""}
          options={lessons.map((entry) => ({ value: entry.id, label: `${entry.number}. ${entry.title}` }))}
          onChange={setLessonId}
        />
      </Field>
      <Field id="material-title" label="Material name" wide>
        <Input
          id="material-title"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Slides, lab worksheet, cheat sheet"
          className="rounded-lg"
        />
      </Field>
      <Field id="material-file" label="File" wide>
        <Input
          key={fileKey}
          id="material-file"
          type="file"
          required
          onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
          className="rounded-lg file:mr-3 file:text-primary"
        />
      </Field>
    </FormShell>
  );
}

export function ClassForm({ batches }: { batches: Batch[] }) {
  const { addContent } = useTrainer();
  const choice = useBatchChoice(batches);
  const [date, setDate] = useState(TODAY_ISO);
  const [time, setTime] = useState("19:00");
  const [topic, setTopic] = useState("");
  const [modeChoice, setModeChoice] = useState("");
  const mode = modeChoice || (choice.batch ? classMode(choice.batch) : "Online");

  const save = () => {
    if (!choice.batch) return;
    addContent({
      kind: "Class",
      title: topic.trim(),
      detail: `${choice.batch.name} · ${formatDay(date)}, ${time} · ${mode === "Online" ? "Online on Zoom" : `Classroom, ${choice.batch.room}`}`,
    });
    toast.success("Class scheduled", { description: `${formatDay(date)} at ${time}` });
    setTopic("");
  };

  return (
    <FormShell onSubmit={save} action="Schedule class">
      <Field id="class-batch" label="Batch">
        <Pick
          id="class-batch"
          value={choice.batchId}
          options={choice.options}
          onChange={(value) => {
            choice.setBatchId(value);
            setModeChoice("");
          }}
        />
      </Field>
      <Field id="class-mode" label="Class type">
        <Pick
          id="class-mode"
          value={mode}
          options={[
            { value: "Online", label: "Online on Zoom" },
            { value: "Offline", label: "In the classroom" },
          ]}
          onChange={setModeChoice}
        />
      </Field>
      <Field id="class-date" label="Date">
        <Input
          id="class-date"
          type="date"
          required
          min={TODAY_ISO}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="rounded-lg"
        />
      </Field>
      <Field id="class-time" label="Start time">
        <Input
          id="class-time"
          type="time"
          required
          value={time}
          onChange={(event) => setTime(event.target.value)}
          className="rounded-lg"
        />
      </Field>
      <Field id="class-topic" label="Topic" wide>
        <Input
          id="class-topic"
          required
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          placeholder="e.g. Revision before the module test"
          className="rounded-lg"
        />
      </Field>
    </FormShell>
  );
}

export function AssessmentForm({ batches }: { batches: Batch[] }) {
  const { addContent } = useTrainer();
  const choice = useBatchChoice(batches);
  const [type, setType] = useState("Assignment");
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("2026-12-31");
  const [maxMarks, setMaxMarks] = useState("20");
  const [brief, setBrief] = useState("");
  const kind = type === "Quiz" ? "Quiz" : "Assignment";

  const save = () => {
    if (!choice.batch) return;
    addContent({
      kind,
      title: title.trim(),
      detail: `${choice.batch.name} · Due ${formatDay(due)} · ${maxMarks} marks`,
    });
    toast.success(`${kind} created`, { description: title.trim() });
    setTitle("");
    setBrief("");
  };

  return (
    <FormShell onSubmit={save} action={`Create ${kind.toLowerCase()}`}>
      <Field id="work-type" label="Type">
        <Pick
          id="work-type"
          value={kind}
          options={[
            { value: "Assignment", label: "Assignment" },
            { value: "Quiz", label: "Quiz" },
          ]}
          onChange={setType}
        />
      </Field>
      <Field id="work-batch" label="Batch">
        <Pick id="work-batch" value={choice.batchId} options={choice.options} onChange={choice.setBatchId} />
      </Field>
      <Field id="work-title" label="Title" wide>
        <Input
          id="work-title"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={kind === "Quiz" ? "e.g. Quiz 4: Privilege escalation" : "e.g. Scan report for the practice network"}
          className="rounded-lg"
        />
      </Field>
      <Field id="work-due" label="Due date">
        <Input
          id="work-due"
          type="date"
          required
          min={TODAY_ISO}
          value={due}
          onChange={(event) => setDue(event.target.value)}
          className="rounded-lg"
        />
      </Field>
      <Field id="work-marks" label="Maximum marks">
        <Input
          id="work-marks"
          type="number"
          min={1}
          max={100}
          required
          value={maxMarks}
          onChange={(event) => setMaxMarks(event.target.value)}
          className="rounded-lg"
        />
      </Field>
      <Field id="work-brief" label={kind === "Quiz" ? "Questions or instructions (optional)" : "Instructions (optional)"} wide>
        <Textarea
          id="work-brief"
          value={brief}
          onChange={(event) => setBrief(event.target.value)}
          rows={3}
          className="rounded-lg"
        />
      </Field>
    </FormShell>
  );
}
