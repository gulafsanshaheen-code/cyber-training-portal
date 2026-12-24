import { AlertTriangle, CalendarClock, Mail, Phone, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Pill } from "@/components/dashboard/parts";
import { useStaff } from "@/components/staff-state";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import type { Lead, LeadStatus } from "@/data/mock";
import { courseName } from "@/data/selectors";
import { formatDay, isLeadStatus, leadEmail, leadStages, TODAY_ISO } from "@/data/staff";

function LeadDetails({
  lead,
  duplicate,
  onMove,
  onConvert,
}: {
  lead: Lead;
  duplicate: boolean;
  onMove: (leadId: string, stage: LeadStatus) => void;
  onConvert: (leadId: string) => void;
}) {
  const { notesFor, addNote, scheduleFollowUp } = useStaff();
  const [note, setNote] = useState("");
  const [followUp, setFollowUp] = useState(lead.followUp ?? TODAY_ISO);
  const notes = notesFor(lead).toReversed();
  const closed = lead.status === "Admitted" || lead.status === "Lost";

  const saveNote = (event: FormEvent) => {
    event.preventDefault();
    const text = note.trim();
    if (!text) return;
    addNote(lead.id, text);
    setNote("");
  };
  const saveFollowUp = (event: FormEvent) => {
    event.preventDefault();
    if (!followUp) return;
    scheduleFollowUp(lead.id, followUp);
    toast.success(`Follow-up set for ${formatDay(followUp)}`);
  };

  return (
    <>
      <SheetHeader className="text-left">
        <SheetTitle className="font-display text-xl">{lead.name}</SheetTitle>
        <SheetDescription>
          {lead.id} · {courseName(lead.courseId)} · enquired {lead.date}
        </SheetDescription>
      </SheetHeader>

      <div className="mt-5 space-y-6">
        {duplicate ? (
          <p className="flex items-start gap-2 rounded-xl bg-destructive/15 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            Possible duplicate: another lead has the same phone number.
          </p>
        ) : null}

        <section aria-label="Contact details" className="space-y-2.5 rounded-2xl border bg-card p-4 text-sm">
          <p className="flex items-center gap-2.5">
            <Phone className="size-4 shrink-0 text-primary" /> {lead.phone}
          </p>
          <p className="flex items-center gap-2.5">
            <Mail className="size-4 shrink-0 text-primary" />
            <span className="min-w-0 truncate">{leadEmail(lead.name)}</span>
          </p>
          <p className="flex flex-wrap items-center gap-2 pt-1">
            <Pill tone="primary">{lead.source}</Pill>
            <Pill>Counsellor: {lead.counsellor}</Pill>
          </p>
        </section>

        <section className="space-y-2">
          <Label htmlFor="lead-stage">Stage</Label>
          <Select
            value={lead.status}
            onValueChange={(value) => {
              if (isLeadStatus(value) && value !== lead.status) onMove(lead.id, value);
            }}
          >
            <SelectTrigger id="lead-stage" className="rounded-lg">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {leadStages.map((stage) => (
                <SelectItem key={stage} value={stage}>
                  {stage}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </section>

        {closed ? null : (
          <form onSubmit={saveFollowUp} className="space-y-2">
            <Label htmlFor="follow-up-date">Next follow-up</Label>
            <div className="flex gap-2">
              <Input
                id="follow-up-date"
                type="date"
                min={TODAY_ISO}
                value={followUp}
                onChange={(event) => setFollowUp(event.target.value)}
                className="rounded-lg"
              />
              <Button type="submit" variant="outline" className="shrink-0">
                <CalendarClock className="size-4" /> Schedule
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {lead.followUp ? `Currently ${formatDay(lead.followUp)}` : "No follow-up planned"}
            </p>
          </form>
        )}

        <section className="space-y-3">
          <h3 className="font-display text-base font-semibold">Notes</h3>
          <form onSubmit={saveNote} className="space-y-2">
            <Textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              aria-label="New note"
              placeholder="Add a note about this lead"
              rows={2}
              className="min-h-0 rounded-xl"
            />
            <Button type="submit" size="sm" variant="outline" disabled={!note.trim()}>
              Add note
            </Button>
          </form>
          <ol data-testid="notes-timeline" className="space-y-4 border-l border-border pl-4">
            {notes.map((entry, i) => (
              <li key={`${notes.length - i}-${entry.text}`} className="relative text-sm">
                <span className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-primary" />
                <p>{entry.text}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {entry.by} · {entry.when}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {lead.status === "Admitted" ? (
          <p className="rounded-xl bg-primary/10 p-3 text-sm text-primary">
            This lead has been admitted. Find the student on the Students page.
          </p>
        ) : (
          <Button className="h-11 w-full" onClick={() => onConvert(lead.id)}>
            <UserPlus className="size-4" /> Convert to admission
          </Button>
        )}
      </div>
    </>
  );
}

export function LeadDrawer({
  lead,
  duplicate,
  onClose,
  onMove,
  onConvert,
}: {
  lead: Lead | null;
  duplicate: boolean;
  onClose: () => void;
  onMove: (leadId: string, stage: LeadStatus) => void;
  onConvert: (leadId: string) => void;
}) {
  return (
    <Sheet open={lead !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        {lead ? (
          <LeadDetails
            key={lead.id}
            lead={lead}
            duplicate={duplicate}
            onMove={onMove}
            onConvert={onConvert}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
