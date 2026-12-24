import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { batches, feePlans, labs, trainers } from "@/data/mock";
import { pointsAfter } from "@/data/rules";
import { courseName, demoStudent, labPoints } from "@/data/selectors";
import { useDemo } from "./demo-context";

/** What a student has done during this visit. It is kept in memory and resets on reload. */
interface Progress {
  solvedLabs: string[];
  hintLabs: string[];
  instalmentsPaidNow: number;
  ratings: Record<string, number>;
}

const emptyProgress: Progress = { solvedLabs: [], hintLabs: [], instalmentsPaidNow: 0, ratings: {} };

interface StudentStore {
  all: Record<string, Progress>;
  update: (studentId: string, change: (progress: Progress) => Progress) => void;
}

const StudentStateContext = createContext<StudentStore | null>(null);

export function StudentStateProvider({ children }: { children: ReactNode }) {
  const [all, setAll] = useState<Record<string, Progress>>({});
  const update = useCallback<StudentStore["update"]>((studentId, change) => {
    setAll((prev) => ({ ...prev, [studentId]: change(prev[studentId] ?? emptyProgress) }));
  }, []);
  const value = useMemo(() => ({ all, update }), [all, update]);
  return <StudentStateContext.Provider value={value}>{children}</StudentStateContext.Provider>;
}

/** The signed-in student of the demo, with everything they did during this visit applied. */
export function useStudent() {
  const { branch } = useDemo();
  const store = useContext(StudentStateContext);
  if (!store) throw new Error("useStudent must be used inside StudentStateProvider");

  const me = demoStudent(branch);
  const progress = store.all[me.id] ?? emptyProgress;
  const { update } = store;
  const batch = batches.find((entry) => entry.id === me.batchId);
  const trainer = trainers.find((entry) => entry.id === batch?.trainerId);
  const instalmentCount =
    feePlans.find((plan) => plan.courseId === me.courseId)?.instalments.length ?? 0;

  const isLabDone = (labId: string) => {
    const index = labs.findIndex((lab) => lab.id === labId);
    return (index >= 0 && index < me.labsCompleted) || progress.solvedLabs.includes(labId);
  };
  const solvedNow = labs.filter((lab) => progress.solvedLabs.includes(lab.id));

  return {
    me,
    batch,
    trainer,
    course: courseName(me.courseId),
    points: pointsAfter(
      labPoints(me),
      solvedNow.map((lab) => lab.points),
      progress.hintLabs.length,
    ),
    labsDone: me.labsCompleted + solvedNow.length,
    isLabDone,
    hintTaken: (labId: string) => progress.hintLabs.includes(labId),
    instalmentsPaidNow: progress.instalmentsPaidNow,
    ratingFor: (lessonId: string) => progress.ratings[lessonId] ?? 0,

    /** Returns true when the lab was not solved before, so its points were added. */
    solveLab: (labId: string) => {
      if (isLabDone(labId)) return false;
      update(me.id, (p) => ({ ...p, solvedLabs: [...p.solvedLabs, labId] }));
      return true;
    },
    /** A hint costs points once per lab. */
    takeHint: (labId: string) => {
      update(me.id, (p) =>
        p.hintLabs.includes(labId) ? p : { ...p, hintLabs: [...p.hintLabs, labId] },
      );
    },
    payNextInstalment: () => {
      update(me.id, (p) =>
        me.instalmentsPaid + p.instalmentsPaidNow >= instalmentCount
          ? p
          : { ...p, instalmentsPaidNow: p.instalmentsPaidNow + 1 },
      );
    },
    rateLesson: (lessonId: string, stars: number) => {
      update(me.id, (p) => ({ ...p, ratings: { ...p.ratings, [lessonId]: stars } }));
    },
  };
}

