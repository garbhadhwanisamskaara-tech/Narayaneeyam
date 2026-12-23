import type { GroupParayanam } from "@/hooks/useGroupParayanams";

export function groupParayanamsByDate(parayanams: GroupParayanam[], now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  const inProgress: GroupParayanam[] = [];
  const startingSoon: GroupParayanam[] = [];
  const completed: GroupParayanam[] = [];
  for (const parayanam of parayanams) {
    if (parayanam.start_date && parayanam.start_date > today) {
      startingSoon.push(parayanam);
    } else if (parayanam.end_date &&
      Date.parse(`${parayanam.end_date}T00:00:00Z`) + 7 * 86400000 < Date.parse(`${today}T00:00:00Z`)) {
      completed.push(parayanam);
    } else {
      inProgress.push(parayanam);
    }
  }
  const byStart = (a: GroupParayanam, b: GroupParayanam) =>
    (a.start_date ?? "9999-12-31").localeCompare(b.start_date ?? "9999-12-31");
  inProgress.sort(byStart);
  startingSoon.sort(byStart);
  completed.sort((a, b) => b.end_date!.localeCompare(a.end_date!));
  return { inProgress, startingSoon, completed };
}

export function defaultGroupParayanam(groups: ReturnType<typeof groupParayanamsByDate>) {
  return groups.inProgress[0] ?? groups.startingSoon[0] ?? groups.completed[0] ?? null;
}