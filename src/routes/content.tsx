import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, CalendarPlus, ClipboardList, FileUp, type LucideIcon } from "lucide-react";
import { DashboardHeader, Panel, Pill } from "@/components/dashboard/parts";
import { AssessmentForm, ClassForm, LessonForm, MaterialForm } from "@/components/trainer/content-forms";
import { useTrainer } from "@/components/trainer-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ContentKind } from "@/data/trainer";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/content")({
  head: () => ({
    meta: pageMeta("Content", "Create lessons, upload materials, schedule classes and set assignments or quizzes."),
  }),
  component: ContentPage,
});

const kindIcons: Record<ContentKind, LucideIcon> = {
  Lesson: BookOpen,
  Material: FileUp,
  Class: CalendarPlus,
  Assignment: ClipboardList,
  Quiz: ClipboardList,
};

function ContentPage() {
  const { me, batches, created } = useTrainer();
  if (!me) return null;

  return (
    <>
      <DashboardHeader
        eyebrow={`Trainer · ${me.name}`}
        title="Content"
        subtitle="Add lessons, materials, classes and coursework for your batches."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <section className="min-w-0 rounded-2xl border bg-card p-4 md:p-5">
          {/* Remount on a branch change so the forms start from the new trainer's batches. */}
          <Tabs key={me.id} defaultValue="lesson">
            <TabsList className="h-auto flex-wrap justify-start">
              <TabsTrigger value="lesson">Create lesson</TabsTrigger>
              <TabsTrigger value="material">Upload material</TabsTrigger>
              <TabsTrigger value="class">Schedule class</TabsTrigger>
              <TabsTrigger value="work">Assignment or quiz</TabsTrigger>
            </TabsList>
            <TabsContent value="lesson" className="mt-5">
              <LessonForm batches={batches} />
            </TabsContent>
            <TabsContent value="material" className="mt-5">
              <MaterialForm batches={batches} />
            </TabsContent>
            <TabsContent value="class" className="mt-5">
              <ClassForm batches={batches} />
            </TabsContent>
            <TabsContent value="work" className="mt-5">
              <AssessmentForm batches={batches} />
            </TabsContent>
          </Tabs>
        </section>

        <Panel title="Added this visit" description="Kept until the page is reloaded">
          {created.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet. Fill in a form to add your first item.</p>
          ) : (
            <ul className="divide-y divide-border" data-testid="created-list">
              {created.map((item) => {
                const Icon = kindIcons[item.kind];
                return (
                  <li key={item.id} className="flex items-start gap-3 py-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                        <span className="min-w-0 break-words">{item.title}</span>
                        <Pill tone="primary">{item.kind}</Pill>
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
