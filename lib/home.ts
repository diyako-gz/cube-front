import type { Me } from "./types";

/** Where each kind of account lands after login. */
export function homeFor(me: Pick<Me, "role" | "coachClient">): string {
  if (me.role === "teacher") return "/dashboard";
  if (me.role === "coach") return "/coach/dashboard";
  return me.coachClient ? "/training" : "/portal";
}
