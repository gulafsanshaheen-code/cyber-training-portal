import { describe, expect, it } from "vitest";
import {
  attendanceFromZoom,
  canReserve,
  classQrState,
  isValidMarks,
  LAB_SEATS,
  pinRaisedHands,
  QR_REFRESH_SECONDS,
} from "@/data/rules";
import { TODAY_ISO } from "@/data/staff";
import {
  batchesOf,
  classMode,
  DEFAULT_SLOT,
  demoTrainer,
  labSessions,
  seatsBookedByOthers,
} from "@/data/trainer";

describe("trainer portal", () => {
  const rahul = demoTrainer("kolkata");
  const myBatches = rahul ? batchesOf(rahul.id) : [];

  it("signs in Rahul Verma, who teaches exactly two batches", () => {
    expect(rahul?.name).toBe("Rahul Verma");
    expect(myBatches).toHaveLength(2);
  });

  it("gives him one online and one classroom batch", () => {
    expect(myBatches.map(classMode).toSorted()).toEqual(["Offline", "Online"]);
  });

  it("refreshes the class QR every 30 seconds", () => {
    expect(QR_REFRESH_SECONDS).toBe(30);
    expect(classQrState(0)).toEqual({ code: 0, secondsLeft: 30 });
    expect(classQrState(29)).toEqual({ code: 0, secondsLeft: 1 });
    expect(classQrState(30)).toEqual({ code: 1, secondsLeft: 30 });
    expect(classQrState(75)).toEqual({ code: 2, secondsLeft: 15 });
  });

  it("marks a student present after half an online class", () => {
    expect(attendanceFromZoom(120, 120)).toBe("Present");
    expect(attendanceFromZoom(60, 120)).toBe("Present");
    expect(attendanceFromZoom(59, 120)).toBe("Absent");
    expect(attendanceFromZoom(0, 120)).toBe("Absent");
  });

  it("accepts only whole marks up to the maximum", () => {
    expect(isValidMarks(0, 20)).toBe(true);
    expect(isValidMarks(20, 20)).toBe(true);
    expect(isValidMarks(21, 20)).toBe(false);
    expect(isValidMarks(-1, 20)).toBe(false);
    expect(isValidMarks(7.5, 10)).toBe(false);
  });

  it("pins raised hands at the top of the lab monitor", () => {
    const sessions = pinRaisedHands(labSessions(myBatches));
    const hands = sessions.filter((session) => session.handRaised).length;
    expect(hands).toBeGreaterThan(0);
    expect(sessions.slice(0, hands).every((session) => session.handRaised)).toBe(true);
    expect(sessions.slice(hands).some((session) => session.handRaised)).toBe(false);
  });

  it("uses the statuses Working, Stuck and Solved", () => {
    const statuses = new Set(labSessions(myBatches).map((session) => session.status));
    expect(statuses).toEqual(new Set(["Working", "Stuck", "Solved"]));
  });

  it("raises one alert, for a flag submitted by Karan Mehta", () => {
    const flagged = labSessions(myBatches).filter((session) => session.flagFrom !== null);
    expect(flagged.map((session) => session.student.name)).toEqual(["Karan Mehta"]);
  });

  it("starts the lab booking at 18 of 50 seats booked", () => {
    expect(LAB_SEATS).toBe(50);
    expect(seatsBookedByOthers(TODAY_ISO, DEFAULT_SLOT)).toBe(18);
  });

  it("never books more than the 50 seats", () => {
    expect(canReserve(18, 32)).toBe(true);
    expect(canReserve(18, 33)).toBe(false);
    expect(canReserve(18, 0)).toBe(false);
    expect(canReserve(18, 2.5)).toBe(false);
  });
});
