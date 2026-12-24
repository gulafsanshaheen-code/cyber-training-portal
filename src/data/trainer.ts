// Content of the trainer portal demo. Nothing here is real.
import { batches, courses, labs, students, type Batch, type BranchId, type Lab, type Student } from "./mock";
import { trainersIn } from "./selectors";
import { allLessons, labGuide, terminalReply } from "./student";

/** The trainer the demo treats as signed in at a branch: the first one on its list. */
export const demoTrainer = (branch: BranchId) => trainersIn(branch)[0];

export const batchesOf = (trainerId: string) => batches.filter((batch) => batch.trainerId === trainerId);
export const rollOf = (batchId: string) => students.filter((student) => student.batchId === batchId);

const studentNumber = (student: Student) => Number(student.id.replace(/\D/g, "")) - 1001;

/** Average marks across assignments and quizzes, in percent. */
export const averageMarks = (student: Student) => 58 + ((studentNumber(student) * 13 + 7) % 38);

/** Weekend batches meet in the classroom; weekday batches meet on Zoom. */
export const classMode = (batch: Batch): "Online" | "Offline" =>
  batch.timing.startsWith("Sat") ? "Offline" : "Online";

const classTime = (batch: Batch) => batch.timing.split(" · ")[1] ?? "";

export function nextClass(batch: Batch) {
  const lessons = allLessons(batch.courseId);
  return classMode(batch) === "Offline"
    ? { day: "Sat, 26 Dec", time: classTime(batch), topic: lessons[4]?.title ?? "Revision" }
    : { day: "Today, Thu 24 Dec", time: classTime(batch), topic: "Doubt clearing session" };
}

/* ---------- Attendance ---------- */

/** Length of an online class in minutes. */
export const CLASS_MINUTES = 120;

const joinPattern = [118, 112, 120, 0, 96, 41, 120, 104];

/** Minutes a student stayed in the last Zoom class, as reported by Zoom. */
export const zoomMinutes = (student: Student) => joinPattern[studentNumber(student) % joinPattern.length] ?? 0;

export function lastClass(batch: Batch) {
  const lessons = allLessons(batch.courseId);
  return classMode(batch) === "Online"
    ? { day: "Wed, 23 Dec", time: classTime(batch), topic: lessons[6]?.title ?? "Revision" }
    : { day: "Sun, 20 Dec", time: classTime(batch), topic: lessons[3]?.title ?? "Revision" };
}

/** Students who had already scanned the classroom QR. */
export const scannedQr = (student: Student) => studentNumber(student) % 3 !== 2;

/* ---------- Content ---------- */

export type ContentKind = "Lesson" | "Material" | "Class" | "Assignment" | "Quiz";

export interface CreatedItem {
  id: string;
  kind: ContentKind;
  title: string;
  detail: string;
}

export const moduleNames = (batch: Batch) =>
  courses.find((course) => course.id === batch.courseId)?.modules ?? [];

/* ---------- Grading ---------- */

export interface Submission {
  id: string;
  studentId: string;
  studentName: string;
  batchName: string;
  title: string;
  type: "Assignment" | "Quiz";
  submitted: string;
  maxMarks: number;
  attachment: string;
  /** Marks and feedback given before this visit, or null while it waits for grading. */
  marks: number | null;
  feedback: string;
}

export function submissionsFor(myBatches: Batch[]): Submission[] {
  return myBatches.flatMap((batch) => {
    const modules = moduleNames(batch);
    const roll = rollOf(batch.id);
    const tasks = [
      { key: "a", title: `${modules[1] ?? "Module 2"}: lab report`, type: "Assignment" as const, maxMarks: 20, count: 4 },
      { key: "q", title: `Quiz 3: ${modules[2] ?? "Module 3"}`, type: "Quiz" as const, maxMarks: 10, count: 2 },
    ];
    return tasks.flatMap((task) =>
      roll.slice(0, task.count).map((student, i) => {
        const graded = task.key === "a" && i === 0;
        return {
          id: `${batch.id}-${task.key}-${student.id}`,
          studentId: student.id,
          studentName: student.name,
          batchName: batch.name,
          title: task.title,
          type: task.type,
          submitted: `${21 + ((i + task.count) % 3)} Dec 2026`,
          maxMarks: task.maxMarks,
          attachment:
            task.type === "Quiz"
              ? `${task.maxMarks} answers, auto-checked: ${6 + ((i * 3) % 4)} correct`
              : `${student.name.split(" ")[0]?.toLowerCase() ?? "student"}-lab-report.pdf`,
          marks: graded ? 17 : null,
          feedback: graded ? "Clear write-up. Add the exact commands you ran next time." : "",
        };
      }),
    );
  });
}

/* ---------- Doubts ---------- */

export interface Doubt {
  id: string;
  studentName: string;
  batchName: string;
  lesson: string;
  when: string;
  question: string;
}

