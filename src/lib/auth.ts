import { DEMO_USER_ID } from "@/lib/constants";

export function getCurrentUserId() {
  return process.env.DEMO_USER_ID ?? DEMO_USER_ID;
}
