import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { AlertTriangle, CalendarClock, UserRound } from "lucide-react";
import { useState } from "react";
import type { Lead, LeadStatus } from "@/data/mock";
import { courseName } from "@/data/selectors";
import { formatDay, isLeadStatus, leadStages, TODAY_ISO } from "@/data/staff";
import { cn } from "@/lib/utils";

const sourceTone: Record<Lead["source"], string> = {
  Website: "bg-primary/15 text-primary",
  Facebook: "bg-secondary text-secondary-foreground",
  Google: "bg-muted text-muted-foreground ring-1 ring-border",
};

function LeadCardBody({ lead, duplicate }: { lead: Lead; duplicate: boolean }) {
  return (
    <span className="block rounded-xl border bg-card p-3 text-left shadow-sm">
      <span className="flex items-start justify-between gap-2">
        <span className="min-w-0 truncate text-sm font-medium">{lead.name}</span>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
            sourceTone[lead.source],
          )}
        >
          {lead.source}
        </span>
      </span>
      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
        {courseName(lead.courseId)}
      </span>
      <span className="mt-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
        <UserRound className="size-3.5 shrink-0" />
        <span className="truncate">{lead.counsellor}</span>
      </span>
      <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        <CalendarClock className="size-3.5 shrink-0" />
        <span className={cn("truncate", lead.followUp === TODAY_ISO && "font-medium text-primary")}>
          {lead.followUp
            ? `Follow-up ${lead.followUp === TODAY_ISO ? "today" : formatDay(lead.followUp)}`
            : "No follow-up planned"}
        </span>
      </span>
      {duplicate ? (
        <span className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-destructive/15 px-2 py-1 text-[11px] font-medium text-destructive">
          <AlertTriangle className="size-3.5 shrink-0" /> Possible duplicate
        </span>
      ) : null}
    </span>
  );
}

function LeadCard({
  lead,
  duplicate,
  onOpen,
}: {
  lead: Lead;
  duplicate: boolean;
  onOpen: (leadId: string) => void;
}) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: lead.id });
  return (
    <li ref={setNodeRef} {...listeners} className={cn("touch-manipulation", isDragging && "opacity-30")}>
      <button
        type="button"
        data-testid={`lead-${lead.id}`}
        onClick={() => onOpen(lead.id)}
        className="block w-full cursor-grab rounded-xl transition-shadow hover:shadow-glow focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden active:cursor-grabbing"
      >
        <LeadCardBody lead={lead} duplicate={duplicate} />
      </button>
    </li>
  );
}

function Column({
  stage,
  leads,
  duplicates,
  onOpen,
}: {
  stage: LeadStatus;
  leads: Lead[];
  duplicates: Set<string>;
  onOpen: (leadId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <section
      ref={setNodeRef}
      data-testid={`column-${stage}`}
      aria-label={stage}
      className={cn(
        "flex w-64 shrink-0 snap-start flex-col rounded-2xl border bg-muted/30 p-2.5 transition-colors xl:w-auto xl:min-w-52 xl:flex-1",
        isOver && "border-primary/60 bg-primary/5",
      )}
    >
      <h2 className="flex items-center justify-between px-1.5 pb-2.5 pt-1 font-display text-sm font-semibold">
        {stage}
        <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] font-normal text-muted-foreground">
          {leads.length}
        </span>
      </h2>
      <ul className="flex min-h-24 flex-1 flex-col gap-2">
        {leads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} duplicate={duplicates.has(lead.id)} onOpen={onOpen} />
        ))}
        {leads.length === 0 ? (
          <li className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
            Drop a lead here
          </li>
        ) : null}
      </ul>
    </section>
  );
}

/** The lead pipeline. Cards open on a click and move between columns by dragging. */
export function LeadBoard({
  leads,
  duplicates,
  onOpen,
  onMove,
}: {
  leads: Lead[];
  duplicates: Set<string>;
  onOpen: (leadId: string) => void;
  onMove: (leadId: string, stage: LeadStatus) => void;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  // A small move starts a drag with the mouse; on a phone, press and hold a card first.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  );
  const dragging = leads.find((lead) => lead.id === draggingId);

  const start = (event: DragStartEvent) => setDraggingId(String(event.active.id));
  const end = (event: DragEndEvent) => {
    setDraggingId(null);
    const stage = event.over ? String(event.over.id) : "";
    const lead = leads.find((entry) => entry.id === String(event.active.id));
    if (lead && isLeadStatus(stage) && stage !== lead.status) onMove(lead.id, stage);
  };

  return (
    <DndContext
      id="lead-board"
      sensors={sensors}
      onDragStart={start}
      onDragEnd={end}
      onDragCancel={() => setDraggingId(null)}
    >
      <div className="flex snap-x gap-3 overflow-x-auto pb-3">
        {leadStages.map((stage) => (
          <Column
            key={stage}
            stage={stage}
            leads={leads.filter((lead) => lead.status === stage)}
            duplicates={duplicates}
            onOpen={onOpen}
          />
        ))}
      </div>
      <DragOverlay>
        {dragging ? (
          <div className="w-60 rotate-2 cursor-grabbing">
            <LeadCardBody lead={dragging} duplicate={duplicates.has(dragging.id)} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