const doubtQuestions = [
  "I get a different result from the one in the recording at this step. Is my target set up wrongly?",
  "Can you explain once more when to use this technique instead of the one from last week?",
  "The tool closes with a timeout on my laptop. Which options should I change?",
  "Is this topic part of the next quiz, and how deep do we need to go?",
  "Where can I practise this before the graded lab opens?",
];

/** Questions that students asked on lesson pages and that have no trainer reply yet. */
export function doubtInbox(myBatches: Batch[]): Doubt[] {
  return doubtQuestions.flatMap((question, i) => {
    const batch = myBatches[i % Math.max(myBatches.length, 1)];
    if (!batch) return [];
    const student = rollOf(batch.id)[(i * 2 + 1) % Math.max(rollOf(batch.id).length, 1)];
    const lesson = allLessons(batch.courseId)[i + 3];
    if (!student || !lesson) return [];
    return [
      {
        id: `doubt-${i + 1}`,
        studentName: student.name,
        batchName: batch.name,
        lesson: `Lesson ${lesson.number}: ${lesson.title}`,
        when: i < 2 ? "Today, 24 Dec" : `${23 - (i % 3)} Dec 2026`,
        question,
      },
    ];
  });
}

/* ---------- Lab monitor ---------- */

export type LabStatus = "Working" | "Stuck" | "Solved";

export interface LabSession {
  id: string;
  student: Student;
  lab: Lab;
  status: LabStatus;
  /** Minutes in the lab when the page was opened. */
  minutes: number;
  hints: number;
  handRaised: boolean;
  /** Step the student is on, starting at 1. */
  step: number;
  /** The flag handed in was issued to this other student. */
  flagFrom: string | null;
}

export const labSteps = ["Connect", "Recon", "Find the weakness", "Exploit", "Submit flag"];

/** How many students needed a hint or raised a hand at each step this week. */
export const stuckByStep = [1, 3, 7, 5, 2];

type SessionRow = [labIndex: number, status: LabStatus, minutes: number, hints: number, hand: boolean, step: number];

const sessionRows: SessionRow[] = [
  [3, "Working", 18, 0, false, 2],
  [8, "Stuck", 41, 2, true, 3],
  [1, "Solved", 27, 0, false, 5],
  [3, "Working", 9, 0, false, 1],
  [8, "Solved", 6, 0, false, 5],
  [6, "Stuck", 35, 1, true, 4],
  [4, "Working", 22, 1, false, 2],
  [1, "Solved", 31, 1, false, 5],
  [3, "Stuck", 29, 1, false, 3],
  [4, "Working", 14, 0, false, 2],
];

/** Students of the trainer's batches who are in a lab right now. */
export function labSessions(myBatches: Batch[]): LabSession[] {
  const inLab = myBatches.flatMap((batch, i) => rollOf(batch.id).slice(0, i === 0 ? 6 : 4));
  return sessionRows.flatMap(([labIndex, status, minutes, hints, handRaised, step], i) => {
    const student = inLab[i];
    const lab = labs[labIndex];
    if (!student || !lab) return [];
    // The fifth student solved a hard lab in minutes with a flag issued to a classmate.
    const flagFrom = i === 4 ? (inLab[1]?.name ?? null) : null;
    return [{ id: `session-${student.id}`, student, lab, status, minutes, hints, handRaised, step, flagFrom }];
  });
}

export const labUser = (student: Student) => student.name.split(" ")[0]?.toLowerCase() ?? "student";

/** What the student typed and saw, line by line, for the read-only terminal view. */
export function sessionTranscript(session: LabSession): string[] {
  const user = labUser(session.student);
  const prompt = `${user}@cryptus-lab:~$`;
  const target = labGuide(session.lab).target;
  const commands = ["whoami", "ls", "cat notes.txt", `ping ${target}`, `nmap ${target}`];
  const lines = [
    `Connected. Target ${target} is up.`,
    ...commands.flatMap((command) => [`${prompt} ${command}`, ...terminalReply(command, session.lab, user)]),
  ];
  return session.status === "Solved"
    ? [...lines, `${prompt} submit-flag CRYPTUS{************}`, "Correct flag. Lab solved."]
    : [...lines, `${prompt} sudo -l`, "[sudo] password for " + user + ":"];
}

/* ---------- Lab booking ---------- */

export const labSlots = ["10:00–13:00", "14:00–17:00", "18:00–21:00"];
export const DEFAULT_SLOT = 2;

export interface Booking {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  slot: number;
  batchId: string;
  seats: number;
}

/** Seats other trainers had already booked for a day and slot. */
export function seatsBookedByOthers(date: string, slot: number) {
  const day = Number(date.slice(-2));
  return ((day + slot * 7 + 3) % 27) + 4;
}
