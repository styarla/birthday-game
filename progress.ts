// Keep existing final-card and birthday saves readable.
const key = "birthday.ending.v1";
export type Point = { x: number; y: number };
export const spawn: Point = { x: 32, y: 0 };
export type Phase = "play" | "note" | "pending" | "complete";
export function loadRun(total: number) {
  const fresh = { count: 0, position: spawn, mode: "title", blocked: false };
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return { ...fresh, blocked: true };
  }
  if (!raw) return fresh;
  if (["note", "pending", "complete"].includes(raw))
    return { ...fresh, count: total, mode: raw === "note" ? "note" : "end" };
  try {
    const { version, count, phase, position } = JSON.parse(raw);
    if (version !== 1 || !Number.isInteger(count) || count < 0 || count > total)
      return fresh;
    if (phase === "note" && count > 0) return { ...fresh, count, mode: "note" };
    if (count === total && (phase === "pending" || phase === "complete"))
      return { ...fresh, count, mode: "end" };
    if (
      count < total &&
      phase === "play" &&
      Number.isFinite(position?.x) &&
      Number.isFinite(position?.y)
    )
      return { ...fresh, count, position, mode: "resume" };
  } catch {
    /* Ignore incomplete saves. */
  }
  return fresh;
}
export function persist(
  count: number,
  position: Point,
  phase: Phase | "reset",
) {
  try {
    // Cards unlock in order, so count identifies the entire unlocked set.
    if (phase === "reset") localStorage.removeItem(key);
    else
      localStorage.setItem(
        key,
        JSON.stringify({ version: 1, count, position, phase }),
      );
    return true;
  } catch {
    return false;
  }
}
