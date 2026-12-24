import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { Armchair, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardHeader, Panel } from "@/components/dashboard/parts";
import { useTrainer } from "@/components/trainer-state";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { canReserve, LAB_SEATS } from "@/data/rules";
import { formatDay, TODAY_ISO } from "@/data/staff";
import { DEFAULT_SLOT, labSlots, rollOf, seatsBookedByOthers } from "@/data/trainer";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/lab-booking")({
  head: () => ({
    meta: pageMeta("Lab Booking", "Reserve practice lab seats for a class on a calendar."),
  }),
  component: LabBookingPage,
});

const demoToday = parseISO(TODAY_ISO);

function LabBookingPage() {
  const { me, batches, bookings, addBooking, cancelBooking } = useTrainer();
  const [date, setDate] = useState(TODAY_ISO);
  const [slot, setSlot] = useState(DEFAULT_SLOT);
  const [batchChoice, setBatchChoice] = useState("");
  const [seatsTyped, setSeatsTyped] = useState<string | null>(null);
  const [error, setError] = useState("");
  if (!me) return null;

  const batch = batches.find((entry) => entry.id === batchChoice) ?? batches[0];
  const seats = seatsTyped ?? String(batch ? rollOf(batch.id).length : 1);
  const mine = bookings
    .filter((booking) => booking.date === date && booking.slot === slot)
    .reduce((sum, booking) => sum + booking.seats, 0);
  const booked = seatsBookedByOthers(date, slot) + mine;

  const reserve = (event: FormEvent) => {
    event.preventDefault();
    const wanted = Number(seats);
    if (!batch) return;
    if (!canReserve(booked, wanted)) {
      setError(
        Number.isInteger(wanted) && wanted > 0
          ? `Only ${LAB_SEATS - booked} seats are left in this slot.`
          : "Enter how many seats you need.",
      );
      return;
    }
    setError("");
    addBooking({ date, slot, batchId: batch.id, seats: wanted });
    toast.success(`${wanted} seats reserved`, {
      description: `${batch.name} · ${formatDay(date)}, ${labSlots[slot] ?? ""}`,
    });
  };

  return (
    <>
      <DashboardHeader
        eyebrow={`Trainer · ${me.name}`}
        title="Lab Booking"
        subtitle={`Reserve seats in the ${LAB_SEATS}-seat practice lab for a class.`}
      />

      <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)]">
        <section className="rounded-2xl border bg-card p-3 md:p-4">
          <ClientOnly fallback={<div className="h-80 w-72" />}>
            <Calendar
              mode="single"
              required
              selected={parseISO(date)}
              onSelect={(picked) => {
                setDate(format(picked, "yyyy-MM-dd"));
                setError("");
              }}
              defaultMonth={demoToday}
              today={demoToday}
              disabled={{ before: demoToday }}
              modifiers={{ reserved: bookings.map((booking) => parseISO(booking.date)) }}
              modifiersClassNames={{ reserved: "[&_button]:underline [&_button]:decoration-primary [&_button]:decoration-2 [&_button]:underline-offset-4" }}
              className="mx-auto bg-transparent [--cell-size:2.4rem]"
            />
          </ClientOnly>
          <p className="px-3 pb-1 text-xs text-muted-foreground">Underlined days have a reservation of yours.</p>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-primary/30 bg-card p-5 shadow-glow">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">
                  {formatDay(date)} · {labSlots[slot] ?? ""}
                </p>
                <p className="mt-1 font-display text-2xl font-semibold tracking-tight" data-testid="seat-count">
                  {booked} of {LAB_SEATS} seats booked
                </p>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Armchair className="size-5" />
              </span>
            </div>
            <Progress value={(booked / LAB_SEATS) * 100} className="mt-4 h-2" aria-label="Seats booked" />
            <p className="mt-2 text-xs text-muted-foreground">{LAB_SEATS - booked} seats free</p>

            <form onSubmit={reserve} className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="book-slot">Time slot</Label>
                <Select
                  value={String(slot)}
                  onValueChange={(value) => {
                    setSlot(Number(value));
                    setError("");
                  }}
                >
                  <SelectTrigger id="book-slot" className="rounded-lg">
                    <SelectValue>{labSlots[slot]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {labSlots.map((label, i) => (
                      <SelectItem key={label} value={String(i)}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="book-batch">Class</Label>
                <Select
                  value={batch?.id ?? ""}
                  onValueChange={(value) => {
                    setBatchChoice(value);
                    setSeatsTyped(null);
                  }}
                >
                  <SelectTrigger id="book-batch" className="rounded-lg">
                    <SelectValue>{batch?.name}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((entry) => (
                      <SelectItem key={entry.id} value={entry.id}>
                        {entry.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="book-seats">Seats</Label>
                <Input
                  id="book-seats"
                  inputMode="numeric"
                  value={seats}
                  onChange={(event) => setSeatsTyped(event.target.value)}
                  aria-invalid={error !== ""}
                  className="rounded-lg font-mono"
                />
              </div>
              {error ? (
                <p role="alert" className="text-xs text-destructive sm:col-span-3">
                  {error}
                </p>
              ) : null}
              <div className="flex justify-end sm:col-span-3">
                <Button type="submit">Reserve seats</Button>
              </div>
            </form>
          </section>

          <Panel title="My reservations" description="Kept until the page is reloaded">
            {bookings.length === 0 ? (
              <p className="text-sm text-muted-foreground">You have not reserved any seats yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {bookings.map((booking) => (
                  <li
                    key={booking.id}
                    data-testid="reservation"
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {batches.find((entry) => entry.id === booking.batchId)?.name ?? booking.batchId}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDay(booking.date)} · {labSlots[booking.slot] ?? ""} · {booking.seats} seats
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Cancel reservation on ${formatDay(booking.date)}`}
                      onClick={() => cancelBooking(booking.id)}
                    >
                      <Trash2 className="size-4" /> Cancel
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
