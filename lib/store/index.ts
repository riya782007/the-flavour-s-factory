import { memoryStore } from "./memory";
import { postgresStore } from "./postgres";
import type { Store } from "./types";

export function getStore(): Store {
  return process.env.DATABASE_URL ? postgresStore : memoryStore;
}
export type { Store, NewOrder } from "./types";
