import { Link } from "@tanstack/react-router";
import { ArrowLeft, SearchX } from "lucide-react";
import type { ReactNode } from "react";

export function BackLink({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground [&_a]:inline-flex [&_a]:items-center [&_a]:gap-1.5 [&_a]:transition-colors [&_a:hover]:text-primary">
      {children}
    </div>
  );
}

export function BackArrow() {
  return <ArrowLeft className="size-4" />;
}

/** Shown by a page whose address names a course, lesson or lab that does not exist. */
export function MissingPage({ what }: { what: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-dashed bg-card/60 p-8 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <SearchX className="size-6" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight">{what}</h1>
        <p className="mt-2 text-sm text-muted-foreground">There is nothing at this address.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}

export function MissingCourse() {
  return <MissingPage what="Course not found" />;
}
export function MissingLesson() {
  return <MissingPage what="Lesson not found" />;
}
export function MissingLab() {
  return <MissingPage what="Lab not found" />;
}
export function PageFailed() {
  return <MissingPage what="This page didn't load" />;
}
