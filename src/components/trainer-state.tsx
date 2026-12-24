import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { AttendanceStatus } from "@/data/rules";
import { batchesOf, demoTrainer, rollOf, type Booking, type CreatedItem } from "@/data/trainer";
import { useDemo } from "./demo-context";

/** Everything the trainer changed during this visit. Kept in memory; resets on reload. */
interface TrainerData {
  /** Edited Zoom attendance, by student ID. */
  attendance: Record<string, { minutes: number; status: AttendanceStatus }>;
  /** Classroom roll changes, by student ID. */
  roll: Record<string, boolean>;
  created: CreatedItem[];
  grades: Record<string, { marks: number; feedback: string }>;
  replies: Record<string, string>;
  bookings: Booking[];
}

const TrainerStateContext = createContext<{
  data: TrainerData;
  setData: (change: (data: TrainerData) => TrainerData) => void;
} | null>(null);

export function TrainerStateProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<TrainerData>(() => ({
    attendance: {},
    roll: {},
    created: [],
    grades: {},
    replies: {},
    bookings: [],
  }));
  const value = useMemo(() => ({ data, setData }), [data]);
  return <TrainerStateContext.Provider value={value}>{children}</TrainerStateContext.Provider>;
}

/** The signed-in trainer of the demo, their batches, and what they changed during this visit. */
export function useTrainer() {
  const { branch } = useDemo();
  const store = useContext(TrainerStateContext);
  if (!store) throw new Error("useTrainer must be used inside TrainerStateProvider");
  const { data, setData } = store;
  const me = demoTrainer(branch);
  const myBatches = me ? batchesOf(me.id) : [];

  return {
    me,
    branch,
    /** Only the batches this trainer teaches. */
    batches: myBatches,
    students: myBatches.flatMap((batch) => rollOf(batch.id)),
    attendance: data.attendance,
    roll: data.roll,
    created: data.created,
    grades: data.grades,
    replies: data.replies,
    bookings: data.bookings.filter((booking) => myBatches.some((batch) => batch.id === booking.batchId)),

    setAttendance: (studentId: string, minutes: number, status: AttendanceStatus) => {
      setData((prev) => ({ ...prev, attendance: { ...prev.attendance, [studentId]: { minutes, status } } }));
    },
    setRoll: (studentId: string, present: boolean) => {
      setData((prev) => ({ ...prev, roll: { ...prev.roll, [studentId]: present } }));
    },
    addContent: (item: Omit<CreatedItem, "id">) => {
      setData((prev) => ({
        ...prev,
        created: [{ ...item, id: `new-${prev.created.length + 1}` }, ...prev.created],
      }));
    },
    saveGrade: (submissionId: string, marks: number, feedback: string) => {
      setData((prev) => ({ ...prev, grades: { ...prev.grades, [submissionId]: { marks, feedback } } }));
    },
    reply: (doubtId: string, text: string) => {
      setData((prev) => ({ ...prev, replies: { ...prev.replies, [doubtId]: text } }));
    },
    addBooking: (booking: Omit<Booking, "id">) => {
      setData((prev) => ({
        ...prev,
        bookings: [...prev.bookings, { ...booking, id: `booking-${prev.bookings.length + 1}-${booking.date}` }],
      }));
    },
    cancelBooking: (bookingId: string) => {
      setData((prev) => ({ ...prev, bookings: prev.bookings.filter((booking) => booking.id !== bookingId) }));
    },
  };
}
